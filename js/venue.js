/**
 * venue.js — Sport-Based Venue Selection Flow
 * Step 1: Sport selection  →  Step 2: Stadium selection  →  Step 3: Dashboard
 */

// ── Sports catalogue ───────────────────────────────────────────
const SPORTS = {
  cricket: {
    id:    'cricket',
    label: 'Cricket',
    emoji: '🏏',
    color: '#3b82f6',
    desc:  'International & domestic cricket matches',
    icon:  'fa-baseball-bat-ball',
  },
  ipl: {
    id:    'ipl',
    label: 'IPL Match',
    emoji: '🏆',
    color: '#f59e0b',
    desc:  'Indian Premier League T20 matches',
    icon:  'fa-trophy',
  },
  football: {
    id:    'football',
    label: 'Football',
    emoji: '⚽',
    color: '#10b981',
    desc:  'ISL, I-League & international football',
    icon:  'fa-futbol',
  },
  concert: {
    id:    'concert',
    label: 'Concert / Event',
    emoji: '🎶',
    color: '#8b5cf6',
    desc:  'Live music, shows & entertainment events',
    icon:  'fa-music',
  },
};

// ── Stadium catalogue (keyed by sport) ────────────────────────
const STADIUMS_BY_SPORT = {
  cricket: [
    {
      id: 'wankhede', name: 'Wankhede Stadium', city: 'Mumbai, Maharashtra',
      capacity: 33000, built: 1974, surface: 'Grass',
      desc: 'Iconic sea-view stadium — home of Mumbai cricket',
      crowdProfile: {
        'gate-a': 72, 'gate-b': 45, 'gate-c': 30, 'gate-d': 55,
        'food-a': 94, 'food-b': 20, 'food-c': 88,
        'wash-n': 60, 'wash-s': 28, 'wash-e': 75,
        'merch': 65, 'medic': 12, 'section-a': 97, 'section-b': 95, 'vip': 40,
      },
      event: 'India vs Australia — T20 Match',
      scoreLabel: 'IND 186/4 (18.2)', scoreDetail: 'vs AUS',
      color: '#3b82f6',
      alerts: ['Food Court A critically overcrowded — try Food Court B', 'Washroom E queue long — use Washroom South'],
      aiContext: 'Wankhede Stadium (Mumbai, 33K capacity). Food courts surge during drinks breaks and innings changeovers. Gate B is typically the least congested entry.',
      predictiveNote: 'Innings break in ~15 min — expect a major food court surge. Move now to beat the rush.',
      signature: 'Food courts are the hotspot during innings breaks',
    },
    {
      id: 'narendramodi', name: 'Narendra Modi Stadium', city: 'Ahmedabad, Gujarat',
      capacity: 132000, built: 1982, surface: 'Grass',
      desc: "World's largest cricket stadium",
      crowdProfile: {
        'gate-a': 96, 'gate-b': 89, 'gate-c': 78, 'gate-d': 82,
        'food-a': 55, 'food-b': 48, 'food-c': 62,
        'wash-n': 70, 'wash-s': 35, 'wash-e': 68,
        'merch': 80, 'medic': 15, 'section-a': 99, 'section-b': 98, 'vip': 55,
      },
      event: 'India vs England — ODI Series',
      scoreLabel: 'ENG 245/8 (50)', scoreDetail: 'vs IND',
      color: '#f59e0b',
      alerts: ['All main gates heavily congested — allow extra entry time', 'Gate C (North) is least crowded right now'],
      aiContext: "Narendra Modi Stadium (Ahmedabad, 132K capacity) — world's largest. Gate congestion is the primary challenge. Use Gate C for fastest entry.",
      predictiveNote: 'Gate congestion peaks in 20 min as late arrivals enter. Use Gate C now.',
      signature: 'Extreme gate congestion due to massive 132K capacity',
    },
    {
      id: 'eden', name: 'Eden Gardens', city: 'Kolkata, West Bengal',
      capacity: 66000, built: 1864, surface: 'Grass',
      desc: 'The "Lord\'s of the East" — oldest & most iconic Indian stadium',
      crowdProfile: {
        'gate-a': 85, 'gate-b': 60, 'gate-c': 40, 'gate-d': 70,
        'food-a': 78, 'food-b': 35, 'food-c': 72,
        'wash-n': 65, 'wash-s': 30, 'wash-e': 80,
        'merch': 70, 'medic': 10, 'section-a': 98, 'section-b': 96, 'vip': 50,
      },
      event: 'KKR vs MI — IPL Qualifier',
      scoreLabel: 'KKR 178/6 (20)', scoreDetail: 'vs MI',
      color: '#06b6d4',
      alerts: ['Washroom E at 80% — use Washroom South', 'Gate A congested — Gate B recommended'],
      aiContext: 'Eden Gardens (Kolkata, 66K capacity). One of the loudest stadiums in the world. Washrooms and food courts see high demand during IPL matches.',
      predictiveNote: 'Super Over likely — expect crowd surge in all concourses in the next 5 minutes.',
      signature: 'Washrooms and food courts surge during IPL matches',
    },
    {
      id: 'chinnaswamy', name: 'M. Chinnaswamy Stadium', city: 'Bangalore, Karnataka',
      capacity: 40000, built: 1969, surface: 'Grass',
      desc: 'High-altitude stadium — home of RCB',
      crowdProfile: {
        'gate-a': 80, 'gate-b': 50, 'gate-c': 35, 'gate-d': 60,
        'food-a': 88, 'food-b': 25, 'food-c': 75,
        'wash-n': 55, 'wash-s': 22, 'wash-e': 70,
        'merch': 90, 'section-a': 96, 'section-b': 94, 'vip': 60,
        'medic': 8,
      },
      event: 'RCB vs CSK — IPL Match',
      scoreLabel: 'RCB 201/3 (20)', scoreDetail: 'vs CSK',
      color: '#ef4444',
      alerts: ['Merch Store at 90% — long wait expected', 'Food Court A very busy — try Food Court B'],
      aiContext: 'M. Chinnaswamy Stadium (Bangalore, 40K capacity). Merch store and food courts are the primary congestion points during RCB home games.',
      predictiveNote: 'RCB batting — merch store will surge at end of innings. Visit now or after the match.',
      signature: 'Merch store and food courts are primary congestion points',
    },
  ],

  ipl: [
    {
      id: 'wankhede_ipl', name: 'Wankhede Stadium', city: 'Mumbai, Maharashtra',
      capacity: 33000, built: 1974, surface: 'Grass',
      desc: 'MI home ground — electric IPL atmosphere',
      crowdProfile: {
        'gate-a': 90, 'gate-b': 55, 'gate-c': 38, 'gate-d': 65,
        'food-a': 96, 'food-b': 22, 'food-c': 90,
        'wash-n': 68, 'wash-s': 30, 'wash-e': 82,
        'merch': 88, 'medic': 14, 'section-a': 99, 'section-b': 97, 'vip': 70,
      },
      event: 'MI vs RCB — IPL 2025',
      scoreLabel: 'MI 195/4 (20)', scoreDetail: 'vs RCB',
      color: '#3b82f6',
      alerts: ['Food Court A at 96% — critical! Use Food Court B', 'Merch Store queue 30+ min — avoid during match'],
      aiContext: 'Wankhede during IPL (Mumbai Indians home). Food courts and merch store are critically congested. Gate B is the recommended entry.',
      predictiveNote: 'MI batting powerplay — food courts will surge at the end of the over. Move now.',
      signature: 'IPL atmosphere — food courts and merch at near-capacity',
    },
    {
      id: 'chinnaswamy_ipl', name: 'M. Chinnaswamy Stadium', city: 'Bangalore, Karnataka',
      capacity: 40000, built: 1969, surface: 'Grass',
      desc: 'RCB home — loudest IPL crowd in India',
      crowdProfile: {
        'gate-a': 88, 'gate-b': 52, 'gate-c': 40, 'gate-d': 68,
        'food-a': 92, 'food-b': 28, 'food-c': 80,
        'wash-n': 60, 'wash-s': 25, 'wash-e': 75,
        'merch': 95, 'medic': 10, 'section-a': 98, 'section-b': 96, 'vip': 75,
      },
      event: 'RCB vs KKR — IPL 2025',
      scoreLabel: 'RCB 210/2 (20)', scoreDetail: 'vs KKR',
      color: '#ef4444',
      alerts: ['Merch Store at 95% — 25+ min wait', 'Food Court A very busy — Food Court B recommended'],
      aiContext: 'Chinnaswamy during IPL (RCB home). Merch store is always at near-capacity. Food courts surge during powerplay overs.',
      predictiveNote: 'Virat Kohli batting — merch store will be mobbed. Visit after the innings.',
      signature: 'Merch store always near-capacity during RCB home games',
    },
    {
      id: 'eden_ipl', name: 'Eden Gardens', city: 'Kolkata, West Bengal',
      capacity: 66000, built: 1864, surface: 'Grass',
      desc: 'KKR home — 66K roaring fans',
      crowdProfile: {
        'gate-a': 92, 'gate-b': 65, 'gate-c': 45, 'gate-d': 78,
        'food-a': 82, 'food-b': 38, 'food-c': 76,
        'wash-n': 70, 'wash-s': 32, 'wash-e': 85,
        'merch': 75, 'medic': 12, 'section-a': 99, 'section-b': 98, 'vip': 60,
      },
      event: 'KKR vs DC — IPL 2025',
      scoreLabel: 'KKR 188/5 (20)', scoreDetail: 'vs DC',
      color: '#8b5cf6',
      alerts: ['Gate A at 92% — use Gate B or Gate C', 'Washroom E congested — Washroom South recommended'],
      aiContext: 'Eden Gardens during IPL (KKR home). Gate congestion is severe due to 66K capacity. Washrooms see high demand throughout the match.',
      predictiveNote: 'KKR chasing — gates will surge if they win. Plan your exit via Gate C now.',
      signature: 'Gate congestion severe — 66K capacity creates entry bottlenecks',
    },
  ],

  football: [
    {
      id: 'saltlake', name: 'Salt Lake Stadium', city: 'Kolkata, West Bengal',
      capacity: 85000, built: 1984, surface: 'Grass',
      desc: "India's largest football stadium — home of East Bengal & Mohun Bagan",
      crowdProfile: {
        'gate-a': 92, 'gate-b': 55, 'gate-c': 30, 'gate-d': 70,
        'food-a': 65, 'food-b': 28, 'food-c': 58,
        'wash-n': 72, 'wash-s': 25, 'wash-e': 80,
        'merch': 55, 'medic': 12, 'section-a': 98, 'section-b': 95, 'vip': 35,
      },
      event: 'East Bengal vs Mohun Bagan — ISL Derby',
      scoreLabel: '1 - 1', scoreDetail: 'East Bengal vs Mohun Bagan',
      color: '#ef4444',
      alerts: ['Gate A at 92% — use Gate B for faster entry', 'Washroom E congested — use Washroom South'],
      aiContext: "Salt Lake Stadium (Kolkata, 85K capacity) — India's largest football stadium. Gate congestion is the primary challenge during the Kolkata Derby.",
      predictiveNote: 'Half-time in 5 min — expect 40% surge in concourse traffic. Move to your seat now.',
      signature: 'Gate congestion dominates — 85K capacity creates bottlenecks',
    },
    {
      id: 'jln_delhi', name: 'Jawaharlal Nehru Stadium', city: 'New Delhi',
      capacity: 75000, built: 1982, surface: 'Grass',
      desc: 'Multi-purpose stadium — home of Delhi FC',
      crowdProfile: {
        'gate-a': 78, 'gate-b': 48, 'gate-c': 35, 'gate-d': 62,
        'food-a': 72, 'food-b': 30, 'food-c': 65,
        'wash-n': 60, 'wash-s': 22, 'wash-e': 70,
        'merch': 45, 'medic': 10, 'section-a': 95, 'section-b': 92, 'vip': 40,
      },
      event: 'Delhi FC vs Mumbai City — ISL',
      scoreLabel: '0 - 2', scoreDetail: 'Delhi FC vs Mumbai City',
      color: '#10b981',
      alerts: ['Gate A moderately congested — Gate B recommended', 'Food Court A busy — Food Court B available'],
      aiContext: 'Jawaharlal Nehru Stadium (Delhi, 75K capacity). Balanced crowd distribution. Gate A and Food Court A see the most congestion during ISL matches.',
      predictiveNote: 'Second half starting — expect crowd movement in corridors for the next 10 minutes.',
      signature: 'Balanced crowd distribution — gates and food courts equally busy',
    },
    {
      id: 'fatorda', name: 'Fatorda Stadium', city: 'Margao, Goa',
      capacity: 19000, built: 1989, surface: 'Grass',
      desc: 'Home of FC Goa — intimate football atmosphere',
      crowdProfile: {
        'gate-a': 70, 'gate-b': 40, 'gate-c': 25, 'gate-d': 50,
        'food-a': 80, 'food-b': 22, 'food-c': 68,
        'wash-n': 55, 'wash-s': 18, 'wash-e': 62,
        'merch': 60, 'medic': 8, 'section-a': 92, 'section-b': 88, 'vip': 45,
      },
      event: 'FC Goa vs ATK Mohun Bagan — ISL',
      scoreLabel: '2 - 0', scoreDetail: 'FC Goa vs ATK MB',
      color: '#f59e0b',
      alerts: ['Food Court A at 80% — try Food Court B', 'Gate A moderately busy — Gate B is clear'],
      aiContext: 'Fatorda Stadium (Goa, 19K capacity). Smaller venue — food courts fill up quickly. Gate B is typically clear throughout the match.',
      predictiveNote: 'FC Goa leading 2-0 — expect celebratory crowd movement. Concourses will be busy.',
      signature: 'Smaller venue — food courts fill up quickly',
    },
  ],

  concert: [
    {
      id: 'dypatil', name: 'DY Patil Stadium', city: 'Navi Mumbai, Maharashtra',
      capacity: 55000, built: 2008, surface: 'Artificial Turf',
      desc: 'Premier concert & multi-event venue near Mumbai',
      crowdProfile: {
        'gate-a': 88, 'gate-b': 42, 'gate-c': 68, 'gate-d': 32,
        'food-a': 72, 'food-b': 38, 'food-c': 58,
        'wash-n': 75, 'wash-s': 22, 'wash-e': 62,
        'merch': 96, 'medic': 20, 'section-a': 99, 'section-b': 97, 'vip': 88,
      },
      event: 'Arijit Singh — Live in Concert',
      scoreLabel: 'LIVE NOW', scoreDetail: 'Arijit Singh Live',
      color: '#8b5cf6',
      alerts: ['Merch Store at 96% — 30+ min wait', 'VIP Lounge near capacity — entry restricted'],
      aiContext: 'DY Patil Stadium (Navi Mumbai, 55K capacity). Merch store and VIP areas are critically congested during concerts. Gate B is the recommended entry.',
      predictiveNote: 'Opening act in 15 min — all gates will surge. Enter now to avoid delays.',
      signature: 'Merch store and VIP areas critically congested during concerts',
    },
    {
      id: 'jln_concert', name: 'JLN Stadium', city: 'New Delhi',
      capacity: 75000, built: 1982, surface: 'Grass',
      desc: 'Massive open-air concert venue in the capital',
      crowdProfile: {
        'gate-a': 82, 'gate-b': 45, 'gate-c': 60, 'gate-d': 35,
        'food-a': 68, 'food-b': 32, 'food-c': 55,
        'wash-n': 70, 'wash-s': 20, 'wash-e': 58,
        'merch': 92, 'medic': 18, 'section-a': 98, 'section-b': 96, 'vip': 80,
      },
      event: 'Coldplay — Music of the Spheres Tour',
      scoreLabel: 'LIVE NOW', scoreDetail: 'Coldplay World Tour',
      color: '#06b6d4',
      alerts: ['Merch Store at 92% — very long queue', 'Gate A congested — use Gate B'],
      aiContext: 'JLN Stadium (Delhi, 75K capacity). Merch store sees extreme demand for international concerts. Gate B is the fastest entry point.',
      predictiveNote: 'Main act starts in 20 min — expect all gates to reach peak capacity. Enter now.',
      signature: 'International concerts create extreme merch store demand',
    },
    {
      id: 'generic_arena', name: 'Generic Arena', city: 'Demo City',
      capacity: 45000, built: 2010, surface: 'Indoor',
      desc: 'Modern multi-purpose entertainment arena',
      crowdProfile: {
        'gate-a': 85, 'gate-b': 40, 'gate-c': 65, 'gate-d': 30,
        'food-a': 70, 'food-b': 35, 'food-c': 55,
        'wash-n': 72, 'wash-s': 20, 'wash-e': 60,
        'merch': 95, 'medic': 18, 'section-a': 98, 'section-b': 96, 'vip': 85,
      },
      event: 'The Weeknd — After Hours Tour',
      scoreLabel: 'LIVE NOW', scoreDetail: 'After Hours Tour',
      color: '#ec4899',
      alerts: ['Merch Store at 95% — expect 25+ min wait', 'Washroom North queue long — use Washroom South'],
      aiContext: 'Generic Arena (45K capacity). Merch stores and VIP areas see extremely high demand during concerts. Entry gates surge before the opening act.',
      predictiveNote: 'Opening act starts in 20 min — expect all gates to reach peak capacity. Enter now.',
      signature: 'Merch store always near-capacity — visit before doors open',
    },
  ],
};

