/**
 * ODM Gift Catch Game (Canvas-based)
 */

class ODMCatchGame {
  constructor() {
    this.config = ODM_CONFIG;
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas?.getContext('2d');
    
    this.score = 0;
    this.giftsCaught = 0;
    this.timeLeft = this.config.gameDuration;
    this.isRunning = false;
    this.gyroEnabled = false;
    this.sensitivity = this.config.gyroSensitivity;
    
    this.player = {
      x: 0,
      y: 0,
      width: this.config.playerWidth,
      height: this.config.playerHeight,
      velocityX: 0,
      emoji: '🏃'
    };
    
    this.gifts = [];
    this.particles = [];
    
    this.timers = {
      game: null,
      spawn: null,
      countdown: null
    };

    this.elements = {
      calibrationOverlay: document.getElementById('calibrationOverlay'),
      permissionRequest: document.getElementById('permissionRequest'),
      enableMotionBtn: document.getElementById('enableMotionBtn'),
      sensitivitySlider: document.getElementById('sensitivitySlider'),
      startBtn: document.getElementById('startGameBtn'),
      giftsDisplay: document.getElementById('giftsDisplay'),
      timerDisplay: document.getElementById('timerDisplay'),
      timerCard: document.getElementById('timerCard'),
      voicePopup: document.getElementById('voicePopup'),
      touchControls: document.getElementById('touchControls'),
      instructionCard: document.getElementById('instructionCard'),
      endBackdrop: document.getElementById('gameEndBackdrop'),
      endModal: document.getElementById('gameEndModal'),
      endTitle: document.getElementById('endTitle'),
      finalGifts: document.getElementById('finalGifts'),
      finalScore: document.getElementById('finalScore'),
      endMessage: document.getElementById('endMessage'),
      playAgainBtn: document.getElementById('playAgainBtn'),
      leviThrower: document.getElementById('leviThrower'),
      erenThrower: document.getElementById('erenThrower')
    };

    this.init();
  }

  /**
   * Initialize game
   */
  init() {
    if (!this.canvas || !this.ctx) {
      console.error('Canvas not found');
      return;
    }

    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
    
    this.setupEventListeners();
    this.checkGyroSupport();
    
    if (window.audioManager) {
      window.audioManager.init();
    }
  }

