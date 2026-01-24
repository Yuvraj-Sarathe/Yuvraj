let whackGame;

class WhackScene extends Phaser.Scene {
    constructor() {
        super({ key: 'WhackScene' });
        this.score = 0;
        this.timeLeft = 30;
        this.isGameOver = false;
        this.holes = [];
        this.audioUnlocked = false;
        this.fallbackAudio = null;
    }

    preload() {
        // Batch load all assets
        this.load.image('target1', 'assets/images/whack/target1.png');
        this.load.image('target2', 'assets/images/whack/target2.png');
        this.load.image('hammer', 'assets/images/whack/hammer.png');
        this.load.image('hit-effect', 'assets/images/whack/hit.png');
        this.load.audio('hit-sound', 'assets/audio/sfx/hit.mp3');
    }

    create() {
        this.setupAudio();
        this.setupBackground();
        this.setupGrid();
        this.setupInput();
        this.setupUI();
        this.startSpawner();
    }

    setupAudio() {
        // Pre-create fallback audio for better performance
        try {
            this.fallbackAudio = new Audio('assets/audio/sfx/hit.mp3');
            this.fallbackAudio.volume = 0.5;
            this.fallbackAudio.load();
        } catch (e) {
            console.warn('Fallback audio not available');
        }

        // One-time audio unlock
        const unlockAudio = () => {
            if (this.sound?.context?.state === 'suspended') {
                this.sound.context.resume();
            }
            this.audioUnlocked = true;
            this.input.off('pointerdown', unlockAudio);
        };
        
        this.input.once('pointerdown', unlockAudio);
    }

    setupBackground() {
        if (this.textures.exists('game-bg')) {
            const bg = this.add.image(this.scale.width / 2, this.scale.height / 2, 'game-bg');
            const scale = Math.max(this.scale.width / bg.width, this.scale.height / bg.height);
            bg.setScale(scale);
        } else {
            this.cameras.main.setBackgroundColor('#2c0000');
        }
    }

    setupGrid() {
        const { width, height } = this.scale;
        const config = {
            startX: width * 0.2,
            startY: height * 0.3,
            stepX: width * 0.3,
            stepY: height * 0.2,
            rows: 3,
            cols: 3
        };

        for (let row = 0; row < config.rows; row++) {
            for (let col = 0; col < config.cols; col++) {
                const x = config.startX + col * config.stepX;
                const y = config.startY + row * config.stepY;
                
                this.holes.push({ x, y, busy: false });
                this.add.ellipse(x, y, 100, 40, 0x000000, 0.5);
            }
        }
    }

    setupInput() {
        this.input.on('pointerdown', ({ x, y }) => this.showHammer(x, y));
    }

    setupUI() {
        this.timerText = this.add.text(this.scale.width / 2, 50, 'Time: 30', {
            fontSize: '32px',
            fontFamily: 'Courier',
            color: '#ffffff',
            stroke: '#000',
            strokeThickness: 4
        }).setOrigin(0.5);

        this.time.addEvent({
            delay: 1000,
            callback: this.updateTimer,
            callbackScope: this,
            loop: true
        });
    }

    startSpawner() {
        this.time.addEvent({
            delay: 700,
            callback: this.spawnTarget,
            callbackScope: this,
            loop: true
        });
    }

    spawnTarget() {
        if (this.isGameOver) return;

        const availableHoles = this.holes.filter(h => !h.busy);
        if (!availableHoles.length) return;

        // Select random hole
        const hole = Phaser.Utils.Array.GetRandom(availableHoles);
        hole.busy = true;

        // Create target
        const key = Math.random() > 0.5 ? 'target1' : 'target2';
        const target = this.add.sprite(hole.x, hole.y + 20, key);
        
        const finalScale = 130 / target.width;
        target.setScale(0).setInteractive({ useHandCursor: true });
        target.setData('hole', hole);

        // Pop up animation
        this.tweens.add({
            targets: target,
            scale: finalScale,
            y: hole.y - 30,
            duration: 100,
            ease: 'Back.easeOut'
        });

        // Click handler
        target.once('pointerdown', () => this.whack(target, hole));

        // Auto-hide timer
        this.time.delayedCall(900, () => this.hideTarget(target, hole));
    }

