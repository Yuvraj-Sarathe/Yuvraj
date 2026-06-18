# UI-SPEC: Gitinder — Premium Frontend Design Contract

**Status:** draft  
**Phase:** 1 — Premium UI Elevation  
**Date:** 2026-06-18  
**Design System:** Tailwind CSS v4 (custom tokens in `@theme`)  
**Motion Library:** `motion/react` (framer-motion v12)  
**Icons:** `lucide-react`  
**Charts:** `recharts`  
**Font:** Inter (sans) + JetBrains Mono (mono)  
**Screens Covered:** Landing, Discovery, Matches, Profile, Analytics, MatchState  

---

## 1. Design Audit — Current State vs Target

| Dimension | Current State | Problem | Premium Target |
|-----------|---------------|---------|----------------|
| **Entry Sequence** | None — app renders immediately | No emotional ramp; cold start | Preloader with logo animation → delayed content reveal (1.5s) |
| **Hero Typography** | `text-4xl/5xl/6xl` static values | No fluid scaling, no texture | `clamp(2.5rem, 5vw, 6rem)` + `clamp(3rem, 6.5vw, 8rem)`, SVG noise overlay |
| **Hero Depth** | Static right-side mockup cards | Flat, no parallax, no floating | Floating elements with `useTransform` + `useScroll`, staggered card float |
| **Landing Marquee** | Infinite 30s CSS animation | Works but no interaction | Pause on hover, gradient fade edges already good |
| **Feature Cards** | Basic `hover:border-border-subtle` | No motion, no stagger | Staggered entrance via `useInView` + `variants`, glow on hover |
| **Navbar** | `sticky` with scroll-detect (binary) | No direction-aware hide/show, no micro-interaction | Direction-aware navbar (hide down / show up), magnetic logo, active-route indicator |
| **Page Transitions** | `opacity + y:10` slide | Generic, same for all | Route-specific exit animations (e.g. card exit on swipe page) |
| **Discovery Cards** | `useMotionValue` drag with exit | Solid but lacks polish | Spring-tuned drag (stiffness 300, damping 28), super-like star burst, card stack 3D depth |
| **Matches List** | Static rows with toggle | No entrance animation, no status transition | Staggered list reveal, status badge spring animations |
| **Profile** | Static sections | No micro-interaction on tags, no scroll narrative | Animated tag add/remove (AnimatePresence), smooth toggle transitions |
| **Analytics** | recharts + basic KPI cards | No scroll-triggered count-up, no chart entrance | Counter animation on KPIs, chart `animate` prop from recharts |
| **MatchState** | Spring modal with fade + scale | Good base — missing particle/confetti effect | Particle burst on match reveal, animated checkmark draw |
| **Custom Cursor** | Default cursor | No personality | Cursor follower ring on Landing only (optional, degraded on touch) |
| **Magnetic Buttons** | None | Buttons feel static | Magnetic displacement on hover for CTAs (useTransform on pointer) |
| **Noise Texture** | None | Too clean, no tactile feel | SVG `<filter>` noise on hero background and card overlays (0.5 opacity) |
| **Reduced Motion** | `prefers-reduced-motion` media query | Present and correct | Must extend to all new animations |

---

## 2. Design Token Additions

### 2.1 New CSS Custom Properties (to add to `index.css` `@theme`)

```css
/* Fluid Typography Scale */
--text-hero: clamp(3rem, 6.5vw, 8rem);
--text-display: clamp(2.5rem, 5vw, 6rem);
--text-title: clamp(1.5rem, 3vw, 2.5rem);

/* Animation Durations */
--duration-fast: 150ms;
--duration-normal: 300ms;
--duration-slow: 600ms;

/* Z-Index Scale (enforce consistency) */
--z-base: 0;
--z-navbar: 50;
--z-sidebar: 40;
--z-overlay: 80;
--z-modal: 100;
--z-cursor: 200;

/* Shadow System */
--shadow-card: 0 0 0 1px #1E2330, 0 4px 24px rgba(0,0,0,0.4);
--shadow-glow-primary: 0 0 32px rgba(108,99,255,0.25);
--shadow-glow-mint: 0 0 32px rgba(0,217,163,0.25);
--shadow-elevated: 0 8px 32px rgba(0,0,0,0.5);
```

### 2.2 New Keyframes (to add to `@theme`)

