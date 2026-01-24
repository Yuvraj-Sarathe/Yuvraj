/**
 * Photo Data - Birthday Photos with Messages
 * Replace placeholder images with actual photos of Dhanya
 */

const PHOTOS_DATA = [
  {
    id: 1,
    // Replace with actual photo URL
    src: 'https://picsum.photos/300/400?random=1',
    message: "Remember this moment? One of my favorite memories with you! 💕",
    frame: 'gold',
    position: { top: '5%', left: '3%' },
    rotation: -5,
    floatClass: 'float-1'
  },
  {
    id: 2,
    src: 'https://picsum.photos/300/400?random=2',
    message: "Your smile in this photo says it all - pure joy! ✨",
    frame: 'pink',
    position: { top: '3%', right: '5%' },
    rotation: 4,
    floatClass: 'float-2'
  },
  {
    id: 3,
    src: 'https://picsum.photos/300/400?random=3',
    message: "This day was so special! You looked absolutely amazing! 🌟",
    frame: 'purple',
    position: { top: '20%', left: '8%' },
    rotation: -3,
    floatClass: 'float-3'
  },
  {
    id: 4,
    src: 'https://picsum.photos/300/400?random=4',
    message: "Adventures with you are always the best! 🎉",
    frame: 'gold',
    position: { top: '25%', right: '3%' },
    rotation: 6,
    floatClass: 'float-1'
  },
  {
    id: 5,
    src: 'https://picsum.photos/300/400?random=5',
    message: "Candid moments like these are my favorite! 📸",
    frame: 'pink',
    position: { top: '45%', left: '2%' },
    rotation: -4,
    floatClass: 'float-2'
  },
  {
    id: 6,
    src: 'https://picsum.photos/300/400?random=6',
    message: "You make every moment brighter just by being there! ☀️",
    frame: 'purple',
    position: { bottom: '35%', right: '5%' },
    rotation: 3,
    floatClass: 'float-3'
  },
  {
    id: 7,
    src: 'https://picsum.photos/300/400?random=7',
    message: "Throwback to this beautiful day! Miss these times! 💖",
    frame: 'gold',
    position: { bottom: '25%', left: '5%' },
    rotation: -6,
    floatClass: 'float-1'
  },
  {
    id: 8,
    src: 'https://picsum.photos/300/400?random=8',
    message: "Your energy in this photo is contagious! 🔥",
    frame: 'pink',
    position: { bottom: '15%', right: '8%' },
    rotation: 5,
    floatClass: 'float-2'
  },
  {
    id: 9,
    src: 'https://picsum.photos/300/400?random=9',
    message: "One of the most memorable days we've shared! 🎊",
    frame: 'purple',
    position: { bottom: '5%', left: '8%' },
    rotation: -3,
    floatClass: 'float-3'
  },
  {
    id: 10,
    src: 'https://picsum.photos/300/400?random=10',
    message: "Perfect photo of a perfect person! Happy Birthday! 🎂",
    frame: 'gold',
    position: { bottom: '3%', right: '3%' },
    rotation: 4,
    floatClass: 'float-1'
  }
];

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = PHOTOS_DATA;
}
