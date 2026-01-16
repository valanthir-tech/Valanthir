/**
 * OTP Verification Email Template
 * 
 * Professional email template for OTP verification emails
 * Uses DineDex brand colors: Primary Orange #F97316, Secondary Red #EF4444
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

  // DineDex Brand Colors
  private readonly colors = {
    primary: '#F97316',      // Orange 500
    primaryDark: '#ea580c',  // Orange 600
    primaryLight: '#fb923c', // Orange 400
    secondary: '#EF4444',    // Red 500
    dark: '#111827',         // Gray 900
    darkMuted: '#374151',    // Gray 700
    textPrimary: '#1f2937',  // Gray 800
    textSecondary: '#4b5563', // Gray 600
    textMuted: '#6b7280',    // Gray 500
    background: '#f9fafb',   // Gray 50
    backgroundAlt: '#f3f4f6', // Gray 100
    border: '#e5e7eb',       // Gray 200
    white: '#ffffff',
  }

  // DineDex SVG Logo (Base64 encoded for email compatibility)
  private readonly logoSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 512 512">
      <defs>
        <linearGradient id="orange-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#fb923c"/>
          <stop offset="100%" style="stop-color:#ea580c"/>
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="110" fill="url(#orange-grad)"/>
      <ellipse cx="256" cy="160" rx="180" ry="100" fill="rgba(255,255,255,0.1)"/>
      <g stroke="white" stroke-width="22" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M150 96v96c0 28 16 44 32 48v176c0 12 10 22 22 22s22-10 22-22V240c16-4 32-20 32-48V96"/>
        <line x1="166" y1="96" x2="166" y2="160"/>
        <line x1="204" y1="96" x2="204" y2="160"/>
        <line x1="242" y1="96" x2="242" y2="160"/>
      </g>
      <path d="M340 96c0 0-48 48-48 128v32c0 12 10 22 22 22h16v144c0 12 10 22 22 22s22-10 22-22V96z" 
            fill="white" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `

  render(data: OTPVerificationData): RenderedEmail {
    const {
      otpCode,
      siteUrl = 'https://dinedex.valanthir.com',
      expiryMinutes = 10,
      recipientName,
    } = data

    return {
      subject: 'Your Verification Code - DineDex',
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
      ? `Dear ${this.escapeHtml(recipientName)},` 
      : 'Dear Valued Customer,'

    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>Verify Your Email - DineDex</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: ${this.colors.background}; -webkit-font-smoothing: antialiased;">
  <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: ${this.colors.background};">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 600px; width: 100%; background-color: ${this.colors.white}; border-radius: 16px; box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08); overflow: hidden;">
          
          <!-- Header with Logo -->
          <tr>
            <td style="background: linear-gradient(135deg, ${this.colors.primary} 0%, ${this.colors.primaryDark} 100%); padding: 40px 40px 36px 40px; text-align: center;">
              <table role="presentation" style="width: 100%;">
                <tr>
                  <td align="center">
                    <!-- Logo -->
                    <div style="margin-bottom: 16px;">
                      ${this.logoSvg}
                    </div>
                    <!-- Brand Name -->
                    <h1 style="margin: 0; color: ${this.colors.white}; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;">
                      DineDex
                    </h1>
                    <p style="margin: 6px 0 0 0; color: rgba(255,255,255,0.85); font-size: 14px; font-weight: 400;">
                      Restaurant Management Platform
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Main Content -->
          <tr>
            <td style="padding: 40px 40px 32px 40px;">
              <!-- Title -->
              <h2 style="margin: 0 0 24px 0; color: ${this.colors.textPrimary}; font-size: 22px; font-weight: 600; text-align: center;">
                Email Verification
              </h2>
              
              <!-- Greeting -->
              <p style="margin: 0 0 16px 0; color: ${this.colors.textPrimary}; font-size: 15px; line-height: 1.6;">
                ${greeting}
              </p>
              <p style="margin: 0 0 32px 0; color: ${this.colors.textSecondary}; font-size: 15px; line-height: 1.7;">
                We received a request to verify your email address. Please use the verification code below to complete your registration.
              </p>
              
              <!-- OTP Code Box -->
              <div style="background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%); border: 2px solid ${this.colors.primary}; border-radius: 12px; padding: 32px; text-align: center; margin: 0 0 32px 0;">
                <p style="margin: 0 0 12px 0; color: ${this.colors.primaryDark}; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 2px;">
                  Your Verification Code
                </p>
                <div style="font-size: 40px; font-weight: 700; letter-spacing: 10px; color: ${this.colors.dark}; font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', Consolas, monospace; margin: 12px 0; padding: 8px 0;">
                  ${this.escapeHtml(otpCode)}
                </div>
                <p style="margin: 12px 0 0 0; color: ${this.colors.textMuted}; font-size: 13px;">
                  This code expires in <strong style="color: ${this.colors.primaryDark};">${expiryMinutes} minutes</strong>
                </p>
              </div>
              
              <!-- Instructions -->
              <div style="background-color: ${this.colors.backgroundAlt}; border-radius: 10px; padding: 24px; margin-bottom: 32px;">
                <p style="margin: 0 0 16px 0; color: ${this.colors.textPrimary}; font-size: 14px; font-weight: 600;">
                  How to verify your email:
                </p>
                <table role="presentation" style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 10px 0;">
                      <table role="presentation">
                        <tr>
                          <td style="width: 28px; vertical-align: top;">
                            <div style="width: 22px; height: 22px; background-color: ${this.colors.primary}; border-radius: 50%; text-align: center; line-height: 22px; font-size: 11px; font-weight: 700; color: ${this.colors.white};">1</div>
                          </td>
                          <td style="color: ${this.colors.textSecondary}; font-size: 14px; line-height: 1.5; padding-left: 12px;">
                            Return to the verification page in your browser
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 0;">
                      <table role="presentation">
                        <tr>
                          <td style="width: 28px; vertical-align: top;">
                            <div style="width: 22px; height: 22px; background-color: ${this.colors.primary}; border-radius: 50%; text-align: center; line-height: 22px; font-size: 11px; font-weight: 700; color: ${this.colors.white};">2</div>
                          </td>
                          <td style="color: ${this.colors.textSecondary}; font-size: 14px; line-height: 1.5; padding-left: 12px;">
                            Enter the ${otpCode.length}-digit verification code shown above
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 0;">
                      <table role="presentation">
                        <tr>
                          <td style="width: 28px; vertical-align: top;">
                            <div style="width: 22px; height: 22px; background-color: ${this.colors.primary}; border-radius: 50%; text-align: center; line-height: 22px; font-size: 11px; font-weight: 700; color: ${this.colors.white};">3</div>
                          </td>
                          <td style="color: ${this.colors.textSecondary}; font-size: 14px; line-height: 1.5; padding-left: 12px;">
                            Click "Verify" to complete your registration
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
              </div>
              
              <!-- Security Notice -->
              <div style="background-color: #fefce8; border: 1px solid #fef08a; border-radius: 8px; padding: 16px 20px;">
                <p style="margin: 0; color: #854d0e; font-size: 13px; line-height: 1.6;">
                  <strong>Security Notice:</strong> If you did not request this verification code, please disregard this email. Your account remains secure.
                </p>
              </div>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: ${this.colors.backgroundAlt}; padding: 28px 40px; border-top: 1px solid ${this.colors.border};">
              <table role="presentation" style="width: 100%;">
                <tr>
                  <td style="text-align: center;">
                    <p style="margin: 0 0 8px 0; color: ${this.colors.textMuted}; font-size: 13px;">
                      Need assistance? Contact our support team
                    </p>
                    <p style="margin: 0 0 20px 0;">
                      <a href="mailto:support@valanthir.com" style="color: ${this.colors.primary}; text-decoration: none; font-size: 13px; font-weight: 600;">support@valanthir.com</a>
                    </p>
                    <div style="border-top: 1px solid ${this.colors.border}; padding-top: 20px;">
                      <p style="margin: 0 0 4px 0; color: ${this.colors.textMuted}; font-size: 12px;">
                        &copy; ${this.getCurrentYear()} DineDex by Valanthir Tech
                      </p>
                      <p style="margin: 0; color: #9ca3af; font-size: 11px;">
                        This is an automated message. Please do not reply directly to this email.
                      </p>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `
  }

  private renderText(
    otpCode: string, 
    expiryMinutes: number,
    recipientName?: string
  ): string {
    const greeting = recipientName ? `Dear ${recipientName},` : 'Dear Valued Customer,'

    return `
DINEDEX - EMAIL VERIFICATION
=============================

${greeting}

We received a request to verify your email address. Please use the verification code below to complete your registration.

VERIFICATION CODE: ${otpCode}
Valid for ${expiryMinutes} minutes

HOW TO VERIFY YOUR EMAIL:
1. Return to the verification page in your browser
2. Enter the ${otpCode.length}-digit verification code
3. Click "Verify" to complete your registration

SECURITY NOTICE:
If you did not request this verification code, please disregard this email. Your account remains secure.

Need assistance? Contact our support team at support@valanthir.com

---
(c) ${this.getCurrentYear()} DineDex by Valanthir Tech. All rights reserved.
This is an automated message. Please do not reply directly to this email.
    `.trim()
  }
}
