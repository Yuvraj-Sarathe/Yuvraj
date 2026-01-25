var app = {
    currentGame: null,
    
    init: () => {
        setTimeout(() => {
            app.hideLoadingScreen();
            app.showScreen('screen-gallery');
        }, 1500);
    },
    
    hideLoadingScreen: () => {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 500);
        }
    },
    
    showScreen: (screenId) => {
        // Clean up any active games before switching screens
        if (typeof destroyWhackGame === 'function') {
            destroyWhackGame();
        }
        if (typeof destroyODMGame === 'function') {
            destroyODMGame();
        }

        // Add smooth transition effect
        document.querySelectorAll('.screen').forEach(el => {
            el.classList.remove('active');
            setTimeout(() => {
                el.classList.add('hidden');
            }, 300);
        });

        const target = document.getElementById(screenId);
        target.classList.remove('hidden');

        requestAnimationFrame(() => {
            target.classList.add('active');

            // Initialize game when screen is shown
            if (screenId === 'screen-whack') {
                target.style.opacity = '0';
                setTimeout(() => {
                    target.style.opacity = '1';
                    if (typeof initWhackGame === 'function') {
                        initWhackGame();
                    }
                }, 100);
            } else if (screenId === 'screen-odm') {
                target.style.opacity = '0';
                setTimeout(() => {
                    target.style.opacity = '1';
                    if (typeof initODMGame === 'function') {
                        initODMGame();
                    }
                }, 100);
            } else if (screenId === 'screen-final') {
                target.style.opacity = '0';
                setTimeout(() => {
                    target.style.opacity = '1';
                    showFinalMessage();
                }, 100);
            } else if (screenId === 'screen-gallery') {
                target.style.opacity = '0';
                setTimeout(() => {
                    target.style.opacity = '1';
                    if (typeof gallery !== 'undefined' && gallery.init) {
                        gallery.init();
                    }
                }, 100);
            }
        });
    }
};

function showFinalMessage() {
    const text = "Happy Birthday Dhanya! 🎂\n\nOn this special day, I want you to know how much you mean to me. Your smile lights up every room, and your kindness touches everyone around you.\n\nMay this year bring you endless joy, amazing adventures, and all the happiness you deserve. Here's to another year of wonderful memories together!\n\nThank you for being such an incredible person. Wishing you the best birthday ever!";
    
    const typewriterEl = document.getElementById('typewriter-text');
    if (!typewriterEl) return;
    
    typewriterEl.textContent = '';
    let index = 0;
    
    function typeWriter() {
        if (index < text.length) {
            typewriterEl.textContent += text.charAt(index);
            index++;
            setTimeout(typeWriter, 30);
        }
    }
    
    typeWriter();
    
    // Play final BGM if available
    const finalBGM = document.getElementById('bgm-final');
    if (finalBGM) {
        finalBGM.play().catch(e => console.log('Audio play failed:', e));
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', app.init);
} else {
    app.init();
}