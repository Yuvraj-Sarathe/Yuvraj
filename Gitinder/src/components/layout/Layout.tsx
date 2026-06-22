import { ReactNode, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Link, useLocation } from "react-router-dom";
import { Compass, Heart, User, BarChart2 } from "lucide-react";
import { cn } from "@/lib/utils";
import Lenis from "lenis";
import { NoiseOverlay } from "../NoiseOverlay";

interface LayoutProps {
  children: ReactNode;
  role: 'contributor' | 'admin';
  isLoggedIn: boolean;
}

export function Layout({ children, role, isLoggedIn }: LayoutProps) {
  const prefersReduced = useReducedMotion();
  const location = useLocation();
  const isLanding = location.pathname === '/';

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  }, [location.pathname, prefersReduced]);

  useEffect(() => {
    const isScrollable = location.pathname === '/' || location.pathname === '/analytics';
    if (!isScrollable) return;
    const instance = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    function raf(time: number) {
      instance.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    return () => instance.destroy();
  }, [location.pathname]);

  // We wrap page transitions with AnimatePresence across the main content
  return (
    <>
    <div className="min-h-screen flex flex-col bg-bg-base overflow-hidden">
      <main className="flex-1 flex w-full relative">
        {/* Only show sidebar if logged in and not on landing page */}
        {isLoggedIn && !isLanding && (
          <aside className="w-16 lg:w-64 border-r border-border bg-bg-surface flex flex-col pt-6 z-10 transition-[width]">
             <nav className="flex-1 flex flex-col gap-2 px-3">
               {[
                 { label: 'Discovery', path: '/swipe', icon: Compass },
                 { label: 'Matches', path: '/matches', icon: Heart },
                 { label: 'Profile', path: '/profile', icon: User },
                 { label: 'Analytics', path: '/analytics', icon: BarChart2 },
               ].map((item) => {
                 const isActive = location.pathname === item.path;
                 return (
                    <Link
                      key={item.path}
                      to={item.path}
                      aria-label={item.label}
                      className={cn(
                        "flex items-center gap-3 px-3 py-3 rounded-xl transition-colors duration-150",
                       isActive 
                         ? (role === 'contributor' ? 'bg-accent-primary/10 text-accent-primary' : 'bg-accent-warn/10 text-accent-warn')
                         : "text-text-muted hover:text-text-primary hover:bg-bg-elevated"
                     )}
                   >
                     <item.icon className="w-5 h-5 shrink-0" />
                      <span className="sr-only lg:not-sr-only font-medium text-sm">{item.label}</span>
                   </Link>
                 );
               })}
             </nav>
          </aside>
        )}
        
        <div className="flex-1 relative overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${location.pathname}-${role}`}
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: prefersReduced ? 0.1 : 0.2, ease: "easeOut" }}
              className="min-h-full w-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <footer className="bg-bg-surface border-t border-border text-text-secondary text-sm px-6 py-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white">Gitinder</span>
            <span className="text-text-muted">v1.0.0</span>
          </div>
          <nav className="flex items-center gap-6 text-sm">
            <button disabled title="Coming soon" className="hover:text-text-primary transition-colors cursor-default opacity-60">Docs</button>
            <button disabled title="Coming soon" className="hover:text-text-primary transition-colors cursor-default opacity-60">Privacy</button>
            <button disabled title="Coming soon" className="hover:text-text-primary transition-colors cursor-default opacity-60">Status</button>
          </nav>
          <p className="text-text-muted text-xs">&copy; {new Date().getFullYear()} Gitinder. All rights reserved.</p>
        </div>
      </footer>
    </div>
      <NoiseOverlay />
    </>
  );
}
