# 🎂 Happy Birthday Dhanya! - Interactive Birthday Website

A special birthday celebration website featuring floating photo memories, interactive games, and heartfelt messages.

## ✨ Features

### 🖼️ Main Screen
- **10 Floating Photo Frames** - Each with a personal message
- **Parallax Effect** - Photos move with mouse/device tilt
- **Animated Background** - Beautiful gradient orbs and particles
- **Center Hub** - Navigate to games and messages

### 🎮 Games

#### Game 1: Whack-a-Mole 🔨
- 3x3 grid of holes
- Different targets with varying points
- Combo system for consecutive hits
- Timer-based scoring
- Increasing difficulty

#### Game 2: ODM Gift Catch 🎁
- Gyroscope/tilt controls (with touch fallback)
- Levi & Eren throw gifts
- Special gifts trigger voice lines
- Catch 20 gifts to win

### 💝 Final Message
- Beautiful celebration page
- Confetti animation
- Heartfelt birthday message
- Character celebrations

## 🛠️ Technology Stack

| Technology | Purpose |
|------------|---------|
| HTML5 | Structure |
| CSS3 | Styling (Custom Properties) |
| Vanilla JavaScript | Interactivity |
| GSAP 3.x | Smooth animations |
| Howler.js | Audio management |
| Tabler Icons | UI icons |

## 📁 Project Structure

```
Dhanya's birthday/
├── index.html              # Main entry
├── pages/
│   ├── whack-a-mole.html  # Game 1
│   ├── odm-catch.html     # Game 2
│   └── final-message.html # Celebration
├── css/
│   ├── base/              # Reset, variables, typography
│   ├── components/        # Buttons, cards, gallery, etc.
│   ├── games/             # Game-specific styles
│   ├── pages/             # Page-specific styles
│   └── main.css           # Main import file
├── js/
│   ├── core/              # App, utils, audio
│   ├── components/        # Gallery, card viewer
│   ├── games/             # Game logic
│   └── data/              # Photo data
├── manifest.json          # PWA manifest
└── sw.js                  # Service worker
```

## 🚀 Getting Started

### Option 1: Direct Open
Simply open `index.html` in a modern browser.

### Option 2: Local Server (Recommended)
```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx serve .

# Using VS Code
# Install "Live Server" extension and click "Go Live"
```

Then visit `http://localhost:8000`

## 📱 Mobile Optimization

-