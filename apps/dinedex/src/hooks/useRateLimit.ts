import { useState, useCallback } from 'react'

interface RateLimitOptions {
    maxAttempts?: number
    windowMs?: number
    cooldownMs?: number
}

export const useRateLimit = ({
    maxAttempts = 5,
    windowMs = 60000,
    cooldownMs = 30000,
}: RateLimitOptions = {}) => {
    const [attempts, setAttempts] = useState<number[]>([]);
    const [isLocked, setIsLocked] = useState(false);

    const checkRateLimit = useCallback(() => {
        const now = Date.now();

        // Clean up old attempts
        const recentAttempts = attempts.filter(time => now - time < windowMs);

        if (isLocked) {
            return false;
        }

        if (recentAttempts.length >= maxAttempts) {
            setIsLocked(true);
            setTimeout(() => setIsLocked(false), cooldownMs);
            return false;
        }

        setAttempts([...recentAttempts, now]);
        return true;
    }, [attempts, isLocked, windowMs, maxAttempts, cooldownMs]);

    const reset = useCallback(() => {
        setAttempts([]);
        setIsLocked(false);
    }, []);

    return {
        checkRateLimit,
        reset,
        isLocked,
        attemptsLeft: Math.max(0, maxAttempts - attempts.length)
    };
};
