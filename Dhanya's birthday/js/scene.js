/**
 * Interactive AOT Scene for Dhanya's Birthday
 */

class ParallaxScene {
    constructor() {
        this.isActive = false;
        this.roseInterval = null;
        this.bgm = null;
        this.audioPlaying = false;
        
        this.characterMessages = {
            levi: {
                avatar: '🗡️',
                messages: [
                    `<span style="color: #e74c3c; font-weight: bold;">Dhanya</span>, even someone as busy as me took time to wish you...`,
                    `Happy Birthday. 🎂`,
                    `Your determination reminds me of the Survey Corps' finest soldiers.`,
                    `Now stop reading this and go enjoy your cake. That's an order. 💪`
                ]
            },
            eren: {
                avatar: '⚔️',
                messages: [
                    `<span style="color: #e74c3c; font-weight: bold;">DHANYA!</span>`,
                    `On this day, you were born into this world... and that's pretty amazing! 🌍`,
                    `Happy Birthday! May your freedom be as vast as the ocean beyond the walls!`,
                    `Keep fighting for your dreams! SHINZOU WO SASAGEYO! 💚`
                ]
            }
        };
        
        this.petalEmojis = ['🌹', '🥀', '💮', '🌸', '🏵️'];
    }
    
    init() {
        if (this.isActive) return;
        this.isActive = true;
        
        this.setupEventListeners();
        this.startRoseFall();
        this.addAmbientParticles();
        this.animateEntrance();
    }
    
    setupEventListeners() {
        // Parallax effect
        const container = document.querySelector('.parallax-container');
        if (container) {
            container.addEventListener('mousemove', (e) => this.handleParallax(e));
        }
        
        // Character clicks
        document.querySelectorAll('.character').forEach(char => {
            char.addEventListener('click', (e) => this.handleCharacterClick(e));
        });
        
        // Close bubble
        const closeBtn = document.querySelector('.bubble-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closeSpeechBubble());
        }
        
        // Audio toggle
        const audioToggle = document.getElementById('scene-audio-toggle');
        if (audioToggle) {
            audioToggle.addEventListener('click', () => this.toggleAudio());
        }
    }
    
    handleParallax(e) {
        if (!this.isActive) return;
        
        const layers = document.querySelectorAll('.parallax-layer');
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        
        const moveX = (e.clientX - centerX) / centerX;
        const moveY = (e.clientY - centerY) / centerY;
        
        layers.forEach(layer => {
            const speed = parseFloat(layer.dataset.speed) || 0.1;
            const x = moveX * speed * 50;
            const y = moveY * speed * 30;
            
            layer.style.transform = `translate(${x}px, ${y}px)`;
        });
    }
    
    handleCharacterClick(e) {
        const character = e.currentTarget;
        const charId = character.dataset.character;
        const charData = this.characterMessages[charId];
        
        if (!charData) return;
        
        this.createClickParticles(e.clientX, e.clientY);
        this.showSpeechBubble(charData);
    }
    
    showSpeechBubble(charData) {
        const bubble = document.getElementById('speech-bubble');
        const avatar = bubble.querySelector('.bubble-avatar');
        const textContainer = bubble.querySelector('.bubble-text');
        
        avatar.textContent = charData.avatar;
        
        // Show overlay
        let overlay = document.querySelector('.scene-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'scene-overlay';
            document.getElementById('scene-screen').appendChild(overlay);
            overlay.addEventListener('click', () => this.closeSpeechBubble());
        }
        overlay.classList.add('active');
        
        bubble.classList.add('active');
        
        // Typewriter effect
        const allText = charData.messages.join('<br><br>');
        this.typewriterEffect(textContainer, allText);
    }
    
