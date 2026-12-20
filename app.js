/* Praatje: spelachtig talen leren, alles lokaal op dit toestel. */
(function () {
  'use strict';

  var VER = '1.2.0';
  var KEY = 'praatje.v1';
  var LESSONS_PER_UNIT = 4;
  var LESSON_NAMES = ['Nieuwe woorden', 'Nog meer woorden', 'Zinnen bouwen', 'Meesterproef'];
  var LVL_NAMES = { A1: 'Beginner', A2: 'Basis', B1: 'Gevorderd' };
  var ACC_INFO = {
    hoed: { name: 'Feesthoedje', need: '3 dagen op rij', ok: function () { return streak() >= 3 || S.best >= 3; } },
    sjaal: { name: 'Sjaal', need: '7 dagen op rij', ok: function () { return S.best >= 7; } },
    bril: { name: 'Zonnebril', need: '10 lessen gedaan', ok: function () { return S.lessons >= 10; } },
    bloem: { name: 'Bloemetje', need: '500 XP verdiend', ok: function () { return S.xp >= 500; } },
    kroon: { name: 'Kroon', need: '30 dagen op rij', ok: function () { return S.best >= 30; } }
  };
  var PRAISE = {
    es: ['¡Muy bien!', '¡Perfecto!', '¡Genial!'], fr: ['Très bien !', 'Parfait !', 'Super !'],
    it: ['Bravo!', 'Perfetto!', 'Benissimo!'], ar: ['ممتاز!', 'أحسنت!'], ja: ['すごい!', 'じょうず!', 'いいね!']
  };

  var $ = function (id) { return document.getElementById(id); };
  var S = load();
  var L = null, C = null; // huidige taal en cursus

  // ---------- Opslag ----------
  function fresh() {
    return { v: 1, lang: null, xp: 0, days: {}, frozen: {}, freezes: 0, best: 0, lessons: 0, unlocked: [], wear: [],
      goal: 20, sound: true, auto: true, speak: true, roman: true, name: 'Pim', speakOffUntil: 0, award7: 0, langs: {} };
  }
  function load() {
    var d = fresh();
    try {
      var raw = JSON.parse(localStorage.getItem(KEY));
      if (raw && raw.v === 1) for (var k in raw) d[k] = raw[k];
    } catch (e) { /* leeg beginnen */ }
    return d;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Opslaan lukte niet'); } }
  function LP() { // voortgang van de huidige taal
    if (!S.langs[S.lang]) S.langs[S.lang] = { done: {}, words: {} };
    return S.langs[S.lang];
  }

  // ---------- Datum en streak ----------
  function dkey(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function today() { return dkey(new Date()); }
  function shift(key, n) { var p = key.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2] + n); return dkey(d); }
  function counts(k) { return (S.days[k] || 0) > 0 || !!S.frozen[k]; }
  function streak() {
    var d = today(); if (!counts(d)) d = shift(d, -1);
    var n = 0; while (counts(d) && n < 5000) { n++; d = shift(d, -1); }
    return n;
  }
  function xpToday() { return S.days[today()] || 0; }
  function applyFreezes() {
    var t = today(), last = null;
    for (var i = 1; i <= 400; i++) { var k = shift(t, -i); if (counts(k)) { last = i; break; } }
    if (!last || last === 1) return;
    var missed = last - 1;
    if (missed <= S.freezes) {
      for (var j = 1; j <= missed; j++) S.frozen[shift(t, -j)] = 1;
      S.freezes -= missed; save();
      setTimeout(function () { toast('🧊 ' + S.name + ' heeft je streak gered met ' + (missed === 1 ? 'een bevriezer' : missed + ' bevriezers') + '!'); }, 600);
    }
  }

  // ---------- Hulpjes ----------
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  function toast(msg) {
    var t = $('toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(function () { t.hidden = true; }, 2800);
  }
  function show(id) {
    ['welcome', 'home', 'lesson', 'done'].forEach(function (s) { $(s).hidden = s !== id; });
    window.scrollTo(0, 0);
  }
  function disp(t) { return L.nospace ? t.replace(/ /g, '') : t; }
  function dirAttr() { return L.rtl ? ' dir="rtl" lang="ar"' : (S.lang === 'ja' ? ' lang="ja"' : ''); }
  function tgt(text, rom, cls) {
    return '<span class="t ' + (cls || '') + '"' + dirAttr() + '>' + esc(disp(text)) + '</span>' +
      (rom && L.roman && S.roman ? '<span class="rom">' + esc(rom) + '</span>' : '');
  }

  // Tekst vergelijken
  var PUNCT = /[.,!?¿¡،؟。、！？:;"«»()…]/g;
  var ARTS = { es: /^(el|la|los|las|un|una) /, fr: /^(le|la|les|un|une|des|du|de) |^l'/, it: /^(il|lo|la|i|gli|le|un|uno|una) |^l'|^un'/ };
  function noAcc(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function clean(s) { return s.toLowerCase().replace(/[’`´]/g, "'").replace(PUNCT, ' ').replace(/\s+/g, ' ').trim(); }
  function latin(s) { s = clean(s); var a = ARTS[S.lang]; return a ? s.replace(a, '') : s; }
  function romanKey(s) {
    s = noAcc(s.toLowerCase()).replace(/[^a-z0-9]/g, '');
    s = s.replace(/^al/, '').replace(/ou/g, 'o').replace(/(.)\1+/g, '$1');
    return s;
  }
  function arabicKey(s) {
    return s.replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(PUNCT, '').replace(/\s+/g, '').replace(/^ال/, '');
  }
  function nativeKey(s) { return L.rtl ? arabicKey(s) : s.replace(PUNCT, '').replace(/\s+/g, ''); }
  function checkTyped(input, w) {
    if (!input.trim()) return { ok: false };
    if (L.roman) {
      var ok = nativeKey(input) === nativeKey(w.t) || romanKey(input) === romanKey(w.r);
      return { ok: ok };
    }
    var a = latin(input), b = latin(w.t);
    if (a === b) return { ok: true };
    if (noAcc(a) === noAcc(b)) return { ok: true, accent: true };
    return { ok: false };
  }
  function lev(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    if (!m) return n; if (!n) return m;
    for (i = 0; i <= n; i++) d[i] = i;
    for (i = 1; i <= m; i++) {
      var prev = d[0]; d[0] = i;
      for (j = 1; j <= n; j++) {
        var tmp = d[j];
        d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = tmp;
      }
    }
    return d[n];
  }
  function speechKey(s) { return L.roman ? nativeKey(s) : noAcc(clean(s)).replace(/'/g, '').replace(/ /g, ''); }
  function similarity(heard, target) {
    var a = speechKey(heard), b = speechKey(target);
    if (!a || !b) return 0;
    return Math.max(0, 1 - lev(a, b) / Math.max(a.length, b.length));
  }

  // ---------- Geluid ----------
  var ac = null;
  function beep(notes) {
    if (!S.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      var t = ac.currentTime;
      notes.forEach(function (n) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = n[3] || 'sine'; o.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, t + n[1]);
        g.gain.exponentialRampToValueAtTime(0.18, t + n[1] + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + n[1] + n[2]);
        o.connect(g); g.connect(ac.destination); o.start(t + n[1]); o.stop(t + n[1] + n[2] + 0.05);
      });
    } catch (e) { /* geen geluid */ }
  }
  var SND = {
    good: function () { beep([[660, 0, 0.12], [990, 0.1, 0.22]]); },
    bad: function () { beep([[220, 0, 0.25, 'triangle'], [180, 0.12, 0.3, 'triangle']]); },
    tap: function () { beep([[520, 0, 0.05]]); },
    done: function () { beep([[523, 0, 0.15], [659, 0.12, 0.15], [784, 0.24, 0.15], [1046, 0.36, 0.4]]); }
  };

  // ---------- Stem (voorlezen) ----------
  var voices = [];
  function loadVoices() { if (window.speechSynthesis) voices = speechSynthesis.getVoices() || []; }
  if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  function voiceFor(tag) {
    var two = tag.slice(0, 2).toLowerCase();
    var list = voices.filter(function (v) { return (v.lang || '').replace('_', '-').toLowerCase().indexOf(two) === 0; });
    if (!list.length) return null;
    function score(v) {
      var s = 0, n = (v.name || '').toLowerCase();
      if ((v.lang || '').replace('_', '-').toLowerCase() === tag.toLowerCase()) s += 4;
      if (/premium/.test(n)) s += 3; else if (/enhanced|verbeterd|neural|natural/.test(n)) s += 2;
      if (/eloquence|novelty|bells|bubbles|jester|organ|whisper|zarvox|trinoids|bahh|boing|albert|cellos|wobble|superstar|grandma|grandpa|rocko|shelley|flo|eddy|reed|sandy/.test(n)) s -= 3;
      return s;
    }
    return list.sort(function (a, b) { return score(b) - score(a); })[0];
  }
  function canSay() { return !!window.speechSynthesis; }
  function say(text, slow) {
    if (!canSay()) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(disp(text).replace(/[…]/g, ''));
      u.lang = L.tts; var v = voiceFor(L.tts); if (v) u.voice = v;
      u.rate = slow ? 0.55 : 0.9;
      speechSynthesis.speak(u);
    } catch (e) { /* stil */ }
  }
  function speakBtns(text) {
    return '<span class="spk"><button class="sayBtn" data-say="' + esc(text) + '" aria-label="Luister">🔊</button>' +
      '<button class="sayBtn slow" data-say="' + esc(text) + '" data-slow="1" aria-label="Langzaam">🐢</button></span>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-say]');
    if (b) { e.preventDefault(); say(b.getAttribute('data-say'), !!b.getAttribute('data-slow')); }
  });

  // ---------- Spraakherkenning (uitspraak controleren) ----------
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var srBroken = false;
  function speakAllowed() { return !!SR && !srBroken && S.speak && Date.now() > (S.speakOffUntil || 0); }
  function recognize(cb) {
    var r, done = false, alts = [];
    try { r = new SR(); } catch (e) { cb(null, 'not-supported'); return null; }
    r.lang = L.tts; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
    r.onresult = function (e) {
      for (var i = 0; i < e.results.length; i++) for (var j = 0; j < e.results[i].length; j++) alts.push(e.results[i][j].transcript);
    };
    r.onerror = function (e) { if (!done) { done = true; cb(null, e.error || 'error'); } };
    r.onend = function () { if (!done) { done = true; cb(alts.length ? alts : null, alts.length ? null : 'no-speech'); } };
    try { r.start(); } catch (e) { done = true; cb(null, 'start-failed'); }
    return r;
  }

  // Versie 1.0 bewaarde thema's op volgnummer (0.1), nu op vaste sleutel (u1.1)
  function migrate() {
    if (S.keys2) return;
    Object.keys(S.langs).forEach(function (code) {
      var p = S.langs[code], nd = {}, nw = {};
      Object.keys(p.done || {}).forEach(function (k) { var m = /^(\d+)\.(\d+)$/.exec(k); nd[m ? 'u' + (+m[1] + 1) + '.' + m[2] : k] = p.done[k]; });
      Object.keys(p.words || {}).forEach(function (k) { var m = /^(\d+)\.(\d+)$/.exec(k); nw[m ? 'u' + (+m[1] + 1) + '.' + m[2] : k] = p.words[k]; });
      p.done = nd; p.words = nw;
    });
    S.keys2 = 1; save();
  }

  // ---------- Cursus ----------
  function setLang(code) {
    S.lang = code; L = COURSE.LANGS[code]; C = COURSE.forLang(code); LP(); save();
  }
  function lessonKey(u, l) { return C[u].key + '.' + l; }
  function isDone(u, l) { return !!LP().done[lessonKey(u, l)]; }
  function current() {
    for (var u = 0; u < C.length; u++) for (var l = 0; l < LESSONS_PER_UNIT; l++) if (!isDone(u, l)) return { u: u, l: l };
    return null;
  }
  function unlocked(u, l) {
    var c = current(); if (!c) return true;
    return isDone(u, l) || (u === c.u && l === c.l);
  }
  function wstat(w) { var ws = LP().words; return ws[w.id] || (ws[w.id] = { s: 0, n: 0, x: 0 }); }
  function seen(w) { var st = LP().words[w.id]; return st && st.n > 0; }
  function allWords() { var a = []; C.forEach(function (u) { a = a.concat(u.words); }); return a; }
  function allSentences() { var a = []; C.forEach(function (u) { a = a.concat(u.sentences); }); return a; }
  function wordsLearned() { return allWords().filter(seen).length; }

  function recog(w) { return canSay() ? rnd(['mcT', 'mcN', 'listen']) : rnd(['mcT', 'mcN']); }

  function makeLesson(ui, li) {
    var u = C[ui], W = u.words, Sn = shuffle(u.sentences);
    var focus = li === 0 ? W.slice(0, 5) : li === 1 ? W.slice(5) : W.slice();
    var ex = [];
    if (li < 2) {
      shuffle(focus).forEach(function (w) {
        if (!seen(w)) { ex.push({ k: 'intro', w: w }); ex.push({ k: 'mcT', w: w }); }
        else ex.push({ k: recog(w), w: w });
      });
      ex.push({ k: 'pairs', ws: shuffle(focus).slice(0, 5) });
      shuffle(focus).slice(0, 3).forEach(function (w) { ex.push({ k: rnd(['mcN', 'listen', 'mcT']), w: w }); });
      ex.push({ k: 'type', w: rnd(focus) });
      if (speakAllowed()) ex.push({ k: 'speak', item: rnd(focus) });
      if (li === 1) ex.push({ k: 'build', s: Sn[0] });
    } else if (li === 2) {
      ex.push({ k: 'pairs', ws: shuffle(W).slice(0, 5) });
      Sn.slice(0, 3).forEach(function (s) { ex.push({ k: 'build', s: s }); });
      ex.push({ k: 'buildNl', s: Sn[3] || Sn[0] });
      shuffle(W).slice(0, 3).forEach(function (w) { ex.push({ k: recog(w), w: w }); });
      ex.push({ k: 'type', w: rnd(W) });
      if (speakAllowed()) ex.push({ k: 'speak', item: Sn[1] || Sn[0] });
    } else {
      Sn.slice(0, Sn.length > 4 ? 3 : 2).forEach(function (s) { ex.push({ k: 'build', s: s }); });
      ex.push({ k: 'buildNl', s: Sn[Sn.length - 1] });
      shuffle(W).slice(0, 3).forEach(function (w) { ex.push({ k: 'type', w: w }); });
      ex.push({ k: 'pairs', ws: shuffle(W).slice(0, 5) });
      if (canSay()) ex.push({ k: 'listen', w: rnd(W) });
      if (speakAllowed()) { ex.push({ k: 'speak', item: rnd(W) }); ex.push({ k: 'speak', item: Sn[0] }); }
    }
    // herhaling uit eerdere thema's
    var old = [];
    for (var i = 0; i < ui; i++) old = old.concat(C[i].words.filter(seen));
    old.sort(function (a, b) { return wstat(a).s - wstat(b).s; });
    old.slice(0, 2).forEach(function (w) { ex.splice(2 + Math.floor(Math.random() * (ex.length - 2)), 0, { k: recog(w), w: w }); });
    return keepIntrosFirst(ex);
  }
  // Zorg dat een woord eerst wordt uitgelegd voordat het gevraagd wordt
  function keepIntrosFirst(ex) {
    var intro = {}, out = [];
    ex.forEach(function (e) { if (e.k === 'intro') intro[e.w.id] = e; });
    ex.forEach(function (e) {
      if (e.k === 'intro') return;
      var ids = e.w ? [e.w.id] : e.ws ? e.ws.map(function (w) { return w.id; }) : [];
      ids.forEach(function (id) { if (intro[id]) { out.push(intro[id]); delete intro[id]; } });
      out.push(e);
    });
    return out;
  }
  function makePractice() {
    var pool = allWords().filter(seen);
    if (pool.length < 4) return null;
    pool.sort(function (a, b) { var A = wstat(a), B = wstat(b); return (A.s - B.s) || (B.x - A.x); });
    var weak = pool.slice(0, 6), ex = [];
    weak.forEach(function (w) { ex.push({ k: recog(w), w: w }); });
    ex.push({ k: 'pairs', ws: shuffle(weak).slice(0, 5) });
    shuffle(weak).slice(0, 2).forEach(function (w) { ex.push({ k: 'type', w: w }); });
    if (speakAllowed()) ex.push({ k: 'speak', item: rnd(weak) });
    return shuffle(ex);
  }

  // ---------- Toetsen ----------
  function makeQ(U, kind, used) {
    if (kind === 'build' || kind === 'buildNl') {
      var ss = U.sentences.filter(function (x) { return !used[x.id]; }); var s = rnd(ss.length ? ss : U.sentences); used[s.id] = 1;
      return { k: kind, s: s };
    }
    if (kind === 'listen' && !canSay()) kind = 'mcT';
    var ws = U.words.filter(function (x) { return !used[x.id]; }); var w = rnd(ws.length ? ws : U.words); used[w.id] = 1;
    return { k: kind, w: w };
  }
  function startPlacement() {
    var q = [], used = {};
    C.forEach(function (U, ui) {
      [rnd(['mcT', 'mcN', 'listen']), 'build', L.roman ? rnd(['mcN', 'buildNl']) : rnd(['type', 'buildNl'])].forEach(function (kind) {
        var e = makeQ(U, kind, used); e.pu = ui; q.push(e);
      });
    });
    run = { queue: q, mode: 'placement', pres: {} };
    beginRun();
  }
  function startJump(ui) {
    var U = C[ui], q = [], used = {};
    ['mcT', 'type', 'build', 'mcN', 'buildNl'].forEach(function (kind) { q.push(makeQ(U, kind === 'type' && L.roman ? 'mcT' : kind, used)); });
    for (var i = 0; i < 3 && ui > 0; i++) q.push(makeQ(C[Math.floor(Math.random() * ui)], rnd(['mcT', 'mcN', 'build']), used));
    if (ui === 0) q.push(makeQ(U, 'listen', used));
    run = { queue: shuffle(q), mode: 'jump', target: ui };
    beginRun();
  }
  function markUnitsDone(upto) {
    for (var u = 0; u < upto; u++) {
      for (var l = 0; l < LESSONS_PER_UNIT; l++) LP().done[lessonKey(u, l)] = 1;
      C[u].words.forEach(function (w) { var st = wstat(w); if (!st.n) { st.n = 1; st.s = 2; } });
    }
  }

  // ---------- Les spelen ----------
  var run = null; // { queue, i, mistakes, correct, total, combo, unit, lesson, practice, start, answer, checked }

  function startLesson(u, l) {
    run = { queue: makeLesson(u, l), unit: u, lesson: l, mode: 'lesson' };
    beginRun();
  }
  function startPractice() {
    var q = makePractice();
    if (!q) { toast('Doe eerst een paar lessen, dan kun je oefenen.'); return; }
    run = { queue: q, practice: true, mode: 'practice' };
    beginRun();
  }
  function beginRun() {
    run.i = 0; run.mistakes = 0; run.correct = 0; run.combo = 0; run.bestCombo = 0; run.start = Date.now();
    run.streakBefore = counts(today());
    show('lesson'); renderEx();
  }
  function progress() { $('lessonBar').style.width = Math.round(100 * run.i / run.queue.length) + '%'; }

  function options(correct, pool, n, keyFn) {
    var seenK = {}, out = [correct]; seenK[keyFn(correct)] = 1;
    shuffle(pool).forEach(function (w) { if (out.length < n && !seenK[keyFn(w)]) { seenK[keyFn(w)] = 1; out.push(w); } });
    if (out.length < n) shuffle(allWords()).forEach(function (w) { if (out.length < n && !seenK[keyFn(w)]) { seenK[keyFn(w)] = 1; out.push(w); } });
    return shuffle(out);
  }
  function unitOf(w) { var k = w.id.split('.')[0]; for (var i = 0; i < C.length; i++) if (C[i].key === k) return C[i]; return C[0]; }

  function setAnswer(v) { run.answer = v; $('btnCheck').disabled = v === null || v === undefined || v === ''; }

  function renderEx() {
    var ex = run.queue[run.i];
    run.answer = null; run.checked = false;
    $('feedback').hidden = true; $('btnSkip').hidden = true;
    var chk = $('btnCheck'); chk.disabled = true; chk.textContent = 'Controleer'; chk.hidden = false;
    progress();
    var box = $('exercise'), h = '';
    var lname = L.name;

    if (ex.k === 'intro') {
      h = '<p class="q">Nieuw woord</p><div class="introCard"><div class="emoji">' + ex.w.e + '</div>' +
        '<div class="big">' + tgt(ex.w.t, ex.w.r) + '</div>' + speakBtns(ex.w.t) + '<div class="nl">' + esc(ex.w.nl) + '</div></div>';
      box.innerHTML = h; chk.textContent = 'Verder'; chk.disabled = false; run.answer = true;
      if (S.auto) say(ex.w.t);
    } else if (ex.k === 'mcT' || ex.k === 'mcN' || ex.k === 'listen') {
      var pool = unitOf(ex.w).words;
      var toNl = ex.k === 'mcN';
      var opts = options(ex.w, pool, 4, toNl ? function (w) { return w.nl; } : function (w) { return w.t; });
      run.opts = opts;
      if (ex.k === 'mcT') h = '<p class="q">Hoe zeg je dit in het ' + lname + '?</p><div class="prompt"><span class="emoji">' + ex.w.e + '</span> <b>' + esc(ex.w.nl) + '</b></div>';
      else if (toNl) h = '<p class="q">Wat betekent dit?</p><div class="prompt">' + tgt(ex.w.t, ex.w.r, 'big') + speakBtns(ex.w.t) + '</div>';
      else h = '<p class="q">Wat hoor je?</p><div class="prompt listen"><button class="bigSay" data-say="' + esc(ex.w.t) + '">🔊</button><button class="bigSay slow" data-say="' + esc(ex.w.t) + '" data-slow="1">🐢</button></div>';
      h += '<div class="opts">' + opts.map(function (w, i) {
        return '<button class="opt" data-i="' + i + '">' + (toNl ? esc(w.nl) : tgt(w.t, ex.k === 'listen' ? '' : w.r)) + '</button>';
      }).join('') + '</div>';
      box.innerHTML = h;
      box.querySelectorAll('.opt').forEach(function (b) {
        b.onclick = function () {
          box.querySelectorAll('.opt').forEach(function (x) { x.classList.remove('sel'); });
          b.classList.add('sel'); SND.tap(); setAnswer(+b.getAttribute('data-i'));
          if (!toNl && ex.k === 'mcT') say(opts[+b.getAttribute('data-i')].t);
        };
      });
      if ((toNl && S.auto) || ex.k === 'listen') say(ex.w.t);
    } else if (ex.k === 'type') {
      h = '<p class="q">Schrijf in het ' + lname + '</p><div class="prompt"><span class="emoji">' + ex.w.e + '</span> <b>' + esc(ex.w.nl) + '</b></div>' +
        '<input id="typeIn" class="typeIn" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"' +
        (L.rtl ? ' dir="auto"' : '') + ' placeholder="' + (L.roman ? 'In letters of in ' + lname + ' schrift' : 'Typ je antwoord') + '" enterkeyhint="done">' +
        (L.roman ? '<p class="small muted">Tip: typen in gewone letters mag ook, zoals bij de uitspraak.</p>' : '');
      box.innerHTML = h;
      var inp = $('typeIn');
      inp.oninput = function () { setAnswer(inp.value.trim() ? inp.value : null); };
      inp.onkeydown = function (e) { if (e.key === 'Enter' && run.answer) { e.preventDefault(); check(); } };
      setTimeout(function () { inp.focus(); }, 50);
    } else if (ex.k === 'pairs') {
      renderPairs(box, ex);
    } else if (ex.k === 'build' || ex.k === 'buildNl') {
      renderBuild(box, ex);
    } else if (ex.k === 'speak') {
      renderSpeak(box, ex);
    }
  }

  // Paartjes
  function renderPairs(box, ex) {
    var left = shuffle(ex.ws), right = shuffle(ex.ws), selL = null, selR = null, left2 = ex.ws.length;
    run.pairMiss = 0;
    box.innerHTML = '<p class="q">Tik de paartjes aan</p><div class="pairs"><div class="col" id="pl"></div><div class="col" id="pr"></div></div>';
    $('pl').innerHTML = left.map(function (w) { return '<button class="opt pair" data-id="' + w.id + '">' + tgt(w.t, w.r) + '</button>'; }).join('');
    $('pr').innerHTML = right.map(function (w) { return '<button class="opt pair" data-id="' + w.id + '">' + esc(w.nl) + '</button>'; }).join('');
    function tryMatch() {
      if (!selL || !selR) return;
      var a = selL, b = selR; selL = selR = null;
      if (a.getAttribute('data-id') === b.getAttribute('data-id')) {
        SND.good(); a.classList.add('matched'); b.classList.add('matched'); a.classList.remove('sel'); b.classList.remove('sel');
        a.disabled = b.disabled = true; left2--;
        var w = ex.ws.filter(function (x) { return x.id === a.getAttribute('data-id'); })[0];
        if (w) { var st = wstat(w); st.n++; st.s = Math.min(5, st.s + 1); }
        if (left2 === 0) { setAnswer(true); setTimeout(check, 350); }
      } else {
        SND.bad(); run.pairMiss++;
        [a, b].forEach(function (x) { x.classList.add('wrong'); x.classList.remove('sel'); setTimeout(function () { x.classList.remove('wrong'); }, 500); });
        var wa = ex.ws.filter(function (x) { return x.id === a.getAttribute('data-id'); })[0];
        if (wa) { var s2 = wstat(wa); s2.s = Math.max(0, s2.s - 1); s2.x++; }
      }
    }
    $('pl').querySelectorAll('button').forEach(function (b) {
      b.onclick = function () {
        if (selL) selL.classList.remove('sel'); selL = b; b.classList.add('sel');
        var w = ex.ws.filter(function (x) { return x.id === b.getAttribute('data-id'); })[0];
        if (w && S.auto) say(w.t);
        tryMatch();
      };
    });
    $('pr').querySelectorAll('button').forEach(function (b) {
      b.onclick = function () { if (selR) selR.classList.remove('sel'); selR = b; b.classList.add('sel'); SND.tap(); tryMatch(); };
    });
    $('btnCheck').hidden = true;
  }

  // Zinnen bouwen
  function tokensOf(text, rom, isNl) {
    var t = text.split(' '), r = rom ? rom.split(' ') : [];
    var out = [];
    t.forEach(function (x, i) {
      var tt = x.replace(PUNCT, '').trim();
      if (!tt) return;
      var rr = r[i] ? r[i].replace(PUNCT, '').trim() : '';
      out.push({ t: tt, r: rr });
    });
    if (out.length && (isNl || !L.roman)) {
      var f = out[0].t;
      if (!(isNl && /^Ana$/.test(f))) out[0].t = f.charAt(0).toLowerCase() + f.slice(1);
    }
    return out;
  }
  function renderBuild(box, ex) {
    var toNl = ex.k === 'buildNl';
    var s = ex.s;
    var right = toNl ? tokensOf(s.nl, '', true) : tokensOf(s.t, s.r, false);
    var inSentence = {}; right.forEach(function (x) { inSentence[x.t.toLowerCase()] = 1; });
    var extra = [];
    shuffle(allSentences()).forEach(function (o) {
      if (o.id === s.id) return;
      (toNl ? tokensOf(o.nl, '', true) : tokensOf(o.t, o.r, false)).forEach(function (x) {
        if (extra.length < 3 && !inSentence[x.t.toLowerCase()]) { inSentence[x.t.toLowerCase()] = 1; extra.push(x); }
      });
    });
    var bank = shuffle(right.concat(extra)).map(function (x, i) { x.i = i; return x; });
    run.buildRight = right; run.chosen = [];
    var rtl = !toNl && L.rtl;
    var h = '<p class="q">' + (toNl ? 'Wat betekent deze zin?' : 'Vertaal deze zin') + '</p>';
    if (toNl) h += '<div class="prompt sentence">' + tgt(s.t, s.r, 'big') + speakBtns(s.t) + '</div>';
    else h += '<div class="prompt sentence"><span class="emojiPim">' + PIM.svg('happy', S.wear) + '</span><div class="speech">' + esc(s.nl) + '</div></div>';
    h += '<div class="answerLine" id="ansLine"' + (rtl ? ' dir="rtl"' : '') + '></div><div class="bank" id="bank"' + (rtl ? ' dir="rtl"' : '') + '></div>';
    box.innerHTML = h;
    function tileHtml(x) {
      var showRom = !toNl && L.roman && S.roman && x.r;
      return '<span class="tt"' + (toNl ? '' : dirAttr()) + '>' + esc(x.t) + '</span>' + (showRom ? '<span class="tr">' + esc(x.r) + '</span>' : '');
    }
    function draw() {
      $('ansLine').innerHTML = run.chosen.map(function (x, k) { return '<button class="tile" data-k="' + k + '">' + tileHtml(x) + '</button>'; }).join('');
      $('bank').innerHTML = bank.map(function (x) {
        var used = run.chosen.indexOf(x) >= 0;
        return '<button class="tile' + (used ? ' used' : '') + '" data-i="' + x.i + '"' + (used ? ' disabled' : '') + '>' + tileHtml(x) + '</button>';
      }).join('');
      $('ansLine').querySelectorAll('.tile').forEach(function (b) {
        b.onclick = function () { run.chosen.splice(+b.getAttribute('data-k'), 1); SND.tap(); draw(); };
      });
      $('bank').querySelectorAll('.tile').forEach(function (b) {
        b.onclick = function () {
          var x = bank[+b.getAttribute('data-i')]; run.chosen.push(x); SND.tap();
          if (!toNl) say(x.t);
          draw();
        };
      });
      setAnswer(run.chosen.length ? run.chosen.map(function (x) { return x.t; }).join(' ') : null);
    }
    draw();
    if (toNl && S.auto) say(s.t);
  }

  // Uitspreken
  function renderSpeak(box, ex) {
    var it = ex.item, isSentence = !it.e;
    var h = '<p class="q">Zeg dit hardop</p><div class="prompt sentence">' + tgt(it.t, it.r, 'big') + speakBtns(it.t) +
      '<div class="nl small muted">' + esc(it.nl) + '</div></div>' +
      '<button class="mic" id="mic"><span>🎤</span><small>Tik en praat</small></button><div id="heard" class="heard"></div>';
    box.innerHTML = h;
    $('btnSkip').hidden = false;
    run.speakTries = 0; run.speakScore = null;
    var rec = null;
    $('mic').onclick = function () {
      if (rec) { try { rec.stop(); } catch (e) { /* al klaar */ } return; }
      try { speechSynthesis && speechSynthesis.cancel(); } catch (e) { /* niets */ }
      var mic = $('mic'); mic.classList.add('on'); mic.querySelector('small').textContent = 'Ik luister…';
      $('heard').innerHTML = '';
      rec = recognize(function (alts, err) {
        rec = null; mic.classList.remove('on'); mic.querySelector('small').textContent = 'Nog een keer';
        if (!alts) {
          if (err === 'not-allowed' || err === 'service-not-allowed' || err === 'not-supported' || err === 'start-failed') {
            srBroken = true;
            $('heard').innerHTML = '<p class="warn">Spraakherkenning werkt hier niet. Geef toegang tot de microfoon, of open Praatje in Safari zelf. Je kunt deze oefening overslaan.</p>';
          } else {
            $('heard').innerHTML = '<p class="warn">Ik hoorde niks. Houd je telefoon wat dichterbij en probeer het nog eens.</p>';
          }
          return;
        }
        run.speakTries++;
        var best = 0, bestAlt = alts[0];
        alts.forEach(function (a) { var s = similarity(a, it.t); if (s > best) { best = s; bestAlt = a; } });
        var pct = Math.round(best * 100);
        run.speakScore = Math.max(run.speakScore || 0, pct);
        var stars = pct >= 90 ? '⭐⭐⭐' : pct >= 70 ? '⭐⭐' : pct >= 45 ? '⭐' : '';
        var verdict = pct >= 90 ? 'Perfect!' : pct >= 70 ? 'Goed verstaanbaar!' : pct >= 45 ? 'Bijna! Luister nog eens en probeer opnieuw.' : 'Dat verstond ik nog niet. Luister en probeer opnieuw.';
        var h2 = '<div class="score ' + (pct >= 70 ? 'ok' : 'meh') + '"><div class="pct">' + pct + '%</div><div>' + stars + ' ' + verdict + '</div></div>' +
          '<p class="small muted">Ik hoorde: <b' + dirAttr() + '>' + esc(bestAlt) + '</b></p>';
        if (pct < 70 && L.roman) h2 += '<button class="btn ghost small" id="selfOk">Het klopte toch</button><p class="small muted">De iPhone schrijft soms andere tekens (zoals kanji) dan in de les. Klonk het goed? Tik dan hierboven.</p>';
        $('heard').innerHTML = h2;
        if (pct >= 70) SND.good();
        var so = $('selfOk'); if (so) so.onclick = function () { run.speakScore = 70; setAnswer('ok'); check(); };
        setAnswer('ok');
      });
    };
  }

  function check() {
    if (run.checked) { next(); return; }
    var ex = run.queue[run.i], ok = false, body = '', note = '';
    if (ex.k === 'intro') { var st0 = wstat(ex.w); st0.n++; run.i++; return renderOrFinish(); }
    if (ex.k === 'mcT' || ex.k === 'listen') { ok = run.opts[run.answer] === ex.w; body = tgt(ex.w.t, ex.w.r) + ' = ' + esc(ex.w.nl); }
    else if (ex.k === 'mcN') { ok = run.opts[run.answer] === ex.w; body = tgt(ex.w.t, ex.w.r) + ' = ' + esc(ex.w.nl); }
    else if (ex.k === 'type') {
      var r = checkTyped(run.answer, ex.w); ok = r.ok;
      body = tgt(ex.w.t, ex.w.r);
      if (r.accent) note = 'Let op de accenten: ';
    } else if (ex.k === 'pairs') { ok = run.pairMiss === 0; body = ok ? 'Alles in één keer goed.' : 'Gelukt, met ' + run.pairMiss + ' misser' + (run.pairMiss > 1 ? 's' : '') + '.'; ok = true; }
    else if (ex.k === 'build' || ex.k === 'buildNl') {
      var want = run.buildRight.map(function (x) { return x.t.toLowerCase(); }).join(' ');
      ok = run.answer.toLowerCase() === want;
      body = ex.k === 'build' ? tgt(ex.s.t, ex.s.r) : esc(ex.s.nl);
    } else if (ex.k === 'speak') {
      ok = (run.speakScore || 0) >= 70;
      body = tgt(ex.item.t, ex.item.r);
    }

    // statistiek
    if (ex.w && ex.k !== 'intro') {
      var st = wstat(ex.w); st.n++;
      if (ok) st.s = Math.min(5, st.s + 1); else { st.s = Math.max(0, st.s - 2); st.x++; }
    }
    if (ok) { run.correct++; run.combo++; run.bestCombo = Math.max(run.bestCombo, run.combo); }
    else {
      run.mistakes++; run.combo = 0;
      if ((run.mode === 'lesson' || run.mode === 'practice') && ex.k !== 'speak' && ex.k !== 'pairs' && (ex.retries || 0) < 2) {
        var again = {}; for (var k in ex) again[k] = ex[k]; again.retries = (ex.retries || 0) + 1;
        run.queue.push(again);
      }
    }
    if (run.mode === 'placement') {
      var pr = run.pres[ex.pu] || (run.pres[ex.pu] = { ok: 0, n: 0 }); pr.n++; if (ok) pr.ok++;
      if (pr.n - pr.ok >= 2) { run.failAt = ex.pu; run.queue = run.queue.slice(0, run.i + 1); }
    } else if (run.mode === 'jump' && run.mistakes > 1) { run.failed = true; run.queue = run.queue.slice(0, run.i + 1); }
    run.checked = true;
    var fb = $('feedback');
    fb.className = 'feedback ' + (ok ? 'good' : 'bad');
    $('fbPim').innerHTML = PIM.svg(ok ? 'cheer' : 'sad', S.wear);
    $('fbTitle').textContent = ok ? (Math.random() < 0.35 ? rnd(PRAISE[S.lang]) : rnd(['Goed zo!', 'Top!', 'Lekker bezig!', 'Helemaal goed!'])) : (ex.k === 'speak' ? 'Nog even oefenen' : 'Net niet');
    $('fbBody').innerHTML = (ok ? '' : (ex.k === 'speak' ? 'Luister nog eens: ' : 'Juist antwoord: ')) + note + body;
    fb.hidden = false;
    $('btnCheck').hidden = true; $('btnSkip').hidden = true;
    if (ok) SND.good(); else SND.bad();
    var combo = $('combo');
    if (ok && run.combo >= 3) { combo.textContent = '🔥 ' + run.combo + ' op rij'; combo.hidden = false; combo.classList.remove('pop'); void combo.offsetWidth; combo.classList.add('pop'); }
    else combo.hidden = true;
    if (ex.k === 'build' && ok) say(ex.s.t);
    if ((ex.k === 'mcT' || ex.k === 'type') && S.auto) say(ex.w.t);
    $('btnNext').focus();
  }
  function next() { run.i++; renderOrFinish(); }
  function renderOrFinish() { if (run.i >= run.queue.length) finish(); else renderEx(); }

  function finish() {
    progress();
    var perfect = run.mistakes === 0;
    var gained = 10 + (perfect ? 5 : 0) + (run.bestCombo >= 8 ? 3 : 0);
    var t = today();
    S.xp += gained; S.days[t] = (S.days[t] || 0) + gained; S.lessons++;
    var testMsg = '', testTitle = '', testSad = false;
    if (run.mode === 'lesson') LP().done[lessonKey(run.unit, run.lesson)] = 1;
    if (run.mode === 'placement') {
      var upto = run.failAt !== undefined ? run.failAt : C.length;
      markUnitsDone(upto); LP().placed = 1;
      testTitle = 'Instaptoets klaar!';
      testMsg = upto === 0 ? 'Je begint bij het begin. Prima plek, de eerste lessen gaan snel.' :
        upto >= C.length ? 'Alles vrijgespeeld! Je kunt elk thema doen wanneer je wilt.' :
        'Thema 1 t/m ' + upto + ' zijn vrijgespeeld. Je begint bij thema ' + (upto + 1) + ': <b>' + esc(C[upto].title) + '</b> (' + C[upto].lvl + ').';
    }
    if (run.mode === 'jump') {
      if (!run.failed) { markUnitsDone(run.target + 1); testTitle = 'Doorgeschoven! 🔑'; testMsg = 'Thema 1 t/m ' + (run.target + 1) + ' zijn vrijgespeeld.'; }
      else { testTitle = 'Net niet gehaald'; testSad = true; testMsg = 'Meer dan één fout, dus dit thema blijft nog dicht. Doe eerst de lessen, je kunt de toets later opnieuw proberen.'; }
    }
    var st = streak();
    S.best = Math.max(S.best, st);
    var freezeMsg = '';
    if (st > 0 && st % 7 === 0 && S.award7 !== st && S.freezes < 2) { S.freezes++; S.award7 = st; freezeMsg = ' Je verdiende een 🧊 streak-bevriezer!'; }
    var newAcc = [];
    Object.keys(ACC_INFO).forEach(function (k) {
      if (S.unlocked.indexOf(k) < 0 && ACC_INFO[k].ok()) { S.unlocked.push(k); S.wear.push(k); newAcc.push(k); }
    });
    save();

    var secs = Math.round((Date.now() - run.start) / 1000);
    var total = run.correct + run.mistakes;
    var acc = total ? Math.round(100 * run.correct / total) : 100;
    $('donePim').innerHTML = PIM.svg(testSad ? 'sad' : 'cheer', S.wear);
    $('doneTitle').textContent = testTitle || (perfect ? 'Foutloos! 🎯' : (run.practice ? 'Oefening klaar!' : 'Les klaar!'));
    $('doneStats').innerHTML =
      '<div class="ds xp"><b>+' + gained + '</b><span>XP</span></div>' +
      '<div class="ds acc"><b>' + acc + '%</b><span>goed</span></div>' +
      '<div class="ds time"><b>' + Math.floor(secs / 60) + ':' + ('0' + secs % 60).slice(-2) + '</b><span>tijd</span></div>';
    var ds = $('doneStreak');
    if (!run.streakBefore) {
      ds.innerHTML = '<div class="flame">🔥</div><b>' + st + (st === 1 ? ' dag' : ' dagen') + ' op rij!</b><span>' +
        (st === 1 ? 'Kom morgen terug om je streak te laten groeien.' : 'Zo blijft je ' + L.name + ' elke dag een beetje beter.') + freezeMsg + '</span>';
      ds.hidden = false;
    } else if (freezeMsg) { ds.innerHTML = '<span>' + freezeMsg + '</span>'; ds.hidden = false; }
    else ds.hidden = true;
    var du = $('doneUnlock');
    var duH = testMsg ? '<p>' + testMsg + '</p>' : '';
    if (newAcc.length) duH += '<p>🎁 Nieuw voor ' + esc(S.name) + ': <b>' + newAcc.map(function (k) { return ACC_INFO[k].name; }).join(', ') + '</b></p>';
    du.innerHTML = duH; du.hidden = !duH;
    if (!testSad) confetti(); else $('confetti').innerHTML = '';
    show('done'); SND.done();
    run = null;
  }

  function confetti() {
    var c = $('confetti'), cols = ['#A84A25', '#E2A72E', '#4F6B3D', '#9CAF88', '#3B2A20', '#FBF3E4'], h = '';
    for (var i = 0; i < 40; i++) {
      h += '<i style="left:' + Math.random() * 100 + '%;background:' + rnd(cols) + ';animation-delay:' + (Math.random() * 0.6).toFixed(2) + 's;animation-duration:' + (1.6 + Math.random() * 1.4).toFixed(2) + 's;transform:rotate(' + Math.round(Math.random() * 360) + 'deg)"></i>';
    }
    c.innerHTML = h;
  }

  // ---------- Hoofdscherm ----------
  function renderTop() {
    $('topFlag').textContent = L.flag;
    $('topStreak').querySelector('b').textContent = streak();
    $('topStreak').classList.toggle('dim', !counts(today()));
    $('topFreeze').querySelector('b').textContent = S.freezes;
    $('topXp').querySelector('b').textContent = S.xp;
    document.querySelectorAll('.pimName').forEach(function (e) { e.textContent = S.name; });
  }
  function moodAndText() {
    var h = new Date().getHours(), st = streak(), doneToday = counts(today()) && (S.days[today()] || 0) > 0, xt = xpToday();
    var greet = h < 12 ? 'Goedemorgen' : h < 18 ? 'Goedemiddag' : 'Goedenavond';
    if (!doneToday && (h < 6 || h >= 23)) return ['sleep', 'Zzz… o, jij bent het! Nog snel een lesje ' + L.name + '?'];
    if (doneToday && xt >= S.goal) return ['cheer', 'Dagdoel gehaald! 🎉 ' + (st > 1 ? st + ' dagen op rij. ' : '') + 'Tot morgen?'];
    if (doneToday) return ['happy', 'Mooi begin! Nog ' + (S.goal - xt) + ' XP voor je dagdoel.'];
    if (st > 0 && h >= 18) return ['sad', 'Je streak van ' + st + (st === 1 ? ' dag' : ' dagen') + ' staat op het spel! Eén lesje en hij is gered.'];
    if (st > 0) return ['happy', greet + '! ' + st + (st === 1 ? ' dag' : ' dagen') + ' op rij. Zullen we hem verlengen? 🔥'];
    if (S.lessons === 0) return ['happy', L.hello + ' Ik ben ' + S.name + '. Begin met je eerste les, het duurt maar een paar minuten.'];
    return ['think', greet + '! Zullen we vandaag weer een streak beginnen?'];
  }
  function renderLearn() {
    var mt = moodAndText();
    $('homePim').innerHTML = PIM.svg(mt[0], S.wear);
    $('homeBubble').textContent = mt[1];
    var xt = xpToday();
    $('goalText').textContent = Math.min(xt, S.goal) + ' / ' + S.goal + ' XP';
    $('goalBar').style.width = Math.min(100, Math.round(100 * xt / S.goal)) + '%';
    var cur = current(), h = '';
    var offs = [0, 56, 0, -56];
    var lastLvl = '';
    C.forEach(function (u, ui) {
      if (u.lvl !== lastLvl) { lastLvl = u.lvl; h += '<div class="lvlHead"><b>' + u.lvl + '</b><span>' + LVL_NAMES[u.lvl] + '</span></div>'; }
      var nDone = 0; for (var l = 0; l < LESSONS_PER_UNIT; l++) if (isDone(ui, l)) nDone++;
      var locked = !unlocked(ui, 0);
      h += '<div class="unit' + (locked ? ' locked' : '') + (nDone === LESSONS_PER_UNIT ? ' complete' : '') + '">' +
        '<div class="unitHead"><span class="ue">' + u.emoji + '</span><div><small>Thema ' + (ui + 1) + '</small><b>' + esc(u.title) + '</b></div><span class="uc">' + (nDone === LESSONS_PER_UNIT ? '👑' : nDone + '/' + LESSONS_PER_UNIT) + '</span>' +
        (nDone < LESSONS_PER_UNIT ? '<button class="jump" data-ju="' + ui + '" aria-label="Doorschuiftoets">🔑</button>' : '') + '</div><div class="nodes">';
      for (var li = 0; li < LESSONS_PER_UNIT; li++) {
        var d = isDone(ui, li), isCur = cur && cur.u === ui && cur.l === li, open = unlocked(ui, li);
        h += '<div class="nodeWrap" style="transform:translateX(' + offs[li] + 'px)">' +
          (isCur ? '<div class="startTag">START</div>' : '') +
          '<button class="node' + (d ? ' done' : '') + (isCur ? ' cur' : '') + (open ? '' : ' lock') + '" data-u="' + ui + '" data-l="' + li + '" aria-label="' + esc(LESSON_NAMES[li]) + '">' +
          (d ? '✓' : open ? ['⭐', '⭐', '💬', '🏆'][li] : '🔒') + '</button><small>' + LESSON_NAMES[li] + '</small></div>';
      }
      h += '</div></div>';
    });
    if (!cur) h += '<div class="allDone">' + PIM.svg('cheer', S.wear) + '<p>Je hebt alle lessen ' + esc(L.name) + ' gedaan! Blijf oefenen om je streak te houden, of probeer een andere taal.</p></div>';
    $('path').innerHTML = h;
    $('path').querySelectorAll('.unit.complete .unitHead').forEach(function (hd) {
      hd.onclick = function () { hd.parentNode.classList.toggle('open'); };
    });
    $('path').querySelectorAll('.jump').forEach(function (b) {
      b.onclick = function () {
        var ui = +b.getAttribute('data-ju');
        if (confirm('Doorschuiftoets voor thema ' + (ui + 1) + ' (' + C[ui].title + ')? 8 vragen, maximaal 1 fout. Haal je hem, dan zijn thema 1 t/m ' + (ui + 1) + ' vrijgespeeld.')) startJump(ui);
      };
    });
    $('path').querySelectorAll('.node').forEach(function (b) {
      b.onclick = function () {
        var u = +b.getAttribute('data-u'), l = +b.getAttribute('data-l');
        if (!unlocked(u, l)) { toast('🔒 Maak eerst de vorige les af.'); return; }
        startLesson(u, l);
      };
    });
    var c = $('path').querySelector('.node.cur');
    if (c && !renderLearn.scrolled && +c.getAttribute('data-u') > 0) { renderLearn.scrolled = true; setTimeout(function () { c.scrollIntoView({ block: 'center' }); }, 60); }
  }
  function renderStats() {
    var days = Object.keys(S.days).filter(function (k) { return S.days[k] > 0; }).length;
    $('statGrid').innerHTML = [
      ['🔥', streak(), 'dagen op rij'], ['🏅', S.best, 'langste streak'], ['⚡', S.xp, 'XP totaal'],
      ['📚', S.lessons, 'lessen gedaan'], ['🧠', wordsLearned(), 'woorden ' + L.name], ['📅', days, 'dagen actief']
    ].map(function (x) { return '<div class="stat"><span>' + x[0] + '</span><b>' + x[1] + '</b><small>' + x[2] + '</small></div>'; }).join('');
    // kalender: 5 weken, maandag eerst
    var t = today(), p = t.split('-'), now = new Date(+p[0], +p[1] - 1, +p[2]);
    var dow = (now.getDay() + 6) % 7, start = shift(t, -(dow + 28)), h = '';
    ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'].forEach(function (d) { h += '<b>' + d + '</b>'; });
    for (var i = 0; i < 35; i++) {
      var k = shift(start, i), future = k > t;
      var cls = future ? 'fut' : (S.days[k] > 0 ? 'fire' : S.frozen[k] ? 'ice' : '');
      h += '<span class="' + cls + (k === t ? ' now' : '') + '">' + (future ? '' : S.days[k] > 0 ? '🔥' : S.frozen[k] ? '🧊' : +k.slice(8)) + '</span>';
    }
    $('cal').innerHTML = h;
    $('closet').innerHTML = Object.keys(ACC_INFO).map(function (k) {
      var has = S.unlocked.indexOf(k) >= 0, on = S.wear.indexOf(k) >= 0;
      return '<button class="acc' + (has ? '' : ' locked') + (on ? ' on' : '') + '" data-acc="' + k + '">' +
        '<div class="accPim">' + PIM.svg('happy', [k]) + '</div><b>' + ACC_INFO[k].name + '</b><small>' + (has ? (on ? 'Aan' : 'Uit') : '🔒 ' + ACC_INFO[k].need) + '</small></button>';
    }).join('');
    $('closet').querySelectorAll('.acc').forEach(function (b) {
      b.onclick = function () {
        var k = b.getAttribute('data-acc');
        if (S.unlocked.indexOf(k) < 0) { toast('Nog niet verdiend: ' + ACC_INFO[k].need + '.'); return; }
        var i = S.wear.indexOf(k); if (i >= 0) S.wear.splice(i, 1); else S.wear.push(k);
        save(); renderStats(); SND.tap();
      };
    });
  }
  function renderSettings() {
    $('setGoal').value = String(S.goal);
    $('setSound').checked = S.sound; $('setAuto').checked = S.auto; $('setSpeak').checked = S.speak; $('setRoman').checked = S.roman;
    $('setName').value = S.name;
    var v = canSay() ? voiceFor(L.tts) : null;
    var info = canSay() ? (v ? 'Stem voor ' + L.name + ': ' + v.name + '. ' : 'Nog geen stem voor ' + L.name + ' gevonden. ') : 'Voorlezen wordt op dit toestel niet ondersteund. ';
    info += 'Mooiere stem? Op je iPhone: Instellingen › Toegankelijkheid › Gesproken materiaal › Stemmen › ' + L.name + ', en download een stem met "Verbeterd" of "Premium". Gratis.';
    if (!SR) info += ' Spraakherkenning voor de spreekoefeningen is in deze browser niet beschikbaar.';
    $('voiceInfo').textContent = info;
    $('verInfo').textContent = 'Praatje ' + VER + ' · alles blijft op dit toestel';
  }
  function renderHome() {
    renderTop(); renderLearn();
    if (!$('tabStats').hidden) renderStats();
    if (!$('tabSettings').hidden) renderSettings();
  }

  // ---------- Taal kiezen ----------
  function langButtons(el, onPick) {
    el.innerHTML = COURSE.ORDER.map(function (code) {
      var l = COURSE.LANGS[code], p = S.langs[code], n = p ? Object.keys(p.done).length : 0;
      return '<button class="langBtn' + (code === S.lang ? ' on' : '') + '" data-lang="' + code + '"><span class="flag">' + l.flag + '</span><b>' + l.name + '</b><small>' +
        (n ? n + ' van ' + (COURSE.forLang(code).length * LESSONS_PER_UNIT) + ' lessen' : (code === 'ar' || code === 'ja' ? 'met uitspraak in letters' : 'nieuw')) + '</small></button>';
    }).join('');
    el.querySelectorAll('.langBtn').forEach(function (b) { b.onclick = function () { onPick(b.getAttribute('data-lang')); }; });
  }

  function isNewLang() { var p = LP(); return !p.placed && !Object.keys(p.done).length && !Object.keys(p.words).length; }
  function chooseLang(code) {
    setLang(code); renderLearn.scrolled = false;
    show('home'); renderHome();
    if (isNewLang()) {
      $('levelPim').innerHTML = PIM.svg('think', S.wear);
      $('levelTitle').textContent = 'Hoeveel ' + L.name + ' ken je al?';
      $('levelSheet').hidden = false;
    } else toast(L.flag + ' ' + L.name + ' gekozen');
  }
  $('lvlZero').onclick = function () { LP().placed = 1; save(); $('levelSheet').hidden = true; renderHome(); };
  $('lvlTest').onclick = function () { $('levelSheet').hidden = true; startPlacement(); };
  $('btnPlacement').onclick = function () {
    if (confirm('Instaptoets doen? Wat je goed hebt, wordt vrijgespeeld. Je kunt hem altijd tussentijds stoppen.')) startPlacement();
  };

  // ---------- Knoppen ----------
  $('btnCheck').onclick = check;
  $('btnNext').onclick = next;
  $('btnSkip').onclick = function () {
    S.speakOffUntil = Date.now() + 60 * 60 * 1000; save();
    toast('Oké, het komende uur geen spreekoefeningen.');
    run.queue = run.queue.filter(function (e, i) { return i <= run.i || e.k !== 'speak'; });
    next();
  };
  $('btnQuit').onclick = function () {
    if (run && run.mode === 'placement' && run.i > 0) {
      if (!confirm('Toets stoppen? Wat je tot nu toe goed had, wordt vrijgespeeld.')) return;
      var curU = run.queue[Math.min(run.i, run.queue.length - 1)].pu;
      run.failAt = run.failAt !== undefined ? Math.min(run.failAt, curU) : curU;
      finish(); return;
    }
    if (run && run.i > 0 && !confirm('Stoppen? Je voortgang in deze les gaat verloren.')) return;
    try { speechSynthesis.cancel(); } catch (e) { /* niets */ }
    run = null; show('home'); renderHome();
  };
  $('btnDone').onclick = function () { show('home'); renderLearn.scrolled = false; renderHome(); };
  $('btnPractice').onclick = startPractice;
  $('btnLang').onclick = function () {
    langButtons($('langList'), function (code) { $('langSheet').hidden = true; chooseLang(code); });
    $('langSheet').hidden = false;
  };
  $('langSheet').onclick = function (e) { if (e.target === $('langSheet') || e.target.hasAttribute('data-close')) $('langSheet').hidden = true; };
  document.querySelectorAll('.nav button').forEach(function (b) {
    b.onclick = function () {
      document.querySelectorAll('.nav button').forEach(function (x) { x.classList.toggle('on', x === b); });
      ['tabLearn', 'tabStats', 'tabSettings'].forEach(function (t) { $(t).hidden = t !== b.getAttribute('data-tab'); });
      window.scrollTo(0, 0);
      renderHome();
    };
  });
  $('setGoal').onchange = function () { S.goal = +this.value; save(); renderTop(); };
  $('setSound').onchange = function () { S.sound = this.checked; save(); };
  $('setAuto').onchange = function () { S.auto = this.checked; save(); };
  $('setSpeak').onchange = function () { S.speak = this.checked; S.speakOffUntil = 0; save(); };
  $('setRoman').onchange = function () { S.roman = this.checked; save(); };
  $('setName').onchange = function () { S.name = this.value.trim() || 'Pim'; save(); renderTop(); };

  $('btnExport').onclick = function () {
    var name = 'praatje-backup-' + today() + '.json';
    var blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
    var file = null;
    try { file = new File([blob], name, { type: 'application/json' }); } catch (e) { file = null; }
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: 'Praatje back-up' }).catch(function () { /* geannuleerd */ });
    } else {
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    }
  };
  $('btnImport').onclick = function () { $('importFile').click(); };
  $('importFile').onchange = function () {
    var f = this.files[0]; if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var d = JSON.parse(rd.result);
        if (!d || d.v !== 1 || typeof d.langs !== 'object') throw new Error('x');
        if (!confirm('Back-up terugzetten? Je huidige voortgang op dit toestel wordt vervangen.')) return;
        var base = fresh(); for (var k in d) base[k] = d[k]; S = base; save();
        setLang(S.lang && COURSE.LANGS[S.lang] ? S.lang : 'es'); renderHome(); toast('Back-up teruggezet ✓');
      } catch (e) { toast('Dit is geen geldige Praatje-back-up.'); }
    };
    rd.readAsText(f); this.value = '';
  };
  $('btnReset').onclick = function () {
    if (!confirm('Alles wissen? Je XP, streak en voortgang in alle talen zijn dan weg. Dit kan niet ongedaan worden.')) return;
    if (!confirm('Echt zeker? Laatste kans.')) return;
    localStorage.removeItem(KEY); S = fresh(); save(); location.reload();
  };

  // ---------- Start ----------
  function start() {
    if (!S.lang || !COURSE.LANGS[S.lang]) {
      $('welcomePim').innerHTML = PIM.svg('cheer', []);
      langButtons($('langPick'), function (code) { chooseLang(code); });
      show('welcome');
      return;
    }
    migrate();
    setLang(S.lang);
    applyFreezes();
    show('home'); renderHome();
  }
  start();
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !run && !$('home').hidden) renderHome(); });

  // Offline werken + automatisch bijwerken
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').catch(function () { /* geen offline */ });
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (hadController && !run) location.reload(); });
  }

  window.__praatje = { run: function () { return run; }, S: function () { return S; }, makeLesson: function (u, l) { return makeLesson(u, l); }, similarity: function (a, b) { return similarity(a, b); }, checkTyped: function (i, w) { return checkTyped(i, w); }, C: function () { return C; } };
})();
