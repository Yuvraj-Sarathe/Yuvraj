/**
 * Photo Gallery - Floating Photo Frames
 */

class Gallery {
  constructor(containerSelector, photosData) {
    this.container = document.querySelector(containerSelector);
    this.photos = photosData || PHOTOS_DATA;
    this.frames = [];
    
    if (!this.container) {
      console.warn('Gallery container not found');
      return;
    }
  }

  /**
   * Initialize gallery
   */
  init() {
    this.createFrames();
    this.setupParallax();
  }

  /**
   * Create photo frames
   */
  createFrames() {
    this.photos.forEach((photo, index) => {
      const frame = this.createFrame(photo, index);
      this.container.appendChild(frame);
      this.frames.push(frame);
    });
  }

  /**
   * Create a single photo frame
   */
  createFrame(photo, index) {
    const frame = document.createElement('div');
    frame.className = `photo-frame frame-${photo.frame} ${photo.floatClass}`;
    frame.dataset.photoId = photo.id;
    frame.style.transform = `rotate(${photo.rotation}deg)`;
    
    // Set position
    Object.entries(photo.position).forEach(([key, value]) => {
      frame.style[key] = value;
    });

    frame.innerHTML = `
      <div class="frame-inner">
        <div class="photo-wrapper">
          <img src="${photo.src}" alt="Birthday memory ${index + 1}" loading="lazy">
        </div>
      </div>
    `;

    // Click handler
    frame.addEventListener('click', () => {
      this.onPhotoClick(photo);
    });

    // Touch feedback
    frame.addEventListener('touchstart', () => {
      frame.style.transform = `rotate(0deg) scale(1.05)`;
    }, { passive: true });

    frame.addEventListener('touchend', () => {
      frame.style.transform = `rotate(${photo.rotation}deg) scale(1)`;
    }, { passive: true });

    return frame;
  }

  /**
   * Handle photo click
   */
  onPhotoClick(photo) {
    if (window.audioManager) {
      window.audioManager.playSfx('click');
    }
    
    // Trigger card viewer
    if (window.cardViewer) {
      window.cardViewer.show(photo);
    }
  }

  /**
   * Setup parallax effect on mouse/touch move
   */
  setupParallax() {
    if (!Utils.isTouch()) {
      // Mouse parallax for desktop
      document.addEventListener('mousemove', Utils.throttle((e) => {
        this.updateParallax(e.clientX, e.clientY);
      }, 50));
    } else {
      // Gyroscope parallax for mobile
      if (Utils.hasGyroscope()) {
        window.addEventListener('deviceorientation', Utils.throttle((e) => {
          const x = window.innerWidth / 2 + (e.gamma || 0) * 10;
          const y = window.innerHeight / 2 + (e.beta || 0) * 5;
          this.updateParallax(x, y);
        }, 50));
      }
    }
  }

  /**
   * Update parallax positions
   */
  updateParallax(mouseX, mouseY) {
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    
    const offsetX = (mouseX - centerX) / centerX;
    const offsetY = (mouseY - centerY) / centerY;

    this.frames.forEach((frame, index) => {
      const depth = 1 + (index % 3) * 0.5;
      const moveX = offsetX * 20 * depth;
      const moveY = offsetY * 15 * depth;
      
      const photo = this.photos[index];
      const baseRotation = photo.rotation || 0;
      
      gsap.to(frame, {
        x: moveX,
        y: moveY,
        rotation: baseRotation + offsetX * 2,
        duration: 0.5,
        ease: 'power2.out'
      });
    });
  }

  /**
   * Animate frames entrance
   */
  animateEntrance() {
    if (typeof gsap === 'undefined') return;

    gsap.fromTo(this.frames, 
      {
        opacity: 0,
        scale: 0.5,
        y: 50
      },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: 'back.out(1.7)'
      }
    );
  }
}

// Export for use
window.Gallery = Gallery;
