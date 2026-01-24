const gallery = {
    // DATA: Put your specific messages for each photo here
    // Ensure you have 1.jpg, 2.jpg... up to 10.jpg in assets/images/photos/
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
        
        gallery.photos.forEach((photo, index) => {
            // 1. Create the HTML elements
            const frame = document.createElement('div');
            frame.className = 'photo-frame';
            
            // Randomly scatter them, but avoid the absolute center (where the buttons are)
            // We use Viewport Width (vw) and Height (vh)
            const randomX = Math.random() * 80 + 10; // 10% to 90% across screen
            const randomY = Math.random() * 80 + 10; // 10% to 90% down screen
            const randomRot = (Math.random() * 30) - 15; // -15 to +15 degrees tilt
            
            frame.style.left = `${randomX}%`;
            frame.style.top = `${randomY}%`;
            frame.style.transform = `rotate(${randomRot}deg)`;

            // Image tag with error handling
            const img = document.createElement('img');
            img.src = `assets/images/photos/${photo.id}.jpg`; 
            img.alt = `Photo ${photo.id}`;
            
            // IF IMAGE IS MISSING, USE PLACEHOLDER (So it doesn't look broken)
            img.onerror = function() {
                this.src = 'https://placehold.co/300x400?text=Photo+' + photo.id;
            };

            frame.appendChild(img);
            
            // Click to open modal
            frame.onclick = () => gallery.openModal(photo);

            container.appendChild(frame);

            // 2. Animate with GSAP
            // This makes them float up and down gently
            gsap.to(frame, {
                y: "random(-20, 20)", // Move up/down 20px
                duration: "random(2, 5)", // Take 2-5 seconds
                repeat: -1, // Infinite loop
                yoyo: true, // Go back and forth
                ease: "sine.inOut", // Smooth wave motion
                delay: Math.random() * 2 // Random start time so they don't move in sync
            });
        });
    },

    openModal: (photoData) => {
        const modal = document.getElementById('photo-modal');
        const img = document.getElementById('modal-img');
        const msg = document.getElementById('modal-msg');

        // Set content
        img.src = `assets/images/photos/${photoData.id}.jpg`;
        // Handle missing image in modal too
        img.onerror = function() {
            this.src = 'https://placehold.co/400x600?text=Photo+' + photoData.id;
        };
        msg.textContent = photoData.msg;

        // Show modal
        modal.classList.remove('hidden');
        // Small timeout to allow CSS transition to see the class change
        requestAnimationFrame(() => {
            modal.classList.add('active');
        });
    },

    closeModal: () => {
        const modal = document.getElementById('photo-modal');
        modal.classList.remove('active');
        
        // Wait for animation to finish before hiding display
        setTimeout(() => {
            modal.classList.add('hidden');
        }, 300);
    }
};

// Start gallery when page loads
window.addEventListener('DOMContentLoaded', gallery.init);