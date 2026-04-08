import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useState } from 'react';

interface SquishyBunnyProps {
  size?: number;
}

export function SquishyBunny({ size = 120 }: SquishyBunnyProps) {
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
      <motion.ellipse cx="100" cy="140" rx="50" ry="45" fill="#E8D5F5" />
      <motion.ellipse cx="72" cy="30" rx="15" ry="40" fill="#E0C4F0" animate={{ rotate: isPressed ? -10 : 0 }} />
      <ellipse cx="72" cy="30" rx="8" ry="30" fill="#F0E4FA" />
      <motion.ellipse cx="128" cy="30" rx="15" ry="40" fill="#E0C4F0" animate={{ rotate: isPressed ? 10 : 0 }} />
      <ellipse cx="128" cy="30" rx="8" ry="30" fill="#F0E4FA" />
      <motion.ellipse cx="100" cy="80" rx="42" ry="38" fill="#EDD9F7" />
      <motion.circle cx="85" cy="75" r="5" fill="#5B4A7A" animate={{ scaleY: isPressed ? 0.5 : 1 }} />
      <motion.circle cx="115" cy="75" r="5" fill="#5B4A7A" animate={{ scaleY: isPressed ? 0.5 : 1 }} />
      <circle cx="87" cy="73" r="2" fill="white" />
      <circle cx="117" cy="73" r="2" fill="white" />
      <ellipse cx="100" cy="85" rx="4" ry="3" fill="#D4A0E0" />
      <motion.path d="M92 90 Q100 98 108 90" stroke="#D4A0E0" strokeWidth="2" strokeLinecap="round" fill="none" animate={{ d: isPressed ? 'M92 90 Q100 93 108 90' : 'M92 90 Q100 98 108 90' }} />
      <ellipse cx="70" cy="88" rx="10" ry="6" fill="#D9A8E8" opacity="0.5" />
      <ellipse cx="130" cy="88" rx="10" ry="6" fill="#D9A8E8" opacity="0.5" />
      <line x1="60" y1="82" x2="78" y2="86" stroke="#D4A0E0" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="60" y1="90" x2="78" y2="90" stroke="#D4A0E0" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="122" y1="86" x2="140" y2="82" stroke="#D4A0E0" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="122" y1="90" x2="140" y2="90" stroke="#D4A0E0" strokeWidth="1.5" strokeLinecap="round" />
      <ellipse cx="55" cy="135" rx="16" ry="12" fill="#E0C4F0" />
      <ellipse cx="145" cy="135" rx="16" ry="12" fill="#E0C4F0" />
      <ellipse cx="75" cy="180" rx="18" ry="10" fill="#E0C4F0" />
      <ellipse cx="125" cy="180" rx="18" ry="10" fill="#E0C4F0" />
      <ellipse cx="100" cy="145" rx="25" ry="22" fill="#F5EBFF" />
      <path d="M100 137 L103 144 L110 144 L104 148 L106 155 L100 151 L94 155 L96 148 L90 144 L97 144 Z" fill="#C084FC" />
      <circle cx="148" cy="165" r="10" fill="white" />
    </motion.svg>
  );
}
