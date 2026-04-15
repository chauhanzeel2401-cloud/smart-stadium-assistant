/**
 * queue.js — Smart Queue Time Predictor
 * Displays estimated wait times for all facilities
 */

let queueFilter = 'all';

// ── Render queue page ──────────────────────────────────────────
function renderQueue() {
  const page = document.getElementById('page-queue');

  // Find best option per category
  const bestFood     = getBestFacility('food');
  const bestWashroom = getBestFacility('washroom');
  const bestGate     = getBestFacility('gate');

  page.innerHTML = `
    <div class="section-header">
      <div class="section-title"><i class="fa fa-clock"></i> Smart Queue Predictor</div>
      <button class="btn btn-outline btn-sm" onclick="refreshQueues()">
        <i class="fa fa-rotate"></i> Refresh
      </button>
    </div>

    <!-- AI Recommendations -->
    <div class="grid-3 mb-16">
      ${renderRecommendationCard('🍔 Food', bestFood, 'food')}
      ${renderRecommendationCard('🚻 Washroom', bestWashroom, 'washroom')}
      ${renderRecommendationCard('🚪 Gate', bestGate, 'gate')}
    </div>

    <!-- Filter tabs -->
    <div class="flex gap-8 mb-16">
      ${['all','food','washroom','gate','merch'].map(f => `
        <button class="btn btn-sm ${queueFilter === f ? 'btn-cyan' : 'btn-outline'}" onclick="setQueueFilter('${f}')">
          ${f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
        </button>`).join('')}
    </div>

    <!-- Queue Cards Grid -->
    <div class="grid-3" id="queue-grid">
      ${renderQueueCards()}
    </div>

    <!-- AI Insight -->
    <div class="ai-reasoning-panel mt-20">
      <div class="ai-reasoning-panel-title"><i class="fa fa-robot"></i> AI Queue Intelligence</div>
      <p>${generateQueueInsight()}</p>
    </div>
  `;
}

// ── Recommendation card ────────────────────────────────────────
function renderRecommendationCard(label, facility, type) {
  if (!facility) return '';
  const wait = getWaitTime(facility.id);
  const state = crowdState[facility.id] || { level: 'low', pct: 0 };
  return `
    <div class="card" style="border-color:var(--accent-green);background:rgba(16,185,129,0.05)">
      <div class="text-xs text-muted mb-8">✅ RECOMMENDED ${label.toUpperCase()}</div>
      <div class="flex items-center gap-12">
        <div class="stat-icon" style="background:rgba(16,185,129,0.15);color:var(--accent-green);font-size:22px">
          <i class="fa ${facility.icon}"></i>
        </div>
        <div>
          <div class="font-bold">${facility.name}</div>
          <div class="text-sm text-muted">${facility.location}</div>
          <div class="text-green font-bold mt-8">${wait} min wait</div>
        </div>
      </div>
      <div class="progress-bar mt-8">
        <div class="progress-fill progress-${state.level}" style="width:${state.pct}%"></div>
      </div>
      <div class="text-xs text-muted mt-8">${state.pct}% occupancy</div>
    </div>`;
}

// ── Queue cards ────────────────────────────────────────────────
function renderQueueCards() {
  const filtered = queueFilter === 'all'
    ? QUEUE_FACILITIES
    : QUEUE_FACILITIES.filter(f => f.type === queueFilter);

  return filtered.map(facility => {
    const wait  = getWaitTime(facility.id);
    const state = crowdState[facility.id] || { level: 'low', pct: 0 };
    const best  = getBestFacility(facility.type);
    const isRec = best && best.id === facility.id;

    const timeColor = wait <= 5 ? 'var(--accent-green)' : wait <= 15 ? 'var(--accent-yellow)' : 'var(--accent-red)';
    const trend = Math.random() > 0.5 ? '↑' : '↓';
    const trendColor = trend === '↑' ? 'var(--accent-red)' : 'var(--accent-green)';

    return `
      <div class="queue-card ${isRec ? 'recommended' : ''}">
        <div class="queue-header">
          <div class="queue-icon" style="background:${facility.color}22;color:${facility.color}">
            <i class="fa ${facility.icon}"></i>
          </div>
          <div>
            <div class="queue-name">${facility.name}</div>
            <div class="queue-location"><i class="fa fa-location-dot" style="font-size:10px"></i> ${facility.location}</div>
          </div>
        </div>

        <div class="wait-time-display">
          <div class="wait-time-number" style="color:${timeColor}">${wait}</div>
          <div class="wait-time-unit">min wait</div>
          <span style="margin-left:auto;font-size:12px;color:${trendColor}">${trend} ${Math.floor(Math.random()*3+1)} min</span>
        </div>

        <div class="progress-bar">
          <div class="progress-fill progress-${state.level}" style="width:${state.pct}%"></div>
        </div>

        <div class="queue-meta">
          <span class="crowd-badge crowd-${state.level}">${state.level}</span>
          <span>${state.pct}% full</span>
          <span>${Math.floor(state.pct * (ZONES.find(z=>z.id===facility.id)?.capacity||100)/100)} people</span>
        </div>

        ${isRec ? `<div class="alert alert-success mt-12" style="padding:8px 10px;font-size:11px">
          <i class="fa fa-check-circle"></i> Best option in this category
        </div>` : ''}
      </div>`;
  }).join('');
}

// ── Get best (lowest wait) facility of a type ──────────────────
function getBestFacility(type) {
  const facilities = QUEUE_FACILITIES.filter(f => f.type === type);
  if (!facilities.length) return null;
  return facilities.reduce((best, f) =>
    getWaitTime(f.id) < getWaitTime(best.id) ? f : best
  );
}

// ── Filter handler ─────────────────────────────────────────────
function setQueueFilter(filter) {
  queueFilter = filter;
  renderQueue();
}

// ── Refresh queues ─────────────────────────────────────────────
function refreshQueues() {
  simulateCrowdUpdate(rushModeActive);
  renderQueue();
  updateGlobalBadge();
  showToast('⏱ Queue times updated', 'info');
}

// ── AI insight text ────────────────────────────────────────────
function generateQueueInsight() {
  const alerts = getActiveAlerts();
  const bestFood = getBestFacility('food');
  const bestWash = getBestFacility('washroom');
  const bestGate = getBestFacility('gate');

  const parts = [];
  if (bestFood) parts.push(`${bestFood.name} has the shortest food queue at ${getWaitTime(bestFood.id)} minutes`);
  if (bestWash) parts.push(`${bestWash.name} is the least crowded washroom (${crowdState[bestWash.id]?.pct}% occupancy)`);
  if (bestGate) parts.push(`${bestGate.name} is the fastest entry/exit point right now`);
  if (alerts.length > 0) parts.push(`Avoid ${alerts[0].zone} — currently at ${alerts[0].pct}% capacity`);

  return parts.join('. ') + '. AI analysis updates every 30 seconds based on real-time crowd flow data.';
}
