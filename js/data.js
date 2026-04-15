/**
 * data.js — Central data store for Smart Stadium Assistant
 * Simulates real-time stadium data (crowd, queues, zones, etc.)
 */

// ── Stadium Zones ──────────────────────────────────────────────
const ZONES = [
  { id: 'gate-a',    name: 'Gate A',        type: 'gate',      icon: 'fa-door-open',    capacity: 500,  x: 10,  y: 42, w: 80, h: 80 },
  { id: 'gate-b',    name: 'Gate B',        type: 'gate',      icon: 'fa-door-open',    capacity: 500,  x: 88,  y: 42, w: 80, h: 80 },
  { id: 'gate-c',    name: 'Gate C',        type: 'gate',      icon: 'fa-door-open',    capacity: 400,  x: 49,  y: 5,  w: 80, h: 80 },
  { id: 'gate-d',    name: 'Gate D',        type: 'gate',      icon: 'fa-door-open',    capacity: 400,  x: 49,  y: 80, w: 80, h: 80 },
  { id: 'food-a',    name: 'Food Court A',  type: 'food',      icon: 'fa-utensils',     capacity: 300,  x: 20,  y: 20, w: 70, h: 70 },
  { id: 'food-b',    name: 'Food Court B',  type: 'food',      icon: 'fa-utensils',     capacity: 300,  x: 78,  y: 20, w: 70, h: 70 },
  { id: 'food-c',    name: 'Food Court C',  type: 'food',      icon: 'fa-utensils',     capacity: 200,  x: 20,  y: 68, w: 70, h: 70 },
  { id: 'wash-n',    name: 'Washroom N',    type: 'washroom',  icon: 'fa-restroom',     capacity: 80,   x: 49,  y: 18, w: 50, h: 50 },
  { id: 'wash-s',    name: 'Washroom S',    type: 'washroom',  icon: 'fa-restroom',     capacity: 80,   x: 49,  y: 68, w: 50, h: 50 },
  { id: 'wash-e',    name: 'Washroom E',    type: 'washroom',  icon: 'fa-restroom',     capacity: 80,   x: 78,  y: 42, w: 50, h: 50 },
  { id: 'merch',     name: 'Merch Store',   type: 'merch',     icon: 'fa-shirt',        capacity: 150,  x: 78,  y: 68, w: 60, h: 60 },
  { id: 'medic',     name: 'Medical Bay',   type: 'medical',   icon: 'fa-kit-medical',  capacity: 50,   x: 20,  y: 42, w: 50, h: 50 },
  { id: 'section-a', name: 'Section A',     type: 'seating',   icon: 'fa-chair',        capacity: 2000, x: 35,  y: 30, w: 90, h: 90 },
  { id: 'section-b', name: 'Section B',     type: 'seating',   icon: 'fa-chair',        capacity: 2000, x: 63,  y: 30, w: 90, h: 90 },
  { id: 'vip',       name: 'VIP Lounge',    type: 'vip',       icon: 'fa-star',         capacity: 200,  x: 49,  y: 42, w: 60, h: 60 },
];

// ── Crowd density levels ───────────────────────────────────────
const CROWD_LEVELS = ['low', 'medium', 'high'];

// ── Initial crowd state ────────────────────────────────────────
let crowdState = {
  'gate-a':    { level: 'high',   pct: 88 },
  'gate-b':    { level: 'medium', pct: 52 },
  'gate-c':    { level: 'low',    pct: 22 },
  'gate-d':    { level: 'medium', pct: 45 },
  'food-a':    { level: 'high',   pct: 91 },
  'food-b':    { level: 'low',    pct: 18 },
  'food-c':    { level: 'medium', pct: 60 },
  'wash-n':    { level: 'medium', pct: 55 },
  'wash-s':    { level: 'low',    pct: 25 },
  'wash-e':    { level: 'high',   pct: 80 },
  'merch':     { level: 'medium', pct: 48 },
  'medic':     { level: 'low',    pct: 10 },
  'section-a': { level: 'high',   pct: 95 },
  'section-b': { level: 'high',   pct: 92 },
  'vip':       { level: 'low',    pct: 30 },
};

