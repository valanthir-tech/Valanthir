/**
 * AWS SES Email Provider
 * 
 * Implementation of EmailProvider for Amazon Simple Email Service (SES)
 * Best for high-volume sending with excellent deliverability.
 * 
 * Required environment variables:
 * - AWS_ACCESS_KEY_ID: Your AWS access key
 * - AWS_SECRET_ACCESS_KEY: Your AWS secret key
 * - AWS_REGION: AWS region (default: us-east-1)
 * - SES_FROM_EMAIL: Default sender address (optional)
 * 
 * Note: AWS SES requires email address verification in sandbox mode.
 * For production, you need to request production access.
 */

import type { EmailProvider, Email, EmailResult } from '../types.ts'

export class SESProvider implements EmailProvider {
  readonly name = 'ses'
  
  private accessKeyId: string
  private secretAccessKey: string
  private region: string
  private defaultFrom: string

  constructor() {
    this.accessKeyId = Deno.env.get('AWS_ACCESS_KEY_ID') || ''
    this.secretAccessKey = Deno.env.get('AWS_SECRET_ACCESS_KEY') || ''
    this.region = Deno.env.get('AWS_REGION') || 'us-east-1'
    this.defaultFrom = Deno.env.get('SES_FROM_EMAIL') || 'DineDex <noreply@dinedex.com>'
  }

  /**
   * Check if SES is properly configured
   */
  isConfigured(): boolean {
    return !!(this.accessKeyId && this.secretAccessKey)
  }

