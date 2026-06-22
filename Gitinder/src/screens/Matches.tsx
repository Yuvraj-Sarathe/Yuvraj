import { useState } from "react";
import { Search, Mail, Eye, Archive } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import type { MatchRowData } from "../types";

const MATCHES: MatchRowData[] = [
  {
    id: 'm1',
    name: 'Radiant UI',
    handle: '@radiant-labs',
    avatar: 'https://api.dicebear.com/7.x/identicon/svg?seed=RadiantUI',
    matchedAt: 'Matched Jan 14, 2025',
    status: 'Pending',
    tags: ['React', 'TypeScript'],
    lastContact: '3 days ago',
    notes: ''
  },
  {
    id: 'm2',
    name: 'Atlas DB',
    handle: '@atlas-core',
    avatar: 'https://api.dicebear.com/7.x/identicon/svg?seed=AtlasDB',
    matchedAt: 'Matched Jan 10, 2025',
    status: 'Intro Sent',
    tags: ['Go', 'Systems'],
    lastContact: '5 days ago',
    notes: 'Need to follow up about the architecture docs.'
  },
  {
    id: 'm3',
    name: 'Kestrel API',
    handle: '@kestrel-dev',
    avatar: 'https://api.dicebear.com/7.x/identicon/svg?seed=Kestrel',
    matchedAt: 'Matched Jan 5, 2025',
    status: 'In Conversation',
    tags: ['Python', 'GraphQL'],
    lastContact: '1 week ago',
    notes: ''
  }
];

const rowVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, type: "spring" as const, stiffness: 100, damping: 20 }
  })
};

export function Matches() {
  const prefersReduced = useReducedMotion();
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedMatchId, setExpandedMatchId] = useState<string | null>(null);

  const statuses = ['All', 'Pending', 'Intro Sent', 'In Conversation', 'Archived'];

  const filteredMatches = MATCHES
    .filter(m => filter === 'All' || m.status === filter)
    .filter(m => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        m.name.toLowerCase().includes(q) ||
        m.handle.toLowerCase().includes(q) ||
        m.tags.some((t: string) => t.toLowerCase().includes(q)) ||
        (m.notes || '').toLowerCase().includes(q)
      );
    });

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <h1 className="text-2xl font-bold text-white" style={{ textWrap: 'balance' }}>Your Matches</h1>
        
        <div className="flex bg-bg-surface border border-border rounded-xl p-1 overflow-x-auto w-full md:w-auto">
          {statuses.map(s => (
            <button 
              key={s} 
              onClick={() => setFilter(s)}
              className={`relative px-4 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${filter === s ? 'text-white' : 'text-text-muted hover:text-text-primary'}`}
            >
              {filter === s && (
                <motion.div layoutId={prefersReduced ? undefined : "filter-pill"} className="absolute inset-0 bg-bg-elevated rounded-lg" />
              )}
              <span className="relative z-10">{s}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="relative mb-8 max-w-md">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
        <input 
          type="text" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Search matches"
          name="search"
          autoComplete="off"
          placeholder="Search matches\u2026" 
          className="w-full bg-bg-surface border border-border rounded-xl pl-10 pr-4 py-2 text-sm text-text-primary placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-primary"
        />
      </div>

      <motion.div className="flex flex-col gap-4" initial="hidden" animate="visible">
        {filteredMatches.map((match, i) => (
          <motion.div key={match.id} custom={i} variants={rowVariants}>
            <MatchRow 
              match={match} 
              isExpanded={expandedMatchId === match.id}
              onToggle={() => setExpandedMatchId(expandedMatchId === match.id ? null : match.id)}
            />
          </motion.div>
        ))}
        {filteredMatches.length === 0 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="text-text-muted text-center py-12"
          >
            {searchQuery ? 'No matches match your search.' : 'No matches yet. Keep swiping!'}
          </motion.p>
        )}
      </motion.div>
    </div>
  );
}

