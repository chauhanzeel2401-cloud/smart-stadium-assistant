/**
 * heatmap.js — Crowd Heatmap Dashboard
 * Renders the stadium layout with crowd density overlays
 */

let rushModeActive = false;
let selectedZoneId = null;

// ── Render the full heatmap page ───────────────────────────────
function renderHeatmap() {
  const page = document.getElementById('page-heatmap');
  page.innerHTML = `
    <div class="section-header">
      <div class="section-title"><i class="fa fa-map-location-dot"></i> Crowd Heatmap</div>
      <div class="flex gap-8">
        <button class="btn btn-outline btn-sm" onclick="refreshHeatmap()">
          <i class="fa fa-rotate"></i> Refresh
        </button>
        <button class="btn ${rushModeActive ? 'btn-danger' : 'btn-outline'} btn-sm" id="rush-btn" onclick="toggleRushMode()">
          <i class="fa fa-bolt"></i> ${rushModeActive ? 'Rush Mode ON' : 'Match Day Rush'}
        </button>
      </div>
    </div>

    ${rushModeActive ? `
    <div class="alert alert-danger mb-16">
      <i class="fa fa-triangle-exclamation"></i>
      <div><strong>Match Day Rush Mode Active</strong> — Peak congestion simulated. Multiple zones are critically overcrowded. Use AI Navigation for safer routes.</div>
    </div>` : ''}

    <div class="grid-2" style="gap:20px">
      <!-- Stadium Map -->
      <div class="stadium-container" style="grid-column: 1 / -1">
        <div class="card-header">
          <div class="card-title"><i class="fa fa-map"></i> Stadium Layout — Live Crowd Density</div>
          <div class="heatmap-legend">
            <div class="legend-item"><div class="legend-dot" style="background:var(--crowd-high)"></div> High (70%+)</div>
            <div class="legend-item"><div class="legend-dot" style="background:var(--crowd-medium)"></div> Medium (40–70%)</div>
            <div class="legend-item"><div class="legend-dot" style="background:var(--crowd-low)"></div> Low (&lt;40%)</div>
          </div>
        </div>
        <div id="stadium-map" class="stadium-svg-wrapper ${rushModeActive ? 'rush-mode-active' : ''}">
          ${renderStadiumSVG()}
        </div>
        <div style="text-align:center;margin-top:8px;font-size:11px;color:var(--text-muted)">
          Click any zone for details • Auto-refreshes every 30s
        </div>
      </div>

      <!-- Zone List -->
      <div class="zone-detail-panel">
        <div class="card-header">
          <div class="card-title"><i class="fa fa-list"></i> Zone Status</div>
          <span class="tag tag-blue">${Object.values(crowdState).filter(s => s.level === 'high').length} Critical</span>
        </div>
        <div id="zone-list">${renderZoneList()}</div>
      </div>

      <!-- Crowd Forecast -->
      <div class="card">
        <div class="card-header">
          <div class="card-title"><i class="fa fa-chart-line"></i> 30-Min Crowd Forecast</div>
          <span id="forecast-zone-name" class="text-sm text-muted">Select a zone</span>
        </div>
        <div id="forecast-panel">
          <div style="text-align:center;padding:30px;color:var(--text-muted);font-size:13px">
            <i class="fa fa-hand-pointer" style="font-size:24px;display:block;margin-bottom:8px"></i>
            Click a zone on the map to see its crowd forecast
          </div>
        </div>
      </div>
    </div>
  `;
}