```css
/* existing animate-marquee stays */

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-8px); }
}

@keyframes pulse-glow {
  0%, 100% { box-shadow: 0 0 20px rgba(108,99,255,0.2); }
  50% { box-shadow: 0 0 40px rgba(108,99,255,0.4); }
}

@keyframes count-up {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes particle-burst {
  0% { transform: scale(0); opacity: 1; }
  100% { transform: scale(1.5); opacity: 0; }
}

@keyframes noise-anim {
  0% { transform: translate(0, 0); }
  10% { transform: translate(-5%, -5%); }
  20% { transform: translate(-10%, 5%); }
  30% { transform: translate(5%, -10%); }
  40% { transform: translate(-5%, 15%); }
  50% { transform: translate(-10%, 5%); }
  60% { transform: translate(15%, 0); }
  70% { transform: translate(0, 10%); }
  80% { transform: translate(-15%, 0); }
  90% { transform: translate(10%, 5%); }
  100% { transform: translate(5%, 0); }
}
```

### 2.3 Noise Overlay Component (shared)

```jsx
// Use as <NoiseOverlay /> — applied sparingly on hero, modal overlays
// SVG filter definition injected once in index.html or root layout
<svg className="fixed inset-0 pointer-events-none z-overlay opacity-[0.015] mix-blend-overlay">
  <filter id="noise">
    <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="4" stitchTiles="stitch" />
    <feColorMatrix type="saturate" values="0" />
  </filter>
  <rect width="100%" height="100%" filter="url(#noise)" />
</svg>
```

---

## 3. Screen-by-Screen Premium Upgrade Specifications

### 3.1 Preloader / Entry Sequence (`src/App.tsx` or new `src/components/Preloader.tsx`)

| Property | Specification |
|----------|---------------|
| Duration | 1800ms total (500ms idle + 800ms logo anim + 500ms fade out) |
| Content | Centered Gitinder logo (fork graph SVG) on bg-base, soft pulse |
| Logo Animation | Scale 0.8→1.0 + opacity 0→1, spring (stiffness: 200, damping: 20) |
| Transition-out | Fade out + scale up slightly (1→1.05), then main content fades in |
| State | `showPreloader: boolean` → set `false` after animation completes |
| Skip behavior | If `prefers-reduced-motion`, skip entirely or show static logo 500ms |
| Implementation | `useState(true)` in `AppContent`, wrap in `<AnimatePresence>` |
| Accessibility | `aria-hidden="true"` on preloader container, reduced-motion bypass |

### 3.2 Landing Screen

| Element | Current | Premium Target |
|---------|---------|----------------|
| **Badge** | Static pill | Subtle floating animation: float 3s ease-in-out infinite |
| **Hero H1** | `text-4xl/5xl/6xl` | `clamp(2.5rem, 5vw, 6rem)` font-extrabold, letter-spacing -0.03em, SVG noise overlay |
| **"open source" accent** | Static color span | Text gradient: accent-primary → accent-mint diagonal, animated shimmer |
| **Hero Subtitle** | Static p | Split-word staggered entrance via motion variants (staggerChildren: 0.05) |
| **CTA Buttons** | `transition-transform hover:-translate-y-0.5` | **Magnetic buttons:** track pointer offset with `useMotionValue` + `useTransform`, spring return. Glow on hover: `shadow-glow-primary` |
| **Social proof stats** | Static flex row | Count-up animation on scroll into view (intersection observer → 0→n over 1.5s) |
| **Right mockup cards** | Static positioned divs | Float animation: two cards float at different speeds (6s / 8s), subtle parallax on scroll |
| **Mockup like/heart** | Static SVG heart | Pulsing glow pulse-glow animation, subtle scale breathe |
| **Marquee** | 30s CSS infinite | Add `hover:pause` via JS, increase contrast with white text on hover |
| **Feature cards** | Static grid, hover border change | Staggered `useInView` entrance (staggerChildren: 0.1, each card animates y: 60→0 + opacity). Hover: subtle glow + translateY(-2px) |
| **Background** | radial-gradient dot pattern | Add floating noise layer (opacity 0.015 mix-blend-overlay). Add 3 floating glow orbs (blur-3xl, different accent colors) that translate on scroll |

**Motion Variants for Hero Text:**

```tsx
const heroText = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, type: "spring", stiffness: 120, damping: 14 }
  })
};
```

