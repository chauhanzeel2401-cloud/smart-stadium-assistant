/**
 * assistant.js — AI Chat Assistant
 * Handles the chatbot UI and simulated AI responses
 */

let chatHistory = [];
let isTyping = false;

// ── Render assistant page ──────────────────────────────────────
function renderAssistant() {
  const page = document.getElementById('page-assistant');
  page.innerHTML = `
    <div class="section-header">
      <div class="section-title"><i class="fa fa-robot"></i> AI Stadium Assistant</div>
      <button class="btn btn-outline btn-sm" onclick="clearChat()">
        <i class="fa fa-trash"></i> Clear
      </button>
    </div>

    <div style="display:grid;grid-template-columns:1fr 300px;gap:20px">
      <!-- Chat -->
      <div class="chat-container">
        <div class="chat-header">
          <div class="ai-avatar"><i class="fa fa-robot"></i></div>
          <div class="ai-info">
            <div class="ai-name">StadiumAI Assistant</div>
            <div class="ai-status">Online — Analysing live crowd data</div>
          </div>
          <span class="tag tag-blue">AI v2.1</span>
        </div>

        <div class="chat-messages" id="chat-messages">
          ${chatHistory.length === 0 ? renderWelcomeMessage() : chatHistory.map(renderMessage).join('')}
        </div>

        <div class="quick-suggestions" id="quick-suggestions">
          ${renderSuggestions()}
        </div>

        <div class="chat-input-area">
          <textarea class="chat-input" id="chat-input" placeholder="Ask me anything about the stadium..."
            rows="1" onkeydown="handleChatKey(event)" oninput="autoResize(this)"></textarea>
          <button class="chat-send-btn" onclick="sendMessage()">
            <i class="fa fa-paper-plane"></i>
          </button>
        </div>
      </div>

      <!-- Sidebar info -->
      <div>
        <div class="card mb-16">
          <div class="card-title mb-12"><i class="fa fa-circle-info"></i> Live Context</div>
          ${renderLiveContext()}
        </div>
        <div class="card">
          <div class="card-title mb-12"><i class="fa fa-question-circle"></i> Try Asking</div>
          ${renderSampleQuestions()}
        </div>
      </div>
    </div>
  `;

  // Auto-scroll to bottom
  setTimeout(() => {
    const msgs = document.getElementById('chat-messages');
    if (msgs) msgs.scrollTop = msgs.scrollHeight;
  }, 50);
}

// ── Welcome message ────────────────────────────────────────────
function renderWelcomeMessage() {
  const venueCtx = activeVenue
    ? `I have real-time access to crowd density, queue times, and navigation data for <strong>${activeVenue.name}</strong> — ${activeVenue.event}.`
    : `I have real-time access to crowd density, queue times, and navigation data for today's event.`;
  return `
    <div class="message bot">
      <div class="message-avatar"><i class="fa fa-robot"></i></div>
      <div class="message-content">
        <div class="message-bubble">
          👋 Hi! I'm your <strong>StadiumAI Assistant</strong>. ${venueCtx}<br><br>
          I can help you find the fastest routes, shortest queues, and safest areas. What would you like to know?
        </div>
        <div class="message-time">Just now</div>
      </div>
    </div>`;
}

// ── Render a single message ────────────────────────────────────
function renderMessage(msg) {
  const time = msg.time || 'Just now';
  if (msg.role === 'user') {
    return `
      <div class="message user">
        <div class="message-avatar"><i class="fa fa-user"></i></div>
        <div class="message-content">
          <div class="message-bubble">${escapeHtml(msg.text)}</div>
          <div class="message-time">${time}</div>
        </div>
      </div>`;
  }
  return `
    <div class="message bot">
      <div class="message-avatar"><i class="fa fa-robot"></i></div>
      <div class="message-content">
        <div class="message-bubble">${msg.text}</div>
        ${msg.reasoning ? `
        <div class="ai-reasoning">
          <div class="ai-reasoning-title"><i class="fa fa-brain"></i> AI Reasoning</div>
          ${msg.reasoning}
        </div>` : ''}
        <div class="message-time">${time}</div>
      </div>
    </div>`;
}

