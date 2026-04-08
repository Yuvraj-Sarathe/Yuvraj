import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useState } from 'react';

interface SquishyStarProps {
  size?: number;
}

export function SquishyStar({ size = 120 }: SquishyStarProps) {
  const [isPressed, setIsPressed] = useState(false);
  const scaleX = useMotionValue(1);
  const scaleY = useMotionValue(1);
  const springX = useSpring(scaleX, { stiffness: 300, damping: 10 });
  const springY = useSpring(scaleY, { stiffness: 300, damping: 10 });

  const handlePress = () => {
    setIsPressed(true);
    scaleX.set(1.3);
    scaleY.set(0.7);
  };

  const handleRelease = () => {
    setIsPressed(false);
    scaleX.set(1);
    scaleY.set(1);
  };

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-lg cursor-pointer select-none"
      style={{ scaleX: springX, scaleY: springY }}
      onPointerDown={handlePress}
      onPointerUp={handleRelease}
      onPointerLeave={handleRelease}
      whileHover={{ scale: 1.05, rotate: 5 }}
      whileTap={{ scale: 0.95 }}
    >
      <motion.path d="M100 20 L118 70 L170 70 L128 100 L145 155 L100 125 L55 155 L72 100 L30 70 L82 70 Z" fill="#93C5FD" />
      <motion.path d="M100 35 L114 75 L155 75 L122 98 L136 142 L100 118 L64 142 L78 98 L45 75 L86 75 Z" fill="#BFDBFE" opacity="0.6" />
      <motion.circle cx="88" cy="80" r="5" fill="#3B6EAA" animate={{ scaleY: isPressed ? 0.5 : 1 }} />
      <motion.circle cx="112" cy="80" r="5" fill="#3B6EAA" animate={{ scaleY: isPressed ? 0.5 : 1 }} />
      <circle cx="90" cy="78" r="2" fill="white" />
      <circle cx="114" cy="78" r="2" fill="white" />
      <motion.path d="M92 92 Q100 100 108 92" stroke="#3B6EAA" strokeWidth="2.5" strokeLinecap="round" fill="none" animate={{ d: isPressed ? 'M92 92 Q100 95 108 92' : 'M92 92 Q100 100 108 92' }} />
      <ellipse cx="76" cy="90" rx="8" ry="5" fill="#60A5FA" opacity="0.4" />
      <ellipse cx="124" cy="90" rx="8" ry="5" fill="#60A5FA" opacity="0.4" />
      <motion.circle cx="40" cy="40" r="3" fill="#FDE68A" animate={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 0.5] }} transition={{ repeat: Infinity, duration: 2 }} />
      <motion.circle cx="160" cy="50" r="2.5" fill="#FDE68A" animate={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 0.5] }} transition={{ repeat: Infinity, duration: 2, delay: 0.5 }} />
      <motion.circle cx="165" cy="140" r="2" fill="#FDE68A" animate={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 0.5] }} transition={{ repeat: Infinity, duration: 2, delay: 1 }} />
      <motion.circle cx="35" cy="130" r="2.5" fill="#FDE68A" animate={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 0.5] }} transition={{ repeat: Infinity, duration: 2, delay: 1.5 }} />
      <path d="M100 110 C95 110 92 114 92 118 C92 122 95 126 100 126 C97 125 95 122 95 118 C95 114 97 111 100 110Z" fill="#FDE68A" opacity="0.8" />
    </motion.svg>
  );
}
