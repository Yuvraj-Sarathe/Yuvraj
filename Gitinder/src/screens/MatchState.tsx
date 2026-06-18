import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { Copy, Mail, X } from "lucide-react";

export function MatchState({ match, onClose }: { match: any, onClose: () => void }) {
  if (!match) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8 overflow-y-auto" style={{ overscrollBehavior: 'contain' }}>
      {/* Dark overlay backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-bg-base/95 backdrop-blur-md"
      />
      
      {/* Modal Content */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="relative w-full max-w-2xl bg-bg-surface border border-border rounded-3xl p-8 md:p-12 shadow-[0_0_32px_rgba(0,217,163,0.25)] z-10 my-8"
      >
        <button 
          aria-label="Close match modal"
          onClick={onClose}
          className="absolute top-6 right-6 text-text-muted hover:text-text-primary"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="text-center mb-10">
          <motion.div 
            initial={{ scale: 0 }} animate={{ scale: 1 }} 
            transition={{ type: "spring", delay: 0.2 }}
            className="w-20 h-20 mx-auto bg-accent-mint/10 rounded-full flex items-center justify-center mb-6"
          >
            <div className="w-10 h-10 border-4 border-accent-mint rounded-full border-t-transparent animate-spin" style={{ animationDuration: '3s' }} />
            <div className="absolute w-8 h-8 bg-accent-mint rounded-full" />
          </motion.div>
          <h2 className="text-5xl font-black text-white tracking-tight mb-4" style={{ textWrap: 'balance' }}>It's a Match!</h2>
          <p className="text-lg text-text-secondary">
            You and <span className="font-semibold text-white">{match.name}</span> both said yes. Time to make something great.
          </p>
        </div>

        <div className="flex justify-center items-center gap-4 mb-10">
          <div className="w-24 h-24 rounded-full border-4 border-bg-surface bg-bg-elevated overflow-hidden -rotate-6 z-10 shadow-xl">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Priya" alt="" width={96} height={96} loading="lazy" className="w-full h-full object-cover" />
          </div>
          <div className="w-8 h-8 rounded-full bg-accent-mint flex items-center justify-center z-20 -mx-6 ring-4 ring-bg-surface">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 6L9 17l-5-5" stroke="#151820" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="w-24 h-24 rounded-full border-4 border-bg-surface bg-bg-elevated overflow-hidden rotate-6 z-10 shadow-xl">
            <img src={match.avatar} alt={match.name} width={96} height={96} loading="lazy" className="w-full h-full object-cover" />
          </div>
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
              <button className="flex-1 bg-bg-elevated hover:bg-bg-surface border border-border rounded-lg py-2 text-xs font-semibold transition-colors">
                View GitHub
              </button>
              <button className="flex-1 bg-bg-elevated hover:bg-bg-surface border border-border rounded-lg py-2 text-xs font-semibold transition-colors">
                View Repo
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <button className="flex-1 bg-accent-primary hover:bg-accent-hover text-white rounded-xl py-3.5 font-semibold transition-colors shadow-lg shadow-accent-primary/20">
            Send Intro Email
          </button>
          <button 
            onClick={onClose}
            className="flex-1 bg-transparent hover:bg-bg-elevated border border-border text-text-primary rounded-xl py-3.5 font-semibold transition-colors"
          >
            Keep Swiping
          </button>
        </div>
      </motion.div>
    </div>
  );
}
