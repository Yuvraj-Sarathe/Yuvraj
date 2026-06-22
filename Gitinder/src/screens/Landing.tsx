import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useRef } from "react";
import { motion, useScroll, useTransform, useInView, useReducedMotion } from "motion/react";
import { useMagnetic } from "../hooks/useMagnetic";
import { useCountUp } from "../hooks/useCountUp";

const heroTextVariants = (prefersReduced: boolean) => ({
  hidden: { opacity: 0, y: prefersReduced ? 0 : 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: prefersReduced ? { duration: 0.3 } : { delay: i * 0.08, type: "spring", stiffness: 120, damping: 14 }
  })
});

const cardVariants = (prefersReduced: boolean) => ({
  hidden: { opacity: 0, y: prefersReduced ? 0 : 60 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: prefersReduced ? { duration: 0.3 } : { delay: i * 0.1, type: "spring", stiffness: 100, damping: 20 }
  })
});

export function Landing({ onConnect, authLoading }: { onConnect?: () => void; authLoading?: boolean }) {
  const prefersReduced = useReducedMotion();
  // Magnetic for CTA buttons (skip when reduced motion)
  const ctaRef1 = useRef<HTMLButtonElement>(null);
  const ctaRef2 = useRef<HTMLButtonElement>(null);
  const { x: ctaX1, y: ctaY1, handlers: ctaHandlers1 } = useMagnetic(ctaRef1);
  const { x: ctaX2, y: ctaY2, handlers: ctaHandlers2 } = useMagnetic(ctaRef2);

  // Count-up stats
  const projects = useCountUp(2400);
  const contributors = useCountUp(8100);
  const matchRate = useCountUp(94);

  // Format count values for display
  const projectsText = useTransform(projects.count, (v) => `${v.toLocaleString()}+ Projects`);
  const contributorsText = useTransform(contributors.count, (v) => `${v.toLocaleString()}+ Contributors`);
  const matchRateText = useTransform(matchRate.count, (v) => `${v}% Match Rate`);

  // Parallax for mockup cards
  const { scrollYProgress } = useScroll();
  const mockupY = useTransform(scrollYProgress, [0, 1], [0, -60]);

  // Feature cards section - useInView for staggering
  const featuresRef = useRef<HTMLDivElement>(null);
  const featuresInView = useInView(featuresRef, { once: true, margin: "-100px" });

  const firstLineHero = ["Find", "your", "next"];
  const secondLineHero = ["open", "source", "match."];

  return (
    <div className="w-full flex-1 flex flex-col relative">
      {/* Background Dotted Grid */}
      <div 
        className="absolute inset-0 z-0 pointer-events-none opacity-[0.03]"
        style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }}
      />

      <div className="max-w-7xl mx-auto px-6 pt-24 pb-16 w-full flex flex-col lg:flex-row items-center gap-16 relative z-10">
        
        {/* Left Column */}
        <div className="flex-1 flex flex-col items-start max-w-2xl mt-8 lg:mt-0 lg:ml-8 z-10 font-sans">
          {/* Badge */}
          <div className="px-3 py-1 bg-bg-elevated border border-border rounded-full mb-6 max-w-[90vw] lg:mb-8 animate-float">
            <span className="text-xs font-semibold tracking-wider text-text-secondary uppercase">
              Now in open beta · Free for contributors
            </span>
          </div>

          {/* Hero H1 - Split-word stagger */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-4 lg:mb-6 leading-[1.1]" style={{ textWrap: 'balance' }}>
            {firstLineHero.map((word, i) => (
              <motion.span
                key={word}
                className="inline-block mr-[0.25em]"
                custom={i}
                variants={heroTextVariants(prefersReduced)}
                initial="hidden"
                animate="visible"
              >
                {word}
              </motion.span>
            ))}
            <br className="hidden sm:block" />
            <motion.span
              className="inline-block"
              custom={firstLineHero.length}
              variants={heroTextVariants(prefersReduced)}
              initial="hidden"
              animate="visible"
            >
              <motion.span
                className="bg-gradient-to-r from-accent-primary to-accent-mint bg-clip-text text-transparent"
                style={{ backgroundSize: "200% 100%" }}
                animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                open source match.
              </motion.span>
            </motion.span>
          </h1>

          {/* Hero Subtitle */}
          <motion.p
            className="text-base md:text-lg lg:text-xl text-text-secondary mb-8 lg:mb-10 leading-relaxed max-w-xl"
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={prefersReduced ? { duration: 0.3 } : { delay: 0.6, type: "spring", stiffness: 100, damping: 20 }}
          >
            Gitinder connects contributors who want to build with maintainers who need the help. Swipe. Match. Ship.
          </motion.p>

          {/* CTA Buttons - magnetic + glow */}
          <div className="flex flex-col w-full sm:w-auto sm:flex-row gap-4 mb-12">
            <motion.button
              ref={ctaRef1}
              onClick={() => onConnect?.()}
              disabled={authLoading}
              className="bg-accent-primary hover:bg-accent-hover text-white w-full sm:w-auto px-8 py-4 rounded-xl font-medium text-lg flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-glow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
              style={prefersReduced ? {} : { x: ctaX1, y: ctaY1 }}
              {...(prefersReduced ? {} : ctaHandlers1)}
            >
              {authLoading ? (
                <>Connecting<span className="animate-pulse">...</span></>
              ) : (
                <>Sign in with GitHub <ArrowRight className="w-5 h-5 ml-1" /></>
              )}
            </motion.button>
            <motion.button
              ref={ctaRef2}
              onClick={() => onConnect?.()}
              className="bg-transparent border border-border hover:border-accent-primary text-text-primary w-full sm:w-auto px-8 py-4 rounded-xl font-medium text-lg flex items-center justify-center transition-colors"
              style={prefersReduced ? {} : { x: ctaX2, y: ctaY2 }}
              {...(prefersReduced ? {} : ctaHandlers2)}
            >
              Project Admins
            </motion.button>
          </div>

          {/* Social Proof Stats - count-up */}
          <div className="flex flex-wrap items-center gap-6 text-sm text-text-muted font-medium">
            <motion.span ref={projects.ref} className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-accent-primary rounded-full"/>
              <motion.span>{projectsText}</motion.span>
            </motion.span>
            <motion.span ref={contributors.ref} className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-accent-primary rounded-full"/>
              <motion.span>{contributorsText}</motion.span>
            </motion.span>
            <motion.span ref={matchRate.ref} className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-accent-primary rounded-full"/>
              <motion.span>{matchRateText}</motion.span>
            </motion.span>
          </div>
        </div>

        {/* Right Column: Hero Mockup */}
        <div className="flex-1 relative w-full h-[500px] perspective-1000">
          <motion.div className="absolute inset-0 flex items-center justify-center transform-gpu rotate-y-[-10deg] rotate-x-[5deg]" style={{ y: mockupY }}>
            
            {/* Back Card (Contributor) */}
            <div 
              className="absolute w-[320px] h-[400px] bg-bg-surface border border-border rounded-[24px] shadow-[0_0_0_1px_#1E2330,0_4px_24px_rgba(0,0,0,0.4)] p-6 transform translate-x-12 -translate-y-8 rotate-12 opacity-80 backdrop-blur-md"
              style={{ animation: 'float 6s ease-in-out infinite' }}
            >
              <div className="w-16 h-16 rounded-full overflow-hidden mb-4 border border-border">
                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Priya" alt="" width={64} height={64} loading="lazy" className="w-full h-full bg-bg-elevated" />
              </div>
              <div className="h-4 w-32 bg-bg-elevated rounded-full mb-3" />
              <div className="h-3 w-48 bg-bg-elevated rounded-full mb-6" />
              <div className="flex gap-2">
                <div className="h-6 w-16 bg-accent-primary/20 rounded-full border border-accent-primary/30" />
                <div className="h-6 w-20 bg-bg-elevated rounded-full" />
              </div>
            </div>

            {/* Front Card (Project) */}
            <div 
              className="absolute w-[320px] h-[400px] bg-bg-surface border border-border rounded-[24px] shadow-[0_0_0_1px_#1E2330,0_4px_24px_rgba(0,0,0,0.4)] p-6 transform -translate-x-8 translate-y-4 -rotate-6 backdrop-blur-md"
              style={{ animation: 'float 8s ease-in-out infinite' }}
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-bg-elevated border border-border rounded-[16px] flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full border-2 border-accent-primary/50" />
                </div>
                <div>
                  <div className="h-5 w-24 bg-text-primary/10 rounded-full mb-2" />
                  <div className="h-3 w-16 bg-text-secondary/10 rounded-full" />
                </div>
              </div>
              <div className="space-y-3 mb-6">
                <div className="h-3 w-full bg-bg-elevated rounded-full" />
                <div className="h-3 w-5/6 bg-bg-elevated rounded-full" />
                <div className="h-3 w-4/6 bg-bg-elevated rounded-full" />
              </div>
              
              <div className="mt-auto pt-6 border-t border-border flex justify-between">
                <div className="w-12 h-12 rounded-full border-2 border-accent-danger/30 text-accent-danger flex items-center justify-center">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </div>
                <div className="w-12 h-12 rounded-full bg-accent-primary text-white flex items-center justify-center animate-pulse-glow">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                </div>
              </div>
            </div>

            {/* Matched Badge */}
            <div className="absolute z-10 bg-bg-surface border border-accent-mint/30 rounded-2xl px-6 py-3 shadow-[0_0_32px_rgba(0,217,163,0.25)] transform rotate-[-8deg] translate-y-24 animate-float">
              <span className="text-accent-mint font-bold tracking-widest uppercase flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-accent-mint" />
                Matched!
              </span>
            </div>

          </motion.div>
        </div>
      </div>

      {/* Marquee Banner */}
      <div className="w-full bg-bg-elevated/50 border-y border-border py-4 overflow-hidden relative mt-12 group">
        <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-bg-base to-transparent z-10" />
        <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-bg-base to-transparent z-10" />
        <div className="flex w-max animate-marquee space-x-12 text-accent-primary/60 font-mono text-sm px-12 group-hover:[animation-play-state:paused]">
          {["React", "TypeScript", "Rust", "Go", "Python", "GraphQL", "Docker", "Next.js", "Svelte", "PostgreSQL", "Kubernetes", "React", "TypeScript", "Rust", "Go", "Python"].map((tech, i) => (
            <span key={i} className="whitespace-nowrap">{tech}</span>
          ))}
        </div>
      </div>

      {/* Feature Cards - staggered entrance */}
      <motion.div 
        ref={featuresRef}
        className="max-w-7xl mx-auto px-6 py-24 w-full grid grid-cols-1 md:grid-cols-3 gap-8"
        initial="hidden"
        animate={featuresInView || prefersReduced ? "visible" : "hidden"}
      >
        <FeatureCard 
          index={0}
          icon="M13 10V3L4 14h7v7l9-11h-7z" 
          title="Swipe on What Matters" 
          desc="Filter by stack, language, availability, and vibe. No noise, just signal." 
        />
        <FeatureCard 
          index={1}
          icon="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" 
          title="Mutual Matching" 
          desc="Both sides have to like each other. No cold outreach awkwardness." 
        />
        <FeatureCard 
          index={2}
          icon="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" 
          title="Auto-Intro Emails" 
          desc="When you match, we generate a personalized intro email with GitHub context built in." 
        />
      </motion.div>

    </div>
  );
}

function FeatureCard({ title, desc, icon, index }: { title: string; desc: string; icon: string; index: number }) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      custom={index}
      variants={cardVariants(prefersReduced)}
      className="bg-bg-surface border border-border p-8 rounded-3xl flex flex-col items-start hover:border-border-subtle transition-colors hover:shadow-glow-primary/10"
      {...(prefersReduced ? {} : { whileHover: { y: -2 } })}
    >
      <div className="w-12 h-12 bg-accent-primary/10 rounded-2xl flex items-center justify-center mb-6">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-6 h-6 text-accent-primary" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d={icon} />
        </svg>
      </div>
      <h3 className="text-xl font-bold text-white mb-3" style={{ textWrap: 'balance' }}>{title}</h3>
      <p className="text-text-secondary leading-relaxed">{desc}</p>
    </motion.div>
  );
}