    typewriterEffect(element, html) {
        element.innerHTML = html;
        element.style.clipPath = 'inset(0 100% 0 0)';
        
        const duration = 3000;
        const startTime = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeProgress = 1 - Math.pow(1 - progress, 3);
            const clipValue = 100 - (easeProgress * 100);
            
            element.style.clipPath = `inset(0 ${clipValue}% 0 0)`;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                element.style.clipPath = 'none';
            }
        };
        
        requestAnimationFrame(animate);
    }
    
    closeSpeechBubble() {
        document.getElementById('speech-bubble')?.classList.remove('active');
        document.querySelector('.scene-overlay')?.classList.remove('active');
    }
    
    startRoseFall() {
        if (this.roseInterval) return;
        
        this.roseInterval = setInterval(() => {
            this.createRose();
        }, 2000);
    }
    
    createRose() {
        const container = document.getElementById('roses-container');
        if (!container) return;
        
        const rose = document.createElement('div');
        rose.className = 'rose-petal';
        rose.textContent = this.petalEmojis[Math.floor(Math.random() * this.petalEmojis.length)];
        
        const startX = Math.random() * 100;
        const duration = 8 + Math.random() * 6;
        
        rose.style.cssText = `
            left: ${startX}%;
            animation-duration: ${duration}s;
        `;
        
        container.appendChild(rose);
        
        setTimeout(() => rose.remove(), duration * 1000);
    }
    
    addAmbientParticles() {
        const particles = ['✨', '⭐', '💫', '🌟'];
        
        setInterval(() => {
            if (!this.isActive) return;
            
            const container = document.getElementById('particles-container');
            if (!container) return;
            
            const particle = document.createElement('div');
            particle.className = 'particle ambient';
            particle.textContent = particles[Math.floor(Math.random() * particles.length)];
            particle.style.cssText = `
                left: ${Math.random() * 100}%;
                bottom: ${Math.random() * 30}%;
                font-size: ${0.5 + Math.random() * 1}rem;
                animation-duration: ${3 + Math.random() * 2}s;
            `;
            
            container.appendChild(particle);
            
            setTimeout(() => particle.remove(), 5000);
        }, 1000);
    }
    
    createClickParticles(x, y) {
        const container = document.getElementById('particles-container');
        if (!container) return;
        
        const particles = ['✨', '💖', '⭐', '🌹', '💫'];
        
        for (let i = 0; i < 8; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle click';
            particle.textContent = particles[Math.floor(Math.random() * particles.length)];
            
            const angle = (i / 8) * Math.PI * 2;
            const velocity = 50 + Math.random() * 50;
            const endX = x + Math.cos(angle) * velocity;
            const endY = y + Math.sin(angle) * velocity;
            
            particle.style.cssText = `
                left: ${x}px;
                top: ${y}px;
                font-size: ${1 + Math.random() * 0.5}rem;
            `;
            
            container.appendChild(particle);
            
            particle.animate([
                { transform: 'translate(-50%, -50%) scale(0)', opacity: 1 },
                { transform: `translate(${endX - x}px, ${endY - y}px) scale(1.5)`, opacity: 0 }
            ], { duration: 800, easing: 'ease-out' });
            
            setTimeout(() => particle.remove(), 800);
        }
    }
    
    animateEntrance() {
        document.querySelectorAll('.character').forEach((char, index) => {
            char.style.opacity = '0';
            char.style.transform = 'translateY(50px)';
            
            setTimeout(() => {
                char.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
                char.style.opacity = '1';
                char.style.transform = 'translateY(0)';
            }, 500 + index * 300);
        });
    }
    
    toggleAudio() {
        if (!this.bgm && typeof Howl !== 'undefined') {
            this.bgm = new Howl({
                src: ['assets/audio/bgm/bgm-main.mp3'],
                loop: true,
                volume: 0.3
            });
        }
        
        if (this.bgm) {
            if (this.audioPlaying) {
                this.bgm.pause();
                this.audioPlaying = false;
            } else {
                this.bgm.play();
                this.audioPlaying = true;
            }
            
            const toggle = document.getElementById('scene-audio-toggle');
            if (toggle) {
                toggle.textContent = this.audioPlaying ? '🔊' : '🔇';
            }
        }
    }
    
    destroy() {
        this.isActive = false;
        
        if (this.roseInterval) {
            clearInterval(this.roseInterval);
            this.roseInterval = null;
        }
        
        if (this.bgm) {
            this.bgm.stop();
        }
        
        const containers = ['roses-container', 'particles-container'];
        containers.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.innerHTML = '';
        });
        
        this.closeSpeechBubble();
    }
}

window.ParallaxScene = ParallaxScene;