// ── Active state ───────────────────────────────────────────────
let activeSport  = null;   // sport id string
let activeVenue  = null;   // full venue object

// ── localStorage persistence ───────────────────────────────────
const SSA_VERSION = 'v3'; // bump this to force re-onboarding for all users

function loadSelectionFromStorage() {
  try {
    // If version doesn't match, wipe everything → show onboarding
    const savedVersion = localStorage.getItem('ssa_version');
    if (savedVersion !== SSA_VERSION) {
      localStorage.removeItem('ssa_sport');
      localStorage.removeItem('ssa_venue_id');
      localStorage.removeItem('ssa_venue');
      localStorage.setItem('ssa_version', SSA_VERSION);
      return; // activeVenue stays null → onboarding shows
    }

    const sport   = localStorage.getItem('ssa_sport');
    const venueId = localStorage.getItem('ssa_venue_id');
    if (sport && SPORTS[sport]) activeSport = sport;
    if (sport && venueId) {
      const list = STADIUMS_BY_SPORT[sport] || [];
      const found = list.find(s => s.id === venueId);
      if (found) activeVenue = buildVenueObject(found, sport);
    }
  } catch (e) {}
}

function saveSelectionToStorage(sportId, venueId) {
  try {
    localStorage.setItem('ssa_version',  SSA_VERSION);
    localStorage.setItem('ssa_sport',    sportId);
    localStorage.setItem('ssa_venue_id', venueId);
  } catch (e) {}
}

