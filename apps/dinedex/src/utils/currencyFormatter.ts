/**
 * Centralized currency formatting utility
 * Standardizes all currency displays to "Rs." format
 * 
 * Spacing Rule: Always "Rs. " + formattedAmount (space after period, no exceptions)
 * 
 * Usage Guidelines:
 * - POS totals: formatCurrency(amount) - no decimals
 * - Invoices: formatCurrency(amount, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) - two decimals
 * - Reports: formatCurrency(amount, { minimumFractionDigits: 0, maximumFractionDigits: 2 }) - configurable
 */
export const formatCurrency = (amount: number, options?: {
  minimumFractionDigits?: number
  maximumFractionDigits?: number
}): string => {
  const { 
    minimumFractionDigits = 0, 
    maximumFractionDigits = 0 
  } = options || {}
  
  const formattedAmount = amount.toLocaleString('en-US', {
    minimumFractionDigits,
    maximumFractionDigits
  })
  
  // Explicit spacing rule: "Rs. " + formattedAmount (space after period, always)
  return `Rs. ${formattedAmount}`
}
