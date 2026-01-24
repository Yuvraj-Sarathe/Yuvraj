/**
 * Whack-a-Mole Game
 */

class WhackAMoleGame {
  constructor() {
    this.config = WHACK_CONFIG;
    this.score = 0;
    this.timeLeft = this.config.gameDuration;
    this.isRunning = false;
    this.combo = 0;
    this.activeMoles = new Set();
    
    this.timers = {
      game: null,
      popup: null,
      countdown: null
    };

    this.elements = {
      startOverlay: document.getElementById('gameStartOverlay'),
      startBtn: document.getElementById('startGameBtn'),
      grid: document.getElementById('moleGrid'),
      scoreDisplay: document.getElementById('scoreDisplay'),
      timerDisplay: document.getElementById('timerDisplay'),
      timerCard: document.getElementById('timerCard'),
      comboIndicator: document.getElementById('comboIndicator'),
      endBackdrop: document.getElementById('gameEndBackdrop'),
      endModal: document.getElementById('gameEndModal'),
      endTitle: document.getElementById('endTitle'),
      finalScore: document.getElementById('finalScore'),
      endMessage: document.getElementById('endMessage'),
      playAgainBtn: document.getElementById('playAgainBtn')
    };

    this.holes = [];
    this.init();
  }

  /**
   * Initialize game
   */
  init() {
    // Get all holes
    this.holes = Array.from(document.querySelectorAll('.mole-hole'));
    
    // Setup event listeners
    this.setupEventListeners();
    
    // Initialize audio
    if (window.audioManager) {
      window.audioManager.init();
    }
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Start button
    this.elements.startBtn?.addEventListener('click', () => this.startGame());
    
    // Play again button
    this.elements.playAgainBtn?.addEventListener('click', () => {
      this.hideEndModal();
      this.startGame();
    });

    // Hole click/tap handlers
    this.holes.forEach((hole, index) => {
      const handler = (e) => this.onHoleClick(index, e);
      hole.addEventListener('click', handler);
      hole.addEventListener('touchstart', (e) => {
        e.preventDefault();
        handler(e);
      }, { passive: false });
    });
  }

  /**
   * Start the game
   */
  startGame() {
    // Reset state
    this.score = 0;
    this.timeLeft = this.config.gameDuration;
    this.combo = 0;
    this.isRunning = true;
    this.activeMoles.clear();

    // Update UI
    this.updateScore();
    this.updateTimer();
    
    // Hide start overlay
    this.elements.startOverlay?.classList.add('hidden');

    // Play game music
    if (window.audioManager) {
      window.audioManager.playBgm('game');
    }

    // Start timers
    this.startTimers();
  }

  /**
   * Start game timers
   */
  startTimers() {
    // Countdown timer
    this.timers.countdown = setInterval(() => {
      this.timeLeft--;
      this.updateTimer();

      if (this.timeLeft <= 0) {
        this.endGame();
      }
    }, 1000);

    // Start popup cycle
    this.scheduleNextPopup();
  }

  /**
   * Schedule next mole popup
   */
  scheduleNextPopup() {
    if (!this.isRunning) return;

    // Calculate current interval (speeds up over time)
    const elapsed = this.config.gameDuration - this.timeLeft;
    const speedIncrease = Math.floor(elapsed / 10) * this.config.difficultyIncrease.intervalDecrease;
    const interval = Math.max(
      this.config.minPopupInterval,
      this.config.initialPopupInterval - speedIncrease
    );

    this.timers.popup = setTimeout(() => {
      this.popupMole();
      this.scheduleNextPopup();
    }, interval);
  }

  /**
   * Popup a mole in random hole
   */
  popupMole() {
    if (!this.isRunning) return;

    // Find available holes
    const availableHoles = this.holes
      .map((_, index) => index)
      .filter(index => !this.activeMoles.has(index));

    if (availableHoles.length === 0) return;

    // Pick random hole
    const holeIndex = Utils.randomItem(availableHoles);
    const hole = this.holes[holeIndex];
    const mole = hole.querySelector('.mole');
    const moleFace = hole.querySelector('.mole-face');

    // Pick mole type based on probability
    const moleType = this.pickMoleType();
    moleFace.textContent = moleType.emoji;
    mole.dataset.points = moleType.points;

    // Show mole
    this.activeMoles.add(holeIndex);
    mole.classList.add('active');

    // Calculate show time
    const elapsed = this.config.gameDuration - this.timeLeft;
    const speedIncrease = Math.floor(elapsed / 10) * this.config.difficultyIncrease.showTimeDecrease;
    const showTime = Math.max(
      this.config.minMoleShowTime,
      this.config.moleShowTime - speedIncrease
    );

    // Hide after timeout
    setTimeout(() => {
      if (this.activeMoles.has(holeIndex)) {
        mole.classList.remove('active');
        this.activeMoles.delete(holeIndex);
        this.combo = 0; // Reset combo on miss
      }
    }, showTime);
  }

