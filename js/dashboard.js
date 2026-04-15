/**
 * dashboard.js — Main Dashboard Overview
 * Shows key stats, alerts, and quick access to all features
 */

function renderDashboard() {
  const page = document.getElementById('page-dashboard');
  const global = getGlobalCrowdLevel();
  const alerts = getActiveAlerts();
  const bestFood = getBestFacility('food');
  const bestGate = getBestFacility('gate');
  const bestWash = getBestFacility('washroom');

  // Compute stats
  const highZones   = Object.values(crowdState).filter(s => s.level === 'high').length;
  const medZones    = Object.values(crowdState).filter(s => s.level === 'medium').length;
  const lowZones    = Object.values(crowdState).filter(s => s.level === 'low').length;
  const avgWait     = Math.round(QUEUE_FACILITIES.reduce((s, f) => s + getWaitTime(f.id), 0) / QUEUE_FACILITIES.length);

  page.innerHTML = `
    <!-- Venue Banner -->
    ${renderVenueBanner()}

    <!-- Welcome Banner -->
    <div style="background:linear-gradient(135deg,rgba(6,182,212,0.15),rgba(59,130,246,0.1));border:1px solid rgba(6,182,212,0.2);border-radius:var(--radius);padding:20px 24px;margin-bottom:24px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">
      <div>
        <div style="font-size:20px;font-weight:700">Welcome to Smart Stadium Assistant 🏟️</div>
        <div class="text-sm text-muted mt-8">${activeVenue ? `${activeVenue.event} · ${activeVenue.city}` : 'Select a venue to get started'} · ${new Date().toLocaleDateString('en-GB', { weekday:'long', day:'numeric', month:'long' })}</div>
      </div>
      <div class="flex gap-8">
        <button class="btn btn-cyan" onclick="navigate('assistant', document.querySelector('[data-page=assistant]'))">
          <i class="fa fa-robot"></i> Ask AI
        </button>
        <button class="btn btn-outline" onclick="navigate('heatmap', document.querySelector('[data-page=heatmap]'))">
          <i class="fa fa-map"></i> View Map
        </button>
      </div>
    </div>

    <!-- Stat Cards -->
    <div class="grid-4 mb-20">
      <div class="stat-card">
        <div class="stat-icon" style="background:rgba(239,68,68,0.15);color:var(--crowd-high)">
          <i class="fa fa-fire"></i>
        </div>
        <div class="stat-info">
          <div class="stat-value">${highZones}</div>
          <div class="stat-label">High Crowd Zones</div>
          <div class="stat-change up">⚠️ Needs attention</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:rgba(16,185,129,0.15);color:var(--accent-green)">
          <i class="fa fa-check-circle"></i>
        </div>
        <div class="stat-info">
          <div class="stat-value">${lowZones}</div>
          <div class="stat-label">Safe Zones</div>
          <div class="stat-change down">✅ Clear to use</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:rgba(245,158,11,0.15);color:var(--accent-yellow)">
          <i class="fa fa-clock"></i>
        </div>
        <div class="stat-info">
          <div class="stat-value">${avgWait}<span style="font-size:14px;font-weight:400"> min</span></div>
          <div class="stat-label">Avg Queue Wait</div>
          <div class="stat-change up">↑ 3 min from last check</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:rgba(139,92,246,0.15);color:var(--accent-purple)">
          <i class="fa fa-trophy"></i>
        </div>
        <div class="stat-info">
          <div class="stat-value">${rewardPoints}</div>
          <div class="stat-label">Your Points</div>
          <div class="stat-change down">↑ Keep earning!</div>
        </div>
      </div>
    </div>

    <!-- Alerts + Quick Actions -->
    <div class="grid-2 mb-20">
      <!-- Active Alerts -->
      <div class="card">
        <div class="card-header">
          <div class="card-title"><i class="fa fa-triangle-exclamation"></i> Active Alerts</div>
          <span class="crowd-badge crowd-${alerts.length > 0 ? 'high' : 'low'}">${alerts.length} alerts</span>
        </div>
        ${alerts.length === 0
          ? `<div class="alert alert-success"><i class="fa fa-check-circle"></i> No critical alerts — stadium is operating normally</div>`
          : alerts.slice(0, 4).map(a => `
            <div class="alert alert-danger">
              <i class="fa fa-triangle-exclamation"></i>
              <div>
                <strong>${a.zone}</strong> is at ${a.pct}% capacity
                <div style="font-size:11px;margin-top:3px">Avoid this area — use alternative routes</div>
              </div>
            </div>`).join('')}
        <button class="btn btn-outline btn-sm w-full mt-12" onclick="navigate('heatmap', document.querySelector('[data-page=heatmap]'))">
          <i class="fa fa-map"></i> View Full Heatmap
        </button>
      </div>

      <!-- AI Recommendations -->
      <div class="card">
        <div class="card-header">
          <div class="card-title"><i class="fa fa-robot"></i> AI Recommendations</div>
          <span class="tag tag-blue">Live</span>
        </div>
        <div class="flex gap-12 mb-12">
          <div class="stat-icon" style="background:rgba(16,185,129,0.1);color:var(--accent-green);width:36px;height:36px;font-size:15px;flex-shrink:0">
            <i class="fa fa-utensils"></i>
          </div>
          <div>
            <div class="text-sm font-bold">Best Food: ${bestFood?.name || 'Food Court B'}</div>
            <div class="text-xs text-muted">${getWaitTime(bestFood?.id || 'food-b')} min wait · ${crowdState[bestFood?.id || 'food-b']?.pct}% full</div>
          </div>
        </div>
        <div class="flex gap-12 mb-12">
          <div class="stat-icon" style="background:rgba(59,130,246,0.1);color:var(--accent-blue);width:36px;height:36px;font-size:15px;flex-shrink:0">
            <i class="fa fa-door-open"></i>
          </div>
          <div>
            <div class="text-sm font-bold">Best Gate: ${bestGate?.name || 'Gate B'}</div>
            <div class="text-xs text-muted">${crowdState[bestGate?.id || 'gate-b']?.pct}% occupancy · fastest entry</div>
          </div>
        </div>
        <div class="flex gap-12">
          <div class="stat-icon" style="background:rgba(6,182,212,0.1);color:var(--accent-cyan);width:36px;height:36px;font-size:15px;flex-shrink:0">
            <i class="fa fa-restroom"></i>
          </div>
          <div>
            <div class="text-sm font-bold">Best WC: ${bestWash?.name || 'Washroom South'}</div>
            <div class="text-xs text-muted">${crowdState[bestWash?.id || 'wash-s']?.pct}% occupancy · no queue</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Crowd Overview + Activity -->
    <div class="grid-2">
      <!-- Crowd by zone type -->
      <div class="card">
        <div class="card-header">
          <div class="card-title"><i class="fa fa-chart-bar"></i> Crowd by Zone Type</div>
        </div>
        ${renderCrowdByType()}
      </div>

      <!-- Live Activity Feed -->
      <div class="card">
        <div class="card-header">
          <div class="card-title"><i class="fa fa-rss"></i> Live Activity Feed</div>
          <span class="live-dot"></span>
        </div>
        <div class="activity-feed">
          ${renderActivityFeed()}
        </div>
      </div>
    </div>

    <!-- Quick Navigation -->
    <div class="card mt-20">
      <div class="card-title mb-16"><i class="fa fa-bolt"></i> Quick Actions</div>
      <div class="grid-4">
        ${[
          { icon: 'fa-map-location-dot', label: 'Crowd Heatmap',   page: 'heatmap',    color: 'var(--accent-red)' },
          { icon: 'fa-clock',            label: 'Queue Times',      page: 'queue',      color: 'var(--accent-yellow)' },
          { icon: 'fa-route',            label: 'Get Directions',   page: 'navigation', color: 'var(--accent-cyan)' },
          { icon: 'fa-robot',            label: 'Ask AI',           page: 'assistant',  color: 'var(--accent-purple)' },
        ].map(a => `
          <div class="card" style="cursor:pointer;text-align:center;padding:20px;border-color:transparent;background:var(--bg-secondary)"
            onclick="navigate('${a.page}', document.querySelector('[data-page=${a.page}]'))"
            onmouseover="this.style.borderColor='${a.color}'" onmouseout="this.style.borderColor='transparent'">
            <i class="fa ${a.icon}" style="font-size:28px;color:${a.color};margin-bottom:10px;display:block"></i>
            <div class="text-sm font-bold">${a.label}</div>
          </div>`).join('')}
      </div>
    </div>
  `;
}

