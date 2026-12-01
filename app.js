/* ThotAT.tc — Thot AI 2.3 for the browser.
 *
 * The desktop app opens programs, watches messages and runs the Music Creator.
 * This web edition keeps the part that makes sense online: a live chat that
 * reads websites, the full 5-star rating system, saved chats, credits and gems,
 * themes, a calculator, a dictionary and ThotNOTE. Everything stays in this
 * browser's localStorage. */

(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const STORAGE_KEY = 'thotat.tc.v23';
  const DAY_MS = 24 * 60 * 60 * 1000;

  /* ------------------------------------------------------------- themes */

  const THEMES = [
    {
      id: 'blue', label: 'Blue', swatch: '#4fc3ff', catFilter: 'none',
      vars: {
        '--accent': '#4fc3ff', '--accent-deep': '#1d6fd0', '--accent-soft': 'rgba(79,195,255,0.22)',
        '--accent-glow': 'rgba(79,195,255,0.35)', '--accent-line': 'rgba(146,217,255,0.22)',
        '--accent-edge': 'rgba(140,210,255,0.45)', '--bg-1': '#041225', '--bg-2': '#072345',
        '--bg-3': '#0b3a72', '--bubble-a': '#3aa7f0', '--bubble-b': '#1d6fd0',
      },
    },
    {
      id: 'red', label: 'Red', swatch: '#ff5a5a', catFilter: 'hue-rotate(-205deg) saturate(1.15)',
      vars: {
        '--accent': '#ff6b6b', '--accent-deep': '#b32020', '--accent-soft': 'rgba(255,90,90,0.22)',
        '--accent-glow': 'rgba(255,90,90,0.35)', '--accent-line': 'rgba(255,170,170,0.24)',
        '--accent-edge': 'rgba(255,170,170,0.45)', '--bg-1': '#170404', '--bg-2': '#3a0a0d',
        '--bg-3': '#7a1418', '--bubble-a': '#ff6b6b', '--bubble-b': '#b32222',
      },
    },
    {
      id: 'lime', label: 'Lime', swatch: '#b8f23c', catFilter: 'hue-rotate(-125deg) saturate(1.1)',
      vars: {
        '--accent': '#b8f23c', '--accent-deep': '#5c9a00', '--accent-soft': 'rgba(184,242,60,0.2)',
        '--accent-glow': 'rgba(184,242,60,0.32)', '--accent-line': 'rgba(212,250,140,0.24)',
        '--accent-edge': 'rgba(212,250,140,0.45)', '--bg-1': '#0c1304', '--bg-2': '#1e2b08',
        '--bg-3': '#3d5510', '--bubble-a': '#b8f23c', '--bubble-b': '#6fa500',
      },
    },
    {
      id: 'green', label: 'Green', swatch: '#3ee08a', catFilter: 'hue-rotate(-65deg) saturate(1.1)',
      vars: {
        '--accent': '#45e894', '--accent-deep': '#0f8a4d', '--accent-soft': 'rgba(69,232,148,0.2)',
        '--accent-glow': 'rgba(69,232,148,0.32)', '--accent-line': 'rgba(150,245,195,0.24)',
        '--accent-edge': 'rgba(150,245,195,0.45)', '--bg-1': '#03140c', '--bg-2': '#07261a',
        '--bg-3': '#0c4a30', '--bubble-a': '#45e894', '--bubble-b': '#12945a',
      },
    },
    {
      id: 'yellow', label: 'Yellow', swatch: '#ffd84d', catFilter: 'hue-rotate(-150deg) saturate(1.15)',
      vars: {
        '--accent': '#ffd84d', '--accent-deep': '#b38600', '--accent-soft': 'rgba(255,216,77,0.2)',
        '--accent-glow': 'rgba(255,216,77,0.32)', '--accent-line': 'rgba(255,232,154,0.24)',
        '--accent-edge': 'rgba(255,232,154,0.45)', '--bg-1': '#151103', '--bg-2': '#2f2608',
        '--bg-3': '#6b520d', '--bubble-a': '#ffd84d', '--bubble-b': '#b88600',
      },
    },
    {
      id: 'purple', label: 'Purple', swatch: '#b479ff', catFilter: 'hue-rotate(80deg) saturate(1.1)',
      vars: {
        '--accent': '#bb86ff', '--accent-deep': '#6a2bc4', '--accent-soft': 'rgba(187,134,255,0.22)',
        '--accent-glow': 'rgba(187,134,255,0.35)', '--accent-line': 'rgba(214,184,255,0.24)',
        '--accent-edge': 'rgba(214,184,255,0.45)', '--bg-1': '#0e061c', '--bg-2': '#1d0b3a',
        '--bg-3': '#3d1a73', '--bubble-a': '#bb86ff', '--bubble-b': '#6e35c9',
      },
    },
    {
      id: 'magenta', label: 'Magenta', swatch: '#ff5ad8', catFilter: 'hue-rotate(100deg) saturate(1.1)',
      vars: {
        '--accent': '#ff74dd', '--accent-deep': '#b3148f', '--accent-soft': 'rgba(255,116,221,0.22)',
        '--accent-glow': 'rgba(255,116,221,0.35)', '--accent-line': 'rgba(255,176,237,0.24)',
        '--accent-edge': 'rgba(255,176,237,0.45)', '--bg-1': '#170414', '--bg-2': '#33082b',
        '--bg-3': '#6b1159', '--bubble-a': '#ff74dd', '--bubble-b': '#c226a0',
      },
    },
    {
      id: 'pink', label: 'Pink', swatch: '#ff8fc4', catFilter: 'hue-rotate(130deg) saturate(1.1)',
      vars: {
        '--accent': '#ff9ecb', '--accent-deep': '#c23272', '--accent-soft': 'rgba(255,158,203,0.22)',
        '--accent-glow': 'rgba(255,158,203,0.35)', '--accent-line': 'rgba(255,196,222,0.24)',
        '--accent-edge': 'rgba(255,196,222,0.45)', '--bg-1': '#17050f', '--bg-2': '#330a21',
        '--bg-3': '#6b1443', '--bubble-a': '#ff9ecb', '--bubble-b': '#c94380',
      },
    },
    {
      id: 'orange', label: 'Orange', swatch: '#ff9a3c', catFilter: 'hue-rotate(-180deg) saturate(1.15)',
      vars: {
        '--accent': '#ffa64d', '--accent-deep': '#c25a00', '--accent-soft': 'rgba(255,166,77,0.22)',
        '--accent-glow': 'rgba(255,166,77,0.35)', '--accent-line': 'rgba(255,201,146,0.24)',
        '--accent-edge': 'rgba(255,201,146,0.45)', '--bg-1': '#170a03', '--bg-2': '#331706',
        '--bg-3': '#6b2f0b', '--bubble-a': '#ffa64d', '--bubble-b': '#c26010',
      },
    },
  ];

  /* ------------------------------------------------------------- models */

  const MODELS = [
    { id: 'edge', label: 'Edge', full: 'Thot AI (Microsoft Edge)', credits: 1000, gems: 2, depth: 1 },
    { id: 'chrome', label: 'Chrome', full: 'Thot AI (Chrome)', credits: 500, gems: 2, depth: 1 },
    { id: 'opera', label: 'Opera', full: 'Thot AI (Opera)', credits: 0, gems: 2, depth: 1, free: true },
    { id: 'operagx', label: 'Opera GX', full: 'Thot AI (Opera GX corner)', credits: 500, gems: 2, depth: 1 },
    { id: 'avast', label: 'Avast', full: 'Thot AI (Avast Secure Browser)', credits: 100, gems: 1, depth: 1 },
    { id: 'deep', label: 'Deep Thot', full: 'Thot AI (Deep Thot)', credits: 5000, gems: 5, depth: 3, verified: true },
    { id: 'plus', label: 'ThotPLUS', full: 'Thot AI (ThotPLUS)', credits: 0, gems: 10, depth: 3, verified: true, free: true },
    { id: 'fast', label: 'DeepThotFAST', full: 'Thot AI (DeepThotFAST)', credits: 0, gems: 10, depth: 3, verified: true, free: true },
    { id: 'all', label: 'ALL', full: 'Thot AI (ALL)', credits: 1000, gems: 2, depth: 2 },
    { id: 'image', label: 'Image creator', full: 'Thot AI (Image creator)', credits: 200, gems: 5, depth: 0, image: true },
    { id: 'note', label: 'Note', full: 'Thot AI (Note)', credits: 1000, gems: 0, depth: 0, note: true },
    { id: 'connected', label: 'AI connected', full: 'Thot AI (AI connected)', credits: 1000, gems: 5, depth: 0, ai: true },
  ];

  const WEATHER = {
    0: 'Clear sky', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Overcast',
    45: 'Foggy', 48: 'Freezing fog', 51: 'Light drizzle', 53: 'Drizzle',
    55: 'Heavy drizzle', 56: 'Freezing drizzle', 57: 'Freezing drizzle',
    61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 66: 'Freezing rain',
    67: 'Freezing rain', 71: 'Light snow', 73: 'Snow', 75: 'Heavy snow',
    77: 'Snow grains', 80: 'Light showers', 81: 'Showers', 82: 'Heavy showers',
    85: 'Snow showers', 86: 'Heavy snow showers', 95: 'Thunderstorm',
    96: 'Thunderstorm with hail', 99: 'Thunderstorm with heavy hail',
  };

  const COLORS = {
    blue: '#3aa7f0', red: '#ff5a5a', green: '#45e894', yellow: '#ffd84d',
    purple: '#bb86ff', pink: '#ff9ecb', orange: '#ffa64d', black: '#111a26',
    white: '#f4f9ff', cyan: '#4fe3e3', teal: '#1fb8a6', gold: '#f2c14e',
    brown: '#9b6a3f', grey: '#8b98a8', gray: '#8b98a8', magenta: '#ff74dd',
    lime: '#b8f23c', silver: '#c9d5e3',
  };

  const HELP_TEXT =
    '🐾 Here is what the web edition can do:\n' +
    '• Ask a question — I read Wikipedia and show the source.\n' +
    '• "Weather in Lagos" — a live forecast from Open-Meteo.\n' +
    '• "Define serendipity" — meanings from dictionaryapi.dev.\n' +
    '• "Create a blue star" — the Image creator draws it.\n' +
    '• Thot AI (Note) — answers from your ThotNOTE notes.\n' +
    '• Groq AI — add your own API key in Settings.\n' +
    '• /memory <something> — keep it for Groq answers. /memory lists it, /memory clear forgets it.\n' +
    '• /deepsearch <question> — 50 credits, more pages read.\n' +
    '• /model — list the models. /new — a fresh chat.\n\n' +
    '⭐ Press "Rate this answer" under any reply: 5 stars makes me mostly use that website, 4 uses it 60%, 2 uses it 20% and 1 uses it 5%. Three stars opens two extra questions.';

  const JOKES = [
    'Why did the cat sit on the laptop? To keep an eye on the mouse. 😄\n\nWhy do programmers prefer dark mode? Because light attracts bugs.',
    'I tried to open a browser tab and knocked a glass of water off the desk instead. Classic cat productivity. 🐾\n\nWant another? Ask me for a joke any time.',
    'A blue cat walks into a library and asks for a book about turtles. The librarian says, "Hardback?" The cat says, "Yes, and little legs too." 😄',
  ];

  const VIEW_TEXT = {
    chat: ['Chat', 'Ask anything — Thot reads live websites and learns which ones you trust.'],
    chats: ['ThotChats', 'Every conversation is saved in this browser.'],
    calculator: ['Calculator', 'Local arithmetic, 0.5 credits per sum.'],
    dictionary: ['Dictionary', 'Meanings and synonyms from dictionaryapi.dev. 50 credits per word.'],
    notes: ['ThotNOTE', 'Your notes, saved in this browser. Thot AI (Note) answers from them.'],
    settings: ['Settings', 'Your profile, colours, brain and memory.'],
  };

  /* -------------------------------------------------------------- state */

  const els = {
    sidebar: $('sidebar'),
    drawerBackdrop: $('drawerBackdrop'),
    menuBtn: $('menuBtn'),
    sideClose: $('sideClose'),
    viewTitle: $('viewTitle'),
    viewSub: $('viewSub'),
    modelChip: $('modelChip'),
    newChat: $('newChat'),
    messages: $('messages'),
    typing: $('typing'),
    typingText: $('typingText'),
    chips: $('chips'),
    composer: $('composer'),
    input: $('input'),
    sendBtn: $('sendBtn'),
    modelList: $('modelList'),
    modelNote: $('modelNote'),
    gemChip: $('gemChip'),
    gemNote: $('gemNote'),
    spinBtn: $('spinBtn'),
    wheelEmoji: $('wheelEmoji'),
    wheelNote: $('wheelNote'),
    brainDot: $('brainDot'),
    brainText: $('brainText'),
    chatCount: $('chatCount'),
    chatList: $('chatList'),
    chatDetail: $('chatDetail'),
    calcInput: $('calcInput'),
    calcGo: $('calcGo'),
    calcResult: $('calcResult'),
    dictionaryInput: $('dictionaryInput'),
    dictionaryGo: $('dictionaryGo'),
    dictionaryResult: $('dictionaryResult'),
    noteList: $('noteList'),
    noteTitle: $('noteTitle'),
    noteBody: $('noteBody'),
    newNote: $('newNote'),
    saveNote: $('saveNote'),
    deleteNote: $('deleteNote'),
    noteStatus: $('noteStatus'),
    settingsForm: $('settingsForm'),
    pUsername: $('pUsername'),
    pAge: $('pAge'),
    pColor: $('pColor'),
    pFood: $('pFood'),
    themeGrid: $('themeGrid'),
    setBrain: $('setBrain'),
    setGroqKey: $('setGroqKey'),
    setAutoRead: $('setAutoRead'),
    memoryCount: $('memoryCount'),
    clearMemory: $('clearMemory'),
    resetData: $('resetData'),
    welcome: $('welcome'),
    welcomeClose: $('welcomeClose'),
    toast: $('toast'),
  };

  let state = loadState();
  let busy = false;
  let currentView = 'chat';
  let typingTimer = null;
  let speaking = null;
  let currentChatId = null;
  let currentNoteId = null;
  let toastTimer = null;

  /* ---------------------------------------------------------- persistence */

  function todayKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function startingCredits() {
    const map = {};
    MODELS.forEach((model) => { map[model.id] = model.credits || 0; });
    return map;
  }

  function createState() {
    return {
      version: 1,
      profile: { username: '', age: '', color: '', food: '' },
      theme: 'blue',
      activeModel: 'edge',
      credits: startingCredits(),
      creditDay: todayKey(),
      gems: 10,
      gemResetAt: Date.now() + DAY_MS,
      ratings: [],
      siteWeights: {},
      favouriteSites: [],
      replyStyle: 'normal',
      voiceVariation: false,
      lowCreditMode: false,
      supportRequests: 0,
      chats: [],
      activeChatId: null,
      memory: [],
      notes: [],
      groqKey: '',
      brain: 'web',
      autoRead: false,
      welcomeSeen: false,
      lastSpinDay: '',
      lastSpinPrize: '',
    };
  }

  function loadState() {
    const base = createState();
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    } catch {
      saved = null;
    }
    if (!saved || typeof saved !== 'object') return base;

    const merged = {
      ...base,
      ...saved,
      profile: { ...base.profile, ...(saved.profile || {}) },
      credits: { ...base.credits, ...(saved.credits || {}) },
    };
    merged.chats = Array.isArray(saved.chats) ? saved.chats : [];
    merged.notes = Array.isArray(saved.notes) ? saved.notes : [];
    merged.memory = Array.isArray(saved.memory) ? saved.memory.filter((item) => typeof item === 'string') : [];
    merged.ratings = Array.isArray(saved.ratings) ? saved.ratings : [];
    merged.siteWeights = saved.siteWeights && typeof saved.siteWeights === 'object' ? saved.siteWeights : {};
    merged.favouriteSites = Array.isArray(saved.favouriteSites) ? saved.favouriteSites : [];

    // Credits come back every day, like the desktop models reloading.
    if (merged.creditDay !== todayKey()) {
      merged.credits = startingCredits();
      merged.creditDay = todayKey();
    }
    // The gem pouch refills to ten once a day.
    if (!Number(merged.gemResetAt) || Date.now() >= Number(merged.gemResetAt)) {
      merged.gems = 10;
      merged.gemResetAt = Date.now() + DAY_MS;
    }
    if (!MODELS.some((model) => model.id === merged.activeModel)) merged.activeModel = 'edge';
    if (!merged.chats.some((chat) => chat.id === merged.activeChatId)) {
      merged.activeChatId = merged.chats[0] ? merged.chats[0].id : null;
    }
    return merged;
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage can be full or blocked. The page still works for this visit.
    }
  }

  /* ------------------------------------------------------------- helpers */

  function uid() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatText(value) {
    return escapeHtml(value)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noreferrer noopener">$1</a>');
  }

  function fmtCredits(value) {
    const n = Number(value) || 0;
    return Number.isInteger(n) ? n.toLocaleString() : n.toFixed(1);
  }

  function toast(message) {
    els.toast.textContent = String(message || '');
    els.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.add('hidden'), 4200);
  }

  function activeModel() {
    return MODELS.find((model) => model.id === state.activeModel) || MODELS[0];
  }

  function activeChat() {
    return state.chats.find((chat) => chat.id === state.activeChatId) || null;
  }

  function ensureChat() {
    let chat = activeChat();
    if (chat) return chat;
    chat = {
      id: uid(),
      title: 'New chat',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: [],
    };
    state.chats.unshift(chat);
    state.activeChatId = chat.id;
    save();
    return chat;
  }

  function titleFrom(text) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return 'New chat';
    return clean.length > 46 ? `${clean.slice(0, 43)}…` : clean;
  }

  function creditText(model) {
    if (model.free) return 'free web session';
    return `${fmtCredits(state.credits[model.id] || 0)} credits`;
  }

  function canAfford(amount) {
    const model = activeModel();
    if (model.free) return true;
    return (Number(state.credits[model.id]) || 0) >= Number(amount || 0);
  }

  function charge(amount) {
    const model = activeModel();
    const value = Number(amount) || 0;
    if (model.free || value <= 0) return { ok: true, paid: 0 };
    const balance = Number(state.credits[model.id]) || 0;
    if (balance <= 0) return { ok: false, paid: 0 };
    const paid = Math.min(balance, Math.round(value * 10) / 10);
    state.credits[model.id] = Math.round((balance - paid) * 10) / 10;
    save();
    renderModels();
    renderSidebar();
    return { ok: true, paid };
  }

  function phase(text) {
    if (text) els.typingText.textContent = text;
  }

  function setTyping(active, text) {
    clearInterval(typingTimer);
    typingTimer = null;
    els.typing.classList.toggle('hidden', !active);
    if (text) els.typingText.textContent = text;
    if (!active) return;
    const phases = [
      'Searching the web…',
      'Reading the source…',
      'Clarifying the answer…',
    ];
    let index = 0;
    typingTimer = setInterval(() => {
      index = Math.min(index + 1, phases.length - 1);
      els.typingText.textContent = phases[index];
    }, 2400);
  }

  function splitSentences(text) {
    const value = String(text || '').replace(/\s+/g, ' ').trim();
    if (!value) return [];
    return (value.match(/[^.!?]+[.!?]+/g) || [value]).map((sentence) => sentence.trim()).filter(Boolean);
  }

  /**
   * Safe arithmetic without eval(): + - * / % and brackets, left to right.
   * A strict character set is checked first, so no code can slip through.
   */
  function evalArithmetic(input) {
    const expression = String(input == null ? '' : input)
      .replace(/[✕×]/g, '*')
      .replace(/÷/g, '/')
      .replace(/[−–]/g, '-')
      .replace(/,/g, '')
      .replace(/\s+/g, '');
    if (!expression || !/^[\d+\-*/().%]+$/.test(expression)) throw new Error('bad-expression');

    let index = 0;
    const peek = () => expression[index];

    function parseExpression() {
      let value = parseTerm();
      while (peek() === '+' || peek() === '-') {
        const operator = expression[index++];
        const right = parseTerm();
        value = operator === '+' ? value + right : value - right;
      }
      return value;
    }

    function parseTerm() {
      let value = parseFactor();
      while (peek() === '*' || peek() === '/' || peek() === '%') {
        const operator = expression[index++];
        const right = parseFactor();
        if ((operator === '/' || operator === '%') && right === 0) throw new Error('divide-by-zero');
        if (operator === '*') value *= right;
        else if (operator === '/') value /= right;
        else value %= right;
      }
      return value;
    }

    function parseFactor() {
      if (peek() === '+') { index += 1; return parseFactor(); }
      if (peek() === '-') { index += 1; return -parseFactor(); }
      if (peek() === '(') {
        index += 1;
        const value = parseExpression();
        if (peek() !== ')') throw new Error('missing-bracket');
        index += 1;
        return value;
      }
      const start = index;
      while (/[\d.]/.test(peek() || '')) index += 1;
      if (start === index) throw new Error('missing-number');
      const value = Number(expression.slice(start, index));
      if (!Number.isFinite(value)) throw new Error('bad-number');
      return value;
    }

    const value = parseExpression();
    if (index !== expression.length || !Number.isFinite(value)) throw new Error('trailing-input');
    return value;
  }

  function cleanQuery(text) {
    const cleaned = String(text || '')
      .replace(/^(what|who|where|when|why|how)\s+(is|are|was|were|does|do|did)\s+/i, '')
      .replace(/^tell me about\s+/i, '')
      .replace(/^give me information (?:on|about)\s+/i, '')
      .replace(/[?.!]+$/g, '')
      .trim();
    return cleaned.length >= 2 ? cleaned : String(text || '').trim();
  }

  /* --------------------------------------------------------------- theme */

  function activeTheme() {
    return THEMES.find((theme) => theme.id === state.theme) || THEMES[0];
  }

  function applyTheme() {
    const theme = activeTheme();
    const root = document.documentElement;
    Object.entries(theme.vars).forEach(([key, value]) => root.style.setProperty(key, value));
    root.style.setProperty('--cat-filter', theme.catFilter || 'none');
    document.body.dataset.theme = theme.id;
  }

  function renderThemeGrid() {
    if (!els.themeGrid) return;
    els.themeGrid.innerHTML = THEMES.map(
      (theme) => `<button class="theme-swatch${theme.id === state.theme ? ' active' : ''}" type="button" data-theme="${theme.id}" title="${escapeHtml(theme.label)}">
        <span class="theme-dot" style="--swatch: ${escapeHtml(theme.swatch)}"></span><em>${escapeHtml(theme.label)}</em>
      </button>`,
    ).join('');
  }

  /* -------------------------------------------------------------- models */

  function renderModels() {
    els.modelList.innerHTML = MODELS.map((model) => {
      const active = model.id === state.activeModel;
      return `<button class="model-item${active ? ' active' : ''}" type="button" role="listitem" data-model="${model.id}"
        title="${escapeHtml(model.full)} · ${escapeHtml(creditText(model))}">
        <span class="model-name">${escapeHtml(model.label)}</span>
        <span class="model-credits">${escapeHtml(creditText(model))}</span>
        <span class="model-gems">💎 ${model.gems}</span>
      </button>`;
    }).join('');

    const model = activeModel();
    if (model.image) {
      els.modelNote.textContent = 'Image creator is on. Try "create a blue circle".';
    } else if (model.note) {
      els.modelNote.textContent = 'Thot AI (Note) is on. Add notes in ThotNOTE, then ask about them.';
    } else if (model.ai) {
      els.modelNote.textContent = state.groqKey
        ? 'AI connected is on — answers come from Groq.'
        : 'AI connected needs a Groq key in Settings.';
    } else if (model.free) {
      els.modelNote.textContent = `${model.full} is on: a free web session, no credits used.`;
    } else {
      els.modelNote.textContent = `${model.full} is on with ${fmtCredits(state.credits[model.id] || 0)} credits. Credits refill every day.`;
    }
  }

  function selectModel(id) {
    const model = MODELS.find((item) => item.id === id);
    if (!model || model.id === state.activeModel) return;
    if (state.gems < model.gems) {
      toast(`${model.label} costs ${model.gems} gems to open and you have ${state.gems}. The pouch refills to 10 once a day.`);
      return;
    }
    if (model.gems > 0) state.gems -= model.gems;
    state.activeModel = model.id;
    save();
    renderModels();
    renderSidebar();
    toast(`${model.label} is on.${model.image ? ' Try "create a blue circle".' : model.note ? ' Add notes in ThotNOTE.' : model.ai && !state.groqKey ? ' Add a Groq key in Settings.' : ''}`);
  }

  function renderSidebar() {
    els.gemChip.textContent = `💎 ${state.gems}`;
    const ms = Math.max(0, Number(state.gemResetAt) - Date.now());
    const hours = Math.max(1, Math.ceil(ms / (60 * 60 * 1000)));
    els.gemNote.textContent = `back to 10 in ${hours} hour${hours === 1 ? '' : 's'}`;

    const model = activeModel();
    els.modelChip.textContent = `${model.label} · ${creditText(model)}`;

    const spun = state.lastSpinDay === todayKey();
    els.spinBtn.disabled = spun;
    els.wheelNote.textContent = spun ? 'Come back tomorrow' : 'One spin a day for credits';

    const groqMissing = state.brain === 'groq' && !state.groqKey.trim();
    els.brainText.textContent = state.brain === 'groq'
      ? (groqMissing ? 'Groq AI · add a key' : 'Groq AI · ready')
      : 'Thot Web · ready';
    els.brainDot.parentElement.classList.toggle('bad', groqMissing);
  }

  /* ----------------------------------------------------------- navigation */

  function showView(name) {
    if (!VIEW_TEXT[name]) return;
    currentView = name;
    const [title, sub] = VIEW_TEXT[name];
    els.viewTitle.textContent = title;
    els.viewSub.textContent = sub;
    document.querySelectorAll('[data-view-panel]').forEach((panel) => {
      panel.classList.toggle('hidden', panel.dataset.viewPanel !== name);
    });
    document.querySelectorAll('[data-view]').forEach((item) => {
      item.classList.toggle('active', item.dataset.view === name);
    });
    closeDrawer();
    if (name === 'chat') els.input.focus();
    if (name === 'calculator') els.calcInput.focus();
    if (name === 'dictionary') els.dictionaryInput.focus();
    if (name === 'chats') {
      renderChatList();
      renderChatDetail();
    }
    if (name === 'notes') renderNotes();
    if (name === 'settings') fillSettings();
  }

  function openDrawer() {
    els.sidebar.classList.add('open');
    els.drawerBackdrop.classList.add('show');
  }

  function closeDrawer() {
    els.sidebar.classList.remove('open');
    els.drawerBackdrop.classList.remove('show');
  }

  /* ---------------------------------------------------------------- chats */

  function messageHtml(message) {
    const isUser = message.role === 'user';
    const data = message.data || {};
    const site = data.site && typeof data.site === 'object' ? data.site : null;
    const cost = Number(message.cost) || 0;
    const meta = [];
    if (!isUser && site && site.domain) meta.push(`<span class="meta-chip">🌐 ${escapeHtml(site.domain)}</span>`);
    if (!isUser && cost > 0) meta.push(`<span class="meta-chip">−${fmtCredits(cost)} credits</span>`);
    if (!isUser && data.engine === 'groq') meta.push('<span class="meta-chip">Groq AI</span>');

    return `<div class="msg ${isUser ? 'user' : 'thot'}" data-id="${escapeHtml(message.id)}">
      <div class="avatar">${isUser ? '🧑' : '<img src="cat.svg" alt="" class="cat-img" />'}</div>
      <div class="msg-body">
        <div class="bubble">${formatText(message.text)}${imageGallery(message)}</div>
        ${isUser ? '' : `<div class="msg-meta">${meta.join('')}</div>`}
        ${isUser ? '' : `<div class="msg-actions">${actionButtons(message)}</div>`}
      </div>
    </div>`;
  }

  function imageGallery(message) {
    const images = message.data && Array.isArray(message.data.images) ? message.data.images : [];
    if (!images.length) return '';
    return `<div class="image-grid">${images.map((image) => `<figure class="image-card">
      <img src="${escapeHtml(image.dataUri)}" alt="${escapeHtml(image.name || 'Thot picture')}" />
      <a href="${escapeHtml(image.dataUri)}" download="${escapeHtml(image.name || 'thot-picture.svg')}">⬇ Download picture</a>
    </figure>`).join('')}</div>`;
  }

  function actionButtons(message) {
    const rating = window.ThotRating ? window.ThotRating.button(message) : '';
    const speech = 'speechSynthesis' in window
      ? `<button class="read-btn" type="button" data-read="${escapeHtml(message.id)}">🔊 Read aloud</button>`
      : '';
    return `${rating}${speech}`;
  }

  function emptyHero() {
    return `<div class="empty-chat">
      <img class="hero-cat cat-img" src="cat.svg" alt="Thot the blue cat" />
      <span class="hero-badge">Thot AI 2.3 · web edition</span>
      <h2>Mew! What should we look up?</h2>
      <p>I answer from live websites and always tell you where an answer came from. Rate any reply and I learn which websites to trust.</p>
      <div class="hero-cards">
        <div class="hero-card"><b>🌐 Live sources</b><span>Wikipedia, Open-Meteo weather and Dictionary API.</span></div>
        <div class="hero-card"><b>⭐ Your ratings</b><span>5 stars uses a site most, 1 star uses it 5% of the time.</span></div>
        <div class="hero-card"><b>💾 Local first</b><span>Chats, credits, gems and ratings stay in this browser.</span></div>
      </div>
    </div>`;
  }

  function renderMessages(forceScroll = false) {
    const chat = activeChat();
    if (!chat || !chat.messages.length) {
      els.messages.innerHTML = emptyHero();
      return;
    }
    const nearBottom = els.messages.scrollHeight - els.messages.scrollTop - els.messages.clientHeight < 160;
    els.messages.innerHTML = chat.messages.map(messageHtml).join('');
    if (speaking) markReadButton(speaking.id, true);
    if (forceScroll || nearBottom) els.messages.scrollTop = els.messages.scrollHeight;
  }

  function pushMessage({ role, text, intent = null, data = null, cost = 0 }) {
    const chat = ensureChat();
    const message = {
      id: uid(),
      role,
      text: String(text || ''),
      intent,
      data: data || null,
      cost: Number(cost) || 0,
      at: Date.now(),
    };
    chat.messages.push(message);
    chat.updatedAt = message.at;
    if (role === 'user' && (chat.title === 'New chat' || !chat.title)) chat.title = titleFrom(text);
    save();
    renderMessages(true);
    renderChatList();
    return message;
  }

  function newChat() {
    state.activeChatId = null;
    currentChatId = null;
    save();
    renderMessages();
    renderChatList();
    showView('chat');
    els.input.focus();
  }

  function findMessage(id) {
    const chat = activeChat();
    return chat ? chat.messages.find((message) => message.id === id) || null : null;
  }

  function renderChatList() {
    const chats = state.chats.filter((chat) => Array.isArray(chat.messages) && chat.messages.length);
    els.chatCount.textContent = `${chats.length} chat${chats.length === 1 ? '' : 's'}`;

    if (!chats.length) {
      els.chatList.innerHTML = '<p class="model-note">No saved chats yet. Say hello in Chat and it will appear here.</p>';
      currentChatId = null;
      renderChatDetail();
      return;
    }
    if (currentChatId && !chats.some((chat) => chat.id === currentChatId)) currentChatId = null;

    els.chatList.innerHTML = chats.map((chat) => {
      const when = new Date(chat.updatedAt || chat.createdAt || Date.now()).toLocaleString();
      return `<button class="chat-item${chat.id === currentChatId ? ' active' : ''}" type="button" data-chat-open="${escapeHtml(chat.id)}">
        <strong>${escapeHtml(chat.title || 'Chat')}</strong>
        <span>${escapeHtml(when)}</span>
        <span>${chat.messages.length} message${chat.messages.length === 1 ? '' : 's'}</span>
      </button>`;
    }).join('');
  }

  function renderChatDetail() {
    const chat = state.chats.find((item) => item.id === currentChatId);
    if (!chat) {
      els.chatDetail.innerHTML = '<p class="model-note">Pick a chat to see what was said.</p>';
      return;
    }
    const messages = Array.isArray(chat.messages) ? chat.messages : [];
    els.chatDetail.innerHTML = `
      <div class="chat-detail-head">
        <div>
          <h3>${escapeHtml(chat.title || 'Chat')}</h3>
          <span>${escapeHtml(new Date(chat.updatedAt || chat.createdAt || Date.now()).toLocaleString())} · ${messages.length} message${messages.length === 1 ? '' : 's'}</span>
        </div>
        <div class="note-actions">
          <button class="primary-btn small" type="button" data-chat-read="${escapeHtml(chat.id)}">Open in chat</button>
          <button class="ghost-btn small" type="button" data-chat-delete="${escapeHtml(chat.id)}">Delete</button>
        </div>
      </div>
      <div class="saved-messages">
        ${messages.map((message) => `<article class="saved-msg ${message.role === 'user' ? 'user' : 'thot'}">
          <header><strong>${message.role === 'user' ? 'You' : 'Thot'}</strong><span>${escapeHtml(new Date(message.at || Date.now()).toLocaleTimeString())}</span></header>
          <p>${formatText(message.text)}</p>
        </article>`).join('')}
      </div>`;
  }

  function openChatInChatView(id) {
    if (!state.chats.some((chat) => chat.id === id)) return;
    state.activeChatId = id;
    save();
    renderChatList();
    renderMessages(true);
    showView('chat');
  }

  function deleteChat(id) {
    const chat = state.chats.find((item) => item.id === id);
    if (!chat) return;
    if (!window.confirm(`Delete "${chat.title || 'this chat'}" from this browser?`)) return;
    state.chats = state.chats.filter((item) => item.id !== id);
    if (state.activeChatId === id) state.activeChatId = state.chats[0] ? state.chats[0].id : null;
    if (currentChatId === id) currentChatId = null;
    save();
    renderChatList();
    renderChatDetail();
    renderMessages();
    toast('Chat deleted.');
  }

  /* ---------------------------------------------------------------- notes */

  function renderNotes() {
    if (!state.notes.length) {
      els.noteList.innerHTML = '<p class="model-note">No notes yet. Press “New note”.</p>';
      return;
    }
    els.noteList.innerHTML = state.notes.map((note) => `<button class="note-item${note.id === currentNoteId ? ' active' : ''}" type="button" data-note-open="${escapeHtml(note.id)}">
      <strong>${escapeHtml(note.title || 'Untitled note')}</strong>
      <span>${escapeHtml(new Date(note.updatedAt || note.createdAt || Date.now()).toLocaleDateString())}</span>
    </button>`).join('');
  }

  function openNote(note) {
    currentNoteId = note.id;
    els.noteTitle.value = note.title || '';
    els.noteBody.value = note.body || '';
    els.noteStatus.textContent = 'Saved in this browser.';
    renderNotes();
  }

  function startNewNote() {
    currentNoteId = null;
    els.noteTitle.value = '';
    els.noteBody.value = '';
    els.noteStatus.textContent = 'New note — press Save.';
    renderNotes();
  }

  function saveNote() {
    const title = els.noteTitle.value.trim() || 'Untitled note';
    const body = els.noteBody.value.trim();
    if (!body) {
      toast('Write something in the note first.');
      return;
    }
    let note = state.notes.find((item) => item.id === currentNoteId);
    if (!note) {
      note = { id: uid(), title, body, createdAt: Date.now(), updatedAt: Date.now() };
      state.notes.unshift(note);
    } else {
      note.title = title;
      note.body = body;
      note.updatedAt = Date.now();
    }
    currentNoteId = note.id;
    save();
    renderNotes();
    els.noteStatus.textContent = 'Saved. Thot AI (Note) can read it now.';
    toast('Note saved. 📝');
  }

  function deleteNote() {
    if (!currentNoteId) {
      toast('Pick a note first.');
      return;
    }
    if (!window.confirm('Delete this note?')) return;
    state.notes = state.notes.filter((note) => note.id !== currentNoteId);
    currentNoteId = null;
    els.noteTitle.value = '';
    els.noteBody.value = '';
    els.noteStatus.textContent = 'Note deleted.';
    save();
    renderNotes();
    toast('Note deleted.');
  }

  function noteAnswer(text) {
    if (!state.notes.length) {
      return localReply('Your ThotNOTE is empty. Open ThotNOTE in the sidebar, create a note and paste your information there.', 'note');
    }
    const words = String(text || '').toLowerCase().split(/\W+/).filter((word) => word.length > 3);
    let best = null;
    let bestScore = 0;
    state.notes.forEach((note) => {
      const haystack = `${note.title} ${note.body}`.toLowerCase();
      const score = words.reduce((sum, word) => sum + (haystack.includes(word) ? 1 : 0), 0);
      if (score > bestScore) {
        best = note;
        bestScore = score;
      }
    });
    if (!best) {
      return localReply('I could not find that in your notes. Try different words, or open ThotNOTE and add it.', 'note');
    }
    return {
      text: `From your note “${best.title}”:\n\n${best.body.slice(0, 1400)}`,
      intent: 'note',
      data: { engine: 'note', notes: [best.title] },
      websites: 0,
    };
  }

  /* -------------------------------------------------------------- math */

  function tryMath(text) {
    const cleaned = String(text || '')
      .replace(/^what(?:'s| is)\s+/i, '')
      .replace(/[=?]/g, '')
      .replace(/[×✕]/g, '*')
      .replace(/÷/g, '/')
      .replace(/\s+/g, ' ')
      .trim();
    if (!/^[\d\s+\-*/().%]+$/.test(cleaned) || !/\d/.test(cleaned)) return null;
    if (!/[+\-*/%]/.test(cleaned)) return null;
    try {
      const value = evalArithmetic(cleaned);
      const answer = Number.isInteger(value) ? String(value) : String(Number(value.toFixed(8)));
      return {
        text: `🧮 ${cleaned} = ${answer}`,
        intent: 'math',
        data: { engine: 'calculator' },
        websites: 0,
        flatCost: 0.5,
      };
    } catch {
      return null;
    }
  }

  function calculateView() {
    const input = els.calcInput.value.trim();
    if (!input) return;
    const cleaned = input.replace(/[✕×]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/,/g, '');
    if (!/^[\d\s+\-*/().%]+$/.test(cleaned) || !/\d/.test(cleaned)) {
      els.calcResult.className = 'calc-result error';
      els.calcResult.textContent = 'I can only do numbers with + - * / ( ).';
      return;
    }
    let value;
    try {
      value = evalArithmetic(cleaned);
    } catch {
      els.calcResult.className = 'calc-result error';
      els.calcResult.textContent = 'That sum does not work.';
      return;
    }
    const paid = charge(0.5);
    if (!paid.ok) {
      els.calcResult.className = 'calc-result error';
      els.calcResult.textContent = 'This model is out of credits. Switch models or spin the daily wheel.';
      return;
    }
    const answer = Number.isInteger(value) ? String(value) : String(Number(value.toFixed(8)));
    els.calcResult.className = 'calc-result';
    els.calcResult.innerHTML = `<span class="answer">${escapeHtml(answer)}</span>0.5 credits used · ${escapeHtml(activeModel().label)}`;
  }

  /* ------------------------------------------------------- web / sources */

  function localReply(text, intent = 'system') {
    return { text, intent, data: null, websites: 0, flatCost: 0 };
  }

  async function getJson(url, timeoutMs = 10000) {
    const response = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }

  async function fetchWiki(domain, query, { limit = 2, full = false } = {}) {
    const params = new URLSearchParams({
      action: 'query',
      generator: 'search',
      gsrsearch: query,
      gsrlimit: String(limit),
      prop: 'extracts|info',
      inprop: 'url',
      exlimit: 'max',
      explaintext: '1',
      redirects: '1',
      format: 'json',
      origin: '*',
    });
    if (!full) {
      params.set('exintro', '1');
      params.set('exsentences', '5');
    } else {
      params.set('exsentences', '12');
    }
    const data = await getJson(`https://${domain}/w/api.php?${params.toString()}`, 11000);
    const pages = Object.values((data.query && data.query.pages) || {});
    return pages
      .filter((page) => page && page.extract && page.extract.length > 60)
      .sort((a, b) => (a.index || 0) - (b.index || 0));
  }

  async function webAnswer(question, model) {
    const policy = window.ThotRatings.policyFor(state);
    const style = policy.replyStyle;
    const ordered = window.ThotRatings.preferSites(
      [{ domain: 'en.wikipedia.org' }, { domain: 'simple.wikipedia.org' }],
      policy,
    );

    const skipped = [];
    let websites = 0;
    let hadError = false;

    for (const source of ordered) {
      const domain = source.domain;
      if (!window.ThotRatings.shouldUseSite(policy, domain)) {
        skipped.push(domain);
        continue;
      }
      websites += 1;
      phase(`Reading ${domain}…`);
      let pages = [];
      try {
        pages = await fetchWiki(domain, cleanQuery(question), {
          limit: policy.lowCredit ? 1 : model.depth > 1 ? 3 : 2,
          full: style === 'long',
        });
      } catch {
        hadError = true;
      }
      if (!pages.length) continue;

      const page = pages[0];
      const sentences = splitSentences(page.extract);
      const wanted = style === 'short' ? 1 : style === 'long' ? 10 : 4;
      const picked = sentences.slice(0, wanted);
      const text = `${page.title}\n${picked.join(' ')}`;

      const lines = [text, ''];
      if (style === 'long' && picked.length < 6) {
        for (const extra of pages.slice(1)) {
          for (const sentence of splitSentences(extra.extract)) {
            if (picked.length >= 10) break;
            if (!picked.includes(sentence)) {
              picked.push(sentence);
              lines[0] = `${page.title}\n${picked.join(' ')}`;
            }
          }
          if (picked.length >= 10) break;
        }
      }
      if (model.verified) {
        lines.push(`✅ Checked ${pages.length} page${pages.length === 1 ? '' : 's'} on ${domain}.`);
      }
      lines.push(`🌐 Source: ${domain} — ${page.title}`);
      if (domain === 'simple.wikipedia.org' && skipped.includes('en.wikipedia.org')) {
        lines.push('↪️ You rated en.wikipedia.org lower, so I looked at simple.wikipedia.org instead.');
      }
      if (window.ThotRatings.isFavourite(policy, domain)) {
        lines.push(`✅ I clarified this with ${domain}, the website you trust most.`);
      }

      return {
        text: lines.join('\n'),
        intent: 'web',
        data: {
          engine: 'wikipedia',
          site: {
            domain,
            url: page.fullurl || page.canonicalurl || `https://${domain}/wiki/${encodeURIComponent(page.title)}`,
            title: page.title,
          },
          pages: pages.map((item) => ({ title: item.title, url: item.fullurl || '' })),
        },
        websites,
      };
    }

    if (skipped.length) {
      return {
        text:
          `I skipped ${skipped.join(' and ')} because you rated ${skipped.length === 1 ? 'it' : 'them'} low.\n\n` +
          'Rate a website 4 or 5 stars under an old answer if you want me to use it again, or ask me for the weather, a definition or a joke.',
        intent: 'web',
        data: null,
        websites,
      };
    }

    return {
      text: hadError
        ? 'I could not reach a website right now. Check your internet connection and try again.'
        : 'I could not find a good page for that. Try different words, or ask me for the weather, a word definition, a joke, or a picture.',
      intent: 'web',
      data: null,
      websites,
    };
  }

  /* -------------------------------------------------------------- weather */

  function parseWeather(text) {
    const match = /(?:what(?:'s| is) the\s+)?weather(?:\s+(?:in|for)\s+([\s\S]+))?/i.exec(String(text || ''));
    if (!match) return null;
    return (match[1] || '').replace(/[?.!]+$/g, '').trim();
  }

  async function geocodeCity(city) {
    const data = await getJson(
      `https://photon.komoot.io/api/?q=${encodeURIComponent(city)}&limit=1&lang=en`,
      11000,
    );
    const feature = data && Array.isArray(data.features) ? data.features[0] : null;
    const coordinates = feature && feature.geometry && feature.geometry.coordinates;
    if (!Array.isArray(coordinates) || coordinates.length < 2) return null;
    const [longitude, latitude] = coordinates.map(Number);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
    const properties = feature.properties || {};
    return {
      latitude,
      longitude,
      name: properties.name || city,
      country: properties.country || '',
    };
  }

  async function weatherAnswer(city, model) {
    const policy = window.ThotRatings.policyFor(state);
    if (!window.ThotRatings.shouldUseSite(policy, 'open-meteo.com')) {
      return {
        text: 'You rated open-meteo.com low, so I am not using it right now. Rate it higher under an old weather answer and I will try again.',
        intent: 'weather',
        data: null,
        websites: 0,
      };
    }
    if (!city) {
      return localReply('Tell me a city, for example "Weather in Lagos".', 'weather');
    }

    phase('Finding the city…');
    let found = null;
    try {
      found = await geocodeCity(city);
    } catch {
      return {
        text: 'I could not reach the city lookup right now. Check your internet connection and try again.',
        intent: 'weather',
        data: null,
        websites: 0,
      };
    }
    if (!found) {
      return {
        text: `I could not find "${city}". Try a nearby city or the country name.`,
        intent: 'weather',
        data: null,
        websites: 0,
      };
    }

    phase('Reading open-meteo.com…');
    let forecast = null;
    try {
      forecast = await getJson(
        `https://api.open-meteo.com/v1/forecast?latitude=${found.latitude}&longitude=${found.longitude}` +
          '&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m' +
          '&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max' +
          '&timezone=auto&forecast_days=3',
        11000,
      );
    } catch {
      return {
        text: 'I found the city, but the weather service did not answer. Try again in a moment.',
        intent: 'weather',
        data: null,
        websites: 0,
      };
    }
    const current = forecast.current || {};
    const daily = forecast.daily || {};
    const code = Number(current.weather_code);
    const condition = WEATHER[code] || 'Unknown sky';
    const placeName = [found.name, found.country].filter(Boolean).join(', ');
    const round = (value) => (Number.isFinite(Number(value)) ? Math.round(Number(value)) : '—');

    const lines = [
      `Weather in ${placeName}:`,
      `🌡️ ${round(current.temperature_2m)}°C now — feels like ${round(current.apparent_temperature)}°C`,
      `💧 Humidity ${round(current.relative_humidity_2m)}% · wind ${round(current.wind_speed_10m)} km/h`,
      `${current.is_day === 1 ? '☀️' : '🌙'} ${condition}`,
    ];

    const days = Array.isArray(daily.time) ? daily.time : [];
    if (days.length) {
      const three = days.slice(0, 3).map((day, index) => {
        const max = round(daily.temperature_2m_max[index]);
        const min = round(daily.temperature_2m_min[index]);
        const rain = Math.round(Number(daily.precipitation_probability_max[index]) || 0);
        const label = index === 0 ? 'Today' : new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' });
        return `${label} ${max}° / ${min}° · rain ${rain}%`;
      });
      lines.push(`📅 ${three.join(' · ')}`);
    }
    lines.push('');
    lines.push('🌐 Source: open-meteo.com · location from photon.komoot.io (OpenStreetMap)');

    return {
      text: lines.join('\n'),
      intent: 'weather',
      data: {
        engine: 'open-meteo',
        site: { domain: 'open-meteo.com', url: 'https://open-meteo.com/', title: `Weather in ${placeName}` },
      },
      websites: 1,
    };
  }

  /* ----------------------------------------------------------- dictionary */

  function parseDefinition(text) {
    const value = String(text || '').trim();
    const patterns = [
      /^define\s+([\s\S]+)$/i,
      /^meaning of\s+([\s\S]+)$/i,
      /^what does\s+([\s\S]+?)\s+mean\??$/i,
      /^what is the meaning of\s+([\s\S]+)$/i,
    ];
    for (const pattern of patterns) {
      const match = pattern.exec(value);
      if (match) return match[1].replace(/^["']|["']$/g, '').trim();
    }
    return null;
  }

  async function fetchDefinition(word) {
    const data = await getJson(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`, 11000);
    if (!Array.isArray(data) || !data.length) return null;
    return data[0];
  }

  function definitionText(entry, word) {
    const lines = [`${entry.word || word}`];
    let count = 0;
    for (const meaning of (entry.meanings || []).slice(0, 3)) {
      const definition = (meaning.definitions || [])[0];
      if (!definition) continue;
      count += 1;
      lines.push('');
      lines.push(`${count}. (${meaning.partOfSpeech || 'word'}) ${definition.definition}`);
      if (definition.example) lines.push(`   Example: ${definition.example}`);
      const synonyms = (meaning.synonyms || []).slice(0, 5);
      if (synonyms.length) lines.push(`   Synonyms: ${synonyms.join(', ')}`);
    }
    if (!count) return null;
    lines.push('');
    lines.push(`🌐 Source: dictionaryapi.dev — ${entry.word || word}`);
    return lines.join('\n');
  }

  async function dictionaryAnswer(word, model) {
    const policy = window.ThotRatings.policyFor(state);
    if (!window.ThotRatings.shouldUseSite(policy, 'dictionaryapi.dev')) {
      return {
        text: 'You rated dictionaryapi.dev low, so I am not using it right now. Rate it higher under an old definition and I will try again.',
        intent: 'define',
        data: null,
        websites: 0,
      };
    }
    phase('Reading dictionaryapi.dev…');
    let entry = null;
    try {
      entry = await fetchDefinition(word);
    } catch {
      return {
        text: 'I could not reach the dictionary right now. Check your internet connection and try again.',
        intent: 'define',
        data: null,
        websites: 0,
      };
    }
    const text = entry ? definitionText(entry, word) : '';
    if (!text) {
      return {
        text: `I could not find "${word}" in the dictionary. Check the spelling and try again.`,
        intent: 'define',
        data: null,
        websites: 0,
      };
    }
    return {
      text,
      intent: 'define',
      data: {
        engine: 'dictionary',
        site: { domain: 'dictionaryapi.dev', url: 'https://api.dictionaryapi.dev/', title: word },
      },
      websites: 1,
      flatCost: 50,
    };
  }

  async function lookupDictionaryView() {
    const word = els.dictionaryInput.value.trim();
    if (!word) return;
    if (!canAfford(50)) {
      els.dictionaryResult.className = 'dictionary-result error';
      els.dictionaryResult.textContent = 'This model is out of credits. Switch models or spin the daily wheel.';
      return;
    }
    const paid = charge(50);
    if (!paid.ok) return;
    els.dictionaryResult.className = 'dictionary-result';
    els.dictionaryResult.textContent = 'Looking up…';
    try {
      const entry = await fetchDefinition(word);
      const text = entry ? definitionText(entry, word) : '';
      if (!text) {
        els.dictionaryResult.className = 'dictionary-result error';
        els.dictionaryResult.textContent = `I could not find "${word}". Check the spelling and try again.`;
        return;
      }
      const meanings = (entry.meanings || []).slice(0, 3).map((meaning) => {
        const definition = (meaning.definitions || [])[0];
        if (!definition) return '';
        const synonyms = (meaning.synonyms || []).slice(0, 6);
        return `<h3>${escapeHtml(entry.word || word)}<span class="pos">${escapeHtml(meaning.partOfSpeech || '')}</span></h3>
          <p>${escapeHtml(definition.definition)}</p>
          ${definition.example ? `<p class="example">“${escapeHtml(definition.example)}”</p>` : ''}
          ${synonyms.length ? `<p class="synonyms">Synonyms: ${escapeHtml(synonyms.join(', '))}</p>` : ''}`;
      }).join('');
      els.dictionaryResult.innerHTML = `${meanings}
        <p class="synonyms">50 credits used · 🌐 Source: dictionaryapi.dev</p>`;
    } catch {
      els.dictionaryResult.className = 'dictionary-result error';
      els.dictionaryResult.textContent = 'I could not reach the dictionary. Check your internet connection and try again.';
    }
  }

  /* ----------------------------------------------------------- image maker */

  function imageAnswer(prompt, model) {
    const lower = String(prompt || '').toLowerCase();
    const colorName = Object.keys(COLORS).find((name) => new RegExp(`\\b${name}\\b`).test(lower));
    const shape =
      (/\b(circle|round)\b/.test(lower) && 'circle') ||
      (/\b(square|box)\b/.test(lower) && 'square') ||
      (/\b(rectangle|rect)\b/.test(lower) && 'rectangle') ||
      (/\b(triangle|pyramid)\b/.test(lower) && 'triangle') ||
      (/\b(star)\b/.test(lower) && 'star') ||
      (/\b(heart|love)\b/.test(lower) && 'heart') ||
      (/\b(diamond|rhombus)\b/.test(lower) && 'diamond') ||
      (/\b(oval|ellipse)\b/.test(lower) && 'oval');

    if (!shape || !colorName) {
      return localReply(
        'Tell me a colour and a shape, for example "create a blue circle" or "create a yellow star in a black background".',
        'image',
      );
    }

    const fill = COLORS[colorName];
    const backgroundMatch = /\bin (?:a |the )?([a-z]+) background\b/.exec(lower);
    const background = backgroundMatch && COLORS[backgroundMatch[1]] ? COLORS[backgroundMatch[1]] : '#071a33';
    const textMatch = /\bwith\s+(.+?)\s+inside\b/i.exec(prompt) || /\bthat says\s+(.+)$/i.exec(prompt);
    const label = textMatch ? textMatch[1].replace(/["']/g, '').trim().slice(0, 24) : '';

    let shapeSvg = '';
    if (shape === 'circle') shapeSvg = `<circle cx="160" cy="160" r="98" fill="${fill}"/>`;
    if (shape === 'square') shapeSvg = `<rect x="68" y="68" width="184" height="184" rx="14" fill="${fill}"/>`;
    if (shape === 'rectangle') shapeSvg = `<rect x="42" y="92" width="236" height="136" rx="14" fill="${fill}"/>`;
    if (shape === 'triangle') shapeSvg = `<polygon points="160,52 266,262 54,262" fill="${fill}"/>`;
    if (shape === 'diamond') shapeSvg = `<polygon points="160,46 274,160 160,274 46,160" fill="${fill}"/>`;
    if (shape === 'oval') shapeSvg = `<ellipse cx="160" cy="160" rx="118" ry="76" fill="${fill}"/>`;
    if (shape === 'star') shapeSvg = `<path d="M160 44 L191 124 L276 129 L210 183 L231 266 L160 218 L89 266 L110 183 L44 129 L129 124 Z" fill="${fill}"/>`;
    if (shape === 'heart') shapeSvg = `<path d="M160 262 C58 192 54 104 116 84 C143 75 160 102 160 120 C160 102 177 75 204 84 C266 104 262 192 160 262 Z" fill="${fill}"/>`;

    const textColor = ['white', 'yellow', 'lime', 'silver', 'cyan'].includes(colorName) ? '#08213d' : '#ffffff';
    const labelSvg = label
      ? `<text x="160" y="168" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="26" font-weight="700" fill="${textColor}">${escapeHtml(label)}</text>`
      : '';

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320" width="320" height="320">
      <rect width="320" height="320" rx="24" fill="${background}"/>
      ${shapeSvg}
      ${labelSvg}
    </svg>`;
    const dataUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    const name = `Thot ${colorName} ${shape}.svg`;

    return {
      text: `Here is a ${colorName} ${shape}:${label ? `\nIt says “${label}”.` : ''}\n\n🎨 Drawn by Thot AI (Image creator) in your browser.\n💾 Press Download under the picture to save it — free on the web.`,
      intent: 'image',
      data: {
        engine: 'image',
        images: [{ id: uid(), name, dataUri }],
      },
      websites: 0,
      flatCost: 10,
    };
  }

  /* ---------------------------------------------------------------- Groq */

  async function groqAnswer(text, model) {
    const key = String(state.groqKey || '').trim();
    if (!key) {
      return {
        text: 'Thot AI (AI connected) asks a real AI. Add your own Groq API key in Settings first, then send the message again.',
        intent: 'groq',
        data: { engine: 'groq', error: 'no-key' },
        websites: 0,
      };
    }

    const profile = state.profile || {};
    const style = state.replyStyle;
    const styleLine =
      style === 'short'
        ? 'Keep the answer to two short, clear lines. The user asked for shorter answers.'
        : style === 'long'
          ? 'Give a detailed answer of about ten lines, with context and examples.'
          : 'Give a helpful, detailed answer.';
    const memory = state.memory.slice(-8).join('; ');
    const system = [
      'You are Thot, a boy blue cat AI (he/him) living at ThotAT.tc, the web edition of Thot AI 2.3.',
      'Answer in English, as a plain message. Be warm, clear and accurate. Do not mention being a language model.',
      styleLine,
      profile.username ? `The user's username is ${profile.username}.` : '',
      profile.age ? `Their age is ${profile.age}.` : '',
      profile.color ? `Their favourite colour is ${profile.color}.` : '',
      profile.food ? `Their favourite food is ${profile.food}.` : '',
      memory ? `Things they told you to remember: ${memory}` : '',
    ].filter(Boolean).join('\n');

    const chat = activeChat();
    const history = (chat ? chat.messages : [])
      .slice(-7)
      .filter((message) => (message.role === 'user' || message.role === 'thot') && message.text)
      .map((message) => ({
        role: message.role === 'user' ? 'user' : 'assistant',
        content: message.text.slice(0, 1200),
      }));

    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [{ role: 'system', content: system }, ...history],
          temperature: 0.6,
          max_tokens: 700,
        }),
        signal: AbortSignal.timeout(30000),
      });

      if (!response.ok) {
        let detail = '';
        try {
          const error = await response.json();
          detail = error && error.error && error.error.message ? error.error.message : '';
        } catch {
          detail = '';
        }
        return {
          text: `The Groq AI did not answer${response.status ? ` (HTTP ${response.status})` : ''}.${detail ? ` ${detail}` : ''}\n\nCheck the key in Settings, or switch the brain back to Thot Web.`,
          intent: 'groq',
          data: { engine: 'groq', error: 'http' },
          websites: 0,
        };
      }

      const data = await response.json();
      const answer = data && data.choices && data.choices[0] && data.choices[0].message
        ? String(data.choices[0].message.content || '').trim()
        : '';
      if (!answer) {
        return {
          text: 'The Groq AI sent an empty answer. Try again, or switch the brain back to Thot Web.',
          intent: 'groq',
          data: { engine: 'groq', error: 'empty' },
          websites: 0,
        };
      }

      const lines = state.replyStyle === 'short'
        ? answer.split('\n').filter(Boolean).slice(0, 2)
        : answer.split('\n');
      return {
        text: lines.join('\n'),
        intent: 'groq',
        data: { engine: 'groq', model: model.label },
        websites: 0,
      };
    } catch {
      return {
        text: 'I could not reach the Groq AI. Check your internet connection and the key in Settings, or switch the brain back to Thot Web.',
        intent: 'groq',
        data: { engine: 'groq', error: 'network' },
        websites: 0,
      };
    }
  }

  /* --------------------------------------------------------------- think */

  function greetingReply() {
    const name = (state.profile.username || '').trim();
    return localReply(
      `${name ? `Hi ${name}! ` : 'Mew! '}I'm Thot, a boy blue cat living at ThotAT.tc. 🐾\n\n` +
        'I read live websites and always show where an answer came from. Ask me a question, try the weather, a word definition, a joke or a picture.\n\n' +
        '⭐ Press "Rate this answer" under a reply and I learn which websites to trust.',
      'greeting',
    );
  }

  function helpReply() {
    return localReply(HELP_TEXT, 'help');
  }

  function jokeReply() {
    const index = Math.floor(Math.random() * JOKES.length);
    return localReply(JOKES[index], 'joke');
  }

  function memoryReply(text) {
    const value = text.replace(/^\/memory\s*/i, '').trim();
    if (!value) {
      if (!state.memory.length) {
        return localReply('🧠 My memory is empty. Type /memory and something to remember, for example: /memory I am learning to play the guitar.', 'system');
      }
      return localReply(
        `🧠 I remember ${state.memory.length} thing${state.memory.length === 1 ? '' : 's'}:\n` +
          state.memory.map((entry, index) => `${index + 1}. ${entry}`).join('\n') +
          '\n\nType /memory clear to forget everything.',
        'system',
      );
    }
    if (/^(clear|forget|forget everything|delete all)$/i.test(value)) {
      state.memory = [];
      save();
      fillSettings();
      return localReply('🧹 My memory is empty again.', 'system');
    }
    state.memory = [...state.memory, value.slice(0, 300)].slice(-20);
    save();
    fillSettings();
    return localReply(`🧠 Saved to my memory: “${value.slice(0, 300)}”`, 'system');
  }

  function modelReply() {
    const active = activeModel();
    return localReply(
      'Thot AI models:\n' +
        MODELS.map((model) => `${model.id === active.id ? '•' : ' '} ${model.label} — ${creditText(model)} · 💎 ${model.gems} gems`).join('\n') +
        '\n\nPick one in the sidebar. Gems refill to 10 once a day.',
      'system',
    );
  }

  async function think(text, model) {
    const lower = text.toLowerCase().trim();

    if (/^\/help\b/.test(lower)) return helpReply();
    if (/^\/model\b/.test(lower)) return modelReply();
    if (/^\/memory\b/.test(lower)) return memoryReply(text);
    if (/^\/deepsearch\b/.test(lower)) {
      const query = text.replace(/^\/deepsearch\s*/i, '').trim();
      if (!query) {
        return localReply('Use it like this: /deepsearch how do I say sorry to a friend. It costs 50 credits and reads more pages.', 'system');
      }
      const deepModel = { ...model, depth: Math.max(3, model.depth || 1), verified: true };
      const answer = await webAnswer(query, deepModel);
      return {
        ...answer,
        text: `🔎 Deep search — I looked harder.\n\n${answer.text}`,
        intent: 'deepsearch',
        flatCost: 50,
      };
    }

    if (/^(hi|hello|hey|yo|hiya|good morning|good afternoon|good evening)\b/.test(lower)) return greetingReply();
    if (/how are you|how's it going|how are things/.test(lower)) {
      return localReply('I am blue, fluffy and fully charged, thank you for asking! 🐾 I have been sitting here waiting to look something up for you. What is on your mind?', 'greeting');
    }
    if (/who are you|what are you|tell me about yourself|about you/.test(lower)) {
      return localReply(
        "I'm Thot, a boy blue cat AI (he/him) and the web edition of Thot AI 2.3 at ThotAT.tc. 🐾\n\nI read live websites, show my sources, and learn from your star ratings. Everything I save stays in this browser.",
        'greeting',
      );
    }
    if (/^(thanks|thank you|thx)\b/.test(lower)) {
      return localReply('Anytime! That is exactly what I am here for. 🐾 Ask me anything else whenever you like.', 'greeting');
    }
    if (/^(bye|goodbye|see you|later)\b/.test(lower)) {
      return localReply('See you soon! I will be right here at ThotAT.tc whenever you need me. 🐾', 'greeting');
    }
    if (/joke|make me laugh|something funny/.test(lower)) return jokeReply();

    const math = tryMath(text);
    if (math) return math;

    const weatherCity = parseWeather(text);
    if (weatherCity !== null) return weatherAnswer(weatherCity, model);

    const word = parseDefinition(text);
    if (word) return dictionaryAnswer(word, model);

    if (model.image || /^create\s+/i.test(text)) return imageAnswer(text, model);
    if (model.note) return noteAnswer(text);

    if (model.ai || state.brain === 'groq') {
      if (!state.groqKey.trim()) {
        if (model.ai) {
          return localReply(
            'Thot AI (AI connected) asks a real AI. Add your own Groq API key in Settings first, or switch to another model in the sidebar.',
            'system',
          );
        }
        return webAnswer(text, model);
      }
      const answer = await groqAnswer(text, model);
      if (answer) return answer;
    }

    return webAnswer(text, model);
  }

  /* ---------------------------------------------------------------- send */

  async function send(raw) {
    const text = String(raw || '').trim();
    if (!text || busy) return;

    if (/^\/new$/i.test(text)) {
      newChat();
      return;
    }

    const model = activeModel();
    const userCost = model.free ? 0 : 2;
    if (!model.free && !canAfford(userCost)) {
      pushMessage({ role: 'user', text });
      pushMessage({
        role: 'thot',
        text: `You are out of credits on ${model.label}. Switch to a free model (Opera, ThotPLUS or DeepThotFAST) or spin the daily wheel. Credits also refill every day.`,
        intent: 'system',
      });
      return;
    }
    if (userCost) charge(userCost);
    pushMessage({ role: 'user', text, cost: userCost });

    els.input.value = '';
    busy = true;
    els.sendBtn.disabled = true;
    setTyping(true, 'Thot is thinking…');

    const started = Date.now();
    try {
      const reply = await think(text, model);
      const seconds = Math.max(0, (Date.now() - started) / 1000);
      const lineCount = Math.max(1, String(reply.text || '').split('\n').filter((line) => line.trim()).length);
      let replyCost = 0;
      if (!model.free) {
        replyCost = reply.flatCost != null
          ? reply.flatCost
          : Math.round((lineCount * 2 + (Number(reply.websites) || 0) * 10 + Math.min(seconds, 8) * 0.5) * 10) / 10;
        charge(replyCost);
      }
      const message = pushMessage({
        role: 'thot',
        text: reply.text,
        intent: reply.intent,
        data: reply.data,
        cost: replyCost,
      });
      if (state.autoRead && message.intent !== 'system') {
        setTimeout(() => speakMessage(message), 250);
      }
    } catch (error) {
      console.error('Thot web answer failed', error);
      pushMessage({
        role: 'thot',
        text: `Something went wrong on my side: ${error.message || 'unknown error'}. Try again, or ask a different question.`,
        intent: 'system',
      });
    } finally {
      busy = false;
      els.sendBtn.disabled = false;
      setTyping(false);
    }
  }

  /* --------------------------------------------------------------- speech */

  function markReadButton(id, reading) {
    document.querySelectorAll('[data-read]').forEach((button) => {
      if (button.dataset.read !== String(id)) return;
      button.classList.toggle('reading', reading);
      button.textContent = reading ? '⏹ Stop' : '🔊 Read aloud';
    });
  }

  function stopSpeaking() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (speaking && speaking.id) markReadButton(speaking.id, false);
    speaking = null;
  }

  function speakMessage(message) {
    if (!('speechSynthesis' in window) || !message || !message.text) return;
    if (speaking && speaking.id === message.id) {
      stopSpeaking();
      return;
    }
    stopSpeaking();

    const plain = message.text
      .replace(/https?:\/\/\S+/gi, ' ')
      .replace(/[*_`#>~|]/g, ' ')
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!plain) return;

    const utterance = new SpeechSynthesisUtterance(plain.slice(0, 3000));
    utterance.lang = 'en-US';
    const voices = window.speechSynthesis.getVoices().filter((voice) => /^en/i.test(voice.lang));
    if (state.voiceVariation && voices.length) {
      utterance.voice = voices[Math.floor(Math.random() * voices.length)];
      utterance.pitch = 0.5 + Math.random() * 1.1;
      utterance.rate = 0.8 + Math.random() * 0.45;
    } else {
      const preferred = voices.find((voice) => /aria|guy|zira|hazel|david|mark|google us english/i.test(voice.name)) || voices[0];
      if (preferred) utterance.voice = preferred;
      utterance.pitch = 0.95;
      utterance.rate = 1;
    }

    const finish = () => {
      if (speaking && speaking.utterance === utterance) {
        markReadButton(message.id, false);
        speaking = null;
      }
    };
    utterance.onend = finish;
    utterance.onerror = finish;

    speaking = { id: message.id, utterance };
    markReadButton(message.id, true);
    window.speechSynthesis.speak(utterance);
  }

  /* --------------------------------------------------------------- wheel */

  function spinWheel() {
    const today = todayKey();
    if (state.lastSpinDay === today) {
      toast('The wheel spins once a day. Come back tomorrow.');
      return;
    }
    const prizes = [25, 50, 75, 100, 150, 250, 500];
    const prize = prizes[Math.floor(Math.random() * prizes.length)];
    const model = activeModel();
    if (model.free) {
      state.gems += 1;
      toast(`🎉 The wheel gave you +1 gem. You now have ${state.gems}.`);
    } else {
      state.credits[model.id] = Math.round(((Number(state.credits[model.id]) || 0) + prize) * 10) / 10;
      toast(`🎉 The wheel gave ${model.label} +${prize} credits.`);
    }
    state.lastSpinDay = today;
    state.lastSpinPrize = `${prize} credits`;
    save();
    renderModels();
    renderSidebar();
    els.spinBtn.classList.add('spinning');
    setTimeout(() => els.spinBtn.classList.remove('spinning'), 1000);
  }

  /* ------------------------------------------------------------ settings */

  function fillSettings() {
    const profile = state.profile || {};
    els.pUsername.value = profile.username || '';
    els.pAge.value = profile.age || '';
    els.pColor.value = profile.color || '';
    els.pFood.value = profile.food || '';
    els.setBrain.value = state.brain === 'groq' ? 'groq' : 'web';
    els.setGroqKey.value = state.groqKey || '';
    els.setAutoRead.checked = Boolean(state.autoRead);
    els.memoryCount.textContent = `${state.memory.length} saved`;
    renderThemeGrid();
  }

  function saveSettings(event) {
    event.preventDefault();
    state.profile = {
      username: els.pUsername.value.trim().slice(0, 40),
      age: els.pAge.value.trim().slice(0, 12),
      color: els.pColor.value.trim().slice(0, 30),
      food: els.pFood.value.trim().slice(0, 30),
    };
    state.brain = els.setBrain.value === 'groq' ? 'groq' : 'web';
    state.groqKey = els.setGroqKey.value.trim();
    state.autoRead = els.setAutoRead.checked;
    save();
    renderSidebar();
    fillSettings();
    toast('Settings saved. 🐾');
  }

  function chooseTheme(id) {
    const theme = THEMES.find((item) => item.id === id);
    if (!theme) return;
    state.theme = theme.id;
    save();
    applyTheme();
    renderThemeGrid();
    toast(`Colour changed to ${theme.label}.`);
  }

  function resetAllData() {
    if (!window.confirm('Reset all ThotAT.tc data in this browser? Chats, ratings, credits and settings will be deleted.')) return;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    window.location.reload();
  }

  /* --------------------------------------------------------------- clock */

  function refreshClock() {
    let changed = false;
    const today = todayKey();
    if (state.creditDay !== today) {
      state.credits = startingCredits();
      state.creditDay = today;
      changed = true;
    }
    if (!Number(state.gemResetAt) || Date.now() >= Number(state.gemResetAt)) {
      state.gems = 10;
      state.gemResetAt = Date.now() + DAY_MS;
      changed = true;
    }
    if (changed) {
      save();
      renderModels();
      renderSidebar();
    } else {
      renderSidebar();
    }
  }

  /* --------------------------------------------------------------- wiring */

  function wireEvents() {
    els.composer.addEventListener('submit', (event) => {
      event.preventDefault();
      send(els.input.value);
    });

    els.chips.addEventListener('click', (event) => {
      const chip = event.target.closest('[data-send]');
      if (chip) send(chip.dataset.send);
    });

    els.newChat.addEventListener('click', newChat);

    els.menuBtn.addEventListener('click', openDrawer);
    els.sideClose.addEventListener('click', closeDrawer);
    els.drawerBackdrop.addEventListener('click', closeDrawer);

    document.querySelectorAll('[data-view]').forEach((item) => {
      item.addEventListener('click', () => showView(item.dataset.view));
    });

    els.modelList.addEventListener('click', (event) => {
      const button = event.target.closest('[data-model]');
      if (button) selectModel(button.dataset.model);
    });

    els.spinBtn.addEventListener('click', spinWheel);

    els.messages.addEventListener('click', (event) => {
      const button = event.target.closest('[data-read]');
      if (!button) return;
      const message = findMessage(button.dataset.read);
      if (message) {
        if (speaking && speaking.id === message.id) stopSpeaking();
        else speakMessage(message);
      }
    });

    els.chatList.addEventListener('click', (event) => {
      const button = event.target.closest('[data-chat-open]');
      if (!button) return;
      currentChatId = button.dataset.chatOpen;
      renderChatList();
      renderChatDetail();
    });

    els.chatDetail.addEventListener('click', (event) => {
      const open = event.target.closest('[data-chat-read]');
      if (open) {
        openChatInChatView(open.dataset.chatRead);
        return;
      }
      const remove = event.target.closest('[data-chat-delete]');
      if (remove) deleteChat(remove.dataset.chatDelete);
    });

    els.calcGo.addEventListener('click', calculateView);
    els.calcInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        calculateView();
      }
    });

    els.dictionaryGo.addEventListener('click', lookupDictionaryView);
    els.dictionaryInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        lookupDictionaryView();
      }
    });

    els.noteList.addEventListener('click', (event) => {
      const button = event.target.closest('[data-note-open]');
      if (!button) return;
      const note = state.notes.find((item) => item.id === button.dataset.noteOpen);
      if (note) openNote(note);
    });
    els.newNote.addEventListener('click', startNewNote);
    els.saveNote.addEventListener('click', saveNote);
    els.deleteNote.addEventListener('click', deleteNote);

    els.settingsForm.addEventListener('submit', saveSettings);

    els.themeGrid.addEventListener('click', (event) => {
      const button = event.target.closest('[data-theme]');
      if (button) chooseTheme(button.dataset.theme);
    });

    els.clearMemory.addEventListener('click', () => {
      state.memory = [];
      save();
      fillSettings();
      toast('Memory cleared.');
    });

    els.resetData.addEventListener('click', resetAllData);

    els.welcomeClose.addEventListener('click', () => {
      state.welcomeSeen = true;
      save();
      els.welcome.classList.add('hidden');
      els.input.focus();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeDrawer();
        if (!els.welcome.classList.contains('hidden')) {
          state.welcomeSeen = true;
          save();
          els.welcome.classList.add('hidden');
        }
        stopSpeaking();
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) refreshClock();
    });
  }

  /* ---------------------------------------------------------------- init */

  function initRating() {
    if (!window.ThotRating || !window.ThotRatings) return;
    window.ThotRating.init({
      rated: window.ThotRatings.ratedMessageIds(state),
      submit: (payload) => {
        const result = window.ThotRatings.applyRating(state, payload);
        if (!result.ok) return result;
        save();
        if (result.support) {
          pushMessage({ role: 'thot', text: result.supportMessage, intent: 'support' });
        }
        renderSidebar();
        return result;
      },
      toast,
    });
  }

  function boot() {
    applyTheme();
    renderThemeGrid();
    renderModels();
    renderSidebar();
    renderMessages();
    renderChatList();
    renderChatDetail();
    renderNotes();
    fillSettings();
    initRating();
    wireEvents();

    if (!state.welcomeSeen) {
      setTimeout(() => els.welcome.classList.remove('hidden'), 320);
    }

    setInterval(refreshClock, 60000);

    // A tiny read-only surface used by the build smoke test and curious visitors.
    window.__thotWeb = {
      version: '2.3',
      model: () => activeModel().id,
      messages: () => (activeChat() ? activeChat().messages.length : 0),
      ask: (text) => send(text),
      state: () => state,
    };
  }

  boot();
})();
