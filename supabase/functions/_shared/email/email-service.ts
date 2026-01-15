/**
 * Email Service
 * 
 * Factory pattern for email providers with automatic provider selection
 * and fallback support. Switch providers by changing EMAIL_PROVIDER env var.
 * 
 * Usage:
 * ```typescript
 * import { EmailService } from '../_shared/email/email-service.ts'
 * 
 * const emailService = new EmailService()
 * const result = await emailService.send({
 *   to: 'user@example.com',
 *   subject: 'Hello',
 *   html: '<h1>Hello World</h1>'
 * })
 * ```
 * 
 * Environment Variables:
 * - EMAIL_PROVIDER: 'resend' | 'ses' | 'sendgrid' (default: 'resend')
 * - EMAIL_FALLBACK_PROVIDER: Optional fallback provider
 */

import type { EmailProvider, EmailProviderType, Email, EmailResult } from './types.ts'
import { ResendProvider } from './providers/resend-provider.ts'
import { SESProvider } from './providers/ses-provider.ts'
import { SendGridProvider } from './providers/sendgrid-provider.ts'

export class EmailService {
  private provider: EmailProvider
  private fallbackProvider: EmailProvider | null = null
  private debug: boolean

  constructor(providerType?: EmailProviderType) {
    // Determine which provider to use
    const type = providerType || 
      (Deno.env.get('EMAIL_PROVIDER') as EmailProviderType) || 
      'resend'
    
    const fallbackType = Deno.env.get('EMAIL_FALLBACK_PROVIDER') as EmailProviderType | undefined
    this.debug = Deno.env.get('EMAIL_DEBUG') === 'true'
    
    // Initialize primary provider
    this.provider = this.createProvider(type)
    
    // Initialize fallback provider if configured
    if (fallbackType && fallbackType !== type) {
      this.fallbackProvider = this.createProvider(fallbackType)
    }
    
    if (this.debug) {
      console.log(`[EmailService] Initialized with provider: ${this.provider.name}`)
      if (this.fallbackProvider) {
        console.log(`[EmailService] Fallback provider: ${this.fallbackProvider.name}`)
      }
    }
  }

  /**
   * Create a provider instance by type
   */
  private createProvider(type: EmailProviderType): EmailProvider {
    switch (type) {
      case 'resend':
        return new ResendProvider()
      case 'ses':
        return new SESProvider()
      case 'sendgrid':
        return new SendGridProvider()
      default:
        throw new Error(`Unknown email provider: ${type}. Valid options: resend, ses, sendgrid`)
    }
  }

  /**
   * Get the current provider name
   */
  getProviderName(): string {
    return this.provider.name
  }

  /**
   * Check if the email service is properly configured
   */
  isConfigured(): boolean {
    return this.provider.isConfigured() || (this.fallbackProvider?.isConfigured() ?? false)
  }

  /**
   * Send a single email
   * Automatically falls back to secondary provider if primary fails
   */
  async send(email: Email): Promise<EmailResult> {
    if (this.debug) {
      console.log(`[EmailService] Sending email to: ${Array.isArray(email.to) ? email.to.join(', ') : email.to}`)
      console.log(`[EmailService] Subject: ${email.subject}`)
    }

    // Check if primary provider is configured
    if (!this.provider.isConfigured()) {
      if (this.fallbackProvider?.isConfigured()) {
        console.warn(`[EmailService] Primary provider (${this.provider.name}) not configured, using fallback (${this.fallbackProvider.name})`)
        return this.fallbackProvider.send(email)
      }
      return {
        success: false,
        error: `Email provider (${this.provider.name}) is not configured. Check environment variables.`
      }
    }

    // Try primary provider
    const result = await this.provider.send(email)

    if (this.debug) {
      console.log(`[EmailService] Result from ${this.provider.name}:`, result)
    }

    // If primary failed and we have a fallback, try it
    if (!result.success && this.fallbackProvider?.isConfigured()) {
      console.warn(`[EmailService] Primary provider (${this.provider.name}) failed: ${result.error}`)
      console.warn(`[EmailService] Attempting fallback provider (${this.fallbackProvider.name})`)
      
      const fallbackResult = await this.fallbackProvider.send(email)
      
      if (this.debug) {
        console.log(`[EmailService] Fallback result:`, fallbackResult)
      }
      
      return fallbackResult
    }

    return result
  }

  /**
   * Send multiple emails in batch
   */
  async sendBatch(emails: Email[]): Promise<EmailResult[]> {
    if (this.debug) {
      console.log(`[EmailService] Sending batch of ${emails.length} emails`)
    }

    if (!this.provider.isConfigured()) {
      if (this.fallbackProvider?.isConfigured()) {
        return this.fallbackProvider.sendBatch(emails)
      }
      return emails.map(() => ({
        success: false,
        error: `Email provider (${this.provider.name}) is not configured`
      }))
    }

    return this.provider.sendBatch(emails)
  }

  /**
   * Send email with automatic retry
   * @param email - Email to send
   * @param maxRetries - Maximum number of retries (default: 2)
   * @param delayMs - Delay between retries in milliseconds (default: 1000)
   */
  async sendWithRetry(
    email: Email, 
    maxRetries: number = 2,
    delayMs: number = 1000
  ): Promise<EmailResult> {
    let lastResult: EmailResult = { success: false, error: 'No attempts made' }
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      if (attempt > 0) {
        console.log(`[EmailService] Retry attempt ${attempt}/${maxRetries}`)
        await new Promise(resolve => setTimeout(resolve, delayMs))
      }
      
      lastResult = await this.send(email)
      
      if (lastResult.success) {
        return lastResult
      }
    }
    
    return lastResult
  }
}

// Export types for convenience
export type { Email, EmailResult, EmailProvider, EmailProviderType } from './types.ts'