function clearSelectionFromStorage() {
  try {
    localStorage.removeItem('ssa_sport');
    localStorage.removeItem('ssa_venue_id');
  } catch (e) {}
}

// ── Build a full venue object from a stadium entry ─────────────
function buildVenueObject(stadium, sportId) {
  const sport = SPORTS[sportId];
  return {
    ...stadium,
    sport:     sport.label,
    sportId:   sportId,
    sportEmoji: sport.emoji,
    emoji:     sport.emoji,
    eventMode: sportId === 'concert' ? 'Event Night' : 'Match Day',
  };
}

// ── Apply venue to app state ───────────────────────────────────
function applyVenue(venueIdOrObj, sportId) {
  let venue;
  if (typeof venueIdOrObj === 'object') {
    venue = venueIdOrObj;
  } else {
    const list = STADIUMS_BY_SPORT[sportId || activeSport] || [];
    const stadium = list.find(s => s.id === venueIdOrObj);
    if (!stadium) return;
    venue = buildVenueObject(stadium, sportId || activeSport);
  }

  activeVenue = venue;
  activeSport = venue.sportId;

  // Apply crowd profile to live crowdState
  Object.entries(venue.crowdProfile).forEach(([id, pct]) => {
    crowdState[id] = { pct, level: pct >= 70 ? 'high' : pct >= 40 ? 'medium' : 'low' };
  });

  saveSelectionToStorage(venue.sportId, venue.id);
  updateTopbarForVenue(venue);
  updateGlobalBadge();
}

