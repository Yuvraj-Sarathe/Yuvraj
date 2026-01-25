/**
 * ATTACK ON TITAN - GIFT CATCH
 * Uses Gyroscope for movement!
 */

let odmGame = null;

class ODMGameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'ODMGameScene' });
    }

    preload() {
        // Load assets (using placeholders if you don't have them yet)
        this.load.image('player', 'https://placehold.co/60x80/000000/FFF?text=Levi'); 
        this.load.image('gift-regular', 'https://placehold.co/40x40/FF0000/FFF?text=Gift');
        this.load.image('gift-rare', 'https://placehold.co/40x40/FFD700/FFF?text=Rare');
        this.load.image('odm-bg', 'https://placehold.co/800x600/1a1a2e/FFF?text=Wall+Maria');
        
        // Audio
        this.load.audio('catch', 'assets/audio/sfx/catch.mp3');
    }

    create() {
        this.score = 0;
        this.giftsCaught = 0;
        this.winningScore = 20; // Catch 20 gifts to win
        this.isGameOver = false;
        
        // 1. Background
        const bg = this.add.image(this.scale.width/2, this.scale.height/2, 'odm-bg');
        bg.setDisplaySize(this.scale.width, this.scale.height);
        bg.setAlpha(0.5);

        // 2. Player (Levi/Eren)
        this.player = this.add.sprite(this.scale.width/2, this.scale.height - 100, 'player');
        this.physics.add.existing(this.player);
        this.player.body.setCollideWorldBounds(true);
        this.player.body.setImmovable(true);
        
        // 3. Gyroscope / Keyboard Controls
        this.cursors = this.input.keyboard.createCursorKeys();
        
        // Setup Device Orientation (Tilt)
        if (window.DeviceOrientationEvent) {
            window.addEventListener('deviceorientation', this.handleOrientation.bind(this));
        }

        // 4. Gift Spawner
        this.time.addEvent({
            delay: 1000,
            callback: this.spawnGift,
            callbackScope: this,
            loop: true
        });

        // 5. Physics Group for Gifts
        this.gifts = this.physics.add.group();
        
        // Collision Detection
        this.physics.add.overlap(this.player, this.gifts, this.catchGift, null, this);
        
        // Score Text is handled by HTML UI, but let's add an in-game indicator too
        this.add.text(10, 10, 'Tilt phone to move!', { fontFamily: 'Poppins', fontSize: '14px' });
    }

    handleOrientation(event) {
        if (!this.player.body) return;
        
        // Gamma is the left-to-right tilt (-90 to 90)
        const tilt = event.gamma; 
        
        if (tilt) {
            // Sensitivity adjustment
            this.player.body.setVelocityX(tilt * 10);
        }
    }

    update() {
        // Fallback to keyboard if no gyro
        if (this.cursors.left.isDown) {
            this.player.body.setVelocityX(-300);
        } else if (this.cursors.right.isDown) {
            this.player.body.setVelocityX(300);
        } else if (!window.DeviceOrientationEvent) {
            this.player.body.setVelocityX(0);
        }

        // Rotate player slightly based on movement
        this.player.setRotation(this.player.body.velocity.x * 0.001);
    }

    spawnGift() {
        if (this.isGameOver) return;

        const x = Phaser.Math.Between(30, this.scale.width - 30);
        const type = Math.random() > 0.8 ? 'gift-rare' : 'gift-regular';
        
        const gift = this.gifts.create(x, -50, type);
        gift.setVelocityY(Phaser.Math.Between(150, 300)); // Falling speed
        gift.setAngularVelocity(Phaser.Math.Between(-100, 100)); // Spin
        gift.giftType = type;
        
        // Destroy if it falls off screen
        this.time.addEvent({
            delay: 5000,
            callback: () => { if(gift.active) gift.destroy(); }
        });
    }

    catchGift(player, gift) {
        gift.destroy();
        
        // Update Score
        const points = gift.giftType === 'gift-rare' ? 50 : 10;
        this.score += points;
        this.giftsCaught++;
        
        // Update HTML
        document.getElementById('odm-score').innerText = this.score;
        document.getElementById('gift-count').innerText = this.giftsCaught;

        // Visual Pop
        this.tweens.add({
            targets: this.player,
            scale: 1.2,
            duration: 50,
            yoyo: true
        });

        if (this.giftsCaught >= this.winningScore) {
            this.winGame();
        }
    }

    winGame() {
        this.isGameOver = true;
        this.physics.pause();
        
        const width = this.scale.width;
        const height = this.scale.height;

        this.add.rectangle(0, 0, width, height, 0x000000, 0.7).setOrigin(0);
        this.add.text(width/2, height/2, 'YOU WIN!', {
            fontSize: '40px',
            color: '#FFD700',
            fontFamily: 'Impact'
        }).setOrigin(0.5);
    }
}

function initODMGame() {
    if (odmGame) odmGame.destroy(true);

    const config = {
        type: Phaser.AUTO,
        parent: 'odm-game-container',
        width: window.innerWidth > 500 ? 500 : window.innerWidth,
        height: window.innerHeight * 0.7,
        transparent: true,
        physics: {
            default: 'arcade',
            arcade: { debug: false }
        },
        scene: ODMGameScene
    };

    odmGame = new Phaser.Game(config);
}

function destroyODMGame() {
    if (odmGame) {
        odmGame.destroy(true);
        odmGame = null;
    }
}