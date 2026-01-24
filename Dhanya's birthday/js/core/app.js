/**
 * Main Application - Birthday Website
 */

class BirthdayApp {
  constructor() {
    this.isStarted = false;
    this.gallery = null;
    this.cardViewer = null;
    
    this.elements = {
      startOverlay: document.getElementById('startOverlay'),
      mainPage: document.getElementById('mainPage'),
      audioToggle: document.getElementById('audioToggle'),
      particles: document.getElementById('particles')
    };
  }

  /**
   * Initialize the application
   */
  init() {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.setup());
    } else {
      this.setup();
    }
  }

  /**
   * Setup application
   */
  setup() {
    // Initialize audio manager
    if (window.audioManager) {
      window.audioManager.init();
    }

    // Setup start overlay
    this.setupStartOverlay();
    
    // Setup audio toggle
    this.setupAudioToggle();
    
    // Create particles
    this.createParticles();
    
    // Initialize components
    this.initComponents();
  }

  /**
   * Setup start overlay
   */
  setupStartOverlay() {
    const overlay = this.elements.startOverlay;
    if (!overlay) return;

    const startHandler = () => {
      if (this.isStarted) return;
      this.isStarted = true;

      // Play click sound
      if (window.audioManager) {
        window.audioManager.playSfx('click');
      }

      // Hide overlay with animation
      if (typeof gsap !== 'undefined') {
        gsap.to(overlay, {
          opacity: 0,
          duration: 0.8,
          ease: 'power2.inOut',
          onComplete: () => {
            overlay.classList.add('hidden');
            this.onStart();
          }
        });
      } else {
        overlay.classList.add('hidden');
        this.onStart();
      }
    };

    overlay.addEventListener('click', startHandler);
    overlay.addEventListener('touchstart', startHandler, { passive: true });
  }

  /**
   * Called when user starts the experience
   */
  onStart() {
    // Start background music
    if (window.audioManager) {
      window.audioManager.playBgm('main');
    }

    // Animate gallery entrance
    if (this.gallery) {
      this.gallery.animateEntrance();
    }

    // Animate hub entrance
    this.animateHubEntrance();
  }

  /**
   * Initialize UI components
   */
  initComponents() {
    // Initialize gallery
    this.gallery = new Gallery('#photoGallery', PHOTOS_DATA);
    this.gallery.init();
    window.gallery = this.gallery;

    // Initialize card viewer
    this.cardViewer = new CardViewer();
    window.cardViewer = this.cardViewer;
  }

  /**
   * Setup audio toggle button
   */
  setupAudioToggle() {
    const btn = this.elements.audioToggle;
    if (!btn) return;

    // Update initial state
    this.updateAudioToggleUI(btn);

    btn.addEventListener('click', () => {
      if (window.audioManager) {
        const isMuted = window.audioManager.toggleMute();
        this.updateAudioToggleUI(btn);
        
        // Resume BGM if unmuting
        if (!isMuted && this.isStarted) {
          window.audioManager.playBgm('main');
        }
      }
    });
  }

  /**
   * Update audio toggle button UI
   */
  updateAudioToggleUI(btn) {
    const isMuted = window.audioManager?.isMuted;
    const icon = btn.querySelector('i');
    
    if (isMuted) {
      btn.classList.add('muted');
      if (icon) icon.className = 'ti ti-volume-off';
    } else {
      btn.classList.remove('muted');
      if (icon) icon.className = 'ti ti-volume';
    }
  }

  /**
   * Create floating particles
   */
  createParticles() {
    const container = this.elements.particles;
    if (!container) return;

    const colors = ['#FFD700', '#FBAED2', '#FFA000', '#A78BFA'];
    const particleCount = 30;

    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      particle.className = 'particle';
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      particle.style.animationDelay = `${Math.random() * 8}s`;
      particle.style.animationDuration = `${6 + Math.random() * 4}s`;
      particle.style.width = `${4 + Math.random() * 6}px`;
      particle.style.height = particle.style.width;
      container.appendChild(particle);
    }
  }

  /**
   * Animate hub entrance
   */
  animateHubEntrance() {
    if (typeof gsap === 'undefined') return;

    const hubCard = document.querySelector('.hub-card');
    if (!hubCard) return;

    const tl = gsap.timeline();

    tl.fromTo(hubCard, 
      { opacity: 0, scale: 0.8, y: 30 },
      { opacity: 1, scale: 1, y: 0, duration: 0.6, ease: 'back.out(1.7)' }
    )
    .fromTo('.hub-cake', 
      { scale: 0, rotation: -180 },
      { scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(2)' },
      '-=0.3'
    )
    .fromTo('.hub-title', 
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' },
      '-=0.2'
    )
    .fromTo('.hub-subtitle', 
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' },
      '-=0.2'
    )
    .fromTo('.game-btn', 
      { opacity: 0, scale: 0.5, y: 20 },
      { opacity: 1, scale: 1, y: 0, duration: 0.4, stagger: 0.1, ease: 'back.out(1.7)' },
      '-=0.2'
    );
  }
}

// Initialize app
const app = new BirthdayApp();
app.init();
