import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface ConfettiPiece {
  id: number;
  x: number;
  color: string;
  delay: number;
  duration: number;
  shape: 'circle' | 'square' | 'star';
  size: number;
}

const CONFETTI_COLORS = [
  '#FF6B8A', '#C084FC', '#60A5FA', '#34D399',
  '#FBBF24', '#FB923C', '#F472B6', '#38BDF8',
  '#A78BFA', '#FDE68A', '#FF8FA3', '#818CF8',
];

export function Confetti() {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    const isMobile = window.innerWidth < 640;
    const count = isMobile ? 40 : 80;
    const newPieces: ConfettiPiece[] = Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      delay: Math.random() * 2,
      duration: 3 + Math.random() * 4,
      shape: ['circle', 'square', 'star'][Math.floor(Math.random() * 3)] as ConfettiPiece['shape'],
      size: isMobile ? 4 + Math.random() * 6 : 6 + Math.random() * 10,
    }));
    setPieces(newPieces);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {pieces.map((piece) => (
        <motion.div
          key={piece.id}
          className="absolute"
          style={{
            left: `${piece.x}%`,
            top: '-20px',
            width: piece.size,
            height: piece.shape === 'circle' ? piece.size : piece.size,
            backgroundColor: piece.shape !== 'star' ? piece.color : 'transparent',
            borderRadius: piece.shape === 'circle' ? '50%' : piece.shape === 'square' ? '2px' : '0',
          }}
          initial={{ y: -20, rotate: 0, opacity: 1 }}
          animate={{
            y: '100vh',
            rotate: Math.random() * 720 - 360,
            opacity: [1, 1, 0.3],
          }}
          transition={{
            duration: piece.duration,
            delay: piece.delay,
            ease: 'linear',
          }}
        >
          {piece.shape === 'star' && (
            <svg width={piece.size} height={piece.size} viewBox="0 0 24 24" fill={piece.color}>
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
          )}
        </motion.div>
      ))}
    </div>
  );
}
