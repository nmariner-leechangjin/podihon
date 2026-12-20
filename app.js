/* ============================================================
   포디의 영어 퀘스트 · app.js
   데이터: weeks/week1.js (window.PODI_WEEKS['week1'])
   저장: localStorage  (주차별로 따로 저장 → 2주차를 추가해도 1주차 기록 유지)
   ============================================================ */
(function () {
  'use strict';

  /* ---------------------------------------------------------- 상수 · 데이터 */
  var STORE_KEY = 'podi-quest-state-v1';
  var WEEK_INDEX = (Array.isArray(window.PODI_WEEK_INDEX) && window.PODI_WEEK_INDEX.length)
    ? window.PODI_WEEK_INDEX
    : [{ id: 'week1', label: '1주차' }];
  var WEEKS = window.PODI_WEEKS || {};
  var activeWeekId = WEEK_INDEX[0].id;
  var WEEK = WEEKS[activeWeekId];

  var $ = function (sel) { return document.querySelector(sel); };
  var el = function (tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined && html !== null) n.innerHTML = html;
    return n;
  };
  var esc = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  };

  /* ---------------------------------------------------------- 말하기 속도 3단계
     느리게 → 보통 → 빠르게 (누를 때마다 한 단계씩) */
  var SPEEDS = [
    { id: 'slow', rate: 0.68, label: '느리게', icon: '🐢', toast: '천천히 또박또박 읽어 줄게요 🐢' },
    { id: 'normal', rate: 0.9, label: '보통', icon: '🙂', toast: '보통 속도로 읽어요 🙂' },
    { id: 'fast', rate: 1.12, label: '빠르게', icon: '⚡', toast: '원어민처럼 빠르게 읽어 줄게요 ⚡' }
  ];
  function speedIndex() {
    var id = state.settings.speed;
    for (var i = 0; i < SPEEDS.length; i++) if (SPEEDS[i].id === id) return i;
    return 1;
  }
  function speed() { return SPEEDS[speedIndex()]; }
  function nextSpeed() {
    var n = SPEEDS[(speedIndex() + 1) % SPEEDS.length];
    state.settings.speed = n.id;
    delete state.settings.slow; /* 예전 설정값은 지웁니다 */
    return n;
  }

  /* ---------------------------------------------------------- 저장소 */
  function defaultState() {
    return { v: 1, settings: { ko: true, speed: 'normal', auto: true, mic: true }, days: [], weeks: {}, today: null };
  }
  var state = loadState();

  function loadState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return defaultState();
      var s = JSON.parse(raw);
      if (!s || typeof s !== 'object') return defaultState();
      var d = defaultState();
      s.v = d.v;
      var rawSettings = (s.settings && typeof s.settings === 'object') ? s.settings : {};
      var hadSpeed = rawSettings.speed === 'slow' || rawSettings.speed === 'normal' || rawSettings.speed === 'fast';
      s.settings = Object.assign(d.settings, rawSettings);
      /* 예전 버전(천천히 ON/OFF) 저장값을 3단계로 옮깁니다 */
      if (!hadSpeed) s.settings.speed = rawSettings.slow ? 'slow' : 'normal';
      delete s.settings.slow;
      s.weeks = s.weeks || {};
      s.days = Array.isArray(s.days) ? s.days : [];
      return s;
    } catch (e) { return defaultState(); }
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* 사생활 보호 모드 등 */ }
  }
  function ws() {
    if (!state.weeks[activeWeekId]) {
      state.weeks[activeWeekId] = {
        stages: {}, match: { roundsDone: 0, done: false, lastAt: '' },
        quiz: { solved: {}, done: false, lastAt: '' }, badges: {}
      };
    }
    var w = state.weeks[activeWeekId];
    w.stages = w.stages || {}; w.badges = w.badges || {};
    w.match = w.match || { roundsDone: 0, done: false, lastAt: '' };
    w.quiz = w.quiz || { solved: {}, done: false, lastAt: '' };
    w.quiz.solved = w.quiz.solved || {};
    return w;
  }

  /* ---------------------------------------------------------- 날짜 · 연속일 */
  function todayStr() {
    var d = new Date();
    var m = ('0' + (d.getMonth() + 1)).slice(-2), dd = ('0' + d.getDate()).slice(-2);
    return d.getFullYear() + '-' + m + '-' + dd;
  }
  function prettyDate(s) {
    if (!s) return '';
    var p = s.split('-');
    return parseInt(p[1], 10) + '월 ' + parseInt(p[2], 10) + '일';
  }
  function touchDay() {
    var t = todayStr();
    if (state.days.indexOf(t) === -1) { state.days.push(t); }
    if (state.days.length > 400) state.days = state.days.slice(-400);
    save();
  }
  function streak() {
    var set = {}, i;
    for (i = 0; i < state.days.length; i++) set[state.days[i]] = true;
    var d = new Date(), n = 0, guard = 0;
    while (guard < 400) {
      var s = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
      if (set[s]) { n++; d.setDate(d.getDate() - 1); guard++; }
      else if (n === 0 && guard === 0) { d.setDate(d.getDate() - 1); guard++; } /* 오늘 아직 안 했으면 어제부터 */
      else break;
    }
    return n;
  }
  function bumpToday(key, n) {
    var t = todayStr();
    if (!state.today || state.today.date !== t) {
      state.today = { date: t, talk: 0, match: 0, quiz: 0 };
    }
    state.today[key] = (state.today[key] || 0) + (n || 1);
    state.days.indexOf(t) === -1 && state.days.push(t);
    save();
  }
  function todayCount(key) {
    if (!state.today || state.today.date !== todayStr()) return 0;
    return state.today[key] || 0;
  }

  /* ---------------------------------------------------------- 음성 (TTS) */
  var synth = window.speechSynthesis || null;
  var voices = [];           /* 영어 목소리 후보 (좋은 순) */
  var kidPool = [];          /* 아이들에게 쓸 목소리 */
  var adultPool = [];        /* 선생님·어른에게 쓸 목소리 */
  var bestVoice = null;
  var speakGen = 0;          /* 말이 겹칠 때 예전 말의 콜백이 따라오지 않게 */
  var speakFallback = null;

  function voiceScore(v) {
    var s = 0, n = (v.name || '').toLowerCase(), l = (v.lang || '').toLowerCase();
    if (l.indexOf('en') !== 0) return -100;
    if (l === 'en-us') s += 6; else if (l === 'en-gb') s += 5; else if (l === 'en-au') s += 4; else s += 2;
    if (/google/.test(n)) s += 4;
    if (/samantha|zira|aria|jenny|female|karen|moira|tessa|susan|fiona|sara/.test(n)) s += 3;
    if (/male|daniel|alex|fred|rishi|george|david|mark|guy/.test(n)) s += 1;
    if (v.localService) s += 2;
    return s;
  }
  function isMaleish(v) {
    return /male|daniel|alex|fred|rishi|george|david|mark|guy/.test((v.name || '').toLowerCase());
  }
  function refreshVoices() {
    if (!synth) { voices = []; kidPool = []; adultPool = []; bestVoice = null; return; }
    try { voices = (synth.getVoices() || []).filter(function (v) { return voiceScore(v) > 0; }); }
    catch (e) { voices = []; }
    voices.sort(function (a, b) { return voiceScore(b) - voiceScore(a); });
    bestVoice = voices[0] || null;
    /* 아이 목소리: 밝은 여성 목소리 우선 / 어른 목소리: 남성·차분한 목소리 우선 */
    kidPool = voices.filter(function (v) { return !isMaleish(v); });
    if (!kidPool.length) kidPool = voices.slice();
    adultPool = voices.filter(isMaleish).concat(voices.filter(function (v) { return !isMaleish(v); }));
  }
  if (synth) {
    refreshVoices();
    var onVoices = function () { refreshVoices(); };
    try { synth.addEventListener && synth.addEventListener('voiceschanged', onVoices); } catch (e) { /* 무시 */ }
    synth.onvoiceschanged = onVoices;
  }

  /* ---------- 말하는 사람별 목소리 ----------
     같은 기기 목소리라도 음높이(pitch)·속도(rate)·목소리 고르기를 달리해
     '아이 친구들'과 '선생님·어른'이 다르게 들리도록 합니다.
     (기기에 녹음된 성우 음성이 아니라 기기 목소리를 변형하는 것이라 한계가 있습니다) */
  var SPEAKERS = {
    podi:          { kind: 'kid',   pitch: 1.36, rate: 1.03 },  /* 포디: 밝고 또랑또랑 */
    mali:          { kind: 'kid',   pitch: 1.30, rate: 1.00 },  /* 말리 */
    dara:          { kind: 'kid',   pitch: 1.25, rate: 1.02 },  /* 다라 */
    nok:           { kind: 'kid',   pitch: 1.32, rate: 0.99 },  /* 녹 */
    theo:          { kind: 'kid',   pitch: 1.16, rate: 1.02 },  /* 테오(남자아이) */
    leo:           { kind: 'kid',   pitch: 1.20, rate: 1.01 },
    'ms. anna':    { kind: 'adult', pitch: 0.98, rate: 0.92 },  /* 선생님: 차분하고 또박또박 */
    teacher:       { kind: 'adult', pitch: 0.98, rate: 0.92 },
    nurse:         { kind: 'adult', pitch: 1.03, rate: 0.95 },  /* 보건 선생님 */
    'bus auntie':  { kind: 'adult', pitch: 1.00, rate: 0.96 },  /* 버스 안내 어른 */
    driver:        { kind: 'adult', pitch: 0.96, rate: 0.96 }
  };
  var ADULT_RE = /teacher|nurse|auntie|driver|mom|dad|adult|anna|mr|mrs|ms\b/;

  function speakerKey(who) {
    var k = String(who == null ? 'podi' : who).toLowerCase().replace(/\s+/g, ' ').trim();
    return k || 'podi';
  }
  /* who: 'podi' | 'Mali' | 'Dara' | 'Ms. Anna' | 'Nurse' … (비우면 포디) */
  function styleOf(who) {
    var key = speakerKey(who), s = SPEAKERS[key];
    if (s) return { name: key, kind: s.kind, pitch: s.pitch, rate: s.rate };
    var adult = ADULT_RE.test(key);
    return { name: key, kind: adult ? 'adult' : 'kid', pitch: adult ? 0.99 : 1.28, rate: adult ? 0.94 : 1 };
  }
  function voiceFor(style) {
    var pool = style.kind === 'adult' ? adultPool : kidPool;
    if (!pool || !pool.length) return bestVoice;
    if (pool.length === 1 || style.kind === 'adult') return pool[0];
    if (style.name === 'podi') return pool[0];
    /* 아이들끼리는 목소리가 여러 개면 서로 다른 목소리를 씁니다 (이름에서 정해 늘 같게) */
    var h = 0, s = style.name, i;
    for (i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973;
    return pool[1 + (h % (pool.length - 1))] || pool[0];
  }

  /* speak(text, onEnd, who) : 다 읽으면 onEnd를 부릅니다. who = 말하는 사람 */
  function speak(text, onEnd, who) {
    /* 포디가 말할 때는 마이크를 먼저 끕니다 (스피커 소리를 마이크가 듣지 않게) */
    if (voice.rec && (voice.listening || voice.want)) {
      voice.want = false;
      voice.done = true;
      try { voice.rec.abort(); } catch (e) { /* 무시 */ }
      voice.listening = false;
      voice.interim = '';
    }
    var gen = ++speakGen;
    var fired = false;
    var style = styleOf(who);
    if (speakFallback) { clearTimeout(speakFallback); speakFallback = null; }
    var finish = function () {
      if (fired || gen !== speakGen) return;
      fired = true;
      if (speakFallback) { clearTimeout(speakFallback); speakFallback = null; }
      pipRest();   /* 말이 끝나면 그림 위 작은 화면도 쉼 */
      if (typeof onEnd === 'function') { try { onEnd(); } catch (e) { /* 무시 */ } }
    };
    var wantCb = typeof onEnd === 'function';

    if (!synth) {
      toast('이 브라우저에서는 소리 읽기를 쓸 수 없어요');
      if (wantCb) speakFallback = setTimeout(finish, 900);
      return;
    }
    try {
      synth.cancel();
      var v = voiceFor(style);
      var u = new SpeechSynthesisUtterance(text);
      u.lang = v ? v.lang : 'en-US';
      if (v) u.voice = v;
      u.rate = Math.max(0.5, Math.min(1.8, speed().rate * style.rate));
      u.pitch = Math.max(0.5, Math.min(1.8, style.pitch));
      u.volume = 1;
      u.onend = finish;
      u.onerror = finish;
      if (wantCb) {
        var words = String(text).split(/\s+/).length;
        var est = Math.min(16000, (words * 560) / u.rate + 900);
        speakFallback = setTimeout(finish, est);
      }
      pipSpeak(style.name);   /* 말하는 사람을 그림 위 작은 화상창에 보여 줍니다 */
      synth.speak(u);
    } catch (e) {
      if (wantCb) speakFallback = setTimeout(finish, 1000);
    }
  }

  /* ============================================================
     말하는 사람 PiP (그림 오른쪽 위 작은 화상창)
     - 지금 말하는 사람의 얼굴과 이름을 보여 주고, 말하는 동안 살아 움직입니다.
     - 포디는 진짜 포디 그림(assets/icon-192.png)을 씁니다.
     ============================================================ */
  var CHARS = {
    podi:          { name: 'Podi',       photo: true },
    mali:          { name: 'Mali',       skin: '#F0C39B', hair: '#201B18', style: 'pony',  shirt: '#9CC9EC', bg: ['#FFF4E0', '#FFE3B8'] },
    dara:          { name: 'Dara',       skin: '#C68B5C', hair: '#1D1916', style: 'braid', shirt: '#9CC9EC', bg: ['#F4F0FF', '#DED4FF'] },
    nok:           { name: 'Nok',        skin: '#F3CBA6', hair: '#2A2320', style: 'bob',   shirt: '#9CC9EC', bg: ['#E8FBFF', '#C7F0FA'] },
    theo:          { name: 'Theo',       skin: '#F8D6B4', hair: '#E5C055', style: 'boy',   shirt: '#9CC9EC', bg: ['#EFFAF0', '#C9EFD2'] },
    leo:           { name: 'Leo',        skin: '#F6D2AF', hair: '#B98B55', style: 'boy',   shirt: '#9CC9EC', bg: ['#FFF1EC', '#FFD9CB'] },
    'ms. anna':    { name: 'Ms. Anna',   skin: '#F2C7A3', hair: '#3A2A22', style: 'bun',   shirt: '#C7A8D8', bg: ['#FCEFFF', '#EBD5F7'], adult: true },
    teacher:       { name: 'Teacher',    skin: '#F2C7A3', hair: '#3A2A22', style: 'bun',   shirt: '#C7A8D8', bg: ['#FCEFFF', '#EBD5F7'], adult: true },
    nurse:         { name: 'Nurse',      skin: '#F3C9A6', hair: '#2C2320', style: 'short', shirt: '#BDEFDC', bg: ['#EDFBF5', '#C6F1E1'], adult: true, cap: true },
    'bus auntie':  { name: 'Bus Auntie', skin: '#E7B98F', hair: '#241C18', style: 'short', shirt: '#4C7BB4', bg: ['#EAF2FF', '#CBDBF7'], adult: true }
  };

  function hairSVG(kind, color) {
    var back = '', front = '';
    if (kind === 'long') {
      /* 어깨 아래·팔꿈치까지 내려오는 긴 생머리 */
      back = '<path d="M22,52 C22,24 33,11 50,11 C67,11 78,24 78,52 L81,133 L64,133 C62,104 61,76 61,52 L39,52 C39,76 38,104 36,133 L19,133 Z" fill="' + color + '"/>';
      front = '<path d="M30,34 C34,19 66,19 70,34 C64,27 55,25 50,25 C45,25 36,27 30,34 Z" fill="' + color + '"/>';
    } else if (kind === 'pony') {
      back = '<path d="M74,40 C89,48 91,76 81,98 C77,76 74,56 69,48 Z" fill="' + color + '"/>' +
             '<path d="M24,48 C24,23 34,12 50,12 C66,12 76,23 76,48 L76,70 C73,48 63,38 50,38 C37,38 27,48 24,70 Z" fill="' + color + '"/>';
      front = '<path d="M30,34 C34,19 66,19 70,34 C64,27 55,25 50,25 C45,25 36,27 30,34 Z" fill="' + color + '"/>';
    } else if (kind === 'braid') {
      back = '<path d="M24,48 C24,23 34,12 50,12 C66,12 76,23 76,48 L75,68 C72,48 62,38 50,38 C38,38 28,48 26,68 Z" fill="' + color + '"/>' +
             '<circle cx="74" cy="78" r="6.4" fill="' + color + '"/><circle cx="76" cy="90" r="5.8" fill="' + color + '"/>' +
             '<circle cx="77" cy="101" r="5" fill="' + color + '"/><circle cx="78" cy="111" r="4.2" fill="' + color + '"/>';
      front = '<path d="M30,34 C34,19 66,19 70,34 C64,27 55,25 50,25 C45,25 36,27 30,34 Z" fill="' + color + '"/>';
    } else if (kind === 'bob') {
      back = '<path d="M25,50 C25,24 34,12 50,12 C66,12 75,24 75,50 L75,72 C73,52 67,42 60,38 L40,38 C33,42 27,52 25,72 Z" fill="' + color + '"/>';
      front = '<path d="M30,34 C34,19 66,19 70,34 C64,27 55,25 50,25 C45,25 36,27 30,34 Z" fill="' + color + '"/>';
    } else if (kind === 'bun') {
      back = '<circle cx="50" cy="9" r="9.5" fill="' + color + '"/>' +
             '<path d="M25,50 C25,24 34,12 50,12 C66,12 75,24 75,50 L75,72 C73,52 67,42 60,38 L40,38 C33,42 27,52 25,72 Z" fill="' + color + '"/>';
      front = '<path d="M30,34 C34,19 66,19 70,34 C64,27 55,25 50,25 C45,25 36,27 30,34 Z" fill="' + color + '"/>';
    } else if (kind === 'short') {
      back = '<path d="M26,48 C26,24 35,12 50,12 C65,12 74,24 74,48 L74,64 C72,48 66,40 58,38 L42,38 C34,40 28,48 26,64 Z" fill="' + color + '"/>';
      front = '<path d="M31,33 C35,20 65,20 69,33 C63,27 55,25 50,25 C45,25 37,27 31,33 Z" fill="' + color + '"/>';
    } else { /* boy */
      back = '<path d="M26,46 C26,22 34,12 50,12 C66,12 74,22 74,46 C72,32 63,26 50,26 C37,26 28,32 26,46 Z" fill="' + color + '"/>';
      front = '<path d="M30,33 C35,22 65,22 70,33 C64,27 57,25 50,25 C43,25 36,27 30,33 Z" fill="' + color + '"/>';
    }
    return back + front;
  }

  function portraitSVG(key) {
    var c = CHARS[key] || { name: 'Friend', skin: '#F0C39B', hair: '#241F1C', style: 'bob', shirt: '#9CC9EC', bg: ['#EAF6FF', '#CFE9FA'] };
    var id = 'g' + key.replace(/[^a-z]/g, '');
    var cap = c.cap
      ? '<path d="M31,25 L69,25 L64,15 L36,15 Z" fill="#fff" stroke="#D8E7EF" stroke-width="1.4" stroke-linejoin="round"/>'
      : '';
    var glassesSVG = key === 'ms. anna'
      ? '<g stroke="#7A5B3A" stroke-width="1.7" fill="none"><circle cx="41.5" cy="45" r="7.6"/><circle cx="58.5" cy="45" r="7.6"/><path d="M49.1,45 L50.9,45"/><path d="M34,44 L30,43"/><path d="M66,44 L70,43"/></g>'
      : '';
    return '<svg viewBox="0 0 100 133" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="' + c.bg[0] + '"/><stop offset="1" stop-color="' + c.bg[1] + '"/>' +
      '</linearGradient></defs>' +
      '<rect width="100" height="133" fill="url(#' + id + ')"/>' +
      hairSVG(c.style, c.hair) +
      '<path d="M13,133 C13,98 31,80 50,80 C69,80 87,98 87,133 Z" fill="' + c.shirt + '"/>' +
      '<path d="M45,62 L55,62 L55,74 C55,78 45,78 45,74 Z" fill="' + c.skin + '"/>' +
      '<rect x="44" y="60" width="12" height="10" rx="5" fill="' + c.skin + '"/>' +
      '<circle cx="50" cy="45" r="21" fill="' + c.skin + '"/>' +
      '<circle cx="29.5" cy="46" r="4.4" fill="' + c.skin + '"/><circle cx="70.5" cy="46" r="4.4" fill="' + c.skin + '"/>' +
      '<ellipse cx="42" cy="45" rx="3.1" ry="3.6" fill="#2A211C"/><ellipse cx="58" cy="45" rx="3.1" ry="3.6" fill="#2A211C"/>' +
      '<circle cx="43.2" cy="43.6" r="1" fill="#fff"/><circle cx="59.2" cy="43.6" r="1" fill="#fff"/>' +
      '<path d="M36.5,36.5 Q42,33.4 47.5,36" stroke="#2A211C" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
      '<path d="M52.5,36 Q58,33.4 63.5,36.5" stroke="#2A211C" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="35.5" cy="52" rx="4.4" ry="2.8" fill="#F49B9B" opacity=".55"/>' +
      '<ellipse cx="64.5" cy="52" rx="4.4" ry="2.8" fill="#F49B9B" opacity=".55"/>' +
      '<path d="M44.5,55 Q50,61.5 55.5,55" stroke="#A9503C" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
      cap + glassesSVG +
      '</svg>';
  }

  var pip = { who: 'podi', mode: 'idle', painted: '' };

  function pipEl() { return document.getElementById('dlgPip'); }

  function charName(key) {
    var c = CHARS[key];
    return c ? c.name : (key ? key.replace(/\b\w/g, function (m) { return m.toUpperCase(); }) : 'Podi');
  }

  function pipSet(who, mode) {
    var box = pipEl();
    if (!box) return;
    var key = speakerKey(who);
    if (!CHARS[key]) {
      /* 처음 보는 이름도 아이/어른 구분해 얼굴을 만들어 줍니다 */
      var adult = ADULT_RE.test(key);
      CHARS[key] = {
        name: charName(key),
        skin: adult ? '#F1C6A2' : '#F0C39B', hair: adult ? '#33261F' : '#241F1C',
        style: adult ? 'bun' : 'bob', shirt: adult ? '#B7A8D8' : '#9CC9EC',
        bg: adult ? ['#F6F1FF', '#E2D8FA'] : ['#EAF6FF', '#CFE9FA'], adult: adult
      };
    }
    pip.who = key;
    pip.mode = mode || 'idle';
    box.setAttribute('data-mode', pip.mode);
    box.setAttribute('data-who', key);
    if (pip.painted !== key) {
      var pic = box.querySelector('.pip-pic');
      if (pic) {
        pic.innerHTML = CHARS[key].photo
          ? '<img src="assets/icon-192.png" alt="">'
          : portraitSVG(key);
      }
      pip.painted = key;
    }
    var nm = box.querySelector('.pip-name');
    if (nm) {
      var n = charName(key);
      nm.textContent = (pip.mode === 'speak' ? '🔴 ' : (pip.mode === 'listen' ? '🎙️ ' : '')) + n;
    }
  }
  function pipSpeak(who) { pipSet(who, 'speak'); }
  function pipListen() { pipSet('podi', 'listen'); }
  function pipRest() {
    /* 말이 끝나면: 아이가 말할 차례(마이크 켜짐)면 포디가 듣는 표정, 아니면 마지막 사람 그대로 */
    var inDlg = !$('#view-dialogue').hidden;
    if (!inDlg) return;
    if (dlg.phase === 'ask' && voiceOn()) pipSet('podi', 'listen');
    else pipSet(pip.who, 'idle');
  }

  /* ---------------------------------------------------------- 효과음 */
  var ac = null;
  function tone(freq, dur, type, gain) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = ac || new AC();
      if (ac.state === 'suspended') ac.resume();
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq;
      g.gain.value = gain || 0.05;
      o.connect(g); g.connect(ac.destination);
      o.start();
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + (dur || 0.18));
      o.stop(ac.currentTime + (dur || 0.18) + 0.02);
    } catch (e) { /* 무시 */ }
  }
  function sfxGood() { tone(784, 0.14, 'sine', 0.05); setTimeout(function () { tone(1046, 0.18, 'sine', 0.045); }, 110); }
  function sfxSoft() { tone(392, 0.16, 'triangle', 0.035); }
  function sfxStamp() { tone(523, 0.12, 'sine', 0.05); setTimeout(function () { tone(659, 0.12, 'sine', 0.05); }, 100); setTimeout(function () { tone(880, 0.22, 'sine', 0.05); }, 200); }

  /* ============================================================
     음성 인식 (Web Speech API)
     - 말로 대답하면 알아듣고, 포디의 대답이 끝나면 다음 대화로 저절로 넘어갑니다.
     - 마이크를 못 쓰는 브라우저에서는 예전처럼 보기(A·B·C)를 눌러서 진행합니다.
     ============================================================ */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var MIC_KEY = 'podi-mic-ok-v1';

  var voice = {
    supported: !!SR,
    rec: null,
    listening: false,
    armed: false,        /* 이 기기에서 마이크 권한을 한 번 얻었는지 */
    want: false,         /* 지금 듣기를 원하는 상태인지 */
    done: false,         /* 이번 듣기에서 결과를 받았는지 */
    silent: 0,           /* 결과 없이 끝난 횟수 */
    interim: '',
    heard: '',
    state: 'idle',       /* idle | listening | heard | wait */
    timer: null
  }; try { voice.armed = localStorage.getItem(MIC_KEY) === '1'; } catch (e) { /* 무시 */ }

  var PODI_VARIANTS = {
    podi: 1, cody: 1, fodi: 1, fody: 1, potty: 1, potti: 1, podee: 1, poddy: 1, podie: 1,
    paddy: 1, poldi: 1, poty: 1, '4d': 1, '40': 1
  };
  var CONTRACT = [
    [/\bi['\u2019]m\b/g, 'i am'], [/\bim\b/g, 'i am'],
    [/\byou['\u2019]re\b/g, 'you are'], [/\bwe['\u2019]re\b/g, 'we are'], [/\bthey['\u2019]re\b/g, 'they are'],
    [/\bit['\u2019]s\b/g, 'it is'], [/\bthat['\u2019]s\b/g, 'that is'], [/\bwhat['\u2019]s\b/g, 'what is'],
    [/\bwhere['\u2019]s\b/g, 'where is'], [/\bwho['\u2019]s\b/g, 'who is'], [/\bhow['\u2019]s\b/g, 'how is'],
    [/\bthere['\u2019]s\b/g, 'there is'], [/\blet['\u2019]s\b/g, 'let us'],
    [/\bi['\u2019]ll\b/g, 'i will'], [/\bi['\u2019]ve\b/g, 'i have'], [/\bi['\u2019]d\b/g, 'i would'],
    [/\bdon['\u2019]t\b/g, 'do not'], [/\bdoesn['\u2019]t\b/g, 'does not'], [/\bdidn['\u2019]t\b/g, 'did not'],
    [/\bcan['\u2019]t\b/g, 'can not'], [/\bcannot\b/g, 'can not'], [/\bwon['\u2019]t\b/g, 'will not'],
    [/\bisn['\u2019]t\b/g, 'is not'], [/\baren['\u2019]t\b/g, 'are not'], [/\bwasn['\u2019]t\b/g, 'was not'],
    [/\bcouldn['\u2019]t\b/g, 'could not'], [/\bwouldn['\u2019]t\b/g, 'would not'],
    [/\bshouldn['\u2019]t\b/g, 'should not'], [/\bhaven['\u2019]t\b/g, 'have not'], [/\bhasn['\u2019]t\b/g, 'has not']
  ];

  function normalizeSpeech(s) {
    var t = String(s == null ? '' : s).toLowerCase();
    t = t.replace(/[\u2018\u2019\u2019`\u00b4]/g, "'");
    t = t.replace(/\b4\s*d\b/g, 'podi');
    t = t.replace(/[^a-z0-9'\s]/g, ' ');
    for (var i = 0; i < CONTRACT.length; i++) t = t.replace(CONTRACT[i][0], CONTRACT[i][1]);
    t = t.replace(/\s+/g, ' ').trim();
    var toks = t ? t.split(' ') : [];
    for (var j = 0; j < toks.length; j++) {
      if (PODI_VARIANTS[toks[j]]) toks[j] = 'podi';
      if (toks[j] === '9') toks[j] = 'nine';
      if (toks[j] === '8') toks[j] = 'eight';
      if (toks[j] === '4') toks[j] = 'four';
      if (toks[j] === '10') toks[j] = 'ten';
    }
    return toks.join(' ');
  }

  function tokensOf(s) { var n = normalizeSpeech(s); return n ? n.split(' ') : []; }

  /* 말한 문장과 보기 문장이 얼마나 겹치는지 (0~1) */
  function matchScore(saidToks, target) {
    var b = tokensOf(target);
    if (!saidToks.length || !b.length) return 0;
    var need = {}, i;
    for (i = 0; i < b.length; i++) need[b[i]] = (need[b[i]] || 0) + 1;
    var used = {}, hit = 0;
    for (i = 0; i < saidToks.length; i++) {
      var w = saidToks[i];
      if (need[w] && (used[w] || 0) < need[w]) { hit++; used[w] = (used[w] || 0) + 1; }
    }
    var cover = hit / b.length;      /* 목표 문장을 얼마나 말했는지 */
    var precis = hit / saidToks.length; /* 말한 것이 목표 안에 있었는지 */
    var score = 0.55 * cover + 0.45 * precis;
    if (hit === saidToks.length && saidToks.length >= 3) score += 0.1; /* 핵심만 짧게 말해도 통과 */
    return Math.min(1, score);
  }

  /* heard 하나를 보기들과 견주어 판정: good / retry / unclear */
  function judgeSpeech(text, turn) {
    var said = tokensOf(text);
    var good = null, goodScore = 0, best = null, bestScore = 0;
    for (var i = 0; i < turn.choices.length; i++) {
      var ch = turn.choices[i];
      var s = matchScore(said, ch.en);
      if (ch.good) { if (s >= goodScore) { goodScore = s; good = ch; } }
      if (s >= bestScore) { bestScore = s; best = ch; }
    }
    if (good && goodScore >= 0.62) return { kind: 'good', choice: good, score: goodScore };
    if (good && best === good && goodScore >= 0.55) return { kind: 'good', choice: good, score: goodScore };
    if (best && !best.good && bestScore >= 0.5) return { kind: 'retry', choice: best, score: bestScore };
    if (good && goodScore >= 0.4) return { kind: 'retry', choice: null, score: goodScore };
    return { kind: 'unclear', choice: null, score: Math.max(goodScore, bestScore) };
  }

  /* ============================================================
     문장 패턴 · 문법 점검 (2026-12-15)
     ------------------------------------------------------------
     전에는 '보기 문장과 낱말이 얼마나 겹치는지'만 봤기 때문에
     "I like swimming."처럼 질문에 맞는 바른 문장도
     "I like drawing and playing badminton."과 겹치는 낱말이 없어서
     틀린 것으로 나왔습니다.
     이제는 turn.pt(패턴 이름)에 맞춰
       ① 질문의 패턴에 맞는 자연스러운 문장이면 통과하게 하고
       ② 흔한 문법 실수는 왜 그런지 한국어로 짚어 줍니다.
     통과하면 그 말에 어울리는 대답(gen)을 돌려줍니다.
     ============================================================ */
  function setOf(str) { var o = {}, a = String(str).split(' '), i; for (i = 0; i < a.length; i++) if (a[i]) o[a[i]] = 1; return o; }
  function cap(s) { s = String(s == null ? '' : s); return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function firstSeg(s) { return String(s == null ? '' : s).split(/\s+i\s+|\s+and\s+|,/)[0].trim(); }
  function fillTpl(tpl, x) { return String(tpl == null ? '' : tpl).replace(/\{x\}/g, x == null ? '' : x); }

  var NUM_WORD = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50 };
  function numOf(w) { w = String(w == null ? '' : w).toLowerCase(); if (/^\d+$/.test(w)) return parseInt(w, 10); return NUM_WORD[w] || null; }

  var BARE_VERB = setOf('swim draw play read run sing dance eat cook jump ride watch listen write paint skate ski hike fish climb catch throw kick build make bake travel camp surf shop study learn talk sleep');
  var SING_COUNT = setOf('dog cat apple banana book ball cookie car bird rabbit hamster turtle pencil toy game movie song flower tree hat shoe robot dinosaur superhero');
  var MASS_NOUN = setOf('pizza rice kimchi milk water juice music soccer football tennis basketball baseball golf cheese bread chicken chocolate candy cake soup pasta fruit');
  var NAME_STOP = setOf('from nine ten eight seven six eleven twelve sorry fine okay ok good here not hungry tired happy sad');

  var KO_PLACE = {
    'korea': '한국', 'south korea': '한국', 'seoul': '서울', 'busan': '부산', 'daejeon': '대전', 'incheon': '인천',
    'daegu': '대구', 'gwangju': '광주', 'ulsan': '울산', 'jeju': '제주', 'japan': '일본', 'china': '중국',
    'thailand': '태국', 'bangkok': '방콕', 'vietnam': '베트남', 'india': '인도', 'usa': '미국', 'america': '미국',
    'the usa': '미국', 'england': '영국', 'britain': '영국', 'australia': '호주', 'canada': '캐나다',
    'singapore': '싱가포르', 'philippines': '필리핀', 'the philippines': '필리핀', 'malaysia': '말레이시아',
    'indonesia': '인도네시아', 'taiwan': '대만', 'hong kong': '홍콩', 'new zealand': '뉴질랜드'
  };
  var KO_WORD = {
    swimming: '수영', swim: '수영', diving: '다이빙', drawing: '그림 그리기', painting: '그림 그리기',
    reading: '독서', singing: '노래 부르기', dancing: '춤추기', cooking: '요리', baking: '베이킹',
    running: '달리기', jumping: '점프', hiking: '등산', fishing: '낚시', shopping: '쇼핑', camping: '캠핑',
    badminton: '배드민턴', soccer: '축구', football: '축구', basketball: '농구', tennis: '테니스',
    baseball: '야구', golf: '골프', games: '게임', game: '게임', music: '음악', movies: '영화', movie: '영화',
    books: '책', book: '책', dogs: '강아지', dog: '강아지', cats: '고양이', cat: '고양이',
    cartoons: '만화', cartoon: '만화', pizza: '피자', chicken: '치킨', kimchi: '김치', rice: '밥',
    noodles: '국수', fruit: '과일', grapes: '포도', apples: '사과', banana: '바나나', bananas: '바나나',
    chocolate: '초콜릿', milk: '우유', math: '수학', science: '과학', art: '미술', english: '영어',
    cars: '자동차', car: '자동차', robots: '로봇', robot: '로봇', lego: '레고', pokemon: '포켓몬',
    dinosaurs: '공룡', dinosaur: '공룡', superheroes: '슈퍼히어로', computer: '컴퓨터', food: '음식',
    subject: '과목', sport: '운동', animal: '동물', color: '색깔', season: '계절'
  };
  function koPlace(p) { p = String(p || '').trim(); return KO_PLACE[p] || cap(p); }
  /* 한글 받침 유무로 조사를 골라요 (수영을 / 피자를) */
  function hasJong(word) {
    var s = String(word || '').trim(), i, c;
    for (i = s.length - 1; i >= 0; i--) {
      c = s.charCodeAt(i);
      if (c >= 0xAC00 && c <= 0xD7A3) return ((c - 0xAC00) % 28) !== 0;
    }
    return null;   /* 한글이 없으면 모름 */
  }
  function josa(word, withJong, noJong) { return word + (hasJong(word) ? withJong : noJong); }
  function koAge(n) {
    var w = { 1: '한', 2: '두', 3: '세', 4: '네', 5: '다섯', 6: '여섯', 7: '일곱', 8: '여덟', 9: '아홉', 10: '열',
              11: '열한', 12: '열두', 13: '열세', 14: '열네', 15: '열다섯', 16: '열여섯', 17: '열일곱', 18: '열여덟', 19: '열아홉', 20: '스무' };
    return w[n] ? w[n] + ' 살' : n + '살';
  }
  function koJoin(words, withJosa) {
    if (!words.length) return '';
    var out = [], i;
    for (i = 0; i < words.length - 1; i++) out.push(josa(words[i], '과', '와'));
    var last = words[words.length - 1];
    out.push(withJosa ? josa(last, '을', '를') : last);
    return out.join(' ');
  }
  function koList(obj, tail) {
    var items = String(obj).split(/\s*(?:,|and)\s*/), words = [], i;
    for (i = 0; i < items.length; i++) {
      var w = items[i].replace(/^(?:to |some |a |an |the |my )/, '').trim();
      if (!w) continue;
      words.push(KO_WORD[w] || w);
    }
    if (!words.length) return '';
    return tail.replace('{list}', koJoin(words, true));
  }
  function koLike(obj) { return koList(obj, '나는 {list} 좋아해요.'); }
  function koFood(obj) { return koList(obj, '나는 {list} 가져왔어요.'); }
  function koWord(obj) { var items = String(obj).split(/\s*(?:,|and)\s*/), out = [], i; for (i = 0; i < items.length; i++) { var w = items[i].replace(/^(?:to |some |a |an |the |my )/, '').trim(); if (w) out.push(KO_WORD[w] || w); } return out.join(', '); }

  /* "I like ___" 뒤에 온 말이 자연스러운지 봅니다 */
  function checkLikeItem(raw) {
    var w = String(raw || '').trim();
    if (!w) return null;
    var parts = w.split(' '), head = parts[0], second = parts[1];
    if (head === 'to' && second) return null;                  /* I like to swim. */
    if (/ing$/.test(head) && head.length >= 5) return null;    /* swimming, playing */
    if (/(?:ies|ses|xes|s)$/.test(head) && head.length >= 3) return null; /* dogs, cats */
    if (MASS_NOUN[head]) return null;                          /* pizza, soccer */
    if (SING_COUNT[head]) {
      return { tip: '셀 수 있는 것은 복수로 말해요. "I like ' + head + 's." 한 마리만 말할 때는 "I like a ' + head + '."', better: 'I like ' + head + 's.' };
    }
    if (BARE_VERB[head]) {
      return { tip: 'like 뒤에는 -ing를 써요. "I like ' + head + 'ing." ("I like to ' + head + '."도 돼요.)', better: 'I like ' + head + 'ing.' };
    }
    return null;   /* 모르는 낱말은 그냥 통과시켜요 */
  }
  function checkLikeObject(obj) {
    var items = String(obj).split(/\s*(?:,|and)\s*/), i;
    for (i = 0; i < items.length; i++) {
      var r = checkLikeItem(items[i]);
      if (r) return r;
    }
    return null;
  }

  /* ---------- 질문 패턴 (turn.pt 로 골라 씁니다) ---------- */
  var PATTERNS = {
    /* 이름 */
    name: {
      ok: [
        { re: /^(?:hi|hello|hey|good morning|good afternoon)?\s*(?:my name is|i am|this is|call me)\s+([a-z][a-z' -]{0,24})$/,
          check: function (m) { return !NAME_STOP[m[1].split(' ')[0]]; },
          ko: function (m) { return '안녕, 나는 ' + cap(m[1]) + '야. 만나서 반가워!'; } }
      ],
      bad: [
        { re: /^(?:hi|hello|hey)?\s*[a-z]{2,14}$/, tip: '이름만 말하면 대화가 뚝 끊겨요. "I\'m Podi."처럼 I am을 붙여 문장으로 말해 보세요.', better: "Hi, I'm Podi. Nice to meet you!" }
      ],
      tip: '이름은 "I\'m Podi." 또는 "My name is Podi."로 말해요. 뒤에 "Nice to meet you!"를 붙이면 첫인상이 아주 좋아져요.'
    },

    /* 어디에서 왔는지 */
    origin: {
      x: function (m) { return cap(firstSeg(m[1])); },
      xKo: function (m) { return koPlace(firstSeg(m[1])); },
      ok: [
        { re: /\bi am from ([a-z][a-z ]{1,30})/, ko: function (m) { return '나는 ' + koPlace(firstSeg(m[1])) + '에서 왔어요.'; } },
        { re: /\bi come from ([a-z][a-z ]{1,30})/ },
        { re: /\bi live in ([a-z][a-z ]{1,30})/, ko: function (m) { return '나는 ' + koPlace(firstSeg(m[1])) + '에 살아요.'; } },
        { re: /\bmy home ?town is ([a-z][a-z ]{1,30})/ }
      ],
      bad: [
        { re: /^i from\b/, tip: '"from" 앞에는 be동사가 필요해요. "I am from Korea." 또는 "I\'m from Korea."가 맞아요.', better: "I'm from Korea." },
        { re: /^i am (?:korea|japan|china|thailand|vietnam|usa|america)$/, tip: '"나는 한국 사람이야"는 "I\'m Korean."이고, "한국에서 왔어"는 "I\'m from Korea."예요. 나라 이름 앞에는 from을 꼭 붙여요.', better: "I'm from Korea." }
      ],
      tip: '어디에서 왔는지는 "I\'m from + 나라/도시"로 말해요.'
    },

    /* 나이 */
    age: {
      x: function (m) { return String(numOf(m[1]) == null ? m[1] : numOf(m[1])); },
      ok: [
        { re: /\bi am ([a-z0-9]+)(?: years? old)?(?: how about you)?$/, check: function (m) { return numOf(m[1]) != null; }, ko: function (m) { return '나는 ' + koAge(numOf(m[1])) + '이에요.'; } },
        { re: /^(?:i am )?([a-z0-9]+) years? old(?: how about you)?$/, check: function (m) { return numOf(m[1]) != null; }, ko: function (m) { return '나는 ' + koAge(numOf(m[1])) + '이에요.'; } },
        { re: /\bi am ([a-z0-9]+) years? old/, check: function (m) { return numOf(m[1]) != null; } }
      ],
      bad: [
        { re: /\bi have [a-z0-9]+ years?/, tip: '한국어 "나이는 ~살이다"를 have로 옮기면 어색해요. 나이는 be동사를 써서 "I\'m nine years old."라고 해요.', better: "I'm nine years old." },
        { re: /^[a-z0-9]+ years?$/, tip: '영어에서 나이는 years만 쓰지 않아요. "I\'m nine years old."처럼 be동사를 붙여요.', better: "I'm nine years old." },
        { re: /^my old is\b/, tip: '"My old is nine."은 어색해요. "I\'m nine years old."가 맞아요.', better: "I'm nine years old." }
      ],
      tip: '나이는 "I\'m nine." 또는 "I\'m nine years old."로 말해요. 뒤에 "How about you?"를 붙이면 대화가 이어져요.'
    },

    /* 좋아하는 것 (패턴 안에서 직접 판정) */
    like: {
      run: function (norm) {
        var m = /^(?:hi |hello )?(?:i|we) (?:really |so |very |also )?(?:like|love|enjoy) (.+)$/.exec(norm);
        if (m) {
          var bad = checkLikeObject(m[1]);
          if (bad) return { kind: 'retry', tip: bad.tip, better: bad.better || 'I like swimming.', betterKo: '나는 수영을 좋아해요.' };
          return { kind: 'good', ko: koLike(m[1]) };
        }
        m = /^(?:my favorite|my favourite) ([a-z ]+) is (.+)$/.exec(norm);
        if (m) return { kind: 'good', ko: '내가 가장 좋아하는 ' + (KO_WORD[m[1].trim()] || m[1].trim()) + '은(는) ' + koWord(m[2]) + '이에요.' };
        m = /^(?:i am|i m) (?:really )?into (.+)$/.exec(norm);
        if (m) return { kind: 'good', ko: koLike(m[1]) };
        if (/^i am like\b/.test(norm)) return { kind: 'retry', tip: '"I am like"가 아니라 "I like"예요. I am은 필요 없어요.', better: 'I like swimming.' };
        if (/^(?:i like|i love|i enjoy|like)$/.test(norm)) return { kind: 'retry', tip: '"I like" 뒤에 좋아하는 것을 꼭 붙여요. "I like swimming." / "I like dogs."', better: 'I like swimming.' };
        if (/^like\b/.test(norm)) return { kind: 'retry', tip: '"Like swimming."보다 주어를 붙여 "I like swimming."이라고 말해요.', better: 'I like swimming.' };
        return null;
      },
      tip: '"I like + -ing" 또는 "I like + 복수"로 좋아하는 것을 말해요. "I like swimming." / "I like dogs."'
    },

    /* 제안·권유 (Yes/No로 답하는 질문) */
    offer: {
      ok: [
        { re: /^(?:oh )?(?:yes|yeah|yep|sure|of course|okay|ok|cool|great|nice|yay|absolutely)\b/ },
        { re: /\bi (?:would|will) love to\b|\bi do\b/ },
        { re: /^(?:no|nope|nah)\b|\bi do not want\b/, neg: true },
        { re: /\bthank you\b|\bthanks\b/ },
        { re: /\blet us\b|\bcan i (?:join|play|come)\b/ }
      ],
      tip: '하고 싶으면 "Yes, I\'d love to!" 하고 싶지 않으면 "No, thank you."처럼 분명하게 말해요.'
    },

    /* 술래잡기 아는지 */
    knowhow: {
      ok: [
        { re: /\bwhat is (?:tag|it)\b|\bwhat does tag mean\b/, r: 'Tag is a running game. I will show you!', rk: '태그는 뛰어노는 놀이야. 보여 줄게!' },
        { re: /\bcan you (?:teach|show) me\b|\bteach me\b/ },
        { re: /\bnot really\b|\bi do not (?:really )?know\b|\bno idea\b/ },
        { re: /^(?:no|nope)\b/ },
        { re: /^yes\b|\bi do\b|\bi know\b/, r: 'Great! Then you can be "it" first. Run!', rk: '좋아! 그럼 네가 먼저 술래야. 뛰어!' }
      ],
      tip: '모르면 "Not really, but I can learn. Can you show me?"라고 씩씩하게 말해요.'
    },

    /* 다친 친구 걱정하기 */
    care: {
      ok: [
        { re: /\bare you (?:okay|ok|all right|alright|hurt)\b/, ko: function () { return '괜찮아? 도와줄까?'; } },
        { re: /\bdo you need (?:help|anything)\b/, ko: function () { return '도와줄까?'; } },
        { re: /\bcan i help\b|\blet me help\b|\bi will help you\b|\bi can help\b/, ko: function () { return '내가 도와줄게.'; } },
        { re: /\bwhat happened\b|\bare you in pain\b/, ko: function () { return '무슨 일이야?'; } }
      ],
      bad: [
        { re: /\bbe careful\b/, tip: '"Be careful"은 충고라서 다친 친구에겐 조금 차갑게 들려요. 먼저 "Are you okay?"로 걱정을 표현해 주세요.', better: 'Are you okay? Do you need help?' }
      ],
      tip: '친구가 다쳤을 때는 "Are you okay? Do you need help?" 두 문장이면 충분해요.'
    },

    /* 못 들었을 때 */
    understand: {
      ok: [
        { re: /\bi did not catch\b|\bi do not understand\b|\bi do not get it\b|\bi cannot understand\b/ },
        { re: /\bcould you (?:say|repeat)\b|\bcan you (?:say|repeat)\b|\bsay (?:it|that) again\b|\bpardon\b|\bexcuse me\b/ },
        { re: /^yes\b|\bi understand\b|\bi do\b/ },
        { re: /^no\b/ }
      ],
      bad: [
        { re: /\bi not understand\b|\bi no understand\b/, tip: '부정은 "I don\'t understand."로 말해요. do not을 쓰면 됩니다.', better: "Sorry, I don't understand. Could you say it again?" }
      ],
      tip: '못 들었을 때는 "Sorry, I didn\'t catch that. Could you say it again, please?"라고 말해요.'
    },

    /* 허락 구하기 (화장실) */
    ask_perm: {
      ok: [
        { re: /\b(?:may|can|could) i (?:go|be excused|use)\b/ },
        { re: /\bi have a question\b|\bexcuse me\b/ }
      ],
      bad: [
        { re: /^(?:toilet|restroom|bathroom)$/, tip: '단어 하나만 외치면 무례하게 들려요. "May I go to the restroom, please?" 한 문장으로 말해 보세요.', better: 'May I go to the restroom, please?' },
        { re: /\bi want (?:to )?(?:go to the )?(?:toilet|restroom|bathroom)\b/, tip: '"I want toilet."은 어색해요. "May I go to the restroom?"이 정확해요.', better: 'May I go to the restroom, please?' }
      ],
      tip: '선생님께 허락을 구할 때는 "Excuse me, may I go to the restroom, please?"라고 말해요.'
    },

    /* 연필 빌리기 */
    borrow: {
      ok: [
        { re: /\b(?:may|can|could) i borrow\b/ },
        { re: /\bi do not have (?:a|any) pencil\b/ },
        { re: /\bi need (?:a )?pencil\b/ }
      ],
      bad: [
        { re: /^(?:pencil|pencil please)$/, tip: '"Pencil, please."도 통하지만, "May I borrow a pencil, please?"가 교실에서 쓰는 정식 표현이에요.', better: 'May I borrow a pencil, please?' },
        { re: /\bi do not have pencil\b/, tip: '셀 수 있는 명사 앞에는 a를 붙여요. "I do not have a pencil."', better: "I don't have a pencil. May I borrow one, please?" },
        { re: /\bgive me (?:a )?pencil\b/, tip: '"Give me a pencil."은 명령처럼 들려요. "May I borrow a pencil, please?"라고 해요.', better: 'May I borrow a pencil, please?' }
      ],
      tip: '빌릴 때는 "I don\'t have a pencil. May I borrow one, please?"라고 말해요.'
    },

    /* 단어 뜻 묻기 */
    word: {
      ok: [
        { re: /\bhow do you spell\b|\bhow to spell\b|\bspell it\b/, r: 'E-N-O-R-M-O-U-S. Enormous. Well asked!', rk: 'E-N-O-R-M-O-U-S. 엄청나다. 잘 물었어!' },
        { re: /\bwhat does (?:this word|it|that) mean\b|\bwhat is the meaning\b/ },
        { re: /\bi do not know\b|\bnot yet\b|\bno idea\b/ },
        { re: /^no\b/ }
      ],
      bad: [
        { re: /\bwhat means (?:this word|it|that)\b|\bwhat is mean\b/, tip: '뜻을 물을 때는 "What does it mean?"이에요. does를 쓰면 동사가 원형이 돼요.', better: 'What does it mean?' },
        { re: /^yes\b/, tip: '모르면 "No, I don\'t know." 또는 "Not yet. What does it mean?"이라고 말해요.', better: 'Not yet. What does it mean?' }
      ],
      tip: '모르는 단어는 "What does it mean?" 또는 "How do you spell it?"로 물어봐요.'
    },

    /* 칭찬에 답하기 */
    praise: {
      ok: [
        { re: /\bthank you\b|\bthanks\b/ },
        { re: /\bi will try my best\b|\bi will do my best\b/ }
      ],
      bad: [
        { re: /\bno i am not (?:good|that good)\b|\bi am not good\b/, tip: '칭찬을 받으면 부정하지 말고 "Thank you!"라고 해 보세요. 영어권에서는 이게 예의예요.', better: "Thank you. I'll try my best." }
      ],
      tip: '칭찬에는 "Thank you. I\'ll try my best."처럼 답해요.'
    },

    /* 점심 뭐 가져왔는지 */
    lunch: {
      ok: [
        { re: /\bi (?:have|brought|got) (.+)/, ko: function (m) { return koFood(m[1]); }, x: function (m) { return cap(firstSeg(m[1])); } },
        { re: /\bwould you like to try\b|\bdo you want to try\b/ },
        { re: /\b(?:rice|kimchi|noodles?|sandwich|curry|fruit|grapes|apple|bread|egg|sushi|pizza|chicken|kimbap)\b/, ko: function (m) { return koFood(m[0]); } }
      ],
      tip: '"I have rice and kimchi. It is Korean food."처럼 무엇을 가져왔는지 문장으로 말해 봐요.'
    },

    /* 알레르기 거절 */
    allergy: {
      ok: [
        { re: /\ballergic\b/, r: 'Oh! I did not know. Sorry! I will keep them away.', rk: '아! 몰랐어. 미안! 내가 멀리 둘게.' },
        { re: /^(?:no|nope)\b/, neg: true }
      ],
      bad: [
        { re: /\bi (?:am|have) allerg(?:y|ies)\b|\ballergy to\b/, tip: '알레르기는 형용사 allergic을 써요. "I am allergic to peanuts."', better: "No, thank you. I'm allergic to peanuts." }
      ],
      tip: '먹을 수 없는 음식은 "No, thank you. I\'m allergic to peanuts."처럼 이유와 함께 거절해요.'
    },

    /* 김치 매운지 */
    spicy: {
      ok: [
        { re: /\b(?:it|this) is (?:a little |a bit |very |really |so )?(?:spicy|hot|delicious|yummy|good|okay|fine)\b/ },
        { re: /\bdelicious\b|\byummy\b/ },
        { re: /^(?:delicious|yummy|spicy|hot)$/ },
        { re: /\bdo you want to try\b|\bwould you like to try\b/ },
        { re: /^yes\b/ }
      ],
      bad: [
        { re: /^it (?:very|too) (?:spicy|hot|good|delicious|yummy)$/, tip: 'be동사를 빠뜨렸어요. "It is very spicy." 또는 "It is a little spicy."처럼 is를 넣어요.', better: 'It is a little spicy, but delicious.' },
        { re: /\bit is taste\b|\bit tastes is\b/, tip: '"It tastes delicious."처럼 taste를 동사로 쓰거나 "It is delicious."라고 해요.', better: "It's delicious!" }
      ],
      tip: '맛은 "It\'s a little spicy, but it\'s delicious."처럼 정도를 붙여 말하면 자연스러워요.'
    },

    /* 과일 나눠 주기 */
    give: {
      ok: [
        { re: /\bhelp yourself\b/ },
        { re: /^(?:yes|yeah|sure|of course|okay|ok)\b/ },
        { re: /\bhere you are\b|\bhere it is\b/ },
        { re: /\btake (?:some|one|it)\b/ },
        { re: /^(?:no|nope)\b/, neg: true }
      ],
      tip: '"Sure, here you are. Help yourself!"처럼 시원하게 답해 봐요.'
    },

    /* 버스 번호 */
    bus: {
      x: function (m) { var n = numOf(m[1]); return n == null ? cap(m[1]) : String(n); },
      xKo: function (m) { var n = numOf(m[1]); return n == null ? cap(m[1]) : String(n); },
      ok: [
        { re: /\b(?:i am on|i ride|i take|i am in|i get on) bus (?:number )?([a-z0-9]+)/, ko: function (m) { var n = numOf(m[1]); return '나는 ' + (n == null ? cap(m[1]) : n) + '번 버스예요.'; } },
        { re: /\bbus (?:number )?([a-z0-9]+)/, ko: function (m) { var n = numOf(m[1]); return '나는 ' + (n == null ? cap(m[1]) : n) + '번 버스예요.'; } },
        { re: /\bnumber ([a-z0-9]+)/, ko: function (m) { var n = numOf(m[1]); return '나는 ' + (n == null ? cap(m[1]) : n) + '번 버스예요.'; } },
        { re: /\bi do not know\b|\bnot sure\b/, r: 'No problem. Let me check the list for you.', rk: '괜찮아. 내가 명단을 확인해 볼게.' }
      ],
      bad: [
        { re: /\bi go ([a-z0-9]+) bus\b/, tip: '"I go three bus."는 어색해요. "I am on bus number 3." 또는 "I take bus number 3."라고 해요.', better: "I'm on bus number 3." },
        { re: /^(?:one|two|three|four|five|six|seven|eight|nine|ten|\d+)$/, tip: '숫자 하나보다 문장으로! "I am on bus number 3."라고 말해 보세요.', better: "I'm on bus number 3." }
      ],
      tip: '버스 번호는 "I\'m on bus number 3."처럼 문장으로 말해요.'
    },

    /* 몸이 안 좋을 때 (친구에게) */
    unwell: {
      ko: function (m) {
        var t = String(m[0] || ''), out = [];
        if (/do not feel well/.test(t)) out.push('몸이 안 좋아요.');
        if (/head/.test(t)) out.push('머리가 아파요.');
        if (/stomach|tummy/.test(t)) out.push('배가 아파요.');
        if (/feel sick|feel bad|feel dizzy|feel ill/.test(t)) out.push('몸이 아파요.');
        if (/headache/.test(t)) out.push('머리가 아파요.');
        if (/stomachache/.test(t)) out.push('배가 아파요.');
        if (/not okay|not ok|not fine/.test(t)) out.push('괜짠지 않아요.');
        return out.join(' ');
      },
      ok: [
        { re: /\bi do not feel (?:well|good)\b/ },
        { re: /\bmy (?:head|stomach|tummy|leg|arm|throat|body) (?:hurts|is hurting|aches|aches bad)\b/ },
        { re: /\bi (?:feel|am feeling) (?:sick|bad|dizzy|ill|weak)\b/ },
        { re: /\bi have a (?:headache|stomachache|cold|fever|sore throat)\b/ },
        { re: /\bi am not (?:okay|ok|fine)\b/ }
      ],
      bad: [
        { re: /\bi am fine\b|\bi am okay\b|\bi am ok\b/, tip: '아플 때 괜찮다고 하면 더 나빠질 수 있어요. 솔직하게 "I don\'t feel well."이라고 말해요.', better: "I don't feel well. My head hurts." },
        { re: /^head$/, tip: '"My head hurts."처럼 아프다는 hurts를 붙여요.', better: 'My head hurts.' },
        { re: /\bmy head is hurt\b|\bmy head is pain\b/, tip: '"My head hurts."가 맞아요. hurt는 동사로 쓸 때 뒤에 s를 붙여요.', better: 'My head hurts.' }
      ],
      tip: '아플 때는 "I don\'t feel well. My head hurts."처럼 솔직하게 말해요.'
    },

    /* 보건실에서 증상 말하기 */
    symptom: {
      ko: function (m) {
        var t = String(m[0] || ''), out = [];
        if (/head/.test(t)) out.push('머리가 아파요.');
        if (/stomach|tummy/.test(t)) out.push('배가 아파요.');
        if (/throat/.test(t)) out.push('목이 아파요.');
        if (/dizzy/.test(t)) out.push('어지러워요.');
        if (/fever|cold/.test(t)) out.push('감기가 왔어요.');
        if (/do not feel well|feel sick|feel bad|feel ill|feel weak/.test(t)) out.push('몸이 안 좋아요.');
        if (/it hurts|in pain|hurting/.test(t)) out.push('아파요.');
        return out.join(' ');
      },
      ok: [
        { re: /\b(?:my )?(?:head|stomach|tummy|throat|leg|arm) (?:hurts|aches)\b/ },
        { re: /\bi (?:have|got) a (?:stomachache|headache|cold|fever|sore throat)\b/ },
        { re: /\bi feel (?:dizzy|sick|bad|ill|weak)\b|\bi do not feel well\b/ },
        { re: /\bit hurts\b|\bi am in pain\b|\bi am hurting\b/ }
      ],
      bad: [
        { re: /\bi am (?:a )?pain\b/, tip: 'pain은 아픔(명사)이라 "I am pain."은 어색해요. "It hurts." 또는 "I am in pain."이 맞아요.', better: 'My head hurts and I feel dizzy.' },
        { re: /^sick$/, tip: '아프다는 말만으로는 부족해요. "My head hurts." "I have a stomachache."처럼 부위를 말해요.', better: 'My head hurts and I feel dizzy.' }
      ],
      tip: '증상은 "My head hurts and I feel dizzy. I have a stomachache, too."처럼 부위와 함께 말해요.'
    },

    /* 엄마에게 전화 */
    callmom: {
      ok: [
        { re: /\b(?:can|could|may) i (?:call|phone)\b/ },
        { re: /\byes please\b|^yes\b|\bplease\b/ },
        { re: /^(?:no|nope)\b|\bi am okay\b|\bi am fine\b/, neg: true }
      ],
      tip: '"Yes, please. Can I call my mom?"처럼 허락을 구하는 문장으로 말해 봐요.'
    },

    /* 인사하며 헤어지기 */
    goodbye: {
      ok: [
        { re: /\bthank you\b|\bthanks\b/ },
        { re: /\bsee you (?:tomorrow|next time|later|soon)\b/ },
        { re: /\bbye\b|\bgoodbye\b/ },
        { re: /\bi will be better\b|\bi will get better\b/ }
      ],
      tip: '"Thank you, Mali. See you tomorrow!"처럼 고마움과 인사를 함께 말해 봐요.'
    },

    /* ---------- 2주차: 학교 구석구석 (매점·체육·도서관·동아리·현장학습) ---------- */

    /* 매점에서 주문하기 */
    order: {
      ok: [
        { re: /\b(?:can|could|may) i (?:have|get|buy|order)\b/, ko: function () { return '주문할게요.'; } },
        { re: /\bi (?:would|'d) like\b/, ko: function () { return '주문할게요.'; } },
        { re: /\bi want (?:a |an |some )?(?:banana|milk|sandwich|snack|juice|water|bread|cookie|chocolate|fruit)/ }
      ],
      bad: [
        { re: /^(?:banana milk|sandwich|snack|juice|milk|bread|banana|fruit)$/, tip: '단어 하나보다 문장으로! "Can I have a banana milk, please?"라고 말해 보세요.', better: 'Can I have a banana milk, please?' }
      ],
      tip: '주문할 때는 "Can I have ~, please?"라고 말해요.'
    },

    /* 값 묻기 */
    price: {
      ok: [
        { re: /\bhow much (?:is|are|does|do)\b/, ko: function () { return '얼마예요?'; } },
        { re: /\b(?:it is|it\'s|that is|that\'s|they are|they\'re)\s+\w+\s+baht\b/ },
        { re: /\b\d+ baht\b|\b(?:ten|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred) baht\b/ }
      ],
      bad: [
        { re: /\bhow much (?:money|cost)\b/, tip: '"How much money?"도 뜻은 통하지만, "How much is it?"이 가장 자연스러워요.', better: 'How much is it?' },
        { re: /\bit is how much\b|\bhow much it is\b/, tip: '영어에서는 의문사를 맨 앞에! "How much is it?"이에요.', better: 'How much is it?' }
      ],
      tip: '값을 물을 때는 "How much is it?"이라고 말해요.'
    },

    /* 돈 내기 */
    pay: {
      ok: [
        { re: /\bhere (?:you are|you go|it is|is)\b/ },
        { re: /\bi have (?:\d+|ten|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|a hundred)\b/ }
      ],
      bad: [
        { re: /^(?:money|fifty|50|50 baht|fifty baht)$/, tip: '숫자나 단어만 말하지 말고 "Here you are. I have 50 baht."처럼 문장으로 말해요.', better: 'Here you are. I have 50 baht.' }
      ],
      tip: '물건을 건넬 때는 "Here you are. I have 50 baht."라고 말해요.'
    },

    /* 누구 차례인지 */
    turn: {
      ok: [
        { re: /\b(?:it is|it\'s|that is) (?:my|our) turn\b/, ko: function () { return '내 차례예요.'; } },
        { re: /\b(?:my|our) turn\b/, ko: function () { return '내 차례예요.'; } },
        { re: /\bpass me the ball\b|\bplease pass\b/ }
      ],
      bad: [
        { re: /^(?:me|i)$/, tip: '한 단어보다 "It\'s my turn!" 한 문장으로 말해 보세요.', better: "It's my turn!" }
      ],
      tip: '차례를 말할 때는 "It\'s my turn!"이라고 해요.'
    },

    /* 공 받기·패스 */
    pass: {
      ok: [
        { re: /\b(?:pass|throw|give|kick) (?:it|me|the ball|him|her)\b/ },
        { re: /\bto me\b/ },
        { re: /\bhere it goes\b|\bhere comes the ball\b/ },
        { re: /\bi am ready\b/ }
      ],
      bad: [
        { re: /^(?:yes|ball|ready)$/, tip: '"Yes."만으로는 준비된 느낌이 부족해요. "Yes, I\'m ready! Pass it to me!"라고 말해요.', better: "Yes, I'm ready! Pass it to me!" }
      ],
      tip: '공을 받을 때는 "Yes, I\'m ready! Pass it to me!"라고 말해요.'
    },

    /* 친구 칭찬하기 */
    cheer: {
      ok: [
        { re: /\b(?:good job|well done|nice shot|nice pass|great job|good game|way to go|you did it|so good|you are good)\b/ },
        { re: /\b(?:great|awesome|amazing|wonderful|bravo|nice|cool)\b/ }
      ],
      tip: '친구가 잘했을 때는 "Good job! Nice shot!"이라고 칭찬해요.'
    },

    /* 장소·길 묻기 */
    where: {
      ok: [
        { re: /\bwhere (?:is|are|can i find|do i find|should i go|are we going|do we go)\b/ }
      ],
      bad: [
        { re: /^where\b.*\b(?:aquarium|room|book|books|museum)\s*$/, tip: '"Where is ~?"처럼 is를 꼭 넣어요.', better: 'Where is the aquarium room?' }
      ],
      tip: '길이나 장소를 물을 때는 "Where is ~?" 또는 "Where can I find ~?"라고 해요.'
    },

    /* 반납 날짜 */
    due: {
      ok: [
        { re: /\bwhen is (?:it|this book|the book) due\b/ },
        { re: /\bwhen (?:should|do|can) i (?:return|bring|give)\b/ },
        { re: /\bdue\b/ }
      ],
      tip: '반납 날짜를 물을 때는 "When is it due?"라고 해요.'
    },

    /* 도서관에서 조용히 */
    quiet: {
      ok: [
        { re: /\b(?:be|keep|should be) quiet\b/ },
        { re: /^sh(?:h|ush)+$|^shh\b|\bshush\b/ },
        { re: /\b(?:no talking|speak quietly|lower your voice)\b/ }
      ],
      tip: '도서관에서는 "Shh! We should be quiet."라고 작게 말해요.'
    },

    /* 몇 시인지 */
    time: {
      ok: [
        { re: /\bwhat time (?:is it|is it now|should we meet|do we meet)\b/ },
        { re: /\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d+)\s*o'?clock\b/ },
        { re: /\bmeet at\b|\bwe should meet\b/ }
      ],
      bad: [
        { re: /\bwhat time now\b/, tip: '시간을 물을 때는 "What time is it?"이에요. is it을 꼭 넣어요.', better: 'What time is it?' }
      ],
      tip: '시간을 물을 때는 "What time is it?"이라고 해요.'
    },

    /* 사진 찍어도 되는지 */
    photo: {
      ok: [
        { re: /\b(?:can|could|may) i (?:take|have|get) a (?:photo|picture|selfie)\b/ },
        { re: /\btake a (?:photo|picture|selfie)\b/ }
      ],
      bad: [
        { re: /^(?:camera|photo|picture)$/, tip: '"Can I take a picture?"처럼 문장으로 물어보세요.', better: 'Can I take a picture?' }
      ],
      tip: '사진을 찍어도 되는지 물을 때는 "Can I take a picture?"라고 해요.'
    },

    /* 제일 좋았던 것 */
    favorite: {
      ko: function (m) {
        var t = String(m[1] || '').toLowerCase(), out = [];
        if (/dinosaur/.test(t)) out.push('공룡');
        if (/aquarium|fish/.test(t)) out.push('수족관');
        if (/museum/.test(t)) out.push('박물관');
        if (/robot/.test(t)) out.push('로봇');
        if (/lunch|picnic/.test(t)) out.push('점심');
        if (!out.length) return '그것을 정말 좋아했어요.';
        return '나는 ' + out.map(function (w) { return josa(w, '을', '를'); }).join(', ') + ' 가장 좋아했어요.';
      },
      ok: [
        { re: /\bmy favorite (?:part|thing|place) (?:is|was) (.+)/ },
        { re: /^i (?:really )?(?:loved|liked|enjoyed|like|love) (.+)/ }
      ],
      tip: '좋았던 것을 말할 때는 "I loved ~!" 또는 "It was amazing!"이라고 해요.'
    }
  };

  /* ---------- 어느 질문에나 나오는 흔한 문법 실수 ---------- */
  var GRAMMAR = [
    { re: /\bi (?:go |come )?from [a-z]/, tip: '"from" 앞에는 be동사가 필요해요. "I am from Korea."', better: "I'm from Korea." },
    { re: /\bi have [a-z0-9]+ years?\b/, tip: '나이는 have가 아니라 be동사로 말해요. "I\'m nine years old."', better: "I'm nine years old." },
    { re: /\bi am (?:very )?like\b/, tip: '"I am like"가 아니라 "I like"예요.', better: 'I like swimming.' },
    { re: /\bwhat (?:means|is mean|is meaning)\b/, tip: '뜻을 물을 때는 "What does it mean?"이에요.', better: 'What does it mean?' },
    { re: /\bmy (?:head|leg|arm|stomach|tummy|throat) (?:is )?(?:hurt|pain|paining|ache)\b/, tip: '"My head hurts."처럼 hurt에 s를 붙여요.', better: 'My head hurts.' },
    { re: /\bi (?:am|have) (?:a |an )?allerg(?:y|ies)\b/, tip: '알레르기는 형용사 allergic을 써요. "I am allergic to peanuts."', better: "I'm allergic to peanuts." },
    { re: /\bi am agree\b/, tip: '"I agree."가 맞아요. agree는 동사라서 am을 쓰지 않아요.', better: 'I agree.' },
    { re: /\bit (?:very|too) (?:spicy|hot|good|delicious|big|small|easy|hard)\b/, tip: 'be동사를 빠뜨렸어요. "It is very spicy."처럼 is를 넣어요.', better: 'It is a little spicy, but delicious.' },
    { re: /\byou are (?:okay|all right)\b/, tip: '물어볼 때는 "Are you okay?"처럼 be동사를 앞에 둬요.', better: 'Are you okay?' },
    { re: /\bhow old you are\b/, tip: '"How old are you?"처럼 be동사가 앞에 와요.', better: 'How old are you?' },
    { re: /\bi want (?:go )?(?:to )?(?:the )?(?:toilet|restroom|bathroom)\b/, tip: '"I want toilet."은 어색해요. "May I go to the restroom?"이 정확해요.', better: 'May I go to the restroom, please?' },
    { re: /\bi like (?:play|swim|draw|read|run|sing|dance|eat|cook|jump|ride|watch|listen|paint|write)\b/, tip: 'like 뒤에는 -ing를 써요. "I like playing soccer." ("I like to play soccer."도 돼요.)', better: 'I like playing soccer.' },
    { re: /\bi like (?:dog|cat|apple|banana|book|ball|cookie|car|bird|rabbit)\b/, tip: '셀 수 있는 것은 복수로! "I like dogs." 한 마리면 "I like a dog."', better: 'I like dogs.' },
    { re: /\bi no (?:have|like|know)\b|\bi not (?:have|like|know)\b/, tip: '부정은 "I don\'t + 동사"로 말해요. "I don\'t have a pencil."', better: "I don't have a pencil." }
  ];

  function tryBranches(list, norm) {
    if (!list) return null;
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      if (!b || !b.re) continue;
      var m = b.re.exec(norm);
      if (!m) continue;
      if (b.check && !b.check(m)) continue;
      return { branch: b, m: m };
    }
    return null;
  }

  function genOf(turn) {
    var g = turn.gen || {}, good = goodChoiceOf(turn);
    return {
      en: g.en || (good ? good.reply : ''),
      ko: g.ko || (good ? good.replyKo : ''),
      negEn: g.negEn || '',
      negKo: g.negKo || ''
    };
  }

  function goodVerdict(branch, turn, spec, m) {
    var g = genOf(turn), good = goodChoiceOf(turn);
    var neg = !!(branch && branch.neg);
    var xEn = '', xKo = '';
    if (m) {
      if (spec && spec.x) xEn = spec.x(m) || '';
      if (spec && spec.xKo) xKo = spec.xKo(m) || '';
      if (!xEn && m[1]) { xEn = cap(firstSeg(m[1])); xKo = xKo || xEn; }
    }
    var reply = (branch && branch.r) || (neg && g.negEn ? g.negEn : g.en) || (good ? good.reply : '');
    var replyKo = (branch && branch.rk) || (neg && g.negKo ? g.negKo : g.ko) || (good ? good.replyKo : '');
    var ko = '';
    if (branch && branch.ko) ko = branch.ko(m);
    else if (spec && spec.ko) ko = spec.ko(m);
    return {
      kind: 'good',
      reply: fillTpl(reply, xEn),
      replyKo: fillTpl(replyKo, xKo || xEn),
      ko: ko || ''
    };
  }

  function badVerdict(rule, turn) {
    var good = goodChoiceOf(turn);
    return {
      kind: 'retry',
      tip: rule.tip || '조금만 더! 아래 보기를 참고해서 다시 말해 볼까요?',
      better: rule.better || (good ? good.en : ''),
      betterKo: (good ? good.ko : '')
    };
  }

  /* 말한 문장을 판정합니다. good 이면 다음 대화로, retry 면 보기와 함께 힌트를 줍니다. */
  function evaluateUtterance(text, turn) {
    var norm = normalizeSpeech(text);
    var said = norm ? norm.split(' ') : [];
    if (!said.length) return { kind: 'unclear' };

    /* ① 보기 문장을 그대로 말했는지 (정확히 말하면 그 보기의 대답을 그대로 씀) */
    var legacy = judgeSpeech(text, turn);
    if ((legacy.kind === 'good' || legacy.kind === 'retry') && legacy.choice && legacy.score >= 0.86) {
      var ch = legacy.choice;
      if (ch.good) return { kind: 'good', reply: ch.reply, replyKo: ch.replyKo, ko: ch.ko || '' };
      return { kind: 'retry', tip: ch.tip, better: (goodChoiceOf(turn) || {}).en || '', betterKo: (goodChoiceOf(turn) || {}).ko || '' };
    }

    /* ② 질문의 패턴에 맞는 문장인지 */
    var spec = turn.pt && PATTERNS[turn.pt];
    if (spec) {
      if (spec.run) {
        var out = spec.run(norm, said, turn);
        if (out) {
          if (out.kind === 'good') {
            var g = genOf(turn);
            out.reply = out.reply || g.en;
            out.replyKo = out.replyKo || g.ko;
          }
          return out;
        }
      }
      var hit = tryBranches(spec.ok, norm);
      if (hit) return goodVerdict(hit.branch, turn, spec, hit.m);
      var miss = tryBranches(spec.bad, norm);
      if (miss) return badVerdict(miss.branch, turn);
    }

    /* ③ 어느 질문에나 나오는 흔한 문법 실수 */
    for (var i = 0; i < GRAMMAR.length; i++) {
      if (GRAMMAR[i].re.test(norm)) return badVerdict(GRAMMAR[i], turn);
    }

    /* ④ 한두 낱말만 말했을 때 */
    if (said.length <= 2) {
      var good2 = goodChoiceOf(turn);
      return {
        kind: 'retry',
        tip: (spec && spec.tip) || '한 단어보다 문장으로 말해 봐요. 아래 보기를 참고해도 좋아요.',
        better: good2 ? good2.en : '',
        betterKo: good2 ? good2.ko : ''
      };
    }

    return { kind: 'unclear' };
  }

  /* 개발 확인용: 말한 문장을 직접 넣어 판정해 볼 수 있게 열어 둡니다 (테스트에서만 씀) */
  window.PODI_EVAL = { evaluate: evaluateUtterance };

  function prettyHeard(text) {
    var t = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    if (!t) return '';
    t = t.charAt(0).toUpperCase() + t.slice(1);
    if (!/[.!?]$/.test(t)) t += '.';
    return t;
  }

  /* ---------- 음성 바 화면 ---------- */
  function vEl() {
    return {
      bar: $('#voiceBar'), btn: $('#micBtn'), status: $('#voiceStatus'),
      heard: $('#voiceHeard'), skip: $('#voiceSkip'), note: $('#voiceNote'), chip: $('#btnVoice')
    };
  }
  function voiceOn() { return voice.supported && state.settings.mic !== false; }

  function voiceStatusText() {
    if (!voice.supported) return '이 브라우저는 말 알아듣기를 지원하지 않아요';
    if (state.settings.mic === false) return '마이크가 꺼져 있어요 · 🎤 를 누르면 켜져요';
    if (voice.state === 'wait') return '포디가 말하고 있어요. 잠깐만 기다려요';
    if (voice.listening) return voice.interim ? '듣는 중…' : '듣고 있어요. 영어로 말해 봐요';
    if (voice.state === 'heard' && voice.heard) return '잘 들었어요';
    return voice.armed ? '🎤 를 눌러서 말해요' : '🎤 를 눌러 주세요 (한 번만 허용하면 계속 들어요)';
  }

  function paintVoice() {
    var e = vEl();
    if (!e.bar) return;
    var inDlg = !$('#view-dialogue').hidden && !!dlg.stage;
    e.bar.hidden = !inDlg;
    if (e.note) e.note.hidden = !inDlg;
    if (e.chip) e.chip.setAttribute('aria-pressed', voiceOn() ? 'true' : 'false');
    if (!inDlg) return;

    e.bar.classList.toggle('is-listening', !!voice.listening);
    e.bar.classList.toggle('is-heard', !voice.listening && !!voice.heard && voice.state === 'heard');
    e.bar.classList.toggle('is-off', !voiceOn());
    e.bar.classList.toggle('no-sr', !voice.supported);
    /* 마이크로 듣는 동안은 포디가 듣는 사람으로 */
    if (voice.listening) pipSet('podi', 'listen');
    if (e.status) e.status.textContent = voiceStatusText();
    if (e.heard) e.heard.textContent = voice.listening ? voice.interim : (voice.state === 'heard' ? voice.heard : '');
    if (e.btn) {
      e.btn.setAttribute('aria-label', voice.listening ? '듣는 중 · 눌러서 멈추기' : '마이크로 말하기');
    }
    if (e.note) {
      if (!voice.supported) {
        e.note.hidden = false;
        e.note.textContent = '마이크를 못 쓰는 브라우저예요. 보기(A·B·C)를 눌러서 그대로 이어가면 돼요.';
      } else if (!voiceOn()) {
        e.note.hidden = false;
        e.note.textContent = '보기를 눌러서 이어가도 돼요. 마이크 버튼을 누르면 다시 말로 대답할 수 있어요.';
      } else {
        e.note.hidden = true;
        e.note.textContent = '';
      }
    }
  }

  function clearVoiceTimer() {
    if (voice.timer) { clearTimeout(voice.timer); voice.timer = null; }
  }

  /* ---------- 스피커 → 마이크 순서 지키기 ---------- */
  /* 포디 말소리가 아직 나오고 있으면 마이크를 바로 켜지 않습니다.
     말이 끝난 뒤 약 0.45초를 기다려서, 폰 스피커 소리가 마이크에 잡히지 않게 해요. */
  var LISTEN_GUARD_MS = 460;
  function synthBusy() {
    try { return !!(synth && (synth.speaking || synth.pending)); } catch (e) { return false; }
  }

  function listenAfterSpeech() {
    if (!voiceOn() || !dlg.stage) return;
    var started = Date.now();
    clearVoiceTimer();
    (function tick() {
      voice.timer = null;
      if (!voiceOn() || $('#view-dialogue').hidden || voice.listening) return;
      if (dlg.phase !== 'ask' && dlg.phase !== 'retry') return;
      if (synthBusy() && (Date.now() - started) < 6000) { voice.timer = setTimeout(tick, 120); return; }
      voice.timer = setTimeout(function () {
        voice.timer = null;
        if (!voiceOn() || voice.listening) return;
        if (dlg.phase !== 'ask' && dlg.phase !== 'retry') return;
        startListen();
      }, LISTEN_GUARD_MS);
    })();
  }

  /* 두 번 못 알아들었으면 보기(한글 뜻 포함)를 저절로 펼칩니다 */
  function revealHelp() {
    if (!dlg.stage || $('#view-dialogue').hidden) return;
    if (dlg.phase !== 'ask') return;
    if (dlg.showChoices && dlg.koForce) return;
    dlg.showChoices = true;
    dlg.koForce = true;
    renderDialogue();
    paintVoice();
  }

  /* ---------- 인식기 ---------- */
  function ensureRec() {
    if (!SR) return null;
    if (voice.rec) return voice.rec;
    var rec = new SR();
    rec.lang = 'en-US';
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 3;

    rec.onstart = function () {
      voice.listening = true;
      voice.state = 'listening';
      voice.interim = '';
      voice.armed = true;
      try { localStorage.setItem(MIC_KEY, '1'); } catch (e) { /* 무시 */ }
      paintVoice();
    };

    rec.onresult = function (ev) {
      var interim = '', fin = '';
      for (var i = ev.resultIndex || 0; i < ev.results.length; i++) {
        var res = ev.results[i];
        var txt = res && res[0] ? res[0].transcript : '';
        if (res.isFinal) fin += (fin ? ' ' : '') + txt;
        else interim += (interim ? ' ' : '') + txt;
      }
      voice.interim = interim.trim();
      paintVoice();
      if (fin.trim()) {
        voice.done = true;
        voice.want = false;
        voice.interim = '';
        handleSpeech(fin);
      }
    };

    rec.onerror = function (ev) {
      var err = (ev && ev.error) || '';
      voice.listening = false;
      if (err === 'not-allowed' || err === 'service-not-allowed') {
        voice.armed = false;
        voice.want = false;
        voice.state = 'idle';
        paintVoice();   /* 상태 문구가 '눌러 주세요'로 바뀜 */
        toast('🎤 를 눌러 마이크를 허용해 주세요');
        return;
      }
      if (err === 'audio-capture') {
        voice.want = false;
        voice.state = 'idle';
        paintVoice();
        toast('마이크를 찾을 수 없어요. 기기 마이크를 확인해 주세요');
        return;
      }
      if (err === 'network') {
        voice.want = false;
        voice.state = 'idle';
        paintVoice();
        toast('인터넷이 약해서 목소리를 못 알아들었어요. 보기로 골라도 돼요');
        return;
      }
      if (err === 'aborted') { paintVoice(); return; }
      /* no-speech 등은 onend에서 다시 시도 */
      paintVoice();
    };

    rec.onend = function () {
      var wasListening = voice.listening;
      voice.listening = false;
      voice.interim = '';
      if (voice.want && !voice.done) {
        voice.silent++;
        if (voice.silent < 2) {
          clearVoiceTimer();
          voice.timer = setTimeout(function () {
            voice.timer = null;
            if (voice.want && !voice.listening) startListen(true);
          }, 460);
        } else {
          voice.want = false;
          voice.state = 'idle';
          revealHelp();   /* 두 번 못 알아들었으면 보기를 펼쳐요 */
          toast('말이 잘 안 들렸어요. 아래 보기를 눌러서 이어가도 돼요');
        }
      } else if (!wasListening) {
        /* 시작하지 못하고 바로 끝난 경우 */
        voice.want = false;
        voice.state = voice.state === 'heard' ? 'heard' : 'idle';
      }
      paintVoice();
    };

    voice.rec = rec;
    return rec;
  }

  function startListen(isRestart) {
    if (!voice.supported) { toast('이 브라우저는 말 알아듣기를 지원하지 않아요'); return; }
    if (state.settings.mic === false) { toast('마이크가 꺼져 있어요 · 위 🎤 로 켜 주세요'); return; }
    if (!dlg.stage || $('#view-dialogue').hidden) return;
    if (voice.listening) return;
    /* 포디 목소리가 아직 나오고 있으면 그것이 끝난 뒤에 듣기 시작해요 */
    if (synthBusy()) { listenAfterSpeech(); return; }
    var rec = ensureRec();
    if (!rec) return;
    if (!isRestart) { voice.silent = 0; voice.heard = ''; }
    voice.want = true;
    voice.done = false;
    voice.state = 'listening';
    clearVoiceTimer();
    try {
      rec.start();
    } catch (e) {
      /* 이미 켜져 있거나 바로 시작 못 한 경우 */
      voice.want = false;
      voice.state = 'idle';
    }
    paintVoice();
  }

  function stopListen() {
    voice.want = false;
    voice.done = false;
    clearVoiceTimer();
    try { if (voice.rec) voice.rec.abort(); } catch (e) { /* 무시 */ }
    voice.listening = false;
    voice.interim = '';
    if (voice.state === 'listening') voice.state = 'idle';
    paintVoice();
  }

  /* 마이크 권한을 미리 한 번 받아 둡니다(첫 제스처 안에서). */
  function primeMic() {
    if (!voice.supported || state.settings.mic === false || voice.armed) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    try {
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* 무시 */ }
        voice.armed = true;
        try { localStorage.setItem(MIC_KEY, '1'); } catch (e) { /* 무시 */ }
        paintVoice();
      }).catch(function () { /* 나중에 마이크 버튼으로 다시 시도 */ });
    } catch (e) { /* 무시 */ }
  }

  /* ---------- 말 알아들었을 때 ---------- */
  function handleSpeech(rawText) {
    if (!dlg.stage) return;
    if (dlg.phase !== 'ask' && dlg.phase !== 'retry') { paintVoice(); return; }
    var turn = dlg.stage.turns[dlg.turnIndex];
    if (!turn) return;

    voice.listening = false;
    voice.want = false;
    voice.heard = prettyHeard(rawText);
    voice.state = 'heard';

    var verdict = evaluateUtterance(rawText, turn);
    if (verdict.kind === 'good') goodFromVoice(turn, verdict, voice.heard);
    else retryFromVoice(turn, verdict, voice.heard);
  }

  function goodChoiceOf(turn) {
    for (var i = 0; i < turn.choices.length; i++) if (turn.choices[i].good) return turn.choices[i];
    return null;
  }

  function goodFromVoice(turn, v, heard) {
    dlg.phase = 'good';
    dlg.reply = v.reply;
    dlg.replyKo = v.replyKo;
    dlg.heard = heard;
    dlg.fromVoice = true;
    dlg.showChoices = false;
    dlg.koForce = false;
    dlg.history.push({ speaker: turn.speaker, npc: turn.npc, chosen: heard, chosenKo: v.ko || '' });
    sfxGood();
    bumpToday('talk', 0);
    clearAdvance();
    dlg.advanceTimer = setTimeout(advanceFromGood, 12000); /* 소리 콜백이 안 와도 멈추지 않게 */
    renderDialogue();
    voice.state = 'wait';
    paintVoice();
    speak(v.reply, function () {
      if (dlg.phase !== 'good') return;
      voice.state = 'idle';
      paintVoice();
      scheduleAdvance(1100);
    }, turn.speaker);
  }

  function retryFromVoice(turn, v, heard) {
    var good = goodChoiceOf(turn);
    dlg.phase = 'retry';
    dlg.heard = heard;
    dlg.fromVoice = true;
    dlg.tip = (v && v.tip) || '조금만 더! 아래 보기를 보고 하나 골라도 돼요.';
    dlg.better = (v && v.better) || (good ? good.en : '');
    dlg.betterKo = (v && v.betterKo) || (good ? good.ko : '');
    dlg.tries = (dlg.tries || 0) + 1;
    /* 못 알아들었거나 문법이 틀렸으면 보기를 바로 펼칩니다. 이때 한글 뜻은 항상 같이 보여 줘요. */
    dlg.showChoices = true;
    dlg.koForce = true;
    sfxSoft();
    renderDialogue();
    voice.state = 'wait';
    paintVoice();
    var say = dlg.better ? ('Try again. ' + dlg.better) : 'Let us try again.';
    speak(say, function () {
      if (dlg.phase !== 'retry') return;
      voice.state = 'idle';
      paintVoice();
      /* 스피커 소리가 마이크에 잡히지 않게 잠깐 쉬었다가 다시 듣기 */
      if (voiceOn() && dlg.tries < 3) listenAfterSpeech();
    }, 'podi');
  }

  /* ---------------------------------------------------------- 토스트 */
  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  /* ---------------------------------------------------------- 화면 전환 */
  var viewStack = ['home'];
  function show(name, push) {
    if (name !== 'dialogue') { stopListen(); clearAdvance(); }
    $('#view-home').hidden = name !== 'home';
    $('#view-dialogue').hidden = name !== 'dialogue';
    $('#view-match').hidden = name !== 'match';
    $('#view-quiz').hidden = name !== 'quiz';
    $('#view-passport').hidden = name !== 'passport';
    $('#btnBack').hidden = name === 'home';
    if (push !== false) viewStack.push(name);
    window.scrollTo(0, 0);
  }
  function goBack() {
    if (viewStack.length > 1) viewStack.pop();
    var prev = viewStack[viewStack.length - 1] || 'home';
    if (prev === 'dialogue' && !dlg.stage) prev = 'home';
    show(prev, false);
    if (prev === 'home') renderHome();
    if (prev === 'passport') renderPassport();
    if (prev === 'match') renderMatch();
    if (prev === 'quiz') renderQuiz();
  }

  /* ---------------------------------------------------------- 홈 */
  function weekDone() {
    var w = ws(), done = 0;
    for (var i = 0; i < WEEK.stages.length; i++) if (w.stages[WEEK.stages[i].id] && w.stages[WEEK.stages[i].id].done) done++;
    return done;
  }
  function allDone() {
    var w = ws();
    return weekDone() === WEEK.stages.length && w.match.done && w.quiz.done;
  }
  function stampCount() {
    var w = ws(), n = 0, k;
    for (k in w.badges) if (w.badges[k]) n++;
    return n;
  }

  function renderHome() {
    var w = ws();
    var doneN = weekDone(), total = WEEK.stages.length;

    $('#brandSub').textContent = '태국 국제학교 · ' + WEEK.label;
    $('#heroEyebrow').textContent = 'WEEK ' + WEEK.number + ' · ' + WEEK.title;
    $('#heroTitle').textContent = WEEK.title;
    $('#heroDesc').textContent = WEEK.intro;
    $('#heroGoal').textContent = WEEK.goal;
    $('#heroBar').style.width = Math.round((doneN / total) * 100) + '%';
    $('#heroMeter').textContent = doneN + ' / ' + total + ' 스테이지';

    var hs = $('#heroStamp');
    if (allDone()) {
      hs.classList.add('ribbon');
      hs.querySelector('.hero-stamp-text').innerHTML = 'WEEK ' + WEEK.number + '<br>COMPLETE';
    }

    /* 오늘의 3단계 */
    var talk = todayCount('talk'), mt = todayCount('match'), qz = todayCount('quiz');
    var todayData = [
      { done: talk > 0, title: '그림 대화 1개', sub: talk > 0 ? '오늘 ' + talk + '개 완료' : '그림 보고 골라 말하기' },
      { done: mt > 0, title: '짝맞추기 1판', sub: mt > 0 ? '오늘 ' + mt + '판 완료' : '표현 6쌍 맞추기' },
      { done: qz >= 3, title: '상황 퀴즈 3문제', sub: qz >= 3 ? '오늘 ' + qz + '문제 해결' : '오늘 ' + qz + ' / 3' }
    ];
    var tc = $('#todayCards');
    tc.innerHTML = '';
    todayData.forEach(function (d) {
      var c = el('div', 'today-card' + (d.done ? ' done' : ''));
      c.appendChild(el('div', 'tick', d.done ? '✓' : ''));
      var box = el('div');
      box.appendChild(el('b', null, esc(d.title)));
      box.appendChild(el('span', null, esc(d.sub)));
      c.appendChild(box);
      tc.appendChild(c);
    });

    /* 스테이지 */
    var grid = $('#stageGrid');
    grid.innerHTML = '';
    WEEK.stages.forEach(function (st) {
      var rec = w.stages[st.id] || {};
      var card = el('button', 'stage-card' + (rec.done ? ' done' : ''));
      card.type = 'button';
      card.innerHTML =
        '<div class="stage-thumb">' +
          '<span class="stage-no">' + st.no + '</span>' +
          (rec.done ? '<span class="stage-done-mark">완료 ✓</span>' : '') +
          '<img src="' + esc(st.image) + '" alt="' + esc(st.title) + ' 그림" loading="lazy">' +
        '</div>' +
        '<div class="stage-body">' +
          '<span class="stage-place">' + esc(st.emoji + ' ' + st.place) + '</span>' +
          '<span class="stage-name">' + esc(st.title) + '</span>' +
          '<span class="stage-en">' + esc(st.titleEn) + '</span>' +
          '<span class="stage-learn">' + esc(st.learn.join(' · ')) + '</span>' +
        '</div>';
      card.addEventListener('click', function () { openStage(st.id); });
      grid.appendChild(card);
    });

    /* 미니 카드 상태 */
    $('#matchSub').textContent = w.match.done
      ? '모두 완료 · 스탬프 받았어요'
      : (w.match.roundsDone ? w.match.roundsDone + ' / ' + WEEK.matchRounds + '판 완료' : '영어 ↔ 한글 카드');
    var solvedN = Object.keys(w.quiz.solved).length;
    $('#quizSub').textContent = w.quiz.done ? '모두 완료 · 스탬프 받았어요' : solvedN + ' / ' + WEEK.quiz.length + '문제 해결';
    $('#passportSub').textContent = '모은 스탬프 ' + stampCount() + '개';
    $('#builtDate').textContent = '2026.12.15';
  }

  /* ---------------------------------------------------------- 대화 퀘스트 */
  var dlg = { stage: null, turnIndex: 0, phase: 'ask', history: [], tries: 0, heard: '', fromVoice: false, showChoices: false, koForce: false, advanceTimer: null };

  function clearAdvance() {
    if (dlg.advanceTimer) { clearTimeout(dlg.advanceTimer); dlg.advanceTimer = null; }
  }
  function scheduleAdvance(ms) {
    clearAdvance();
    dlg.advanceTimer = setTimeout(function () {
      dlg.advanceTimer = null;
      advanceFromGood();
    }, ms);
  }
  function advanceFromGood() {
    clearAdvance();
    if (!dlg.stage || $('#view-dialogue').hidden) return;
    if (dlg.phase !== 'good') return;
    var isLast = dlg.turnIndex >= dlg.stage.turns.length - 1;
    if (isLast) { completeStage(); return; }
    dlg.turnIndex++;
    dlg.phase = 'ask';
    dlg.heard = '';
    dlg.fromVoice = false;
    dlg.tries = 0;
    dlg.showChoices = false;
    dlg.koForce = false;
    voice.heard = '';
    voice.state = 'idle';
    voice.silent = 0;
    renderDialogue();
    paintVoice();
    speakCurrentNpc();
  }

  function openStage(stageId) {
    var st = null;
    for (var i = 0; i < WEEK.stages.length; i++) if (WEEK.stages[i].id === stageId) st = WEEK.stages[i];
    if (!st) return;
    stopListen();
    clearAdvance();
    dlg = { stage: st, turnIndex: 0, phase: 'ask', history: [], tries: 0, heard: '', fromVoice: false, showChoices: false, koForce: false, advanceTimer: null };
    voice.heard = ''; voice.state = 'idle'; voice.silent = 0;
    $('#dlgImg').src = st.image;
    $('#dlgImg').alt = st.title + ' 그림';
    $('#dlgPlace').textContent = st.emoji + ' ' + st.place;
    $('#dlgScene').textContent = st.scene;
    $('#dlgTitle').textContent = st.no + '. ' + st.title;
    renderDialogue();
    show('dialogue');
    paintVoice();
    speakCurrentNpc();
    primeMic();   /* 그림을 고른 이 순간에 마이크 권한을 미리 받아 둡니다 */
  }

  /* 포디(상대)가 말을 끝내면 바로 마이크를 켭니다 → 아이가 말로 대답 */
  function speakCurrentNpc() {
    var turn = dlg.stage && dlg.stage.turns[dlg.turnIndex];
    if (!turn) return;
    voice.state = 'wait';
    paintVoice();
    if (state.settings.auto === false) { afterNpcSpeech(); return; }
    speak(turn.npc, afterNpcSpeech, turn.speaker);
  }

  function afterNpcSpeech() {
    if (!dlg.stage || $('#view-dialogue').hidden) return;
    if (dlg.phase !== 'ask') return;
    voice.state = 'idle';
    paintVoice();
    if (!voiceOn()) return;
    if (voice.armed) {
      voice.silent = 0;
      listenAfterSpeech();
    } else {
      var e = vEl();
      if (e.btn) {
        e.btn.classList.add('nudge');
        setTimeout(function () { if (e.btn) e.btn.classList.remove('nudge'); }, 2000);
      }
    }
  }

  function npcBubble(turn) {
    var b = el('div', 'bubble');
    b.innerHTML =
      '<div class="av">' + esc(turn.avatar) + '</div>' +
      '<div class="body">' +
        '<div class="who">' + esc(turn.speaker) + '</div>' +
        '<div class="en">' + esc(turn.npc) + '</div>' +
        (state.settings.ko ? '<div class="ko">' + esc(turn.npcKo) + '</div>' : '') +
      '</div>';
    var sp = el('button', 'speak-btn', '🔊');
    sp.type = 'button';
    sp.setAttribute('aria-label', '다시 듣기');
    sp.addEventListener('click', function () { speak(turn.npc, null, turn.speaker); });
    b.insertBefore(sp, b.querySelector('.body'));
    return b;
  }

  function meLine(en, ko, fromVoice) {
    var d = el('div', 'me-line' + (fromVoice ? ' from-voice' : ''));
    d.innerHTML = '<div class="ml-body">' +
      (fromVoice ? '<div class="ml-label">🎤 들은 말</div>' : '') +
      '<div class="en">' + esc(en) + '</div>' +
      (state.settings.ko && ko ? '<div class="ko">' + esc(ko) + '</div>' : '') + '</div>';
    var sp = el('button', 'speak-btn', '🔊');
    sp.type = 'button';
    sp.setAttribute('aria-label', '다시 듣기');
    sp.addEventListener('click', function () { speak(en, null, 'podi'); });
    d.appendChild(sp);
    return d;
  }

  /* 도와주는 보기 카드 : 한글 뜻을 항상 같이 보여 줍니다 (위 한글 단추와 상관없이) */
  function helpChoices(turn, forceKo) {
    var box = el('div', 'help-choices' + (forceKo ? ' force-ko' : ''));
    var head = el('div', 'hc-head');
    head.innerHTML = '<b>이렇게 말해 볼까요?</b><span>뜻을 보고 하나를 눌러도 다음으로 넘어가요</span>';
    box.appendChild(head);
    var wrap = el('div', 'choices');
    var labels = ['A', 'B', 'C', 'D'];
    turn.choices.forEach(function (ch, i) {
      var b = el('button', 'choice' + (ch.good ? ' good' : ''));
      b.type = 'button';
      b.innerHTML =
        '<span class="k">' + labels[i] + '</span>' +
        '<span class="t"><span class="en">' + esc(ch.en) + '</span>' +
        ((forceKo || state.settings.ko) ? '<span class="ko">' + esc(ch.ko) + '</span>' : '') + '</span>' +
        '<span class="speak-btn" role="button" aria-label="듣기">🔊</span>';
      b.querySelector('.speak-btn').addEventListener('click', function (ev) {
        ev.stopPropagation();
        speak(ch.en, null, 'podi');
      });
      b.addEventListener('click', function () { choose(turn, ch, false); });
      wrap.appendChild(b);
    });
    box.appendChild(wrap);
    return box;
  }

  function renderDialogue() {
    var st = dlg.stage;
    if (!st) return;
    var turn = st.turns[dlg.turnIndex];
    var dots = $('#dlgDots');
    dots.innerHTML = '';
    st.turns.forEach(function (t, i) {
      var d = el('i', i === dlg.turnIndex ? 'now' : (i < dlg.turnIndex ? 'on' : ''));
      dots.appendChild(d);
    });

    var log = $('#dlgLog');
    log.innerHTML = '';
    var acts = $('#dlgActions');
    acts.innerHTML = '';

    /* 지난 대화 흐림 처리 (최근 1개만) */
    var lastMini = dlg.history[dlg.history.length - 1];
    if (lastMini) {
      var m = el('div', 'log-mini');
      m.innerHTML =
        '<div class="b">' + esc(lastMini.speaker + ': ' + lastMini.npc) + '</div>' +
        '<div class="b me">' + esc(lastMini.chosen) + '</div>';
      log.appendChild(m);
    }

    log.appendChild(npcBubble(turn));

    if (dlg.phase === 'good') {
      var last = dlg.history[dlg.history.length - 1];
      log.appendChild(meLine(last.chosen, last.chosenKo, !!dlg.fromVoice));
      var rep = el('div', 'bubble');
      rep.innerHTML =
        '<div class="av">' + esc(turn.avatar) + '</div>' +
        '<div class="body" style="background:#F2FCF7;border-color:#BFEBD6;">' +
          '<div class="who">' + esc(turn.speaker) + '</div>' +
          '<div class="en">' + esc(dlg.reply) + '</div>' +
          (state.settings.ko ? '<div class="ko">' + esc(dlg.replyKo) + '</div>' : '') +
        '</div>';
      var sp = el('button', 'speak-btn', '🔊');
      sp.type = 'button';
      sp.setAttribute('aria-label', '다시 듣기');
      sp.addEventListener('click', function () { speak(dlg.reply, null, turn.speaker); });
      rep.insertBefore(sp, rep.querySelector('.body'));
      log.appendChild(rep);

      var isLast = dlg.turnIndex >= st.turns.length - 1;
      var next = el('button', 'btn btn-primary btn-wide', isLast ? '스테이지 마치기 →' : '지금 바로 다음 대화 →');
      next.type = 'button';
      next.addEventListener('click', function () {
        clearAdvance();
        if (isLast) completeStage();
        else advanceFromGood();
      });
      acts.appendChild(next);
      if (!isLast) acts.appendChild(el('p', 'auto-note', '포디 말이 끝나면 다음 대화로 저절로 넘어가요'));
      else acts.appendChild(el('p', 'auto-note', '잠시 뒤 스탬프를 찍을게요'));
    } else if (dlg.phase === 'retry') {
      if (dlg.heard) {
        var hl = el('div', 'heard-line');
        hl.innerHTML = '<span class="hl-label">🎤 들은 말</span><span class="hl-text">' + esc(dlg.heard) + '</span>';
        log.appendChild(hl);
      }
      var fb = el('div', 'feedback');
      fb.innerHTML =
        '<div class="fb-top">💡 괜찮아, 이렇게 말하면 더 좋아!</div>' +
        '<div class="fb-tip">' + esc(dlg.tip) + '</div>' +
        '<div class="fb-better"><b>' + esc(dlg.better) + '</b></div>';
      var listen = el('button', 'speak-btn', '🔊');
      listen.type = 'button';
      listen.setAttribute('aria-label', '좋은 표현 듣기');
      listen.addEventListener('click', function () { speak(dlg.better, null, 'podi'); });
      fb.querySelector('.fb-better').appendChild(listen);
      acts.appendChild(fb);

      /* 도와주는 보기: 한글 뜻을 항상 같이 보여 줘서 아이가 바로 고르고 넘어갈 수 있어요 */
      acts.appendChild(helpChoices(turn, true));

      if (voiceOn()) {
        var againMic = el('button', 'btn btn-primary btn-wide', '🎤 다시 말해 볼래요');
        againMic.type = 'button';
        againMic.addEventListener('click', function () { startListen(); });
        acts.appendChild(againMic);
      }

      var sayIt = el('button', 'btn btn-ghost btn-wide', '이렇게 말하고 넘어가기');
      sayIt.type = 'button';
      sayIt.addEventListener('click', function () {
        var good = null;
        for (var i = 0; i < turn.choices.length; i++) if (turn.choices[i].good) good = turn.choices[i];
        choose(turn, good, true);
      });
      acts.appendChild(sayIt);
    } else {
      var voiceMode = voiceOn();
      if (voiceMode) {
        var hint = el('div', 'ask-hint');
        hint.innerHTML = '<span class="ah-emoji">🎤</span><span>영어로 대답해 보세요</span>' +
          (dlg.heard ? '<b class="ah-heard">' + esc(dlg.heard) + '</b>' : '');
        acts.appendChild(hint);
      }
      var showCh = !voiceMode || dlg.showChoices;
      if (showCh) acts.appendChild(helpChoices(turn, dlg.koForce));
      if (voiceMode) {
        var tgl = el('button', 'btn btn-ghost btn-wide pick-toggle', dlg.showChoices ? '🙈 보기 접기' : '👀 보기에서 골라도 돼요');
        tgl.type = 'button';
        tgl.addEventListener('click', function () {
          dlg.showChoices = !dlg.showChoices;
          dlg.koForce = false;
          renderDialogue();
          paintVoice();
        });
        acts.appendChild(tgl);
      }
    }

    /* 지금 말하는 사람을 그림 위 작은 화상창(PiP)에 보여 줍니다 */
    if (dlg.phase === 'ask' && voiceOn()) pipSet('podi', 'listen');  /* 아이가 말할 차례 */
    else if (dlg.phase === 'ask') pipSet(turn.speaker, 'idle');
    else if (dlg.phase === 'good') pipSet(turn.speaker, 'idle');
    else pipSet('podi', 'idle');

    /* 마지막 말풍선이 보이게 (음성 바에 가리지 않게) */
    var panel = document.querySelector('.dlg-panel');
    var panelScrolls = !!(panel && panel.scrollHeight > panel.clientHeight + 2);
    if (dlg.phase === 'ask') {
      if (panelScrolls) panel.scrollTop = 0;
    } else {
      var fb = document.querySelector('#dlgActions .feedback');
      var hc = document.querySelector('#dlgActions .help-choices');
      var target = hc || fb || $('#dlgActions');
      try { target.scrollIntoView({ block: 'center', inline: 'nearest' }); } catch (e) { /* 무시 */ }
      var barBox = document.querySelector('.voice-bar');
      var limit = (barBox && !barBox.hidden) ? barBox.getBoundingClientRect().top : window.innerHeight;
      var tRect = target.getBoundingClientRect();
      var over = tRect.bottom - (limit - 8);
      if (over > 0) { if (panelScrolls) panel.scrollTop += over; else window.scrollBy(0, over); }
      var topLimit = ((document.querySelector('.topbar') || {}).offsetHeight || 0) + 8;
      var tRect2 = target.getBoundingClientRect();
      if (tRect2.top < topLimit) {
        var back = topLimit - tRect2.top;
        if (panelScrolls) panel.scrollTop -= back; else window.scrollBy(0, -back);
      }
    }
  }

  function choose(turn, ch, forced) {
    if (!ch) return;
    stopListen();
    clearAdvance();
    if (ch.good) {
      dlg.phase = 'good';
      dlg.reply = ch.reply;
      dlg.replyKo = ch.replyKo;
      dlg.heard = '';
      dlg.fromVoice = false;
      dlg.showChoices = false;
      dlg.koForce = false;
      dlg.history.push({
        speaker: turn.speaker, npc: turn.npc, chosen: ch.en, chosenKo: ch.ko
      });
      sfxGood();
      bumpToday('talk', 0);
      renderDialogue();
      voice.state = 'wait';
      paintVoice();
      dlg.advanceTimer = setTimeout(advanceFromGood, 14000); /* 소리 콜백이 안 와도 멈추지 않게 */
      speak(ch.en, function () {
        if (dlg.phase !== 'good') return;
        speak(ch.reply, function () {
          if (dlg.phase !== 'good') return;
          voice.state = 'idle';
          paintVoice();
          scheduleAdvance(1100);
        }, turn.speaker);
      }, 'podi');
    } else {
      dlg.phase = 'retry';
      dlg.tip = ch.tip;
      dlg.better = (function () {
        for (var i = 0; i < turn.choices.length; i++) if (turn.choices[i].good) return turn.choices[i].en;
        return '';
      })();
      dlg.betterKo = (function () {
        for (var i = 0; i < turn.choices.length; i++) if (turn.choices[i].good) return turn.choices[i].ko;
        return '';
      })();
      dlg.heard = '';
      dlg.fromVoice = false;
      dlg.showChoices = true;
      dlg.koForce = true;
      sfxSoft();
      if (!forced) speak(ch.en, null, 'podi');
      renderDialogue();
      paintVoice();
    }
  }

  function completeStage() {
    stopListen();
    clearAdvance();
    var st = dlg.stage, w = ws();
    var already = w.stages[st.id] && w.stages[st.id].done;
    w.stages[st.id] = { done: true, at: todayStr(), plays: ((w.stages[st.id] && w.stages[st.id].plays) || 0) + 1 };
    w.badges['b' + st.no] = todayStr();
    bumpToday('talk', 1);
    save();
    sfxStamp();

    var nextStage = null;
    for (var i = 0; i < WEEK.stages.length; i++) {
      if (WEEK.stages[i].no === st.no + 1) nextStage = WEEK.stages[i];
    }
    var acts = [];
    if (nextStage) {
      acts.push({
        label: '다음 스테이지 · ' + nextStage.title + ' →', cls: 'btn-primary', fn: function () {
          closeCelebrate();
          openStage(nextStage.id);
        }
      });
    } else {
      acts.push({
        label: '표현 짝맞추기 하러 가기 →', cls: 'btn-primary', fn: function () {
          closeCelebrate();
          startMatch();
        }
      });
    }
    acts.push({ label: '여권에 스탬프 보기', cls: 'btn-ghost', fn: function () { closeCelebrate(); renderPassport(); show('passport'); } });
    acts.push({ label: '홈으로', cls: 'btn-ghost', fn: function () { closeCelebrate(); show('home'); renderHome(); } });

    celebrate({
      stamp: 'STAMP ' + st.no,
      title: already ? '또 해냈어요! ' + st.emoji : '스테이지 ' + st.no + ' 클리어! ' + st.emoji,
      desc: (already ? '다시 해도 스탬프는 그대로예요. ' : '') + st.title + ' — ' + st.learn.join(' · '),
      actions: acts
    });
    maybeWeekComplete();
  }

  /* ---------------------------------------------------------- 축하 */
  function celebrate(opt) {
    var c = $('#celebrate');
    c.hidden = false;
    $('#celebrateStamp').textContent = opt.stamp || 'STAMP';
    $('#celebrateTitle').textContent = opt.title;
    $('#celebrateDesc').textContent = opt.desc || '';
    var box = $('#celebrateActions');
    box.innerHTML = '';
    (opt.actions || []).forEach(function (a) {
      var b = el('button', 'btn ' + (a.cls || 'btn-ghost') + ' btn-wide', esc(a.label));
      b.type = 'button';
      b.addEventListener('click', a.fn);
      box.appendChild(b);
    });
    confetti();
  }
  function closeCelebrate() { $('#celebrate').hidden = true; }

  function confetti() {
    var colors = ['#FFC94A', '#FF7A59', '#4FC6A0', '#4EA8DE', '#9B8CFF', '#FFE9A8'];
    for (var i = 0; i < 26; i++) {
      (function (i) {
        var p = el('div', 'confetti');
        p.style.left = Math.random() * 100 + 'vw';
        p.style.background = colors[i % colors.length];
        p.style.animationDuration = (1.6 + Math.random() * 1.4) + 's';
        p.style.animationDelay = (Math.random() * 0.5) + 's';
        p.style.opacity = 0.9;
        document.body.appendChild(p);
        setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 3600);
      })(i);
    }
  }

  /* ---------------------------------------------------------- 짝맞추기 */
  var match = { round: 0, cards: [], sel: null, matched: 0 };

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function startMatch() {
    var w = ws();
    match.round = Math.min(w.match.roundsDone, WEEK.matchRounds - 1);
    if (match.round < 0) match.round = 0;
    buildRound();
    show('match');
  }

  function roundPhrases(round) {
    var all = WEEK.phrases;
    var per = WEEK.matchPerRound;
    var start = (round * per) % all.length;
    var out = [];
    for (var i = 0; i < per; i++) out.push(all[(start + i) % all.length]);
    return out;
  }

  function buildRound() {
    var ps = roundPhrases(match.round);
    match.cards = ps;
    match.sel = null;
    match.matched = 0;

    var enCol = $('#matchEn'), koCol = $('#matchKo');
    enCol.innerHTML = ''; koCol.innerHTML = '';

    shuffle(ps).forEach(function (p) {
      var b = el('button', 'mcard en', esc(p.en));
      b.type = 'button';
      b.dataset.pid = p.id; b.dataset.side = 'en';
      b.addEventListener('click', function () { pickCard(b); });
      enCol.appendChild(b);
    });
    shuffle(ps).forEach(function (p) {
      var b = el('button', 'mcard ko', esc(p.ko));
      b.type = 'button';
      b.dataset.pid = p.id; b.dataset.side = 'ko';
      b.addEventListener('click', function () { pickCard(b); });
      koCol.appendChild(b);
    });

    $('#matchInfo').textContent = (match.round + 1) + '판 / ' + WEEK.matchRounds + ' · 영어 카드와 한글 카드를 짝지어요';
    $('#matchScore').textContent = '0 / ' + WEEK.matchPerRound;
    $('#matchFoot').innerHTML = '';
  }

  function pickCard(node) {
    if (node.classList.contains('matched')) return;
    var phrases = match.cards;
    if (!match.sel) {
      match.sel = node; node.classList.add('sel'); sfxSoft(); return;
    }
    if (match.sel === node) { node.classList.remove('sel'); match.sel = null; return; }
    if (match.sel.dataset.side === node.dataset.side) {
      match.sel.classList.remove('sel');
      match.sel = node; node.classList.add('sel'); sfxSoft(); return;
    }
    var a = match.sel, b = node;
    if (a.dataset.pid === b.dataset.pid) {
      a.classList.remove('sel');
      a.classList.add('matched'); b.classList.add('matched');
      match.sel = null; match.matched++;
      sfxGood();
      for (var i = 0; i < phrases.length; i++) if (phrases[i].id === a.dataset.pid) speak(phrases[i].en, null, 'podi');
      $('#matchScore').textContent = match.matched + ' / ' + WEEK.matchPerRound;
      if (match.matched >= match.cards.length) finishRound();
    } else {
      a.classList.add('shake'); b.classList.add('shake');
      a.classList.remove('sel');
      setTimeout(function () { a.classList.remove('shake'); b.classList.remove('shake'); }, 380);
      match.sel = null;
      sfxSoft();
    }
  }

  function finishRound() {
    var w = ws();
    var isLast = match.round >= WEEK.matchRounds - 1;
    w.match.roundsDone = Math.max(w.match.roundsDone, match.round + 1);
    w.match.lastAt = todayStr();
    bumpToday('match', 1);
    if (isLast) {
      w.match.done = true;
      w.badges.b6 = todayStr();
    }
    save();
    sfxStamp();

    var foot = $('#matchFoot');
    foot.innerHTML = '';
    if (isLast) {
      var b1 = el('button', 'btn btn-primary', '여권에 스탬프 보기 🛂');
      b1.type = 'button';
      b1.addEventListener('click', function () { renderPassport(); show('passport'); });
      var b2 = el('button', 'btn btn-ghost', '상황 퀴즈 하러 가기 🎯');
      b2.type = 'button';
      b2.addEventListener('click', function () { startQuiz(); });
      foot.appendChild(b1); foot.appendChild(b2);
      celebrate({
        stamp: 'PHRASE MATCH',
        title: '표현 마스터! 🧩',
        desc: '이번 주 표현 ' + WEEK.phrases.length + '개를 모두 짝지었어요. 이제 입에서 바로 나올 거예요.',
        actions: [
          { label: '상황 퀴즈 하러 가기 →', cls: 'btn-primary', fn: function () { closeCelebrate(); startQuiz(); } },
          { label: '여권 보기', cls: 'btn-ghost', fn: function () { closeCelebrate(); renderPassport(); show('passport'); } },
          { label: '홈으로', cls: 'btn-ghost', fn: function () { closeCelebrate(); show('home'); renderHome(); } }
        ]
      });
      maybeWeekComplete();
    } else {
      var nb = el('button', 'btn btn-primary', '다음 판 (' + (match.round + 2) + '판 / ' + WEEK.matchRounds + ') →');
      nb.type = 'button';
      nb.addEventListener('click', function () { match.round++; buildRound(); });
      foot.appendChild(nb);
      toast('한 판 완료! 다음 판으로 넘어가 볼까요?');
    }
  }

  /* ---------------------------------------------------------- 상황 퀴즈 */
  var quiz = { i: 0, locked: false };

  function startQuiz() {
    var w = ws();
    quiz.i = 0;
    /* 아직 안 푼 문제부터 */
    var firstUnsolved = -1;
    for (var i = 0; i < WEEK.quiz.length; i++) {
      if (!w.quiz.solved[WEEK.quiz[i].id]) { firstUnsolved = i; break; }
    }
    quiz.i = firstUnsolved === -1 ? 0 : firstUnsolved;
    quiz.locked = false;
    renderQuiz();
    show('quiz');
  }

  function renderQuiz() {
    var w = ws();
    var q = WEEK.quiz[quiz.i];
    if (!q) { startQuiz(); return; }
    quiz.locked = false;

    var solvedN = Object.keys(w.quiz.solved).length;
    $('#quizInfo').textContent = (quiz.i + 1) + ' / ' + WEEK.quiz.length + ' · 이럴 땐 뭐라고 할까?';
    $('#quizScore').textContent = '해결 ' + solvedN + ' / ' + WEEK.quiz.length;
    $('#quizSituation').textContent = q.situation;
    $('#quizAsk').textContent = '뭐라고 말할까?';

    var fb = $('#quizFeedback');
    fb.hidden = true; fb.textContent = ''; fb.className = 'quiz-feedback';
    $('#quizFoot').innerHTML = '';

    var box = $('#quizOptions');
    box.innerHTML = '';
    var labels = ['A', 'B', 'C', 'D'];
    q.options.forEach(function (opt, i) {
      var b = el('button', 'qopt');
      b.type = 'button';
      b.innerHTML = '<span class="k">' + labels[i] + '</span><span class="t">' + esc(opt) + '</span>' +
        '<span class="speak-btn" role="button" aria-label="듣기">🔊</span>';
      b.querySelector('.speak-btn').addEventListener('click', function (ev) { ev.stopPropagation(); speak(opt, null, 'podi'); });
      b.addEventListener('click', function () { answerQuiz(b, i, q); });
      box.appendChild(b);
    });
  }

  function answerQuiz(node, idx, q) {
    if (quiz.locked) return;
    if (idx === q.answer) {
      quiz.locked = true;
      node.classList.add('right');
      sfxGood();
      speak(q.options[q.answer], null, 'podi');
      var fb = $('#quizFeedback');
      fb.hidden = false;
      fb.className = 'quiz-feedback ok';
      fb.innerHTML = '✅ 정답! <b>' + esc(q.options[q.answer]) + '</b><br><span style="font-weight:600">' + esc(q.hint) + '</span>';

      var w = ws();
      w.quiz.solved[q.id] = todayStr();
      bumpToday('quiz', 1);
      var solvedN = Object.keys(w.quiz.solved).length;
      $('#quizScore').textContent = '해결 ' + solvedN + ' / ' + WEEK.quiz.length;

      if (solvedN >= WEEK.quiz.length && !w.quiz.done) {
        w.quiz.done = true;
        w.quiz.lastAt = todayStr();
        w.badges.b7 = todayStr();
      }
      save();

      var foot = $('#quizFoot');
      foot.innerHTML = '';
      var allSolved = solvedN >= WEEK.quiz.length;
      var nb = el('button', 'btn btn-primary', allSolved ? '여권에 스탬프 보기 🛂' : '다음 문제 →');
      nb.type = 'button';
      nb.addEventListener('click', function () {
        if (allSolved) {
          renderPassport(); show('passport');
          celebrate({
            stamp: 'QUIZ CLEAR',
            title: '상황 해결사! 🎯',
            desc: '10가지 상황에서 할 말을 모두 찾았어요. 이제 진짜 교실에서도 할 수 있어요.',
            actions: [
              { label: '여권 보기 🛂', cls: 'btn-primary', fn: function () { closeCelebrate(); renderPassport(); show('passport'); } },
              { label: '홈으로', cls: 'btn-ghost', fn: function () { closeCelebrate(); show('home'); renderHome(); } }
            ]
          });
          maybeWeekComplete();
        } else {
          quiz.i++;
          if (quiz.i >= WEEK.quiz.length) quiz.i = 0;
          renderQuiz();
        }
      });
      foot.appendChild(nb);
    } else {
      node.classList.add('wrong', 'shake');
      setTimeout(function () { node.classList.remove('shake'); }, 380);
      sfxSoft();
      var f2 = $('#quizFeedback');
      f2.hidden = false;
      f2.className = 'quiz-feedback';
      f2.innerHTML = '💡 아쉬워! 다시 생각해 봐요.<br><span style="font-weight:600">' + esc(q.hint) + '</span>';
    }
  }

  /* ---------------------------------------------------------- 여권 */
  function renderPassport() {
    var w = ws();
    var root = $('#passportRoot');
    var doneN = weekDone();
    var stamps = stampCount();

    var html = '';
    html += '<div class="pp-top">' +
      '<div><div class="pp-title">PODI\'s School Passport</div>' +
      '<div class="pp-sub">포디의 국제학교 여권 · ' + esc(WEEK.label) + '</div></div>' +
      '<span class="pp-chip">' + (allDone() ? 'WEEK COMPLETE' : 'IN PROGRESS') + '</span>' +
      '</div>';

    html += '<div class="pp-id">' +
      '<div class="pp-field"><span>NAME</span><b>포디 · PODI</b></div>' +
      '<div class="pp-field"><span>GRADE</span><b>Grade 4</b></div>' +
      '<div class="pp-field"><span>SCHOOL</span><b>Thai International School</b></div>' +
      '<div class="pp-field"><span>FROM</span><b>Korea 🇰🇷 → Thailand 🇹🇭</b></div>' +
      '</div>';

    html += '<div class="pp-stats">' +
      '<div class="pp-stat"><i>🛂</i>스탬프 ' + stamps + '개</div>' +
      '<div class="pp-stat"><i>🔥</i>연속 ' + streak() + '일</div>' +
      '<div class="pp-stat"><i>🗺️</i>스테이지 ' + doneN + ' / ' + WEEK.stages.length + '</div>' +
      '<div class="pp-stat"><i>💬</i>표현 ' + WEEK.phrases.length + '개</div>' +
      '</div>';

    /* 스테이지 스탬프 */
    html += '<div class="pp-sec">STAGE STAMPS</div><div class="stamp-grid">';
    WEEK.stages.forEach(function (st) {
      var rec = w.stages[st.id];
      var on = !!(rec && rec.done);
      html += '<div class="stamp' + (on ? ' on' : '') + '">' +
        '<div class="s-emoji">' + esc(st.emoji) + '</div>' +
        '<div class="s-name">' + esc(st.title) + '</div>' +
        '<div class="s-date">' + (on ? esc(prettyDate(rec.at)) : '미획득') + '</div>' +
        '</div>';
    });
    html += '</div>';

    /* 배지 */
    html += '<div class="pp-sec">BADGES</div><div class="badge-list">';
    WEEK.badges.forEach(function (b) {
      var got = !!w.badges[b.id];
      html += '<div class="badge-row' + (got ? ' on' : '') + '">' +
        '<div class="b-emoji">' + esc(b.emoji) + '</div>' +
        '<div><b>' + esc(b.name) + '</b><span>' + esc(b.desc) + '</span></div>' +
        '<div class="b-lock">' + (got ? esc(b.stamp) : 'LOCKED') + '</div>' +
        '</div>';
    });
    html += '</div>';

    html += '<div class="game-foot" style="margin-top:22px;">' +
      '<button class="btn btn-sun" type="button" id="ppHome">홈으로</button>' +
      '</div>';

    root.innerHTML = html;
    var back = $('#ppHome');
    if (back) back.addEventListener('click', function () { show('home'); renderHome(); });
  }

  /* ---------------------------------------------------------- 주차 완주 */
  function maybeWeekComplete() {
    var w = ws();
    if (allDone() && !w.badges.b8) {
      w.badges.b8 = todayStr();
      save();
      setTimeout(function () {
        celebrate({
          stamp: 'WEEK ' + WEEK.number,
          title: WEEK.number + '주차 완주! 🏅',
          desc: '대화 5개, 표현 24개, 상황 퀴즈 10개를 모두 끝냈어요. 여권에 큰 스탬프가 찍혔어요!',
          actions: [
            { label: '여권 보기 🛂', cls: 'btn-primary', fn: function () { closeCelebrate(); renderPassport(); show('passport'); } },
            { label: '홈으로', cls: 'btn-ghost', fn: function () { closeCelebrate(); show('home'); renderHome(); } }
          ]
        });
      }, 700);
    }
  }

  /* ---------------------------------------------------------- 설정 버튼 */
  function syncSettings() {
    var ko = $('#btnKo'), speedBtn = $('#btnSlow'), mic = $('#btnVoice');
    ko.setAttribute('aria-pressed', state.settings.ko ? 'true' : 'false');
    if (speedBtn) {
      var sp = speed(), nx = SPEEDS[(speedIndex() + 1) % SPEEDS.length];
      speedBtn.innerHTML = '<span class="chip-ico" aria-hidden="true">' + sp.icon + '</span>' + sp.label;
      speedBtn.setAttribute('data-speed', sp.id);
      speedBtn.setAttribute('aria-label', '말하기 속도 ' + sp.label + ' · 누르면 ' + nx.label);
      speedBtn.setAttribute('title', '말하기 속도 ' + sp.label + ' (누르면 ' + nx.label + ')');
      /* 보통이 아닐 때만 단추를 파랗게 칠해 지금 상태가 눈에 띄게 */
      speedBtn.setAttribute('aria-pressed', sp.id === 'normal' ? 'false' : 'true');
    }
    if (mic) mic.setAttribute('aria-pressed', voiceOn() ? 'true' : 'false');
    document.body.classList.toggle('no-ko', !state.settings.ko);
  }

  /* ---------------------------------------------------------- 시작 */
  function init() {
    if (!WEEK) {
      document.body.innerHTML = '<p style="padding:24px;font-weight:700">주차 데이터(weeks/week*.js)를 불러오지 못했어요. index.html과 같은 폴더 구조를 확인해 주세요.</p>';
      return;
    }
    touchDay();
    syncSettings();
    renderHome();
    show('home', false);
    viewStack = ['home'];

    $('#btnKo').addEventListener('click', function () {
      state.settings.ko = !state.settings.ko; save(); syncSettings(); toast(state.settings.ko ? '한글 뜻을 보여요' : '영어만 보여요');
      if (!$('#view-dialogue').hidden) renderDialogue();
      if (!$('#view-home').hidden) renderHome();
    });
    $('#btnSlow').addEventListener('click', function () {
      var sp = nextSpeed();
      save(); syncSettings();
      toast(sp.toast);
      sfxSoft();
    });
    $('#btnBack').addEventListener('click', goBack);

    /* 마이크 켜기/끄기 (위 🎤 칩) */
    var micChip = $('#btnVoice');
    if (micChip) {
      micChip.addEventListener('click', function () {
        if (!voice.supported) { toast('이 브라우저는 말 알아듣기를 지원하지 않아요 · 보기로 골라요'); return; }
        state.settings.mic = (state.settings.mic === false);
        save();
        if (!state.settings.mic) stopListen();
        syncSettings();
        paintVoice();
        if (!$('#view-dialogue').hidden) renderDialogue();
        paintVoice();
        toast(state.settings.mic ? '마이크를 켰어요 🎤 말로 대답해요' : '마이크를 껐어요 · 보기로 골라요');
      });
    }

    /* 마이크 버튼: 듣는 중이면 멈추고, 아니면 듣기 시작 */
    var micBtn = $('#micBtn');
    if (micBtn) {
      micBtn.addEventListener('click', function () {
        if (!voice.supported) { toast('이 브라우저는 말 알아듣기를 지원하지 않아요'); return; }
        if (state.settings.mic === false) {
          state.settings.mic = true;
          save();
          syncSettings();
          paintVoice();
        }
        if (voice.listening) { stopListen(); return; }
        startListen();
      });
    }

    var voiceSkip = $('#voiceSkip');
    if (voiceSkip) {
      voiceSkip.addEventListener('click', function () {
        state.settings.mic = false;
        save();
        stopListen();
        syncSettings();
        paintVoice();
        if (!$('#view-dialogue').hidden) renderDialogue();
        paintVoice();
        toast('마이크를 껐어요 · 보기를 눌러 이어가요');
      });
    }

    $('#goMatch').addEventListener('click', function () { startMatch(); });
    $('#goQuiz').addEventListener('click', function () { startQuiz(); });
    $('#goPassport').addEventListener('click', function () { renderPassport(); show('passport'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (!$('#celebrate').hidden) closeCelebrate(); else if (viewStack.length > 1) goBack(); } });

    /* 서비스 워커 (https 로 배포했을 때만 동작) */
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('sw.js').catch(function () { });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