    hideTarget(target, hole) {
        if (!target.active) return;

        this.tweens.add({
            targets: target,
            scale: 0,
            y: hole.y + 50,
            duration: 100,
            onComplete: () => {
                target.destroy();
                hole.busy = false;
            }
        });
    }

    whack(target, hole) {
        if (this.isGameOver || !target.active) return;

        // Update score
        this.score += 10;
        this.updateScoreDisplay();

        // Audio & Visual feedback
        this.playHitSound();
        this.showImpactEffects(target.x, target.y);

        // Disable and animate death
        target.disableInteractive();
        
        this.tweens.add({
            targets: target,
            y: target.y + 200,
            x: target.x + Phaser.Math.Between(-100, 100),
            angle: 360,
            scale: 0,
            duration: 300,
            ease: 'Power2',
            onComplete: () => {
                target.destroy();
                hole.busy = false;
            }
        });
    }

    showHammer(x, y) {
        if (!this.textures.exists('hammer')) return;

        const hammer = this.add.sprite(x + 50, y - 50, 'hammer')
            .setDepth(200)
            .setOrigin(0.5, 1)
            .setAngle(-45);
        
        hammer.setScale(120 / hammer.width);

        this.tweens.add({
            targets: hammer,
            angle: 45,
            duration: 50,
            yoyo: true,
            ease: 'Back.easeIn',
            onComplete: () => hammer.destroy()
        });
    }

    showImpactEffects(x, y) {
        // Camera effects
        this.cameras.main.shake(150, 0.01);
        this.cameras.main.flash(100, 150, 0, 0);

        // Hammer swing
        this.showHammer(x, y);

        // Hit explosion
        if (!this.textures.exists('hit-effect')) return;

        const hit = this.add.image(x, y, 'hit-effect')
            .setDepth(150)
            .setScale(0.2);

        this.tweens.add({
            targets: hit,
            scale: 1,
            alpha: 0,
            angle: 90,
            duration: 200,
            onComplete: () => hit.destroy()
        });
    }

    playHitSound() {
        try {
            if (this.cache.audio.exists('hit-sound')) {
                this.sound.play('hit-sound', { volume: 0.5 });
                return;
            }
        } catch (e) {
        }
        
        this.playFallbackSound();
    }

    playFallbackSound() {
        if (!this.fallbackAudio) return;
        
        try {
            this.fallbackAudio.currentTime = 0;
            this.fallbackAudio.play().catch(() => {});
        } catch (e) {
            // Silently fail
        }
    }

    updateScoreDisplay() {
        const scoreEl = document.getElementById('whack-score');
        if (scoreEl) scoreEl.textContent = this.score;
    }

    updateTimer() {
        if (this.isGameOver) return;
        
        this.timeLeft--;
        this.timerText.setText(`Time: ${this.timeLeft}`);
        
        if (this.timeLeft <= 0) this.endGame();
    }

    endGame() {
        this.isGameOver = true;

        // Overlay
        this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x000000, 0.8)
            .setOrigin(0)
            .setDepth(300);

        // Game over text
        this.add.text(
            this.scale.width / 2,
            this.scale.height / 2,
            `GAME OVER\nScore: ${this.score}`,
            {
                fontSize: '40px',
                fontFamily: 'Courier',
                color: '#d4af37',
                align: 'center'
            }
        ).setOrigin(0.5).setDepth(301);
    }
}

function initWhackGame() {
    whackGame?.destroy(true);

    const config = {
        type: Phaser.AUTO,
        parent: 'whack-game-container',
        width: 500,
        height: window.innerHeight,
        transparent: true,
        scene: WhackScene,
        scale: {
            mode: Phaser.Scale.FIT,
            autoCenter: Phaser.Scale.CENTER_BOTH
        },
        audio: {
            disableWebAudio: false
        }
    };

    whackGame = new Phaser.Game(config);
}