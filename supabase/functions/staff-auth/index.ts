import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import * as djwt from "https://deno.land/x/djwt@v3.0.1/mod.ts";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req: Request) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
            { auth: { persistSession: false } }
        )

        const { action, email, pin, refresh_token, device_info } = await req.json()

        if (action === 'login') {
            if (!email || !pin) throw new Error('Email and PIN required')

            // 1. Verify credentials
            const { data: staff, error: staffError } = await supabaseClient
                .from('staff')
                .select('id, restaurant_id, role_id, pin_code, role:roles(name)')
                .eq('email', email.toLowerCase())
                .eq('status', 'active')
                .single()

            if (staffError || !staff || staff.pin_code !== pin) {
                return new Response(
                    JSON.stringify({ success: false, error: 'Invalid credentials' }),
                    { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401 }
                )
            }

            // 2. Get Signing Secret
            // Try restaurant specific first, then global
            let secretKey = ''

            const { data: secretData } = await supabaseClient
                .from('jwt_secrets')
                .select('secret')
                .eq('restaurant_id', staff.restaurant_id)
                .eq('is_active', true)
                .maybeSingle()

            if (secretData) {
                secretKey = secretData.secret
            } else {
                const { data: globalSecret } = await supabaseClient
                    .from('jwt_secrets')
                    .select('secret')
                    .is('restaurant_id', null)
                    .eq('is_active', true)
                    .single()

                if (globalSecret) {
                    secretKey = globalSecret.secret
                } else {
                    // SECURITY: Do not use a fallback secret. Fail securely.
                    return new Response(
                        JSON.stringify({ success: false, error: 'Authentication configuration error. Please contact support.' }),
                        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
                    )
                }
            }

            // 3. Generate Access Token (JWT)
            // We need to import crypto key
            const key = await crypto.subtle.importKey(
                "raw",
                new TextEncoder().encode(secretKey),
                { name: "HMAC", hash: "SHA-256" },
                false,
                ["sign"]
            )

            const payload = {
                sub: staff.id,
                staff_id: staff.id,
                restaurant_id: staff.restaurant_id,
                role_id: staff.role_id,
                role: staff.role?.name,
                iat: Math.floor(Date.now() / 1000),
                exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour
            }

            const accessToken = await djwt.create({ alg: "HS256", typ: "JWT" }, payload, key)

            // 4. Generate Refresh Token
            const refreshToken = crypto.randomUUID()
            // Hash it
            const tokenHash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(refreshToken))
            const tokenHashHex = Array.from(new Uint8Array(tokenHash))
                .map(b => b.toString(16).padStart(2, '0'))
                .join('')

            // 5. Store Refresh Token
            const { error: tokenError } = await supabaseClient
                .from('staff_refresh_tokens')
                .insert({
                    staff_id: staff.id,
                    token_hash: tokenHashHex,
                    device_info: device_info || {},
                    expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
                })

            if (tokenError) throw tokenError

            return new Response(
                JSON.stringify({
                    success: true,
                    access_token: accessToken,
                    refresh_token: refreshToken,
                    expires_at: payload.exp,
                    staff_id: staff.id,
                    restaurant_id: staff.restaurant_id,
                    role_name: staff.role?.name
                }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        if (action === 'refresh') {
            if (!refresh_token) throw new Error('Refresh token required')

            // 1. Hash the received token
            const tokenHash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(refresh_token))
            const tokenHashHex = Array.from(new Uint8Array(tokenHash))
                .map(b => b.toString(16).padStart(2, '0'))
                .join('')

            // 2. Find in DB
            const { data: tokenRecord, error: findError } = await supabaseClient
                .from('staff_refresh_tokens')
                .select('staff_id, expires_at, revoked_at, staff:staff_id(restaurant_id, role_id, permissions, role:roles(name))')
                .eq('token_hash', tokenHashHex)
                .single()

            if (findError || !tokenRecord) {
                return new Response(
                    JSON.stringify({ success: false, error: 'Invalid refresh token' }),
                    { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401 }
                )
            }

            // 3. Check validity
            if (tokenRecord.revoked_at || new Date(tokenRecord.expires_at) < new Date()) {
                return new Response(
                    JSON.stringify({ success: false, error: 'Token expired or revoked' }),
                    { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401 }
                )
            }

            // 4. Get Secret
            const staff = tokenRecord.staff as any
            let secretKey = ''

            const { data: secretData } = await supabaseClient
                .from('jwt_secrets')
                .select('secret')
                .eq('restaurant_id', staff.restaurant_id)
                .eq('is_active', true)
                .maybeSingle()

            if (secretData) {
                secretKey = secretData.secret
            } else {
                const { data: globalSecret } = await supabaseClient
                    .from('jwt_secrets')
                    .select('secret')
                    .is('restaurant_id', null)
                    .eq('is_active', true)
                    .single()
                if (!globalSecret?.secret) {
                    return new Response(
                        JSON.stringify({ success: false, error: 'Authentication configuration error. Please contact support.' }),
                        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
                    )
                }
                secretKey = globalSecret.secret
            }

            // 5. Generate new Access Token
            const key = await crypto.subtle.importKey(
                "raw",
                new TextEncoder().encode(secretKey),
                { name: "HMAC", hash: "SHA-256" },
                false,
                ["sign"]
            )

            const payload = {
                sub: tokenRecord.staff_id,
                staff_id: tokenRecord.staff_id,
                restaurant_id: staff.restaurant_id,
                role_id: staff.role_id,
                role: staff.role?.name,
                iat: Math.floor(Date.now() / 1000),
                exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour
            }

            const accessToken = await djwt.create({ alg: "HS256", typ: "JWT" }, payload, key)

            // Optionally rotate refresh token here

            return new Response(
                JSON.stringify({
                    success: true,
                    access_token: accessToken,
                    expires_at: payload.exp
                }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        if (action === 'logout') {
            if (!refresh_token) throw new Error('Refresh token required')

            const tokenHash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(refresh_token))
            const tokenHashHex = Array.from(new Uint8Array(tokenHash))
                .map(b => b.toString(16).padStart(2, '0'))
                .join('')

            await supabaseClient
                .from('staff_refresh_tokens')
                .update({ revoked_at: new Date().toISOString() })
                .eq('token_hash', tokenHashHex)

            return new Response(
                JSON.stringify({ success: true }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        throw new Error('Invalid action')

    } catch (error: any) {
        return new Response(
            JSON.stringify({ success: false, error: error.message || 'An unexpected error occurred' }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
        )
    }
})