// ── Quick suggestion chips ─────────────────────────────────────
function renderSuggestions() {
  const suggestions = [
    'Nearest washroom?',
    'Which gate is less crowded?',
    'Best food stall now?',
    'How to reach Seat A12?',
    'Any overcrowded zones?',
  ];
  return suggestions.map(s => `
    <div class="suggestion-chip" onclick="sendSuggestion('${s}')">${s}</div>
  `).join('');
}

// ── Live context panel ─────────────────────────────────────────
function renderLiveContext() {
  const global = getGlobalCrowdLevel();
  const alerts = getActiveAlerts();
  const bestFood = getBestFacility('food');
  const bestGate = getBestFacility('gate');
  const venueLine = activeVenue
    ? `<div class="flex items-center justify-between mb-8">
        <span class="text-sm text-muted">Venue</span>
        <span class="text-sm font-bold" style="color:${activeVenue.color}">${activeVenue.emoji} ${activeVenue.name}</span>
       </div>`
    : '';

  return `
    ${venueLine}
    <div class="flex items-center justify-between mb-8">
      <span class="text-sm text-muted">Overall Crowd</span>
      <span class="crowd-badge crowd-${global.level}">${global.label}</span>
    </div>
    <div class="flex items-center justify-between mb-8">
      <span class="text-sm text-muted">Active Alerts</span>
      <span class="font-bold text-red">${alerts.length}</span>
    </div>
    <div class="flex items-center justify-between mb-8">
      <span class="text-sm text-muted">Best Food</span>
      <span class="text-sm text-green">${bestFood?.name || '—'}</span>
    </div>
    <div class="flex items-center justify-between">
      <span class="text-sm text-muted">Best Gate</span>
      <span class="text-sm text-green">${bestGate?.name || '—'}</span>
    </div>`;
}

// ── Sample questions ───────────────────────────────────────────
function renderSampleQuestions() {
  const questions = [
    'Where is the nearest washroom?',
    'Which gate is less crowded?',
    'Best way to reach Seat A12?',
    'Is Gate A safe to use?',
    'Where should I get food?',
    'Any safety alerts?',
  ];
  return questions.map(q => `
    <div class="text-sm text-muted mb-8" style="cursor:pointer;padding:6px 8px;border-radius:6px;transition:background 0.2s"
      onmouseover="this.style.background='var(--bg-secondary)'" onmouseout="this.style.background=''"
      onclick="sendSuggestion('${q}')">
      <i class="fa fa-chevron-right" style="font-size:10px;margin-right:6px;color:var(--accent-cyan)"></i>${q}
    </div>`).join('');
}

// ── Send a message ─────────────────────────────────────────────
function sendMessage() {
  const input = document.getElementById('chat-input');
  if (!input) return;
  const text = input.value.trim();
  if (!text || isTyping) return;

  input.value = '';
  input.style.height = 'auto';
  addUserMessage(text);
  showTypingIndicator();

  // Simulate AI thinking delay
  const delay = 800 + Math.random() * 800;
  setTimeout(() => {
    removeTypingIndicator();
    const response = generateAIResponse(text);
    addBotMessage(response.text, response.reasoning);
    addRewardPoints(2, 'Used AI assistant');
  }, delay);
}

function sendSuggestion(text) {
  const input = document.getElementById('chat-input');
  if (input) input.value = text;
  sendMessage();
}

function handleChatKey(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
}

function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 100) + 'px';
}

// ── Add messages to history ────────────────────────────────────
function addUserMessage(text) {
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  chatHistory.push({ role: 'user', text, time });
  appendMessageToDOM({ role: 'user', text, time });
}

function addBotMessage(text, reasoning) {
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  chatHistory.push({ role: 'bot', text, reasoning, time });
  appendMessageToDOM({ role: 'bot', text, reasoning, time });
}

function appendMessageToDOM(msg) {
  const container = document.getElementById('chat-messages');
  if (!container) return;
  const div = document.createElement('div');
  div.innerHTML = renderMessage(msg);
  container.appendChild(div.firstElementChild);
  container.scrollTop = container.scrollHeight;
}

