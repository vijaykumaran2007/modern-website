# Implementation Plan: Portfolio UI/UX Selective Upgrades

Evolve the portfolio website into a highly polished, premium, and cinematic interactive experience. We will perform targeted upgrades to weak/outdated sections while preserving the strong components like the 3D certifications carousel and the stacking project cards framework.

## User Review Required

> [!IMPORTANT]
> **No full rebuild**: All sections will be selectively updated. The 3D Certifications and Stacking Projects structures are preserved, with added interactive polish.
> **Lenis Smooth Scroll**: We are introducing Lenis scroll easing. This will make all ScrollTrigger animations feel incredibly smooth, but it alters default browser scrolling feel slightly.

## Proposed Changes

### Core System & Transitions

#### [MODIFY] [App.tsx](file:///C:/Users/vijay/Desktop/portfolio%20editing/Kimi_Agent_Blank%20Portfolio%20Site/completely%20new%20try/src/App.tsx)
- **Lenis Smooth Scroll**: Import `lenis` and initialize it inside the `Portfolio` main component, hooking it up to GSAP's `ScrollTrigger`.
- **Enhanced Custom Cursor**: Expand the cursor to support a special hover mode. When hovering project cards, it scales up, turns dark/invert, and shows a tiny, elegant "VIEW" text inside it.

---

### Hero Section

#### [MODIFY] [App.tsx](file:///C:/Users/vijay/Desktop/portfolio%20editing/Kimi_Agent_Blank%20Portfolio%20Site/completely%20new%20try/src/App.tsx)
- Add sharp kinetic reveals to the name title using Framer Motion container-item stagger.
- Refine the floating card glassmorphism styling to make it feel more dimensional, increasing the shadow depth and adding a border glow gradient.
- Modernize the action buttons with micro-interactions and magnetic hover offsets.

---

### Skills Section (Major Redesign)

#### [MODIFY] [App.tsx](file:///C:/Users/vijay/Desktop/portfolio%20editing/Kimi_Agent_Blank%20Portfolio%20Site/completely%20new%20try/src/App.tsx)
- Replace the static gray columns with an **Interactive Control Panel**.
- Each category (Languages, Frameworks/Tools, Concepts) will be an interactive glassmorphic bay.
- Hovering over a card will trigger an active SVG mesh glow in the background.
- Skill items will be rendered as sleek custom bars or chips with hover micro-animations (color fill shifts, circular dot icons).
- Add a GSAP-driven scroll trigger that animates the skill meters or reveals cards sequentially with a scale-up bounce.

---

### Projects Section

#### [MODIFY] [App.tsx](file:///C:/Users/vijay/Desktop/portfolio%20editing/Kimi_Agent_Blank%20Portfolio%20Site/completely%20new%20try/src/App.tsx)
- Add a color-specific radial backlight behind the active project card corresponding to its theme (e.g. green for Surrendraw, blue for Aditya Paper Works, indigo/violet for Sentinel3).
- **Image Hover Parallax**: Use Framer Motion/CSS transforms to shift the project screenshots opposite to the user's cursor within their cropped frames, adding a deep layers effect.
- Style the "View" buttons as magnetic interactive elements.

---

### Contact Section

#### [MODIFY] [App.tsx](file:///C:/Users/vijay/Desktop/portfolio%20editing/Kimi_Agent_Blank%20Portfolio%20Site/completely%20new%20try/src/App.tsx)
- Reduce the background Mux HLS video opacity from `0.85` to `0.25` and layer it behind a deep navy-black linear gradient overlay to ensure outstanding text readability.
- Add an interactive copy confirmation toast notification using Framer Motion `AnimatePresence` that slides up from the screen corner, replacing simple button text-swapping.
- Float the social icons with a magnetic pull transition.

## Verification Plan

### Automated Tests
- Build verification command: `npm run build` to ensure TypeScript compilation passes.
- Test dev server execution: Run the local dev server using `npm run dev` and ensure there are no startup errors.

### Manual Verification
- Test scroll smoothness (Lenis scroll interpolation).
- Hover over interactive components to check the cursor state and magnetic offsets.
- Test the copy email button to verify clipboard functionality and toast display.
- Resize viewport to confirm responsiveness of grid layouts and scroll animations.