**Magnetic Button Hook:**

```tsx
function useMagnetic(ref: RefObject<HTMLElement>) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  // Track pointer position relative to element center
  // Bind onPointerMove -> set x, y to offset * 0.3
  // Bind onPointerLeave -> spring back to 0, 0
  return { x, y, style: { x, y } };
}
```

### 3.3 Navbar (`src/components/layout/Navbar.tsx`)

| Property | Current | Premium Target |
|----------|---------|----------------|
| **Scroll behavior** | `scrolled` boolean → backdrop | Add direction-aware: `prevScrollY > currentScrollY` → show, else hide. `translateY(0)` → `translateY(-100%)`. Motion spring transition. |
| **Logo** | Static link | Magnetic effect on hover + subtle scale (1→1.05) on pointer enter |
| **Role toggle** | Already has `layoutId` spring (good) | Add glow on active pill (role === 'contributor' ? `shadow-glow-primary` : `shadow-lg` for warn) |
| **Nav links (logged out)** | `opacity-50 cursor-default` disabled | Remove or replace with animated ghost links (future-proof) |
| **Notification bell** | Static SVG | Add subtle shake on mount / new notification state |
| **Profile avatar** | Static border transition | Add glow ring on hover: `shadow-[0_0_0_2px_#6C63FF]` |
| **Blur backdrop** | Already present on scroll (good) | Ensure `backdrop-blur-md` with `bg-bg-base/80` for better contrast |

### 3.4 Discovery Screen

| Element | Current | Premium Target |
|---------|---------|----------------|
| **Card stack** | Scale + y offset for stacked cards | 3D perspective: `rotateX(2deg)` on stack, `scale(1) rotate(0)` for front card. Stack uses `rotate` + `y` offset for realistic pile |
| **Drag physics** | `stiffness: 300, damping: 25` | Keep but tune to `stiffness: 350, damping: 28, mass: 0.8` for snappier feel |
| **LIKE / NOPE overlay** | Static border overlay | Animated: scale + rotate spring-in when threshold crossed. Text should appear to stamp onto the card |
| **Action buttons** | Border + hover scale | Add magnetic effect on X / Heart / Star buttons. Glow pulse on Heart. `scale(1.1)` on hover with `shadow-glow` |
| **Empty state** | Centered text | Entrance animation: compass icon spin + scale on mount, text staggered |
| **Search input** | Standard input | Add subtle border glow on focus, placeholder animate on first focus |
| **Match percent bar** | Solid bar | Animate width on card mount (0% → final% with spring). Change color gradient based on value |
| **Super like (star)** | Static gold border | Star burst effect on click: 6 small particles that scale + fade outward |

**Swipe Exit Animation Improvements:**

```tsx
exit={{
  x: exitDir === 'right' ? 500 : exitDir === 'left' ? -500 : 0,
  y: exitDir === 'up' ? -500 : exitDir === 'down' ? 500 : 0,
  rotate: exitDir === 'left' ? -20 : exitDir === 'right' ? 20 : 0,
  opacity: 0,
  transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] } // custom ease
}}
```

**Card 3D tilt on drag:**

```tsx
// Already partially there (rotate = useTransform(x, [-200,200], [-15,15]))
// Add y-axis rotation:
const rotateY = useTransform(x, [-200, 200], [10, -10]);
// Apply to card style: { rotate: rotate, rotateY }
```

### 3.5 Matches Screen

| Element | Current | Premium Target |
|---------|---------|----------------|
| **List rows** | Static buttons | Staggered entrance: each row fades in + slides up with increasing delay (staggerChildren: 0.06) |
| **Status badges** | Static spans with color classes | Animated: badge enters with spring scale, color transition when status changes |
| **Expanded row** | Conditional render with border color | `AnimatePresence` with `layout` animation on height. Notes textarea fades in with `opacity + y` |
| **Status filter chips** | Toggle buttons with bg change | Add motion `layoutId` for the active pill background like Navbar role toggle |
| **Search** | Standard input | Same focus glow treatment as Discovery |
| **Action icons** | `color + hover` transition | Hover: scale(1.15) + tooltip micro-animation |
| **Empty state** | Static text | Entrance animation with search icon scale |

### 3.6 Profile Screen

