export interface DatePickerProps {
    /** Current date value in YYYY-MM-DD format */
    value: string
    /** Callback when date changes */
    onChange: (value: string) => void
    /** Optional label above the input */
    label?: string
    /** Placeholder text */
    placeholder?: string
    /** Minimum date allowed (YYYY-MM-DD) */
    min?: string
    /** Maximum date allowed (YYYY-MM-DD) */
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
}
