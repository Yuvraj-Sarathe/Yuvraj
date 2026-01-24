# Dhanya's Birthday Website - Complete Development Plan

## Project Overview

Create a personalized birthday website featuring:
1. Interactive photo gallery with 10 personal photos
2. Two themed mini-games based on Attack on Titan characters
3. Personalized final birthday message
4. Fully mobile-responsive design

## Technical Requirements

### Tech Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Animation**: GSAP (GreenSock Animation Platform)
- **Game Engine**: Phaser 3
- **Audio**: Howler.js
- **Build Tool**: None (vanilla approach for simplicity)

### Mobile Optimization
- Responsive design for all screen sizes
- Touch-first interactions
- Gyroscope support for tilt controls
- Optimized asset sizes (<3MB total initial load)

## File Structure

```
birthday-website/
├── index.html
├── style.css             <-- merged your CSS folders. Keep it simple for now.
├── js/
│   ├── main.js           <-- The brain of the operation
│   ├── gallery.js
│   ├── whack.js
│   └── odm.js
├── assets/
│   ├── images/
│   │   ├── photos/       <-- Put the 10 Dhanya photos here (1.jpg to 10.jpg)
│   │   ├── whack/        <-- Put the 2 hated people here
│   │   └── odm/          <-- Levi, Eren, Gifts
│   └── audio/
└── lib/                  <-- Drop your phaser.min.js, gsap.min.js here
```

## Core Features Specification

### 1. Main Screen - Photo Gallery
- **Layout**: 10 floating photo frames arranged in an aesthetically pleasing pattern
- **Interaction**: Tap any photo to open a modal with the image and a personal message
- **Animation**: Gentle floating motion for all photo frames
- **Center Hub**: Navigation to three sections (2 games + final message)

### 2. Game 1 - Whack-a-Mole (Hated People Edition)
- **Layout**: 3x3 grid of holes
- **Gameplay**: Two "hated people" randomly appear in holes WHOSE PHOTOS I HAVE I JUST DON'T KNOW WHERE TO PUT THEM
- **Controls**: Tap to "whack" the targets
- **Sound**: FUNNY SOUND THAT I WILL FIND AND ADD ON THEIR BEATINGS

### 3. Game 2 - ODM Gift Catch (Attack on Titan Themed)
- **Theme**: Player swings with ODM gear, catching gifts thrown by Levi and Eren
- **Controls**: Phone tilt (gyroscope) to move character
- **Characters**: Levi and Eren throw different types of gifts
- **Gift Types**:
  - Regular gift: 10 points
  - Special gift: 50 points + voice line
  - Rare gift: 100 points + special voice
- **Win Condition**: Catch 20 gifts or survive 60 seconds
- **Voice Lines**: AI-generated voices from Levi and Eren and at the end both says Happy Birthday

### 4. Final Message Screen
I just want to write my final message for her here, I do not have any idea on what should be here but a faint bgm

## Implementation Steps

### Phase 1: Setup and Foundation
1. Create project structure: DONE (any improvements please tell me)
2. Set up HTML templates for all pages/screens
3. Configure CSS variables and base styles
4. Integrate external libraries (GSAP, Phaser, Howler)
5. Set up responsive viewport and mobile optimizations

### Phase 2: Asset Preparation 
1. Collect 10 personal photos from client: DONE
2. Generate AI images:
   - Levi and Eren in birthday celebration poses
   - Client's face on AOT characters using face swap
   - Game-specific sprites and UI elements
3. Generate AI voice lines for Levi and Eren
4. Source and optimize audio files
5. Compress all assets for mobile performance

### Phase 3: Main Gallery Screen 
1. Implement floating photo frame layout
2. Add subtle animations to photo frames
3. Create modal system for photo messages
4. Build center navigation hub
5. Integrate background music system
6. Test mobile responsiveness

### Phase 4: Whack-a-Mole Game 
1. Set up Phaser game scene
2. Create 3x3 grid of holes
3. Implement random mole appearance logic
4. Add whack detection and scoring
5. Create timer and game progression
6. Build end screen with navigation
7. Add sound effects and haptic feedback

### Phase 5: ODM Gift Catch Game 3
1. Set up ODM game scene with background
2. Implement gyroscope controls for character movement
3. Create gift falling and catching mechanics
4. Add Levi and Eren as gift throwers
5. Implement different gift types and scoring
6. Add AI voice triggers for special events
7. Create win/lose conditions and end screen

### Phase 6: Final Message Screen
1. Design beautiful final message layout
2. Add celebration animations (confetti, etc.)
3. Implement final voice message
4. Create navigation back to main screen

### Phase 7: Polish and Deployment
1. Comprehensive mobile testing
2. Performance optimization
3. Bug fixes and edge case handling
4. PWA implementation (manifest, service worker)
5. Deployment to hosting platform

## Required Assets List

### Client Provided
- 10 high-quality photos of Dhanya
- 2 photos of "hated people" for whack-a-mole
- Personal messages for each photo

### AI Generated
- Images of Levi and Eren in birthday celebration poses
- Dhanya's face on AOT characters (face swap)
- Game-specific sprites (hammer, gifts, ODM gear)

### AI Generated Voices
- Levi's voice lines (happy birthday, encouragement, etc.)
- Eren's voice lines (happy birthday, "tatakae", etc.)
- Special lines for game achievements

### Downloaded Assets
- Sound effects (whack, catch, celebration)
- Background music tracks
- UI icons and decorative elements

## Quality Assurance Checklist

### Mobile Compatibility
- [ ] Works on iOS and Android devices
- [ ] Touch targets minimum 44px
- [ ] No hover-dependent interactions
- [ ] Proper viewport configuration
- [ ] Tested on multiple screen sizes

### Performance
- [ ] Total initial load < 3MB
- [ ] Images optimized (WebP format preferred)
- [ ] Audio files compressed appropriately
- [ ] Smooth animations (60fps)
- [ ] Efficient memory usage

### User Experience
- [ ] Intuitive navigation
- [ ] Clear visual feedback for interactions
- [ ] Accessible color contrast
- [ ] Error handling for missing assets
- [ ] Loading states for content

## Deployment Strategy

1. Host on Vercel for optimal performance
2. Set up custom domain if needed
3. Implement PWA features for app-like experience
4. Test sharing functionality
5. Prepare shareable link for birthday surprise

## Success Metrics

- Smooth gameplay on mobile devices
- All AI-generated content integrated properly
- Personalized messages displayed correctly
- Games responsive and enjoyable
- Overall experience memorable and fun