  /**
   * Resize canvas to fill screen
   */
  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    
    // Update player position
    this.player.x = this.canvas.width / 2 - this.player.width / 2;
    this.player.y = this.canvas.height - this.player.height - 20;
  }

  /**
   * Check gyroscope support
   */
  async checkGyroSupport() {
    if (!Utils.hasGyroscope()) {
      // No gyro - show touch controls
      this.showTouchControls();
      this.elements.permissionRequest?.classList.add('hidden');
      return;
    }

    // Check if permission needed (iOS)
    if (typeof DeviceOrientationEvent !== 'undefined' && 
        typeof DeviceOrientationEvent.requestPermission === 'function') {
      // iOS - need permission button
      this.elements.permissionRequest?.classList.remove('hidden');
    } else {
      // Android/Other - can use directly
      this.elements.permissionRequest?.classList.add('hidden');
      this.gyroEnabled = true;
    }
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Enable motion button (iOS)
    this.elements.enableMotionBtn?.addEventListener('click', async () => {
      const granted = await Utils.requestMotionPermission();
      if (granted) {
        this.gyroEnabled = true;
        this.elements.permissionRequest?.classList.add('hidden');
      } else {
        this.showTouchControls();
      }
    });

    // Sensitivity slider
    this.elements.sensitivitySlider?.addEventListener('input', (e) => {
      this.sensitivity = parseInt(e.target.value);
    });

    // Start button
    this.elements.startBtn?.addEventListener('click', () => this.startGame());
    
    // Play again button
    this.elements.playAgainBtn?.addEventListener('click', () => {
      this.hideEndModal();
      this.startGame();
    });

    // Touch controls
    this.setupTouchControls();
    
    // Gyroscope
    window.addEventListener('deviceorientation', (e) => this.handleGyro(e));
  }

  /**
   * Setup touch controls
   */
  setupTouchControls() {
    const leftBtn = document.getElementById('leftBtn');
    const rightBtn = document.getElementById('rightBtn');
    
    let leftPressed = false;
    let rightPressed = false;

    leftBtn?.addEventListener('touchstart', (e) => {
      e.preventDefault();
      leftPressed = true;
    });
    leftBtn?.addEventListener('touchend', () => leftPressed = false);
    
    rightBtn?.addEventListener('touchstart', (e) => {
      e.preventDefault();
      rightPressed = true;
    });
    rightBtn?.addEventListener('touchend', () => rightPressed = false);

    // Update player based on touch
    setInterval(() => {
      if (!this.isRunning) return;
      
      if (leftPressed) {
        this.player.velocityX = -this.config.playerSpeed;
      } else if (rightPressed) {
        this.player.velocityX = this.config.playerSpeed;
      } else if (!this.gyroEnabled) {
        this.player.velocityX = 0;
      }
    }, 16);
  }

  /**
   * Show touch controls
   */
  showTouchControls() {
    this.elements.touchControls?.classList.remove('hidden');
    if (this.elements.instructionCard) {
      this.elements.instructionCard.textContent = '◀ ▶ Use buttons to move!';
    }
  }

  /**
   * Handle gyroscope input
   */
  handleGyro(event) {
    if (!this.isRunning || !this.gyroEnabled) return;
    
    // gamma is left/right tilt (-90 to 90)
    const gamma = event.gamma || 0;
    const tilt = Utils.clamp(gamma, -45, 45);
    
    // Convert tilt to velocity
    this.player.velocityX = (tilt / 45) * this.config.playerSpeed * (this.sensitivity / 5);
  }

  /**
   * Start the game
   */
  startGame() {
    // Reset state
    this.score = 0;
    this.giftsCaught = 0;
    this.timeLeft = this.config.gameDuration;
    this.isRunning = true;
    this.gifts = [];
    this.particles = [];

    // Reset player position
    this.player.x = this.canvas.width / 2 - this.player.width / 2;
    this.player.velocityX = 0;

    // Update UI
    this.updateUI();
    
    // Hide overlay
    this.elements.calibrationOverlay?.classList.add('hidden');
    
    // Hide instruction after 3 seconds
    setTimeout(() => {
      this.elements.instructionCard?.classList.add('hidden');
    }, 3000);

    // Play game music
    if (window.audioManager) {
      window.audioManager.playBgm('game');
    }

    // Start game loop
    this.gameLoop();
    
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
      this.updateUI();

      if (this.timeLeft <= 0 || this.giftsCaught >= this.config.giftsToWin) {
        this.endGame(this.giftsCaught >= this.config.giftsToWin);
      }
    }, 1000);

    // Gift spawn timer
    this.scheduleGiftSpawn();
  }

  /**
   * Schedule next gift spawn
   */
  scheduleGiftSpawn() {
    if (!this.isRunning) return;

    // Calculate spawn interval (speeds up over time)
    const elapsed = this.config.gameDuration - this.timeLeft;
    const speedIncrease = Math.floor(elapsed / 15) * this.config.difficultyIncrease.spawnDecrease;
    const interval = Math.max(
      this.config.minGiftSpawnInterval,
      this.config.giftSpawnInterval - speedIncrease
    );

    this.timers.spawn = setTimeout(() => {
      this.spawnGift();
      this.scheduleGiftSpawn();
    }, interval);
  }

  /**
   * Spawn a gift
   */
  spawnGift() {
    if (!this.isRunning) return;

    // Pick gift type
    const type = this.pickGiftType();
    
    // Random position
    const x = Utils.randomRange(50, this.canvas.width - 50);
    
    // Determine which thrower
    const fromLeft = x < this.canvas.width / 2;
    const thrower = fromLeft ? this.elements.leviThrower : this.elements.erenThrower;
    thrower?.classList.add('throwing');
    setTimeout(() => thrower?.classList.remove('throwing'), 500);

    // Calculate fall speed (increases over time)
    const elapsed = this.config.gameDuration - this.timeLeft;
    const speedIncrease = Math.floor(elapsed / 15) * this.config.difficultyIncrease.speedIncrease;
    const speed = Math.min(
      this.config.maxGiftFallSpeed,
      this.config.giftFallSpeed + speedIncrease
    );

    this.gifts.push({
      x: x,
      y: 100,
      width: this.config.giftSize,
      height: this.config.giftSize,
      speed: speed,
      emoji: type.emoji,
      points: type.points,
      special: type.special
    });
  }

  /**
   * Pick gift type based on probability
   */
  pickGiftType() {
    const rand = Math.random();
    let cumulative = 0;
    
    for (const type of this.config.giftTypes) {
      cumulative += type.probability;
      if (rand < cumulative) {
        return type;
      }
    }
    
    return this.config.giftTypes[0];
  }

  /**
   * Main game loop
   */
  gameLoop() {
    if (!this.isRunning) return;

    this.update();
    this.render();
    
    requestAnimationFrame(() => this.gameLoop());
  }

  /**
   * Update game state
   */
  update() {
    // Update player position
    this.player.x += this.player.velocityX;
    this.player.x = Utils.clamp(this.player.x, 0, this.canvas.width - this.player.width);

    // Update gifts
    for (let i = this.gifts.length - 1; i >= 0; i--) {
      const gift = this.gifts[i];
      gift.y += gift.speed;

      // Check collision with player
      if (this.checkCollision(this.player, gift)) {
        this.catchGift(gift);
        this.gifts.splice(i, 1);
        continue;
      }

      // Remove if off screen
      if (gift.y > this.canvas.height) {
        this.gifts.splice(i, 1);
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.02;
      
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  /**
   * Check collision between two rectangles
   */
  checkCollision(a, b) {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y;
  }

  /**
   * Handle gift catch
   */
  catchGift(gift) {
    this.giftsCaught++;
    this.score += gift.points;
    this.updateUI();

    // Create particles
    this.createCatchParticles(gift.x + gift.width/2, gift.y + gift.height/2);

    // Play sound and vibrate
    if (window.audioManager) {
      window.audioManager.playSfx('catch');
    }
    Utils.vibrate(20);

    // Check voice triggers
    this.checkVoiceTrigger(gift.special);
  }

  /**
   * Create catch particles
   */
  createCatchParticles(x, y) {
    const colors = ['#FFD700', '#FBAED2', '#FFA000'];
    
    for (let i = 0; i < 10; i++) {
      this.particles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 4 + Math.random() * 4,
        life: 1
      });
    }
  }

  /**
   * Check and trigger voice lines
   */
  checkVoiceTrigger(isSpecial) {
    const triggers = this.config.voiceTriggers;
    
    if (this.giftsCaught === 5) {
      this.showVoiceLine('levi', triggers.catches5.lineIndex);
    } else if (this.giftsCaught === 10) {
      this.showVoiceLine('eren', triggers.catches10.lineIndex);
    } else if (this.giftsCaught === 15) {
      this.showVoiceLine('levi', triggers.catches15.lineIndex);
    } else if (isSpecial && Math.random() < 0.5) {
      const character = Math.random() < 0.5 ? 'levi' : 'eren';
      const lineIndex = Utils.randomRange(0, 3);
      this.showVoiceLine(character, lineIndex);
    }
  }

  /**
   * Show voice line popup
   */
  showVoiceLine(character, lineIndex) {
    const config = this.config.characters[character];
    if (!config) return;

    const line = config.voiceLines[lineIndex];
    const popup = this.elements.voicePopup;
    
    if (popup && line) {
      popup.textContent = `${config.name}: "${line}"`;
      popup.classList.remove('show');
      void popup.offsetWidth; // Trigger reflow
      popup.classList.add('show');
    }
  }

  /**
   * Render game
   */
  render() {
    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw particles
    this.particles.forEach(p => {
      this.ctx.globalAlpha = p.life;
      this.ctx.fillStyle = p.color;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fill();
    });
    this.ctx.globalAlpha = 1;

    // Draw gifts
    this.gifts.forEach(gift => {
      this.ctx.font = `${gift.width}px Arial`;
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(gift.emoji, gift.x + gift.width/2, gift.y + gift.height/2);
    });

    // Draw player
    this.ctx.font = `${this.player.height}px Arial`;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(this.player.emoji, this.player.x + this.player.width/2, this.player.y + this.player.height/2);
  }

  /**
   * Update UI displays
   */
  updateUI() {
    if (this.elements.giftsDisplay) {
      this.elements.giftsDisplay.textContent = `${this.giftsCaught}/${this.config.giftsToWin}`;
    }
    if (this.elements.timerDisplay) {
      this.elements.timerDisplay.textContent = this.timeLeft;
    }

    // Timer warning
    const timerCard = this.elements.timerCard;
    if (timerCard) {
      timerCard.classList.remove('warning', 'danger');
      if (this.timeLeft <= 10) {
        timerCard.classList.add('danger');
      } else if (this.timeLeft <= 20) {
        timerCard.classList.add('warning');
      }
    }
  }

  /**
   * End the game
   */
  endGame(won = false) {
    this.isRunning = false;

    // Clear timers
    clearInterval(this.timers.countdown);
    clearTimeout(this.timers.spawn);

    // Play sound
    if (window.audioManager) {
      window.audioManager.playSfx('win');
      window.audioManager.stopBgm();
    }

    // Show end modal
    this.showEndModal(won);
  }

  /**
   * Show end game modal
   */
  showEndModal(won) {
    // Update content
    this.elements.endTitle.textContent = won ? '🎉 You Win!' : '⏰ Time\'s Up!';
    this.elements.finalGifts.textContent = this.giftsCaught;
    this.elements.finalScore.textContent = this.score;
    
    // Get message
    const message = this.config.endMessages
      .filter(m => this.giftsCaught >= m.minGifts)
      .pop();
    this.elements.endMessage.textContent = message?.message || "Great game!";

    // Show victory voice line
    if (won) {
      this.showVoiceLine('levi', 4);
      setTimeout(() => this.showVoiceLine('eren', 4), 2000);
    }

    // Show modal
    this.elements.endBackdrop?.classList.add('active');
    this.elements.endModal?.classList.add('active');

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
    this.elements.calibrationOverlay?.classList.remove('hidden');
  }
}

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.odmGame = new ODMCatchGame();
});