  /**
   * Send a single email via AWS SES
   */
  async send(email: Email): Promise<EmailResult> {
    if (!this.isConfigured()) {
      return {
        success: false,
        error: 'AWS credentials not configured (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY)'
      }
    }

    try {
      // Build SES SendEmail request
      const endpoint = `https://email.${this.region}.amazonaws.com/`
      const action = 'SendEmail'
      
      const params = new URLSearchParams()
      params.append('Action', action)
      params.append('Version', '2010-12-01')
      
      // Source (From)
      params.append('Source', email.from || this.defaultFrom)
      
      // Destinations (To)
      const toAddresses = Array.isArray(email.to) ? email.to : [email.to]
      toAddresses.forEach((addr, i) => {
        params.append(`Destination.ToAddresses.member.${i + 1}`, addr)
      })
      
      // CC
      if (email.cc) {
        const ccAddresses = Array.isArray(email.cc) ? email.cc : [email.cc]
        ccAddresses.forEach((addr, i) => {
          params.append(`Destination.CcAddresses.member.${i + 1}`, addr)
        })
      }
      
      // BCC
      if (email.bcc) {
        const bccAddresses = Array.isArray(email.bcc) ? email.bcc : [email.bcc]
        bccAddresses.forEach((addr, i) => {
          params.append(`Destination.BccAddresses.member.${i + 1}`, addr)
        })
      }
      
      // Message
      params.append('Message.Subject.Data', email.subject)
      params.append('Message.Subject.Charset', 'UTF-8')
      params.append('Message.Body.Html.Data', email.html)
      params.append('Message.Body.Html.Charset', 'UTF-8')
      
      if (email.text) {
        params.append('Message.Body.Text.Data', email.text)
        params.append('Message.Body.Text.Charset', 'UTF-8')
      }
      
      // Reply-To
      if (email.replyTo) {
        params.append('ReplyToAddresses.member.1', email.replyTo)
      }

      // Create AWS Signature v4
      const signature = await this.createSignature(endpoint, params.toString())
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': signature.authorization,
          'X-Amz-Date': signature.date,
          'Host': `email.${this.region}.amazonaws.com`,
        },
        body: params.toString(),
      })

      const text = await response.text()

      if (!response.ok) {
        console.error('[SES] Send failed:', {
          status: response.status,
          statusText: response.statusText,
          body: text,
        })
        
        // Parse XML error response
        const errorMatch = text.match(/<Message>(.*?)<\/Message>/)
        return {
          success: false,
          error: errorMatch ? errorMatch[1] : `HTTP ${response.status}`,
          rawResponse: text,
        }
      }

      // Parse XML success response for MessageId
      const messageIdMatch = text.match(/<MessageId>(.*?)<\/MessageId>/)
      
      return {
        success: true,
        messageId: messageIdMatch ? messageIdMatch[1] : undefined,
        rawResponse: text,
      }
    } catch (error) {
      console.error('[SES] Exception:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  /**
   * Send multiple emails in batch
   */
  async sendBatch(emails: Email[]): Promise<EmailResult[]> {
    // SES has SendBulkTemplatedEmail but requires templates
    // For simplicity, send in parallel
    return Promise.all(emails.map(email => this.send(email)))
  }

  /**
   * Create AWS Signature Version 4
   * @see https://docs.aws.amazon.com/general/latest/gr/sigv4_signing.html
   */
  private async createSignature(endpoint: string, payload: string): Promise<{
    authorization: string
    date: string
  }> {
    const now = new Date()
    const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '').slice(0, 15) + 'Z'
    const dateStamp = amzDate.slice(0, 8)
    
    const service = 'ses'
    const host = `email.${this.region}.amazonaws.com`
    const method = 'POST'
    const canonicalUri = '/'
    const canonicalQuerystring = ''
    
    // Hash the payload
    const payloadHash = await this.hash(payload)
    
    // Create canonical headers
    const canonicalHeaders = `content-type:application/x-www-form-urlencoded\nhost:${host}\nx-amz-date:${amzDate}\n`
    const signedHeaders = 'content-type;host;x-amz-date'
    
    // Create canonical request
    const canonicalRequest = [
      method,
      canonicalUri,
      canonicalQuerystring,
      canonicalHeaders,
      signedHeaders,
      payloadHash,
    ].join('\n')
    
    // Create string to sign
    const algorithm = 'AWS4-HMAC-SHA256'
    const credentialScope = `${dateStamp}/${this.region}/${service}/aws4_request`
    const canonicalRequestHash = await this.hash(canonicalRequest)
    const stringToSign = [
      algorithm,
      amzDate,
      credentialScope,
      canonicalRequestHash,
    ].join('\n')
    
    // Calculate signature
    const signingKey = await this.getSignatureKey(dateStamp, this.region, service)
    const signature = await this.hmacHex(signingKey, stringToSign)
    
    // Create authorization header
    const authorization = `${algorithm} Credential=${this.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`
    
    return {
      authorization,
      date: amzDate,
    }
  }

  /**
   * Generate signing key for AWS Signature v4
   */
  private async getSignatureKey(
    dateStamp: string,
    region: string,
    service: string
  ): Promise<ArrayBuffer> {
    const kDate = await this.hmac(`AWS4${this.secretAccessKey}`, dateStamp)
    const kRegion = await this.hmac(kDate, region)
    const kService = await this.hmac(kRegion, service)
    const kSigning = await this.hmac(kService, 'aws4_request')
    return kSigning
  }

  /**
   * HMAC-SHA256
   */
  private async hmac(key: string | ArrayBuffer, data: string): Promise<ArrayBuffer> {
    const encoder = new TextEncoder()
    const keyData = typeof key === 'string' ? encoder.encode(key) : key
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      keyData,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    )
    return crypto.subtle.sign('HMAC', cryptoKey, encoder.encode(data))
  }

  /**
   * HMAC-SHA256 returning hex string
   */
  private async hmacHex(key: ArrayBuffer, data: string): Promise<string> {
    const signature = await this.hmac(key, data)
    return this.bufferToHex(signature)
  }

  /**
   * SHA256 hash
   */
  private async hash(data: string): Promise<string> {
    const encoder = new TextEncoder()
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoder.encode(data))
    return this.bufferToHex(hashBuffer)
  }

  /**
   * Convert ArrayBuffer to hex string
   */
  private bufferToHex(buffer: ArrayBuffer): string {
    return Array.from(new Uint8Array(buffer))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
  }
}
