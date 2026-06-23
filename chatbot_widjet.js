(function () {
    const API_BASE = 'http://localhost:4000';
    const CONTACT_PHONE = '+91 96210 51159';
    const CONTACT_EMAIL = 'info@astrobharatai.com';

    // ── State ──────────────────────────────────────────────────────────────
    let isOpen = false;
    let navHistory = [];   // stack of rendered views for Back button
    let ctx = {};          // carries subject_key etc. between nodes

    // Recommendation state
    let recAnswers = {};
    let recStep = 0;

    const REC_QUESTIONS = [
        {
            key: "experience",
            text: "Let me find your perfect course! 🎯<br><br>First — what's your current experience with Vedic sciences?",
            options: [
                { label: "🌱 Complete Beginner", value: "beginner" },
                { label: "📖 Some Knowledge (self-studied)", value: "some" },
                { label: "🎓 Already Practising", value: "practising" },
            ],
        },
        {
            key: "goal",
            text: "Great! What's your main goal?",
            options: [
                { label: "💼 Career Change", value: "career" },
                { label: "💰 Build Side Income", value: "side_income" },
                { label: "🧘 Personal Growth", value: "personal" },
                { label: "🏫 Teach Others / Start Institute", value: "teach" },
            ],
        },
        {
            key: "budget",
            text: "What's your budget for this course?",
            options: [
                { label: "💸 Under ₹3,000", value: "under3k" },
                { label: "💰 ₹3,000 – ₹10,000", value: "3k_10k" },
                { label: "💎 ₹10,000 – ₹25,000", value: "10k_25k" },
                { label: "🔓 Open to Best Value", value: "open" },
            ],
        },
        {
            key: "time",
            text: "How much time can you commit?",
            options: [
                { label: "⚡ Limited — 4 to 8 weeks", value: "limited" },
                { label: "📅 Moderate — 12 to 16 weeks", value: "moderate" },
                { label: "🏆 Fully Committed — 6+ months", value: "committed" },
            ],
        },
        {
            key: "interest",
            text: "Almost there! Which area interests you most?",
            options: [
                { label: "🌟 Astrology (Vedic, KP, Nakshatra)", value: "astrology" },
                { label: "💫 Healing (Reiki, Crystal, Chakra)", value: "healing" },
                { label: "🏠 Vastu & Feng Shui", value: "vastu" },
                { label: "🔢 Numerology & Face Reading", value: "numerology" },
                { label: "🃏 Tarot & Palmistry", value: "tarot" },
                { label: "✨ Everything / Not Sure Yet", value: "everything" },
            ],
        },
    ];

    // ── CSS ────────────────────────────────────────────────────────────────
    const css = `
    #ab-bubble {
      position: fixed; bottom: 28px; right: 28px; z-index: 99999;
      width: 58px; height: 58px; border-radius: 50%;
      background: linear-gradient(135deg, #c9a84c, #e0bf6a);
      box-shadow: 0 4px 18px rgba(201,168,76,0.45);
      cursor: pointer; display: flex; align-items: center; justify-content: center;
      transition: transform 0.2s, box-shadow 0.2s;
      border: none; outline: none;
    }
    #ab-bubble:hover { transform: scale(1.08); box-shadow: 0 6px 24px rgba(201,168,76,0.55); }
    #ab-bubble svg { width: 26px; height: 26px; fill: #1a1a2e; }
 
    #ab-badge {
      position: absolute; top: -4px; right: -4px;
      background: #e05c5c; color: #fff; border-radius: 50%;
      width: 18px; height: 18px; font-size: 10px; font-weight: 700;
      display: flex; align-items: center; justify-content: center;
      font-family: sans-serif; border: 2px solid #fff;
    }
 
    #ab-window {
      position: fixed; bottom: 100px; right: 28px; z-index: 99998;
      width: 360px; height: 560px; border-radius: 16px;
      background: #ffffff; box-shadow: 0 8px 40px rgba(0,0,0,0.18);
      display: flex; flex-direction: column; overflow: hidden;
      font-family: 'Segoe UI', sans-serif;
      transform: scale(0.92) translateY(16px); opacity: 0;
      transition: transform 0.22s cubic-bezier(.4,0,.2,1), opacity 0.22s;
      pointer-events: none;
    }
    #ab-window.ab-open {
      transform: scale(1) translateY(0); opacity: 1; pointer-events: all;
    }
 
    #ab-header {
      background: linear-gradient(135deg, #1a1a2e 0%, #2e1a4a 100%);
      padding: 14px 16px; display: flex; align-items: center; gap: 10px;
      flex-shrink: 0;
    }
    #ab-header-avatar {
      width: 38px; height: 38px; border-radius: 50%;
      background: linear-gradient(135deg, #c9a84c, #e0bf6a);
      display: flex; align-items: center; justify-content: center;
      font-size: 18px; flex-shrink: 0;
    }
    #ab-header-info { flex: 1; }
    #ab-header-name { color: #fff; font-size: 14px; font-weight: 600; }
    #ab-header-status { color: #c9a84c; font-size: 11px; margin-top: 1px; }
    #ab-close {
      background: none; border: none; cursor: pointer;
      color: rgba(255,255,255,0.6); font-size: 20px; line-height: 1;
      padding: 4px; transition: color 0.15s;
    }
    #ab-close:hover { color: #fff; }
 
    #ab-body {
      flex: 1; overflow-y: auto; padding: 16px 14px;
      display: flex; flex-direction: column; gap: 10px;
      background: #f7f7fb;
    }
    #ab-body::-webkit-scrollbar { width: 4px; }
    #ab-body::-webkit-scrollbar-thumb { background: #ddd; border-radius: 4px; }
 
    .ab-msg-bot, .ab-msg-user {
      display: flex; flex-direction: column; max-width: 88%;
    }
    .ab-msg-bot { align-self: flex-start; }
    .ab-msg-user { align-self: flex-end; }
 
    .ab-bubble-bot {
      background: #fff; color: #1a1a2e;
      border: 1px solid #e8e8f0; border-radius: 4px 14px 14px 14px;
      padding: 10px 12px; font-size: 13.5px; line-height: 1.5;
      box-shadow: 0 1px 4px rgba(0,0,0,0.06);
    }
    .ab-bubble-user {
      background: linear-gradient(135deg, #c9a84c, #e0bf6a);
      color: #1a1a2e; border-radius: 14px 4px 14px 14px;
      padding: 10px 12px; font-size: 13.5px; line-height: 1.5;
      font-weight: 500;
    }
 
    .ab-buttons {
      display: flex; flex-direction: column; gap: 7px;
      align-self: flex-start; width: 100%;
    }
    .ab-btn {
      background: #fff; color: #1a1a2e;
      border: 1.5px solid #c9a84c; border-radius: 10px;
      padding: 9px 13px; font-size: 13px; font-weight: 500;
      cursor: pointer; text-align: left;
      transition: background 0.15s, color 0.15s, transform 0.1s;
      font-family: 'Segoe UI', sans-serif;
    }
    .ab-btn:hover { background: #c9a84c; color: #1a1a2e; transform: translateX(2px); }
    .ab-btn:active { transform: scale(0.98); }
 
    .ab-card {
      background: #fff; border: 1px solid #e8e8f0;
      border-radius: 12px; padding: 13px 14px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.06); font-size: 13px;
      line-height: 1.55; color: #1a1a2e;
    }
    .ab-card-title {
      font-size: 14px; font-weight: 700; color: #1a1a2e;
      margin-bottom: 4px;
    }
    .ab-card-tier {
      display: inline-block; background: #1a1a2e; color: #c9a84c;
      font-size: 10px; font-weight: 700; padding: 2px 8px;
      border-radius: 20px; margin-bottom: 10px; text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .ab-card-row {
      display: flex; gap: 6px; align-items: flex-start;
      margin-bottom: 5px; font-size: 12.5px; color: #444;
    }
    .ab-card-row span:first-child { flex-shrink: 0; }
    .ab-card-divider {
      border: none; border-top: 1px solid #f0f0f5; margin: 9px 0;
    }
    .ab-card-section { font-size: 11px; font-weight: 700; color: #c9a84c;
      text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 5px;
    }
    .ab-module-item {
      display: flex; gap: 7px; align-items: flex-start;
      padding: 5px 0; border-bottom: 1px solid #f5f5f8; font-size: 12.5px;
    }
    .ab-module-item:last-child { border-bottom: none; }
    .ab-module-no {
      background: #f0eafb; color: #7c4dff; border-radius: 4px;
      font-size: 10px; font-weight: 700; padding: 1px 5px; flex-shrink: 0; margin-top: 1px;
    }
    .ab-price-main { font-size: 18px; font-weight: 700; color: #1a1a2e; }
    .ab-price-orig { font-size: 12px; color: #999; text-decoration: line-through; margin-left: 6px; }
    .ab-mentor-item {
      display: flex; align-items: flex-start; gap: 8px;
      padding: 5px 0; border-bottom: 1px solid #f5f5f8; font-size: 12.5px;
    }
    .ab-mentor-item:last-child { border-bottom: none; }
    .ab-mentor-avatar {
      width: 28px; height: 28px; border-radius: 50%; flex-shrink: 0;
      background: linear-gradient(135deg, #c9a84c, #e0bf6a);
      display: flex; align-items: center; justify-content: center;
      font-size: 10px; font-weight: 700; color: #1a1a2e;
    }
    .ab-list-item {
      padding: 5px 0; border-bottom: 1px solid #f5f5f8;
      font-size: 12.5px; display: flex; align-items: center; gap: 7px;
    }
    .ab-list-item:last-child { border-bottom: none; }
    .ab-list-dot {
      width: 6px; height: 6px; border-radius: 50%;
      background: #c9a84c; flex-shrink: 0;
    }
 
    #ab-footer {
      padding: 10px 14px; background: #fff;
      border-top: 1px solid #f0f0f5; flex-shrink: 0;
      display: flex; gap: 8px;
    }
    #ab-back-btn {
      background: #f5f5f8; border: none; border-radius: 8px;
      padding: 8px 12px; font-size: 12px; color: #666;
      cursor: pointer; font-family: 'Segoe UI', sans-serif;
      transition: background 0.15s; display: none;
    }
    #ab-back-btn:hover { background: #ebebf0; color: #333; }
    #ab-contact-btn {
      flex: 1; background: #1a1a2e; color: #c9a84c;
      border: none; border-radius: 8px; padding: 9px 12px;
      font-size: 12px; font-weight: 600; cursor: pointer;
      font-family: 'Segoe UI', sans-serif; transition: background 0.15s;
    }
    #ab-contact-btn:hover { background: #2e2e50; }
 
    .ab-typing { display: flex; gap: 4px; align-items: center; padding: 10px 14px; }
    .ab-typing span {
      width: 7px; height: 7px; border-radius: 50%; background: #c9a84c;
      animation: ab-bounce 1.2s infinite ease-in-out;
    }
    .ab-typing span:nth-child(2) { animation-delay: 0.2s; }
    .ab-typing span:nth-child(3) { animation-delay: 0.4s; }
    @keyframes ab-bounce {
      0%, 80%, 100% { transform: scale(0.7); opacity: 0.5; }
      40% { transform: scale(1); opacity: 1; }
    }
 
    .ab-error {
      background: #fff5f5; border: 1px solid #ffd0d0;
      color: #c0392b; border-radius: 10px; padding: 10px 12px;
      font-size: 12.5px;
    }
 
    @media (max-width: 420px) {
      #ab-window { width: calc(100vw - 20px); right: 10px; bottom: 90px; }
    }
  `;

    const styleEl = document.createElement('style');
    styleEl.textContent = css;
    document.head.appendChild(styleEl);

    // ── DOM ────────────────────────────────────────────────────────────────
    // Bubble
    const bubble = document.createElement('button');
    bubble.id = 'ab-bubble';
    bubble.setAttribute('aria-label', 'Open AstroBharat chat');
    bubble.innerHTML = `
    <div id="ab-badge">1</div>
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2a10 10 0 0 1 10 10c0 5.52-4.48 10-10 10S2 17.52 2 12 6.48 2 12 2zm0 2a8 8 0 1 0 0 16A8 8 0 0 0 12 4zm0 2a6 6 0 1 1 0 12A6 6 0 0 1 12 6zm0 2a4 4 0 1 0 0 8A4 4 0 0 0 12 8z"/>
    </svg>
  `;

    // Chat window
    const win = document.createElement('div');
    win.id = 'ab-window';
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-label', 'AstroBharat Chat');
    win.innerHTML = `
    <div id="ab-header">
      <div id="ab-header-avatar">🪐</div>
      <div id="ab-header-info">
        <div id="ab-header-name">AstroBharat Assistant</div>
        <div id="ab-header-status">● Online — Ask me anything</div>
      </div>
      <button id="ab-close" aria-label="Close chat">✕</button>
    </div>
    <div id="ab-body"></div>
    <div id="ab-footer">
      <button id="ab-back-btn">← Back</button>
      <button id="ab-contact-btn">📞 Talk to us</button>
    </div>
  `;

    document.body.appendChild(bubble);
    document.body.appendChild(win);

    const body = document.getElementById('ab-body');
    const backBtn = document.getElementById('ab-back-btn');
    const contactBtn = document.getElementById('ab-contact-btn');
    const badge = document.getElementById('ab-badge');

    // ── Helpers ────────────────────────────────────────────────────────────
    function scrollBottom() {
        setTimeout(() => { body.scrollTop = body.scrollHeight; }, 50);
    }

    function fmt(n) {
        return '₹' + Number(n).toLocaleString('en-IN');
    }

    function initials(name) {
        return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
    }

    function showTyping() {
        const el = document.createElement('div');
        el.className = 'ab-msg-bot';
        el.innerHTML = `<div class="ab-bubble-bot"><div class="ab-typing"><span></span><span></span><span></span></div></div>`;
        el.id = 'ab-typing-indicator';
        body.appendChild(el);
        scrollBottom();
        return el;
    }

    function removeTyping() {
        const el = document.getElementById('ab-typing-indicator');
        if (el) el.remove();
    }

    function addBotText(text) {
        const el = document.createElement('div');
        el.className = 'ab-msg-bot';
        el.innerHTML = `<div class="ab-bubble-bot">${text}</div>`;
        body.appendChild(el);
        scrollBottom();
        return el;
    }

    function addUserText(text) {
        const el = document.createElement('div');
        el.className = 'ab-msg-user';
        el.innerHTML = `<div class="ab-bubble-user">${text}</div>`;
        body.appendChild(el);
        scrollBottom();
    }

    function addButtons(buttons) {
        const el = document.createElement('div');
        el.className = 'ab-buttons';
        buttons.forEach(btn => {
            const b = document.createElement('button');
            b.className = 'ab-btn';
            b.textContent = btn.label;
            b.setAttribute('data-btn', JSON.stringify(btn));
            el.appendChild(b);
        });
        body.appendChild(el);
        scrollBottom();
        return el;
    }

    function addCard(html) {
        const el = document.createElement('div');
        el.className = 'ab-msg-bot';
        el.innerHTML = `<div class="ab-card">${html}</div>`;
        body.appendChild(el);
        scrollBottom();
        return el;
    }

    function addError(msg) {
        const el = document.createElement('div');
        el.className = 'ab-msg-bot';
        el.innerHTML = `<div class="ab-error">⚠️ ${msg}</div>`;
        body.appendChild(el);
        scrollBottom();
    }

    function saveHistory() {
        navHistory.push({ scroll: body.scrollTop, html: body.innerHTML });
        backBtn.style.display = 'block';
    }

    function updateBackBtn() {
        backBtn.style.display = navHistory.length > 0 ? 'block' : 'none';
    }

    // ── API ────────────────────────────────────────────────────────────────
    async function apiFetch(path) {
        const res = await fetch(API_BASE + path);
        if (!res.ok) throw new Error(`API error ${res.status}`);
        return res.json();
    }

    async function loadMenuNode(nodeId) {
        return apiFetch('/api/menu/' + nodeId);
    }

    async function resolveAction(btn) {
        const { action, tier, slug, faq_key, field, filter } = btn;
        const subjectKey = btn.subject_key || ctx.subject_key;

        switch (action) {
            case 'get_course':
                return apiFetch(`/api/course/${subjectKey}/${tier}`);
            case 'get_all_tiers_for_subject':
                return apiFetch(`/api/course/${subjectKey}`);
            case 'get_crash_course':
                return apiFetch(`/api/crash-course/${slug}`);
            case 'get_crash_course_list':
            case 'get_crash_courses_list':
                return apiFetch('/api/crash-courses');
            case 'get_stair':
                return apiFetch(`/api/stair/${slug}`);
            case 'get_stairs_list':
                return apiFetch('/api/stairs');
            case 'get_stairs_summary':
                return apiFetch('/api/stairs/summary');
            case 'get_faq':
                return apiFetch(`/api/faq/${faq_key}`);
            case 'get_discounts':
                return apiFetch('/api/discounts');
            case 'get_institute_info':
                return apiFetch(`/api/institute${field ? '/' + field : ''}`);
            case 'get_mentors':
                return apiFetch('/api/mentors');
            case 'get_popular_courses':
                return apiFetch('/api/popular-courses');
            case 'get_courses_summary':
                if (filter && filter.category === 'stair') return apiFetch('/api/stairs/summary');
                return apiFetch('/api/popular-courses');
            default:
                throw new Error(`Unknown action: ${action}`);
        }
    }

    // ── Result Renderers ───────────────────────────────────────────────────
    function renderResult(data) {
        switch (data.type) {

            case 'course_detail': {
                const mods = (data.modules || []).map((m, i) => `
          <div class="ab-module-item">
            <span class="ab-module-no">M${m.module_no || i + 1}</span>
            <span><strong>${m.title}</strong></span>
          </div>`).join('');
                return `
          <div class="ab-card-title">${data.name}</div>
          <span class="ab-card-tier">${data.tier_name || data.tier}</span>
          <div class="ab-card-row">
            <span>💰</span>
            <span>
              <span class="ab-price-main">${fmt(data.pricing?.current_price)}</span>
              <span class="ab-price-orig">${fmt(data.pricing?.original_price)}</span>
            </span>
          </div>
          <div class="ab-card-row"><span>⏱</span><span>${data.duration?.display_text || ''}</span></div>
          <div class="ab-card-row"><span>🎓</span><span>${data.learning_focus || ''}</span></div>
          <hr class="ab-card-divider"/>
          <div class="ab-card-section">Modules</div>
          ${mods}`;
            }

            case 'course_all_tiers': {
                const rows = (data.tiers || []).map(t => `
          <div class="ab-list-item">
            <div class="ab-list-dot"></div>
            <span><strong>${t.tier_name || t.tier}</strong> — ${fmt(t.pricing?.current_price)} · ${t.duration?.live_weeks} weeks live · ${t.no_of_modules} modules</span>
          </div>`).join('');
                return `
          <div class="ab-card-title">${data.tiers?.[0]?.name || 'Course'} — All Levels</div>
          <hr class="ab-card-divider"/>
          <div class="ab-card-section">Available tiers</div>
          ${rows}
          <div style="margin-top:8px;font-size:11.5px;color:#888;">Click a course above and select a specific tier for full details.</div>`;
            }

            case 'crash_course_detail': {
                const mods = (data.modules || []).map(m => `
          <div class="ab-module-item">
            <span class="ab-module-no">M${m.module_no}</span>
            <span><strong>${m.title}</strong></span>
          </div>`).join('');
                return `
          <div class="ab-card-title">${data.name}</div>
          <span class="ab-card-tier">Crash Course</span>
          <div class="ab-card-row">
            <span>💰</span>
            <span>
              <span class="ab-price-main">${fmt(data.pricing?.current_price)}</span>
              <span class="ab-price-orig">${fmt(data.pricing?.original_price)}</span>
            </span>
          </div>
          <div class="ab-card-row"><span>⏱</span><span>${data.duration?.display_text || ''}</span></div>
          <hr class="ab-card-divider"/>
          <div class="ab-card-section">Modules</div>
          ${mods}`;
            }

            case 'stair_detail': {
                return `
          <div class="ab-card-title">${data.name}</div>
          <span class="ab-card-tier">6 Stair Course</span>
          <div class="ab-card-row">
            <span>💰</span>
            <span>
              <span class="ab-price-main">${fmt(data.pricing?.current_price)}</span>
              <span class="ab-price-orig">${fmt(data.pricing?.original_price)}</span>
              <span style="color:#888;font-size:11px;margin-left:4px">each</span>
            </span>
          </div>
          <div class="ab-card-row"><span>⏱</span><span>${data.duration?.display_text || ''}</span></div>
          <hr class="ab-card-divider"/>
          <div class="ab-card-section">About</div>
          <p style="font-size:12.5px;color:#444;margin:0">${data.description || ''}</p>`;
            }

            case 'stairs_summary': {
                const items = (data.items || []).map(name => `
          <div class="ab-list-item"><div class="ab-list-dot"></div><span>${name}</span></div>`).join('');
                return `
          <div class="ab-card-title">6 Stair Courses</div>
          <div class="ab-card-row">
            <span>💰</span>
            <span>
              <span class="ab-price-main">${fmt(data.pricing?.current_price)}</span>
              <span class="ab-price-orig">${fmt(data.pricing?.original_price)}</span>
              <span style="color:#888;font-size:11px;margin-left:4px">each</span>
            </span>
          </div>
          <div class="ab-card-row"><span>⏱</span><span>${data.duration?.display_text || ''}</span></div>
          <hr class="ab-card-divider"/>
          <div class="ab-card-section">Includes</div>
          ${items}`;
            }

            case 'stairs_list':
            case 'popular_courses':
            case 'crash_course_list': {
                const items = (data.items || []).map(item => `
          <div class="ab-list-item">
            <div class="ab-list-dot"></div>
            <span>${item.name}</span>
          </div>`).join('');
                const title = data.type === 'popular_courses' ? 'Our 13 Core Subjects'
                    : data.type === 'crash_course_list' ? 'Crash Courses'
                        : '6 Stair Courses';
                return `
          <div class="ab-card-title">${title}</div>
          <hr class="ab-card-divider"/>
          ${items}`;
            }

            case 'faq': {
                if (data.answer_type === 'dynamic_lookup' && !data.answer) {
                    return `
            <div class="ab-card-title">ℹ️ ${data.question || ''}</div>
            <hr class="ab-card-divider"/>
            <p style="font-size:12.5px;color:#444;margin:0">
              For detailed information on this topic, please contact us directly — our team will be happy to help!
            </p>`;
                }
                const extras = data.related_data?.accreditations
                    ? data.related_data.accreditations.map(a =>
                        `<div class="ab-list-item"><div class="ab-list-dot"></div><span><strong>${a.name}</strong> — ${a.authority}</span></div>`
                    ).join('')
                    : '';
                return `
          <div class="ab-card-title">ℹ️ ${data.question || ''}</div>
          <hr class="ab-card-divider"/>
          <p style="font-size:12.5px;color:#444;margin:0 0 ${extras ? '10px' : '0'}">${(data.answer || '').replace(/\n/g, '<br>')}</p>
          ${extras}`;
            }

            case 'discounts': {
                const rules = (data.rules || []).map(r => `
          <div style="padding:7px 0;border-bottom:1px solid #f5f5f8">
            <div style="font-size:11px;font-weight:700;color:#c9a84c;margin-bottom:3px">RULE ${r.rule_no}</div>
            <div style="font-size:12.5px;color:#333">${r.description}</div>
            ${r.example ? `<div style="font-size:11.5px;color:#888;margin-top:3px;font-style:italic">e.g. ${r.example}</div>` : ''}
            ${r.offer_price ? `<div style="margin-top:5px"><span class="ab-price-main">${fmt(r.offer_price)}</span> <span style="font-size:11px;color:#888">(save up to ${fmt(r.total_value - r.offer_price)})</span></div>` : ''}
          </div>`).join('');
                return `
          <div class="ab-card-title">🎁 Combo Discounts</div>
          <hr class="ab-card-divider"/>
          ${rules}`;
            }

            case 'mentor_list': {
                const show = data.items.slice(0, 10);
                const more = data.count > 10 ? `<div style="font-size:11.5px;color:#888;margin-top:7px">+ ${data.count - 10} more mentors — contact us for the full list.</div>` : '';
                const items = show.map(m => `
          <div class="ab-mentor-item">
            <div class="ab-mentor-avatar">${initials(m.name)}</div>
            <div>
              <div style="font-weight:600;font-size:12.5px">${m.name}</div>
              <div style="font-size:11.5px;color:#888">${(m.subjects || []).join(', ')}</div>
            </div>
          </div>`).join('');
                return `
          <div class="ab-card-title">👨‍🏫 Our Mentors (${data.count} total)</div>
          <hr class="ab-card-divider"/>
          ${items}${more}`;
            }

            case 'institute_info_field': {
                const v = data.value;
                if (data.field === 'contact') {
                    return `
            <div class="ab-card-title">📞 Contact Us</div>
            <hr class="ab-card-divider"/>
            <div class="ab-card-row"><span>📍</span><span>${v.address || ''}</span></div>
            <div class="ab-card-row"><span>📧</span><span>${v.email || ''}</span></div>
            ${(v.phones || []).map(p => `<div class="ab-card-row"><span>📱</span><span>${p}</span></div>`).join('')}`;
                }
                if (data.field === 'placement') {
                    const includes = (v.includes || []).map(i =>
                        `<div class="ab-list-item"><div class="ab-list-dot"></div><span>${i}</span></div>`).join('');
                    return `
            <div class="ab-card-title">🎯 Placement Support</div>
            <hr class="ab-card-divider"/>
            <p style="font-size:12.5px;color:#333;margin:0 0 8px">${v.description || ''}</p>
            ${includes}`;
                }
                if (data.field === 'accreditations') {
                    const rows = (v || []).map(a =>
                        `<div class="ab-list-item"><div class="ab-list-dot"></div><span><strong>${a.name}</strong> — ${a.authority}</span></div>`).join('');
                    return `<div class="ab-card-title">🏅 Accreditations</div><hr class="ab-card-divider"/>${rows}`;
                }
                if (data.field === 'stats') {
                    return `
            <div class="ab-card-title">📊 Our Reach</div>
            <hr class="ab-card-divider"/>
            <div class="ab-card-row"><span>👥</span><span><strong>${(v.students_trained || 0).toLocaleString()}+</strong> students trained</span></div>
            <div class="ab-card-row"><span>🌍</span><span><strong>${v.countries}+</strong> countries</span></div>`;
                }
                if (data.field === 'facilities_after_course') {
                    const rows = (v || []).map(f =>
                        `<div class="ab-list-item"><div class="ab-list-dot"></div><span>${f}</span></div>`).join('');
                    return `<div class="ab-card-title">✅ Facilities After Course</div><hr class="ab-card-divider"/>${rows}`;
                }
                return `<div class="ab-card-title">Institute Info</div><hr class="ab-card-divider"/><pre style="font-size:11px;overflow:auto">${JSON.stringify(v, null, 2)}</pre>`;
            }

            case 'institute_info': {
                return `
          <div class="ab-card-title">🏛 About AstroBharat</div>
          <hr class="ab-card-divider"/>
          <p style="font-size:12.5px;color:#333;margin:0 0 8px">${data.description || ''}</p>
          <div class="ab-card-row"><span>👥</span><span>${(data.stats?.students_trained || 0).toLocaleString()}+ students trained across ${data.stats?.countries}+ countries</span></div>
          <div class="ab-card-row"><span>🤖</span><span>Powered by <strong>${data.ai_platform?.name}</strong> — India's first AI-driven Vedic astrology platform</span></div>`;
            }

            case 'menu_node': {
                addButtons(data.buttons || []);
                return null;
            }

            default:
                return `<pre style="font-size:11px;overflow:auto">${JSON.stringify(data, null, 2)}</pre>`;
        }
    }

    // ── Recommendation Flow ────────────────────────────────────────────────
    function startRecommendation() {
        recAnswers = {};
        recStep = 0;
        askRecQuestion(0);
    }

    function askRecQuestion(step) {
        const q = REC_QUESTIONS[step];
        if (!q) { submitRecommendation(); return; }

        addBotText(q.text);

        const el = document.createElement('div');
        el.className = 'ab-buttons';
        q.options.forEach(opt => {
            const b = document.createElement('button');
            b.className = 'ab-btn';
            b.textContent = opt.label;
            b.setAttribute('data-rec-key', q.key);
            b.setAttribute('data-rec-val', opt.value);
            b.setAttribute('data-rec-label', opt.label);
            el.appendChild(b);
        });
        body.appendChild(el);
        scrollBottom();
    }

    function handleRecAnswer(key, value, label, btnContainer) {
        // Disable buttons
        btnContainer.querySelectorAll('.ab-btn').forEach(b => b.disabled = true);

        recAnswers[key] = value;
        addUserText(label);
        saveHistory();

        recStep++;
        if (recStep < REC_QUESTIONS.length) {
            setTimeout(() => askRecQuestion(recStep), 400);
        } else {
            setTimeout(() => submitRecommendation(), 400);
        }
    }

    async function submitRecommendation() {
        const typing = showTyping();
        addBotText('🔍 Analysing your profile...');

        try {
            const res = await fetch(API_BASE + '/api/recommend', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(recAnswers),
            });
            const data = await res.json();
            removeTyping();

            if (data.type === 'error') { addError(data.message); return; }

            const cardHtml = renderRecommendation(data);
            addCard(cardHtml);

            // Follow-up buttons
            setTimeout(() => {
                const el = document.createElement('div');
                el.className = 'ab-buttons';

                const enrollBtn = document.createElement('button');
                enrollBtn.className = 'ab-btn';
                enrollBtn.textContent = '📞 Enroll Now';
                enrollBtn.setAttribute('data-contact', 'true');
                el.appendChild(enrollBtn);

                const restartBtn = document.createElement('button');
                restartBtn.className = 'ab-btn';
                restartBtn.textContent = '🔁 Retake Quiz';
                restartBtn.setAttribute('data-rec-restart', 'true');
                el.appendChild(restartBtn);

                const homeBtn = document.createElement('button');
                homeBtn.className = 'ab-btn';
                homeBtn.textContent = '🏠 Back to Main Menu';
                homeBtn.setAttribute('data-home', 'true');
                el.appendChild(homeBtn);

                body.appendChild(el);
                scrollBottom();
            }, 300);

        } catch (err) {
            removeTyping();
            addError('Could not generate recommendation. Please try again or contact us.');
        }

        updateBackBtn();
    }

    function renderRecommendation(data) {
        const { primary, alternative, upgrade, reasons } = data;

        const courseCard = (c, t, label) => {
            if (!c || !t) return '';
            const name = c.course?.name || '—';
            const tierName = t.tier_name || '';
            const price = t.pricing?.current_price;
            const origPrice = t.pricing?.original_price;
            const duration = t.duration?.display_text || '';
            return `
        <div style="background:#f9f6ff;border:1px solid #e0d4f7;border-radius:10px;padding:10px 12px;margin-bottom:8px">
          <div style="font-size:10px;font-weight:700;color:#7c4dff;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px">${label}</div>
          <div style="font-size:13.5px;font-weight:700;color:#1a1a2e">${name}</div>
          <div style="font-size:11px;color:#888;margin-bottom:6px">${tierName}</div>
          <div style="display:flex;align-items:center;gap:6px">
            <span style="font-size:16px;font-weight:700;color:#1a1a2e">${fmt(price)}</span>
            <span style="font-size:11px;color:#bbb;text-decoration:line-through">${fmt(origPrice)}</span>
          </div>
          <div style="font-size:11.5px;color:#666;margin-top:3px">⏱ ${duration}</div>
        </div>`;
        };

        const reasonsList = (reasons || []).map(r =>
            `<div style="display:flex;gap:7px;align-items:flex-start;padding:3px 0;font-size:12.5px;color:#444">
        <span style="color:#4caf50;flex-shrink:0;margin-top:1px">✓</span><span>${r}</span>
      </div>`
        ).join('');

        const altSection = alternative ? `
      <hr class="ab-card-divider"/>
      <div class="ab-card-section">Also Consider</div>
      ${courseCard(alternative, alternative.tier_info, 'Alternative')}
    ` : '';

        const upgradeSection = upgrade && upgrade.course?.name !== primary.course?.name ? `
      <hr class="ab-card-divider"/>
      <div class="ab-card-section">Upgrade Path</div>
      ${courseCard(upgrade, upgrade.tier_info, 'Next Level Up')}
    ` : '';

        return `
      <div class="ab-card-title">🎯 Your Course Match</div>
      <hr class="ab-card-divider"/>
      ${courseCard(primary, primary.tier_info, 'Primary Recommendation')}
      <div class="ab-card-section" style="margin-top:10px">Why this fits you</div>
      ${reasonsList}
      ${altSection}
      ${upgradeSection}
    `;
    }

    // ── Navigation ─────────────────────────────────────────────────────────
    async function handleButtonClick(btn, btnEl) {
        // Disable all buttons in current view to prevent double-clicks
        btnEl.closest('.ab-buttons')?.querySelectorAll('.ab-btn').forEach(b => b.disabled = true);

        addUserText(btn.label);
        saveHistory();

        // Recommendation flow
        if (btn._rec) {
            startRecommendation();
            updateBackBtn();
            return;
        }

        // Carry subject_key into context when navigating subject → tier
        if (btn.subject_key) ctx.subject_key = btn.subject_key;

        const typing = showTyping();

        try {
            if (btn.next_node) {
                // Handle special case: Crash Course in select_tier (no subject applies)
                if (btn.next_node === 'select_tier' && !btn.subject_key && !ctx.subject_key) {
                    removeTyping();
                    addBotText('Please select a subject first, then choose your tier.');
                    return;
                }
                const node = await loadMenuNode(btn.next_node);
                removeTyping();

                if (node.type === 'error') { addError(node.message); return; }

                addBotText(promptForNode(btn.next_node));
                addButtons(node.buttons || []);

            } else if (btn.action) {
                // Special case: Crash Course button inside select_tier
                if (btn.action === 'get_subject_overview_note') {
                    removeTyping();
                    const crashNode = await loadMenuNode('crash_course_list');
                    addBotText('Crash Course has its own unique subjects. Pick one below:');
                    addButtons(crashNode.buttons || []);
                    return;
                }

                const data = await resolveAction(btn);
                removeTyping();

                if (data.type === 'error') { addError(data.message); return; }

                const cardHtml = renderResult(data);
                if (cardHtml) {
                    addCard(cardHtml);
                    // Offer follow-up buttons after a result
                    addFollowUp(data.type);
                }
            }
        } catch (err) {
            removeTyping();
            addError('Something went wrong. Please try again or contact us.');
            console.error('AstroBharat chatbot error:', err);
        }

        updateBackBtn();
    }

    function promptForNode(nodeId) {
        const prompts = {
            price_category: 'Which pricing would you like to know about?',
            course_category: 'What would you like to explore?',
            select_subject: 'Which subject are you interested in?',
            select_tier: 'Great choice! Now pick your level:',
            crash_course_list: 'Here are our Crash Course subjects:',
            stairs_list: 'Which Stair course would you like details on?',
            general_category: 'What would you like to know?',
        };
        return prompts[nodeId] || 'Here are your options:';
    }

    function addFollowUp(type) {
        const followUps = {
            course_detail: [
                { label: '🔁 Compare all levels', action: 'get_all_tiers_for_subject' },
                { label: '📞 Enroll now', _contact: true }
            ],
            stair_detail: [{ label: '📞 Enroll now', _contact: true }],
            crash_course_detail: [{ label: '📞 Enroll now', _contact: true }],
            faq: [{ label: '🏠 Back to main menu', _home: true }],
            discounts: [{ label: '📞 Claim this offer', _contact: true }],
            mentor_list: [{ label: '🏠 Back to main menu', _home: true }],
        };
        const btns = followUps[type];
        if (!btns) return;

        setTimeout(() => {
            const el = document.createElement('div');
            el.className = 'ab-buttons';
            btns.forEach(b => {
                const btn = document.createElement('button');
                btn.className = 'ab-btn';
                btn.textContent = b.label;
                if (b._contact) {
                    btn.setAttribute('data-contact', 'true');
                } else if (b._home) {
                    btn.setAttribute('data-home', 'true');
                } else {
                    btn.setAttribute('data-btn', JSON.stringify(b));
                }
                el.appendChild(btn);
            });
            body.appendChild(el);
            scrollBottom();
        }, 300);
    }

    function showContact() {
        saveHistory();
        addBotText(`Here's how to reach us:`);
        addCard(`
      <div class="ab-card-title">📞 Get in Touch</div>
      <hr class="ab-card-divider"/>
      <div class="ab-card-row"><span>📱</span><span><a href="tel:${CONTACT_PHONE}" style="color:#c9a84c;text-decoration:none;font-weight:600">${CONTACT_PHONE}</a></span></div>
      <div class="ab-card-row"><span>📧</span><span><a href="mailto:${CONTACT_EMAIL}" style="color:#c9a84c;text-decoration:none">${CONTACT_EMAIL}</a></span></div>
      <div class="ab-card-row"><span>📍</span><span>Vinamra Khand, Gomti Nagar, Lucknow, UP – 226010</span></div>
      <hr class="ab-card-divider"/>
      <div style="font-size:11.5px;color:#888">Our team typically replies within a few hours during business hours.</div>
    `);
        updateBackBtn();
    }

    // ── Init & Reset ───────────────────────────────────────────────────────
    async function startChat() {
        body.innerHTML = '';
        navHistory = [];
        ctx = {};
        updateBackBtn();

        const typing = showTyping();
        try {
            const node = await loadMenuNode('root');
            removeTyping();
            addBotText('🙏 Namaste! Welcome to <strong>AstroBharat</strong>.<br>How can I help you today?');
            // Prepend recommendation button to root menu
            const recBtn = { label: '🎯 Find My Course', _rec: true };
            addButtons([recBtn, ...(node.buttons || [])]);
        } catch (err) {
            removeTyping();
            addError('Could not connect to server. Make sure the API is running on port 4000.');
        }
    }

    function resetChat() {
        body.innerHTML = '';
        navHistory = [];
        ctx = {};
        startChat();
    }

    // ── Open / Close ───────────────────────────────────────────────────────
    function openChat() {
        isOpen = true;
        win.classList.add('ab-open');
        badge.style.display = 'none';
        if (body.children.length === 0) startChat();
    }

    function closeChat() {
        isOpen = false;
        win.classList.remove('ab-open');
    }

    // ── Event Listeners & Delegation ─────────────────────────────────────────
    bubble.addEventListener('click', (e) => {
        e.stopPropagation();
        isOpen ? closeChat() : openChat();
    });
    document.getElementById('ab-close').addEventListener('click', closeChat);

    // Delegated Button Handler on body
    body.addEventListener('click', (e) => {
        const b = e.target.closest('.ab-btn');
        if (!b || b.disabled) return;

        if (b.hasAttribute('data-contact')) {
            showContact();
        } else if (b.hasAttribute('data-home')) {
            resetChat();
        } else if (b.hasAttribute('data-rec-restart')) {
            saveHistory();
            startRecommendation();
        } else if (b.hasAttribute('data-rec-key')) {
            const key = b.getAttribute('data-rec-key');
            const val = b.getAttribute('data-rec-val');
            const label = b.getAttribute('data-rec-label');
            const btnContainer = b.closest('.ab-buttons');
            handleRecAnswer(key, val, label, btnContainer);
        } else {
            const btnDataStr = b.getAttribute('data-btn');
            if (btnDataStr) {
                handleButtonClick(JSON.parse(btnDataStr), b);
            }
        }
    });

    backBtn.addEventListener('click', () => {
        if (navHistory.length === 0) return;
        const prev = navHistory.pop();
        body.innerHTML = prev.html;
        body.scrollTop = prev.scroll;
        body.querySelectorAll('.ab-btn').forEach(b => {
            b.disabled = false;
        });
        updateBackBtn();
    });

    contactBtn.addEventListener('click', showContact);

    // Close on outside click
    document.addEventListener('click', (e) => {
        if (isOpen && !win.contains(e.target) && !bubble.contains(e.target)) closeChat();
    });

})();
