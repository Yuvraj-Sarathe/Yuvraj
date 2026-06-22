import { useState, useEffect, useRef } from "react";
import { Check, X, Plus, Github, FolderGit2, RefreshCw, Loader2, AlertCircle } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { useMagnetic } from "../hooks/useMagnetic";
import type { User, Repo } from "../types";

const repoVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, type: "spring" as const, stiffness: 100, damping: 20 }
  })
};

export function Profile({ role, user }: { role: 'contributor' | 'admin', user?: User | null }) {
  const prefersReduced = useReducedMotion();
  const [tags, setTags] = useState(['React', 'TypeScript', 'Next.js', 'Testing', 'API Design']);
  const [suggestedTags, setSuggestedTags] = useState(['GraphQL', 'Docker', 'Rust', 'CI/CD']);
  const [repos, setRepos] = useState<Repo[]>([]);
  const [loadingRepos, setLoadingRepos] = useState(false);
  const [errorRepos, setErrorRepos] = useState<string | null>(null);
  const [listedRepos, setListedRepos] = useState<Set<string>>(new Set());
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  
  const fetchRepos = () => {
    if (role === 'admin' && user) {
      setLoadingRepos(true);
      setErrorRepos(null);
      const token = localStorage.getItem('token');
      if (token) {
        fetch('/api/github/repos', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        .then(res => {
          if (!res.ok) throw new Error(`Failed to fetch repos (${res.status})`);
          return res.json();
        })
        .then(data => {
          if (data.repos) {
            setRepos(data.repos.filter((r: Repo) => !r.fork));
          } else {
            setRepos([]);
          }
        })
        .catch(err => {
          setErrorRepos(err.message || 'Unable to load repositories.');
          setRepos([]);
        })
        .finally(() => setLoadingRepos(false));
      } else {
        setLoadingRepos(false);
      }
    }
  };

  const removeTag = (t: string) => {
    setTags(tags.filter(tag => tag !== t));
    setSuggestedTags([...suggestedTags, t]);
  };
  
  const addTag = (t: string) => {
    setSuggestedTags(suggestedTags.filter(tag => tag !== t));
    setTags([...tags, t]);
  };

  const handleListProject = (repoId: string) => {
    setListedRepos(prev => {
      const next = new Set(prev);
      next.add(repoId);
      return next;
    });
  };

  useEffect(() => {
    fetchRepos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, user]);

  const saveBtnRef = useRef<HTMLButtonElement>(null);
  const { x, y, handlers } = useMagnetic(saveBtnRef);

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col md:flex-row gap-12 text-text-primary">
      <h1 className="sr-only">Profile</h1>
      {/* Left Sidebar - Profile Card */}
      <div className="w-full md:w-80 shrink-0">
        <div className="bg-bg-surface border border-border rounded-3xl p-6 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full border-2 border-border overflow-hidden mb-4">
            <img src={user?.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Priya"} alt="" width={96} height={96} loading="lazy" className="w-full h-full bg-bg-elevated" />
          </div>
          <h2 className="text-xl font-bold mb-1" style={{ textWrap: 'balance' }}>{user?.name || 'Priya Nair'}</h2>
          <p className="text-text-secondary text-sm mb-4">{user?.handle || '@priya-codes'}</p>
          
          <textarea 
            className="w-full bg-bg-elevated border border-border rounded-xl p-3 text-sm text-text-primary mb-4 focus-visible:ring-1 focus-visible:ring-accent-primary outline-none resize-none" 
            rows={4}
            name="bio"
            aria-label="Bio"
            defaultValue={user?.bio || "Frontend engineer by day, open source contributor by night. Obsessed with accessibility, component APIs, and clean diffs."}
          />
          
          <button className="w-full py-2 bg-transparent border border-border hover:border-accent-primary text-sm font-medium rounded-xl transition-colors">
            Edit Profile
          </button>
          
          <div className="w-full mt-6 pt-6 border-t border-border flex justify-between text-sm">
            <div className="flex flex-col items-center">
              <span className="font-bold" style={{ fontVariantNumeric: 'tabular-nums' }}>42</span>
              <span className="text-text-muted text-xs">Repos</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="font-bold" style={{ fontVariantNumeric: 'tabular-nums' }}>128</span>
              <span className="text-text-muted text-xs">Stars</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="font-bold">TS</span>
              <span className="text-text-muted text-xs">Top Lang</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - Preferences */}
      <div className="flex-1 max-w-3xl flex flex-col gap-8">
        
        {role === 'admin' ? (
          <section className="bg-bg-surface border border-border rounded-3xl p-6 md:p-8">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2" style={{ textWrap: 'balance' }}>
              <Github className="w-5 h-5" /> Import Repositories
            </h3>
            <p className="text-text-secondary text-sm mb-6">Select public repositories from your GitHub account to list on Gitinder.</p>
            
            <div className="space-y-4">
              {loadingRepos ? (
                <div className="animate-pulse space-y-4">
                   <div className="h-16 bg-bg-elevated rounded-xl w-full"></div>
                   <div className="h-16 bg-bg-elevated rounded-xl w-full"></div>
                </div>
              ) : errorRepos ? (
                <div className="p-8 text-center border border-accent-danger/30 bg-accent-danger/5 rounded-xl text-sm">
                  <p className="text-accent-danger font-medium mb-2">Failed to load repositories</p>
                  <p className="text-text-secondary mb-4">{errorRepos}</p>
                  <button onClick={fetchRepos} className="inline-flex items-center gap-2 px-4 py-2 bg-bg-surface border border-border hover:border-accent-primary rounded-lg text-xs font-semibold text-text-primary transition-colors">
                    <RefreshCw className="w-3.5 h-3.5" /> Retry
                  </button>
                </div>
              ) : repos.length > 0 ? (
                repos.map((repo, i) => (
                  <motion.div key={repo.id} custom={i} variants={repoVariants} initial="hidden" animate="visible">
                    <div className="flex items-center justify-between p-4 bg-bg-base border border-border rounded-xl hover:border-border-subtle transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-bg-elevated rounded-lg flex items-center justify-center">
                          <FolderGit2 className="w-5 h-5 text-text-muted" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white">{repo.name}</h4>
                          <p className="text-xs text-text-secondary w-full max-w-[200px] sm:max-w-xs truncate">{repo.description || 'No description provided'}</p>
                        </div>
                      </div>
                      {listedRepos.has(repo.id) ? (
                        <motion.span
                          initial={prefersReduced ? { scale: 1 } : { scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={prefersReduced ? { duration: 0.15 } : { type: "spring", stiffness: 200, damping: 15 }}
                          className="flex items-center gap-2 px-4 py-2 bg-accent-mint/10 border border-accent-mint/30 text-accent-mint rounded-lg text-xs font-semibold"
                        >
                          <Check className="w-3.5 h-3.5" /> Listed
                        </motion.span>
                      ) : (
                        <button 
                          onClick={() => handleListProject(repo.id)}
                          className="flex items-center gap-2 px-4 py-2 bg-tag-bg border border-tag-border text-tag-text rounded-lg text-xs font-semibold hover:border-accent-primary transition-colors hover:text-white cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" /> List Project
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="p-8 text-center border border-dashed border-border rounded-xl bg-bg-base text-text-muted text-sm">
                  No public repositories found.
                </div>
              )}
            </div>
          </section>
        ) : (
          <>
            <section className="bg-bg-surface border border-border rounded-3xl p-6 md:p-8">
              <h3 className="text-lg font-bold mb-6" style={{ textWrap: 'balance' }}>Your Skills & Interests</h3>
              <div className="mb-6">
                <p className="text-sm font-medium text-text-muted mb-3">Current Tags</p>
                <div className="flex flex-wrap gap-2">
                  <AnimatePresence mode={prefersReduced ? "sync" : "popLayout"}>
                    {tags.map(t => (
                      <motion.div
                        layout={prefersReduced ? false : true}
                        key={t}
                        initial={prefersReduced ? { opacity: 1 } : { scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={prefersReduced ? { opacity: 1 } : { scale: 0, opacity: 0 }}
                        transition={prefersReduced ? { duration: 0.15 } : { type: "spring", stiffness: 200, damping: 20 }}
                      >
                        <button
                          onClick={() => removeTag(t)}
                          className="group flex items-center gap-1.5 bg-tag-bg border border-tag-border text-tag-text font-mono text-xs px-3 py-1.5 rounded-full hover:border-accent-primary hover:text-accent-hover transition-colors"
                        >
                          <X className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity -ml-1" />
                          {t}
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-text-muted mb-3">Suggested Tags</p>
                <div className="flex flex-wrap gap-2">
                  <AnimatePresence mode={prefersReduced ? "sync" : "popLayout"}>
                    {suggestedTags.map(t => (
                      <motion.div
                        layout={prefersReduced ? false : true}
                        key={t}
                        initial={prefersReduced ? { opacity: 1 } : { scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={prefersReduced ? { opacity: 1 } : { scale: 0, opacity: 0 }}
                        transition={prefersReduced ? { duration: 0.15 } : { type: "spring", stiffness: 200, damping: 20 }}
                      >
                        <button
                          onClick={() => addTag(t)}
                          className="flex items-center gap-1.5 bg-bg-base border border-border text-text-secondary font-mono text-xs px-3 py-1.5 rounded-full hover:border-accent-primary hover:text-text-primary transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                          {t}
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            </section>

            <section className="bg-bg-surface border border-border rounded-3xl p-6 md:p-8">
              <h3 className="text-lg font-bold mb-6" style={{ textWrap: 'balance' }}>Availability</h3>
              <div className="space-y-4 mb-8">
                <ToggleRow label="Open to contributions" defaultChecked={true} />
                <ToggleRow label="Available for mentorship" defaultChecked={false} />
                <ToggleRow label="Full-time open source" defaultChecked={false} />
              </div>
              <div>
                <HoursSlider />
              </div>
            </section>

            <section className="bg-bg-surface border border-border rounded-3xl p-6 md:p-8">
              <h3 className="text-lg font-bold mb-6" style={{ textWrap: 'balance' }}>Project Preferences</h3>
              <div className="flex flex-wrap gap-3">
                <PrefsChip label="Beginner Friendly" checked={true} />
                <PrefsChip label="Active Maintainer" checked={true} />
                <PrefsChip label="Has Good Docs" checked={false} />
                <PrefsChip label="Paid Bounties" checked={false} />
                <PrefsChip label="Has Discord" checked={false} />
              </div>
            </section>
          </>
        )}

        <motion.button
          ref={saveBtnRef}
          style={prefersReduced ? {} : { x, y }}
          {...(prefersReduced ? {} : handlers)}
          disabled={saveState === 'saving'}
          onClick={() => {
            if (saveState === 'saving') return;
            setSaveState('saving');
            const prefs = { tags, listedRepos: Array.from(listedRepos) };
            setTimeout(() => {
              try {
                localStorage.setItem('preferences', JSON.stringify(prefs));
                setSaveState('success');
                setTimeout(() => setSaveState('idle'), 2000);
              } catch {
                setSaveState('error');
                setTimeout(() => setSaveState('idle'), 3000);
              }
            }, 1000);
          }}
          className="w-full py-4 rounded-xl bg-accent-primary hover:bg-accent-hover text-white font-bold text-lg transition-colors mt-4 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {saveState === 'saving' ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              Saving...
            </span>
          ) : saveState === 'success' ? (
            <span className="flex items-center justify-center gap-2">
              <Check className="w-5 h-5" aria-hidden="true" />
              Saved!
            </span>
          ) : saveState === 'error' ? (
            <span className="flex items-center justify-center gap-2">
              <AlertCircle className="w-5 h-5" aria-hidden="true" />
              Failed. Try again.
            </span>
          ) : (
            'Save Preferences'
          )}
        </motion.button>

      </div>
    </div>
  );
}

function ToggleRow({ label, defaultChecked }: { label: string, defaultChecked: boolean }) {
  const prefersReduced = useReducedMotion();
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium">{label}</span>
      <button 
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => setChecked(!checked)}
        className={`w-11 h-6 rounded-full relative transition-colors ${checked ? 'bg-accent-primary' : 'bg-bg-elevated border border-border'}`}
      >
        <motion.div
          layout={prefersReduced ? false : true}
          className={`absolute top-1 w-4 h-4 rounded-full bg-white ${checked ? 'left-6' : 'left-1'}`}
          transition={prefersReduced ? { duration: 0.15 } : { type: "spring", stiffness: 300, damping: 25 }}
        />
      </button>
    </div>
  );
}

function PrefsChip({ label, checked: defaultChecked }: { label: string, checked: boolean }) {
  const prefersReduced = useReducedMotion();
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <motion.button
      {...(prefersReduced ? {} : { whileTap: { scale: 0.95 } })}
      onClick={() => setChecked(!checked)}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
        checked ? 'bg-accent-primary/10 border-accent-primary text-accent-primary' : 'bg-bg-base border-border text-text-secondary hover:border-border-subtle'
      }`}
    >
      {checked && <Check className="w-4 h-4" />}
      {label}
    </motion.button>
  );
}

function HoursSlider() {
  const [hours, setHours] = useState(12);
  return (
    <div>
      <div className="flex justify-between text-sm font-medium mb-3">
        <span>Hours per week</span>
        <span className="text-accent-primary">{hours} hrs</span>
      </div>
      <input
        type="range"
        name="hours"
        aria-label="Hours per week"
        min="2"
        max="40"
        value={hours}
        onChange={(e) => setHours(Number(e.target.value))}
        className="w-full accent-accent-primary"
      />
    </div>
  );
}