// ── Typing indicator ───────────────────────────────────────────
function showTypingIndicator() {
  isTyping = true;
  const container = document.getElementById('chat-messages');
  if (!container) return;
  const div = document.createElement('div');
  div.id = 'typing-indicator';
  div.className = 'message bot';
  div.innerHTML = `
    <div class="message-avatar"><i class="fa fa-robot"></i></div>
    <div class="message-content">
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    </div>`;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function removeTypingIndicator() {
  isTyping = false;
  const el = document.getElementById('typing-indicator');
  if (el) el.remove();
}

// ── Clear chat ─────────────────────────────────────────────────
function clearChat() {
  chatHistory = [];
  renderAssistant();
}

// ── AI Response Engine ─────────────────────────────────────────
function generateAIResponse(userText) {
  const text = userText.toLowerCase();
  // Venue prefix for contextual responses
  const vAt   = activeVenue ? `At <strong>${activeVenue.name}</strong>, ` : '';
  const vName = activeVenue ? activeVenue.name : 'this stadium';

  // ── Washroom queries ──
  if (text.includes('washroom') || text.includes('toilet') || text.includes('bathroom') || text.includes('wc') || text.includes('restroom')) {
    const best = getBestFacility('washroom');
    const state = crowdState[best?.id] || { level: 'low', pct: 25 };
    return {
      text: `${vAt}the nearest low-traffic washroom right now is <strong>Washroom South</strong> with only ${crowdState['wash-s']?.pct}% occupancy — no queue expected.<br><br>
        📍 <strong>Directions:</strong> Head south along the inner corridor from your current section.<br>
        ⏱ <strong>Estimated walk:</strong> 2 minutes<br><br>
        Washroom East is currently at ${crowdState['wash-e']?.pct}% — I'd avoid that one for now.`,
      reasoning: `Washroom South has the lowest occupancy (${crowdState['wash-s']?.pct}%) compared to Washroom North (${crowdState['wash-n']?.pct}%) and Washroom East (${crowdState['wash-e']?.pct}%). South Corridor is currently clear of congestion.`,
    };
  }

  // ── Gate queries ──
  if (text.includes('gate') || text.includes('entry') || text.includes('exit') || text.includes('entrance')) {
    const best = getBestFacility('gate');
    const gateA = crowdState['gate-a']?.pct;
    const gateB = crowdState['gate-b']?.pct;
    const gateC = crowdState['gate-c']?.pct;
    return {
      text: `${vAt}based on current crowd data:<br><br>
        🟢 <strong>Gate B</strong> — ${gateB}% occupancy (recommended)<br>
        🟡 <strong>Gate C</strong> — ${gateC}% occupancy<br>
        🔴 <strong>Gate A</strong> — ${gateA}% occupancy (avoid)<br><br>
        I recommend using <strong>${best?.name || 'Gate B'}</strong> for the fastest entry/exit right now.`,
      reasoning: `Gate B has ${gateB}% occupancy vs Gate A at ${gateA}%. AI analysis of pedestrian flow patterns at ${vName} shows Gate B's corridor is currently 40% less congested than Gate A's approach path.`,
    };
  }

  // ── Food queries ──
  if (text.includes('food') || text.includes('eat') || text.includes('stall') || text.includes('hungry') || text.includes('drink') || text.includes('snack')) {
    const best = getBestFacility('food');
    const foodA = getWaitTime('food-a');
    const foodB = getWaitTime('food-b');
    const foodC = getWaitTime('food-c');
    return {
      text: `${vAt}here's the current food situation:<br><br>
        🟢 <strong>Food Court B</strong> — ${foodB} min wait (best choice!)<br>
        🟡 <strong>Food Court C</strong> — ${foodC} min wait<br>
        🔴 <strong>Food Court A</strong> — ${foodA} min wait (very busy)<br><br>
        👉 Head to <strong>${best?.name || 'Food Court B'}</strong> in the East Wing for the shortest queue.`,
      reasoning: `Food Court B has only ${crowdState['food-b']?.pct}% occupancy compared to Food Court A at ${crowdState['food-a']?.pct}%. Based on historical patterns at ${vName}, Food Court A gets crowded during breaks — Food Court B is the AI-recommended option.`,
    };
  }

  // ── Seat / navigation queries ──
  if (text.includes('seat') || text.includes('section') || text.includes('reach') || text.includes('get to') || text.includes('navigate') || text.includes('how to') || text.includes('way to')) {
    const seatMatch = text.match(/seat\s*([a-z]\d+)/i) || text.match(/section\s*([a-z]\d*)/i);
    const seatLabel = seatMatch ? seatMatch[0].toUpperCase() : 'your seat';
    const bestGate = getBestFacility('gate');
    return {
      text: `${vAt}to reach <strong>${seatLabel}</strong>, I recommend this route:<br><br>
        1️⃣ Enter through <strong>${bestGate?.name || 'Gate B'}</strong> (lowest congestion)<br>
        2️⃣ Follow <strong>Corridor 2</strong> eastward<br>
        3️⃣ Take the stairs at <strong>Section A</strong><br>
        4️⃣ Arrive at <strong>${seatLabel}</strong><br><br>
        ⏱ Estimated time: <strong>4 minutes</strong> | 🚶 Distance: ~320m`,
      reasoning: `${bestGate?.name || 'Gate B'} is recommended because it currently has ${crowdState[bestGate?.id || 'gate-b']?.pct}% occupancy at ${vName}. Corridor 2 avoids the congested Food Court A area. This route is 35% faster than the alternative via Gate A.`,
    };
  }

  // ── Crowd / safety queries ──
  if (text.includes('crowd') || text.includes('busy') || text.includes('congested') || text.includes('safe') || text.includes('avoid') || text.includes('alert')) {
    const alerts = getActiveAlerts();
    const global = getGlobalCrowdLevel();
    const alertText = alerts.length > 0
      ? alerts.slice(0, 3).map(a => `🔴 <strong>${a.zone}</strong> — ${a.pct}% capacity`).join('<br>')
      : '✅ No critical overcrowding detected';
    return {
      text: `${vAt}current status: <strong>${global.label}</strong><br><br>
        <strong>⚠️ Overcrowded zones:</strong><br>${alertText}<br><br>
        <strong>✅ Safe zones:</strong><br>
        🟢 Gate B — ${crowdState['gate-b']?.pct}% occupancy<br>
        🟢 Food Court B — ${crowdState['food-b']?.pct}% occupancy<br>
        🟢 Washroom South — ${crowdState['wash-s']?.pct}% occupancy`,
      reasoning: `AI analysis of all 15 zones at ${vName} shows ${alerts.length} zones above 70% capacity. The system recommends redistributing foot traffic to the identified safe zones.`,
    };
  }

  // ── Parking queries ──
  if (text.includes('park') || text.includes('car')) {
    return {
      text: `🅿️ <strong>Parking Status:</strong><br><br>
        The main parking area is currently at moderate capacity. I recommend:<br><br>
        • <strong>Exit via Gate C</strong> (North Side) for fastest parking access<br>
        • Leave 15 minutes before full-time to avoid the post-match rush<br>
        • Alternatively, use public transport — the stadium shuttle runs every 10 minutes`,
      reasoning: 'Post-match parking congestion typically peaks 5 minutes after the final whistle. Leaving early via Gate C reduces exit time by approximately 12 minutes based on historical crowd flow data.',
    };
  }

  // ── VIP queries ──
  if (text.includes('vip') || text.includes('lounge')) {
    return {
      text: `⭐ <strong>VIP Lounge</strong> is currently at ${crowdState['vip']?.pct}% occupancy — very comfortable!<br><br>
        📍 Located at the centre of the stadium, accessible from both Section A and Section B.<br>
        ⏱ Walk time from main entrance: ~3 minutes via Gate B.`,
      reasoning: `VIP Lounge has consistently low occupancy (${crowdState['vip']?.pct}%) throughout the match. Access via Gate B is recommended as it avoids the congested Gate A approach.`,
    };
  }

  // ── Medical queries ──
  if (text.includes('medical') || text.includes('first aid') || text.includes('emergency') || text.includes('help') || text.includes('hurt')) {
    return {
      text: `🏥 <strong>Medical Bay</strong> is located on the West Side of the stadium.<br><br>
        📍 <strong>Directions:</strong> From any section, follow the green medical cross signs.<br>
        ⏱ <strong>Walk time:</strong> 2–3 minutes from most areas<br><br>
        🚨 For emergencies, alert any steward (yellow vest) immediately or call the stadium emergency line.`,
      reasoning: 'Medical Bay is currently at only 10% occupancy — immediate assistance is available. West Side corridor is clear for fast access.',
    };
  }

  // ── Prediction queries ──
  if (text.includes('predict') || text.includes('will') || text.includes('next') || text.includes('soon') || text.includes('later') || text.includes('minutes')) {
    const alerts = getActiveAlerts();
    return {
      text: `📊 <strong>AI Crowd Prediction (next 30 min):</strong><br><br>
        • Gate A will likely reach <strong>95%+ capacity</strong> at half-time — avoid<br>
        • Food Court A congestion expected to <strong>increase by 20%</strong><br>
        • Gate B will remain <strong>below 60%</strong> — safe to use<br>
        • Washroom South will stay <strong>under 40%</strong><br><br>
        💡 <strong>Tip:</strong> Move to your destination now to beat the half-time rush!`,
      reasoning: 'Predictive model based on historical match-day patterns and current crowd velocity. Gate A typically sees a 25% surge in the 5 minutes before half-time. AI confidence: 87%.',
    };
  }

  // ── Merch queries ──
  if (text.includes('merch') || text.includes('shop') || text.includes('buy') || text.includes('shirt') || text.includes('store')) {
    return {
      text: `👕 <strong>Merch Store</strong> is in the South-East corner of the stadium.<br><br>
        Current wait: <strong>${getWaitTime('merch')} minutes</strong> (${crowdState['merch']?.pct}% occupancy)<br><br>
        💡 Best time to visit: During the first 15 minutes of the second half when most fans are in their seats.`,
      reasoning: `Merch Store occupancy is currently ${crowdState['merch']?.pct}%. Historical data shows occupancy drops by ~30% during active play periods.`,
    };
  }

  // ── Greeting ──
  if (text.includes('hello') || text.includes('hi') || text.includes('hey') || text.includes('good')) {
    const venueLine = activeVenue
      ? `I'm your AI assistant for <strong>${activeVenue.name}</strong> — ${activeVenue.event}.`
      : `I'm your Smart Stadium AI assistant.`;
    return {
      text: `👋 Hello! Great to have you here today!<br><br>
        ${venueLine}<br><br>
        I'm monitoring all ${ZONES.length} zones in real-time. Currently, the stadium is at <strong>${getGlobalCrowdLevel().label}</strong> overall.<br><br>
        How can I help you? Ask me about queues, navigation, crowd levels, or anything else!`,
      reasoning: null,
    };
  }

  // ── Venue query ──
  if (text.includes('venue') || text.includes('stadium') || text.includes('which stadium') || text.includes('where am i')) {
    if (!activeVenue) {
      return { text: 'No venue is currently selected. Use the venue switcher in the top bar to choose your stadium.', reasoning: null };
    }
    return {
      text: `You're currently at <strong>${activeVenue.name}</strong> in ${activeVenue.city}.<br><br>
        📅 <strong>Event:</strong> ${activeVenue.event}<br>
        🏟️ <strong>Capacity:</strong> ${activeVenue.capacity.toLocaleString()} seats<br>
        🎯 <strong>Sport:</strong> ${activeVenue.sport}<br>
        📊 <strong>Mode:</strong> ${activeVenue.eventMode}<br>
        🔑 <strong>Key insight:</strong> ${activeVenue.signature || activeVenue.desc}<br><br>
        ${activeVenue.desc}`,
      reasoning: null,
    };
  }

  // ── Default fallback ──
  const global = getGlobalCrowdLevel();
  const bestFood = getBestFacility('food');
  const bestGate = getBestFacility('gate');
  const venueCtx = activeVenue ? `at <strong>${activeVenue.name}</strong>` : '';
  return {
    text: `I'm not sure I understood that, but here's a quick update ${venueCtx}:<br><br>
      📊 Overall crowd: <strong>${global.label}</strong><br>
      🍔 Best food option: <strong>${bestFood?.name || 'Food Court B'}</strong> (${getWaitTime(bestFood?.id || 'food-b')} min wait)<br>
      🚪 Best gate: <strong>${bestGate?.name || 'Gate B'}</strong><br><br>
      Try asking: "Which gate is less crowded?" or "Where should I eat?"`,
    reasoning: null,
  };
}

// ── Escape HTML for user input ─────────────────────────────────
function escapeHtml(text) {
  return text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
