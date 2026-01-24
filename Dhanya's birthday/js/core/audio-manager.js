/**
 * Audio Manager - Birthday Website
 * Manages background music and sound effects using Howler.js
 */

class AudioManager {
  constructor() {
    this.isMuted = false;
    this.bgmVolume = 0.3;
    this.sfxVolume = 0.5;
    this.currentBgm = null;
    this.sounds = {};
    
    // Load muted state from storage
    this.isMuted = Utils.loadFromStorage('audio_muted', false);
  }

  /**
   * Initialize sounds
   */
  init() {
    // Background music tracks
    this.sounds.bgm = {
      main: this.createSound({
        src: ['https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3'],
        loop: true,
        volume: this.bgmVolume
      }),
      game: this.createSound({
        src: ['https://cdn.pixabay.com/download/audio/2022/10/25/audio_946bd498c0.mp3'],
        loop: true,
        volume: this.bgmVolume
      })
    };

    // Sound effects
    this.sounds.sfx = {
      click: this.createSound({
        src: ['https://cdn.pixabay.com/download/audio/2022/03/24/audio_3c21aa7c08.mp3'],
        volume: this.sfxVolume
      }),
      hit: this.createSound({
        src: ['https://cdn.pixabay.com/download/audio/2022/03/15/audio_9aa6ffb8f8.mp3'],
        volume: this.sfxVolume
      }),
      catch: this.createSound({
        src: ['https://cdn.pixabay.com/download/audio/2021/08/04/audio_12b0c7443c.mp3'],
        volume: this.sfxVolume
      }),
      win: this.createSound({
        src: ['https://cdn.pixabay.com/download/audio/2021/08/04/audio_c518b91b44.mp3'],
        volume: this.sfxVolume
      }),
      popup: this.createSound({
        src: ['https://cdn.pixabay.com/download/audio/2022/03/10/audio_61f5e90fca.mp3'],
        volume: this.sfxVolume * 0.8
      })
    };

    // Apply initial mute state
    if (this.isMuted) {
      Howler.mute(true);
    }
  }

  /**
   * Create a Howl instance
   */
  createSound(config) {
    try {
      return new Howl({
        ...config,
        html5: true,
        preload: true,
        onloaderror: (id, err) => {
          console.warn('Audio load error:', err);
        }
      });
    } catch (e) {
      console.warn('Could not create sound:', e);
      return null;
    }
  }

  /**
   * Play background music
   */
  playBgm(track = 'main') {
    // Stop current BGM
    this.stopBgm();

    const bgm = this.sounds.bgm?.[track];
    if (bgm && !this.isMuted) {
      this.currentBgm = bgm;
      bgm.play();
    }
  }

  /**
   * Stop background music
   */
  stopBgm() {
    if (this.currentBgm) {
      this.currentBgm.stop();
      this.currentBgm = null;
    }
  }

  /**
   * Pause background music
   */
  pauseBgm() {
    if (this.currentBgm) {
      this.currentBgm.pause();
    }
  }

  /**
   * Resume background music
   */
  resumeBgm() {
    if (this.currentBgm && !this.isMuted) {
      this.currentBgm.play();
    }
  }

  /**
   * Play a sound effect
   */
  playSfx(name) {
    const sfx = this.sounds.sfx?.[name];
    if (sfx && !this.isMuted) {
      sfx.play();
    }
  }

  /**
   * Toggle mute
   */
  toggleMute() {
    this.isMuted = !this.isMuted;
    Howler.mute(this.isMuted);
    Utils.saveToStorage('audio_muted', this.isMuted);
    return this.isMuted;
  }

  /**
   * Set mute state
   */
  setMute(muted) {
    this.isMuted = muted;
    Howler.mute(muted);
    Utils.saveToStorage('audio_muted', muted);
  }

  /**
   * Set BGM volume
   */
  setBgmVolume(volume) {
    this.bgmVolume = Utils.clamp(volume, 0, 1);
    Object.values(this.sounds.bgm || {}).forEach(sound => {
      if (sound) sound.volume(this.bgmVolume);
    });
  }

  /**
   * Set SFX volume
   */
  setSfxVolume(volume) {
    this.sfxVolume = Utils.clamp(volume, 0, 1);
    Object.values(this.sounds.sfx || {}).forEach(sound => {
      if (sound) sound.volume(this.sfxVolume);
    });
  }

  /**
   * Cleanup
   */
  destroy() {
    this.stopBgm();
    Howler.unload();
  }
}

// Create global instance
window.audioManager = new AudioManager();
