/**
 * Email Service Module
 * 
 * Unified email service with provider abstraction.
 * 
 * Usage:
 * ```typescript
 * import { EmailService } from '../_shared/email/index.ts'
 * import { OTPVerificationTemplate } from '../_shared/email/templates/index.ts'
 * 
 * const emailService = new EmailService()
 * const template = new OTPVerificationTemplate()
 * 
 * const { subject, html, text } = template.render({ otpCode: '1234' })
 * 
 * await emailService.send({
 *   to: 'user@example.com',
 *   subject,
 *   html,
 *   text,
 * })
 * ```
 */

// Main email service
export { EmailService } from './email-service.ts'

// Types
export type { 
  Email, 
  EmailResult, 
  EmailProvider, 
  EmailProviderType,
  EmailAttachment,
  EmailAddress,
  RenderedEmail,
  TemplateData,
} from './types.ts'

// Providers (for advanced usage)
export { ResendProvider } from './providers/resend-provider.ts'
export { SESProvider } from './providers/ses-provider.ts'
export { SendGridProvider } from './providers/sendgrid-provider.ts'

// Templates
export { EmailTemplate } from './templates/template-engine.ts'
export { OTPVerificationTemplate } from './templates/otp-verification.ts'