// ── SVG Stadium Map ────────────────────────────────────────────
function renderStadiumSVG() {
  const svgZones = [
    // Gates
    { id: 'gate-a',    x: 2,   y: 38, w: 9,  h: 14, label: 'Gate A',       rx: 3 },
    { id: 'gate-b',    x: 89,  y: 38, w: 9,  h: 14, label: 'Gate B',       rx: 3 },
    { id: 'gate-c',    x: 44,  y: 2,  w: 12, h: 9,  label: 'Gate C',       rx: 3 },
    { id: 'gate-d',    x: 44,  y: 89, w: 12, h: 9,  label: 'Gate D',       rx: 3 },
    // Food courts
    { id: 'food-a',    x: 12,  y: 12, w: 18, h: 14, label: 'Food A',       rx: 4 },
    { id: 'food-b',    x: 70,  y: 12, w: 18, h: 14, label: 'Food B',       rx: 4 },
    { id: 'food-c',    x: 12,  y: 74, w: 18, h: 14, label: 'Food C',       rx: 4 },
    // Washrooms
    { id: 'wash-n',    x: 44,  y: 12, w: 12, h: 10, label: 'WC N',         rx: 3 },
    { id: 'wash-s',    x: 44,  y: 78, w: 12, h: 10, label: 'WC S',         rx: 3 },
    { id: 'wash-e',    x: 78,  y: 44, w: 10, h: 12, label: 'WC E',         rx: 3 },
    // Other
    { id: 'merch',     x: 70,  y: 74, w: 18, h: 14, label: 'Merch',        rx: 4 },
    { id: 'medic',     x: 12,  y: 44, w: 10, h: 12, label: 'Medical',      rx: 3 },
    // Seating sections
    { id: 'section-a', x: 22,  y: 27, w: 26, h: 46, label: 'Section A',    rx: 6 },
    { id: 'section-b', x: 52,  y: 27, w: 26, h: 46, label: 'Section B',    rx: 6 },
    // VIP / pitch
    { id: 'vip',       x: 34,  y: 38, w: 32, h: 24, label: 'VIP / Pitch',  rx: 8 },
  ];

  const svgItems = svgZones.map(z => {
    const state = crowdState[z.id] || { level: 'low', pct: 20 };
    const color = state.level === 'high' ? '#ef4444' : state.level === 'medium' ? '#f59e0b' : '#10b981';
    const opacity = 0.3 + (state.pct / 100) * 0.55;
    return `
      <g class="svg-zone" onclick="selectZone('${z.id}')" style="cursor:pointer">
        <rect x="${z.x}%" y="${z.y}%" width="${z.w}%" height="${z.h}%"
          rx="${z.rx}" fill="${color}" fill-opacity="${opacity}"
          stroke="${color}" stroke-opacity="0.7" stroke-width="1.5"
          class="zone-rect-${state.level}">
          <animate attributeName="fill-opacity" values="${opacity};${Math.min(1, opacity + 0.15)};${opacity}" dur="${state.level === 'high' ? '1.2s' : '2.5s'}" repeatCount="indefinite"/>
        </rect>
        <text x="${z.x + z.w / 2}%" y="${z.y + z.h / 2 - 2}%"
          text-anchor="middle" dominant-baseline="middle"
          fill="white" font-size="2.2" font-weight="700"
          style="text-shadow:0 1px 2px rgba(0,0,0,0.8)">${z.label}</text>
        <text x="${z.x + z.w / 2}%" y="${z.y + z.h / 2 + 3.5}%"
          text-anchor="middle" dominant-baseline="middle"
          fill="white" font-size="2" opacity="0.9">${state.pct}%</text>
      </g>`;
  }).join('');

  return `
    <svg viewBox="0 0 100 100" style="width:100%;height:auto;max-height:420px;background:linear-gradient(135deg,#0f172a,#1e293b);border-radius:12px;border:1px solid var(--border)">
      <!-- Stadium outline -->
      <ellipse cx="50" cy="50" rx="46" ry="46" fill="none" stroke="var(--border-light)" stroke-width="0.5" stroke-dasharray="2,2"/>
      <!-- Pitch -->
      <rect x="34" y="38" width="32" height="24" rx="8" fill="#166534" fill-opacity="0.6" stroke="#15803d" stroke-width="0.5"/>
      <line x1="50" y1="38" x2="50" y2="62" stroke="#15803d" stroke-width="0.3" stroke-opacity="0.5"/>
      <ellipse cx="50" cy="50" rx="5" ry="5" fill="none" stroke="#15803d" stroke-width="0.3" stroke-opacity="0.5"/>
      ${svgItems}
      <!-- Compass -->
      <text x="97" y="5" text-anchor="end" fill="var(--text-muted)" font-size="2.5">N↑</text>
    </svg>`;
}

