/**
 * navigation.js — Intelligent Navigation System
 * Provides AI-driven route suggestions inside the stadium
 */

let currentRoute = null;
let navFrom = 'entrance';
let navTo   = 'seat-a12';

// ── Render navigation page ─────────────────────────────────────
function renderNavigation() {
  const page = document.getElementById('page-navigation');

  page.innerHTML = `
    <div class="section-header">
      <div class="section-title"><i class="fa fa-route"></i> Intelligent Navigation</div>
      <span class="tag tag-green"><i class="fa fa-robot"></i> AI-Powered</span>
    </div>

    <!-- Location Selector -->
    <div class="card mb-16">
      <div class="card-title mb-16"><i class="fa fa-map-pin"></i> Plan Your Route</div>
      <div class="location-selector">
        <div style="flex:1">
          <div class="text-xs text-muted mb-8">FROM</div>
          <select class="location-select w-full" id="nav-from" onchange="updateNavFrom(this.value)">
            ${NAV_LOCATIONS.map(l => `<option value="${l.id}" ${l.id === navFrom ? 'selected' : ''}>${l.icon} ${l.name}</option>`).join('')}
          </select>
        </div>
        <button class="swap-btn" onclick="swapLocations()" title="Swap locations">
          <i class="fa fa-arrow-right-arrow-left"></i>
        </button>
        <div style="flex:1">
          <div class="text-xs text-muted mb-8">TO</div>
          <select class="location-select w-full" id="nav-to" onchange="updateNavTo(this.value)">
            ${NAV_LOCATIONS.map(l => `<option value="${l.id}" ${l.id === navTo ? 'selected' : ''}>${l.icon} ${l.name}</option>`).join('')}
          </select>
        </div>
        <button class="btn btn-cyan" onclick="calculateRoute()" style="align-self:flex-end">
          <i class="fa fa-magnifying-glass-location"></i> Find Route
        </button>
      </div>
    </div>

    <!-- Route Result -->
    <div id="route-result">
      ${renderRouteResult()}
    </div>

    <!-- Quick Routes -->
    <div class="card mt-16">
      <div class="card-title mb-16"><i class="fa fa-bolt"></i> Quick Routes</div>
      <div class="grid-2">
        ${renderQuickRoutes()}
      </div>
    </div>

    <!-- Crowd-aware tips -->
    <div class="card mt-16">
      <div class="card-title mb-16"><i class="fa fa-lightbulb"></i> AI Navigation Tips</div>
      ${renderNavTips()}
    </div>
  `;
}

// ── Calculate and display route ────────────────────────────────
function calculateRoute() {
  navFrom = document.getElementById('nav-from')?.value || navFrom;
  navTo   = document.getElementById('nav-to')?.value   || navTo;

  if (navFrom === navTo) {
    showToast('⚠️ Please select different locations', 'warning');
    return;
  }

  // Look up pre-defined route or generate one
  const key = `${navFrom}→${navTo}`;
  currentRoute = ROUTES[key] || generateRoute(navFrom, navTo);

  const resultEl = document.getElementById('route-result');
  if (resultEl) resultEl.innerHTML = renderRouteResult();

  addRewardPoints(5, 'Used AI navigation');
  showToast('🧭 Route calculated using AI crowd analysis', 'success');
}

// ── Render route result ────────────────────────────────────────
function renderRouteResult() {
  if (!currentRoute) {
    // Show default route
    currentRoute = ROUTES['entrance→seat-a12'];
  }

  const route = currentRoute;
  const congestionColor = route.congestion === 'high' ? 'var(--crowd-high)' : route.congestion === 'medium' ? 'var(--crowd-medium)' : 'var(--crowd-low)';

  const stepsHtml = route.steps.map((step, i) => {
    const isActive = i === 1; // highlight middle step as "current"
    return `
      <div class="route-step">
        <div class="step-indicator">
          <div class="step-dot ${step.type} ${isActive ? 'active' : ''}">${i + 1}</div>
          ${i < route.steps.length - 1 ? `<div class="step-line ${isActive ? 'active' : ''}"></div>` : ''}
        </div>
        <div class="step-content">
          <div class="step-title">${step.label}</div>
          <div class="step-desc">${step.desc}</div>
          ${isActive ? `<div class="step-time"><i class="fa fa-location-crosshairs"></i> You are here</div>` : ''}
        </div>
      </div>`;
  }).join('');

  return `
    <div class="nav-route-card">
      <div class="flex items-center justify-between mb-16">
        <div class="card-title"><i class="fa fa-map-marked-alt"></i> Recommended Route</div>
        <div class="flex gap-8">
          <span class="tag tag-blue"><i class="fa fa-ruler"></i> ${route.distance}</span>
          <span class="tag tag-green"><i class="fa fa-clock"></i> ${route.time}</span>
          <span class="crowd-badge crowd-${route.congestion}">${route.congestion} traffic</span>
        </div>
      </div>

      ${stepsHtml}

      <div class="ai-reasoning-panel">
        <div class="ai-reasoning-panel-title"><i class="fa fa-brain"></i> AI Reasoning</div>
        <p>${route.reasoning}</p>
      </div>
    </div>`;
}

