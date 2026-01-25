let whackGame = null;

class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        // Create loading bar
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;
        
        const progressBar = this.add.graphics();
        const progressBox = this.add.graphics();
        progressBox.fillStyle(0x222222, 0.8);
        progressBox.fillRect(width / 2 - 160, height / 2 - 25, 320, 50);
        
        const loadingText = this.add.text(width / 2, height / 2 - 50, 'Loading...', {
            font: '24px Poppins',
            fill: '#ffffff'
        }).setOrigin(0.5);

        // Progress events
        this.load.on('progress', (value) => {
            progressBar.clear();
            progressBar.fillStyle(0xB76E79, 1);
            progressBar.fillRect(width / 2 - 150, height / 2 - 15, 300 * value, 30);
        });

        this.load.on('complete', () => {
            progressBar.destroy();
            progressBox.destroy();
            loadingText.destroy();
        });

        // Load all assets
        this.load.image('target1', 'assets/images/whack/target1.png');
        this.load.image('target2', 'assets/images/whack/target2.png');
        this.load.image('hammer', 'assets/images/whack/hammer.png');
        this.load.image('game-bg', 'assets/images/whack/bg.jpg');
        
        // Load audio
        this.load.audio('hit-sound', 'assets/audio/sfx/target-hit.mp3');
        this.load.audio('bomb-sound', 'assets/audio/sfx/bomb.mp3');
        this.load.audio('whack-bgm', 'assets/audio/whack-bgm.mp3');
        
        // Error handling
        this.load.on('loaderror', (file) => {
            console.warn(`Failed to load: ${file.src}`);
        });
    }

    create() {
        this.scene.start('MenuScene');
    }
}

