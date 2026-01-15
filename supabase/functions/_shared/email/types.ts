/**
 * Email Service Types
 * 
 * Abstract interfaces for email providers allowing easy swapping
 * between Resend, AWS SES, SendGrid, or any other provider.
 */

// ============================================================================
// CORE TYPES
// ============================================================================

/**
 * Supported email provider types
 */
export type EmailProviderType = 'resend' | 'ses' | 'sendgrid' | 'smtp'

/**
 * Email address with optional name
 */
export interface EmailAddress {
  email: string
  name?: string
}

/**
 * Email attachment
 */
export interface EmailAttachment {
  /** Filename as it will appear in the email */
  filename: string
  /** Base64 encoded content or raw string */
  content: string
  /** MIME type (e.g., 'application/pdf') */
  contentType?: string
}

/**
 * Email message structure
 */
export interface Email {
  /** Recipient email(s) */
  to: string | string[]
  /** Sender email (uses default if not provided) */
  from?: string
  /** Email subject line */
  subject: string
  /** HTML content */
  html: string
  /** Plain text content (fallback) */
  text?: string
  /** CC recipients */
  cc?: string | string[]
  /** BCC recipients */
  bcc?: string | string[]
  /** Reply-to address */
  replyTo?: string
  /** Custom headers */
  headers?: Record<string, string>
  /** Tags for categorization/analytics */
  tags?: Record<string, string>
  /** File attachments */
  attachments?: EmailAttachment[]
}

/**
 * Result of email send operation
 */
export interface EmailResult {
  /** Whether the email was sent successfully */
  success: boolean
  /** Provider's message ID for tracking */
  messageId?: string
  /** Error message if failed */
  error?: string
  /** Provider-specific response data */
  rawResponse?: unknown
}

// ============================================================================
// PROVIDER INTERFACE
// ============================================================================

/**
 * Email provider interface
 * 
 * All email providers must implement this interface to be compatible
 * with the email service.
 */
export interface EmailProvider {
  /** Provider name for logging */
  readonly name: string
  
  /**
   * Send a single email
   * @param email - Email message to send
   * @returns Result with success status and optional message ID
   */
  send(email: Email): Promise<EmailResult>
  
  /**
   * Send multiple emails in batch
   * @param emails - Array of email messages
   * @returns Array of results for each email
   */
  sendBatch(emails: Email[]): Promise<EmailResult[]>
  
  /**
   * Validate provider configuration
   * @returns true if provider is properly configured
   */
  isConfigured(): boolean
}

// ============================================================================
// TEMPLATE TYPES
// ============================================================================

/**
 * Template data - any key-value pairs for template rendering
 */
export interface TemplateData {
  [key: string]: unknown
}

/**
 * Rendered email content from a template
 */
export interface RenderedEmail {
  subject: string
  html: string
  text: string
}

// ============================================================================
// CONFIGURATION TYPES
// ============================================================================

/**
 * Email service configuration
 */
export interface EmailServiceConfig {
  /** Primary provider to use */
  provider: EmailProviderType
  /** Fallback provider if primary fails */
  fallbackProvider?: EmailProviderType
  /** Default sender address */
  defaultFrom: string
  /** Default reply-to address */
  defaultReplyTo?: string
  /** Enable detailed logging */
  debug?: boolean
}

/**
 * Resend-specific configuration
 */
export interface ResendConfig {
  apiKey: string
  defaultFrom?: string
}

/**
 * AWS SES-specific configuration
 */
export interface SESConfig {
  accessKeyId: string
  secretAccessKey: string
  region: string
  defaultFrom?: string
}

/**
 * SendGrid-specific configuration
 */
export interface SendGridConfig {
  apiKey: string
  defaultFrom?: string
}

/**
 * Generic SMTP configuration
 */
export interface SMTPConfig {
  host: string
  port: number
  secure?: boolean
  auth: {
    user: string
    pass: string
  }
  defaultFrom?: string
}
