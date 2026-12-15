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

  /* ---------------------------------------------------------- 저장소 */
  function defaultState() {
    return { v: 1, settings: { ko: true, slow: false, auto: true, mic: true }, days: [], weeks: {}, today: null };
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
      s.settings = Object.assign(d.settings, s.settings || {});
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
  var voices = [];
  var bestVoice = null;
  var speakGen = 0;          /* 말이 겹칠 때 예전 말의 콜백이 따라오지 않게 */
  var speakFallback = null;

  function pickVoice() {
    if (!synth) return null;
    voices = synth.getVoices() || [];
    if (!voices.length) return null;
    var score = function (v) {
      var s = 0, n = (v.name || '').toLowerCase(), l = (v.lang || '').toLowerCase();
      if (l.indexOf('en') !== 0) return -100;
      if (l === 'en-us') s += 6; else if (l === 'en-gb') s += 5; else if (l === 'en-au') s += 4; else s += 2;
      if (/google/.test(n)) s += 4;
      if (/samantha|zira|aria|jenny|female|karen|moira|tessa/.test(n)) s += 3;
      if (v.localService) s += 2;
      return s;
    };
    var sorted = voices.slice().sort(function (a, b) { return score(b) - score(a); });
    return score(sorted[0]) > 0 ? sorted[0] : null;
  }
  if (synth) {
    bestVoice = pickVoice();
    synth.addEventListener && synth.addEventListener('voiceschanged', function () { bestVoice = pickVoice(); });
    synth.onvoiceschanged = function () { bestVoice = pickVoice(); };
  }

  /* speak(text, onEnd) : 다 읽으면 onEnd를 부릅니다.
     모바일 브라우저에서 onend가 안 오는 경우가 있어서 글자 수로 계산한 예비 타이머도 함께 겁니다. */
  function speak(text, onEnd) {
    var gen = ++speakGen;
    var fired = false;
    if (speakFallback) { clearTimeout(speakFallback); speakFallback = null; }
    var finish = function () {
      if (fired || gen !== speakGen) return;
      fired = true;
      if (speakFallback) { clearTimeout(speakFallback); speakFallback = null; }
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
      var u = new SpeechSynthesisUtterance(text);
      u.lang = bestVoice ? bestVoice.lang : 'en-US';
      if (bestVoice) u.voice = bestVoice;
      u.rate = state.settings.slow ? 0.68 : 0.93;
      u.pitch = 1.05;
      u.volume = 1;
      u.onend = finish;
      u.onerror = finish;
      if (wantCb) {
        var words = String(text).split(/\s+/).length;
        var est = Math.min(16000, (words * 560) / u.rate + 900);
        speakFallback = setTimeout(finish, est);
      }
      synth.speak(u);
    } catch (e) {
      if (wantCb) speakFallback = setTimeout(finish, 1000);
    }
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
    [/\bdo['\u2019]nt\b/g, 'do not'], [/\bdoes['\u2019]nt\b/g, 'does not'], [/\bdid['\u2019]nt\b/g, 'did not'],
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
        if (voice.silent <= 2) {
          clearVoiceTimer();
          voice.timer = setTimeout(function () {
            voice.timer = null;
            if (voice.want && !voice.listening) startListen(true);
          }, 420);
        } else {
          voice.want = false;
          voice.state = 'idle';
          toast('다시 🎤 를 눌러 말해 볼까요?');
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

    var verdict = judgeSpeech(rawText, turn);
    if (verdict.kind === 'good') goodFromVoice(turn, verdict.choice, voice.heard);
    else retryFromVoice(turn, verdict.choice, voice.heard);
  }

  function goodChoiceOf(turn) {
    for (var i = 0; i < turn.choices.length; i++) if (turn.choices[i].good) return turn.choices[i];
    return null;
  }

  function goodFromVoice(turn, ch, heard) {
    dlg.phase = 'good';
    dlg.reply = ch.reply;
    dlg.replyKo = ch.replyKo;
    dlg.heard = heard;
    dlg.fromVoice = true;
    dlg.history.push({ speaker: turn.speaker, npc: turn.npc, chosen: heard, chosenKo: ch.ko });
    sfxGood();
    bumpToday('talk', 0);
    clearAdvance();
    dlg.advanceTimer = setTimeout(advanceFromGood, 12000); /* 소리 콜백이 안 와도 멈추지 않게 */
    renderDialogue();
    voice.state = 'wait';
    paintVoice();
    speak(ch.reply, function () {
      if (dlg.phase !== 'good') return;
      voice.state = 'idle';
      paintVoice();
      scheduleAdvance(1100);
    });
  }

  function retryFromVoice(turn, ch, heard) {
    var good = goodChoiceOf(turn);
    dlg.phase = 'retry';
    dlg.heard = heard;
    dlg.fromVoice = true;
    dlg.tip = (ch && ch.tip) ? ch.tip : '조금만 더! 아래 좋은 표현을 한 번 따라 말해 볼까요?';
    dlg.better = good ? good.en : '';
    dlg.betterKo = good ? good.ko : '';
    dlg.tries = (dlg.tries || 0) + 1;
    sfxSoft();
    renderDialogue();
    voice.state = 'wait';
    paintVoice();
    var say = dlg.better ? ('Try again. ' + dlg.better) : 'Let us try again.';
    speak(say, function () {
      if (dlg.phase !== 'retry') return;
      voice.state = 'idle';
      paintVoice();
      if (voiceOn() && dlg.tries < 3) {
        dlg.tries++;
        /* 스피커 소리가 마이크에 잡히지 않게 잠깐 쉬었다가 다시 듣기 */
        clearVoiceTimer();
        voice.timer = setTimeout(function () {
          voice.timer = null;
          if (dlg.phase === 'retry' && voiceOn()) startListen();
        }, 700);
      }
    });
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

  /* ---------------------------------------------------------- 잠금 (4자리 PIN) */
  /* 아이 손에 들어가기 전에 한 번 막아 두는 가벼운 잠금입니다.
     앱 파일을 열면 숫자가 보이므로 비밀번호 보안이 아니라 '잠깐 막이'입니다. */
  var LOCK_KEY = 'podi-unlocked-v1';
  var PIN = '2027';
  var lockBuf = '';

  function lockOpenedOnThisDevice() {
    try { return localStorage.getItem(LOCK_KEY) === '1'; } catch (e) { return false; }
  }
  function lockPaintDots() {
    var dots = document.querySelectorAll('#lockDots i');
    for (var i = 0; i < dots.length; i++) dots[i].classList.toggle('on', i < lockBuf.length);
  }
  function lockSay(text) {
    var m = $('#lockMsg');
    if (m) m.textContent = text || '';
  }
  function lockClear() { lockBuf = ''; lockPaintDots(); }

  function lockClose() {
    var l = $('#lock');
    if (l) l.hidden = true;
    document.body.classList.remove('locked');
    try { localStorage.setItem(LOCK_KEY, '1'); } catch (e) { /* 사생활 보호 모드 등 */ }
    if (synth) { try { bestVoice = pickVoice() || bestVoice; } catch (e) { /* 무시 */ } }
  }

  function lockPress(k) {
    var l = $('#lock');
    if (!l || l.hidden) return;
    if (k === 'del') { lockBuf = lockBuf.slice(0, -1); lockPaintDots(); lockSay(''); return; }
    if (!/^[0-9]$/.test(k) || lockBuf.length >= 4) return;
    lockBuf += k;
    lockPaintDots();
    lockSay('');
    if (lockBuf.length < 4) { sfxSoft(); return; }
    if (lockBuf === PIN) {
      sfxGood();
      var card = $('#lockCard');
      if (card) card.classList.add('opening');
      setTimeout(lockClose, 150);
    } else {
      sfxSoft();
      setTimeout(function () {
        var c = $('#lockCard');
        if (c) {
          c.classList.remove('shake');
          void c.offsetWidth;
          c.classList.add('shake');
        }
        lockSay('다시 한 번 눌러 볼까요?');
        lockClear();
      }, 120);
    }
  }

  function initLock() {
    var l = $('#lock');
    if (!l) return;
    if (lockOpenedOnThisDevice()) {
      l.hidden = true;
      document.body.classList.remove('locked');
      return;
    }
    l.hidden = false;
    document.body.classList.add('locked');
    lockClear();
    lockSay('');

    var pad = $('#lockPad');
    if (pad) {
      pad.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest ? ev.target.closest('.lk') : null;
        if (!b || !b.dataset || !b.dataset.k) return;
        lockPress(b.dataset.k);
      });
    }
    document.addEventListener('keydown', function (ev) {
      if (!$('#lock') || $('#lock').hidden) return;
      if (/^[0-9]$/.test(ev.key)) { lockPress(ev.key); ev.preventDefault(); }
      else if (ev.key === 'Backspace') { lockPress('del'); ev.preventDefault(); }
    });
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
  var dlg = { stage: null, turnIndex: 0, phase: 'ask', history: [], tries: 0, heard: '', fromVoice: false, showChoices: false, advanceTimer: null };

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
    dlg = { stage: st, turnIndex: 0, phase: 'ask', history: [], tries: 0, heard: '', fromVoice: false, showChoices: false, advanceTimer: null };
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
    speak(turn.npc, afterNpcSpeech);
  }

  function afterNpcSpeech() {
    if (!dlg.stage || $('#view-dialogue').hidden) return;
    if (dlg.phase !== 'ask') return;
    voice.state = 'idle';
    paintVoice();
    if (!voiceOn()) return;
    if (voice.armed) {
      voice.silent = 0;
      clearVoiceTimer();
      voice.timer = setTimeout(function () {
        voice.timer = null;
        if (dlg.phase === 'ask' && voiceOn() && !voice.listening) startListen();
      }, 350);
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
    sp.addEventListener('click', function () { speak(turn.npc); });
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
    sp.addEventListener('click', function () { speak(en); });
    d.appendChild(sp);
    return d;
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
      sp.addEventListener('click', function () { speak(dlg.reply); });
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
      listen.addEventListener('click', function () { speak(dlg.better); });
      fb.querySelector('.fb-better').appendChild(listen);
      acts.appendChild(fb);

      if (voiceOn()) {
        var againMic = el('button', 'btn btn-primary btn-wide', '🎤 다시 말해 볼래요');
        againMic.type = 'button';
        againMic.addEventListener('click', function () { startListen(); });
        acts.appendChild(againMic);
      }

      var again = el('button', 'btn btn-sun btn-wide', '👀 보기에서 다시 고르기');
      again.type = 'button';
      again.addEventListener('click', function () { dlg.phase = 'ask'; dlg.heard = ''; renderDialogue(); paintVoice(); });
      acts.appendChild(again);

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
      var wrap = el('div', 'choices');
      var labels = ['A', 'B', 'C', 'D'];
      turn.choices.forEach(function (ch, i) {
        var b = el('button', 'choice');
        b.type = 'button';
        b.innerHTML =
          '<span class="k">' + labels[i] + '</span>' +
          '<span class="t"><span class="en">' + esc(ch.en) + '</span>' +
          (state.settings.ko ? '<span class="ko">' + esc(ch.ko) + '</span>' : '') + '</span>' +
          '<span class="speak-btn" role="button" aria-label="듣기">🔊</span>';
        var listener = b.querySelector('.speak-btn');
        listener.addEventListener('click', function (ev) {
          ev.stopPropagation();
          speak(ch.en);
        });
        b.addEventListener('click', function () { choose(turn, ch, false); });
        wrap.appendChild(b);
      });
      if (voiceMode && !dlg.showChoices) wrap.hidden = true;
      if (voiceMode) {
        var tgl = el('button', 'btn btn-ghost btn-wide pick-toggle', dlg.showChoices ? '🙈 보기 접기' : '👀 보기에서 골라도 돼요');
        tgl.type = 'button';
        tgl.addEventListener('click', function () {
          dlg.showChoices = !dlg.showChoices;
          renderDialogue();
          paintVoice();
        });
        acts.appendChild(tgl);
      }
      acts.appendChild(wrap);
    }

    /* 마지막 말풍선이 보이게 (음성 바에 가리지 않게) */
    var panel = document.querySelector('.dlg-panel');
    var panelScrolls = !!(panel && panel.scrollHeight > panel.clientHeight + 2);
    if (dlg.phase === 'ask') {
      if (panelScrolls) panel.scrollTop = 0;
    } else {
      var fb = document.querySelector('#dlgActions .feedback');
      var target = fb || $('#dlgActions');
      try { target.scrollIntoView({ block: fb ? 'center' : 'end', inline: 'nearest' }); } catch (e) { /* 무시 */ }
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
        });
      });
    } else {
      dlg.phase = 'retry';
      dlg.tip = ch.tip;
      dlg.better = (function () {
        for (var i = 0; i < turn.choices.length; i++) if (turn.choices[i].good) return turn.choices[i].en;
        return '';
      })();
      dlg.betterKo = '';
      dlg.heard = '';
      dlg.fromVoice = false;
      sfxSoft();
      if (!forced) speak(ch.en);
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
      for (var i = 0; i < phrases.length; i++) if (phrases[i].id === a.dataset.pid) speak(phrases[i].en);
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
      b.querySelector('.speak-btn').addEventListener('click', function (ev) { ev.stopPropagation(); speak(opt); });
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
      speak(q.options[q.answer]);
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
          title: '1주차 완주! 🏅',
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
    var ko = $('#btnKo'), slow = $('#btnSlow'), mic = $('#btnVoice');
    ko.setAttribute('aria-pressed', state.settings.ko ? 'true' : 'false');
    slow.setAttribute('aria-pressed', state.settings.slow ? 'true' : 'false');
    if (mic) mic.setAttribute('aria-pressed', voiceOn() ? 'true' : 'false');
    document.body.classList.toggle('no-ko', !state.settings.ko);
  }

  /* ---------------------------------------------------------- 시작 */
  function init() {
    if (!WEEK) {
      document.body.innerHTML = '<p style="padding:24px;font-weight:700">주차 데이터(weeks/week1.js)를 불러오지 못했어요. index.html과 같은 폴더 구조를 확인해 주세요.</p>';
      return;
    }
    touchDay();
    initLock();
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
      state.settings.slow = !state.settings.slow; save(); syncSettings(); toast(state.settings.slow ? '천천히 읽어 줄게요 🐢' : '보통 속도로 읽어요');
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