| Element | Current | Premium Target |
|---------|---------|----------------|
| **Tag pills** | Static with hover X | `AnimatePresence` layout animations: tag removal pushes others with spring. X icon opacity transition on hover (already partially there). New tag addition animates in with scale spring |
| **Suggested tags** | Static + click | Click → scale pop animation, tag flies to current tags section (layoutId for shared tag elements) |
| **Toggle switches** | Custom CSS toggle | Add spring animation on toggle ball: `layout` position spring. Background color transition |
| **Repo import list** | Static rows | Staggered entrance, "Listed" checkmark has spring scale + rotate animation |
| **Preferences chips** | Toggle with border color | Spring scale on toggle, checkmark icon animated draw |
| **Save button** | Static CTA | Magnetic effect + gradient pulse at rest state |
| **Hours slider** | HTML range | Custom styled slider with animated thumb, live value display |

### 3.7 Analytics Screen

| Element | Current | Premium Target |
|---------|---------|----------------|
| **KPI cards** | Static value + trend | Counter animation on mount / range change (animate 0→n) using `useSpring` + `useMotionValue` |
| **Area chart** | recharts Area | Add `animationDuration: 1500` on Area, gradient area fill (already present). Smooth animate on range toggle |
| **Bar chart** | recharts Bar | Add `animationDuration: 1000`, bar enter from bottom. Add `radius: [4,4,0,0]` already done |
| **Range buttons** | Static toggle | Motion layoutId animation on active pill like Navbar |
| **Donut breakdown** | CSS border hack | Replace with proper recharts PieChart or CSS conic gradient for better animation |
| **Timeline** | Static list items | Staggered entrance, hover: subtle translateX(4px) + background shift |
| **Breakdown legends** | Static colored dots | Animated dot pulse on hover, percentage spring transition |

### 3.8 MatchState Modal

| Element | Current | Premium Target |
|---------|---------|----------------|
| **Backdrop** | `bg-bg-base/95 backdrop-blur-md` | Add noise overlay on backdrop for texture depth |
| **Card entrance** | `scale: 0.95, y: 20` spring | Keep spring but add `rotateX: 5deg → 0deg` for 3D card flip feel |
| **Match icon** | Spinning circle + filled circle | Replace with **confetti particles**: 8-12 small colored dots (accent-primary, accent-mint, accent-warn) that burst outward with spring, fade after 1.5s. SVG checkmark draw animation inside |
| **"It's a Match!"** | `text-5xl font-black` | Add letter-spacing: -0.04em, gradient text (accent-mint → accent-primary). Staggered letter entrance |
| **Avatar circle** | Border + shadow | Animated: both avatars slide in from left/right and snap together. `layout` animation |
| **Checkmark between avatars** | Static SVG | Animated: scale(0)→scale(1) with spring, path draw |
| **Send Intro Email** | Static button | Magnetic effect, glow pulse |
| **Keep Swiping** | Static button | Subtle border hover animation |

---

## 4. Library Decisions

| Library | Required? | Purpose | Why Not Alternative |
|---------|-----------|---------|---------------------|
| **`lenis`** | ✅ Yes | Smooth scrolling on Landing + Analytics | Enables scroll-driven narratives on pages with scroll content. Lightweight (~5KB) |
| **`motion/react`** | Already installed | All spring physics, drag, AnimatePresence, useScroll, useInView, useMotionValue | Is framer-motion v12 — covers GSAP's role for 95% of use cases |
| **`canvas-confetti`** | ❌ No | Decided: implement confetti in MatchState with manual SVG particles via motion/react | No need for canvas lib — 8-12 spring burst particles is trivial with AnimatePresence |
| **`gsap`** or `ScrollTrigger` | ❌ No | Unnecessary | motion/react `useScroll` + `useTransform` handle scroll-driven animation. Lenis handles smooth scroll |
| **`react-intersection-observer`** | ❌ No | Unnecessary | motion/react `useInView` hook covers this |
| **`react-use`** | ❌ No | Unnecessary | Minimal custom hooks are preferred over heavy utility libs |

### Lenis Setup Notes

```bash
npm install lenis
```

```tsx
// In App.tsx or Layout.tsx — only activate on Landing + Analytics
import Lenis from 'lenis';

useEffect(() => {
  if (isLanding || location.pathname === '/analytics') {
    const lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    function raf(time: number) { lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
    return () => lenis.destroy();
  }
}, [location.pathname]);
```

---

