# 🏟️ Smart Stadium Assistant

> **AI-powered crowd management, navigation & queue prediction for large-scale venues**

---

## ⚡ One-Click Access for Judges

### Option 1 — Open the single HTML file (zero setup, works offline)
```
smart-stadium-assistant.html   ← double-click this file in Finder
```
No server. No install. No internet needed (except Font Awesome icons).  
Just double-click **`smart-stadium-assistant.html`** and it opens in your browser instantly.

---

### Option 2 — Run locally with the live server (already running)
```
http://localhost:8080
```
The Python server is already started. Just open the link above.

---

### Option 3 — Deploy to GitHub Pages (permanent public URL)

**Step 1:** Get a GitHub Personal Access Token  
→ https://github.com/settings/tokens/new  
→ Check the **`repo`** scope → Generate → Copy

**Step 2:** Run one command in your terminal:
```bash
bash deploy.sh YOUR_GITHUB_USERNAME YOUR_TOKEN
```

**Step 3:** Your live URL will be:
```
https://YOUR_USERNAME.github.io/smart-stadium-assistant/
```

---

## 🎯 What This App Does

Smart Stadium Assistant helps event attendees navigate large venues safely and efficiently using AI-driven insights and real-time crowd simulation.

### 3-Step Onboarding Flow
1. **Select Sport** — Cricket / IPL / Football / Concert
2. **Choose Stadium** — 10 real Indian venues with unique crowd profiles
3. **Enter Dashboard** — Personalised AI insights load instantly

### Core Features

| Feature | Description |
|---|---|
| 🗺 Crowd Heatmap | Animated SVG stadium map with live density overlays |
| ⏱ Queue Predictor | Real-time wait times for food, washrooms & gates |
| 🧭 AI Navigation | Step-by-step routes avoiding congested zones |
| 🤖 AI Chat Assistant | Natural language Q&A with venue-specific context |
| 🏆 Rewards System | Points & achievements for smart crowd choices |
| 🔔 Smart Alerts | Predictive notifications before congestion peaks |

### 10 Real Indian Stadiums
- **Cricket:** Wankhede (Mumbai), Narendra Modi (Ahmedabad), Eden Gardens (Kolkata), Chinnaswamy (Bangalore)
- **IPL:** Wankhede IPL, Chinnaswamy IPL, Eden Gardens IPL
- **Football:** Salt Lake (Kolkata), JLN Delhi, Fatorda (Goa)
- **Concert:** DY Patil (Navi Mumbai), JLN Concert, Generic Arena

---

## 🤖 How AI Works

- **Crowd Analysis** — Evaluates 15 stadium zones every 30 seconds
- **Predictive Modelling** — 30-minute crowd forecasts per zone
- **Route Optimisation** — Picks paths with lowest congestion
- **Queue Intelligence** — Recommends fastest facility per category
- **Natural Language** — Chatbot understands 12+ intent types
- **Proactive Alerts** — Pushes warnings before zones hit critical capacity

---

## 🛠 Tech Stack

Pure **HTML + CSS + JavaScript** — no frameworks, no build tools, no backend.  
Font Awesome 6 for icons (CDN).

---

## 📁 Project Structure

```
smart-stadium-assistant/
├── smart-stadium-assistant.html  ← SINGLE BUNDLED FILE (judges use this)
├── index.html                    ← Multi-file version entry point
├── deploy.sh                     ← One-command GitHub Pages deploy
├── css/
│   ├── styles.css
│   ├── heatmap.css
│   ├── assistant.css
│   ├── components.css
│   └── venue.css
└── js/
    ├── data.js        — crowd simulation & shared helpers
    ├── venue.js       — sport/stadium catalogue & onboarding logic
    ├── heatmap.js     — SVG stadium map
    ├── queue.js       — queue predictor
    ├── navigation.js  — route planner
    ├── assistant.js   — AI chatbot engine
    ├── rewards.js     — gamification
    ├── dashboard.js   — main overview
    └── app.js         — routing, toasts, onboarding flow
```
