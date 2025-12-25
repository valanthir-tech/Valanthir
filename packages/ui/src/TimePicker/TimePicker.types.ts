export interface TimePickerProps {
    /** Current time value in HH:MM format (24-hour) */
    value: string
    /** Callback when time changes */
    onChange: (value: string) => void
    /** Optional label above the input */
    label?: string
    /** Placeholder text */
    placeholder?: string
    /** Minimum time allowed (HH:MM) */
    min?: string
    /** Maximum time allowed (HH:MM) */
    max?: string
    /** Disable the input */
    disabled?: boolean
    /** Make input full width */
    fullWidth?: boolean
    /** Additional CSS classes */
    className?: string
    /** Required field indicator */
    required?: boolean
    /** Input name attribute */
    name?: string
    /** Step in seconds (default 60 = 1 minute intervals) */
    step?: number
}
