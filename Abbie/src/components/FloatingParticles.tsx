import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  emoji: string;
  duration: number;
  delay: number;
}

const EMOJIS = ['✨', '💕', '🌸', '⭐', '💫', '🎀', '🦋', '🌷', '💖', '🎨'];

export function FloatingParticles() {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 8 : 20;
    const newParticles: Particle[] = Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: isMobile ? 10 + Math.random() * 12 : 12 + Math.random() * 16,
      emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
      duration: 4 + Math.random() * 6,
      delay: Math.random() * 5,
    }));
    setParticles(newParticles);

    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      const num = mobile ? 8 : 20;
      const resized: Particle[] = Array.from({ length: num }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: mobile ? 10 + Math.random() * 12 : 12 + Math.random() * 16,
        emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
        duration: 4 + Math.random() * 6,
        delay: Math.random() * 5,
      }));
      setParticles(resized);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            fontSize: particle.size,
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, 15, -10, 0],
            opacity: [0.15, 0.4, 0.15],
            rotate: [0, 20, -15, 0],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <span className="emoji-safe">{particle.emoji}</span>
        </motion.div>
      ))}
    </div>
  );
}
