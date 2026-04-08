import { motion } from 'framer-motion';

interface HeartfeltLetterProps {
  isVisible: boolean;
}

export function HeartfeltLetter(_props: HeartfeltLetterProps) {
  const letterContent = [
    { text: "Hey you, ABBIE! 🌸", style: "greeting" },
    { text: "I know we're far apart right now — like, really far.", style: "emphasis" },
    { text: "But I wanted to make sure your birthday feels special, even from miles away. So I put together this little corner of the internet just for you.", style: "normal" },
    { text: "You're one of the most wonderful people I know.", style: "highlight" },
    { text: "The way you can put pen to paper and bring something beautiful to life? That's honestly magical. Never stop drawing, never stop creating. The world needs your art. 🎨", style: "normal" },
    { text: "And I figured out that you love your squishy soft toys — they're basically your spirit animals, tbh. Soft, cute, and always there when you need a squeeze.", style: "normal" },
    { text: "Well, consider this my virtual squish sent your way! 🧸💕", style: "playful" },
    { text: "Distance is just a number.", style: "emphasis" },
    { text: "What matters is that no matter how many miles separate us, you're still one of the most important people in my world. Every time we talked made me feel less stressed and I can't thank you enough for that, so please don't stop messaging me!", style: "normal" },
    { text: "I hope this year brings you so many things to draw, new squishy friends to cuddle with, and moments that make you smile so big your cheeks hurt.", style: "normal" },
    { text: "You deserve every good thing coming your way.", style: "highlight" },
    { text: "We will probaly never meet or hear each other's voice or know how we look but honestly, I cannot care less about that as long as I can text you!", style: "normal" },
    { text: "Though, you do not share anything with me, I will really hope if you do, not a necessity if you don't want to but if you do I promise I will listen you out whole heartedly!", style: "normal" },
    { text: "Happy Birthday, my dear friend.", style: "highlight" },
    { text: "This isn't goodbye — it's just 'see you later.' Until we meet again, I'll be right here, cheering you on from afar. 🎂✨", style: "normal" },
    { text: "With all my love and the biggest virtual hug, 💌", style: "closing" },
    { text: "— Your friend across the miles ♾️", style: "signature" },
  ];

  const getStyleClasses = (style: string) => {
    switch (style) {
      case "greeting":
        return "text-xl sm:text-2xl font-bold text-pink-500";
      case "emphasis":
        return "text-base sm:text-lg md:text-xl font-semibold text-purple-600 italic";
      case "highlight":
        return "text-base sm:text-lg md:text-xl font-bold text-pink-500";
      case "playful":
        return "text-base sm:text-lg text-pink-400 font-medium";
      case "closing":
        return "text-base sm:text-lg font-semibold text-pink-400 mt-3 sm:mt-4";
      case "signature":
        return "text-base sm:text-lg text-purple-500 text-right italic";
      default:
        return "text-gray-700 text-sm sm:text-base md:text-lg";
    }
  };

  return (
    <div className="w-full max-w-xl sm:max-w-2xl">
      <motion.div
        className="text-center mb-6 sm:mb-10"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        <motion.h2
          className="text-2xl sm:text-3xl md:text-5xl font-bold mb-3 sm:mb-4 gradient-text leading-tight px-2"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          A Letter For You <span className="emoji-safe">💌</span>
        </motion.h2>
        <p className="text-purple-500/70 text-sm sm:text-base">
          Written with love, from my heart to yours
        </p>
      </motion.div>

      <motion.div
        className="glass-card rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-12 relative overflow-hidden"
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        {/* Decorative elements */}
        <div className="absolute top-2 sm:top-4 left-2 sm:left-4 text-lg sm:text-2xl opacity-30"><span className="emoji-safe">🌸</span></div>
        <div className="absolute top-2 sm:top-4 right-2 sm:right-4 text-lg sm:text-2xl opacity-30"><span className="emoji-safe">✨</span></div>
        <div className="absolute bottom-2 sm:bottom-4 left-2 sm:left-4 text-lg sm:text-2xl opacity-30"><span className="emoji-safe">🎨</span></div>
        <div className="absolute bottom-2 sm:bottom-4 right-2 sm:right-4 text-lg sm:text-2xl opacity-30"><span className="emoji-safe">💕</span></div>

        {/* Paper lines decoration */}
        <div className="absolute inset-0 pointer-events-none opacity-5">
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              className="border-b border-gray-400"
              style={{ top: `${i * 5}%`, left: 0, right: 0, position: 'absolute' }}
            />
          ))}
        </div>

        <div className="space-y-3 sm:space-y-4 relative z-10">
          {letterContent.map((item, i) => (
            <motion.p
              key={i}
              className={`leading-relaxed ${getStyleClasses(item.style)}`}
              initial={{ 
                opacity: 0, 
                x: item.style === "signature" ? 30 : i % 3 === 0 ? -30 : i % 3 === 1 ? 30 : 0,
                y: i % 3 === 2 ? 20 : 0
              }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ 
                delay: i * 0.08, 
                duration: 0.7,
                ease: "easeOut"
              }}
            >
              {item.text}
            </motion.p>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