// ── Quick route buttons ────────────────────────────────────────
function renderQuickRoutes() {
  const quickRoutes = [
    { from: 'entrance', to: 'seat-a12', label: 'Entrance → Seat A12', icon: 'fa-chair' },
    { from: 'seat-a12', to: 'food-b',   label: 'Seat A12 → Food B',   icon: 'fa-burger' },
    { from: 'entrance', to: 'food-b',   label: 'Entrance → Food B',   icon: 'fa-pizza-slice' },
    { from: 'seat-a12', to: 'wash-s',   label: 'Seat A12 → WC South', icon: 'fa-restroom' },
  ];

  return quickRoutes.map(r => {
    const key = `${r.from}→${r.to}`;
    const route = ROUTES[key];
    const congestion = route?.congestion || 'low';
    return `
      <div class="card" style="cursor:pointer;padding:14px" onclick="loadQuickRoute('${r.from}','${r.to}')">
        <div class="flex items-center gap-12">
          <div class="stat-icon" style="background:rgba(6,182,212,0.1);color:var(--accent-cyan);width:36px;height:36px;font-size:16px">
            <i class="fa ${r.icon}"></i>
          </div>
          <div style="flex:1">
            <div class="text-sm font-bold">${r.label}</div>
            ${route ? `<div class="text-xs text-muted mt-8">${route.time} · ${route.distance}</div>` : ''}
          </div>
          <span class="crowd-badge crowd-${congestion}">${congestion}</span>
        </div>
      </div>`;
  }).join('');
}

// ── Load a quick route ─────────────────────────────────────────
function loadQuickRoute(from, to) {
  navFrom = from;
  navTo   = to;
  const key = `${from}→${to}`;
  currentRoute = ROUTES[key] || generateRoute(from, to);
  renderNavigation();
  addRewardPoints(5, 'Used quick route');
}

// ── Navigation tips ────────────────────────────────────────────
function renderNavTips() {
  const alerts = getActiveAlerts();
  const tips = [
    { icon: 'fa-triangle-exclamation', color: 'var(--accent-red)',    text: alerts.length > 0 ? `Avoid ${alerts[0].zone} — currently at ${alerts[0].pct}% capacity` : 'All main areas are within safe capacity' },
    { icon: 'fa-clock',                color: 'var(--accent-yellow)', text: 'Best time to move: during the first 10 minutes of each half (lower concourse traffic)' },
    { icon: 'fa-route',                color: 'var(--accent-cyan)',   text: 'Use inner corridors when outer concourses are congested — typically 30% less crowded' },
    { icon: 'fa-star',                 color: 'var(--accent-purple)', text: 'Choosing less crowded paths earns you Reward Points — check the Rewards tab!' },
  ];

  return tips.map(t => `
    <div class="flex gap-12 mb-12">
      <i class="fa ${t.icon}" style="color:${t.color};margin-top:2px;flex-shrink:0"></i>
      <div class="text-sm">${t.text}</div>
    </div>`).join('');
}

// ── Update handlers ────────────────────────────────────────────
function updateNavFrom(val) { navFrom = val; }
function updateNavTo(val)   { navTo   = val; }

function swapLocations() {
  const tmp = navFrom;
  navFrom = navTo;
  navTo   = tmp;
  renderNavigation();
}
