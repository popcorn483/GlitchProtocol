/* The characters' voices in conversation (v220): squeaky cartoon chatter, as the worms talk in Worms - no real words, a quick run
   of high, bright syllables in time with the line, each character with a pitch of their own. Every syllable is a buzzing note
   through two vowel filters (the vowels of the line's own words, so it rises and falls like the sentence), with a tick of noise for
   its consonant; a pause at each comma and full stop, a lift at a question. Robots chirp in square-wave steps; PIXEL beeps.
   v281: the chatter is the default again (with a wider cast of voices: each person their own register, pace and vowel colour);
   the device's speech voices below are an option in Settings.
   v280: real voices. People now say their lines out loud in the device's own speech voices - every English one it has, the
   natural/online ones first, British and Irish ones most of all - each person given a voice of their own (from their name, so
   the same every time) and a pitch and pace of their own on top, so even a device with three voices gives a whole school of
   them: pupils young and quick, teachers older. The robots and PIXEL keep their chirps. Settings > Sound: Real voices /
   Cartoon chatter / Off. Where the device has no English voice, the chatter stands in. */
(function (BC) {
  'use strict';
  var ctx = null, bus = null, NOISE = null, live = [], until = 0;
  function ac() {
    if (!ctx) { ctx = (BC.Audio && BC.Audio.unlock && BC.Audio.unlock()) || null; if (!ctx) try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ctx.state === 'suspended') try { ctx.resume(); } catch (e) {}
    if (!bus) { bus = ctx.createGain(); bus.gain.value = 1; var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 160; bus.connect(hp); hp.connect(ctx.destination);
      var n = ctx.sampleRate, b = ctx.createBuffer(1, n, n), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; NOISE = b; }
    return ctx;
  }
  // vowel formants (Hz), lifted for the small squeaky voices
  var VOW = { a: [800, 1250], e: [520, 1950], i: [330, 2450], o: [520, 920], u: [360, 820], y: [330, 2300] };
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
  // a character's voice from who they are: { f: pitch, rate: syllables a second, fm: formant lift, wave, robot, wob }
  function voice(who) { var V = voice0(who); if (V.robot || !who) return V;
    // (v281) a whole cast, not one squeak: from the name, each person's own register (low and gravelly to high and bright), pace
    //  and vowel colour - the same every time they speak
    var key = String(who.id || who.name || '') + '|' + String(who.name || ''), a = hash(key + '#a'), b = hash(key + '#b'), c = hash(key + '#c');
    V.f *= 0.78 + a * 0.5; V.rate *= 0.85 + b * 0.3; V.fm *= 0.86 + c * 0.24; V.wob *= 0.7 + b * 0.8;
    if (a < 0.18) V.wave = 'triangle'; else if (a > 0.86) V.wave = 'square'; return V; }
  function voice0(who) {
    who = who || {}; var name = String(who.name || ''), id = String(who.id || name), h = hash(id + '|' + name), k = who.kind || '';
    if (id === 'pix' || /^PIXEL$/.test(name)) return { f: 880, rate: 15, fm: 1.6, wave: 'square', robot: true, wob: 0, vol: 0.05 };
    if (id === 'me' || name === 'You') return { f: 430, rate: 13, fm: 1.35, wave: 'sawtooth', robot: false, wob: 0.06, vol: 0.075 };
    if (k === 'robot' || /bot\b|-bot|Bot$/i.test(name) || /switch/i.test(who.role || '')) return { f: 240 + h * 160, rate: 12, fm: 1.25, wave: 'square', robot: true, wob: 0, vol: 0.055 };
    var fem = who.fem != null ? who.fem : /^(Mrs|Miss|Ms|Mx)\b/.test(name);
    if (k === 'pupil' || /pupil/i.test(who.role || '')) return { f: (fem ? 560 : 470) + h * 110, rate: 14 + h * 2, fm: 1.45, wave: 'sawtooth', robot: false, wob: 0.07, vol: 0.075 };
    if (/^Mr\b/.test(name) || (!fem && /^(Dr|Sir)\b/.test(name))) return { f: 300 + h * 90, rate: 12 + h * 2, fm: 1.25, wave: 'sawtooth', robot: false, wob: 0.05, vol: 0.08 };
    if (fem) return { f: 400 + h * 100, rate: 12.5 + h * 2, fm: 1.35, wave: 'sawtooth', robot: false, wob: 0.05, vol: 0.075 };
    return { f: 330 + h * 200, rate: 12.5 + h * 2, fm: 1.3, wave: 'sawtooth', robot: false, wob: 0.06, vol: 0.075 };
  }
  // the line as syllables: [vowel, onset consonants, pause after (s), question]
  function syllables(text) {
    var t = String(text || '').replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').toLowerCase(), out = [], q = /\?\s*$/.test(t.trim());
    var words = t.split(/(\s+)/), sylls = 0;
    for (var i = 0; i < words.length && sylls < 46; i++) { var w = words[i]; if (!w.trim()) continue;
      var core = w.replace(/[^a-z']/g, ''), m = core.match(/[^aeiouy]*[aeiouy]+/g) || (core ? [core + 'a'] : []); if (!m.length && /\d/.test(w)) m = ['e', 'o'];
      m = m.slice(0, 4);
      var pz = /[.!?…]$/.test(w) ? 0.26 : /[,;:—-]$/.test(w) ? 0.15 : 0.035;
      m.forEach(function (g, j) { var v = (g.match(/[aeiouy]/) || ['a'])[0], on = g.replace(/[aeiouy]+$/, ''); out.push([v, on, j === m.length - 1 ? pz : 0, false]); sylls++; }); }
    if (out.length && q) out[out.length - 1][3] = true;
    return out;
  }
  function stop() {
    var c = ctx; if (!c) return; var now = c.currentTime;
    live.forEach(function (n) { try { if (n.gain) { n.gain.cancelScheduledValues(now); n.gain.setTargetAtTime(0, now, 0.012); } if (n.stop) n.stop(now + 0.06); } catch (e) {} }); live = []; until = 0;
  }
  function on() { return false; }   // (v381: the characters' voices are gone - no chatter, no device voices: the lines are read on screen)
  function speak(text, who) {
    stop(); if (!on()) return 0; var c = ac(); if (!c) return 0; var V = voice(who), S = syllables(text); if (!S.length) return 0; if (who && who.gain) V.vol *= who.gain;   // (v262: overheard chatter, quieter with distance)
    var t = c.currentTime + 0.05, dur = 1 / V.rate, n = S.length;
    S.forEach(function (sy, k) {
      var u = k / Math.max(1, n - 1), F = VOW[sy[0]] || VOW.a, len = dur * (0.62 + Math.random() * 0.3);
      // the tune: a lift at the start of each phrase, falling through it; up at a question's end; a wobble of its own per syllable
      var f = V.f * (1.12 - 0.22 * u + (sy[3] ? 0.35 : 0) + (Math.random() - 0.5) * 2 * (V.robot ? 0.18 : V.wob));
      if (V.robot) f = Math.round(f / 40) * 40;
      var o = c.createOscillator(), g = c.createGain(), f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(), mix = c.createGain();
      o.type = V.wave; o.frequency.setValueAtTime(f, t); if (!V.robot) o.frequency.exponentialRampToValueAtTime(f * (sy[3] && k === n - 1 ? 1.3 : 0.9 + Math.random() * 0.15), t + len);
      f1.type = 'bandpass'; f1.frequency.value = F[0] * V.fm; f1.Q.value = 5; f2.type = 'bandpass'; f2.frequency.value = F[1] * V.fm; f2.Q.value = 7;
      o.connect(f1); o.connect(f2); f1.connect(mix); f2.connect(mix); mix.gain.value = 1; mix.connect(g); g.connect(bus);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(V.vol * 6.5, t + 0.008); g.gain.exponentialRampToValueAtTime(V.vol * 4, t + len * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.start(t); o.stop(t + len + 0.02); live.push(o); live.push(g);
      if (sy[1] && /[stkpcfhzx]/.test(sy[1]) && NOISE) {   // (a consonant's tick: a breath of bright noise before the vowel)
        var ns = c.createBufferSource(), nf = c.createBiquadFilter(), ng = c.createGain(); ns.buffer = NOISE; nf.type = 'bandpass'; nf.frequency.value = /[sz]/.test(sy[1]) ? 6500 : /[fh]/.test(sy[1]) ? 3500 : 2600; nf.Q.value = 1.2;
        ns.connect(nf); nf.connect(ng); ng.connect(bus); var tn = Math.max(c.currentTime, t - 0.012);
        ng.gain.setValueAtTime(0.0001, tn); ng.gain.exponentialRampToValueAtTime(V.vol * 1.8, tn + 0.004); ng.gain.exponentialRampToValueAtTime(0.0001, tn + 0.03);
        ns.start(tn, Math.random() * 0.5); ns.stop(tn + 0.035); live.push(ns); }
      t += dur + sy[2];
    });
    until = t; return t - c.currentTime;
  }
  // ---------------- v280: real voices ----------------
  var SS = window.speechSynthesis || null, POOL = null, CAST = {}, tok = 0, sayUntil = 0;
  var FEMN = /\b(sonia|libby|maisie|emily|hollie|abbi|bella|olivia|ethel|aria|ana|ava|emma|jenny|michelle|natasha|clara|neerja|molly|leah|luna|zira|hazel|susan|karen|moira|tessa|samantha|fiona|kate|serena|martha|victoria|allison|catherine|heera|nora|amy|ellie|isla|veena|yasmin|rosa|elsa|imani|ezinne|jane|nancy|sara|ashley|cora|elizabeth|monica|amber|anna|joanna|kendra|kimberly|salli|ivy|niamh|orla|aoife|siobhan|grace|female|woman)\b/i;
  var MALN = /\b(ryan|thomas|connor|conor|alfie|elliot|ethan|noah|oliver|guy|davis|tony|jason|brian|christopher|eric|roger|steffan|william|mitchell|liam|prabhat|luke|wayne|james|abeo|chilemba|elimu|david|george|mark|daniel|arthur|rishi|aaron|fred|alex|tom|gordon|lee|andrew|matthew|joey|justin|kevin|russell|brandon|ravi|sean|declan|patrick|kai|male|man)\b/i;
  function style() { return 'off'; try { var v = localStorage.getItem('mbctf-voices'); return v === '0' ? 'off' : v === 'real' ? 'real' : 'cartoon'; } catch (e) { return 'cartoon'; } }   // (v281: the chatter by default - the device voices are there to choose)
  function loadPool() {
    if (!SS) return null; var vs = []; try { vs = SS.getVoices() || []; } catch (e) {} if (!vs.length) return null;
    var P = { f: [], m: [], kid: [], any: [] };
    vs.filter(function (v) { return /^en([-_]|$)/i.test(v.lang || ''); }).forEach(function (v) {
      var n = v.name || '', nat = /natural|neural|online|premium|enhanced|google|siri/i.test(n), local = /en[-_](gb|ie)/i.test(v.lang) || /united kingdom|ireland|\buk\b/i.test(n);
      var g = /google us english$/i.test(n) ? 'f' : FEMN.test(n) ? 'f' : MALN.test(n) ? 'm' : '';
      var e = { v: v, nat: nat, w: local ? 3 : 1 };   // (the local accents weigh three times as much)
      if (/maisie|\bana\b/i.test(n)) P.kid.push(e);   // (the young voices: for pupils)
      if (g) P[g].push(e); else { P.f.push(e); P.m.push(e); }
      P.any.push(e); });
    ['f', 'm', 'kid', 'any'].forEach(function (k) { var nat = P[k].filter(function (e) { return e.nat; });   // (the natural voices on their own where there are enough of them)
      if (nat.length >= 3) P[k] = nat; });
    if (!P.any.length) return null;
    if (!P.f.length) P.f = P.any; if (!P.m.length) P.m = P.any;
    return P; }
  if (SS) { POOL = loadPool(); try { SS.addEventListener('voiceschanged', function () { POOL = loadPool(); CAST = {}; }); } catch (e) {} }
  function pickW(list, h) { var tot = 0; list.forEach(function (e) { tot += e.w; }); var x = h * tot; for (var i = 0; i < list.length; i++) { x -= list[i].w; if (x < 0) return list[i].v; } return list[list.length - 1].v; }
  // who they are -> { voice, pitch, rate }: the same for the same person every time
  function cast(who) {
    who = who || {}; var name = String(who.name || ''), id = String(who.id || name), key = id + '|' + name; if (CAST[key]) return CAST[key];
    if (!POOL) POOL = loadPool(); if (!POOL) return null;
    var h = hash(key), h2 = hash(key + '#p'), h3 = hash(key + '#r'), h4 = hash(key + '#k'), k = who.kind || '';
    var pupil = k === 'pupil' || /pupil|cadet|squad|year \d|student/i.test(who.role || '') || id === 'me' || name === 'You';
    var fem = who.fem != null ? who.fem : /^(Mrs|Miss|Ms|Mx)\b/.test(name) ? true : /^(Mr|Sir)\b/.test(name) ? false : h4 < 0.5;
    var list = fem ? POOL.f : POOL.m, v, pitch, rate;
    if (pupil) {
      if (POOL.kid.length && h4 < 0.35) { v = pickW(POOL.kid, h); pitch = 0.95 + h2 * 0.2; }   // (now and then one of the young voices themselves)
      else { v = pickW(list, h); pitch = fem ? 1.2 + h2 * 0.3 : 1.1 + h2 * 0.3; }
      rate = 1.02 + h3 * 0.16; }
    else { v = pickW(list, h); pitch = fem ? 0.92 + h2 * 0.28 : 0.72 + h2 * 0.3; rate = 0.9 + h3 * 0.16; }
    return (CAST[key] = { v: v, pitch: pitch, rate: rate }); }
  function clean(text) {
    return String(text || '').replace(/<br\s*\/?>/gi, '. ').replace(/<[^>]*>/g, ' ').replace(/&mdash;|&ndash;|—|–/g, ', ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, ' and ').replace(/&[a-z#0-9]+;/gi, ' ')
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2190}-\u{21FF}\u{25A0}-\u{25FF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, ' ').replace(/[▸▶•·]/g, ' ')
      .replace(/\bCTF\b/g, 'C T F').replace(/\bICT\b/g, 'I C T').replace(/\s+/g, ' ').trim().slice(0, 320); }
  function realStop() { tok++; sayUntil = 0; if (SS) try { SS.cancel(); } catch (e) {} }
  function sayReal(text, who) {
    var C = cast(who), t = clean(text); if (!C || !t) return -1;
    var my = ++tok; try { SS.cancel(); } catch (e) {}
    var u = new SpeechSynthesisUtterance(t); u.voice = C.v; u.lang = C.v.lang; u.pitch = Math.max(0.1, Math.min(2, C.pitch)); u.rate = C.rate;
    u.volume = who && who.gain ? Math.max(0.12, Math.min(1, who.gain * 1.15)) : 1;
    u.onend = u.onerror = function () { if (my === tok) sayUntil = 0; };
    var est = 0.35 + t.length / (14.5 * C.rate); sayUntil = Date.now() + est * 1000;
    setTimeout(function () { if (my !== tok) return; try { if (SS.paused) SS.resume(); SS.speak(u); } catch (e) {} }, 40);   // (a beat after the cancel: some browsers drop a line spoken straight after one)
    return est; }
  function say(text, who) {
    var st = style(); if (st === 'off') { stop(); realStop(); return 0; }
    if (st === 'real' && SS && !(voice(who).robot)) { stop(); var d = sayReal(text, who); if (d >= 0) return d; }
    realStop(); return speak(text, who); }
  function stopAll() { stop(); realStop(); }
  BC.Babble = { speak: say, chatter: speak, stop: stopAll, voice: voice, cast: cast, style: style, on: function () { return style() !== 'off'; },
    set: function (v) { try { localStorage.setItem('mbctf-voices', v === true ? 'real' : v === false ? '0' : v === 'off' ? '0' : String(v)); } catch (e) {} if (v === false || v === 'off') stopAll(); },
    count: function () { if (!POOL) POOL = loadPool(); return POOL ? POOL.any.length : 0; },
    talking: function () { return (!!ctx && ctx.currentTime < until) || (!!SS && (SS.speaking || Date.now() < sayUntil)); } };
})(window.BC = window.BC || {});
