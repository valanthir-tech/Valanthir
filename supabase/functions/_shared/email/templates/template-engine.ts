/**
 * Email Template Engine
 * 
 * Base class for email templates with common utilities
 */

import type { RenderedEmail, TemplateData } from '../types.ts'

/**
 * Abstract base class for email templates
 */
export abstract class EmailTemplate<T extends TemplateData = TemplateData> {
  /**
   * Template name for logging
   */
  abstract readonly name: string

  /**
   * Render the email template with provided data
   * @param data - Template-specific data
   * @returns Rendered email with subject, html, and text
   */
  abstract render(data: T): RenderedEmail

  /**
   * Get current year for copyright notices
   */
  protected getCurrentYear(): number {
    return new Date().getFullYear()
  }

  /**
   * Escape HTML to prevent XSS
   */
  protected escapeHtml(text: string): string {
    const htmlEntities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }
    return text.replace(/[&<>"']/g, char => htmlEntities[char] || char)
  }

  /**
   * Create a styled button for HTML emails
   */
  protected createButton(text: string, url: string, options?: {
    backgroundColor?: string
    textColor?: string
    borderRadius?: string
    padding?: string
  }): string {
    const {
      backgroundColor = '#f97316',
      textColor = '#ffffff',
      borderRadius = '8px',
      padding = '14px 28px',
    } = options || {}

    return `
      <a href="${this.escapeHtml(url)}" 
         style="display: inline-block; 
                background-color: ${backgroundColor}; 
                color: ${textColor}; 
                text-decoration: none; 
                padding: ${padding}; 
                border-radius: ${borderRadius}; 
                font-weight: 600;
                font-size: 16px;">
        ${this.escapeHtml(text)}
      </a>
    `
  }

  /**
   * Get base email styles
   */
  protected getBaseStyles(): string {
    return `
      body {
        margin: 0;
        padding: 0;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        background-color: #f9fafb;
        -webkit-font-smoothing: antialiased;
      }
    `
  }

  /**
   * Get common header HTML
   */
  protected getHeader(options?: { logoText?: string; gradientFrom?: string; gradientTo?: string }): string {
    const {
      logoText = 'DineDex',
      gradientFrom = '#f97316',
      gradientTo = '#ef4444',
    } = options || {}

    return `
      <tr>
        <td style="background: linear-gradient(135deg, ${gradientFrom} 0%, ${gradientTo} 100%); padding: 40px 30px; text-align: center;">
          <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 600; letter-spacing: -0.5px;">
            ${this.escapeHtml(logoText)}
          </h1>
        </td>
      </tr>
    `
  }

  /**
   * Get common footer HTML
   */
  protected getFooter(options?: { 
    siteUrl?: string 
    showSupport?: boolean 
    companyName?: string 
  }): string {
    const {
      siteUrl = 'https://dinedex.com',
      showSupport = true,
      companyName = 'DineDex',
    } = options || {}

    return `
      <tr>
        <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
          ${showSupport ? `
            <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 14px;">
              Need help? <a href="${siteUrl}/contact" style="color: #f97316; text-decoration: none; font-weight: 500;">Contact Support</a>
            </p>
          ` : ''}
          <p style="margin: 0; color: #9ca3af; font-size: 12px;">
            © ${this.getCurrentYear()} ${this.escapeHtml(companyName)}. All rights reserved.
          </p>
          <p style="margin: 8px 0 0 0; color: #9ca3af; font-size: 11px;">
            This is an automated email. Please do not reply.
          </p>
        </td>
      </tr>
    `
  }

  /**
   * Wrap content in standard email container
   */
  protected wrapInContainer(content: string): string {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>DineDex</title>
  <style>${this.getBaseStyles()}</style>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f9fafb;">
  <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f9fafb;">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
          ${content}
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `
  }
}
