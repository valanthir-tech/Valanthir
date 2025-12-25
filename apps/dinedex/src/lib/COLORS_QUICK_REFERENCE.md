# 🎨 Color System Quick Reference

## Import
```typescript
import { useColors } from '@/hooks/useColors'

const colors = useColors()
```

## Common Usage Patterns

### Backgrounds
```typescript
className={colors.bg.primary}        // bg-orange-500
className={colors.bg.primaryLight}   // bg-orange-50
className={colors.bg.primaryLighter} // bg-orange-100
className={colors.bg.primaryDark}     // bg-orange-600
```

### Text
```typescript
className={colors.text.primary}      // text-orange-500
className={colors.text.primaryDark}  // text-orange-600
className={colors.text.primaryDarker} // text-orange-700
```

### Buttons
```typescript
className={colors.button.primary}     // Full primary button styles
className={colors.button.primaryOutline} // Outlined primary
className={colors.button.secondary}  // Secondary button
```

### Badges
```typescript
className={colors.badge.role}         // Role badge
className={colors.badge.success}      // Success badge
className={colors.badge.error}        // Error badge
```

### Gradients
```typescript
className={colors.gradient.primary}   // Horizontal gradient
className={colors.gradient.primaryVertical} // Vertical gradient
```

### Combining Classes
```typescript
className={`${colors.bg.primary} ${colors.text.white} ${colors.border.primary}`}
```

## Changing Colors

Edit `apps/dinedex/src/lib/colors.ts` and update the `colors` object values.

Example: Change from orange to blue
```typescript
bg: {
  primary: 'bg-blue-500',  // Changed from 'bg-orange-500'
  // ...
}
```

