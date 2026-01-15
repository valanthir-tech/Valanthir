/**
 * Resend Email Provider
 * 
 * Implementation of EmailProvider for Resend (https://resend.com)
 * Recommended provider - easy setup, no phone verification, generous free tier.
 * 
 * Required environment variables:
 * - RESEND_API_KEY: Your Resend API key
 * - RESEND_FROM_EMAIL: Default sender address (optional)
 */

import type { EmailProvider, Email, EmailResult } from '../types.ts'

export class ResendProvider implements EmailProvider {
  readonly name = 'resend'
  
  private apiKey: string
  private defaultFrom: string
  private apiUrl = 'https://api.resend.com/emails'

  constructor() {
    this.apiKey = Deno.env.get('RESEND_API_KEY') || ''
    this.defaultFrom = Deno.env.get('RESEND_FROM_EMAIL') || 'DineDex <noreply@dinedex.com>'
  }

  /**
   * Check if Resend is properly configured
   */
  isConfigured(): boolean {
    return !!this.apiKey
  }

  /**
   * Send a single email via Resend
   */
  async send(email: Email): Promise<EmailResult> {
    if (!this.isConfigured()) {
      return {
        success: false,
        error: 'RESEND_API_KEY not configured'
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

      const data = await response.json()

      if (!response.ok) {
        console.error('[Resend] Send failed:', {
          status: response.status,
          statusText: response.statusText,
          error: data,
        })
        return {
          success: false,
          error: data.message || data.error || `HTTP ${response.status}`,
          rawResponse: data,
        }
      }

      return {
        success: true,
        messageId: data.id,
        rawResponse: data,
      }
    } catch (error) {
      console.error('[Resend] Exception:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  /**
   * Send multiple emails in batch
   * Note: Resend doesn't have a native batch API, so we send in parallel
   */
  async sendBatch(emails: Email[]): Promise<EmailResult[]> {
    // Send all emails in parallel for efficiency
    return Promise.all(emails.map(email => this.send(email)))
  }

  /**
   * Build Resend API payload from Email object
   */
  private buildPayload(email: Email): Record<string, unknown> {
    const payload: Record<string, unknown> = {
      from: email.from || this.defaultFrom,
      to: Array.isArray(email.to) ? email.to : [email.to],
      subject: email.subject,
      html: email.html,
    }

    // Optional fields
    if (email.text) {
      payload.text = email.text
    }

    if (email.cc) {
      payload.cc = Array.isArray(email.cc) ? email.cc : [email.cc]
    }

    if (email.bcc) {
      payload.bcc = Array.isArray(email.bcc) ? email.bcc : [email.bcc]
    }

    if (email.replyTo) {
      payload.reply_to = email.replyTo
    }

    if (email.headers) {
      payload.headers = email.headers
    }

    // Convert tags to Resend format
    if (email.tags) {
      payload.tags = Object.entries(email.tags).map(([name, value]) => ({
        name,
        value,
      }))
    }

    // Attachments
    if (email.attachments && email.attachments.length > 0) {
      payload.attachments = email.attachments.map(att => ({
        filename: att.filename,
        content: att.content,
        type: att.contentType,
      }))
    }

    return payload
  }
}
