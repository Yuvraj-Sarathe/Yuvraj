import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export function Landing({ onConnect }: { onConnect?: () => void }) {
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
          <div className="px-3 py-1 bg-bg-elevated border border-border rounded-full mb-6 max-w-[90vw] lg:mb-8">
            <span className="text-[10px] lg:text-xs font-semibold tracking-wider text-text-secondary uppercase">
              Now in open beta · Free for contributors
            </span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-4 lg:mb-6 leading-[1.1]" style={{ textWrap: 'balance' }}>
            Find your next <br className="hidden sm:block" />
            <span className="text-accent-primary">open source match.</span>
          </h1>

          <p className="text-base md:text-lg lg:text-xl text-text-secondary mb-8 lg:mb-10 leading-relaxed max-w-xl">
            Gitinder connects contributors who want to build with maintainers who need the help. Swipe. Match. Ship.
          </p>

          <div className="flex flex-col w-full sm:w-auto sm:flex-row gap-4 mb-12">
            <button 
              onClick={() => onConnect?.()}
              className="bg-accent-primary hover:bg-accent-hover text-white w-full sm:w-auto px-8 py-4 rounded-xl font-medium text-lg flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5 active:scale-95 cursor-pointer"
            >
              Sign in with GitHub <ArrowRight className="w-5 h-5 ml-1" />
            </button>
            <button 
              onClick={() => onConnect?.()}
              className="bg-transparent border border-border hover:border-accent-primary text-text-primary w-full sm:w-auto px-8 py-4 rounded-xl font-medium text-lg flex items-center justify-center transition-transform hover:-translate-y-0.5 active:scale-95"
            >
              Project Admins
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-text-muted font-medium">
            <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-accent-primary rounded-full"/> 2,400+ Projects</span>
            <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-accent-primary rounded-full"/> 8,100+ Contributors</span>
            <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-accent-primary rounded-full"/> 94% Match Rate</span>
          </div>
        </div>

        {/* Right Column: Hero Mockup */}
        <div className="flex-1 relative w-full h-[500px] perspective-1000">
          <div className="absolute inset-0 flex items-center justify-center transform-gpu rotate-y-[-10deg] rotate-x-[5deg]">
            
            {/* Back Card (Contributor) */}
            <div className="absolute w-[320px] h-[400px] bg-bg-surface border border-border rounded-[24px] shadow-[0_0_0_1px_#1E2330,0_4px_24px_rgba(0,0,0,0.4)] p-6 transform translate-x-12 -translate-y-8 rotate-12 opacity-80 backdrop-blur-md">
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
            <div className="absolute w-[320px] h-[400px] bg-bg-surface border border-border rounded-[24px] shadow-[0_0_0_1px_#1E2330,0_4px_24px_rgba(0,0,0,0.4)] p-6 transform -translate-x-8 translate-y-4 -rotate-6 backdrop-blur-md">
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
                <div className="w-12 h-12 rounded-full bg-accent-primary text-white flex items-center justify-center shadow-[0_4px_16px_rgba(108,99,255,0.4)]">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                </div>
              </div>
            </div>

            {/* Matched Badge */}
            <div className="absolute z-10 bg-bg-surface border border-accent-mint/30 rounded-2xl px-6 py-3 shadow-[0_0_32px_rgba(0,217,163,0.25)] transform rotate-[-8deg] translate-y-24">
              <span className="text-accent-mint font-bold tracking-widest uppercase flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-accent-mint" />
                Matched!
              </span>
            </div>

          </div>
        </div>
      </div>

      {/* Marquee Banner */}
      <div className="w-full bg-bg-elevated/50 border-y border-border py-4 overflow-hidden relative mt-12">
        <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-bg-base to-transparent z-10" />
        <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-bg-base to-transparent z-10" />
        <div className="flex w-max animate-marquee space-x-12 text-accent-primary/60 font-mono text-sm px-12">
          {["React", "TypeScript", "Rust", "Go", "Python", "GraphQL", "Docker", "Next.js", "Svelte", "PostgreSQL", "Kubernetes", "React", "TypeScript", "Rust", "Go", "Python"].map((tech, i) => (
            <span key={i} className="whitespace-nowrap">{tech}</span>
          ))}
        </div>
      </div>

      {/* Feature Blocks */}
      <div className="max-w-7xl mx-auto px-6 py-24 w-full grid grid-cols-1 md:grid-cols-3 gap-8">
        <FeatureCard 
          icon="M13 10V3L4 14h7v7l9-11h-7z" 
          title="Swipe on What Matters" 
          desc="Filter by stack, language, availability, and vibe. No noise, just signal." 
        />
        <FeatureCard 
          icon="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" 
          title="Mutual Matching" 
          desc="Both sides have to like each other. No cold outreach awkwardness." 
        />
        <FeatureCard 
          icon="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" 
          title="Auto-Intro Emails" 
          desc="When you match, we generate a personalized intro email with GitHub context built in." 
        />
      </div>

    </div>
  );
}

function FeatureCard({ title, desc, icon }: { title: string, desc: string, icon: string }) {
  return (
    <div className="bg-bg-surface border border-border p-8 rounded-3xl flex flex-col items-start hover:border-border-subtle transition-colors">
      <div className="w-12 h-12 bg-accent-primary/10 rounded-2xl flex items-center justify-center mb-6">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-6 h-6 text-accent-primary" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d={icon} />
        </svg>
      </div>
      <h3 className="text-xl font-bold text-white mb-3" style={{ textWrap: 'balance' }}>{title}</h3>
      <p className="text-text-secondary leading-relaxed">{desc}</p>
    </div>
  );
}
