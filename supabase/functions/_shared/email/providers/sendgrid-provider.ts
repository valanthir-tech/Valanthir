/**
 * SendGrid Email Provider
 * 
 * Implementation of EmailProvider for SendGrid (https://sendgrid.com)
 * Reliable alternative with good deliverability.
 * 
 * Required environment variables:
 * - SENDGRID_API_KEY: Your SendGrid API key
 * - SENDGRID_FROM_EMAIL: Default sender address (optional)
 */

import type { EmailProvider, Email, EmailResult } from '../types.ts'

export class SendGridProvider implements EmailProvider {
  readonly name = 'sendgrid'
  
  private apiKey: string
  private defaultFrom: string
  private apiUrl = 'https://api.sendgrid.com/v3/mail/send'

  constructor() {
    this.apiKey = Deno.env.get('SENDGRID_API_KEY') || ''
    this.defaultFrom = Deno.env.get('SENDGRID_FROM_EMAIL') || 'DineDex <noreply@dinedex.com>'
  }

  /**
   * Check if SendGrid is properly configured
   */
  isConfigured(): boolean {
    return !!this.apiKey
  }

  /**
   * Send a single email via SendGrid
   */
  async send(email: Email): Promise<EmailResult> {
    if (!this.isConfigured()) {
      return {
        success: false,
        error: 'SENDGRID_API_KEY not configured'
      }
    }

    try {
      const payload = this.buildPayload(email)
      
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      // SendGrid returns 202 on success with no body
      if (response.status === 202 || response.ok) {
        return {
          success: true,
          messageId: response.headers.get('x-message-id') || undefined,
        }
      }

      // Parse error response
      const data = await response.json().catch(() => ({}))
      console.error('[SendGrid] Send failed:', {
        status: response.status,
        statusText: response.statusText,
        error: data,
      })

      // Extract error message
      let errorMessage = `HTTP ${response.status}`
      if (data.errors && Array.isArray(data.errors) && data.errors.length > 0) {
        errorMessage = data.errors.map((e: { message?: string }) => e.message).join(', ')
      }

      return {
        success: false,
        error: errorMessage,
        rawResponse: data,
      }
    } catch (error) {
      console.error('[SendGrid] Exception:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  /**
   * Send multiple emails in batch
   * Note: SendGrid supports batch via multiple personalizations
   */
  async sendBatch(emails: Email[]): Promise<EmailResult[]> {
    // Send all emails in parallel
    return Promise.all(emails.map(email => this.send(email)))
  }

  /**
   * Build SendGrid API payload from Email object
   */
  private buildPayload(email: Email): Record<string, unknown> {
    const fromEmail = email.from || this.defaultFrom
    const fromParts = this.parseEmailAddress(fromEmail)
    
    const toAddresses = Array.isArray(email.to) ? email.to : [email.to]
    
    const payload: Record<string, unknown> = {
      personalizations: [{
        to: toAddresses.map(addr => {
          const parts = this.parseEmailAddress(addr)
          return parts.name ? { email: parts.email, name: parts.name } : { email: parts.email }
        }),
      }],
      from: fromParts.name 
        ? { email: fromParts.email, name: fromParts.name }
        : { email: fromParts.email },
      subject: email.subject,
      content: [
        { type: 'text/html', value: email.html },
      ],
    }

    // Add plain text version
    if (email.text) {
      (payload.content as Array<{ type: string; value: string }>).unshift({
        type: 'text/plain',
        value: email.text,
      })
    }

    // CC
    if (email.cc) {
      const ccAddresses = Array.isArray(email.cc) ? email.cc : [email.cc]
      const personalization = (payload.personalizations as Array<Record<string, unknown>>)[0]
      personalization.cc = ccAddresses.map(addr => ({ email: addr }))
    }

    // BCC
    if (email.bcc) {
      const bccAddresses = Array.isArray(email.bcc) ? email.bcc : [email.bcc]
      const personalization = (payload.personalizations as Array<Record<string, unknown>>)[0]
      personalization.bcc = bccAddresses.map(addr => ({ email: addr }))
    }

    // Reply-To
    if (email.replyTo) {
      const replyParts = this.parseEmailAddress(email.replyTo)
      payload.reply_to = replyParts.name
        ? { email: replyParts.email, name: replyParts.name }
        : { email: replyParts.email }
    }

    // Custom headers
    if (email.headers) {
      payload.headers = email.headers
    }

    // Categories (SendGrid's version of tags)
    if (email.tags) {
      payload.categories = Object.values(email.tags)
    }

    // Attachments
    if (email.attachments && email.attachments.length > 0) {
      payload.attachments = email.attachments.map(att => ({
        filename: att.filename,
        content: att.content,
        type: att.contentType || 'application/octet-stream',
        disposition: 'attachment',
      }))
    }

    return payload
  }

  /**
   * Parse email address string like "Name <email@example.com>" or "email@example.com"
   */
  private parseEmailAddress(address: string): { email: string; name?: string } {
    const match = address.match(/^(.+?)\s*<(.+?)>$/)
    if (match) {
      return { name: match[1].trim(), email: match[2].trim() }
    }
    return { email: address.trim() }
  }
}
