/**
 * Whack-a-Mole Game Configuration
 */

const WHACK_CONFIG = {
  // Game settings
  gameDuration: 30,          // seconds
  initialPopupInterval: 1200, // ms between popups
  minPopupInterval: 600,     // minimum interval (speeds up over time)
  moleShowTime: 800,         // how long mole stays visible
  minMoleShowTime: 400,      // minimum show time (speeds up)
  
  // Scoring
  basePoints: 10,
  comboMultiplier: 1.5,      // multiplier for combos
  comboThreshold: 3,         // hits needed for combo
  
  // Mole types (emojis as placeholders)
  moleTypes: [
    { emoji: '😠', points: 10, probability: 0.6 },
    { emoji: '😤', points: 20, probability: 0.3 },
    { emoji: '🤬', points: 50, probability: 0.1 }  // Rare, high points
  ],
  
  // Messages based on score
  scoreMessages: [
    { minScore: 0, message: "Nice try! Keep practicing! 🎈" },
    { minScore: 100, message: "Good job! You're getting better! 💪" },
    { minScore: 200, message: "Great work! You're a natural! 🎯" },
    { minScore: 350, message: "Amazing! You're on fire! 🔥" },
    { minScore: 500, message: "LEGENDARY! Whacking champion! 🏆" }
  ],
  
  // Combo messages
  comboMessages: [
    "Nice! 🎯",
    "Great! ⭐",
    "Awesome! 🔥",
    "COMBO! 💥",
    "SUPER! ✨",
    "MEGA COMBO! 🌟"
  ],
  
  // Difficulty scaling
  difficultyIncrease: {
    intervalDecrease: 50,    // ms to decrease interval per 10 seconds
    showTimeDecrease: 40     // ms to decrease show time per 10 seconds
  }
};

// Make globally available
window.WHACK_CONFIG = WHACK_CONFIG;
