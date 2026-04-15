# 🏟️ Smart Stadium Assistant

An AI-powered web application that enhances the physical event experience at large-scale venues using real-time crowd simulation and intelligent decision-making.

---

## 🎯 Overview

Smart Stadium Assistant helps attendees navigate stadiums safely and efficiently by providing:
- Live crowd density heatmaps
- AI-driven queue time predictions
- Intelligent route navigation
- A conversational AI assistant
- A gamified rewards system

---

## ✨ Features

### 🗺 Crowd Heatmap
- Interactive SVG stadium map with animated crowd density overlays
- Color-coded zones: 🔴 High · 🟡 Medium · 🟢 Low
- 30-minute crowd forecast per zone
- **Match Day Rush Mode** — simulates peak congestion
- Auto-refreshes every 30 seconds

### ⏱ Smart Queue Predictor
- Real-time wait times for food stalls, washrooms, and gates
- AI-recommended best option per category
- Filter by facility type
- Dynamic wait time calculation based on crowd density

### 🧭 Intelligent Navigation
- Route planner with from/to location selector
- Pre-defined optimised routes with step-by-step guidance
- AI reasoning panel explaining route choices
- Quick route shortcuts for common journeys
- Crowd-aware navigation tips

### 🤖 AI Chat Assistant
- Natural language chatbot with contextual stadium awareness
- Answers questions about washrooms, gates, food, navigation, safety
- Shows AI reasoning behind every recommendation
- Quick suggestion chips for common queries
- Live context panel with current crowd data

### 🏆 Rewards & Gamification
- Points earned for using AI features and choosing less crowded paths
- Level progression: Rookie → Fan → Supporter → Ultras → Legend
- 8 unlockable achievements
- Activity feed tracking recent point earnings

---

## 🤖 How AI Is Used

The application simulates AI-driven decision making through:

1. **Crowd Analysis** — Continuously evaluates all 15 stadium zones and identifies congestion patterns
2. **Predictive Modelling** — Forecasts crowd levels 30 minutes ahead using simulated trend data
3. **Route Optimisation** — Selects paths that minimise congestion exposure based on real-time zone occupancy
4. **Queue Intelligence** — Calculates wait times from crowd density and recommends the fastest option
5. **Natural Language Understanding** — Parses user queries and maps them to relevant stadium data
6. **Proactive Alerts** — Pushes notifications when zones approach critical capacity

All AI logic runs client-side in JavaScript — no backend required.

---

## 🚀 Setup

1. Clone or download this repository
2. Open `index.html` in any modern browser
3. No build step, no dependencies, no server required

```bash
# Optional: serve with a local server
npx serve smart-stadium-assistant
# or
python3 -m http.server 8080 --directory smart-stadium-assistant
```

---

## 📁 Project Structure

```
smart-stadium-assistant/
├── index.html          # App shell, navigation, page containers
├── css/
│   ├── styles.css      # Global styles, layout, utilities
│   ├── heatmap.css     # Stadium map and zone overlay styles
│   ├── assistant.css   # Chat UI styles
│   └── components.css  # Queue, navigation, rewards, dashboard
└── js/
    ├── data.js         # Central data store, crowd simulation, helpers
    ├── heatmap.js      # Crowd heatmap rendering and interactions
    ├── queue.js        # Queue predictor logic and UI
    ├── navigation.js   # Route planning and navigation UI
    ├── assistant.js    # AI chatbot engine and UI
    ├── rewards.js      # Gamification and achievements
    ├── dashboard.js    # Main dashboard overview
    └── app.js          # App controller, routing, notifications
```

---

## 🎨 Tech Stack

- **HTML5** — Semantic structure
- **CSS3** — Custom properties, Grid, Flexbox, animations
- **Vanilla JavaScript** — No frameworks, no dependencies
- **Font Awesome 6** — Icons (CDN)

---

## 🔮 Bonus Features Implemented

- ✅ Predictive crowd flow simulation (30-min forecast)
- ✅ Personalised AI recommendations based on live data
- ✅ Notification system (banner + toast alerts)
- ✅ Gamification with points, levels, and achievements
- ✅ Match Day Rush Mode for peak congestion simulation
- ✅ Auto-refresh every 30 seconds
- ✅ Fully responsive (mobile + desktop)
