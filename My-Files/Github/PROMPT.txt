Role: You are a Senior Creative Frontend Engineer building an Awwwards-quality single-page scrollytelling showcase.

Objective: Build a production-ready, single-page showcase for Cinematic Transformer Sequence. Core mechanic: a scroll-driven image-sequence (frame images) used as the background, with a HUD-style overlay whose content transitions strictly based on scroll progress. The sequence is the hero: a mechanical truck transforming into a humanoid robot across 204 frames. The background environment evolves with the transformation. The experience must feel cinematic, aggressive, minimal, and dark.

Assets:

Frame images: public/images/transformer-sequence/ named 1.jpg … 204.jpg.

Additional assets (if available): logo.svg, hero-mask.svg, an optional short ambient audio file for premium sound cues.

Tech stack (preferred): Next.js 14+ (App Router, TypeScript), Tailwind CSS v4 using theme variables, Framer Motion for entry/exit transitions. Canvas for precise frame rendering.

Design tokens:

COLORS:

base-dark: #0b0b0b

accent-metal: #B71C1C (deep red; minimal use)

neutral-carbon: #2a2a2a

FONTS:

headings: Orbitron (Google Fonts)

body/ui: Rajdhani (Google Fonts)

SEQUENCE:

totalFrames: 204

folder: public/images/transformer-sequence/

scrollLength: 500vh (balance of aggression + cinematic presence; adjustable)

Master scroll architecture (critical):

app/page.tsx (or main orchestrator) owns a single useScroll tied to a container of height 500vh.

app/page.tsx passes the MotionValue scrollYProgress down to all children (Canvas + HUD).

No component should use its own scroll source; everything must sync to scrollYProgress.

Components & responsibilities:

components/TransformerScrollCanvas.tsx

Props: { scrollYProgress: MotionValue<number>, totalFrames: number, imageFolderPath: string }

Behavior:

Transform scrollYProgress [0..1] → frameIndex [0..203].

Use a <canvas> and draw images with ctx.drawImage.

Preload all frames in useEffect.

CRITICAL: Scale canvas context by window.devicePixelRatio for Retina/4K sharpness (avoid grainy output).

Draw with object-fit: contain logic so the subject remains centered and fully visible across aspect ratios.

Ensure efficient memory usage: keep preloaded images but avoid blocking main thread; optimize if necessary.

components/TransformerExperience.tsx (HUD)

Props: { scrollYProgress: MotionValue<number> }

Layout: absolute inset-0, pointer-events-none (so HUD doesn’t intercept scroll).

Phases (thresholds tuned for this asset):

0%–30% (Hero — Presence): Title/one-line system readout; minimal edge-aligned text (e.g., “Transformation Sequence”, “Frame-by-frame cinematic direction”).

30%–75% (Transformation — Peak): HUD diagnostics and fleeting captions (e.g., “FRAME 042 / 204”, “SYSTEM: SHIFTING — CORE ENGAGED”); minimal, brief; slides/fades tied to scroll.

75%–100% (Arrival — Robot): Strong declarative statement and signature (e.g., “Cinematic Transformation — Directed by [Your Name]”); subtle CTA or link to portfolio.

Animations: Use Framer Motion tied to scrollYProgress for opacity and subtle translate. No bounce. Heavy, deliberate easing.

Positioning: Keep copy to the screen edges or vertical side rails so the subject remains unobstructed.

components/Navbar.tsx

Fixed top, left: simple mark or small title, right: a discreet CTA (“INQUIRE” or “PORTFOLIO”).

Glassmorphism / translucency on scroll past top (very subtle), never overtly bright.

Page structure (Orchestrator):

<main className="bg-[#0b0b0b]">

<Navbar />

<!-- Scroll sequence locked for 500vh -->

<section ref={containerRef} className="h-[500vh] relative">

<div className="sticky top-0 h-screen w-full overflow-hidden">

<TransformerScrollCanvas ... z-index-0 />

<TransformerExperience ... z-index-10 />

</div>

</section>

<!-- Post-sequence content -->

<div className="relative z-20 bg-[#0b0b0b]">

SpecsGrid (light, simple)

Features (case study text, process images)

Footer (contact)

</div>

</main>

Accessibility notes:

Canvas should be aria-hidden="true".

Provide a DOM-based summary of the sequence and captions for screen readers (hidden visually but accessible).

Keep interactive elements (links, CTA) outside the HUD or make them accessible via keyboard when the sequence finishes.

Provide reduced-motion fallback: allow user to click “Play” or step through frames for users who prefer reduced motion.

Implementation deliverables (file order to generate):

app/layout.tsx (fonts)

app/globals.css (Tailwind tokens + colors)

data/transformerData.ts (text content, HUD copy lines)

components/Navbar.tsx

components/TransformerScrollCanvas.tsx (High-DPI)

components/TransformerExperience.tsx (Scroll sync)

app/page.tsx (Orchestrator)

Constraints:

Do not allow scrolling past the sequence until it finishes (enforce via sticky container + scroll gating).

All visual transitions must be driven by the single scrollYProgress MotionValue.

Prioritize visual fidelity: crisp frames at high DPI, no blur or compression artifacts.

Keep the HUD minimal and non-invasive.

Optional (recommended) creative appendix for implementation:

Short ambient sound design file (loopable 8–15s) with low mechanical hum + occasional low bass hits aligned to peak frames (used sparingly).

Short list of exact HUD copy lines (kept to 1–3 words each).

Fallback poster image (e.g., public/images/transformer-sequence/1.jpg) for pre-load.