// ── Venue banner ──────────────────────────────────────────────
function renderVenueBanner() {
  if (!activeVenue) {
    return `<div style="background:rgba(6,182,212,0.08);border:1px solid rgba(6,182,212,0.2);border-radius:var(--radius);padding:14px 20px;margin-bottom:20px;font-size:13px;color:var(--text-secondary)">
      <i class="fa fa-location-dot" style="color:var(--accent-cyan)"></i>
      No venue selected — <a href="#" onclick="showWelcomeScreen()" style="color:var(--accent-cyan)">select a venue</a> to get personalised insights.
    </div>`;
  }
  const v = activeVenue;
  const sportLabel = v.sport || '';
  return `
    <div class="venue-banner" style="background:${v.color}0d;border-color:${v.color}33;margin-bottom:20px">
      <div class="venue-banner-left">
        <span class="venue-banner-emoji">${v.emoji}</span>
        <div>
          <div class="venue-banner-name">Currently Viewing: ${v.name}</div>
          <div class="venue-banner-event">${v.event} · ${v.city}</div>
          <div style="font-size:11px;color:var(--text-muted);margin-top:3px">${v.desc || ''}</div>
        </div>
      </div>
      <div class="flex items-center gap-8">
        <span class="venue-banner-mode" style="background:${v.color}22;color:${v.color}">
          <span class="live-dot" style="background:${v.color}"></span>
          ${v.eventMode}
        </span>
        <span style="font-size:11px;padding:3px 8px;border-radius:10px;background:var(--bg-card);color:var(--text-secondary)">
          ${sportLabel}
        </span>
        <button class="btn btn-outline btn-sm" onclick="showWelcomeScreen()">
          <i class="fa fa-repeat"></i> Change
        </button>
      </div>
    </div>`;
}