// ── Zone list sidebar ──────────────────────────────────────────
function renderZoneList() {
  const sorted = [...ZONES].sort((a, b) => (crowdState[b.id]?.pct || 0) - (crowdState[a.id]?.pct || 0));
  return sorted.slice(0, 10).map(zone => {
    const state = crowdState[zone.id] || { level: 'low', pct: 0 };
    const colorMap = { high: 'var(--crowd-high)', medium: 'var(--crowd-medium)', low: 'var(--crowd-low)' };
    const bgMap = { high: 'rgba(239,68,68,0.1)', medium: 'rgba(245,158,11,0.1)', low: 'rgba(16,185,129,0.1)' };
    return `
      <div class="zone-list-item" onclick="selectZone('${zone.id}')" style="cursor:pointer">
        <div class="zone-list-left">
          <div class="zone-icon" style="background:${bgMap[state.level]};color:${colorMap[state.level]}">
            <i class="fa ${zone.icon}"></i>
          </div>
          <div>
            <div class="zone-name">${zone.name}</div>
            <div class="zone-sub">${state.pct}% capacity</div>
            <div class="progress-bar" style="width:120px">
              <div class="progress-fill progress-${state.level}" style="width:${state.pct}%"></div>
            </div>
          </div>
        </div>
        <div>
          <span class="crowd-badge crowd-${state.level}">${state.level}</span>
        </div>
      </div>`;
  }).join('');
}

// ── Select zone → show forecast ────────────────────────────────
function selectZone(zoneId) {
  selectedZoneId = zoneId;
  const zone = ZONES.find(z => z.id === zoneId);
  if (!zone) return;

  const forecast = getCrowdForecast(zoneId);
  const nameEl = document.getElementById('forecast-zone-name');
  const panel  = document.getElementById('forecast-panel');
  if (nameEl) nameEl.textContent = zone.name;

  const maxPct = Math.max(...forecast.map(f => f.pct));
  const bars = forecast.map(f => {
    const level = f.pct >= 70 ? 'high' : f.pct >= 40 ? 'medium' : 'low';
    const heightPct = (f.pct / 100) * 100;
    return `
      <div class="prediction-row">
        <div class="prediction-time">${f.time}</div>
        <div class="prediction-bar-wrap">
          <div class="progress-bar">
            <div class="progress-fill progress-${level}" style="width:${f.pct}%"></div>
          </div>
          <div class="prediction-label">${f.pct}% — ${level} crowd</div>
        </div>
      </div>`;
  }).join('');

  const trend = forecast[3].pct > forecast[0].pct ? '📈 Crowd expected to increase' : '📉 Crowd expected to ease';
  const warning = forecast[1].pct >= 70 ? `<div class="alert alert-warning mt-12"><i class="fa fa-triangle-exclamation"></i> This area will likely get crowded in 10 minutes</div>` : '';

  if (panel) panel.innerHTML = `
    ${bars}
    <div class="mt-12 text-sm text-muted">${trend}</div>
    ${warning}
  `;
}

// ── Refresh heatmap ────────────────────────────────────────────
function refreshHeatmap() {
  simulateCrowdUpdate(rushModeActive);
  renderHeatmap();
  updateGlobalBadge();
  showToast('🔄 Crowd data refreshed', 'info');
}

// ── Toggle rush mode ───────────────────────────────────────────
function toggleRushMode() {
  rushModeActive = !rushModeActive;
  if (rushModeActive) {
    // Force high crowd everywhere
    Object.keys(crowdState).forEach(id => {
      crowdState[id].pct = Math.min(100, crowdState[id].pct + 30);
      crowdState[id].level = crowdState[id].pct >= 70 ? 'high' : 'medium';
    });
    showNotification('⚡ Match Day Rush Mode — Avoid Gate A and Food Court A. Use Gate B for faster entry.');
    addRewardPoints(10, 'Checked rush mode alerts');
  } else {
    simulateCrowdUpdate(false);
    dismissNotification();
  }
  renderHeatmap();
  updateGlobalBadge();
}
