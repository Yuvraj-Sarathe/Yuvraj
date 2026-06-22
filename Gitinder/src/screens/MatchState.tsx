import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import { Copy, Mail, X, Loader2, Check, AlertCircle } from "lucide-react";
import { useMagnetic } from "../hooks/useMagnetic";
import type { MatchEvent } from "../types";

// Color tokens matching CSS vars in index.css
const CONFETTI_COLORS = ['#6C63FF', '#00D9A3', '#FF5E6C', '#F59E0B', '#A78BFA'];

export function MatchState({ match, onClose }: { match: MatchEvent, onClose: () => void }) {
  const prefersReduced = useReducedMotion();
  const [particles, setParticles] = useState<Array<{id: number, x: number, y: number, color: string, size: number}>>([]);
  const [emailState, setEmailState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const emailRef = useRef<HTMLButtonElement>(null!);
  const magneticEmail = useMagnetic(emailRef);

  useEffect(() => {
    if (prefersReduced) return;
    const colors = CONFETTI_COLORS;
    const generated = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      x: (Math.random() - 0.5) * 240,
      y: (Math.random() - 0.5) * 240,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 6 + 4,
    }));
    setParticles(generated);
    const timer = setTimeout(() => setParticles([]), 2000);
    return () => clearTimeout(timer);
  }, [prefersReduced]);

  if (!match) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8 overflow-y-auto" style={{ overscrollBehavior: 'contain' }}>
      {/* Dark overlay backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={prefersReduced ? { duration: 0.3 } : { type: "spring", damping: 25, stiffness: 300 }}
        className="fixed inset-0 bg-bg-base/95 backdrop-blur-md"
      />
      
      {/* Modal Content */}
      <motion.div 
        initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 20 }}
        transition={prefersReduced ? { duration: 0.3 } : { type: "spring", damping: 25, stiffness: 300 }}
        className="relative w-full max-w-2xl bg-bg-surface border border-border rounded-3xl p-8 md:p-12 shadow-glow-mint z-10 my-8"
      >
        {/* Confetti Particles (skip when reduced motion) */}
        {!prefersReduced && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <AnimatePresence>
              {particles.map(p => (
                <motion.div
                  key={p.id}
                  initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
                  animate={{ scale: 1.5, x: p.x, y: p.y, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.5, ease: "easeOut", delay: Math.random() * 0.2 }}
                  className="absolute rounded-full"
                  style={{ 
                    width: p.size, height: p.size, 
                    backgroundColor: p.color,
                    top: '50%', left: '50%',
                    marginLeft: -p.size/2, marginTop: -p.size/2
                  }}
                />
              ))}
            </AnimatePresence>
          </div>
        )}

        <button 
          aria-label="Close match modal"
          onClick={onClose}
          className="absolute top-6 right-6 text-text-muted hover:text-text-primary"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="text-center mb-10">
          <motion.div 
            initial={prefersReduced ? { scale: 1 } : { scale: 0 }} animate={{ scale: 1 }} 
            transition={prefersReduced ? { duration: 0.3 } : { type: "spring", delay: 0.2 }}
            className="w-20 h-20 mx-auto bg-accent-mint/10 rounded-full flex items-center justify-center mb-6"
          >
            <div className="w-10 h-10 border-4 border-accent-mint rounded-full border-t-transparent animate-spin" style={{ animationDuration: '3s' }} />
            <div className="absolute w-8 h-8 bg-accent-mint rounded-full" />
          </motion.div>
          <motion.h2 className="text-5xl font-black tracking-tight mb-4 bg-gradient-to-r from-accent-mint to-accent-primary bg-clip-text text-transparent">
            {prefersReduced ? (
              "It's a Match!"
            ) : (
              "It's a Match!".split("").map((char, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.03, type: "spring", stiffness: 200, damping: 15 }}
                  className="inline-block"
                >
                  {char === " " ? "\u00A0" : char}
                </motion.span>
              ))
            )}
          </motion.h2>
          <p className="text-lg text-text-secondary">
            You and <span className="font-semibold text-white">{match.name}</span> both said yes. Time to make something great.
          </p>
        </div>

        <div className="flex justify-center items-center gap-4 mb-10">
          <motion.div 
            initial={prefersReduced ? { opacity: 0 } : { x: -60, opacity: 0 }} 
            animate={{ x: 0, opacity: 1 }} 
            transition={prefersReduced ? { duration: 0.3 } : { delay: 0.5, type: "spring", stiffness: 200, damping: 20 }}
            className="w-24 h-24 rounded-full border-4 border-bg-surface bg-bg-elevated overflow-hidden -rotate-6 z-10 shadow-xl"
          >
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Priya" alt="" width={96} height={96} loading="lazy" className="w-full h-full object-cover" />
          </motion.div>
          <motion.div 
            initial={prefersReduced ? { scale: 1 } : { scale: 0 }} 
            animate={{ scale: 1 }} 
            transition={prefersReduced ? { duration: 0.3 } : { delay: 0.7, type: "spring", stiffness: 300, damping: 15 }}
            className="w-8 h-8 rounded-full bg-accent-mint flex items-center justify-center z-20 -mx-6 ring-4 ring-bg-surface"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-bg-surface"/>
            </svg>
          </motion.div>
          <motion.div 
            initial={prefersReduced ? { opacity: 0 } : { x: 60, opacity: 0 }} 
            animate={{ x: 0, opacity: 1 }} 
            transition={prefersReduced ? { duration: 0.3 } : { delay: 0.6, type: "spring", stiffness: 200, damping: 20 }}
            className="w-24 h-24 rounded-full border-4 border-bg-surface bg-bg-elevated overflow-hidden rotate-6 z-10 shadow-xl"
          >
            <img src={match.avatar} alt={match.name} width={96} height={96} loading="lazy" className="w-full h-full object-cover" />
          </motion.div>
        </div>

        {/* Email Preview Panel */}
        <div className="bg-bg-base border border-border rounded-2xl overflow-hidden mb-8">
          <div className="bg-bg-elevated border-b border-border px-4 py-3 flex items-center gap-3">
            <Mail className="w-4 h-4 text-text-muted" />
            <span className="text-xs font-mono text-text-secondary truncate">From: Gitinder &lt;match@gitinder.dev&gt;</span>
          </div>
          <div className="p-5">
            <p className="text-sm text-text-primary mb-4 leading-relaxed">
              Hey Priya,<br/><br/>
              <span className="text-accent-primary font-semibold">{match.name}</span> liked your profile. Here's why we think you're a fit:
            </p>
            <ul className="space-y-2 mb-6">
              <li className="flex gap-2 text-sm text-text-secondary"><span className="text-accent-primary">•</span> Your React + a11y skills align with their open issues.</li>
              <li className="flex gap-2 text-sm text-text-secondary"><span className="text-accent-primary">•</span> You've contributed to 2 similar component libraries.</li>
              <li className="flex gap-2 text-sm text-text-secondary"><span className="text-accent-primary">•</span> Their activity matches your part-time availability.</li>
            </ul>
            <div className="flex gap-3">
              <button 
                onClick={() => {
                  const url = match?.handle ? `https://github.com/${match.handle.replace('@', '')}` : '';
                  if (url) window.open(url, '_blank', 'noopener,noreferrer');
                }}
                disabled={!match?.handle}
                className="flex-1 bg-bg-elevated hover:bg-bg-surface border border-border rounded-lg py-2 text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                View GitHub
              </button>
              <button 
                onClick={() => {
                  const repoPath = match?.name ? `${match.handle?.replace('@', '') || ''}/${match.name}` : '';
                  const url = repoPath ? `https://github.com/${repoPath}` : '';
                  if (url) window.open(url, '_blank', 'noopener,noreferrer');
                }}
                disabled={!match?.name}
                className="flex-1 bg-bg-elevated hover:bg-bg-surface border border-border rounded-lg py-2 text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                View Repo
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <motion.button
            ref={emailRef}
            style={prefersReduced ? {} : { translateX: magneticEmail.x, translateY: magneticEmail.y }}
            {...(prefersReduced ? {} : magneticEmail.handlers)}
            disabled={emailState === 'sending'}
            onClick={() => {
              if (emailState !== 'idle' && emailState !== 'error') return;
              setEmailState('sending');
              setTimeout(() => {
                setEmailState('sent');
                setTimeout(() => setEmailState('idle'), 2000);
              }, 1200);
            }}
            className="flex-1 bg-accent-primary hover:bg-accent-hover text-white rounded-xl py-3.5 font-semibold transition-colors shadow-lg shadow-accent-primary/20 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {emailState === 'sending' ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                Sending...
              </span>
            ) : emailState === 'sent' ? (
              <span className="flex items-center justify-center gap-2">
                <Check className="w-4 h-4" aria-hidden="true" />
                Sent!
              </span>
            ) : emailState === 'error' ? (
              <span className="flex items-center justify-center gap-2">
                <AlertCircle className="w-4 h-4" aria-hidden="true" />
                Failed. Try again.
              </span>
            ) : (
              'Send Intro Email'
            )}
          </motion.button>
          <motion.button
            onClick={onClose}
            {...(prefersReduced ? {} : { whileHover: { borderColor: 'rgba(108,99,255,0.5)' } })}
            transition={{ duration: prefersReduced ? 0 : 0.2 }}
            className="flex-1 bg-transparent hover:bg-bg-elevated border border-border text-text-primary rounded-xl py-3.5 font-semibold transition-colors"
          >
            Keep Swiping
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
