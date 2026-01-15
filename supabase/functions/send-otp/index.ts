/**
 * Send OTP Edge Function
 * 
 * Creates an OTP verification code and sends it via email.
 * Uses the abstracted email service for easy provider switching.
 * 
 * Environment Variables:
 * - EMAIL_PROVIDER: 'resend' | 'ses' | 'sendgrid' (default: 'resend')
 * - RESEND_API_KEY: API key for Resend
 * - RESEND_FROM_EMAIL: Default sender (optional)
 * - SITE_URL: Site URL for email links
 */

import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from 'jsr:@supabase/supabase-js@2'
import { EmailService } from '../_shared/email/email-service.ts'
import { OTPVerificationTemplate } from '../_shared/email/templates/otp-verification.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { 
      status: 204,
      headers: corsHeaders 
    })
  }

  try {
    // Get Supabase client with service role
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })

    const { email, user_id, purpose = 'email_verification' } = await req.json()

    if (!email) {
      return new Response(
        JSON.stringify({ error: 'Email is required' }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Create OTP verification record
    const { data: otpData, error: otpError } = await supabase.rpc('create_otp_verification', {
      p_email: email,
      p_user_id: user_id || null,
      p_purpose: purpose
    })

    if (otpError || !otpData || otpData.length === 0) {
      console.error('Error creating OTP:', otpError)
      return new Response(
        JSON.stringify({ error: 'Failed to create OTP verification' }),
        { 
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    const otpRecord = otpData[0]
    const otpCode = otpRecord.otp_code

    // =========================================================================
    // SEND EMAIL USING ABSTRACTED EMAIL SERVICE
    // =========================================================================
    
    const SITE_URL = Deno.env.get('SITE_URL') || 'https://dinedex.com'
    const ENVIRONMENT = Deno.env.get('ENVIRONMENT') || Deno.env.get('ENV') || 'production'
    
    let emailSent = false
    let emailError: string | null = null
    let providerUsed: string | null = null

    try {
      // Initialize email service (uses EMAIL_PROVIDER env var, defaults to 'resend')
      const emailService = new EmailService()
      providerUsed = emailService.getProviderName()

      // Check if email service is configured
      if (!emailService.isConfigured()) {
        console.warn('[send-otp] Email service not configured. Email not sent.')
        emailError = 'Email service not configured'
      } else {
        // Render email template
        const template = new OTPVerificationTemplate()
        const { subject, html, text } = template.render({
          otpCode,
          siteUrl: SITE_URL,
          expiryMinutes: 10,
        })

        // Send email
        const result = await emailService.send({
          to: email,
          subject,
          html,
          text,
          tags: {
            category: 'authentication',
            type: 'otp_verification',
            purpose: purpose,
          },
        })

        if (result.success) {
          emailSent = true
          console.log(`[send-otp] Email sent successfully via ${providerUsed}`)
        } else {
          emailError = result.error || 'Unknown error'
          console.error(`[send-otp] Email send failed via ${providerUsed}:`, emailError)
        }
      }
    } catch (err) {
      emailError = err instanceof Error ? err.message : 'Unknown error'
      console.error('[send-otp] Email service error:', err)
    }

    // =========================================================================
    // RETURN RESPONSE
    // =========================================================================
    
    // OTP was created - return success even if email failed (user can request resend)
    const response: {
      success: boolean
      message: string
      email_sent?: boolean
      email_error?: string
      provider?: string
      otp_code?: string // Only in development
    } = {
      success: true,
      message: emailSent 
        ? 'OTP sent successfully via email' 
        : 'OTP created successfully. Email sending failed - you can request a resend.',
      email_sent: emailSent,
      provider: providerUsed || undefined,
    }

    if (emailError && !emailSent) {
      response.email_error = emailError
    }

    // In development, include OTP in response for testing
    if (ENVIRONMENT === 'development') {
      response.otp_code = otpCode
    }

    return new Response(
      JSON.stringify(response),
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  } catch (error) {
    console.error('Error in send-otp function:', error)
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})
