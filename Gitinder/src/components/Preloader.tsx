import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

interface PreloaderProps {
  onComplete: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const [visible, setVisible] = useState(true);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const duration = prefersReduced ? 500 : 1800;
    const timer = setTimeout(() => {
      setVisible(false);
    }, duration);
    return () => clearTimeout(timer);
  }, [prefersReduced]);

  // Fork graph logo SVG (same as Navbar's)
  const logo = (
    <svg
      width="48"
      height="48"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="text-accent-primary"
    >
      <circle cx="6" cy="18" r="3" stroke="currentColor" strokeWidth="2" />
      <circle cx="6" cy="6" r="3" stroke="currentColor" strokeWidth="2" />
      <circle cx="18" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
      <path
        d="M6 9V15M6 9A6 6 0 0 0 12 15h3"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14 9l4 3-4 3"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  return (
    <AnimatePresence mode="wait" onExitComplete={onComplete}>
      {visible && (
        <motion.div
          key="preloader"
          aria-hidden="true"
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-bg-base"
          exit={{ opacity: 0, scale: prefersReduced ? 1 : 1.05 }}
          transition={{ duration: prefersReduced ? 0.1 : 0.5, ease: "easeInOut" }}
        >
          {prefersReduced ? (
            <div className="opacity-80">{logo}</div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 200,
                damping: 20,
                delay: 0.5,
              }}
            >
              {logo}
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
