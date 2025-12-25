import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from 'jsr:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    })

    const { user_id, email } = await req.json()

    if (!user_id || !email) {
      return new Response(
        JSON.stringify({ error: 'user_id and email are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Get OTP from database
    const { data: otpData, error: otpError } = await supabase
      .from('email_otp_verifications')
      .select('otp_code, expires_at')
      .eq('user_id', user_id)
      .eq('purpose', 'email_verification')
      .is('verified_at', null)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (otpError || !otpData) {
      console.error('OTP not found:', otpError)
      return new Response(
        JSON.stringify({ error: 'OTP not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const otpCode = otpData.otp_code

    // Send email via Supabase Auth (this will use Supabase's email service)
    // We'll customize the email to include OTP
    const { error: emailError } = await supabase.auth.admin.generateLink({
      type: 'signup',
      email: email,
      options: {
        redirectTo: `${Deno.env.get('SITE_URL') || 'http://localhost:3000'}/manage-restro/verify-otp?verified=true`,
        data: {
          otp_code: otpCode,
          verification_code: otpCode, // Also include as verification_code
        }
      }
    })

    // Log OTP for development
    console.log('═══════════════════════════════════════')
    console.log('🔐 OTP VERIFICATION CODE')
    console.log('═══════════════════════════════════════')
    console.log(`📧 Email: ${email}`)
    console.log(`🔑 OTP Code: ${otpCode}`)
    console.log(`⏰ Expires: ${otpData.expires_at}`)
    console.log('═══════════════════════════════════════')

    if (emailError) {
      console.error('Error sending email:', emailError)
      return new Response(
        JSON.stringify({ error: 'Failed to send email', details: emailError.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        message: 'Verification email sent with OTP',
        // In development, return OTP
        ...(Deno.env.get('ENVIRONMENT') === 'development' ? { otp_code: otpCode } : {})
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Error in send-otp-email function:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
