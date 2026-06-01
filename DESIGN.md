# Design System

This document specifies the design tokens and visual style of the portfolio, adhering to a **Premium Minimalist Editorial** theme.

## Theme
- **Theme**: Dark Mode
- **Background**: Deep Indigo Black (`#080a0f`)
- **Visual Feel**: Monochromatic, high-contrast, text-led, raw yet highly polished.

## Colors
We use a restricted monochromatic palette with extremely selective accents to avoid generic AI-purple color slop.

### Theme Tokens
- **Background**: `hsl(220 30% 8%)` / `#080a0f`
- **Foreground (Ink)**: `hsl(0 0% 98%)` / `#f8fafc`
- **Muted Ink**: `hsl(220 10% 60%)` / `#8e919a`
- **Border**: `hsl(220 20% 20%)` / `#1e293b`

### Accents
- **High-Contrast Ink**: Pure White (`#ffffff`)
- **Muted Dark**: Near-black (`#0d0f16`)

## Typography

We employ a structured typographic system that focuses on weight and size contrast rather than font-family diversity.

### Font Families
- **Display Sans**: `Syncopate` (all-caps, tracking-wide)
- **Display Serif**: `Instrument Serif` (italic, elegant, used sparingly)
- **Body Sans**: `DM Sans` (highly readable, clean)
- **Mono**: `Space Mono` (technical details, small labels)

### Font Scale
- **Section Headers**: `text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight`
- **Body Text**: `text-base text-zinc-400 leading-relaxed max-w-[65ch]`
- **Eyebrows / Badges**: `font-mono text-xs uppercase tracking-widest`

## Layout and Spacing
- **Dials Config**:
  - `DESIGN_VARIANCE`: `6` (restrained asymmetry)
  - `MOTION_INTENSITY`: `4` (subtle reveals and transitions)
  - `VISUAL_DENSITY`: `3` (airy, generous padding, high white-space)
- **Layout Rhythm**: Generous vertical padding (`py-16 md:py-28`), asymmetrical alignments, no repetitive card structures.
- **Section Spacing**: Direct hierarchy, single-column focuses, or asymmetric splits.

## Motion
- GSAP scroll triggers for subtle entrance reveals.
- Framer Motion `motion.div` for micro-interactions (magnetic offset, layout animations).
- Respect for user motion preferences via `@media (prefers-reduced-motion: reduce)`.