// ── Crowd by zone type ─────────────────────────────────────────
function renderCrowdByType() {
  const types = [
    { key: 'gate',     label: 'Gates',       ids: ['gate-a','gate-b','gate-c','gate-d'] },
    { key: 'food',     label: 'Food Courts', ids: ['food-a','food-b','food-c'] },
    { key: 'washroom', label: 'Washrooms',   ids: ['wash-n','wash-s','wash-e'] },
    { key: 'seating',  label: 'Seating',     ids: ['section-a','section-b'] },
  ];

  return types.map(t => {
    const avg = Math.round(t.ids.reduce((s, id) => s + (crowdState[id]?.pct || 0), 0) / t.ids.length);
    const level = avg >= 70 ? 'high' : avg >= 40 ? 'medium' : 'low';
    return `
      <div style="margin-bottom:14px">
        <div class="flex items-center justify-between mb-8">
          <span class="text-sm">${t.label}</span>
          <span class="crowd-badge crowd-${level}">${avg}%</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill progress-${level}" style="width:${avg}%"></div>
        </div>
      </div>`;
  }).join('');
}

// ── Activity feed ──────────────────────────────────────────────
function renderActivityFeed() {
  const vName = activeVenue ? activeVenue.name : 'Stadium';
  const items = [
    { color: 'var(--accent-red)',    text: `Gate A reached ${crowdState['gate-a']?.pct}% capacity at ${vName}`,  time: '2 min ago' },
    { color: 'var(--accent-green)',  text: `AI routed 47 fans to Gate B (less crowded)`,                         time: '4 min ago' },
    { color: 'var(--accent-yellow)', text: `Food Court A queue increased to ${getWaitTime('food-a')} min`,       time: '6 min ago' },
    { color: 'var(--accent-cyan)',   text: `Washroom South cleared — now at ${crowdState['wash-s']?.pct}%`,      time: '9 min ago' },
    { color: 'var(--accent-purple)', text: `${rewardPoints} reward points earned by attendees today`,            time: '12 min ago' },
    { color: 'var(--accent-green)',  text: `AI predicted rush — alerts sent to 200+ users at ${vName}`,         time: '15 min ago' },
  ];

  return items.map(item => `
    <div class="activity-item">
      <div class="activity-dot" style="background:${item.color}"></div>
      <div>
        <div class="activity-text">${item.text}</div>
        <div class="activity-time">${item.time}</div>
      </div>
    </div>`).join('');
}
