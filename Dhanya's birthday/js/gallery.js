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

    init: () => {
        const container = document.getElementById('gallery-container');
        if (!container) return;

        container.innerHTML = ''; // Clear any existing frames

        const angleStep = (2 * Math.PI) / gallery.photos.length;
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        const radius = Math.min(window.innerWidth, window.innerHeight) * 0.35;

        gallery.photos.forEach((photo, index) => {
            const frame = document.createElement('div');
            frame.className = 'photo-frame';

            const angle = index * angleStep;
            const x = centerX + radius * Math.cos(angle) - 60;
            const y = centerY + radius * Math.sin(angle) - 60;

            frame.style.left = `${x}px`;
            frame.style.top = `${y}px`;
            frame.style.transform = `rotate(${Math.random() * 20 - 10}deg)`;

            const img = document.createElement('img');
            img.src = `assets/images/photos/${photo.id}.jpg`;
            img.alt = `Photo ${photo.id}`;

            img.onerror = function() {
                this.src = 'https://placehold.co/300x400?text=Photo+' + photo.id;
            };

            frame.appendChild(img);

            frame.onclick = () => gallery.openModal(photo);

            container.appendChild(frame);

            gsap.to(frame, {
                y: Math.random() * 10 - 5,
                duration: 2 + Math.random() * 2,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
                delay: Math.random() * 2
            });
        });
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

// Reinitialize gallery on window resize for responsiveness
window.addEventListener('resize', () => {
    const galleryScreen = document.getElementById('screen-gallery');
    if (galleryScreen && !galleryScreen.classList.contains('hidden')) {
        setTimeout(() => {
            gallery.init();
        }, 300);
    }
});