// ── Update topbar ──────────────────────────────────────────────
function updateTopbarForVenue(venue) {
  const matchInfo = document.getElementById('topbar-match-info');
  if (matchInfo) {
    matchInfo.innerHTML = `
      <span style="font-size:16px">${venue.emoji}</span>
      <span>${venue.scoreDetail}</span>
      <span class="score-badge" style="background:${venue.color}">${venue.scoreLabel}</span>`;
  }
  const liveLabel = document.getElementById('topbar-live-label');
  if (liveLabel) liveLabel.textContent = venue.eventMode;

  const venuePill = document.getElementById('topbar-venue-pill');
  if (venuePill) {
    venuePill.textContent    = venue.name;
    venuePill.style.color    = venue.color;
    venuePill.style.borderColor = venue.color + '55';
    venuePill.style.background  = venue.color + '15';
  }
}

// ── Change venue from dropdown ─────────────────────────────────
function changeVenue(venueId, sportId) {
  const sId = sportId || activeSport;
  const list = STADIUMS_BY_SPORT[sId] || [];
  const stadium = list.find(s => s.id === venueId);
  if (!stadium) return;

  applyVenue(stadium, sId);
  if (PAGE_RENDERERS[currentPage]) PAGE_RENDERERS[currentPage]();

  showToast(`🏟️ Switched to ${stadium.name}`, 'success');
  if (stadium.alerts?.length > 0) {
    setTimeout(() => showNotification(`${SPORTS[sId]?.emoji || '🏟️'} ${stadium.alerts[0]}`), 800);
  }
  document.getElementById('venue-dropdown-menu')?.classList.add('hidden');
}

