import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SquishyBear } from './components/SquishyBear';
import { SquishyBunny } from './components/SquishyBunny';
import { SquishyStar } from './components/SquishyStar';
import { HeartfeltLetter } from './components/HeartfeltLetter';
import { DrawingPad } from './components/DrawingPad';
import { Confetti } from './components/Confetti';
import { FloatingParticles } from './components/FloatingParticles';

function App() {
  const [showConfetti, setShowConfetti] = useState(false);
  const [squishCount, setSquishCount] = useState(0);
  const [letterVisible, setLetterVisible] = useState(false);
  const letterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setShowConfetti(true);
    const timer = setTimeout(() => setShowConfetti(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  const handleSquish = () => {
    setSquishCount((prev) => prev + 1);
  };

  const handleOpenLetter = () => {
    setLetterVisible(true);
    setTimeout(() => {
      letterRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <div className="gradient-bg min-h-screen relative overflow-x-hidden">
      <FloatingParticles />
      <AnimatePresence>{showConfetti && <Confetti />}</AnimatePresence>

      {/* ===== HERO SECTION ===== */}
      <section className="min-h-[100dvh] flex flex-col items-center justify-center px-4 sm:px-6 relative z-10 py-8">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="text-center w-full max-w-xl mx-auto"
        >
          <motion.div
            className="flex justify-center gap-2 sm:gap-4 md:gap-8 mb-3 sm:mb-6"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              type: 'spring',
              stiffness: 200,
              damping: 12,
              delay: 0.3,
            }}
          >
            <div className="float">
              <SquishyBear size={56} />
            </div>
            <div className="float-delay-1">
              <SquishyBunny size={56} />
            </div>
            <div className="float-delay-2">
              <SquishyStar size={56} />
            </div>
          </motion.div>

          <motion.h1
            className="text-4xl sm:text-5xl md:text-7xl font-extrabold mb-3 md:mb-4 gradient-text leading-tight px-2"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              type: 'spring',
              stiffness: 200,
              damping: 15,
              delay: 0.8,
            }}
          >
            Happy Birthday!
          </motion.h1>

          <motion.p
            className="text-base sm:text-lg md:text-xl text-pink-600/80 mb-1 md:mb-2 font-medium"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
          >
            🎨✨ A little something from afar ✨🎨
          </motion.p>

          <motion.p
            className="text-sm sm:text-base md:text-lg text-purple-500/70 mb-6 md:mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
          >
            Miles can't dim what matters most 💕
          </motion.p>

          <motion.button
            onClick={handleOpenLetter}
            className="glass-card px-6 py-3 sm:px-8 sm:py-4 rounded-full text-base sm:text-lg font-bold text-pink-600 
                       hover:scale-110 active:scale-95 transition-transform duration-300 heartbeat
                       shadow-lg shadow-pink-200/50 touch-manipulation min-h-[48px]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
          >
            💌 Open Your Letter
          </motion.button>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-4 sm:bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <div className="text-pink-400/60 text-xs sm:text-sm flex flex-col items-center gap-1">
            <span>scroll down for more</span>
            <span className="text-lg sm:text-xl">↓</span>
          </div>
        </motion.div>
      </section>

      {/* ===== SQUISHY TOY PLAYGROUND ===== */}
      <section className="min-h-[100dvh] flex flex-col items-center justify-center px-4 sm:px-6 py-12 sm:py-20 relative z-10">
        <motion.h2
          className="text-2xl sm:text-3xl md:text-5xl font-bold mb-3 sm:mb-4 gradient-text text-center leading-tight"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          Squish Them All! <span className="emoji-safe">🧸</span>
        </motion.h2>
        <motion.p
          className="text-purple-500/70 mb-6 sm:mb-10 text-center text-sm sm:text-base"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          Tap the squishy friends — they love attention!
        </motion.p>

        <div className="flex flex-wrap justify-center gap-3 sm:gap-6 md:gap-12 mb-6 sm:mb-8 w-full max-w-2xl mx-auto">
          {[
            { Component: SquishyBear, label: 'Berry Bear', color: 'pink', emoji: '🐻' },
            { Component: SquishyBunny, label: 'Cloud Bunny', color: 'purple', emoji: '🐰' },
            { Component: SquishyStar, label: 'Twinkle Star', color: 'blue', emoji: '⭐' },
          ].map(({ Component, label, emoji }, i) => (
            <motion.div
              key={i}
              className="glass-card rounded-2xl sm:rounded-3xl p-4 sm:p-6 text-center squishy-hover flex-1 min-w-[120px] max-w-[180px] sm:max-w-none"
              whileHover={{ scale: 1.05, rotate: [-2, 2, -2, 0] }}
              whileTap={{ scale: 0.9 }}
              onClick={handleSquish}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2 }}
            >
              <div className="float-slow mx-auto" style={{ animationDelay: `${i * 0.7}s`, width: 'fit-content' }}>
                <Component size={90} />
              </div>
              <p className="mt-2 sm:mt-3 font-semibold text-gray-600 text-sm sm:text-base">
                {emoji} {label}
              </p>
            </motion.div>
          ))}
        </div>

        <motion.div
          className="glass-card rounded-full px-4 sm:px-6 py-2 sm:py-3 text-pink-500 font-bold text-sm sm:text-lg touch-manipulation"
          animate={{ scale: squishCount > 0 ? [1, 1.15, 1] : 1 }}
          transition={{ duration: 0.4 }}
        >
          {squishCount === 0
            ? '👆 Tap the squishies above!'
            : `Squished ${squishCount} time${squishCount > 1 ? 's' : ''}! 🎉`}
        </motion.div>
      </section>

      {/* ===== HEARTFELT LETTER ===== */}
      <section ref={letterRef} className="min-h-[100dvh] flex flex-col items-center justify-center px-4 sm:px-6 py-12 sm:py-20 relative z-10">
        <HeartfeltLetter isVisible={letterVisible} />
      </section>

      {/* ===== DRAWING PAD ===== */}
      <section className="min-h-[100dvh] flex flex-col items-center justify-center px-4 sm:px-6 py-12 sm:py-20 relative z-10">
        <motion.h2
          className="text-2xl sm:text-3xl md:text-5xl font-bold mb-3 sm:mb-4 gradient-text text-center leading-tight"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          Draw Something Cute! <span className="emoji-safe">🎨</span>
        </motion.h2>
        <motion.p
          className="text-purple-500/70 mb-6 sm:mb-10 text-center max-w-sm sm:max-w-md text-sm sm:text-base px-2"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          Since you love to draw, here's a little canvas just for you. 
          Make something beautiful! 🖌️
        </motion.p>
        <motion.div
          className="w-full max-w-md sm:max-w-lg"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <DrawingPad />
        </motion.div>
      </section>

      {/* ===== FINAL WISHES ===== */}
      <section className="min-h-[100dvh] flex flex-col items-center justify-center px-4 sm:px-6 py-12 sm:py-20 relative z-10">
        <motion.div
          className="text-center max-w-xl sm:max-w-2xl"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
        >
          <motion.div
            className="text-5xl sm:text-6xl md:text-8xl mb-4 sm:mb-8 heartbeat"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            <span className="emoji-safe">🎂</span>
          </motion.div>

          <motion.h2
            className="text-3xl sm:text-4xl md:text-6xl font-extrabold mb-4 sm:mb-6 gradient-text"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Make a Wish!
          </motion.h2>

          <motion.div
            className="glass-card rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-12 mb-6 sm:mb-8"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <p className="text-base sm:text-lg md:text-xl text-gray-700 leading-relaxed mb-4">
              Close your eyes, take a deep breath, and make your wish. 
              Blow out the candles below! 🌬️✨
            </p>
            <div className="flex justify-center gap-2 sm:gap-3 text-3xl sm:text-4xl md:text-5xl md:text-6xl my-4 sm:my-6 flex-wrap">
              {Array.from({ length: 5 }).map((_, i) => (
                <Candle key={i} />
              ))}
            </div>
          </motion.div>

          <motion.p
            className="text-base sm:text-lg md:text-xl text-pink-600/80 font-semibold px-2"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6 }}
          >
            I hope this year brings you closer to every dream you hold.
            <br className="hidden sm:block" />
            No matter the distance, you're always in my thoughts. 💕
          </motion.p>

          <motion.div
            className="mt-8 sm:mt-12 flex justify-center gap-2 sm:gap-4 text-2xl sm:text-3xl md:text-4xl"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 1 }}
          >
            {['🎈', '🎁', '🎀', '🌸', '🧸', '🎨', '💝'].map((emoji, i) => (
              <motion.span
                key={i}
                className="squishy-hover"
                animate={{ y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: 2, delay: i * 0.3 }}
                whileHover={{ scale: 1.3, rotate: 15 }}
              >
                <span className="emoji-safe">{emoji}</span>
              </motion.span>
            ))}
          </motion.div>

          <motion.p
            className="mt-6 sm:mt-8 text-gray-500 text-xs sm:text-sm"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 1.3 }}
          >
            Made with all my love, across every mile 💌
          </motion.p>
        </motion.div>
      </section>
    </div>
  );
}

function Candle() {
  const [blown, setBlown] = useState(false);

  return (
    <motion.button
      onClick={() => setBlown(true)}
      className="relative cursor-pointer touch-manipulation p-1 sm:p-2 min-h-[48px] min-w-[48px] flex items-center justify-center"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
    >
      <AnimatePresence>
        {!blown && (
          <motion.div
            className="absolute -top-3 sm:-top-4 left-1/2 -translate-x-1/2 text-lg sm:text-xl"
            initial={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20, scale: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="emoji-safe">🔥</span>
          </motion.div>
        )}
      </AnimatePresence>
      <span className={`transition-opacity duration-500 ${blown ? 'opacity-30' : 'opacity-100'}`}>
        <span className="emoji-safe">🕯️</span>
      </span>
    </motion.button>
  );
}

export default App;
