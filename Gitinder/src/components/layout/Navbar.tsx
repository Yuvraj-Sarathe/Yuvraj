import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Bell, ChevronDown, Code2, Settings2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { useMagnetic } from "../../hooks/useMagnetic";
import type { User } from "../../types";

export function Navbar({ 
  role, 
  setRole, 
  isLoggedIn,
  user,
  onLoginClick
}: { 
  role: 'contributor' | 'admin', 
  setRole: (r: 'contributor' | 'admin') => void,
  isLoggedIn: boolean,
  user?: User | null,
  onLoginClick?: () => void
}) {
  const prefersReduced = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastScrollYRef = useRef(0);
  const location = useLocation();
  const logoRef = useRef<HTMLAnchorElement>(null);
  const { x: magneticX, y: magneticY, handlers: magneticHandlers } = useMagnetic(logoRef);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setScrolled(currentScrollY > 20);
      
      if (currentScrollY > 50) {
        if (currentScrollY > lastScrollYRef.current) {
          setHidden(true);
        } else {
          setHidden(false);
        }
      } else {
        setHidden(false);
      }
      lastScrollYRef.current = currentScrollY;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isLanding = location.pathname === "/";

  return (
    <motion.nav
      className={cn(
        "sticky top-0 z-50 h-16 w-full px-6 flex items-center justify-between transition-colors duration-300",
        scrolled ? "bg-bg-base/85 backdrop-blur-md border-b border-border/50" : "bg-transparent border-b border-transparent"
      )}
      animate={prefersReduced ? { y: 0 } : { y: hidden ? -100 : 0 }}
      transition={prefersReduced ? { duration: 0.3 } : { type: "spring", stiffness: 200, damping: 25 }}
    >
      {/* Left: Logo */}
      <Link 
        ref={logoRef}
        to={isLanding ? "/" : "/swipe"} 
        className="flex items-center gap-3 relative z-10 w-[200px] group"
        {...(prefersReduced ? {} : magneticHandlers)}
      >
        <motion.div className="flex items-center gap-3" style={prefersReduced ? {} : { x: magneticX, y: magneticY }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="text-accent-primary group-hover:text-accent-hover transition-colors">
            <circle cx="6" cy="18" r="3" stroke="currentColor" strokeWidth="2"/>
            <circle cx="6" cy="6" r="3" stroke="currentColor" strokeWidth="2"/>
            <circle cx="18" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
            <path d="M6 9V15M6 9A6 6 0 0 0 12 15h3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M14 12l4-4-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-0 group-hover:opacity-100 transition-opacity" style={{ transformOrigin: 'center center' }} />
            <path d="M14 9l4 3-4 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="font-[700] font-sans text-[18px] tracking-tight text-white">Gitinder</span>
        </motion.div>
      </Link>

      {/* Center: Nav / Role Toggle */}
      <div className="flex-1 flex justify-center items-center">
        {!isLoggedIn ? (
          <div className="hidden lg:flex items-center gap-8 text-sm font-medium">
            <button disabled title="Coming soon" className="text-text-secondary opacity-50 cursor-default transition-colors">How it Works</button>
            <button disabled title="Coming soon" className="text-text-secondary opacity-50 cursor-default transition-colors">Explore</button>
            <button disabled title="Coming soon" className="text-text-secondary opacity-50 cursor-default transition-colors">Pricing</button>
            <button disabled title="Coming soon" className="text-text-secondary opacity-50 cursor-default transition-colors">Changelog</button>
          </div>
        ) : (
          <div className="relative flex items-center bg-bg-surface border border-border rounded-full p-1 w-[200px] md:w-[260px]">
            <button
              onClick={() => setRole('contributor')}
              className={cn("flex-1 flex items-center justify-center gap-1.5 text-xs font-medium py-1.5 rounded-full z-10 transition-colors", role === 'contributor' ? 'text-white' : 'text-text-muted hover:text-text-secondary')}
            >
              <Code2 className="w-3.5 h-3.5 hidden md:block" /> Contrib
            </button>
            <button
              onClick={() => setRole('admin')}
              className={cn("flex-1 flex items-center justify-center gap-1.5 text-xs font-medium py-1.5 rounded-full z-10 transition-colors", role === 'admin' ? 'text-white' : 'text-text-muted hover:text-text-secondary')}
            >
              <Settings2 className="w-3.5 h-3.5 hidden md:block" /> Admin
            </button>
            <motion.div
              layoutId={prefersReduced ? undefined : "role-pill"}
              className={cn("absolute inset-1 w-[calc(50%-4px)] rounded-full z-0", role === 'contributor' ? 'bg-accent-primary' : 'bg-accent-warn')}
              animate={{ x: role === 'contributor' ? 0 : '100%' }}
              transition={prefersReduced ? { duration: 0.3 } : { type: "spring", stiffness: 400, damping: 30 }}
            />
          </div>
        )}
      </div>

      {/* Right: Auth / Profile */}
      <div className="flex items-center justify-end gap-2 md:gap-4 w-[200px]">
        {!isLoggedIn ? (
           <>
            <button onClick={onLoginClick} className="text-xs md:text-sm font-medium text-text-primary border border-border hover:border-accent-primary px-3 md:px-4 py-2 rounded-xl transition-colors whitespace-nowrap">
              Log In
            </button>
            <button onClick={onLoginClick} className="hidden sm:inline-flex text-xs md:text-sm font-medium bg-accent-primary hover:bg-accent-hover text-white px-3 md:px-4 py-2 rounded-xl transition-colors whitespace-nowrap">
              Get Started
            </button>
           </>
        ) : (
          <>
            <button aria-label="Notifications" onClick={() => alert('Notifications coming soon!')} className="text-text-secondary hover:text-text-primary transition-colors">
              <Bell className="w-5 h-5" aria-hidden="true" />
            </button>
            
            <div className="flex items-center gap-2 group" role="button" tabIndex={0} onClick={() => alert('Profile settings coming soon!')} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') alert('Profile settings coming soon!'); }}>
              <img 
                src={user?.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Priya"} 
                alt="" 
                width={32} height={32}
                loading="lazy"
                className="w-8 h-8 rounded-full border border-border group-hover:border-accent-primary transition-colors bg-bg-surface"
              />
              <ChevronDown className="w-4 h-4 text-text-muted group-hover:text-text-primary transition-colors" />
            </div>
          </>
        )}
      </div>
    </motion.nav>
  );
}
