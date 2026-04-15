/**
 * rewards.js — Gamification & Rewards System
 * Rewards users for choosing less crowded paths
 */

const ACHIEVEMENTS = [
  { id: 'first-nav',    name: 'Pathfinder',        desc: 'Used AI navigation for the first time',    icon: '🧭', pts: 20,  unlocked: true  },
  { id: 'avoid-crowd',  name: 'Crowd Avoider',      desc: 'Chose a less crowded route 3 times',       icon: '🏃', pts: 50,  unlocked: true  },
  { id: 'early-bird',   name: 'Early Bird',         desc: 'Arrived before peak crowd time',           icon: '🐦', pts: 30,  unlocked: false },
  { id: 'food-smart',   name: 'Smart Snacker',      desc: 'Used queue predictor to find best food',   icon: '🍔', pts: 25,  unlocked: true  },
  { id: 'chat-pro',     name: 'AI Whisperer',       desc: 'Asked the AI assistant 10 questions',      icon: '🤖', pts: 40,  unlocked: false },
  { id: 'rush-hero',    name: 'Rush Hour Hero',     desc: 'Navigated safely during Match Day Rush',   icon: '⚡', pts: 75,  unlocked: false },
  { id: 'safety-first', name: 'Safety Champion',    desc: 'Avoided all overcrowded zones in a match', icon: '🛡️', pts: 100, unlocked: false },
  { id: 'explorer',     name: 'Stadium Explorer',   desc: 'Visited all sections of the stadium',      icon: '🗺️', pts: 60,  unlocked: false },
];

const LEVELS = [
  { name: 'Rookie',      min: 0,   max: 100,  color: '#94a3b8' },
  { name: 'Fan',         min: 100, max: 250,  color: '#10b981' },
  { name: 'Supporter',   min: 250, max: 500,  color: '#3b82f6' },
  { name: 'Ultras',      min: 500, max: 1000, color: '#8b5cf6' },
  { name: 'Legend',      min: 1000,max: 9999, color: '#f59e0b' },
];

function getCurrentLevel() {
  return LEVELS.find(l => rewardPoints >= l.min && rewardPoints < l.max) || LEVELS[0];
}

function getNextLevel() {
  const idx = LEVELS.findIndex(l => rewardPoints >= l.min && rewardPoints < l.max);
  return LEVELS[idx + 1] || null;
}

// ── Render rewards page ────────────────────────────────────────
function renderRewards() {
  const page = document.getElementById('page-rewards');
  const level = getCurrentLevel();
  const nextLevel = getNextLevel();
  const xpPct = nextLevel
    ? Math.round(((rewardPoints - level.min) / (nextLevel.min - level.min)) * 100)
    : 100;

  page.innerHTML = `
    <div class="section-header">
      <div class="section-title"><i class="fa fa-trophy"></i> Rewards & Achievements</div>
      <span class="tag tag-purple"><i class="fa fa-star"></i> ${rewardPoints} pts</span>
    </div>

    <!-- Points Header -->
    <div class="rewards-header">
      <div class="rewards-points">${rewardPoints}</div>
      <div class="rewards-level">Stadium Points</div>
      <div style="margin-top:12px">
        <span style="font-size:18px;font-weight:700;color:${level.color}">${level.name}</span>
        ${nextLevel ? `<span class="text-muted text-sm"> → ${nextLevel.name}</span>` : ''}
      </div>
      <div class="xp-bar-wrap" style="max-width:300px;margin:12px auto 0">
        <div class="xp-bar">
          <div class="xp-fill" style="width:${xpPct}%"></div>
        </div>
        <div class="text-xs text-muted mt-8">
          ${nextLevel ? `${rewardPoints} / ${nextLevel.min} pts to ${nextLevel.name}` : 'Max level reached!'}
        </div>
      </div>
    </div>

    <!-- How to earn -->
    <div class="card mb-16">
      <div class="card-title mb-12"><i class="fa fa-coins"></i> How to Earn Points</div>
      <div class="grid-3">
        ${[
          { icon: 'fa-route', pts: '+5', label: 'Use AI Navigation' },
          { icon: 'fa-robot', pts: '+2', label: 'Ask AI Assistant' },
          { icon: 'fa-map',   pts: '+3', label: 'Check Heatmap' },
          { icon: 'fa-clock', pts: '+3', label: 'Use Queue Predictor' },
          { icon: 'fa-bolt',  pts: '+10', label: 'Check Rush Mode' },
          { icon: 'fa-shield-halved', pts: '+15', label: 'Avoid Overcrowded Zone' },
        ].map(e => `
          <div class="card" style="padding:12px;text-align:center">
            <i class="fa ${e.icon}" style="font-size:20px;color:var(--accent-cyan);margin-bottom:8px;display:block"></i>
            <div class="font-bold text-green">${e.pts} pts</div>
            <div class="text-xs text-muted mt-8">${e.label}</div>
          </div>`).join('')}
      </div>
    </div>

    <!-- Achievements -->
    <div class="section-header">
      <div class="section-title" style="font-size:16px"><i class="fa fa-medal"></i> Achievements</div>
      <span class="text-sm text-muted">${ACHIEVEMENTS.filter(a => a.unlocked).length}/${ACHIEVEMENTS.length} unlocked</span>
    </div>
    <div class="grid-2">
      ${ACHIEVEMENTS.map(a => `
        <div class="achievement-card ${a.unlocked ? 'unlocked' : ''}">
          <div class="achievement-icon ${a.unlocked ? '' : 'locked'}">${a.icon}</div>
          <div class="achievement-info">
            <div class="achievement-name">${a.name} ${a.unlocked ? '✅' : '🔒'}</div>
            <div class="achievement-desc">${a.desc}</div>
          </div>
          <div class="achievement-points">+${a.pts}</div>
        </div>`).join('')}
    </div>

    <!-- Recent activity -->
    ${rewardActions.length > 0 ? `
    <div class="card mt-16">
      <div class="card-title mb-12"><i class="fa fa-history"></i> Recent Activity</div>
      <div class="activity-feed">
        ${rewardActions.slice(-5).reverse().map(a => `
          <div class="activity-item">
            <div class="activity-dot" style="background:var(--accent-green)"></div>
            <div>
              <div class="activity-text">+${a.pts} pts — ${a.reason}</div>
              <div class="activity-time">${a.time}</div>
            </div>
          </div>`).join('')}
      </div>
    </div>` : ''}
  `;
}
