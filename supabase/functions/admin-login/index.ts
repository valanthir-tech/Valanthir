
/**
 * Admin Login Edge Function
 * 
 * Secure passwordless login flow for Super Admins.
 * 
 * Features:
 * - Rate limiting by IP and Email
 * - Admin status verification
 * - Generic response to prevent enumeration
 * - Custom HTML Magic Link email
 */

import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from 'jsr:@supabase/supabase-js@2'
import { EmailService } from '../_shared/email/email-service.ts'
import { AdminMagicLinkTemplate } from '../_shared/email/templates/index.ts'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '86400',
}

// Rate limit configuration
const MAX_ATTEMPTS = 5
const WINDOW_MINUTES = 15
const BLOCK_DURATION_MINUTES = 60

Deno.serve(async (req) => {
    // Handle CORS
    if (req.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: corsHeaders })
    }

    try {
        const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
        const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

        // Service role client needed for admin operations & rate limiting table access
        const supabase = createClient(supabaseUrl, supabaseServiceKey, {
            auth: {
                autoRefreshToken: false,
                persistSession: false
            }
        })

        const { email } = await req.json()
        const clientIp = req.headers.get('x-forwarded-for') || 'unknown'
        const userAgent = req.headers.get('user-agent') || 'Unknown Browser'

        if (!email) {
            return new Response(
                JSON.stringify({ error: 'Email is required' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // =========================================================================
        // 1. RATE LIMITING
        // =========================================================================

        // Check if identifier is blocked
        const now = new Date()
        const identifier = `${email}:${clientIp}` // Limit per email+ip combo

        const { data: limitData, error: limitError } = await supabase
            .from('admin_auth_rate_limits')
            .select('*')
            .eq('identifier', identifier)
            .single()

        if (limitData) {
            // Check if currently blocked
            if (limitData.blocked_until && new Date(limitData.blocked_until) > now) {
                console.warn(`[Blocked] Rate limit exceeded for ${identifier}`)
                // Return success to hide blocking status (security thru obscurity for attackers)
                // Or return generic error "Too many attempts, please try again later"
                return new Response(
                    JSON.stringify({ success: true, message: 'If verified, a login link will be sent to your email.' }),
                    { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                )
            }

            // Check window expiry - reset if window passed
            const lastAttempt = new Date(limitData.last_attempt)
            const windowAgo = new Date(now.getTime() - WINDOW_MINUTES * 60 * 1000)

            if (lastAttempt < windowAgo) {
                // Reset
                await supabase
                    .from('admin_auth_rate_limits')
                    .update({ attempt_count: 1, last_attempt: now.toISOString(), blocked_until: null })
                    .eq('id', limitData.id)
            } else {
                // Increment
                const newCount = limitData.attempt_count + 1
                let blockedUntil = null

                if (newCount > MAX_ATTEMPTS) {
                    blockedUntil = new Date(now.getTime() + BLOCK_DURATION_MINUTES * 60 * 1000).toISOString()
                }

                await supabase
                    .from('admin_auth_rate_limits')
                    .update({
                        attempt_count: newCount,
                        last_attempt: now.toISOString(),
                        blocked_until: blockedUntil
                    })
                    .eq('id', limitData.id)

                if (newCount > MAX_ATTEMPTS) {
                    // Blocked just now
                    return new Response(
                        JSON.stringify({ success: true, message: 'If verified, a login link will be sent to your email.' }),
                        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
                    )
                }
            }
        } else {
            // Create new record
            await supabase
                .from('admin_auth_rate_limits')
                .insert({ identifier, attempt_count: 1 })
        }

        // =========================================================================
        // 2. VERIFY ADMIN STATUS
        // =========================================================================

        // First, check if email exists in auth.users to get UUID
        // We search profiles by email directly IF profiles has email column (it does)
        // AND check is_super_admin

        // Note: We use 'profiles' table which we know exists and has 'is_super_admin'
        // But we need the 'id' to generate the link
        // Note: We use 'admin_users_view' which joins auth.users and user_profiles
        // This view is created by migration 20260127000000_add_super_admin_to_user_profiles.sql
        const { data: profile, error: profileError } = await supabase
            .from('admin_users_view')
            .select('id, is_super_admin')
            .eq('email', email)
            .single()

        // Generic Response Function
        const sendGenericResponse = () => {
            return new Response(
                JSON.stringify({
                    success: true,
                    message: 'If verified, a login link will be sent to your email.'
                }),
                { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        if (profileError || !profile || !profile.is_super_admin) {
            // Failed admin check
            console.warn(`[Auth Attempt] Failed admin check for ${email} (Profile exists: ${!!profile})`)
            return sendGenericResponse()
        }

        // =========================================================================
        // 3. GENERATE MAGIC LINK
        // =========================================================================

        // Use ADMIN_SITE_URL (separate from DineDex's SITE_URL)
        const adminSiteUrl = Deno.env.get('ADMIN_SITE_URL') || Deno.env.get('SITE_URL') || 'http://localhost:3001'

        const { data: linkData, error: linkError } = await supabase.auth.admin.generateLink({
            type: 'magiclink',
            email: email,
            options: {
                redirectTo: `${adminSiteUrl}/dashboard`
            }
        })

        if (linkError || !linkData.properties?.action_link) {
            console.error('Error generating link:', linkError)
            return sendGenericResponse() // Graceful fail
        }

        const actionLink = linkData.properties.action_link

        // =========================================================================
        // 4. SEND EMAIL
        // =========================================================================

        const emailService = new EmailService()

        // Sanitize 'from' address to remove any potential shell quotes
        let fromAddress = Deno.env.get('ADMIN_FROM_EMAIL') || 'Valanthir <noreply@valanthir.com>'
        fromAddress = fromAddress.replace(/^"|"$/g, '').trim()

        if (emailService.isConfigured()) {
            const template = new AdminMagicLinkTemplate()
            const { subject, html, text } = template.render({
                actionLink,
                siteUrl: adminSiteUrl,
                ipAddress: clientIp,
                browser: userAgent
            })

            const result = await emailService.send({
                to: email,
                from: fromAddress,
                subject,
                html,
                text,
                tags: { category: 'authentication', type: 'admin_login' }
            })

            if (result.success) {
                console.log(`[Auth Success] Magic link sent to ${email}`)
            } else {
                console.error(`[Auth Error] Failed to send email to ${email}:`, result.error)
            }
        } else {
            console.error('Email service not configured - cannot send magic link')
            if (Deno.env.get('ENVIRONMENT') === 'development') {
                console.log('MAGIC LINK (DEV ONLY):', actionLink)
            }
        }

        return sendGenericResponse()

    } catch (error) {
        console.error('Unexpected error:', error)
        return new Response(
            JSON.stringify({ error: 'Internal server error' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
})
