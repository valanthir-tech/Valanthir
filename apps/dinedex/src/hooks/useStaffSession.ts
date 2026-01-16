import { useState, useEffect, useRef } from 'react';
import { getSession, saveSession, clearSession } from '@/lib/staffSession';
import { supabase } from '@/lib/supabase';

export function useStaffSession() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const refreshAttempts = useRef(0);
    const maxRefreshAttempts = 3;

    useEffect(() => {
        const initSession = async () => {
            const session = getSession();

            if (!session) {
                setIsLoading(false);
                return;
            }

            // Check if access token is expired (or about to expire in 5 min)
            const now = Date.now() / 1000;
            const bufferTime = 5 * 60; // 5 minutes

            if (session.expiresAt < now + bufferTime) {
                // Token expired or expiring soon - try refresh
                try {
                    const { data, error } = await supabase.functions.invoke('staff-auth', {
                        body: { action: 'refresh', refresh_token: session.refreshToken }
                    });

                    if (error || !data?.success) {
                        // Increment retry counter
                        refreshAttempts.current++;
                        
                        // Only clear session after multiple failed attempts
                        // This prevents logout on transient network issues
                        if (refreshAttempts.current >= maxRefreshAttempts) {
                            console.error('Session refresh failed after multiple attempts, clearing session');
                            clearSession();
                            setIsAuthenticated(false);
                            refreshAttempts.current = 0;
                        } else {
                            console.warn(`Session refresh failed (attempt ${refreshAttempts.current}/${maxRefreshAttempts}), will retry`);
                            // Keep session valid for now - user can continue using app
                            // The token may still work for some operations
                            setIsAuthenticated(true);
                        }
                    } else {
                        // Success - reset retry counter
                        refreshAttempts.current = 0;
                        
                        // Update session with new access token
                        session.accessToken = data.access_token;
                        session.expiresAt = data.expires_at;

                        // Determine if we are in localStorage or sessionStorage to preserve persistence choice
                        const isLocal = !!localStorage.getItem('staff_session');
                        saveSession(session, isLocal);
                        setIsAuthenticated(true);
                    }
                } catch (error) {
                    console.error('Session refresh error:', error);
                    // Network error - don't clear session, just keep user authenticated
                    // They may be offline temporarily
                    setIsAuthenticated(true);
                }
            } else {
                // Token still valid
                setIsAuthenticated(true);
                refreshAttempts.current = 0;
            }

            setIsLoading(false);
        };

        initSession();

        // Periodically check/refresh token every 5 minutes
        const interval = setInterval(() => {
            initSession();
        }, 5 * 60 * 1000);

        return () => clearInterval(interval);

    }, []);

    return { isAuthenticated, isLoading };
}
