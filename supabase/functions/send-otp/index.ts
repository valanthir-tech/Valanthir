import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from 'jsr:@supabase/supabase-js@2'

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

    // Send email with OTP code using Resend
    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')
    const RESEND_FROM_EMAIL = Deno.env.get('RESEND_FROM_EMAIL') || 'ManageRestro <noreply@managerestro.com>'
    const SITE_URL = Deno.env.get('SITE_URL') || 'https://managerestro.com'
    const ENVIRONMENT = Deno.env.get('ENVIRONMENT') || Deno.env.get('ENV') || 'production'
    
    let emailSent = false
    let emailError: string | null = null

    if (RESEND_API_KEY) {
      try {
        // Create beautiful HTML email template
        const emailHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verify Your Email - ManageRestro</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f9fafb;">
  <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f9fafb;">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #f97316 0%, #ef4444 100%); padding: 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 600; letter-spacing: -0.5px;">
                Manage<span style="font-weight: 300;">Restro</span>
              </h1>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 40px 30px;">
              <h2 style="margin: 0 0 16px 0; color: #1f2937; font-size: 24px; font-weight: 600;">
                Verify Your Email Address
              </h2>
              <p style="margin: 0 0 32px 0; color: #4b5563; font-size: 16px; line-height: 1.6;">
                Thank you for signing up! Please enter the verification code below to complete your registration and start managing your restaurant.
              </p>
              
              <!-- OTP Code Box -->
              <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); border: 2px solid #fbbf24; border-radius: 12px; padding: 32px; text-align: center; margin: 32px 0;">
                <p style="margin: 0 0 12px 0; color: #92400e; font-size: 14px; font-weight: 500; text-transform: uppercase; letter-spacing: 1px;">
                  Your Verification Code
                </p>
                <div style="font-size: 48px; font-weight: 700; letter-spacing: 16px; color: #1f2937; font-family: 'Courier New', 'Monaco', monospace; margin: 16px 0;">
                  ${otpCode}
                </div>
                <p style="margin: 12px 0 0 0; color: #92400e; font-size: 12px;">
                  Valid for 10 minutes
                </p>
              </div>
              
              <!-- Instructions -->
              <div style="background-color: #f3f4f6; border-radius: 8px; padding: 20px; margin: 32px 0;">
                <p style="margin: 0 0 12px 0; color: #1f2937; font-size: 14px; font-weight: 600;">
                  📝 What to do next:
                </p>
                <ol style="margin: 0; padding-left: 20px; color: #4b5563; font-size: 14px; line-height: 1.8;">
                  <li>Go back to the verification page</li>
                  <li>Enter the 4-digit code shown above</li>
                  <li>Click "Verify Email" to complete your registration</li>
                </ol>
              </div>
              
              <!-- Security Notice -->
              <p style="margin: 32px 0 0 0; color: #6b7280; font-size: 13px; line-height: 1.6; text-align: center;">
                If you didn't request this code, please ignore this email. This code will expire in 10 minutes for security reasons.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 14px;">
                Need help? <a href="${SITE_URL}/contact" style="color: #f97316; text-decoration: none; font-weight: 500;">Contact Support</a>
              </p>
              <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                © ${new Date().getFullYear()} ManageRestro. All rights reserved.
              </p>
              <p style="margin: 8px 0 0 0; color: #9ca3af; font-size: 11px;">
                This is an automated email. Please do not reply.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
        `

        const resendResponse = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: RESEND_FROM_EMAIL,
            to: [email],
            subject: 'Verify Your Email - ManageRestro',
            html: emailHtml,
            tags: [
              { name: 'category', value: 'authentication' },
              { name: 'type', value: 'otp_verification' },
            ],
          }),
        })

        if (!resendResponse.ok) {
          const errorData = await resendResponse.json().catch(() => ({}))
          emailError = errorData.message || `HTTP ${resendResponse.status}`
          console.error('Failed to send email via Resend:', {
            status: resendResponse.status,
            statusText: resendResponse.statusText,
            error: errorData,
          })
        } else {
          const responseData = await resendResponse.json()
          emailSent = true
          console.log('Email sent successfully via Resend:', {
            id: responseData.id,
            email: email,
          })
        }
      } catch (emailError) {
        emailError = emailError instanceof Error ? emailError.message : 'Unknown error'
        console.error('Error sending email via Resend:', emailError)
      }
    } else {
      // No Resend API key configured
      console.warn('RESEND_API_KEY not configured. Email not sent.')
      emailError = 'RESEND_API_KEY not configured'
    }

    // Log OTP for development/testing (always log, even if email sent)
    // This will appear in Supabase Edge Function logs
    console.log('═══════════════════════════════════════')
    console.log('🔐 OTP VERIFICATION CODE')
    console.log('═══════════════════════════════════════')
    console.log(`📧 Email: ${email}`)
    console.log(`🔑 OTP Code: ${otpCode}`)
    console.log(`⏰ Expires: ${otpRecord.expires_at}`)
    console.log('═══════════════════════════════════════')

    // Return response
    // If email failed but OTP was created, still return success (user can request resend)
    // If email succeeded, return success
    const response: {
      success: boolean
      message: string
      email_sent?: boolean
      email_error?: string
      otp_code?: string // Only in development
    } = {
      success: true,
      message: emailSent 
        ? 'OTP sent successfully via email' 
        : 'OTP created successfully. Email sending failed - you can request a resend.',
      email_sent: emailSent,
    }

    if (emailError && !emailSent) {
      response.email_error = emailError
    }

    // In development, return OTP code for testing
    if (ENVIRONMENT === 'development' || ENVIRONMENT === 'dev') {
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
      JSON.stringify({ error: error.message }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})