// ── Queue data ─────────────────────────────────────────────────
const QUEUE_FACILITIES = [
  { id: 'food-a',  name: 'Food Stall A',   location: 'North Stand',  icon: 'fa-burger',    color: '#f59e0b', type: 'food' },
  { id: 'food-b',  name: 'Food Stall B',   location: 'East Wing',    icon: 'fa-pizza-slice',color: '#ef4444', type: 'food' },
  { id: 'food-c',  name: 'Food Stall C',   location: 'South Stand',  icon: 'fa-hotdog',    color: '#8b5cf6', type: 'food' },
  { id: 'wash-n',  name: 'Washroom N',     location: 'North Block',  icon: 'fa-restroom',  color: '#3b82f6', type: 'washroom' },
  { id: 'wash-s',  name: 'Washroom S',     location: 'South Block',  icon: 'fa-restroom',  color: '#06b6d4', type: 'washroom' },
  { id: 'wash-e',  name: 'Washroom E',     location: 'East Block',   icon: 'fa-restroom',  color: '#10b981', type: 'washroom' },
  { id: 'gate-a',  name: 'Entry Gate A',   location: 'West Side',    icon: 'fa-door-open', color: '#ef4444', type: 'gate' },
  { id: 'gate-b',  name: 'Entry Gate B',   location: 'East Side',    icon: 'fa-door-open', color: '#10b981', type: 'gate' },
  { id: 'gate-c',  name: 'Exit Gate C',    location: 'North Side',   icon: 'fa-sign-out-alt', color: '#f59e0b', type: 'gate' },
  { id: 'merch',   name: 'Merch Store',    location: 'South-East',   icon: 'fa-shirt',     color: '#8b5cf6', type: 'merch' },
];

// ── Navigation locations ───────────────────────────────────────
const NAV_LOCATIONS = [
  { id: 'entrance',  name: 'Main Entrance',   icon: '🚪' },
  { id: 'seat-a12',  name: 'Seat A12',        icon: '💺' },
  { id: 'seat-b34',  name: 'Seat B34',        icon: '💺' },
  { id: 'seat-c56',  name: 'Seat C56',        icon: '💺' },
  { id: 'food-a',    name: 'Food Court A',    icon: '🍔' },
  { id: 'food-b',    name: 'Food Court B',    icon: '🍕' },
  { id: 'food-c',    name: 'Food Court C',    icon: '🌭' },
  { id: 'wash-n',    name: 'Washroom North',  icon: '🚻' },
  { id: 'wash-s',    name: 'Washroom South',  icon: '🚻' },
  { id: 'wash-e',    name: 'Washroom East',   icon: '🚻' },
  { id: 'gate-a',    name: 'Gate A',          icon: '🚪' },
  { id: 'gate-b',    name: 'Gate B',          icon: '🚪' },
  { id: 'gate-c',    name: 'Gate C',          icon: '🚪' },
  { id: 'vip',       name: 'VIP Lounge',      icon: '⭐' },
  { id: 'medic',     name: 'Medical Bay',     icon: '🏥' },
  { id: 'merch',     name: 'Merch Store',     icon: '👕' },
  { id: 'parking',   name: 'Parking Area',    icon: '🅿️' },
];

// ── Pre-defined routes (from → to → steps) ────────────────────
const ROUTES = {
  'entrance→seat-a12': {
    distance: '320m', time: '4 min', congestion: 'low',
    steps: [
      { label: 'Main Entrance', desc: 'Start at the main entrance turnstile', type: 'start' },
      { label: 'Gate B', desc: 'Head through Gate B (less crowded)', type: 'waypoint' },
      { label: 'Corridor 2', desc: 'Follow Corridor 2 signs eastward', type: 'waypoint' },
      { label: 'Section A Stairs', desc: 'Take stairs up to Level 1', type: 'waypoint' },
      { label: 'Seat A12', desc: 'Your seat is in Row A, position 12', type: 'end' },
    ],
    reasoning: 'Gate B is recommended because it currently has 52% occupancy vs Gate A at 88%. Corridor 2 avoids the congested Food Court A area. Estimated 4 minutes walking time.',
  },
  'seat-a12→food-b': {
    distance: '180m', time: '2 min', congestion: 'low',
    steps: [
      { label: 'Seat A12', desc: 'Leave your seat during half-time', type: 'start' },
      { label: 'Section A Exit', desc: 'Use the nearest aisle exit', type: 'waypoint' },
      { label: 'East Concourse', desc: 'Turn right onto East Concourse', type: 'waypoint' },
      { label: 'Food Court B', desc: 'Only 18% occupancy — shortest queue', type: 'end' },
    ],
    reasoning: 'Food Court B is recommended because it has only 18% occupancy and an estimated 5-minute wait, compared to Food Court A (91% occupancy, 22-min wait). East Concourse is currently clear.',
  },
  'entrance→food-b': {
    distance: '200m', time: '3 min', congestion: 'low',
    steps: [
      { label: 'Main Entrance', desc: 'Enter through the main turnstile', type: 'start' },
      { label: 'Gate B', desc: 'Proceed through Gate B', type: 'waypoint' },
      { label: 'East Wing', desc: 'Follow signs to East Wing', type: 'waypoint' },
      { label: 'Food Court B', desc: 'Low traffic — best option right now', type: 'end' },
    ],
    reasoning: 'This route avoids the congested Gate A and Food Court A. Gate B and East Wing are both under 55% capacity, making this the fastest and least crowded path.',
  },
  'seat-a12→wash-s': {
    distance: '150m', time: '2 min', congestion: 'low',
    steps: [
      { label: 'Seat A12', desc: 'Exit your row toward the aisle', type: 'start' },
      { label: 'South Corridor', desc: 'Head south along the inner corridor', type: 'waypoint' },
      { label: 'Washroom South', desc: 'Only 25% occupancy — no queue', type: 'end' },
    ],
    reasoning: 'Washroom South is the best option with only 25% occupancy. Washroom East is at 80% and Washroom North at 55%. South Corridor is currently clear.',
  },
};

