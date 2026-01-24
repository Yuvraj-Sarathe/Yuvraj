const app = {
    currentGame: null,
    isMobile: /iPhone|iPad|iPod|Android/i.test(navigator.userAgent),
    audioEnabled: false,
    
    init: () => {
        console.log("🎉 Birthday App Initializing...");
        
        // Check mobile device
        app.detectMobile();
        
        // Preload critical assets
        app.preloadAssets();
        
        // Initialize audio
        app.initAudio();
        
        // Show loading screen then gallery
        setTimeout(() => {
            app.hideLoadingScreen();
            app.showScreen('screen-gallery');
        }, 1500);
        
        // Add keyboard navigation
        app.setupKeyboardControls();
    },
    
    detectMobile: () => {
        const userAgent = navigator.userAgent.toLowerCase();
        app.isMobile = /iphone|ipad|ipod|android/.test(userAgent);
        console.log(`📱 Mobile device: ${app.isMobile}`);
    },
    
    preloadAssets: () => {
        // Preload critical images
        const criticalImages = [
            'assets/images/whack/bg.jpg',
            'assets/images/whack/target1.png',
            'assets/images/whack/target2.png'
        ];
        
        criticalImages.forEach(src => {
            const img = new Image();
            img.src = src;
        });
    },
    
    initAudio: () => {
        // Initialize audio context on user interaction
        const enableAudio = () => {
            if (!app.audioEnabled) {
                app.audioEnabled = true;
                console.log("🔊 Audio enabled");
            }
        };

        // Listen for any user interaction to enable audio
        document.addEventListener('click', enableAudio, { once: true });
        document.addEventListener('touchstart', enableAudio, { once: true });
        document.addEventListener('keydown', enableAudio, { once: true });
    },
    
    hideLoadingScreen: () => {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            gsap.to(loadingScreen, {
                opacity: 0,
                duration: 0.5,
                onComplete: () => {
                    loadingScreen.style.display = 'none';
                }
            });
        }
    },
    
    showScreen: (screenId) => {
        // Store previous screen
        const previousScreen = document.querySelector('.screen.active');
        
        // Hide all screens
        document.querySelectorAll('.screen').forEach(el => {
            el.classList.remove('active');
            el.classList.add('hidden');
        });
        
        // Pause any running game
        if (app.currentGame && previousScreen) {
            app.pauseGame(previousScreen.id);
        }
        
        // Show the target screen
        const target = document.getElementById(screenId);
        target.classList.remove('hidden');
        
        // Small delay to ensure CSS transition works
        requestAnimationFrame(() => {
            target.classList.add('active');
            
            // Start appropriate game
            setTimeout(() => {
                app.startGame(screenId);
            }, 100);
        });
        
        // Play screen-specific audio
        app.playScreenAudio(screenId);
        
        console.log(`🔄 Switching to screen: ${screenId}`);
    },
    
    startGame: (screenId) => {
        switch(screenId) {
            case 'screen-whack':
                console.log("🎮 Starting Whack Game...");
                if (typeof initWhackGame === 'function') {
                    app.currentGame = 'whack';
                    initWhackGame();
                }
                break;
                
            case 'screen-odm':
                console.log("🎮 Starting ODM Game...");
                if (typeof initODMGame === 'function') {
                    app.currentGame = 'odm';
                    initODMGame();
                }
                break;
                
            case 'screen-final':
                console.log("💌 Showing Final Message...");
                if (typeof showFinalMessage === 'function') {
                    showFinalMessage();
                }
                break;
        }
    },
    
    pauseGame: (screenId) => {
        switch(screenId) {
            case 'screen-whack':
                if (whackGame && !whackGame.scene.isPaused) {
                    whackGame.scene.pause();
                }
                break;
                
            case 'screen-odm':
                if (odmGame && !odmGame.scene.isPaused) {
                    odmGame.scene.pause();
                }
                break;
        }
    },
    
    playScreenAudio: (screenId) => {
        if (!app.audioEnabled) return;
        
        // Stop all audio first
        ['bgm-whack', 'bgm-odm', 'bgm-final'].forEach(id => {
            const audio = document.getElementById(id);
            if (audio) {
                audio.pause();
                audio.currentTime = 0;
            }
        });
        
        // Play new audio
        const audioMap = {
            'screen-whack': 'bgm-whack',
            'screen-odm': 'bgm-odm',
            'screen-final': 'bgm-final'
        };
        
        const audioId = audioMap[screenId];
        if (audioId) {
            const audio = document.getElementById(audioId);
            if (audio) {
                audio.volume = 0.3;
                audio.play().catch(e => console.log("Audio play failed:", e));
            }
        }
    },
    
    setupKeyboardControls: () => {
        document.addEventListener('keydown', (e) => {
            // Escape key to go back
            if (e.key === 'Escape') {
                const activeScreen = document.querySelector('.screen.active');
                if (activeScreen && activeScreen.id !== 'screen-gallery') {
                    app.showScreen('screen-gallery');
                }
            }
            
            // Number keys for quick navigation (1-4)
            if (e.key >= '1' && e.key <= '4') {
                const screens = ['screen-gallery', 'screen-whack', 'screen-odm', 'screen-final'];
                const index = parseInt(e.key) - 1;
                if (screens[index]) {
                    app.showScreen(screens[index]);
                }
            }
        });
    },
    
    // Utility function to show notifications
    showNotification: (message, duration = 3000) => {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--accent);
            color: #1a1a1a;
            padding: 15px 25px;
            border-radius: 10px;
            z-index: 10000;
            font-weight: bold;
            transform: translateX(120%);
            transition: transform 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 10);
        
        // Animate out and remove
        setTimeout(() => {
            notification.style.transform = 'translateX(120%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, duration);
    }
};

// Start the app when the browser is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', app.init);
} else {
    app.init();
}