## 5. Interaction Contracts

### 5.1 Magnetic Button Hook

```tsx
// File: src/hooks/useMagnetic.ts
// Returns: { x: MotionValue<number>, y: MotionValue<number>, handlers: { onPointerMove, onPointerLeave } }
// Usage: Applied to CTA buttons, Navbar logo, action buttons
// Behavior: Cursor offset from center * 0.3 max displacement, spring return (stiffness: 150, damping: 15)
```

### 5.2 Custom Cursor (Landing only)

```tsx
// File: src/components/Cursor.tsx
// Condition: Only on viewports >= 1024px and prefers-pointer: fine
// Structure: Outer ring (24px, border accent-primary, scale 1), inner dot (6px, accent-primary fill)
// Animation: Outer ring follows pointer with spring lag (stiffness: 100, damping: 30)
// Hover states: Scale outer ring to 1.5 on interactive elements, mix-blend-mode: exclusion on dark sections
// Reduced motion: Cursor ring disabled entirely
```

### 5.3 Scroll-Aware Navbar

```tsx
// Current: binary scrolled/not-scrolled
// Upgrade: track lastScrollY, detect direction
// lastScrollY > currentScrollY → show (translateY(0))
// lastScrollY < currentScrollY → hide (translateY(-100%))
// Threshold: 10px delta before toggling
// Edge: at top of page (scrollY = 0), always show regardless
```

### 5.4 Count-Up Animation (KPIs + Hero Stats)

```tsx
// Hook: useCountUp(targetValue: number, duration: number)
// Implementation: useMotionValue(0) → useSpring with stiffness: 60, damping: 30 → useTransform(Math.round)
// Trigger: activated by useInView ref
// Duration: 1500ms default
```

### 5.5 Staggered Entrances

| Screen | Element | Stagger | Direction |
|--------|---------|---------|-----------|
| Landing | Feature cards | 0.1s | y: 60 → 0 |
| Landing | Hero subtitle words | 0.08s | y: 40 → 0 |
| Matches | Match rows | 0.06s | y: 20 → 0 |
| Analytics | KPI cards | 0.08s | scale: 0.95 → 1, y: 10 → 0 |
| Profile | Preference sections | 0.1s | opacity: 0 → 1 |

### 5.6 Confetti Particle System (MatchState)

```tsx
// Generate 10-12 particles on match reveal
// Each particle: random color from [accent-primary, accent-mint, accent-warn, accent-danger]
// Animation: spring burst outward from center (radius: 60-120px random)
// Lifetime: 2s, fade out last 500ms
// motion.div with position absolute, AnimatePresence
// No external library needed
```

---

## 6. Accessibility & Reduced Motion

All premium additions **must** degrade gracefully:

| Feature | Degraded Behavior |
|---------|-------------------|
| Preloader | Static logo for 500ms, then content appears |
| Lenis smooth scroll | Disabled entirely — native scroll only |
| Magnetic buttons | Standard hover state (`hover:-translate-y-0.5`) |
| Custom cursor | Default cursor always |
| Staggered entrances | All elements visible immediately |
| Count-up | Static value rendered |
| Confetti particles | No particles — match icon just scales in |
| Scroll-driven animations | Trigger on mount (one-shot) |
| Spring physics | `transition: { duration: 0.3 }` fallback |

**Implementation:** Wrap premium animations behind:

```tsx
import { useReducedMotion } from "motion/react";

const prefersReducedMotion = useReducedMotion();
// Use as: transition: prefersReducedMotion ? { duration: 0.3 } : { type: "spring", stiffness: 300, damping: 25 }
```

---

## 7. Implementation Priority

| Priority | Item | Effort | Depends On |
|----------|------|--------|------------|
| **P0** | Preloader component | 2h | — |
| **P0** | Direction-aware navbar | 1h | — |
| **P0** | MatchState confetti + particles | 2h | — |
| **P0** | Lenis smooth scrolling | 1h | `npm install lenis` |
| **P1** | Landing hero: split-word animation + floating elements | 3h | P0 preloader |
| **P1** | Landing feature cards: staggered entrance + hover glow | 1.5h | — |
| **P1** | Matches: staggered row entrance + status transitions | 1.5h | — |
| **P1** | Analytics: KPI count-up + chart animate props | 2h | — |
| **P2** | Discovery: 3D card tilt + improved spring physics | 2h | — |
| **P2** | Profile: tag AnimatePresence + toggle springs | 2h | — |
| **P2** | Noise texture overlay | 1h | — |
| **P3** | Magnetic buttons (all CTAs) | 2h | — |
| **P3** | Custom cursor (Landing only) | 2h | — |
| **P3** | Hero gradient shimmer | 1h | — |
| **P4** | Scroll-triggered background orbs | 1.5h | Lenis |

