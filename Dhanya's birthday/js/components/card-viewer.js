/**
 * Card Viewer - Photo Message Modal
 */

class CardViewer {
  constructor() {
    this.backdrop = document.getElementById('modalBackdrop');
    this.modal = document.getElementById('photoModal');
    this.image = document.getElementById('modalImage');
    this.message = document.getElementById('modalMessage');
    this.closeBtn = document.getElementById('modalClose');
    
    this.isOpen = false;
    this.currentPhoto = null;
    
    this.init();
  }

  /**
   * Initialize card viewer
   */
  init() {
    if (!this.modal || !this.backdrop) {
      console.warn('Modal elements not found');
      return;
    }

    // Close button click
    this.closeBtn?.addEventListener('click', () => this.hide());
    
    // Backdrop click
    this.backdrop.addEventListener('click', () => this.hide());
    
    // Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.hide();
      }
    });

    // Prevent modal click from closing
    this.modal.addEventListener('click', (e) => e.stopPropagation());
  }

  /**
   * Show modal with photo data
   */
  show(photo) {
    if (!this.modal || !photo) return;

    this.currentPhoto = photo;
    this.isOpen = true;

    // Set content
    this.image.src = photo.src;
    this.image.alt = `Memory photo ${photo.id}`;
    this.message.textContent = photo.message;

    // Show modal
    this.backdrop.classList.add('active');
    this.modal.classList.add('active');

    // Play sound
    if (window.audioManager) {
      window.audioManager.playSfx('popup');
    }

    // Animate with GSAP
    if (typeof gsap !== 'undefined') {
      gsap.fromTo(this.modal.querySelector('.photo-card'), 
        {
          scale: 0.8,
          opacity: 0,
          y: 30
        },
        {
          scale: 1,
          opacity: 1,
          y: 0,
          duration: 0.4,
          ease: 'back.out(1.7)'
        }
      );
    }

    // Prevent body scroll
    document.body.style.overflow = 'hidden';
  }

  /**
   * Hide modal
   */
  hide() {
    if (!this.isOpen) return;

    // Animate out
    if (typeof gsap !== 'undefined') {
      gsap.to(this.modal.querySelector('.photo-card'), {
        scale: 0.9,
        opacity: 0,
        y: 20,
        duration: 0.3,
        ease: 'power2.in',
        onComplete: () => {
          this.backdrop.classList.remove('active');
          this.modal.classList.remove('active');
        }
      });
    } else {
      this.backdrop.classList.remove('active');
      this.modal.classList.remove('active');
    }

    this.isOpen = false;
    this.currentPhoto = null;

    // Restore body scroll
    document.body.style.overflow = '';
  }
}

// Export for use
window.CardViewer = CardViewer;
