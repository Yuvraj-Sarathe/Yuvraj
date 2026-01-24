/**
 * ODM Gift Catch Game Configuration
 */

const ODM_CONFIG = {
  // Game settings
  gameDuration: 60,           // seconds
  giftsToWin: 20,             // gifts needed to win
  
  // Player settings
  playerWidth: 60,
  playerHeight: 80,
  playerSpeed: 8,             // touch control speed
  gyroSensitivity: 5,         // default gyroscope sensitivity
  
  // Gift settings
  giftSpawnInterval: 1500,    // ms between gift spawns
  minGiftSpawnInterval: 800,  // minimum interval (speeds up)
  giftFallSpeed: 3,
  maxGiftFallSpeed: 6,
  giftSize: 50,
  
  // Gift types
  giftTypes: [
    { emoji: '🎁', points: 10, probability: 0.6, special: false },
    { emoji: '⭐', points: 30, probability: 0.25, special: true },
    { emoji: '🎀', points: 50, probability: 0.15, special: true }
  ],
  
  // Character settings
  characters: {
    levi: {
      name: 'Levi',
      position: 'left',
      voiceLines: [
        "Not bad.",
        "Tch. Keep your eyes open.",
        "Nice catch.",
        "You're doing well.",
        "Happy Birthday."
      ]
    },
    eren: {
      name: 'Eren',
      position: 'right',
      voiceLines: [
        "Great catch!",
        "Keep going! Tatakae!",
        "You're amazing!",
        "Shinzou wo Sasageyo!",
        "Happy Birthday!"
      ]
    }
  },
  
  // Voice line triggers
  voiceTriggers: {
    catches5: { character: 'levi', lineIndex: 0 },
    catches10: { character: 'eren', lineIndex: 1 },
    catches15: { character: 'levi', lineIndex: 3 },
    special: { random: true },
    win: { both: true, lineIndex: 4 }
  },
  
  // Messages based on performance
  endMessages: [
    { minGifts: 0, message: "Nice try! The gifts await next time! 🎁" },
    { minGifts: 5, message: "Good effort! You're getting better! 💪" },
    { minGifts: 10, message: "Great catching! Almost there! 🎯" },
    { minGifts: 15, message: "Amazing skills! So close to winning! ⭐" },
    { minGifts: 20, message: "PERFECT! You caught them all! 🏆" }
  ],
  
  // Difficulty scaling
  difficultyIncrease: {
    spawnDecrease: 100,        // ms to decrease per 15 seconds
    speedIncrease: 0.5         // speed increase per 15 seconds
  }
};

// Make globally available
window.ODM_CONFIG = ODM_CONFIG;
