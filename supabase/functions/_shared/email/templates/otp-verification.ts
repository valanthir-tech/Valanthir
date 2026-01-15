/**
 * OTP Verification Email Template
 * 
 * Beautiful email template for OTP verification emails
 */

import type { RenderedEmail } from '../types.ts'
import { EmailTemplate } from './template-engine.ts'

export interface OTPVerificationData {
  otpCode: string
  siteUrl?: string
  expiryMinutes?: number
  recipientName?: string
}

export class OTPVerificationTemplate extends EmailTemplate<OTPVerificationData> {
  readonly name = 'otp-verification'

  render(data: OTPVerificationData): RenderedEmail {
    const {
      otpCode,
      siteUrl = 'https://dinedex.com',
      expiryMinutes = 10,
      recipientName,
    } = data

    return {
      subject: 'Verify Your Email - DineDex',
      html: this.renderHTML(otpCode, siteUrl, expiryMinutes, recipientName),
      text: this.renderText(otpCode, expiryMinutes, recipientName),
    }
  }

  private renderHTML(
    otpCode: string, 
    siteUrl: string, 
    expiryMinutes: number,
    recipientName?: string
  ): string {
    const greeting = recipientName 
      ? `Hello ${this.escapeHtml(recipientName)},` 
      : 'Hello,'

    const content = `
      ${this.getHeader()}
      
      <!-- Content -->
      <tr>
        <td style="padding: 40px 30px;">
          <h2 style="margin: 0 0 16px 0; color: #1f2937; font-size: 24px; font-weight: 600;">
            Verify Your Email Address
          </h2>
          <p style="margin: 0 0 8px 0; color: #4b5563; font-size: 16px; line-height: 1.6;">
            ${greeting}
          </p>
          <p style="margin: 0 0 32px 0; color: #4b5563; font-size: 16px; line-height: 1.6;">
            Thank you for signing up! Please enter the verification code below to complete your registration and start managing your restaurant.
          </p>
          
          <!-- OTP Code Box -->
          <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); border: 2px solid #fbbf24; border-radius: 12px; padding: 32px; text-align: center; margin: 32px 0;">
            <p style="margin: 0 0 12px 0; color: #92400e; font-size: 14px; font-weight: 500; text-transform: uppercase; letter-spacing: 1px;">
              Your Verification Code
            </p>
            <div style="font-size: 48px; font-weight: 700; letter-spacing: 16px; color: #1f2937; font-family: 'Courier New', 'Monaco', monospace; margin: 16px 0;">
              ${this.escapeHtml(otpCode)}
            </div>
            <p style="margin: 12px 0 0 0; color: #92400e; font-size: 12px;">
              Valid for ${expiryMinutes} minutes
            </p>
          </div>
          
          <!-- Instructions -->
          <div style="background-color: #f3f4f6; border-radius: 8px; padding: 20px; margin: 32px 0;">
            <p style="margin: 0 0 12px 0; color: #1f2937; font-size: 14px; font-weight: 600;">
              📝 What to do next:
            </p>
            <ol style="margin: 0; padding-left: 20px; color: #4b5563; font-size: 14px; line-height: 1.8;">
              <li>Go back to the verification page</li>
              <li>Enter the ${otpCode.length}-digit code shown above</li>
              <li>Click "Verify Email" to complete your registration</li>
            </ol>
          </div>
          
          <!-- Security Notice -->
          <p style="margin: 32px 0 0 0; color: #6b7280; font-size: 13px; line-height: 1.6; text-align: center;">
            If you didn't request this code, please ignore this email. This code will expire in ${expiryMinutes} minutes for security reasons.
          </p>
        </td>
      </tr>
      
      ${this.getFooter({ siteUrl })}
    `

    return this.wrapInContainer(content)
  }

  private renderText(
    otpCode: string, 
    expiryMinutes: number,
    recipientName?: string
  ): string {
    const greeting = recipientName ? `Hello ${recipientName},` : 'Hello,'

    return `
VERIFY YOUR EMAIL - DINEDEX
============================

${greeting}

Thank you for signing up! Please enter the verification code below to complete your registration and start managing your restaurant.

YOUR VERIFICATION CODE
----------------------
${otpCode}
----------------------
Valid for ${expiryMinutes} minutes

WHAT TO DO NEXT:
1. Go back to the verification page
2. Enter the ${otpCode.length}-digit code shown above
3. Click "Verify Email" to complete your registration

SECURITY NOTICE:
If you didn't request this code, please ignore this email. This code will expire in ${expiryMinutes} minutes for security reasons.

---
© ${this.getCurrentYear()} DineDex. All rights reserved.
This is an automated email. Please do not reply.
    `.trim()
  }
}