// ── Build topbar dropdown (all venues across all sports) ───────
function buildVenueDropdown() {
  const menu = document.getElementById('venue-dropdown-menu');
  if (!menu) return;

  const sections = Object.values(SPORTS).map(sport => {
    const stadiums = STADIUMS_BY_SPORT[sport.id] || [];
    const items = stadiums.map(s => `
      <div class="venue-dropdown-item ${activeVenue?.id === s.id ? 'active' : ''}"
        onclick="changeVenue('${s.id}','${sport.id}')">
        <span class="venue-dropdown-emoji">${sport.emoji}</span>
        <div class="venue-dropdown-info">
          <div class="venue-dropdown-name">${s.name}</div>
          <div class="venue-dropdown-sub">${sport.label} · ${s.city}</div>
        </div>
        ${activeVenue?.id === s.id ? '<div class="venue-dropdown-active-dot"></div>' : ''}
      </div>`).join('');
    return `
      <div class="venue-dropdown-sport-header" style="color:${sport.color}">
        ${sport.emoji} ${sport.label}
      </div>
      ${items}`;
  }).join('');

  menu.innerHTML = `
    <div class="venue-dropdown-header">Switch Venue</div>
    ${sections}
    <div class="venue-dropdown-reset" onclick="resetVenueSelection()">
      <i class="fa fa-rotate-left"></i> Change Sport & Venue
    </div>`;
}

// ── Reset — go back to sport selection ────────────────────────
function resetVenueSelection() {
  clearSelectionFromStorage();
  activeSport = null;
  activeVenue = null;
  document.getElementById('venue-dropdown-menu')?.classList.add('hidden');
  showOnboardingFlow();
}

// ── AI helpers ─────────────────────────────────────────────────
function getVenueAIContext()      { return activeVenue?.aiContext      || ''; }
function getVenuePredictiveNote() { return activeVenue?.predictiveNote || ''; }

// ── Update sidebar venue name ──────────────────────────────────
function updateSidebarVenueName() {
  const el = document.getElementById('sidebar-venue-name');
  if (el && activeVenue) el.textContent = activeVenue.name;
}
