/**
 * app.js — Main Application Controller
 * Handles routing, 3-step onboarding, notifications, toasts, and auto-refresh
 */

// ── Current page ───────────────────────────────────────────────
let currentPage = 'dashboard';

// ── Onboarding state ───────────────────────────────────────────
let _obSportId   = null;   // selected sport in onboarding
let _obStadiumId = null;   // selected stadium in onboarding

// ── Page renderers ─────────────────────────────────────────────
const PAGE_RENDERERS = {
  dashboard:  renderDashboard,
  heatmap:    renderHeatmap,
  queue:      renderQueue,
  navigation: renderNavigation,
  assistant:  renderAssistant,
  rewards:    renderRewards,
};

const PAGE_TITLES = {
  dashboard:  'Dashboard',
  heatmap:    'Crowd Heatmap',
  queue:      'Queue Predictor',
  navigation: 'Navigation',
  assistant:  'AI Assistant',
  rewards:    'Rewards',
};

// ── Navigate ───────────────────────────────────────────────────
function navigate(page, linkEl) {
  if (currentPage === page) return;

  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(`page-${page}`)?.classList.add('active');

  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  if (linkEl) linkEl.classList.add('active');
  else document.querySelector(`[data-page="${page}"]`)?.classList.add('active');

  const titleEl = document.getElementById('page-title');
  if (titleEl) titleEl.textContent = PAGE_TITLES[page] || page;

  currentPage = page;
  PAGE_RENDERERS[page]?.();

  if (window.innerWidth <= 768) {
    document.getElementById('sidebar')?.classList.remove('mobile-open');
    document.getElementById('overlay')?.classList.remove('active');
  }
  addRewardPoints(1, `Visited ${PAGE_TITLES[page]}`);
}

// ── Sidebar toggle ─────────────────────────────────────────────
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const main    = document.getElementById('main-content');
  const overlay = document.getElementById('overlay');
  if (window.innerWidth <= 768) {
    sidebar?.classList.toggle('mobile-open');
    overlay?.classList.toggle('active');
  } else {
    sidebar?.classList.toggle('collapsed');
    main?.classList.toggle('expanded');
  }
}

// ── Notification banner ────────────────────────────────────────
function showNotification(text) {
  const banner = document.getElementById('notification-banner');
  const textEl = document.getElementById('notification-text');
  if (banner && textEl) { textEl.textContent = text; banner.classList.remove('hidden'); }
}
function dismissNotification() {
  document.getElementById('notification-banner')?.classList.add('hidden');
}

// ── Toast ──────────────────────────────────────────────────────
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const iconMap  = { info: 'fa-circle-info', success: 'fa-check-circle', warning: 'fa-triangle-exclamation', danger: 'fa-times-circle' };
  const colorMap = { info: 'var(--accent-cyan)', success: 'var(--accent-green)', warning: 'var(--accent-yellow)', danger: 'var(--accent-red)' };
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <i class="fa ${iconMap[type] || iconMap.info} toast-icon" style="color:${colorMap[type]}"></i>
    <span>${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove()"><i class="fa fa-times"></i></button>`;
  container.appendChild(toast);
  setTimeout(() => { toast.classList.add('fade-out'); setTimeout(() => toast.remove(), 300); }, 4000);
}

// ── Global crowd badge ─────────────────────────────────────────
function updateGlobalBadge() {
  const global = getGlobalCrowdLevel();
  const badge  = document.getElementById('global-crowd-badge');
  const text   = document.getElementById('global-crowd-text');
  if (text) text.textContent = global.label;
  if (badge) {
    badge.className = 'crowd-level-badge';
    badge.style.background  = `${global.color}22`;
    badge.style.color       = global.color;
    badge.style.borderColor = `${global.color}44`;
  }
}

