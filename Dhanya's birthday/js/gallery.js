const gallery = {
    photos: [
        { id: 1, msg: "Remember this? lol" },
        { id: 2, msg: "You look so happy here" },
        { id: 3, msg: "AOT Marathon night!" },
        { id: 4, msg: "That time we got lost" },
        { id: 5, msg: "Best food ever" },
        { id: 6, msg: "Classic Dhanya moment" },
        { id: 7, msg: "Don't kill me for this one" },
        { id: 8, msg: "Happy vibes only" },
        { id: 9, msg: "Adventure time" },
        { id: 10, msg: "Happy Birthday!!" }
    ],

    // The Emojis that match your Maroon/Pink/Gold vibe
    rainItems: ['✨', '💖', '🦋', '🌷', '🎂' , '💕', '⭐', '💫', '💐', '🌸', '💮', '🪷', '🌹', '🌺'],

    init: () => {
        const container = document.getElementById('gallery-container');
        if (!container) return;

        // Clear previous content (photos + old rain) but keep flowers
        container.innerHTML = '';

        // 1. SETUP PHOTOS (Circular Layout)
        const angleStep = (2 * Math.PI) / gallery.photos.length;
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        // Adjust radius based on screen size so it fits well
        const radius = Math.min(window.innerWidth, window.innerHeight) * (window.innerWidth < 768 ? 0.4 : 0.35);

        gallery.photos.forEach((photo, index) => {
            const frame = document.createElement('div');
            frame.className = 'photo-frame';

            const angle = index * angleStep;
            const x = centerX + radius * Math.cos(angle) - 60; // -60 centers the 120px frame
            const y = centerY + radius * Math.sin(angle) - 60;

            frame.style.left = `${x}px`;
            frame.style.top = `${y}px`;
            // Random slight tilt for organic feel
            frame.style.transform = `rotate(${Math.random() * 20 - 10}deg)`;

            const img = document.createElement('img');
            img.src = `assets/images/photos/${photo.id}.jpg`;
            img.alt = `Photo ${photo.id}`;

            // Fallback if image missing
            img.onerror = function() {
                this.src = 'https://placehold.co/300x400?text=Photo+' + photo.id;
            };

            frame.appendChild(img);
            frame.onclick = () => gallery.openModal(photo);
            container.appendChild(frame);

            // Floating Animation for Photos
            gsap.to(frame, {
                y: Math.random() * 20 - 10,
                duration: 2 + Math.random() * 2,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
                delay: Math.random() * 2
            });
        });

        // 2. START THE RAIN
        gallery.createRain(container);
    },

    createRain: (container) => {
        // Create 25 particles (adjust number for density)
        const particleCount = window.innerWidth < 768 ? 20 : 35;

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'rain-particle';
            
            // Pick random emoji
            particle.innerText = gallery.rainItems[Math.floor(Math.random() * gallery.rainItems.length)];
            
            // Random properties
            const fontSize = Math.random() * 20 + 15; // 15px to 35px
            particle.style.fontSize = `${fontSize}px`;
            particle.style.opacity = Math.random() * 0.6 + 0.2; // Semi-transparent
            
            // Random horizontal start position
            const startX = Math.random() * 100;
            particle.style.left = `${startX}vw`;
            particle.style.top = '-50px';

            container.appendChild(particle);

            // Animate with GSAP
            gsap.to(particle, {
                y: '110vh', // Fall off screen
                x: `+=${Math.random() * 100 - 50}`, // Sway left/right randomly
                rotation: Math.random() * 360, // Spin
                duration: Math.random() * 5 + 5, // 5 to 10 seconds fall time
                ease: "none", // Linear speed (gravity feel)
                repeat: -1, // Infinite loop
                delay: Math.random() * 5 // Random start delay
            });
        }
    },

    openModal: (photoData) => {
        const modal = document.getElementById('photo-modal');
        const img = document.getElementById('modal-img');
        const msg = document.getElementById('modal-msg');

        img.src = `assets/images/photos/${photoData.id}.jpg`;
        img.onerror = function() {
            this.src = 'https://placehold.co/400x600?text=Photo+' + photoData.id;
        };
        msg.textContent = photoData.msg;

        modal.classList.remove('hidden');
        // Small delay to allow display:flex to apply before opacity transition
        requestAnimationFrame(() => {
            modal.classList.add('active');
        });
    },

    closeModal: () => {
        const modal = document.getElementById('photo-modal');
        modal.classList.remove('active');
        
        setTimeout(() => {
            modal.classList.add('hidden');
        }, 300);
    }
};

// Re-init on resize to keep photos circular
window.addEventListener('resize', () => {
    const galleryScreen = document.getElementById('screen-gallery');
    if (galleryScreen && !galleryScreen.classList.contains('hidden')) {
        // Debounce slightly so it doesn't crash browser
        clearTimeout(window.resizeTimer);
        window.resizeTimer = setTimeout(() => {
            gallery.init();
        }, 200);
    }
});