import { z } from 'zod'

export const loginSchema = z.object({
    email: z
        .string()
        .min(1, 'Email is required')
        .email('Invalid email address')
        .trim(),
    password: z
        .string()
        .min(1, 'Password is required')
        .min(6, 'Password must be at least 6 characters'), // Supabase defaults
    rememberMe: z.boolean().optional(),
})

export type LoginInput = z.infer<typeof loginSchema>

export const signupSchema = z
    .object({
        restaurantName: z
            .string()
            .min(2, 'Restaurant name must be at least 2 characters')
            .max(100, 'Restaurant name too long')
            .trim(),
        ownerName: z
            .string()
            .min(2, 'Owner name must be at least 2 characters')
            .max(100, 'Owner name too long')
            .trim(),
        email: z
            .string()
            .min(1, 'Email is required')
            .email('Invalid email address')
            .trim()
            .toLowerCase(),
        phone: z
            .string()
            .min(10, 'Phone number must be at least 10 digits')
            .regex(/^[\d+\-\s()]+$/, 'Invalid phone number format')
            .trim(),
        address: z.string().min(5, 'Address must be at least 5 characters').trim(),
        password: z
            .string()
            .min(8, 'Password must be at least 8 characters')
            .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
            .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
            .regex(/[0-9]/, 'Password must contain at least one number'),
        confirmPassword: z.string().min(1, 'Please confirm your password'),
        agreeToTerms: z.boolean().refine((val) => val === true, {
            message: 'You must agree to the terms and privacy policy',
        }),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords don't match",
        path: ['confirmPassword'],
    })

export type SignupInput = z.infer<typeof signupSchema>

export const forgotPasswordSchema = z.object({
    email: z
        .string()
        .min(1, 'Email is required')
        .email('Invalid email address')
        .trim()
        .toLowerCase(),
})

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>