  /**
   * Pick mole type based on probability
   */
  pickMoleType() {
    const rand = Math.random();
    let cumulative = 0;
    
    for (const type of this.config.moleTypes) {
      cumulative += type.probability;
      if (rand < cumulative) {
        return type;
      }
    }
    
    return this.config.moleTypes[0];
  }

  /**
   * Handle hole click
   */
  onHoleClick(holeIndex, event) {
    if (!this.isRunning) return;

    const hole = this.holes[holeIndex];
    const mole = hole.querySelector('.mole');

    // Check if mole is active
    if (!this.activeMoles.has(holeIndex)) {
      return; // Missed or no mole
    }

    // Hit!
    const points = parseInt(mole.dataset.points) || this.config.basePoints;
    
    // Calculate combo bonus
    this.combo++;
    let totalPoints = points;
    
    if (this.combo >= this.config.comboThreshold) {
      totalPoints = Math.floor(points * this.config.comboMultiplier);
      this.showCombo();
    }

    // Update score
    this.score += totalPoints;
    this.updateScore();

    // Visual feedback
    mole.classList.add('hit');
    mole.classList.remove('active');
    this.activeMoles.delete(holeIndex);

    // Show score popup
    this.showScorePopup(hole, totalPoints);

    // Play sound and vibrate
    if (window.audioManager) {
      window.audioManager.playSfx('hit');
    }
    Utils.vibrate(30);

    // Reset hit animation
    setTimeout(() => {
      mole.classList.remove('hit');
    }, 300);
  }

  /**
   * Show score popup on hit
   */
  showScorePopup(hole, points) {
    const popup = document.createElement('div');
    popup.className = 'score-popup';
    popup.textContent = `+${points}`;
    hole.appendChild(popup);

    // Remove after animation
    setTimeout(() => popup.remove(), 800);
  }

  /**
   * Show combo indicator
   */
  showCombo() {
    const indicator = this.elements.comboIndicator;
    if (!indicator) return;

    const comboIndex = Math.min(this.combo - this.config.comboThreshold, this.config.comboMessages.length - 1);
    indicator.textContent = this.config.comboMessages[comboIndex];
    indicator.classList.remove('show');
    
    // Trigger reflow
    void indicator.offsetWidth;
    indicator.classList.add('show');
  }

  /**
   * Update score display
   */
  updateScore() {
    if (this.elements.scoreDisplay) {
      this.elements.scoreDisplay.textContent = this.score;
    }
  }

  /**
   * Update timer display
   */
  updateTimer() {
    if (this.elements.timerDisplay) {
      this.elements.timerDisplay.textContent = this.timeLeft;
    }

    // Add warning classes
    const timerCard = this.elements.timerCard;
    if (timerCard) {
      timerCard.classList.remove('warning', 'danger');
      if (this.timeLeft <= 5) {
        timerCard.classList.add('danger');
      } else if (this.timeLeft <= 10) {
        timerCard.classList.add('warning');
      }
    }
  }

  /**
   * End the game
   */
  endGame() {
    this.isRunning = false;

    // Clear timers
    clearInterval(this.timers.countdown);
    clearTimeout(this.timers.popup);

    // Clear all active moles
    this.activeMoles.forEach(index => {
      const mole = this.holes[index].querySelector('.mole');
      mole.classList.remove('active');
    });
    this.activeMoles.clear();

    // Play win sound
    if (window.audioManager) {
      window.audioManager.playSfx('win');
      window.audioManager.stopBgm();
    }

    // Show end modal
    this.showEndModal();
  }

  /**
   * Show end game modal
   */
  showEndModal() {
    // Update content
    this.elements.finalScore.textContent = this.score;
    
    // Get message based on score
    const message = this.config.scoreMessages
      .filter(m => this.score >= m.minScore)
      .pop();
    this.elements.endMessage.textContent = message?.message || "Great game!";

    // Show modal
    this.elements.endBackdrop?.classList.add('active');
    this.elements.endModal?.classList.add('active');

    // Animate
    if (typeof gsap !== 'undefined') {
      gsap.fromTo('.game-end-modal', 
        { scale: 0.8, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(1.7)' }
      );
    }
  }

  /**
   * Hide end game modal
   */
  hideEndModal() {
    this.elements.endBackdrop?.classList.remove('active');
    this.elements.endModal?.classList.remove('active');
  }
}

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.whackGame = new WhackAMoleGame();
});
