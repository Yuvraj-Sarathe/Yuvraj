/**
 * Utility Functions - Birthday Website
 */

const Utils = {
  /**
   * Get a random number between min and max (inclusive)
   */
  randomRange(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  },

  /**
   * Get a random item from an array
   */
  randomItem(array) {
    return array[Math.floor(Math.random() * array.length)];
  },

  /**
   * Shuffle an array (Fisher-Yates algorithm)
   */
  shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  },

  /**
   * Clamp a value between min and max
   */
  clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  },

  /**
   * Linear interpolation
   */
  lerp(start, end, factor) {
    return start + (end - start) * factor;
  },

  /**
   * Format time in MM:SS
   */
  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  },

  /**
   * Debounce function
   */
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  /**
   * Throttle function
   */
  throttle(func, limit) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  },

  /**
   * Check if device is mobile
   */
  isMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  },

  /**
   * Check if device supports touch
   */
  isTouch() {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  },

  /**
   * Check if device supports gyroscope
   */
  hasGyroscope() {
    return 'DeviceOrientationEvent' in window;
  },

  /**
   * Request device motion permission (iOS 13+)
   */
  async requestMotionPermission() {
    if (typeof DeviceOrientationEvent !== 'undefined' && 
        typeof DeviceOrientationEvent.requestPermission === 'function') {
      try {
        const permission = await DeviceOrientationEvent.requestPermission();
        return permission === 'granted';
      } catch (error) {
        console.error('Motion permission error:', error);
        return false;
      }
    }
    return true; // Permission not required
  },

  /**
   * Trigger haptic feedback (vibration)
   */
  vibrate(pattern = 50) {
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  },

  /**
   * Preload an image
   */
  preloadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  },

  /**
   * Preload multiple images
   */
  preloadImages(sources) {
    return Promise.all(sources.map(src => this.preloadImage(src)));
  },

  /**
   * Create element with classes and attributes
   */
  createElement(tag, classes = [], attributes = {}) {
    const element = document.createElement(tag);
    if (classes.length) {
      element.classList.add(...classes);
    }
    Object.entries(attributes).forEach(([key, value]) => {
      element.setAttribute(key, value);
    });
    return element;
  },

  /**
   * Add multiple event listeners
   */
  addEventListeners(element, events, handler) {
    events.forEach(event => element.addEventListener(event, handler));
  },

  /**
   * Remove multiple event listeners
   */
  removeEventListeners(element, events, handler) {
    events.forEach(event => element.removeEventListener(event, handler));
  },

  /**
   * Wait for a specified time
   */
  wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  },

  /**
   * Get score message based on score
   */
  getScoreMessage(score, maxScore) {
    const percentage = (score / maxScore) * 100;
    
    if (percentage >= 90) return "LEGENDARY! You're a birthday superstar! 🌟";
    if (percentage >= 75) return "Amazing job! You've got skills! 🎯";
    if (percentage >= 50) return "Great effort! Keep it up! 💪";
    if (percentage >= 25) return "Not bad! Try again for a better score! 🎮";
    return "Nice try! Practice makes perfect! 🎈";
  },

  /**
   * Save to local storage
   */
  saveToStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn('Could not save to localStorage:', e);
    }
  },

  /**
   * Load from local storage
   */
  loadFromStorage(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (e) {
      console.warn('Could not load from localStorage:', e);
      return defaultValue;
    }
  }
};

// Make globally available
window.Utils = Utils;