// ── Clock ──────────────────────────────────────────────────────
function updateClock() {
  const el = document.getElementById('time-display');
  if (el) el.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

// ── Auto-refresh ───────────────────────────────────────────────
function startAutoRefresh() {
  setInterval(() => {
    simulateCrowdUpdate(rushModeActive);
    updateGlobalBadge();
    PAGE_RENDERERS[currentPage]?.();
    const alerts = getActiveAlerts();
    if (alerts.length > 0 && Math.random() > 0.6) {
      const a = alerts[Math.floor(Math.random() * alerts.length)];
      const prefix = activeVenue ? `${activeVenue.name}: ` : '';
      showToast(`⚠️ ${prefix}${a.zone} is now at ${a.pct}% capacity`, 'warning');
    }
  }, 30000);
}

// ── Predictive alerts ──────────────────────────────────────────
function startPredictiveAlerts() {
  let idx = 0;
  const generic = [
    '🔮 AI Prediction: Gate A will reach 95% in ~10 min — consider using Gate B',
    '📊 Food Court A queue growing — Food Court B recommended (5 min wait)',
    '⚡ Half-time approaching — expect 30% crowd surge in concourses',
    '✅ Washroom South is clear — best time to visit now',
    '🧭 AI suggests moving to your seat now to avoid corridor congestion',
  ];
  setInterval(() => {
    const note = getVenuePredictiveNote();
    showToast((idx === 0 && note) ? `🔮 ${note}` : generic[idx % generic.length], 'info');
    idx++;
  }, 45000);
}

// ── Venue dropdown toggle ──────────────────────────────────────
function toggleVenueDropdown() {
  const menu = document.getElementById('venue-dropdown-menu');
  const btn  = document.getElementById('venue-switcher-btn');
  if (!menu) return;
  const isHidden = menu.classList.contains('hidden');
  menu.classList.toggle('hidden', !isHidden);
  btn?.classList.toggle('open', isHidden);
  if (isHidden) {
    setTimeout(() => document.addEventListener('click', _closeDropdownOutside, { once: true }), 10);
  }
}
function _closeDropdownOutside(e) {
  const sw = document.getElementById('venue-switcher');
  if (sw && !sw.contains(e.target)) {
    document.getElementById('venue-dropdown-menu')?.classList.add('hidden');
    document.getElementById('venue-switcher-btn')?.classList.remove('open');
  }
}

// ══════════════════════════════════════════════════════════════
//  3-STEP ONBOARDING FLOW
// ══════════════════════════════════════════════════════════════

function showOnboardingFlow() {
  const overlay = document.getElementById('welcome-overlay');
  if (!overlay) return;
  _obSportId   = null;
  _obStadiumId = null;
  overlay.innerHTML = `<div class="onboarding-overlay" id="ob-overlay">${_renderStep1()}</div>`;
}

// ── Step progress bar HTML ─────────────────────────────────────
function _progressBar(activeStep) {
  const steps = ['Sport', 'Stadium', 'Dashboard'];
  const dots = steps.map((label, i) => {
    const n = i + 1;
    const cls = n < activeStep ? 'done' : n === activeStep ? 'active' : '';
    const inner = n < activeStep ? '<i class="fa fa-check" style="font-size:10px"></i>' : n;
    return `
      <div class="ob-step-dot-wrap">
        <div class="ob-step-dot ${cls}">${inner}<span class="ob-step-label">${label}</span></div>
      </div>
      ${i < steps.length - 1 ? `<div class="ob-step-line ${n < activeStep ? 'done' : ''}"></div>` : ''}`;
  }).join('');
  return `<div class="ob-progress" style="margin-bottom:36px">${dots}</div>`;
}

// ── STEP 1: Sport selection ────────────────────────────────────
function _renderStep1() {
  const cards = Object.values(SPORTS).map(s => `
    <div class="sport-card" id="sc-${s.id}" onclick="_selectSport('${s.id}')">
      <div class="sport-card-check" style="background:${s.color}"><i class="fa fa-check"></i></div>
      <span class="sport-card-emoji">${s.emoji}</span>
      <div class="sport-card-label">${s.label}</div>
      <div class="sport-card-desc">${s.desc}</div>
    </div>`).join('');

  return `
    <div class="onboarding-step" id="ob-step">
      <div class="ob-brand">
        <div class="ob-brand-icon"><i class="fa fa-shield-halved"></i></div>
        <div>
          <div class="ob-brand-name">StadiumAI</div>
          <div class="ob-brand-sub">Smart Stadium Assistant</div>
        </div>
      </div>
      ${_progressBar(1)}
      <div class="ob-heading">
        <div class="ob-title">What event are you attending?</div>
        <div class="ob-sub">Select your sport or event type to get personalised AI-powered insights</div>
      </div>
      <div class="sport-grid">${cards}</div>
      <button class="ob-continue-btn" id="ob-btn" disabled onclick="_goToStep2()">
        <i class="fa fa-arrow-right"></i> Continue
      </button>
    </div>`;
}

// ── STEP 2: Stadium selection ──────────────────────────────────
function _renderStep2(sportId) {
  const sport    = SPORTS[sportId];
  const stadiums = STADIUMS_BY_SPORT[sportId] || [];

  const cards = stadiums.map(s => `
    <div class="stadium-card" id="stc-${s.id}" onclick="_selectStadium('${s.id}')">
      <div class="stadium-card-check" style="background:${s.color}"><i class="fa fa-check"></i></div>
      <div class="stadium-card-top">
        <div class="stadium-card-name">${s.name}</div>
        <div class="stadium-card-capacity">${(s.capacity/1000).toFixed(0)}K seats</div>
      </div>
      <div class="stadium-card-city"><i class="fa fa-location-dot" style="font-size:10px"></i> ${s.city}</div>
      <div class="stadium-card-event">${s.event}</div>
      <div class="stadium-card-desc">${s.desc}</div>
      <div class="stadium-card-signature" style="background:${s.color}18;color:${s.color}">
        ${s.signature}
      </div>
    </div>`).join('');

  return `
    <div class="onboarding-step" id="ob-step">
      <div class="ob-brand">
        <div class="ob-brand-icon"><i class="fa fa-shield-halved"></i></div>
        <div>
          <div class="ob-brand-name">StadiumAI</div>
          <div class="ob-brand-sub">Smart Stadium Assistant</div>
        </div>
      </div>
      ${_progressBar(2)}
      <button class="ob-back-btn" onclick="_goToStep1()">
        <i class="fa fa-arrow-left"></i> Back
      </button>
      <div class="ob-heading">
        <div class="ob-title">Choose your stadium</div>
        <div class="ob-sub">
          <span class="ob-sport-badge" style="background:${sport.color}18;color:${sport.color};border-color:${sport.color}44">
            ${sport.emoji} ${sport.label}
          </span>
          &nbsp;Select a venue to load personalised crowd data
        </div>
      </div>
      <div class="stadium-grid">${cards}</div>
      <button class="ob-continue-btn" id="ob-btn" disabled onclick="_goToDashboard()">
        <i class="fa fa-arrow-right"></i> Enter Stadium
      </button>
    </div>`;
}

// ── Sport card click ───────────────────────────────────────────
window._selectSport = function(sportId) {
  _obSportId = sportId;
  const sport = SPORTS[sportId];
  document.querySelectorAll('.sport-card').forEach(c => {
    c.classList.remove('selected');
    c.style.borderColor = '';
    c.style.boxShadow   = '';
  });
  const card = document.getElementById(`sc-${sportId}`);
  if (card) {
    card.classList.add('selected');
    card.style.borderColor = sport.color;
    card.style.boxShadow   = `0 0 0 3px ${sport.color}33, 0 8px 24px rgba(0,0,0,0.25)`;
  }
  const btn = document.getElementById('ob-btn');
  if (btn) { btn.disabled = false; btn.innerHTML = `<i class="fa fa-arrow-right"></i> Continue with ${sport.label}`; }
};

// ── Stadium card click ─────────────────────────────────────────
window._selectStadium = function(stadiumId) {
  _obStadiumId = stadiumId;
  const stadiums = STADIUMS_BY_SPORT[_obSportId] || [];
  const stadium  = stadiums.find(s => s.id === stadiumId);
  if (!stadium) return;

  document.querySelectorAll('.stadium-card').forEach(c => {
    c.classList.remove('selected');
    c.style.borderColor = '';
    c.style.boxShadow   = '';
  });
  const card = document.getElementById(`stc-${stadiumId}`);
  if (card) {
    card.classList.add('selected');
    card.style.borderColor = stadium.color;
    card.style.boxShadow   = `0 0 0 3px ${stadium.color}33, 0 8px 24px rgba(0,0,0,0.25)`;
  }
  const btn = document.getElementById('ob-btn');
  if (btn) { btn.disabled = false; btn.innerHTML = `<i class="fa fa-door-open"></i> Enter ${stadium.name}`; }
};

// ── Step transitions ───────────────────────────────────────────
window._goToStep2 = function() {
  if (!_obSportId) return;
  _animateStepOut(() => {
    document.getElementById('ob-overlay').innerHTML = _renderStep2(_obSportId);
  });
};

window._goToStep1 = function() {
  _obStadiumId = null;
  _animateStepOut(() => {
    document.getElementById('ob-overlay').innerHTML = _renderStep1();
    // Re-select sport if already chosen
    if (_obSportId) {
      const sport = SPORTS[_obSportId];
      const card  = document.getElementById(`sc-${_obSportId}`);
      if (card) {
        card.classList.add('selected');
        card.style.borderColor = sport.color;
        card.style.boxShadow   = `0 0 0 3px ${sport.color}33`;
      }
      const btn = document.getElementById('ob-btn');
      if (btn) { btn.disabled = false; btn.innerHTML = `<i class="fa fa-arrow-right"></i> Continue with ${sport.label}`; }
    }
  });
};

window._goToDashboard = function() {
  if (!_obSportId || !_obStadiumId) return;

  // Apply venue
  applyVenue(_obStadiumId, _obSportId);
  buildVenueDropdown();
  updateSidebarVenueName();

  // Animate overlay out
  const inner = document.getElementById('ob-overlay');
  if (inner) inner.classList.add('hiding');

  setTimeout(() => {
    const overlay = document.getElementById('welcome-overlay');
    if (overlay) overlay.innerHTML = '';
  }, 450);

  renderDashboard();
  updateGlobalBadge();

  const venue = activeVenue;
  setTimeout(() => showToast(`${venue.emoji} Welcome to ${venue.name}! AI is monitoring all zones.`, 'success'), 500);
  setTimeout(() => {
    if (venue.alerts?.length > 0) showNotification(`${venue.emoji} ${venue.alerts[0]}`);
  }, 1800);
};

function _animateStepOut(callback) {
  const step = document.getElementById('ob-step');
  if (step) {
    step.classList.add('step-out');
    setTimeout(callback, 220);
  } else {
    callback();
  }
}

// ── Re-show onboarding (from "Change" button) ──────────────────
function showWelcomeScreen() {
  resetVenueSelection(); // defined in venue.js — clears storage + calls showOnboardingFlow
}

// ── Init ───────────────────────────────────────────────────────
function initApp() {
  // Mobile overlay
  const mobileOverlay = document.createElement('div');
  mobileOverlay.id = 'overlay';
  mobileOverlay.className = 'overlay-backdrop';
  mobileOverlay.onclick = toggleSidebar;
  document.body.appendChild(mobileOverlay);

  // Toast container
  const toastContainer = document.createElement('div');
  toastContainer.id = 'toast-container';
  toastContainer.className = 'toast-container';
  document.body.appendChild(toastContainer);

  // Extra CSS
  ['css/heatmap.css', 'css/components.css'].forEach(href => {
    if (!document.querySelector(`link[href="${href}"]`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet'; link.href = href;
      document.head.appendChild(link);
    }
  });

  // Restore saved selection
  loadSelectionFromStorage();

  if (activeVenue) {
    // Returning user — skip onboarding
    applyVenue(activeVenue);
    buildVenueDropdown();
    updateSidebarVenueName();
    renderDashboard();
    setTimeout(() => showToast(`${activeVenue.emoji} Welcome back to ${activeVenue.name}!`, 'success'), 700);
    setTimeout(() => {
      const alerts = getActiveAlerts();
      if (alerts.length > 0) showNotification(`⚠️ ${alerts[0].zone} is at ${alerts[0].pct}% capacity — consider an alternative route`);
    }, 2500);
  } else {
    // New user — show 3-step onboarding
    showOnboardingFlow();
    renderDashboard(); // render behind overlay
  }

  updateClock();
  setInterval(updateClock, 1000);
  updateGlobalBadge();
  startAutoRefresh();
  startPredictiveAlerts();
}

document.addEventListener('DOMContentLoaded', initApp);
