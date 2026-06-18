---
phase: 01-premium-ui
plan: 02
subsystem: navbar
tags: [scroll-direction, magnetic, hero-stagger, count-up, parallax, floating-cards]
requires: [01-premium-ui/01]
provides: [direction-aware-navbar, premium-landing-animations]
affects: [Navbar.tsx, Landing.tsx]
tech-stack:
  added: [useScroll, useTransform, useInView, useCountUp, motion.variants]
  patterns: [split-word-stagger, spring-translateY-hide, gradient-shimmer, floating-cards-parallax, marquee-hover-pause]
key-files:
  created: []
  modified:
    - src/components/layout/Navbar.tsx
    - src/screens/Landing.tsx
decisions:
  - Used useRef for lastScrollY instead of useState to avoid re-registering scroll listener on every scroll event
  - Used motion.button with style={{ x, y }} for CTA magnetic effect instead of regular buttons
  - Used nested motion.span for gradient shimmer to keep entrance variants and background animation independent
metrics:
  duration: ~12 min
  completed_date: 2026-06-18
---

# Phase 01 Premium UI — Plan 02: Navbar Direction-Aware + Landing Premium Upgrade

## One-liner
Navbar with scroll-direction-aware hide/show via spring translateY and magnetic logo; Landing with split-word hero stagger, gradient shimmer on "open source match", magnetic CTAs using useMagnetic hook, count-up social proof stats via useCountUp, floating mockup cards with parallax via useScroll, staggered feature card entrances with hover glow, and marquee pause-on-hover.

## Tasks Completed

### Task 1: Direction-aware navbar with magnetic logo
- **Files:** `src/components/layout/Navbar.tsx`
- **Changes:**
  - Added `hidden` state and `lastScrollYRef` for scroll direction tracking
  - Scroll handler compares `currentScrollY` vs `lastScrollYRef.current` — hides on down-scroll past 50px, shows on up-scroll
  - Added passive scroll listener for performance
  - Wrapped `nav` in `motion.nav` with spring animation (`stiffness: 200, damping: 25`)
  - Added magnetic hover effect on logo via `useMagnetic` hook — ref + handlers on `<Link>`, x/y motion values on inner `<motion.div>`
  - Logo content wrapped in `motion.div` to receive spring-based magnetic transforms
- **Commit:** `e5dd0f1`

### Task 2: Premium Landing — hero, CTA, floating cards, count-up
- **Files:** `src/screens/Landing.tsx`
- **Changes:**
  - **Hero H1 split-word stagger:** Each word of "Find your next" and "open source match." wrapped in `motion.span` with `heroTextVariants` — 0.08s staggered delay per word, spring physics
  - **"open source match." gradient shimmer:** Nested `motion.span` with `bg-gradient-to-r from-accent-primary to-accent-mint bg-clip-text text-transparent` and `backgroundPosition` animated 0%→100%→0% on a 4s infinite loop
  - **Hero subtitle:** Spring entrance with 0.6s delay
  - **CTA buttons — magnetic + glow:** Both buttons converted to `motion.button` with `useMagnetic` refs, x/y style spread, and magnetic handlers; primary button gets `shadow-glow-primary/20`
  - **Social proof stats — count-up:** Three `useCountUp` hooks (2400, 8100, 94) with `useTransform` formatting for comma-delimited display; each stat wrapped in `motion.span` with its own `ref` for scroll-triggered animation
  - **Mockup cards — floating + parallax:** Back card floats at 6s, front card at 8s via inline `animation` style; entire mockup section has parallax y offset via `useScroll` + `useTransform`
  - **Heart SVG:** `animate-pulse-glow` class added for pulsing shadow animation
  - **Matched badge:** `animate-float` class for gentle floating
  - **Feature cards — staggered entrance:** Grid wrapped in `motion.div` with `useInView` trigger; `cardVariants` with 0.1s stagger per card; FeatureCard converted to `motion.div` with `whileHover={{ y: -2 }}` and `hover:shadow-glow-primary/10`
  - **Marquee — pause on hover:** Container gets `group`, inner flex gets `group-hover:[animation-play-state:paused]`
  - **Badge — floating:** `animate-float` class on the badge div
- **Commit:** `89cae5a`

## Deviations from Plan

None — plan executed as written.

### Optimization applied (not a deviation)
- Used `useRef` for `lastScrollY` instead of `useState` to prevent scroll listener from being re-registered on every scroll event. The plan suggested `useState` with `[lastScrollY]` in the dependency array, but ref-based approach is functionally identical and more performant.

## Self-Check: PASSED

| Check | Status |
|-------|--------|
| Navbar `hidden` state + direction tracking | ✅ |
| Navbar `motion.nav` with spring translateY | ✅ |
| Logo magnetic effect (ref + handlers + motion.div) | ✅ |
| Build passes (`npm run build`) | ✅ |
| Landing hero split-word `heroTextVariants` stagger | ✅ |
| "open source match" gradient shimmer (animated backgroundPosition) | ✅ |
| CTA buttons as `motion.button` with magnetic x/y | ✅ |
| Social proof stats — 3x `useCountUp` + `useTransform` | ✅ |
| Mockup cards float at 6s / 8s with parallax | ✅ |
| Heart SVG `animate-pulse-glow` | ✅ |
| Feature cards staggered via `useInView` + `cardVariants` | ✅ |
| FeatureCard `whileHover={{ y: -2 }}` + `hover:shadow-glow-primary/10` | ✅ |
| Marquee `group-hover:[animation-play-state:paused]` | ✅ |
| Badge `animate-float` | ✅ |
| No unintended file deletions | ✅ |