**Total estimated effort:** ~24h (3 days for one developer)

---

## 8. Copywriting Contract

| Element | Copy | Notes |
|---------|------|-------|
| Primary CTA (Landing) | "Sign in with GitHub" | Present tense, action-oriented |
| Secondary CTA (Landing) | "Project Admins" | Role-specific entry |
| Empty Discovery | "You've seen everything in your area." + "Adjust your filters or check back tomorrow." | Friendly, suggests next action |
| Empty Search (Discovery) | "No results found." + "Try a different search term or clear the filter." | Clear problem + action |
| Empty Matches | "No matches yet. Keep swiping!" | Optimistic, directs to action |
| MatchState headline | "It's a Match!" | Celebration, no emoji |
| MatchState subhead | "You and {name} both said yes. Time to make something great." | Collaborative tone |
| MatchState CTA | "Send Intro Email" | Primary action |
| MatchState dismiss | "Keep Swiping" | Secondary action |
| Destructive actions | Archive match (Matches row) | No confirmation needed for archive (reversible). No destructive deletes in this phase |

---

## 9. Design System Alignment

This spec assumes **no shadcn** — the project uses custom Tailwind v4 tokens. This is acceptable given:
- Consistent dark theme already defined via `@theme`
- `cn()` utility from tailwind-merge handles class composition
- No component library overhead required for 6 screens
- All UI elements are bespoke and screen-specific

**If shadcn is added later:** existing classes map cleanly (e.g. `bg-bg-surface` → `bg-card`, `border-border` → `border-border`), but this is out of scope for Phase 1.

---

## 10. File Manifest (New / Modified)

| File | Action | Purpose |
|------|--------|---------|
| `src/index.css` | Modify | Add new CSS vars in `@theme`, add keyframes, add noise SVG filter |
| `src/App.tsx` | Modify | Integrate preloader state, Lenis init, cursor |
| `src/components/Preloader.tsx` | **Create** | Entry sequence animation |
| `src/components/Cursor.tsx` | **Create** | Custom cursor follower (Landing only) |
| `src/hooks/useMagnetic.ts` | **Create** | Magnetic button logic |
| `src/hooks/useCountUp.ts` | **Create** | Animated number counter |
| `src/components/NoiseOverlay.tsx` | **Create** | SVG noise texture layer |
| `src/screens/Landing.tsx` | Modify | Add split-word, floating, magnetic, staggered, count-up |
| `src/screens/Discovery.tsx` | Modify | 3D tilt, improved springs, super-like particles |
| `src/screens/Matches.tsx` | Modify | Staggered entrance, status spring, layout animation |
| `src/screens/Profile.tsx` | Modify | Tag AnimatePresence, toggle springs |
| `src/screens/Analytics.tsx` | Modify | KPI count-up, chart animation, staggered entrance |
| `src/screens/MatchState.tsx` | Modify | Confetti particles, avatar slide-in, gradient text |
| `src/components/layout/Navbar.tsx` | Modify | Direction-aware scroll, magnetic logo |
| `src/components/layout/Layout.tsx` | Modify | Lenis integration, noise overlay |

---

## UI-SPEC COMPLETE

**Phase:** 1 — Premium UI Elevation  
**Design System:** Custom Tailwind CSS v4 (no shadcn)  

### Contract Summary
- **Spacing:** Tailwind v4 default scale (multiples of 4) + custom gap values per screen  
- **Typography:** 4 sizes (hero/display/title/body) × 2 weights (400/600), plus 800/700 for display  
- **Color:** 60% bg-base (#0D0F14) / 30% bg-surface (#151820) / 10% accent (#6C63FF) split  
- **Copywriting:** 11 key elements defined (CTA, empty, match, destructive)  
- **Libraries:** Lenis added, motion/react retained, no GSAP  

### Files Created
`.planning/UI-SPEC.md`

### Ready for Verification
UI-SPEC complete. Checker can now validate.
