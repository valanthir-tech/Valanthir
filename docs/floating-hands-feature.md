# Floating Hands — "Creation of Adam" Hero Feature

> **Status:** Removed (ready for future implementation)
> **Last Updated:** 2026-03-02

---

## Overview

Surrealist floating hand elements positioned in the hero section, inspired by Michelangelo's "Creation of Adam". Two grayscale hands reach from opposite corners with their index fingertips aligned on a diagonal axis through the center of the viewport.

## Visual Concept

```
  ╔═══════════════════════════════════════╗
  ║  🤚 (left hand)                      ║
  ║    ↘                                  ║
  ║       ↘                               ║
  ║          ↘ fingertips meet here        ║
  ║             ↗                          ║
  ║          ↗                             ║
  ║       ↗                    🤚 (right) ║
  ╚═══════════════════════════════════════╝
```

## Image Assets

| Hand | URL | Dimensions |
|------|-----|------------|
| **Left** (reaching down) | `https://framerusercontent.com/images/KNhiA5A2ykNYqNkj04Hk6BVg5A.png?width=1540&height=1320` | 1540×1320 |
| **Right** (reaching up) | `https://framerusercontent.com/images/X89VFCABCEjjZ4oLGa3PjbOmsA.png?width=1542&height=1002` | 1542×1002 |

> ⚠️ These are external URLs from Framer. Consider downloading and hosting locally for production.

## Implementation Code

Paste the following two blocks **inside the `<section>` element** of `HeroSection.tsx`, **before** the Hero Content `<div>`:

### Left Hand (Top-Left Corner)

```tsx
{/* Left Hand — top-left, index finger reaching toward center */}
<div
  className="absolute pointer-events-none animate-float-left"
  style={{
    top: '-2%',
    left: '-2%',
    width: 'min(55vw, 640px)',
    zIndex: 5,
    opacity: 0.8,
    filter: 'grayscale(1) brightness(0.8)',
  }}
>
  <img
    src="https://framerusercontent.com/images/KNhiA5A2ykNYqNkj04Hk6BVg5A.png?width=1540&height=1320"
    alt=""
    className="w-full h-auto object-contain"
  />
</div>
```

### Right Hand (Bottom-Right Corner)

```tsx
{/* Right Hand — bottom-right, fingertip reaching toward center */}
<div
  className="absolute pointer-events-none animate-float-right"
  style={{
    bottom: '2%',
    right: '5%',
    width: 'min(42vw, 500px)',
    zIndex: 5,
    opacity: 0.8,
    filter: 'grayscale(1) brightness(0.8)',
  }}
>
  <img
    src="https://framerusercontent.com/images/X89VFCABCEjjZ4oLGa3PjbOmsA.png?width=1542&height=1002"
    alt=""
    className="w-full h-auto object-contain"
  />
</div>
```

## Required Tailwind Animations

These are already defined in `tailwind.config.js` under `theme.extend.animation` and `theme.extend.keyframes`:

```js
animation: {
  'float-left': 'floatLeft 12s ease-in-out infinite',
  'float-right': 'floatRight 14s ease-in-out infinite',
},
keyframes: {
  floatLeft: {
    '0%, 100%': { transform: 'translateY(0) rotate(0)' },
    '50%': { transform: 'translateY(-20px) rotate(2deg)' },
  },
  floatRight: {
    '0%, 100%': { transform: 'translateY(0) rotate(0)' },
    '50%': { transform: 'translateY(20px) rotate(-2deg)' },
  },
},
```

## Positioning Guide

### Fingertip Alignment

To get the "Creation of Adam" fingertip connection:

- The left hand image has its index finger pointing **down-right**
- The right hand image has its fingers pointing **up-left**
- Adjust `top`/`left` and `bottom`/`right` values so fingertips converge at roughly **center screen**

### Responsive Tuning

| Breakpoint | Left Hand Width | Right Hand Width | Notes |
|------------|----------------|-----------------|-------|
| Mobile (<640px) | `55vw` | `48vw` | Larger relative to screen so they stay visible |
| Tablet (640-1024px) | `45vw` | `38vw` | Moderate size |
| Desktop (>1024px) | `40vw` (max 640px) | `34vw` (max 500px) | Capped to prevent oversizing |

If you want per-breakpoint responsive classes instead of `min()`:

```tsx
className="w-[55vw] sm:w-[45vw] md:w-[40vw] max-w-[640px]"   // left hand
className="w-[48vw] sm:w-[38vw] md:w-[34vw] max-w-[500px]"   // right hand
```

### Positioning Offsets (for per-breakpoint control)

```tsx
// Left hand
className="top-[-2%] sm:top-[-6%] md:top-[-10%] left-[-2%] sm:left-[-4%] md:left-[-6%]"

// Right hand
className="bottom-[2%] sm:bottom-[-2%] md:bottom-[-4%] right-[2%] sm:right-[-2%] md:right-[-4%]"
```

## Styling Notes

| Property | Value | Purpose |
|----------|-------|---------|
| `filter: grayscale(1) brightness(0.8)` | B&W desaturated look | Matches the monochrome palette |
| `opacity: 0.8` | Slight transparency | Keeps hands subtle, doesn't overpower text |
| `pointer-events: none` | Non-interactive | Prevents hand images from blocking clicks |
| `zIndex: 5` | Behind hero text (z-20) | Text remains readable above the hands |
| `mix-blend-mode: hard-light` | **(optional, was used in red version)** | Creates dramatic blending — use only with colored hands |

## Color Variants

### Monochrome (Current)
```css
filter: grayscale(1) brightness(0.8);
```

### Original Red (Superdesign)
```css
/* Remove grayscale filter, add blend mode */
filter: none;
mix-blend-mode: hard-light;
opacity: 0.8;
```

### Tinted Accent
```css
/* Grayscale + sepia + hue-rotate for custom tint */
filter: grayscale(1) sepia(1) hue-rotate(180deg) brightness(0.8);
```

---

## Checklist for Re-implementation

- [ ] Paste the two hand `<div>` blocks into `HeroSection.tsx`
- [ ] Verify `animate-float-left` and `animate-float-right` exist in `tailwind.config.js`
- [ ] Test on mobile (390px), tablet (768px), and desktop (1440px+)
- [ ] Fine-tune `top`/`left`/`bottom`/`right` values until fingertips align
- [ ] Consider hosting images locally instead of using Framer CDN URLs
