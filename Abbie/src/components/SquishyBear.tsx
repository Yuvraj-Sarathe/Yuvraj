import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useState } from 'react';

interface SquishyBearProps {
  size?: number;
}

export function SquishyBear({ size = 120 }: SquishyBearProps) {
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
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <motion.ellipse cx="100" cy="130" rx="60" ry="55" fill="#FFB6C1" />
      <motion.ellipse cx="100" cy="75" rx="45" ry="42" fill="#FFC0CB" />
      <circle cx="62" cy="40" r="18" fill="#FFB6C1" />
      <circle cx="62" cy="40" r="11" fill="#FFD4DE" />
      <circle cx="138" cy="40" r="18" fill="#FFB6C1" />
      <circle cx="138" cy="40" r="11" fill="#FFD4DE" />
      <motion.circle cx="85" cy="70" r="6" fill="#4A3728" animate={{ scaleY: isPressed ? 0.5 : 1 }} />
      <motion.circle cx="115" cy="70" r="6" fill="#4A3728" animate={{ scaleY: isPressed ? 0.5 : 1 }} />
      <circle cx="87" cy="68" r="2" fill="white" />
      <circle cx="117" cy="68" r="2" fill="white" />
      <ellipse cx="100" cy="80" rx="5" ry="4" fill="#E8879A" />
      <motion.path d="M92 85 Q100 93 108 85" stroke="#E8879A" strokeWidth="2" strokeLinecap="round" fill="none" animate={{ d: isPressed ? 'M92 85 Q100 88 108 85' : 'M92 85 Q100 93 108 85' }} />
      <ellipse cx="72" cy="82" rx="10" ry="6" fill="#FF9CA8" opacity="0.5" />
      <ellipse cx="128" cy="82" rx="10" ry="6" fill="#FF9CA8" opacity="0.5" />
      <ellipse cx="48" cy="125" rx="18" ry="14" fill="#FFB6C1" />
      <ellipse cx="152" cy="125" rx="18" ry="14" fill="#FFB6C1" />
      <ellipse cx="75" cy="180" rx="20" ry="10" fill="#FFB6C1" />
      <ellipse cx="125" cy="180" rx="20" ry="10" fill="#FFB6C1" />
      <ellipse cx="100" cy="135" rx="30" ry="25" fill="#FFD4DE" />
      <path d="M100 142 C100 142 88 132 88 125 C88 121 91 119 94 119 C97 119 100 122 100 122 C100 122 103 119 106 119 C109 119 112 121 112 125 C112 132 100 142 100 142Z" fill="#FF6B8A" />
    </motion.svg>
  );
}
