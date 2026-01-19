import { EmailTemplate } from './template-engine.ts'
import type { RenderedEmail, TemplateData } from '../types.ts'

export interface AdminMagicLinkData extends TemplateData {
    actionLink: string
    siteUrl: string
    expiryMinutes?: number
    requestTime?: string
    ipAddress?: string
    browser?: string
}

export class AdminMagicLinkTemplate extends EmailTemplate<AdminMagicLinkData> {
    readonly name = 'admin-magic-link'

    render(data: AdminMagicLinkData): RenderedEmail {
        return {
            subject: this.renderSubject(),
            html: this.renderHtml(data),
            text: this.renderText(data)
        }
    }

    protected renderSubject(): string {
        return 'Secure Login - Valanthir Admin Panel'
    }

    protected renderHtml(data: AdminMagicLinkData): string {
        const { actionLink, siteUrl, expiryMinutes = 60, requestTime, ipAddress, browser } = data

        // Fallback values
        const time = requestTime || new Date().toLocaleString()
        const ip = ipAddress || 'Unknown'
        const browserName = browser || 'Unknown Browser'

        return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Valanthir Admin Login</title>
    <style>
        body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #000000; color: #ffffff; }
        .container { max-width: 480px; margin: 0 auto; padding: 40px 20px; }
        .card { background-color: #111111; border: 1px solid #333333; border-radius: 12px; padding: 32px; box-shadow: 0 4px 24px rgba(0, 0, 0, 0.5); }
        .logo { margin-bottom: 24px; text-align: center; }
        .logo img { height: 32px; }
        .title { font-size: 24px; font-weight: 600; margin-bottom: 8px; text-align: center; color: #ffffff; }
        .subtitle { font-size: 14px; color: #888888; text-align: center; margin-bottom: 32px; line-height: 1.5; }
        .button-container { text-align: center; margin-bottom: 32px; }
        .button { display: inline-block; background-color: #ffffff; color: #000000; font-weight: 600; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-size: 14px; transition: background-color 0.2s; }
        .button:hover { background-color: #e0e0e0; }
        .security-info { background-color: #1a1a1a; border-radius: 8px; padding: 16px; margin-bottom: 24px; font-size: 12px; color: #aaaaaa; }
        .info-row { display: flex; justify-content: space-between; margin-bottom: 8px; }
        .info-row:last-child { margin-bottom: 0; }
        .info-label { color: #666666; }
        .footer { text-align: center; font-size: 12px; color: #444444; margin-top: 32px; }
        .expiry-note { font-size: 12px; color: #666666; text-align: center; margin-top: 16px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="card">
            <div class="logo">
                <!-- Replace with Valanthir Logo URL if available, using text for now or placeholder -->
                <span style="font-weight: 700; font-size: 20px; letter-spacing: -0.5px;">Valanthir</span>
            </div>
            
            <h1 class="title">Admin Access Request</h1>
            <p class="subtitle">A request was made to access the Valanthir Admin Panel using this email address.</p>
            
            <div class="button-container">
                <a href="${actionLink}" class="button">Sign in to Admin Panel</a>
            </div>

            <p class="expiry-note">This link will expire in ${expiryMinutes} minutes.</p>
            
            <div class="security-info">
                <div class="info-row">
                    <span class="info-label">Time</span>
                    <span>${time}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">IP Address</span>
                    <span>${ip}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Device</span>
                    <span>${browserName}</span>
                </div>
            </div>

            <p style="font-size: 12px; color: #666666; text-align: center; line-height: 1.5;">
                If you did not request this email, please ignore it. Your account is safe.<br>
                For security, do not forward this email to anyone.
            </p>
        </div>
        
        <div class="footer">
            &copy; ${new Date().getFullYear()} Valanthir Technologies. All rights reserved.
        </div>
    </div>
</body>
</html>
    `
    }

    protected renderText(data: AdminMagicLinkData): string {
        const { actionLink, expiryMinutes = 60 } = data
        return `
Valanthir Admin Access

Use the link below to sign in to the Admin Panel:
${actionLink}

This link will expire in ${expiryMinutes} minutes.
If you did not request this, please ignore this email.
    `
    }
}
