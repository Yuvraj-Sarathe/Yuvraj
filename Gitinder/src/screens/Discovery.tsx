import { useState, useRef } from "react";
import { motion, useMotionValue, useTransform, AnimatePresence, useReducedMotion, type PanInfo } from "motion/react";
import { X, Star, Heart, Filter, MessageSquare, CheckCircle, Code, Compass } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMagnetic } from "../hooks/useMagnetic";
import type { SwipeCardData, MatchEvent } from "../types";

// Mock Data
const MOCK_PROJECTS = [
  {
    id: 'p1',
    name: 'Radiant UI',
    handle: '@radiant-labs',
    desc: "An accessible, composable React component library built for design systems. We're looking for contributors passionate about a11y, theming, and documentation.",
    stars: 4200,
    forks: 312,
    lastCommit: '3 days ago',
    tags: ['React', 'TypeScript', 'Storybook', 'CSS Modules', 'Accessibility'],
    lookingFor: ['Bug Fixers', 'Docs Writers', 'UI Contributors'],
    matchPercent: 87,
    avatar: 'https://api.dicebear.com/7.x/identicon/svg?seed=RadiantUI'
  },
  {
    id: 'p2',
    name: 'rust-cli-tools',
    handle: '@rust-builders',
    desc: "High-performance CLI utilities written in Rust. We need help expanding our test suite and adding cross-platform build support.",
    stars: 840,
    forks: 56,
    lastCommit: '1 week ago',
    tags: ['Rust', 'CLI', 'Systems', 'Testing'],
    lookingFor: ['Core Devs', 'Testers'],
    matchPercent: 62,
    avatar: 'https://api.dicebear.com/7.x/identicon/svg?seed=RustCLI'
  }
];

const MOCK_CONTRIBUTORS = [
  {
    id: 'u1',
    name: 'Priya Nair',
    handle: '@priya-codes',
    location: 'Bangalore · UTC+5:30',
    bio: "Frontend engineer by day, open source contributor by night. Obsessed with accessibility, component APIs, and clean diffs.",
    tags: ['React', 'TypeScript', 'Jest', 'Figma', 'a11y'],
    availability: ['Part-time', 'Remote', 'Mentorship OK'],
    similarActivity: 3,
    matchPercent: 91,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Priya'
  }
];