// ==================== MENU SCENE ====================
class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    create() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Background with blur effect
        this.cameras.main.setBackgroundColor('#4a0e0e');

        // Create a blurry background effect
        this.createBlurryBackground();

        // Instruction overlay with semi-transparent background
        const instructionOverlay = this.add.rectangle(width / 2, height / 2, width * 0.9, height * 0.8, 0x000000, 0.7);
        instructionOverlay.setStrokeStyle(2, 0xB76E79);

        // Add blur effect using Phaser's blur filter
        const blur = this.cameras.main.postFX.addBlur(0, 0, 0.02);

        // Title with glow effect
        const titleShadow = this.add.text(width / 2 + 3, height / 3 + 3, '🥊 WHACK-A-MOLE 🥊', {
            fontSize: '42px',
            fontFamily: 'Playfair Display',
            fill: '#000000'
        }).setOrigin(0.5).setAlpha(0.3);

        const title = this.add.text(width / 2, height / 3, '🥊 WHACK-A-MOLE 🥊', {
            fontSize: '42px',
            fontFamily: 'Playfair Display',
            fill: '#FFD700'
        }).setOrigin(0.5);

        // Pulsing animation
        this.tweens.add({
            targets: [title, titleShadow],
            scaleX: 1.05,
            scaleY: 1.05,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Subtitle
        this.add.text(width / 2, height / 3 + 60, 'Vent Your Anger!', {
            fontSize: '20px',
            fontFamily: 'Poppins',
            fill: '#B76E79'
        }).setOrigin(0.5);

        // High score
        const highScore = localStorage.getItem('whackHighScore') || 0;
        this.add.text(width / 2, height / 2 - 50, `🏆 High Score: ${highScore}`, {
            fontSize: '24px',
            fontFamily: 'Poppins',
            fill: '#D4AF37'
        }).setOrigin(0.5);

        // Instructions with better visibility
        const instructions = [
            '🎯 WHACK the targets to score points!',
            '⭐ GOLDEN targets = 50 points!',
            '💣 AVOID bombs! (-30 points)',
            '🔥 Build combos for multipliers!',
            '⏰ You have 45 seconds!',
            '',
            '💡 TIP: Click anywhere to swing hammer',
            '🎯 Larger hit area makes it easier!'
        ];

        instructions.forEach((text, i) => {
            this.add.text(width / 2, height / 2 + (i * 25), text, {
                fontSize: '16px',
                fontFamily: 'Poppins',
                fill: '#ffffff',
                stroke: '#000000',
                strokeThickness: 1
            }).setOrigin(0.5).setAlpha(0.9);
        });

        // Start button
        const startBtn = this.add.container(width / 2, height - 100);

        const btnBg = this.add.graphics();
        btnBg.fillStyle(0x800020, 1);
        btnBg.fillRoundedRect(-120, -25, 240, 50, 15);
        btnBg.lineStyle(3, 0xD4AF37);
        btnBg.strokeRoundedRect(-120, -25, 240, 50, 15);

        const btnText = this.add.text(0, 0, '▶ START SMASHING!', {
            fontSize: '22px',
            fontFamily: 'Poppins',
            fill: '#ffffff',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 1
        }).setOrigin(0.5);

        startBtn.add([btnBg, btnText]);
        startBtn.setSize(240, 50);
        startBtn.setInteractive({ useHandCursor: true });

        // Button hover effects
        startBtn.on('pointerover', () => {
            this.tweens.add({
                targets: startBtn,
                scaleX: 1.1,
                scaleY: 1.1,
                duration: 100
            });
        });

        startBtn.on('pointerout', () => {
            this.tweens.add({
                targets: startBtn,
                scaleX: 1,
                scaleY: 1,
                duration: 100
            });
        });

        startBtn.on('pointerdown', () => {
            // Remove blur effect
            this.cameras.main.postFX.remove(blur);

            this.cameras.main.flash(200, 255, 255, 255);
            this.time.delayedCall(200, () => {
                this.scene.start('WhackScene');
            });
        });

        // Floating animation
        this.tweens.add({
            targets: startBtn,
            y: height - 95,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    createBlurryBackground() {
        // Create blurred effect using particles
        for (let i = 0; i < 50; i++) {
            const x = Phaser.Math.Between(0, this.cameras.main.width);
            const y = Phaser.Math.Between(0, this.cameras.main.height);
            const size = Phaser.Math.Between(5, 15);

            const particle = this.add.circle(x, y, size, 0xB76E79, 0.2);

            this.tweens.add({
                targets: particle,
                y: y - Phaser.Math.Between(50, 200),
                alpha: 0,
                duration: Phaser.Math.Between(3000, 5000),
                repeat: -1,
                delay: Phaser.Math.Between(0, 3000),
                onRepeat: () => {
                    particle.x = Phaser.Math.Between(0, this.cameras.main.width);
                    particle.y = this.cameras.main.height + 20;
                    particle.alpha = 0.2;
                }
            });
        }
    }
}

// ==================== MAIN GAME SCENE ====================
class WhackScene extends Phaser.Scene {
    constructor() {
        super({ key: 'WhackScene' });
    }

    init() {
        this.score = 0;
        this.timeLeft = 45;
        this.isGameOver = false;
        this.holes = [];
        this.combo = 0;
        this.maxCombo = 0;
        this.totalHits = 0;
        this.totalMisses = 0;
        this.goldenHits = 0;
        this.bombsHit = 0;
        this.spawnDelay = 1200;
        this.targetDuration = 1400;
        this.difficulty = 1;
        this.hammerCursor = null;
        this.comboTimer = null;
        this.lastHitTime = 0;
        this.spawnEvent = null;
        this.timerEvent = null;
        this.difficultyEvent = null;
    }

    create() {
        // Setup
        this.createBackground();
        this.createHoles();
        this.createHammerCursor();
        this.setupSpawner();
        this.setupTimer();
        this.setupInputs();
        this.updateUI();
        
        // Intro animation
        this.cameras.main.fadeIn(500);
        
        // Play BGM if available
        this.playBGM();

        // Countdown before start
        this.showCountdown();
    }

    showCountdown() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;
        
        // Pause spawning initially
        this.isPaused = true;
        
        let count = 3;
        const countdownText = this.add.text(width / 2, height / 2, count.toString(), {
            fontSize: '120px',
            fontFamily: 'Playfair Display',
            fill: '#FFD700'
        }).setOrigin(0.5).setDepth(500);

        const countdownTimer = this.time.addEvent({
            delay: 800,
            callback: () => {
                count--;
                if (count > 0) {
                    countdownText.setText(count.toString());
                    this.tweens.add({
                        targets: countdownText,
                        scale: { from: 1.5, to: 1 },
                        alpha: { from: 1, to: 0.8 },
                        duration: 300
                    });
                    this.cameras.main.shake(100, 0.005);
                } else if (count === 0) {
                    countdownText.setText('GO!');
                    countdownText.setFill('#00FF00');
                    this.cameras.main.flash(200, 255, 255, 255);
                } else {
                    countdownText.destroy();
                    this.isPaused = false;
                    countdownTimer.destroy();
                }
            },
            repeat: 3
        });
    }

    createBackground() {
        // Try to use custom background, fallback to generated
        if (this.textures.exists('game-bg')) {
            const bg = this.add.image(this.scale.width / 2, this.scale.height / 2, 'game-bg');
            const scale = Math.max(this.scale.width / bg.width, this.scale.height / bg.height);
            bg.setScale(scale);
            bg.setAlpha(0.8);
        }

        // Add gradient overlay
        const overlay = this.add.graphics();
        overlay.fillGradientStyle(0x1a0505, 0x1a0505, 0x3d0a0a, 0x3d0a0a, 0.7);
        overlay.fillRect(0, 0, this.scale.width, this.scale.height);

        // Add decorative elements
        this.createDecorations();
    }

    createDecorations() {
        // Corner decorations
        const corners = [
            { x: 50, y: 80 },
            { x: this.scale.width - 50, y: 80 },
            { x: 50, y: this.scale.height - 30 },
            { x: this.scale.width - 50, y: this.scale.height - 30 }
        ];

        corners.forEach(pos => {
            this.add.circle(pos.x, pos.y, 8, 0xD4AF37, 0.5);
        });

        // Animated border glow
        const border = this.add.graphics();
        border.lineStyle(2, 0xB76E79, 0.3);
        border.strokeRect(20, 60, this.scale.width - 40, this.scale.height - 80);
    }

    createHoles() {
        const startX = this.scale.width * 0.18;
        const startY = this.scale.height * 0.28;
        const stepX = this.scale.width * 0.32;
        const stepY = this.scale.height * 0.22;

        for (let row = 0; row < 3; row++) {
            for (let col = 0; col < 3; col++) {
                const x = startX + (col * stepX);
                const y = startY + (row * stepY);
                
                // Create layered hole effect
                this.createHoleGraphic(x, y);
                
                this.holes.push({ x, y, busy: false, sprite: null });
            }
        }
    }

    createHoleGraphic(x, y) {
        // Outer glow
        const glow = this.add.ellipse(x, y + 5, 130, 50, 0x000000, 0.3);
        
        // Main hole
        const hole = this.add.ellipse(x, y, 110, 42, 0x0a0000, 0.9);
        hole.setStrokeStyle(3, 0x4a0e0e);
        
        // Inner shadow
        this.add.ellipse(x, y - 3, 90, 32, 0x000000, 0.5);
        
        // Highlight
        this.add.ellipse(x, y - 8, 70, 20, 0x5a1a1a, 0.3);
    }

    createHammerCursor() {
        // Create custom hammer cursor
        if (this.textures.exists('hammer')) {
            this.hammerCursor = this.add.sprite(0, 0, 'hammer');
            this.hammerCursor.setScale(0.15);
            this.hammerCursor.setOrigin(0.2, 0.1);
            this.hammerCursor.setDepth(1000);
            this.hammerCursor.setVisible(false);
        }

        // Hide default cursor over game
        this.input.setDefaultCursor('none');
    }

    setupSpawner() {
        this.spawnEvent = this.time.addEvent({
            delay: this.spawnDelay,
            callback: this.spawnTarget,
            callbackScope: this,
            loop: true
        });

        // Difficulty ramp
        this.difficultyEvent = this.time.addEvent({
            delay: 5000,
            callback: this.increaseDifficulty,
            callbackScope: this,
            loop: true
        });
    }

    increaseDifficulty() {
        if (this.isGameOver || this.isPaused) return;
        
        this.difficulty += 0.15;
        this.spawnDelay = Math.max(500, 1200 - (this.difficulty * 80));
        this.targetDuration = Math.max(700, 1400 - (this.difficulty * 80));
        
        // Update spawn rate
        this.spawnEvent.delay = this.spawnDelay;

        // Visual feedback
        this.cameras.main.flash(100, 255, 100, 0, false);
        
        this.showFloatingText(this.scale.width / 2, 100, 'SPEED UP!', '#FFD700', 24);
    }

    setupTimer() {
        this.timerEvent = this.time.addEvent({
            delay: 1000,
            callback: this.updateGameTimer,
            callbackScope: this,
            loop: true
        });
    }

    setupInputs() {
        // Mouse/touch move
        this.input.on('pointermove', (pointer) => {
            if (this.hammerCursor) {
                this.hammerCursor.setVisible(true);
                this.hammerCursor.setPosition(pointer.x, pointer.y);
            }
        });

        // Click anywhere (miss detection)
        this.input.on('pointerdown', (pointer) => {
            if (!this.isGameOver && !this.isPaused) {
                this.animateHammer(pointer.x, pointer.y);
                
                // Check if we missed all targets
                const hitAny = this.holes.some(hole => {
                    if (hole.sprite && hole.sprite.active) {
                        const bounds = hole.sprite.getBounds();
                        return bounds.contains(pointer.x, pointer.y);
                    }
                    return false;
                });

                if (!hitAny) {
                    this.onMiss(pointer.x, pointer.y);
                }
            }
        });
    }

    spawnTarget() {
        if (this.isGameOver || this.isPaused) return;

        const availableHoles = this.holes.filter(h => !h.busy);
        if (availableHoles.length === 0) return;

        const hole = Phaser.Utils.Array.GetRandom(availableHoles);
        hole.busy = true;

        // Determine target type
        const rand = Math.random();
        let targetType, pointValue, color;
        
        if (rand < 0.1) {
            // 10% chance: Golden target (high value)
            targetType = 'golden';
            pointValue = 50;
            color = 0xFFD700;
        } else if (rand < 0.2) {
            // 10% chance: Bomb (penalty)
            targetType = 'bomb';
            pointValue = -30;
            color = 0x333333;
        } else {
            // 80% chance: Regular target
            targetType = 'regular';
            pointValue = 10;
            color = 0xff4444;
        }

        this.createTargetSprite(hole, targetType, pointValue, color);
    }

    createTargetSprite(hole, targetType, pointValue, color) {
        const container = this.add.container(hole.x, hole.y + 60);
        container.setDepth(50);
        container.targetType = targetType;
        container.pointValue = pointValue;

        // Background glow with larger radius for easier hitting
        const glow = this.add.circle(0, 0, 65, color, 0.3); // Increased from 55 to 65
        container.add(glow);

        // Pulsing glow effect
        this.tweens.add({
            targets: glow,
            scale: { from: 1, to: 1.4 }, // Increased from 1.3
            alpha: { from: 0.3, to: 0.1 },
            duration: 500,
            yoyo: true,
            repeat: -1
        });

        // Main target sprite
        let target;

        if (targetType === 'bomb') {
            // Always use fallback graphics for bombs
            target = this.add.graphics();

            // Bomb design
            target.fillStyle(0x333333);
            target.fillCircle(0, 0, 45); // Slightly larger
            target.fillStyle(0x222222);
            target.fillCircle(0, 0, 35);
            target.fillStyle(0xff0000);
            target.fillCircle(0, -25, 8);

            // Add bomb icon
            const bombIcon = this.add.text(0, 5, '💣', { fontSize: '40px' }).setOrigin(0.5);
            container.add(bombIcon);
        } else {
            // For regular and golden targets
            const randomTarget = Phaser.Math.Between(1, 2);
            const textureKey = `target${randomTarget}`;

            if (this.textures.exists(textureKey)) {
                target = this.add.sprite(0, 0, textureKey);
                const scale = 110 / Math.max(target.width, target.height); // Slightly larger
                target.setScale(scale);
            } else {
                // Fallback graphics for each type
                target = this.add.graphics();

                if (targetType === 'golden') {
                    // Golden target
                    target.fillStyle(0xFFD700);
                    target.fillCircle(0, 0, 50); // Increased from 45
                    target.fillStyle(0xFFAA00);
                    target.fillCircle(0, 0, 40); // Increased from 35
                    target.fillStyle(0xFFD700);
                    target.fillCircle(0, 0, 30); // Increased from 25

                    // Sparkle effect
                    const sparkle = this.add.text(0, 0, '⭐', { fontSize: '35px' }).setOrigin(0.5);
                    container.add(sparkle);

                    this.tweens.add({
                        targets: sparkle,
                        angle: 360,
                        duration: 2000,
                        repeat: -1
                    });
                } else {
                    // Regular target (angry face)
                    target.fillStyle(0xff4444);
                    target.fillCircle(0, 0, 50); // Increased from 45
                    target.fillStyle(0xff0000);
                    target.fillCircle(0, 0, 40); // Increased from 35
                    target.fillStyle(0xcc0000);
                    target.fillCircle(0, 0, 30); // Increased from 25

                    // Add angry emoji
                    const face = this.add.text(0, 0, '😠', { fontSize: '40px' }).setOrigin(0.5);
                    container.add(face);
                }
            }
        }

        container.add(target);

        // Make interactive with LARGER hit area - increased from 50 to 80
        const hitArea = this.add.circle(0, 0, 80, 0xffffff, 0); // Increased radius significantly
        hitArea.setInteractive({ useHandCursor: false });
        container.add(hitArea);

        // Store reference
        hole.sprite = container;

        // Pop up animation
        this.tweens.add({
            targets: container,
            y: hole.y - 30,
            duration: 150,
            ease: 'Back.easeOut',
            onComplete: () => {
                // Wobble animation
                this.tweens.add({
                    targets: container,
                    x: hole.x + Phaser.Math.Between(-5, 5), // Slightly more wobble
                    duration: 100,
                    yoyo: true,
                    repeat: -1
                });
            }
        });

        // Click handler
        hitArea.on('pointerdown', (pointer) => {
            if (!this.isGameOver && !this.isPaused) {
                this.onTargetHit(container, hole, pointer);
            }
        });

        // Auto-hide after duration
        const hideDelay = targetType === 'golden' ? this.targetDuration * 0.7 : this.targetDuration;

        this.time.delayedCall(hideDelay, () => {
            if (container && container.active) {
                this.hideTarget(container, hole, false);
            }
        });
    }

    onTargetHit(container, hole, pointer) {
        const targetType = container.targetType;
        const basePoints = container.pointValue;

        // Animate hammer
        this.animateHammer(pointer.x, pointer.y);

        if (targetType === 'bomb') {
            // Hit a bomb!
            this.onBombHit(container, hole, basePoints);
        } else {
            // Good hit!
            this.onGoodHit(container, hole, basePoints, targetType);
        }
    }

    onGoodHit(container, hole, basePoints, targetType) {
        // Update combo
        this.combo++;
        this.totalHits++;
        if (this.combo > this.maxCombo) this.maxCombo = this.combo;
        
        if (targetType === 'golden') this.goldenHits++;

        // Calculate score with combo multiplier
        const comboMultiplier = Math.min(1 + (this.combo * 0.2), 3); // Max 3x
        const points = Math.floor(basePoints * comboMultiplier);
        this.score += points;

        // Reset combo timer
        this.lastHitTime = this.time.now;

        // Play sound
        this.playHitSound();

        // Visual effects
        this.createHitEffects(container.x, container.y, points, targetType);

        // Camera effects
        if (targetType === 'golden') {
            this.cameras.main.shake(150, 0.02);
            this.cameras.main.flash(100, 255, 215, 0);
        } else {
            this.cameras.main.shake(80, 0.008);
        }

        // Update UI
        this.updateUI();

        // Hide target
        this.hideTarget(container, hole, true);
    }

    onBombHit(container, hole, points) {
        // Reset combo
        this.combo = 0;
        this.bombsHit++;
        this.score = Math.max(0, this.score + points);

        // Play bomb sound
        this.playBombSound();

        // Explosion effect
        this.createExplosion(container.x, container.y);

        // Major screen shake
        this.cameras.main.shake(300, 0.03);
        this.cameras.main.flash(200, 255, 0, 0);

        // Floating text
        this.showFloatingText(container.x, container.y - 50, points.toString(), '#FF0000', 36);
        this.showFloatingText(container.x, container.y - 90, 'COMBO LOST!', '#FF6600', 20);

        // Update UI
        this.updateUI();

        // Hide target
        this.hideTarget(container, hole, true);
    }

    onMiss(x, y) {
        // Check if game is in a valid state for miss
        const timeSinceLastHit = this.time.now - this.lastHitTime;
        
        // Only count as miss if we broke a combo
        if (this.combo > 0 && timeSinceLastHit > 300) {
            this.combo = 0;
            this.totalMisses++;
            
            // Visual feedback
            this.showFloatingText(x, y, 'MISS!', '#888888', 20);
            
            this.updateUI();
        }

        // Small impact effect regardless
        this.cameras.main.shake(30, 0.003);
    }

    createHitEffects(x, y, points, targetType) {
        // Floating score text
        const color = targetType === 'golden' ? '#FFD700' : '#00FF00';
        const comboText = this.combo > 1 ? ` x${this.combo}` : '';
        this.showFloatingText(x, y - 40, `+${points}${comboText}`, color, 28);

        // Particles
        this.createParticleExplosion(x, y, targetType);

        // Ring effect
        const ring = this.add.circle(x, y, 20, 0xffffff, 0);
        ring.setStrokeStyle(4, targetType === 'golden' ? 0xFFD700 : 0xFF4444);
        ring.setDepth(150);

        this.tweens.add({
            targets: ring,
            scale: 3,
            alpha: 0,
            duration: 300,
            onComplete: () => ring.destroy()
        });
    }

    createParticleExplosion(x, y, targetType) {
        const colors = targetType === 'golden' 
            ? [0xFFD700, 0xFFA500, 0xFFFF00] 
            : [0xFF4444, 0xFF6666, 0xFF0000];
        const particleCount = targetType === 'golden' ? 20 : 12;

        for (let i = 0; i < particleCount; i++) {
            const color = Phaser.Utils.Array.GetRandom(colors);
            const size = Phaser.Math.Between(4, 10);
            const particle = this.add.circle(x, y, size, color);
            particle.setDepth(180);

            const angle = (i / particleCount) * Math.PI * 2;
            const distance = Phaser.Math.Between(60, 120);
            const endX = x + Math.cos(angle) * distance;
            const endY = y + Math.sin(angle) * distance;

            this.tweens.add({
                targets: particle,
                x: endX,
                y: endY,
                alpha: 0,
                scale: 0,
                duration: Phaser.Math.Between(300, 500),
                ease: 'Cubic.easeOut',
                onComplete: () => particle.destroy()
            });
        }

        // Star particles for golden
        if (targetType === 'golden') {
            for (let i = 0; i < 8; i++) {
                const star = this.add.text(x, y, '✨', { fontSize: '20px' });
                star.setDepth(185);
                star.setOrigin(0.5);

                const angle = Math.random() * Math.PI * 2;
                const distance = Phaser.Math.Between(80, 150);

                this.tweens.add({
                    targets: star,
                    x: x + Math.cos(angle) * distance,
                    y: y + Math.sin(angle) * distance,
                    angle: Phaser.Math.Between(-180, 180),
                    alpha: 0,
                    duration: 600,
                    ease: 'Cubic.easeOut',
                    onComplete: () => star.destroy()
                });
            }
        }
    }

    createExplosion(x, y) {
        // Big explosion for bombs
        for (let i = 0; i < 25; i++) {
            const colors = [0xFF0000, 0xFF6600, 0xFFFF00, 0x333333];
            const color = Phaser.Utils.Array.GetRandom(colors);
            const size = Phaser.Math.Between(6, 15);
            const particle = this.add.circle(x, y, size, color);
            particle.setDepth(200);

            const angle = (i / 25) * Math.PI * 2 + Math.random() * 0.5;
            const distance = Phaser.Math.Between(80, 180);
            const endX = x + Math.cos(angle) * distance;
            const endY = y + Math.sin(angle) * distance;

            this.tweens.add({
                targets: particle,
                x: endX,
                y: endY,
                alpha: 0,
                scale: 0.2,
                duration: Phaser.Math.Between(400, 700),
                ease: 'Cubic.easeOut',
                onComplete: () => particle.destroy()
            });
        }

        // Explosion ring
        const ring = this.add.circle(x, y, 30, 0xFF6600, 0.5);
        ring.setDepth(190);

        this.tweens.add({
            targets: ring,
            scale: 4,
            alpha: 0,
            duration: 400,
            onComplete: () => ring.destroy()
        });

        // Smoke
        for (let i = 0; i < 5; i++) {
            const smoke = this.add.circle(
                x + Phaser.Math.Between(-20, 20),
                y + Phaser.Math.Between(-20, 20),
                Phaser.Math.Between(15, 30),
                0x444444,
                0.6
            );
            smoke.setDepth(195);

            this.tweens.add({
                targets: smoke,
                y: smoke.y - 100,
                alpha: 0,
                scale: 2,
                duration: 800,
                delay: i * 50,
                ease: 'Cubic.easeOut',
                onComplete: () => smoke.destroy()
            });
        }
    }

    hideTarget(container, hole, wasHit) {
        // Disable interaction
        container.each(child => {
            if (child.disableInteractive) child.disableInteractive();
        });

        if (wasHit) {
            // Quick squash and disappear
            this.tweens.add({
                targets: container,
                scaleX: 1.3,
                scaleY: 0.3,
                alpha: 0,
                duration: 100,
                onComplete: () => {
                    container.destroy();
                    hole.busy = false;
                    hole.sprite = null;
                }
            });
        } else {
            // Slow retreat
            this.tweens.add({
                targets: container,
                y: hole.y + 60,
                alpha: 0.5,
                duration: 200,
                ease: 'Back.easeIn',
                onComplete: () => {
                    container.destroy();
                    hole.busy = false;
                    hole.sprite = null;
                }
            });
        }
    }

    animateHammer(x, y) {
        if (!this.hammerCursor) return;

        // Quick swing animation
        this.tweens.add({
            targets: this.hammerCursor,
            angle: { from: -30, to: 30 },
            duration: 80,
            yoyo: true,
            ease: 'Cubic.easeOut'
        });

        // Also create impact effect at click position
        const impact = this.add.circle(x, y, 15, 0xffffff, 0.8);
        impact.setDepth(900);

        this.tweens.add({
            targets: impact,
            scale: 2,
            alpha: 0,
            duration: 150,
            onComplete: () => impact.destroy()
        });
    }

    showFloatingText(x, y, text, color, size) {
        const floatText = this.add.text(x, y, text, {
            fontSize: `${size}px`,
            fontFamily: 'Poppins',
            fill: color,
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5).setDepth(300);

        this.tweens.add({
            targets: floatText,
            y: y - 80,
            alpha: 0,
            scale: { from: 1.2, to: 0.8 },
            duration: 800,
            ease: 'Cubic.easeOut',
            onComplete: () => floatText.destroy()
        });
    }

    playHitSound() {
        if (this.cache.audio.exists('hit-sound')) {
            this.sound.play('hit-sound', { volume: 0.5 });
        }
    }

    playBombSound() {
        if (this.cache.audio.exists('bomb-sound')) {
            this.sound.play('bomb-sound', { volume: 0.7 });
        }
    }

    playBGM() {
        if (this.cache.audio.exists('whack-bgm')) {
            this.bgm = this.sound.add('whack-bgm', { volume: 0.3, loop: true });
            this.bgm.play();
        }
    }

    updateGameTimer() {
        if (this.isGameOver || this.isPaused) return;

        this.timeLeft--;
        this.updateUI();

        // Urgency effects when time is low
        if (this.timeLeft <= 10 && this.timeLeft > 0) {
            this.cameras.main.flash(100, 255, 0, 0, false, 0.1);

            if (this.timeLeft <= 5) {
                // Intense pulsing
                this.tweens.add({
                    targets: this.cameras.main,
                    zoom: 1.02,
                    duration: 100,
                    yoyo: true
                });
            }
        }

        if (this.timeLeft <= 0) {
            this.endGame();
        }
    }

    updateUI() {
        const scoreEl = document.getElementById('whack-score');
        const timerEl = document.getElementById('whack-timer');
        
        if (scoreEl) scoreEl.innerText = this.score;
        if (timerEl) timerEl.innerText = this.timeLeft;
    }

    endGame() {
        this.isGameOver = true;

        // Stop game loop events specifically, allowing new timers to be created
        if (this.spawnEvent) this.spawnEvent.destroy();
        if (this.timerEvent) this.timerEvent.destroy();
        if (this.difficultyEvent) this.difficultyEvent.destroy();

        this.input.off('pointerdown');
        this.input.off('pointermove');

        // Stop BGM
        if (this.bgm) this.bgm.stop();

        // Hide hammer cursor
        if (this.hammerCursor) this.hammerCursor.setVisible(false);
        this.input.setDefaultCursor('auto');

        // Check high score
        const highScore = parseInt(localStorage.getItem('whackHighScore') || '0');
        const isNewHighScore = this.score > highScore;
        if (isNewHighScore) {
            localStorage.setItem('whackHighScore', this.score.toString());
        }

        // Delay before showing game over
        this.time.delayedCall(500, () => {
            this.showGameOver(isNewHighScore);
        });
    }

    showGameOver(isNewHighScore) {
        const width = this.scale.width;
        const height = this.scale.height;

        // RED OVERLAY SCREEN
        const redOverlay = this.add.rectangle(0, 0, width, height, 0x8B0000, 0);
        redOverlay.setOrigin(0).setDepth(400);

        this.tweens.add({
            targets: redOverlay,
            fillAlpha: 0.95,
            duration: 800,
            ease: 'Power2',
            onComplete: () => {
                // Add subtle pulsing effect to the red screen
                this.tweens.add({
                    targets: redOverlay,
                    fillAlpha: 0.9,
                    duration: 1500,
                    yoyo: true,
                    repeat: -1
                });
            }
        });

        // Game Over container
        const container = this.add.container(width / 2, height / 2);
        container.setDepth(450);
        container.setAlpha(0);
        container.setScale(0.5);

        // Background panel with red theme
        const panel = this.add.graphics();
        panel.fillStyle(0x4a0e0e, 0.95);
        panel.fillRoundedRect(-220, -240, 440, 480, 25);
        panel.lineStyle(4, 0xD4AF37);
        panel.strokeRoundedRect(-220, -240, 440, 480, 25);

        // Add inner glow
        panel.fillStyle(0x8B0000, 0.3);
        panel.fillRoundedRect(-210, -230, 420, 460, 20);

        container.add(panel);

        // Title with red theme
        const title = this.add.text(0, -200, isNewHighScore ? '🏆 NEW HIGH SCORE! 🏆' : 'GAME OVER', {
            fontSize: isNewHighScore ? '32px' : '40px',
            fontFamily: 'Playfair Display',
            fill: isNewHighScore ? '#FFD700' : '#ff4d4d',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5);
        container.add(title);

        // Score display
        const scoreTitle = this.add.text(0, -140, 'FINAL SCORE', {
            fontSize: '24px',
            fontFamily: 'Poppins',
            fill: '#FFB6C1',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        container.add(scoreTitle);

        const scoreText = this.add.text(0, -90, this.score.toString(), {
            fontSize: '72px',
            fontFamily: 'Playfair Display',
            fill: '#FFD700',
            stroke: '#8B0000',
            strokeThickness: 4
        }).setOrigin(0.5);
        container.add(scoreText);

        // Stats with better visibility
        const stats = [
            `🎯 Targets Hit: ${this.totalHits}`,
            `🔥 Max Combo: ${this.maxCombo}x`,
            `⭐ Golden Hits: ${this.goldenHits}`,
            `💣 Bombs Hit: ${this.bombsHit}`,
            `⏱️ Accuracy: ${this.totalHits > 0 ? Math.round((this.totalHits / (this.totalHits + this.totalMisses)) * 100) : 0}%`
        ];

        stats.forEach((stat, i) => {
            const statText = this.add.text(0, -10 + (i * 35), stat, {
                fontSize: '20px',
                fontFamily: 'Poppins',
                fill: '#ffffff',
                stroke: '#000000',
                strokeThickness: 1
            }).setOrigin(0.5);
            container.add(statText);
        });

        // Buttons container
        const buttonContainer = this.add.container(0, 160);
        container.add(buttonContainer);

        // Play Again button
        const playAgainBtn = this.createRedButton(0, 0, '🔄 PLAY AGAIN', () => {
            this.cameras.main.fade(300, 0, 0, 0);
            this.time.delayedCall(300, () => {
                this.scene.restart();
            });
        });
        buttonContainer.add(playAgainBtn);

        // Back to Hub button
        const hubBtn = this.createRedButton(0, 60, '🏠 BACK TO HUB', () => {
            this.cameras.main.fade(300, 0, 0, 0);
            this.time.delayedCall(300, () => {
                // Let main.js handle game cleanup
                app.showScreen('screen-gallery');
            });
        });
        buttonContainer.add(hubBtn);

        // Animate in
        this.tweens.add({
            targets: container,
            alpha: 1,
            scale: 1,
            duration: 800,
            ease: 'Back.easeOut',
            delay: 300
        });

        // Add some floating particles on the red screen
        this.createRedScreenParticles();

        // Confetti for new high score
        if (isNewHighScore) {
            this.createConfetti();
        }
    }

    createRedButton(x, y, text, callback) {
        const btn = this.add.container(x, y);

        const bg = this.add.graphics();
        bg.fillStyle(0x800020, 1);
        bg.fillRoundedRect(-120, -25, 240, 50, 15);
        bg.lineStyle(3, 0xD4AF37);
        bg.strokeRoundedRect(-120, -25, 240, 50, 15);

        // Add glow effect
        bg.fillStyle(0xB76E79, 0.3);
        bg.fillRoundedRect(-115, -20, 230, 40, 12);

        const btnText = this.add.text(0, 0, text, {
            fontSize: '20px',
            fontFamily: 'Poppins',
            fill: '#ffffff',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 1
        }).setOrigin(0.5);

        btn.add([bg, btnText]);
        btn.setSize(240, 50);
        btn.setInteractive({ useHandCursor: true });

        btn.on('pointerover', () => {
            this.tweens.add({
                targets: btn,
                scaleX: 1.1,
                scaleY: 1.1,
                duration: 100
            });
            // Add glow effect
            bg.clear();
            bg.fillStyle(0x9B2335, 1);
            bg.fillRoundedRect(-120, -25, 240, 50, 15);
            bg.lineStyle(3, 0xFFD700);
            bg.strokeRoundedRect(-120, -25, 240, 50, 15);
        });

        btn.on('pointerout', () => {
            this.tweens.add({
                targets: btn,
                scaleX: 1,
                scaleY: 1,
                duration: 100
            });
            // Reset glow effect
            bg.clear();
            bg.fillStyle(0x800020, 1);
            bg.fillRoundedRect(-120, -25, 240, 50, 15);
            bg.lineStyle(3, 0xD4AF37);
            bg.strokeRoundedRect(-120, -25, 240, 50, 15);
        });

        btn.on('pointerdown', () => {
            this.cameras.main.shake(100, 0.01);
            callback();
        });

        return btn;
    }

    createRedScreenParticles() {
        // Create floating particles on the red screen
        for (let i = 0; i < 30; i++) {
            const x = Phaser.Math.Between(0, this.scale.width);
            const y = Phaser.Math.Between(0, this.scale.height);
            const size = Phaser.Math.Between(3, 8);
            const colors = [0xFF0000, 0xFF6347, 0xFF4500, 0x8B0000];
            const color = Phaser.Utils.Array.GetRandom(colors);

            const particle = this.add.circle(x, y, size, color, 0.3);
            particle.setDepth(440);

            // Slow floating animation
            this.tweens.add({
                targets: particle,
                y: y - Phaser.Math.Between(100, 200),
                alpha: 0,
                duration: Phaser.Math.Between(4000, 6000),
                repeat: -1,
                delay: Phaser.Math.Between(0, 2000),
                onRepeat: () => {
                    particle.x = Phaser.Math.Between(0, this.scale.width);
                    particle.y = this.scale.height + 20;
                    particle.alpha = 0.3;
                }
            });
        }
    }

    createButton(x, y, text, callback) {
        const btn = this.add.container(x, y);

        const bg = this.add.graphics();
        bg.fillStyle(0x800020, 1);
        bg.fillRoundedRect(-100, -20, 200, 40, 10);
        bg.lineStyle(2, 0xD4AF37);
        bg.strokeRoundedRect(-100, -20, 200, 40, 10);

        const btnText = this.add.text(0, 0, text, {
            fontSize: '18px',
            fontFamily: 'Poppins',
            fill: '#ffffff'
        }).setOrigin(0.5);

        btn.add([bg, btnText]);
        btn.setSize(200, 40);
        btn.setInteractive({ useHandCursor: true });

        btn.on('pointerover', () => {
            this.tweens.add({
                targets: btn,
                scaleX: 1.1,
                scaleY: 1.1,
                duration: 100
            });
        });

        btn.on('pointerout', () => {
            this.tweens.add({
                targets: btn,
                scaleX: 1,
                scaleY: 1,
                duration: 100
            });
        });

        btn.on('pointerdown', callback);

        return btn;
    }

    createConfetti() {
        const colors = [0xFF0000, 0x00FF00, 0x0000FF, 0xFFFF00, 0xFF00FF, 0x00FFFF, 0xFFD700];
        
        for (let i = 0; i < 100; i++) {
            this.time.delayedCall(i * 20, () => {
                const x = Phaser.Math.Between(0, this.scale.width);
                const color = Phaser.Utils.Array.GetRandom(colors);
                const size = Phaser.Math.Between(5, 12);
                
                const confetti = this.add.rectangle(x, -20, size, size * 2, color);
                confetti.setDepth(500);
                confetti.setAngle(Phaser.Math.Between(0, 360));

                this.tweens.add({
                    targets: confetti,
                    y: this.scale.height + 50,
                    angle: confetti.angle + Phaser.Math.Between(-360, 360),
                    x: x + Phaser.Math.Between(-100, 100),
                    duration: Phaser.Math.Between(2000, 4000),
                    ease: 'Cubic.easeIn',
                    onComplete: () => confetti.destroy()
                });
            });
        }
    }
}

// ==================== INITIALIZATION ====================
function initWhackGame() {
    // Destroy previous instance
    if (whackGame) {
        try {
            whackGame.destroy(true);
        } catch (e) {
            console.warn("Error destroying previous game:", e);
        }
        whackGame = null;
    }

    const container = document.getElementById('whack-game-container');
    if (!container) {
        console.error("Game container not found!");
        return;
    }

    // Clear container
    container.innerHTML = '';

    const config = {
        type: Phaser.AUTO,
        parent: 'whack-game-container',
        width: 800,
        height: 600,
        transparent: true,
        scene: [BootScene, MenuScene, WhackScene],
        scale: {
            mode: Phaser.Scale.FIT,
            autoCenter: Phaser.Scale.CENTER_BOTH
        },
        audio: {
            disableWebAudio: false
        }
    };

    try {
        whackGame = new Phaser.Game(config);
        console.log("🎮 Whack-a-Mole game initialized!");
    } catch (e) {
        console.error("Error initializing game:", e);
        container.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:center;height:100%;color:white;font-size:20px;text-align:center;padding:20px;">
                Game failed to load.<br>Please refresh the page.
            </div>
        `;
    }
}

// Cleanup function
function destroyWhackGame() {
    if (whackGame) {
        whackGame.destroy(true);
        whackGame = null;
    }
}