function MatchRow({ match, isExpanded, onToggle }: { match: MatchRowData, isExpanded: boolean, onToggle: () => void }) {
  const prefersReduced = useReducedMotion();
  const statusColors: Record<string, string> = {
    'Pending': 'text-accent-warn bg-accent-warn/10 border-accent-warn/20',
    'Intro Sent': 'text-accent-mint bg-accent-mint/10 border-accent-mint/20',
    'In Conversation': 'text-accent-primary bg-accent-primary/10 border-accent-primary/20',
    'Archived': 'text-text-muted bg-bg-elevated border-border',
  };

  return (
    <div className={`bg-bg-surface border ${isExpanded ? 'border-accent-primary/50' : 'border-border'} rounded-2xl overflow-hidden transition-colors`}>
      <button 
        onClick={onToggle}
        type="button"
        className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 w-full text-left hover:bg-bg-elevated/50 transition-colors"
      >
        <img src={match.avatar} alt={match.name} width={48} height={48} loading="lazy" className="w-12 h-12 rounded-full border border-border bg-bg-elevated shrink-0" />
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-base font-bold text-white truncate" style={{ textWrap: 'balance' }}>{match.name}</h3>
            <span className="text-xs text-text-muted">({match.handle})</span>
          </div>
          <p className="text-xs text-text-secondary mb-2">{match.matchedAt}</p>
          
          <div className="flex flex-wrap items-center gap-2">
            <motion.span
              initial={prefersReduced ? { scale: 1 } : { scale: 0 }}
              animate={{ scale: 1 }}
              transition={prefersReduced ? { duration: 0.3 } : { type: "spring", stiffness: 200, damping: 15 }}
              className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${statusColors[match.status]}`}
            >
              {match.status}
            </motion.span>
            {match.tags.map((t: string) => (
              <span key={t} className="text-xs font-mono text-tag-text bg-tag-bg px-2 py-0.5 rounded-full">
                {t}
              </span>
            ))}
          </div>
        </div>

        <div className="shrink-0 flex flex-col items-end gap-3 w-full sm:w-auto mt-4 sm:mt-0">
          <span className="text-xs text-text-muted">Last contact: {match.lastContact}</span>
          <div className="flex gap-2 w-full sm:w-auto">
            <button onClick={() => alert('Messaging coming soon!')} className="flex-1 sm:flex-none border border-border hover:border-accent-primary hover:text-accent-primary text-text-primary px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5">
              <Mail className="w-3.5 h-3.5" /> Message
            </button>
            <motion.button
              {...(prefersReduced ? {} : { whileHover: { scale: 1.15 } })}
              aria-label="View profile"
              onClick={() => alert('Profile view coming soon!')}
              className="p-2.5 text-text-muted hover:text-text-primary border border-transparent hover:border-border rounded-xl transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
              title="Revisit Profile"
            >
              <Eye className="w-4 h-4" aria-hidden="true" />
            </motion.button>
            <motion.button
              {...(prefersReduced ? {} : { whileHover: { scale: 1.15 } })}
              aria-label="Archive"
              onClick={() => alert('Archiving coming soon!')}
              className="p-2.5 text-text-muted hover:text-accent-danger border border-transparent hover:border-border rounded-xl transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
              title="Archive"
            >
              <Archive className="w-4 h-4" aria-hidden="true" />
            </motion.button>
          </div>
        </div>
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={prefersReduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
            transition={prefersReduced ? { duration: 0.15 } : { type: "spring", stiffness: 200, damping: 25 }}
            className="border-t border-border bg-bg-elevated/30 p-4 sm:p-6 flex flex-col gap-4 overflow-hidden"
          >
            <div className="w-full">
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Private Notes</label>
              <textarea 
                className="w-full bg-bg-base border border-border rounded-xl p-3 text-sm text-text-primary focus-visible:ring-1 focus-visible:ring-accent-primary outline-none resize-none"
                rows={3}
                name="notes"
                placeholder="Add a note\u2026"
                defaultValue={match.notes}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