export function Discovery({ role, onMatch }: { role: 'contributor' | 'admin', onMatch: (card: MatchEvent) => void }) {
  const [cards, setCards] = useState(role === 'contributor' ? MOCK_PROJECTS : MOCK_CONTRIBUTORS);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCards = cards.filter(card => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      card.name.toLowerCase().includes(q) ||
      (card.desc || card.bio || '').toLowerCase().includes(q) ||
      card.tags.some((t: string) => t.toLowerCase().includes(q))
    );
  });

  const handleSwipe = (id: string, direction: 'left' | 'right' | 'up') => {
    const swipedCard = cards.find(c => c.id === id);
    setCards(prev => prev.filter(c => c.id !== id));
    
    // Simulate a mutual match if swiped right/up (for demo purposes)
    if ((direction === 'right' || direction === 'up') && swipedCard) {
      setTimeout(() => onMatch(swipedCard), 400); 
    }
  };

  if (cards.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center h-full max-w-sm mx-auto text-center px-4">
        <div className="w-24 h-24 bg-bg-surface border border-border rounded-full flex items-center justify-center mb-6">
          <Compass className="w-10 h-10 text-text-muted" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">You've seen everything in your area.</h3>
        <p className="text-text-secondary mb-6 text-sm">Adjust your filters or check back tomorrow.</p>
        <button onClick={() => alert('Filter customization coming soon!')} className="bg-bg-surface border border-border hover:border-accent-primary px-6 py-2 rounded-xl text-sm font-medium transition-colors">
          Adjust Filters
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center py-8 px-4 relative h-full">
      {/* Top Filter Bar */}
      <div className="w-full max-w-[480px] flex items-center justify-between mb-8 z-10 gap-2">
        <div className="flex-1 bg-bg-surface border border-border rounded-xl px-4 py-2.5 flex items-center gap-2">
          <Filter className="w-4 h-4 text-text-muted" />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search projects"
            name="search"
            autoComplete="off"
            placeholder="Search by stack or keyword\u2026" 
            className="bg-transparent border-none outline-none focus-visible:ring-1 focus-visible:ring-accent-primary text-sm w-full text-text-primary placeholder:text-text-muted"
          />
        </div>
      </div>
      
      {/* No search results */}
      {searchQuery && filteredCards.length === 0 && (
        <div className="flex-1 flex flex-col items-center justify-center h-full max-w-sm mx-auto text-center px-4">
          <div className="w-24 h-24 bg-bg-surface border border-border rounded-full flex items-center justify-center mb-6">
            <Filter className="w-10 h-10 text-text-muted" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">No results found.</h3>
          <p className="text-text-secondary mb-6 text-sm">Try a different search term or clear the filter.</p>
          <button onClick={() => setSearchQuery('')} className="bg-bg-surface border border-border hover:border-accent-primary px-6 py-2 rounded-xl text-sm font-medium transition-colors">
            Clear Search
          </button>
        </div>
      )}

      {/* Cards Stack */}
      {filteredCards.length > 0 && (
        <div className="relative w-full max-w-[420px] aspect-[4/5] sm:aspect-[3/4] max-h-[70vh] sm:h-[600px] sm:max-h-none flex justify-center items-center perspective-1000" style={{ touchAction: 'manipulation' }}>
          <AnimatePresence>
            {filteredCards.map((card, index) => {
              const isFront = index === 0;
              return (
                <SwipeCard 
                  key={card.id}
                  card={card}
                  role={role}
                  isFront={isFront}
                  index={index}
                  onSwipe={(dir) => handleSwipe(card.id, dir)}
                />
              );
            }).reverse()}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

function SwipeCard({ card, role, isFront, index, onSwipe }: { card: SwipeCardData, role: string, isFront: boolean, index: number, onSwipe: (dir: 'left'|'right'|'up') => void }) {
  const prefersReduced = useReducedMotion();
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], prefersReduced ? [0, 0] : [-15, 15]);
  const rotateY = useTransform(x, [-200, 200], prefersReduced ? [0, 0] : [10, -10]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], prefersReduced ? [1, 1, 1, 1, 1] : [0, 1, 1, 1, 0]);
  
  // Visual feedback overlays (skip when reduced)
  const likeOpacity = useTransform(x, [50, 150], [0, 1]);
  const skipOpacity = useTransform(x, [-50, -150], [0, 1]);
  const likeScale = useTransform(x, [50, 150], [0.8, 1.0]);
  const skipScale = useTransform(x, [-50, -150], [0.8, 1.0]);

  const [exitDir, setExitDir] = useState<'left'|'right'|'up'|null>(null);
  const [particles, setParticles] = useState<Array<{id: number, x: number, y: number, color: string}>>([]);

  // Magnetic button refs (skip when reduced)
  const skipRef = useRef<HTMLButtonElement>(null!);
  const superRef = useRef<HTMLButtonElement>(null!);
  const likeRef = useRef<HTMLButtonElement>(null!);

  const magneticSkip = useMagnetic(skipRef);
  const magneticSuper = useMagnetic(superRef);
  const magneticLike = useMagnetic(likeRef);

  const performSwipe = (dir: 'left'|'right'|'up') => {
    setExitDir(dir);
    if (dir === 'up' && !prefersReduced) {
      const newParticles = Array.from({ length: 6 }, (_, i) => ({
        id: Date.now() + i,
        x: (Math.random() - 0.5) * 120,
        y: (Math.random() - 0.5) * 120,
        color: ['#FFD700', '#FFA500', '#FF6B6B', '#FFD93D'][Math.floor(Math.random() * 4)]
      }));
      setParticles(newParticles);
      setTimeout(() => setParticles([]), 800);
    }
    // onSwipe is called via onAnimationComplete callback after exit animation completes
    // This eliminates the race condition from the previous 10ms setTimeout
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const threshold = 100;
    if (info.offset.x > threshold) {
      performSwipe('right');
    } else if (info.offset.x < -threshold) {
      performSwipe('left');
    } else if (info.offset.y < -threshold) {
      performSwipe('up');
    }
  };

  return (
    <motion.div
      className={cn(
        "absolute top-0 w-full h-full bg-bg-surface border border-border rounded-[--radius-card] overflow-hidden flex flex-col origin-bottom shadow-card",
        !isFront && "pointer-events-none"
      )}
      style={{
        x: isFront && !prefersReduced ? x : 0,
        rotate: isFront && !prefersReduced ? rotate : 0,
        rotateY: isFront && !prefersReduced ? rotateY : 0,
        rotateX: prefersReduced ? 0 : 2,
        zIndex: 10 - index,
        scale: 1 - index * 0.05,
        y: index * 12,
      }}
      drag={isFront && !prefersReduced ? true : false}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      onDragEnd={prefersReduced ? undefined : handleDragEnd}
      animate={{ scale: 1 - index * 0.05, y: index * 12 }}
      transition={prefersReduced ? { duration: 0.3 } : { type: "spring", stiffness: 350, damping: 28, mass: 0.8 }}
      exit={prefersReduced ? { opacity: 0, transition: { duration: 0.2 } } : { 
        x: exitDir === 'right' ? 500 : exitDir === 'left' ? -500 : 0, 
        y: exitDir === 'up' ? -500 : exitDir === 'down' ? 500 : 0, 
        rotate: exitDir === 'left' ? -20 : exitDir === 'right' ? 20 : 0, 
        opacity: 0, 
        transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] } 
      }}
      onAnimationComplete={() => {
        // Fire onSwipe only when exit animation completes (exitDir is set)
        if (exitDir) {
          onSwipe(exitDir);
        }
      }}
    >
      {/* Super-like Particles (skip when reduced motion) */}
      {!prefersReduced && (
        <AnimatePresence>
          {particles.map(p => (
            <motion.div
              key={p.id}
              initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
              animate={{ scale: 1, x: p.x, y: p.y, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="absolute w-3 h-3 rounded-full z-50"
              style={{ backgroundColor: p.color, top: '50%', left: '50%' }}
            />
          ))}
        </AnimatePresence>
      )}

      {/* Like Overlay */}
      <motion.div style={{ opacity: likeOpacity, scale: likeScale }} className="absolute z-50 top-12 right-8 border-4 border-accent-primary text-accent-primary font-black uppercase tracking-widest text-3xl px-4 py-2 rounded-xl rotate-12 pointer-events-none">
        LIKE
      </motion.div>
      {/* Skip Overlay */}
      <motion.div style={{ opacity: skipOpacity, scale: skipScale }} className="absolute z-50 top-12 left-8 border-4 border-accent-danger text-accent-danger font-black uppercase tracking-widest text-3xl px-4 py-2 rounded-xl -rotate-12 pointer-events-none">
        NOPE
      </motion.div>

      {/* Header */}
      <div className="p-6 pb-4 border-b border-border/50 bg-bg-elevated/30">
        <div className="flex gap-4 items-start">
          <div className="w-16 h-16 rounded-full bg-bg-elevated border-2 border-border overflow-hidden shrink-0">
            <img src={card.avatar} alt={card.name} width={64} height={64} loading="lazy" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-2xl font-bold text-white truncate">{card.name}</h2>
              {role === 'contributor' && <span className="bg-accent-warn px-2 py-0.5 rounded-full text-xs font-bold text-bg-base uppercase tracking-wider">Hot</span>}
            </div>
            <p className="text-sm text-text-muted mb-2">{card.handle}</p>
            
            {role === 'contributor' ? (
              <div className="flex items-center gap-4 text-xs font-medium text-text-secondary">
                <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5" /> {(card.stars/1000).toFixed(1)}k</span>
                <span className="flex items-center gap-1"><Code className="w-3.5 h-3.5" /> {card.forks}</span>
                <span className="flex items-center gap-1 ml-auto text-accent-mint/80"><CheckCircle className="w-3 h-3" /> active</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs font-medium text-text-secondary">
                <span className="truncate">{card.location}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-6 flex-1 overflow-y-auto flex flex-col gap-6">
        <p className="text-text-primary text-sm leading-relaxed">{role === 'contributor' ? card.desc : card.bio}</p>
        
        <div>
          <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">Stack</h4>
          <div className="flex flex-wrap gap-2">
            {card.tags.map(tag => (
              <span key={tag} className="bg-tag-bg border border-tag-border text-tag-text font-mono text-xs px-2.5 py-1 rounded-full">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">
            {role === 'contributor' ? 'Looking For' : 'Available For'}
          </h4>
          <div className="flex flex-wrap gap-2">
            {(role === 'contributor' ? card.lookingFor : card.availability).map(req => (
              <span key={req} className="bg-bg-elevated border border-border text-text-secondary text-xs px-3 py-1 rounded-full">
                {req}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-auto pt-4 flex flex-col gap-2">
          <div className="flex justify-between text-xs font-medium">
            <span className="text-text-muted">Compatibility</span>
            <span className="text-accent-primary">{card.matchPercent}%</span>
          </div>
          <div className="w-full h-1.5 bg-bg-elevated rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-accent-primary rounded-full" 
              initial={{ width: prefersReduced ? `${card.matchPercent}%` : 0 }}
              animate={{ width: `${card.matchPercent}%` }}
              transition={prefersReduced ? { duration: 0.3 } : { type: "spring", stiffness: 60, damping: 20, delay: 0.3 }}
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="p-4 sm:p-6 border-t border-border flex justify-center gap-4 bg-bg-elevated/20 z-10 shrink-0">
        <motion.button 
          ref={skipRef}
          style={prefersReduced ? {} : { translateX: magneticSkip.x, translateY: magneticSkip.y }}
          {...(prefersReduced ? {} : magneticSkip.handlers)}
          aria-label="Skip"
          onPointerDownCapture={(e) => e.stopPropagation()}
          onClick={() => performSwipe('left')}
          className="w-14 h-14 rounded-full border border-accent-danger/30 text-accent-danger hover:bg-accent-danger/10 flex items-center justify-center transition-transform"
        >
          <X className="w-6 h-6" aria-hidden="true" />
        </motion.button>
        <motion.button 
          ref={superRef}
          style={prefersReduced ? {} : { translateX: magneticSuper.x, translateY: magneticSuper.y }}
          {...(prefersReduced ? {} : magneticSuper.handlers)}
          aria-label="Super Like"
          onPointerDownCapture={(e) => e.stopPropagation()}
          onClick={() => performSwipe('up')}
          className="w-12 h-12 rounded-full border border-accent-warn/30 text-accent-warn hover:bg-accent-warn/10 flex items-center justify-center mt-2 transition-transform"
        >
          <Star className="w-5 h-5 fill-current" aria-hidden="true" />
        </motion.button>
        <motion.button 
          ref={likeRef}
          style={prefersReduced ? {} : { translateX: magneticLike.x, translateY: magneticLike.y }}
          {...(prefersReduced ? {} : magneticLike.handlers)}
          aria-label="Like"
          onPointerDownCapture={(e) => e.stopPropagation()}
          onClick={() => performSwipe('right')}
          className="w-14 h-14 rounded-full bg-accent-primary text-white hover:bg-accent-hover flex items-center justify-center transition-transform shadow-glow-primary"
        >
          <Heart className="w-6 h-6 fill-current" aria-hidden="true" />
        </motion.button>
      </div>

    </motion.div>
  );
}