// ── Fallback generic route generator ──────────────────────────
function generateRoute(fromId, toId) {
  const from = NAV_LOCATIONS.find(l => l.id === fromId);
  const to   = NAV_LOCATIONS.find(l => l.id === toId);
  if (!from || !to) return null;

  // Pick least-crowded gate as waypoint
  const gates = ['gate-a', 'gate-b', 'gate-c'];
  const bestGate = gates.reduce((best, g) =>
    (crowdState[g]?.pct || 100) < (crowdState[best]?.pct || 100) ? g : best
  );
  const gateZone = ZONES.find(z => z.id === bestGate);

  return {
    distance: `${Math.floor(Math.random() * 300 + 100)}m`,
    time: `${Math.floor(Math.random() * 5 + 2)} min`,
    congestion: crowdState[bestGate]?.level || 'low',
    steps: [
      { label: from.name, desc: 'Starting point', type: 'start' },
      { label: gateZone?.name || 'Corridor', desc: `Use ${gateZone?.name || 'main corridor'} — currently ${crowdState[bestGate]?.level || 'low'} traffic`, type: 'waypoint' },
      { label: to.name, desc: 'Your destination', type: 'end' },
    ],
    reasoning: `${gateZone?.name || 'This route'} is recommended because it currently has the lowest congestion (${crowdState[bestGate]?.pct || '?'}% occupancy). AI analysis suggests this path minimises walking time and avoids high-density zones.`,
  };
}

// ── Simulate crowd update ──────────────────────────────────────
function simulateCrowdUpdate(rushMode = false) {
  Object.keys(crowdState).forEach(id => {
    const current = crowdState[id].pct;
    let delta = (Math.random() - 0.5) * (rushMode ? 20 : 10);
    let newPct = Math.min(100, Math.max(0, current + delta));
    if (rushMode) newPct = Math.min(100, newPct + 15); // push higher in rush mode
    crowdState[id].pct = Math.round(newPct);
    crowdState[id].level = newPct >= 70 ? 'high' : newPct >= 40 ? 'medium' : 'low';
  });
}

// ── Compute queue wait time from crowd pct ─────────────────────
function getWaitTime(facilityId) {
  const pct = crowdState[facilityId]?.pct ?? 50;
  // Base wait: 0–30 min scaled by occupancy
  return Math.round((pct / 100) * 30);
}

// ── Get global crowd level ─────────────────────────────────────
function getGlobalCrowdLevel() {
  const vals = Object.values(crowdState).map(s => s.pct);
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  if (avg >= 65) return { level: 'high',   label: 'High Crowd',   color: 'var(--crowd-high)' };
  if (avg >= 40) return { level: 'medium', label: 'Moderate',     color: 'var(--crowd-medium)' };
  return              { level: 'low',    label: 'Low Crowd',    color: 'var(--crowd-low)' };
}

// ── Alerts based on crowd state ────────────────────────────────
function getActiveAlerts() {
  const alerts = [];
  Object.entries(crowdState).forEach(([id, state]) => {
    if (state.level === 'high') {
      const zone = ZONES.find(z => z.id === id);
      if (zone) alerts.push({ zone: zone.name, pct: state.pct, id });
    }
  });
  return alerts;
}

// ── Predictive crowd forecast (next 30 min) ───────────────────
function getCrowdForecast(zoneId) {
  const base = crowdState[zoneId]?.pct ?? 50;
  return [
    { time: 'Now',    pct: base },
    { time: '+10min', pct: Math.min(100, base + Math.round((Math.random() - 0.3) * 15)) },
    { time: '+20min', pct: Math.min(100, base + Math.round((Math.random() - 0.2) * 20)) },
    { time: '+30min', pct: Math.min(100, base + Math.round((Math.random() - 0.1) * 25)) },
  ];
}

// ── Reward points store ────────────────────────────────────────
let rewardPoints = 120;
let rewardActions = [];

function addRewardPoints(pts, reason) {
  rewardPoints += pts;
  rewardActions.push({ pts, reason, time: new Date().toLocaleTimeString() });
}
