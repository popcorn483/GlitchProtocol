/* 📱 Messages (v272): your phone in the game. The story texts you - Mr Butler, the School Office (every morning, at lunch and at home
   time), the Cadet Squad by name, PIXEL, ADA's broken night-time broadcasts, NullSec's taunts and "K" - set off by the jobs you
   finish, the time of day and the choices you make. Some messages ask you to reply: what you choose can start a story (js/chronicle.js
   "The Insider"), earn XP or change what happens later. A new message pops up at the top and the 📱 button shows how many are unread.
   The phone also lets you wait: till the evening, or the next morning (js/day.js). Everything is saved with your game.
   (v378) Contacts: every teacher, their subject and where to find them (room and floor), searchable, and 🧭 Find - the guide's arrow
   then leads you along the corridors and up the stairs to them (js/play.js guidePerson) - or (v380) ✨ Teleport straight there. */
(function (BC) {
  'use strict';
  var S = BC.Story || {}, DEFS = S.MSGS || [], C = S.CONTACTS || {}, BYID = {}, T = 0, chkT = 0, Q = [], lastAt = -99, EL = null, BTN = null, open = null, busyOn = false, inited = false, tab = 'home';
  DEFS.forEach(function (d) { BYID[d.id] = d; });
  var TRIG = ['q', 'qs', 'at', 'dark', 'after', 'flag', 'boss'];
  function G() { return BC.game && BC.game.state && BC.game.state(); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function st() { var g = G(); if (!g) return null; g.flags = g.flags || {}; return g.flags.msg || (g.flags.msg = { log: [], fired: {}, unread: 0 }); }
  function done(id) { var g = G(); return !!(g && g.q && g.q[id] && g.q[id].done); }
  function started(id) { var g = G(); return !!(g && g.q && g.q[id] && g.q[id].started); }
  function flagOK(c) { var g = G(); if (!c || !g) return true; var v = g.flags[c.f]; return c.v === undefined ? !!v : v === c.v; }
  function now() { return BC.day ? BC.day.now() : { d: 0, m: 600, day: 'Mon', hm: '10:00' }; }
  function chapter() { var g = G(), ch = 0; if (!g || !g.q) return 0; Object.keys(S.Q || {}).forEach(function (k) { var q = S.Q[k]; if (q.main && done(k) && q.ch > ch) ch = q.ch; }); return ch; }
  function cname(c) {
    var m = /^c(\d+)$/.exec(c); if (m) return BC.cadet ? BC.cadet(+m[1]) : 'Cadet';
    if (c === 'k') { var g = G(), q = g && g.q && g.q.x_insider; if (q && (q.done || q.s > 0)) return 'Kai R. (“K”)'; }
    return (C[c] || [c])[0]; }
  function cicon(c) { var m = /^c(\d+)$/.exec(c); if (m) { var r = BC.cadetRole ? BC.cadetRole(BC.cadet(+m[1])) : null; return r ? r.ic : '🚩'; } return (C[c] || [0, '💬'])[1]; }
  function isCad(c) { return /^c\d+$/.test(c) || c === 'squad'; }
  function txt(t) { t = BC.cadetText ? BC.cadetText(t) : t; t = t.replace(/\{role(\d+)\}/g, function (m, i) { var r = BC.cadetRole ? BC.cadetRole(BC.cadet(+i)) : null; return r ? r.r : 'cyber security'; }); return t; }
  function html(t) { return esc(txt(t)).replace(/\n/g, '<br>'); }

  // ---------------- when a message is due ----------------
  function ready(M, ms) {
    if (!TRIG.some(function (k) { return M[k] !== undefined; })) return false;   // (sent only as a follow-on)
    if (M.after && !done(M.after)) return false; if (M.before && done(M.before)) return false;
    if (M.q && !done(M.q)) return false; if (M.qs && !started(M.qs)) return false; if (M.notStarted && started(M.notStarted)) return false;
    if (M.flag && !flagOK(M.flag)) return false; var g = G(); if (M.ifNot && g.flags[M.ifNot]) return false;
    var n = now();
    if (M.at) { var a = M.at[0], b = M.at[1]; if (!(a <= b ? n.m >= a && n.m < b : n.m >= a || n.m < b)) return false; }
    if (M.dark && !(BC.day && BC.day.dark())) return false;
    if (M.boss) { var B = BC.game.boss && BC.game.boss(); if (!B || !(B.hp > 0) || done('f_boss')) return false; }
    if (M.nextDay) { var fd = ms.fired[M.nextDay + '#d']; if (fd === undefined || fd >= n.d) return false; }
    return true;
  }
  function keyOf(M) { return M.daily ? M.id + '@' + now().d : M.id; }
  function init() {   // (a game saved before the phone: what has already happened is not texted all at once)
    var ms = st(); if (!ms || ms.init) return; ms.init = 1;
    DEFS.forEach(function (M) { if ((M.q && done(M.q)) || (M.qs && started(M.qs) && done(M.qs))) ms.fired[M.id] = 1; });
    if (done('p_arrive')) { ms.fired.firstbell = 1; }
  }
  function check() {
    var ms = st(); if (!ms) return; if (!inited) { inited = true; init(); }
    var n = now();
    Object.keys(ms.fired).forEach(function (k) { var at = k.indexOf('@'); if (at > 0 && +k.slice(at + 1) < n.d - 1) delete ms.fired[k]; });   // (yesterday's daily ones forgotten)
    DEFS.forEach(function (M) { var k = keyOf(M); if (ms.fired[k] || !ready(M, ms)) return; ms.fired[k] = 1; ms.fired[M.id + '#d'] = n.d; queue(M, M.delay || 2); });
  }
  function queue(M, delay) { Q.push({ M: M, at: T + (delay || 2) }); }
  function deliver(M) {
    var ms = st(); if (!ms) return; var n = now(), x = typeof M.x === 'function' ? M.x({ day: n.d, ch: chapter() }) : M.x;
    var e = { k: M.id, c: M.from, x: x, t: [n.d, Math.floor(n.m)] }; if (M.opts) e.o = M.opts.map(function (o) { return o.t; });
    ms.log.push(e); if (ms.log.length > 220) ms.log.splice(0, ms.log.length - 220); ms.unread = (ms.unread || 0) + (open === M.from ? 0 : 1);
    if (M.fx) effect(M.fx);
    if (M.then && !M.opts) M.then.forEach(function (id, i) { if (BYID[id]) queue(BYID[id], (BYID[id].delay || 3) + i * 2); });
    var pre = txt(x).replace(/\n/g, ' '); if (pre.length > 90) pre = pre.slice(0, 88) + '…';
    if (BC.game && BC.game.toast) BC.game.toast('📱 <b>' + esc(cname(M.from)) + '</b><small>' + esc(pre) + '</small>', 4200);
    ping(); badge(); if (EL && !EL.hidden) render();
    if (BC.game.save) BC.game.save();
  }
  function effect(fx) {
    var m = /^boss:([\d.]+)$/.exec(fx); if (!m) return; var B = BC.game.boss && BC.game.boss(); if (!B || !(B.hp > 0)) return;
    B.hp = Math.max(1, Math.round(B.hp - B.max * (1 - +m[1]))); }
  var AC = null;
  function ping() { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); var c = AC, t0 = c.currentTime + 0.01;
    [[1318, 0], [1760, 0.09]].forEach(function (f) { var o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f[0]; g.gain.setValueAtTime(0, t0 + f[1]); g.gain.linearRampToValueAtTime(0.06, t0 + f[1] + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t0 + f[1] + 0.35); o.connect(g); g.connect(c.destination); o.start(t0 + f[1]); o.stop(t0 + f[1] + 0.4); }); } catch (e) { } }
  function answer(e, i) {
    var ms = st(), M = BYID[e.k]; if (!ms || !M || !M.opts || e.a !== undefined) return; var o = M.opts[i]; if (!o) return; e.a = i; var n = now();
    ms.log.push({ k: e.k, c: e.c, x: o.t, me: true, t: [n.d, Math.floor(n.m)] });
    var g = G(); if (o.set) Object.keys(o.set).forEach(function (k) { g.flags[k] = o.set[k]; });
    if (o.start && S.Q[o.start]) startQuest(o.start);
    if (o.right && o.xp && BC.game.reward) BC.game.reward(o.xp, Math.round(o.xp / 3));
    if (o.right && BC.game.sfx) BC.game.sfx('good');
    (o.then || []).forEach(function (id, k) { if (BYID[id]) queue(BYID[id], (BYID[id].delay || 3) + k * 2); });
    if (BC.game.save) BC.game.save(); render();
  }
  function startQuest(id) {   // (a quest taken on from a text: started, with its banner)
    var g = G(), q = g.q[id] || (g.q[id] = { s: 0, done: false, started: false }); if (q.started || q.done) return; q.started = true;
    if (BC.game.toast) BC.game.toast('📜 <b>New side quest</b><small>' + esc(S.Q[id].title) + '</small>', 3600); if (BC.game.sfx) BC.game.sfx('quest'); }

  // ---------------- the phone ----------------
  function css() { if (document.getElementById('gMsgCss')) return; var s = document.createElement('style'); s.id = 'gMsgCss'; s.textContent =
    '#gMsg{position:fixed;inset:0;z-index:23;display:grid;place-items:center;background:rgba(6,10,16,.55)}#gMsg[hidden]{display:none}' +
    '#gMsg .ph{width:min(420px,94vw);height:min(680px,88vh);display:flex;flex-direction:column;background:#0e1520;border:1px solid rgba(255,255,255,.12);border-radius:22px;box-shadow:0 20px 60px rgba(0,0,0,.6);overflow:hidden;color:#e8f0f8;font:14px/1.4 system-ui,"Segoe UI",Arial,sans-serif}' +
    '#gMsg .hd{display:flex;align-items:center;gap:8px;padding:12px 14px;background:#16202e;border-bottom:1px solid rgba(255,255,255,.08)}#gMsg .hd b{flex:1;font-size:16px}#gMsg button{font:inherit;color:#fff;background:#243246;border:1px solid rgba(255,255,255,.14);border-radius:10px;padding:6px 10px;cursor:pointer}' +
    '#gMsg .ck{padding:8px 14px;background:#121b27;color:#9fb3c8;font-size:12.5px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}#gMsg .ck span{flex:1 1 100%}#gMsg .ck button{font-size:12px;padding:5px 9px}' +
    '#gMsg .ls{flex:1;overflow:auto}#gMsg .th{display:flex;gap:10px;align-items:center;padding:11px 14px;border-bottom:1px solid rgba(255,255,255,.06);cursor:pointer}#gMsg .th:hover{background:#162131}' +
    '#gMsg .av{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:#1d2a3b;font-size:19px;flex:none}#gMsg .av.cad{background:#0f3324;box-shadow:0 0 0 2px #39ff9e inset}' +
    '#gMsg .th .nm{font-weight:700}#gMsg .th .nm.cad{color:#39ff9e}#gMsg .th .pv{color:#9fb3c8;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:250px}#gMsg .th .tm{margin-left:auto;color:#6f8399;font-size:11px;text-align:right}' +
    '#gMsg .th .un{display:inline-block;background:#ff4757;color:#fff;border-radius:9px;padding:0 6px;font-size:11px;margin-top:3px}' +
    '#gMsg .cv{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px}#gMsg .bb{max-width:82%;padding:8px 11px;border-radius:14px;background:#1f2c3e;align-self:flex-start}#gMsg .bb.me{background:#2b6cb0;align-self:flex-end}' +
    '#gMsg .bb small{display:block;color:#8aa0b6;font-size:10.5px;margin-top:3px}#gMsg .bb.me small{color:#cfe3ff}#gMsg .bb.ada{font-family:ui-monospace,Consolas,monospace;background:#1b2238;color:#b6c8ff}#gMsg .bb.ns{background:#2a0f17;color:#ffb3c1}' +
    '#gMsg .rp{padding:10px 12px;border-top:1px solid rgba(255,255,255,.08);display:flex;flex-direction:column;gap:7px;background:#121b27}#gMsg .rp button{text-align:left;background:#1d3a5f}' +
    '#gMsg .tb{display:flex;gap:4px;padding:6px 8px;background:#121b27;border-bottom:1px solid rgba(255,255,255,.08)}#gMsg .tb button{flex:1;min-width:0;background:#1a2636;display:flex;flex-direction:column;align-items:center;gap:0;padding:4px 1px;font-size:10.5px;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;position:relative}#gMsg .tb button i{font-style:normal;font-size:17px}#gMsg .tb button.on{background:#2b6cb0;border-color:#5a9be0}#gMsg .tb button .dt{position:absolute;top:3px;right:6px;width:7px;height:7px;border-radius:50%;background:#ff4757}' +
    // (v487) the home screen: the time and what you're on, then the apps - each a rounded tile with its badge
    '#gMsg .home{flex:1;overflow:auto;padding:12px 14px 16px;background:radial-gradient(130% 90% at 15% 0%,#1f3a5f 0%,#121c2b 55%,#0b111a 100%)}' +
    '#gMsg .wg{display:block;width:100%;text-align:left;background:rgba(255,255,255,.07)!important;border:1px solid rgba(255,255,255,.1)!important;border-radius:16px!important;padding:10px 12px!important;margin-bottom:14px}#gMsg .wg .tm{font:700 26px/1 system-ui,sans-serif;letter-spacing:.02em}#gMsg .wg .sg{color:#9fb3c8;font-size:12px;margin-top:3px}' +
    '#gMsg .wg .qq{margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,.1);display:flex;gap:8px;align-items:center}#gMsg .wg .qq .tx{flex:1;min-width:0}#gMsg .wg .qq b{display:block;font-size:13.5px;color:#ffd66b}#gMsg .wg .qq small{display:block;color:#b8c7d6;font-size:11.5px;line-height:1.3}#gMsg .wg .qq span.go{flex:none;color:#39ff9e;font-size:12px;font-weight:700}' +
    '#gMsg .apps{display:grid;grid-template-columns:repeat(auto-fill,minmax(68px,1fr));gap:14px 4px}#gMsg .apps button.app{display:flex;flex-direction:column;align-items:center;gap:5px;background:none;border:0;padding:0;color:#e8f0f8;font:500 11.5px/1.2 system-ui,sans-serif;position:relative;min-width:0}' +
    '#gMsg .app i{font-style:normal;width:54px;height:54px;border-radius:15px;display:grid;place-items:center;font-size:27px;background:linear-gradient(160deg,rgba(255,255,255,.22),rgba(255,255,255,0) 55%),var(--ac);box-shadow:0 4px 12px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.25)}#gMsg .app:active i{transform:scale(.93)}' +
    '#gMsg .app span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#gMsg .app em{position:absolute;top:-5px;left:calc(50% + 17px);min-width:19px;height:19px;border-radius:10px;background:#ff4757;color:#fff;font:700 11px/19px system-ui;font-style:normal;padding:0 5px;box-sizing:border-box;box-shadow:0 0 0 2px #121c2b}' +
    '#gMsg .app em.st{background:#4b5563;font-size:9.5px;letter-spacing:.04em}#gMsg .app em.st.on{background:#16a34a}#gMsg .app.off i{filter:saturate(.25) brightness(.8)}' +
    '#gMsg .hd button.hm{padding:4px 11px;font-size:17px;line-height:1}#gMsg .clk{flex:1;overflow:auto;padding:26px 18px;text-align:center}#gMsg .clk .big{font:700 54px/1 system-ui,sans-serif}#gMsg .clk .dy{color:#9fb3c8;margin:8px 0 22px}#gMsg .clk button{display:block;width:100%;margin:8px 0;padding:11px;font-size:14px;background:#1d3a5f}' +
    '@media (max-height:520px){#gMsg .app i{width:44px;height:44px;font-size:22px;border-radius:12px}#gMsg .apps{grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:10px 4px}#gMsg .wg .tm{font-size:20px}#gMsg .home{padding:8px 12px 12px}#gMsg .wg{margin-bottom:10px;padding:8px 10px!important}#gMsg .app em{left:calc(50% + 12px)}#gMsg .wg .qq small{display:none}#gMsg .wg .qq{margin-top:5px;padding-top:5px}}' +
    '@media (max-height:520px) and (orientation:landscape){#gMsg .ph{width:min(640px,94vw)}}' +
    '#gMsg .qh{padding:10px 12px 4px;font:700 11px system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#7f93a8}#gMsg .qi{display:flex;gap:9px;align-items:center;padding:8px 10px;border-bottom:1px solid rgba(255,255,255,.06)}#gMsg .qi.on{background:rgba(255,210,63,.08);box-shadow:inset 3px 0 0 #ffd23f}' +
    '#gMsg .qi .ic{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;font-size:17px;background:#1a2636}#gMsg .qi .tx{min-width:0;flex:1}#gMsg .qi .nm{font-weight:700;font-size:13.5px}#gMsg .qi .sb{color:#9fb3c8;font-size:11.5px;line-height:1.3}#gMsg .qi .wh{color:#ffb866;font-size:11px}' +
    '#gMsg .qi .bt{flex:none;display:flex;flex-direction:column;gap:4px}#gMsg .qi button{background:#1d6b4f;border-color:#39c48a;padding:5px 8px;font-size:12px;white-space:nowrap}#gMsg .qi button.tk{background:#6b4f10;border-color:#ffd23f}#gMsg .qi .tg{color:#ffd23f;font-size:11.5px;font-weight:700;white-space:nowrap}#gMsg .qf{padding:10px 12px;color:#9fb3c8;font-size:12px;text-align:center}' +
    '#gMsg .nt{margin:8px 10px;border-radius:12px;background:#1a2636;overflow:hidden}#gMsg .nt .nh{display:flex;gap:8px;align-items:center;padding:9px 10px;cursor:pointer}#gMsg .nt .nh .ic{font-size:18px}#gMsg .nt .nh .tx{min-width:0;flex:1}#gMsg .nt .nh b{display:block;font-size:13.5px}#gMsg .nt .nh small{color:#9fb3c8;font-size:11px}#gMsg .nt .nh .ar{color:#7f93a8;transition:transform .2s}#gMsg .nt.op .nh .ar{transform:rotate(90deg)}' +
    '#gMsg .nt .nb{display:none;margin:0 10px 10px;padding:10px 12px;border-radius:8px;background:#f6f0dc;color:#2b2416;font:13px/1.45 Georgia,serif;white-space:pre-line}#gMsg .nt.op .nb{display:block}#gMsg .nt .nr{display:none;padding:0 10px 10px;gap:6px}#gMsg .nt.op .nr{display:flex}#gMsg .nt .nr button{background:#1d6b4f;border-color:#39c48a;font-size:12px;padding:5px 9px}' +
    '#gMsg .sr{padding:8px 12px;background:#0e1520}#gMsg .sr input{width:100%;box-sizing:border-box;font:inherit;color:#fff;background:#1a2636;border:1px solid rgba(255,255,255,.14);border-radius:10px;padding:8px 10px}' +
    '#gMsg .ct{display:flex;gap:8px;align-items:center;padding:6px 10px;border-bottom:1px solid rgba(255,255,255,.06)}#gMsg .ct .tx{min-width:0;flex:1}#gMsg .ct .nm{font-weight:700;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#gMsg .ct .sb{color:#9fb3c8;font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#gMsg .ct .bt{margin-left:auto;flex:none;display:flex;gap:5px;align-items:center}#gMsg .ct button.jb{background:#173f6e;border-color:#39a6ff;padding:5px 7px}#gMsg .ct button.jb.on{background:#6b4f10;border-color:#ffd23f}#gMsg .ct .jd{font-size:15px;padding:0 3px}#gMsg .ct button{flex:none;background:#1d6b4f;border-color:#39c48a;white-space:nowrap;padding:5px 8px;font-size:12px}#gMsg .ct button.tp{background:#4b2f7a;border-color:#a77bf0}#gMsg .ct button.st{background:#6b2a1d;border-color:#e0704f}#gMsg .ct .av{width:28px;height:28px;font-size:15px}#gMsg .ct .so{margin-left:auto;flex:none;color:#ffcf6b;font-size:11.5px;white-space:nowrap}#gMsg .sr{padding:6px 10px}#gMsg .sr input{padding:6px 9px}#gMsg .ct.hl{background:#14263a}' +
    '#gMsg .inv .ih{padding:10px 12px 4px;font:700 11px system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#7f93a8}' +
    '#gMsg .iv{display:flex;gap:9px;align-items:center;padding:7px 10px;border-bottom:1px solid rgba(255,255,255,.06)}#gMsg .iv .ic{flex:none;width:36px;height:36px;border-radius:10px;display:grid;place-items:center;font-size:19px;background:#1a2636;box-shadow:inset 0 0 0 1.5px var(--wc)}' +
    '#gMsg .iv .tx{min-width:0;flex:1}#gMsg .iv .nm{font-weight:700;font-size:13.5px}#gMsg .iv .st{color:#ffd166;font-size:11.5px}#gMsg .iv .sb{color:#9fb3c8;font-size:11.5px;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
    '#gMsg .iv button{flex:none;background:#1d6b4f;border-color:#39c48a;padding:6px 11px;font-size:12.5px}#gMsg .iv button.buy{background:#4b2f7a;border-color:#a77bf0}#gMsg .iv .eq{flex:none;color:#39ff9e;font-size:12px;font-weight:700}' +
    '#gMsg .iv.on{background:rgba(57,255,158,.06)}#gMsg .iv.lk .ic{opacity:.6}#gMsg .iv.lk .nm{color:#aab6c4}' +
    '#gMsg .ig{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px;padding:4px 10px 8px}#gMsg .ig div{background:#1a2636;border-radius:10px;padding:7px 8px;display:grid;grid-template-columns:auto 1fr;column-gap:6px;align-items:center}' +
    '#gMsg .ig span{font-size:18px;grid-row:span 2}#gMsg .ig b{font-size:15px}#gMsg .ig small{color:#9fb3c8;font-size:10.5px;line-height:1.15}' +
    '#gMsg .none{padding:30px 18px;color:#9fb3c8;text-align:center}#gMsgBtn .bd{background:#ff4757;color:#fff;border-radius:9px;padding:0 6px;font-size:11px;margin-left:4px}'; document.head.appendChild(s); }
  function threads() { var ms = st(); if (!ms) return []; var by = {}; ms.log.forEach(function (e, i) { var t = by[e.c] || (by[e.c] = { c: e.c, last: null, n: 0, i: 0 }); t.last = e; t.i = i; }); return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return b.i - a.i; }); }
  function when(t) { var n = now(); var d = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][t[0] % 5]; return (t[0] === n.d ? '' : d + ' ') + (BC.day ? BC.day.hm(t[1]) : ''); }
  function render() {
    if (!EL) return; var ms = st(); if (!ms) return; var n = now(), dm = BC.day && BC.day.mode && BC.day.mode() === 'day';
    var AP = appById(tab), top = '<div class="hd">' + (open ? '<b><button data-bk>‹</button> ' + '<span class="' + (isCad(open) ? 'cadn' : '') + '" style="' + (isCad(open) ? 'color:#39ff9e' : '') + '">' + esc(cicon(open) + ' ' + cname(open)) + '</span></b>'
      : tab === 'home' ? '<b>📱 Phone</b>' : '<button class="hm" data-home aria-label="Home">‹</button><b>' + (AP ? AP[1] + ' ' + AP[2] : '') + '</b>') + '<button data-x>Close</button></div>';
    var ck = '<div class="ck"><span>🕘 ' + esc(n.day + ' ' + n.hm + ' · ' + n.seg) + '</span>' + (dm || n.m >= 1110 || n.m < 400 ? '' : '<button data-w="1170">🌆 Wait till evening</button>') + (n.m >= 400 && n.m < 495 ? '' : '<button data-w="495">🌅 Wait till morning</button>') + '</div>';
    var body = '', nNew = notesNew(); if (!open && tab === 'nts') notesSeen(); var tabs = '';
    if (!open && tab === 'home') body = home(n, dm);
    else if (!open && tab === 'clk') body = clock(n, dm);
    else if (!open && tab === 'con') body = contacts();
    else if (!open && tab === 'inv') body = inventory();
    else if (!open && tab === 'qst') body = questsTab();
    else if (!open && tab === 'nts') body = notesTab(nNew);
    else if (!open) { var TH = threads();
      body = '<div class="ls">' + (TH.length ? TH.map(function (t) { var un = ms.log.filter(function (e, i) { return e.c === t.c && !e.me && !e.seen; }).length, cad = isCad(t.c);
        return '<div class="th" data-c="' + esc(t.c) + '"><div class="av' + (cad ? ' cad' : '') + '">' + cicon(t.c) + '</div><div style="min-width:0"><div class="nm' + (cad ? ' cad' : '') + '">' + esc(cname(t.c)) + '</div><div class="pv">' + (t.last.me ? 'You: ' : '') + esc(txt(t.last.x).replace(/\n/g, ' ')) + '</div></div><div class="tm">' + when(t.last.t) + (un ? '<br><span class="un">' + un + '</span>' : '') + '</div></div>'; }).join('')
        : '<div class="none">No messages yet. Keep playing - people will text you as the story goes on.</div>') + '</div>';
    } else {
      var L = ms.log.filter(function (e) { return e.c === open; }); L.forEach(function (e) { if (!e.me) e.seen = 1; });
      body = '<div class="cv">' + L.map(function (e) { return '<div class="bb' + (e.me ? ' me' : e.c === 'ada' ? ' ada' : e.c === 'nullsec' ? ' ns' : '') + '">' + html(e.x) + '<small>' + when(e.t) + '</small></div>'; }).join('') + '</div>';
      var last = L.filter(function (e) { return !e.me; }).pop(); if (last && last.o && last.a === undefined) body += '<div class="rp">' + last.o.map(function (o, i) { return '<button data-o="' + i + '">' + esc(o) + '</button>'; }).join('') + '</div>';
    }
    ms.unread = ms.log.filter(function (e) { return !e.me && !e.seen; }).length; badge();
    EL.firstChild.innerHTML = top + tabs + body;
    var cv = EL.querySelector('.cv'); if (cv) cv.scrollTop = cv.scrollHeight;
    EL.querySelector('[data-x]').onclick = close; var bk = EL.querySelector('[data-bk]'); if (bk) bk.onclick = function () { open = null; render(); };
    EL.querySelectorAll('.th').forEach(function (d) { d.onclick = function () { open = d.getAttribute('data-c'); render(); }; });
    EL.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { tab = b.getAttribute('data-t'); render(); }; });
    var hm = EL.querySelector('[data-home]'); if (hm) hm.onclick = function () { tab = 'home'; render(); };
    EL.querySelectorAll('[data-app]').forEach(function (b) { b.onclick = function () { launch(b.getAttribute('data-app')); }; });   // (v487: the apps)
    EL.querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-f'), on = BC.game.guiding && BC.game.guiding() === 'p:' + id;
      if (BC.game.guide) BC.game.guide(on ? null : 'p:' + id); if (on) render(); else close(); }; });
    EL.querySelectorAll('[data-jb]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-jb'); close(); setTimeout(function () { if (BC.game.jobTake) BC.game.jobTake(id); }, 60); }; });   // (v383)
    EL.querySelectorAll('[data-jt]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-jt'); close(); if (BC.game.jobTrack) BC.game.jobTrack(id); }; });
    EL.querySelectorAll('[data-tp]').forEach(function (b) { b.onclick = function () { if (BC.game.teleport && BC.game.teleport(b.getAttribute('data-tp'))) close(); }; });   // (v380: teleport to them)
    var sq = EL.querySelector('.sr input'); if (sq) { sq.oninput = function () { var v = sq.value.trim().toLowerCase(); EL.querySelectorAll('.ct').forEach(function (r) { r.style.display = !v || r.getAttribute('data-s').indexOf(v) >= 0 ? '' : 'none'; }); };
      sq.onkeydown = function (e) { e.stopPropagation(); }; }
    EL.querySelectorAll('[data-eq]').forEach(function (b) { b.onclick = function () { if (BC.Combat && BC.Combat.equip) BC.Combat.equip(b.getAttribute('data-eq')); render(); }; });   // (v448: the Inventory)
    EL.querySelectorAll('[data-arm]').forEach(function (b) { b.onclick = function () { close(); setTimeout(function () { if (BC.Combat && BC.Combat.armoury) BC.Combat.armoury(); }, 60); }; });
    EL.querySelectorAll('[data-qt]').forEach(function (b) { b.onclick = function () { if (BC.game.questTrack) BC.game.questTrack(b.getAttribute('data-qt')); if (b.hasAttribute('data-go')) close(); else render(); }; });   // (v486)
    EL.querySelectorAll('[data-qg]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-qg'); close(); if (BC.game.jobGo) BC.game.jobGo(id); }; });
    EL.querySelectorAll('.nt .nh').forEach(function (h) { h.onclick = function () { h.parentNode.classList.toggle('op'); }; });
    EL.querySelectorAll('[data-w]').forEach(function (b) { b.onclick = function () { var w = +b.getAttribute('data-w'); close(); if (BC.day) BC.day.waitTo(w, w > 900 ? 'You wait for the evening' : 'You sleep till morning'); }; });
    if (open) { var L2 = ms.log.filter(function (e) { return e.c === open && !e.me; }), lst = L2[L2.length - 1]; EL.querySelectorAll('[data-o]').forEach(function (b) { b.onclick = function () { answer(lst, +b.getAttribute('data-o')); }; }); }
  }
  // (v378) the contacts: every teacher in the school - title and surname, subject, room and floor - by surname, with 🧭 Find
  var SUBJ = [[/principal|deputy|senior teacher/i, '🏛️'], [/learning support/i, '🤝'], [/careers/i, '💼'], [/digital|ict|computing/i, '💻'], [/math/i, '📐'], [/physics|chemistry|biology|science/i, '🧪'],
    [/french|spanish|german|irish|languages/i, '🗣️'], [/drama|performing/i, '🎭'], [/music/i, '🎵'], [/art|moving image/i, '🎨'], [/home economics/i, '🍳'], [/technology|design|engineering/i, '⚙️'],
    [/\bpe\b|games|sport/i, '🏃'], [/history|politics/i, '🏛️'], [/geography/i, '🌍'], [/religio|\bre\b/i, '🕊️'], [/business|economics|account/i, '📈'], [/english|literature/i, '📚']];
  function subjIcon(r) { for (var i = 0; i < SUBJ.length; i++) if (SUBJ[i][0].test(r || '')) return SUBJ[i][1]; return '🏫'; }
  function contacts() {
    var L = BC.game && BC.game.npcList ? BC.game.npcList().filter(function (n) { return n.kind === 'staff' && n.name; }) : [], gd = BC.game.guiding && BC.game.guiding();
    function sur(n) { return n.name.replace(/^(Mr|Mrs|Miss|Ms|Dr)\s+/, '').replace(/^([A-Z]|Mark)\s+/, '').toLowerCase(); }
    L.sort(function (a, b) { return sur(a) < sur(b) ? -1 : sur(a) > sur(b) ? 1 : a.name < b.name ? -1 : 1; });
    if (!L.length) return '<div class="ls"><div class="none">No contacts yet.</div></div>';
    return '<div class="sr"><input type="search" placeholder="🔍 Search" autocomplete="off"></div><div class="ls">' + L.map(function (n) {
      var on = gd === 'p:' + n.id, jb = BC.game.job ? BC.game.job(n.id) : null;   // (v383: their job - take it on by phone, follow it, or done)
      var jh = !jb ? '' : jb.state === 'offer' ? '<button class="jb" data-jb="' + esc(n.id) + '" title="' + esc(jb.title) + ' - take it on">🛠️</button>' : jb.state === 'on' ? '<button class="jb on" data-jt="' + esc(n.id) + '" title="' + esc(jb.title) + ' - show me where">📍</button>' : jb.state === 'done' ? '<span class="jd" title="' + esc(jb.title) + ' - done">✅</span>' : '';
      return '<div class="ct' + (on ? ' hl' : '') + '" data-s="' + esc((n.name + ' ' + (n.role || '')).toLowerCase()) + '"><div class="av">' + subjIcon(n.role) + '</div>' +
        '<div class="tx"><div class="nm">' + esc(n.name) + '</div><div class="sb">' + esc(n.role || '') + '</div></div>' +
        (BC.game.staffOnly && BC.game.staffOnly(n) ? '<div class="bt">' + jh + '<span class="so" title="A staff area - out of bounds to pupils">🔒 Staff only</span></div>' : '<div class="bt">' + jh + '<button data-f="' + esc(n.id) + '"' + (on ? ' class="st"' : '') + '>' + (on ? '✋ Stop' : '🧭 Guide') + '</button>' + (BC.game.teleport ? '<button class="tp" data-tp="' + esc(n.id) + '">✨ Teleport</button>' : '') + '</div>') + '</div>'; }).join('') + '</div>';
  }
  // (v448) the Inventory, moved off the screen into the phone: your weapons - tap one to have it in your hand; the ones still to buy
  //  are in the Armoury - and what you are carrying: bits, data packets, the malware you've deleted, the bots you've debugged
  function inventory() { var W = BC.Combat && BC.Combat.weapons ? BC.Combat.weapons() : [], g = G() || {}, B = BC.game && BC.game.inv ? BC.game.inv() : {};
    var wh = W.map(function (w) { return '<div class="iv' + (w.on ? ' on' : '') + (w.own ? '' : ' lk') + '" style="--wc:' + w.col + '"><div class="ic">' + (w.own ? w.icon : '🔒') + '</div><div class="tx"><div class="nm">' + esc(w.name) + (w.lv > 1 ? ' <span class="st">★' + w.lv + '</span>' : '') + '</div><div class="sb">' +
        (w.own ? esc(w.learn) : '🔒 Unlocks at level ' + (w.need || 1)) + '</div></div>' + (w.on ? '<span class="eq">✓ In hand</span>' : w.own ? '<button data-eq="' + w.id + '">Use</button>' : '<span class="eq">Lv ' + (w.need || 1) + '</span>') + '</div>'; }).join('');
    var items = [['🪙', 'Bits', g.bits || 0], ['🔷', 'Data packets', B.packets || 0], ['🦠', 'Malware deleted', g.kills || 0], ['🤖', 'Bots debugged', g.botN || 0], ['🔎', 'Threat files read', B.files || 0]];
    return '<div class="ls inv"><div class="ih">Weapons</div>' + wh + '<div class="ih">Carrying</div><div class="ig">' + items.map(function (it) { return '<div><span>' + it[0] + '</span><b>' + it[2] + '</b><small>' + it[1] + '</small></div>'; }).join('') + '</div>' +
      '<div class="rp"><button data-arm>🛠️ Armoury &amp; Malware-dex</button></div></div>'; }
  // (v487) THE PHONE'S APPS - everything that used to be a button down the side of the screen now lives here, so the screen is kept
  //  for the game: the phone's own apps open in the phone; the journal's sections, the map, the armoury, settings and the menu open
  //  their own full panels (the phone closes first)
  function J(t) { return function () { if (BC.game.journal) BC.game.journal(t); }; }
  var APPS = [['msg', '💬', 'Messages', '#1f9d63'], ['qst', '📜', 'Quests', '#c9841a'], ['nts', '📝', 'Notes', '#d2a13a'], ['con', '👥', 'Contacts', '#2f7fc4'],
    ['inv', '🎒', 'Inventory', '#8b5a2b'], ['map', '🗺️', 'Map', '#1f8a86', function () { if (BC.map) BC.map.open(); }],
    ['dro', '🚁', 'Drone', '#2e7d5b', function () { if (BC.setFly) BC.setFly(!(BC.flying && BC.flying())); }], ['run', '🏃', 'Run', '#c2410c'],   // (v488) ['mal', '🦠', 'Malware', '#a8263e', function () { if (BC.map) BC.map.open('infected'); }],
    ['exp', '🧭', 'Explore', '#2f8a4e', J('explore')], ['jnl', '📖', 'Journal', '#6a4fb0', J('story')], ['ach', '🏆', 'Awards', '#b88a12', J('ach')], ['trv', '✈️', 'Travel', '#1e6fb8', J('travel')],
    ['arm', '🛠️', 'Armoury', '#56606e', function () { if (BC.Combat && BC.Combat.armoury) BC.Combat.armoury(); }], ['clk', '⏰', 'Clock', '#34465e'],
    ['set', '⚙️', 'Settings', '#4a5568', function () { if (BC.settings) BC.settings.open(); }], ['menu', '🎮', 'Menu', '#3d3fa8', function () { if (BC.game.menu) BC.game.menu(); }]], APPX = { jq: ['jq', '📖', 'Journal', '', J('quests')] };
  function appById(id) { for (var i = 0; i < APPS.length; i++) if (APPS[i][0] === id) return APPS[i]; return APPX[id] || null; }
  function appOn(a) { if (a[0] === 'mal') return !!(BC.Combat && BC.Combat.zones && BC.Combat.zones().length); if (a[0] === 'map') return !!BC.map; if (a[0] === 'arm') return !!(BC.Combat && BC.Combat.armoury); if (a[0] === 'exp' || a[0] === 'jnl' || a[0] === 'ach' || a[0] === 'trv') return !!BC.game.journal; return true; }
  function appBadge(id) { var ms = st(), g = G(); if (id === 'msg') return ms ? ms.log.filter(function (e) { return !e.me && !e.seen; }).length : 0; if (id === 'nts') return notesNew();
    if (id === 'qst') { var L = BC.game.questLog ? BC.game.questLog() : null; return L ? L.found.length : 0; } if (id === 'mal') return BC.game.zonesLeft ? BC.game.zonesLeft().length : 0; return 0; }
  function launch(id) { var a = appById(id); if (!a) return; if (id === 'run') { if (BC.setRun) BC.setRun(!BC.running()); render(); return; }
    if (a[4]) { close(); setTimeout(a[4], 60); return; } tab = id; open = null; render(); }
  function appLook(a) { var fl = BC.flying && BC.flying(), rn = !BC.running || BC.running(); if (a[0] === 'dro' && fl) return ['🚶', 'Land', '']; if (a[0] === 'run') return [rn ? '🏃' : '🚶', rn ? 'Running' : 'Walking', '<em class="st' + (rn ? ' on' : '') + '">' + (rn ? 'ON' : 'OFF') + '</em>']; return [a[1], a[2], ''];  }
  function home(n, dm) { var L = BC.game.questLog ? BC.game.questLog() : null, tq = L ? L.active.filter(function (q) { return q.tracked; })[0] : null;
    return '<div class="home"><button class="wg" data-app="' + (tq ? 'qst' : 'clk') + '"><div class="tm">' + esc(n.hm) + '</div><div class="sg">' + esc(n.day + ' · ' + n.seg) + '</div>' +
      (tq ? '<div class="qq"><div class="tx"><b>📍 ' + esc(tq.title) + '</b><small>' + esc(tq.hint || '') + '</small></div><span class="go">›</span></div>' : '') + '</button>' +
      '<div class="apps">' + APPS.filter(appOn).map(function (a) { var bd = appBadge(a[0]), lk = appLook(a); return '<button class="app' + (a[0] === 'run' && !(!BC.running || BC.running()) ? ' off' : '') + '" data-app="' + a[0] + '" style="--ac:' + a[3] + '"><i>' + lk[0] + '</i><span>' + lk[1] + '</span>' + (lk[2] || (bd ? '<em>' + (bd > 99 ? '99+' : bd) + '</em>' : '')) + '</button>'; }).join('') + '</div></div>'; }
  function clock(n, dm) { return '<div class="clk"><div class="big">' + esc(n.hm) + '</div><div class="dy">' + esc(n.day + ' · ' + n.seg) + '</div>' +
      (dm ? '<p style="color:#9fb3c8">Time of day is set to <b>Always day</b> in ⚙️ Settings.</p>' : (n.m >= 1110 || n.m < 400 ? '' : '<button data-w="1170">🌆 Wait till evening</button>') + (n.m >= 400 && n.m < 495 ? '' : '<button data-w="495">🌅 Wait till morning</button>')) + '</div>'; }
  // (v486) 📜 Quests: what you're on (tap 📍 to follow one, 🧭 to head there now), the jobs you have found on noticeboards and notes
  //  but not yet taken on, and how many you have done. 📝 Notes: everything you have read on a board or picked up, newest first.
  function questsTab() { var L = BC.game && BC.game.questLog ? BC.game.questLog() : null; if (!L) return '<div class="ls"><div class="none">No quests yet.</div></div>';
    var IC = { main: '⭐', job: '🛠️', side: '❗' };
    var ah = L.active.map(function (q) { return '<div class="qi' + (q.tracked ? ' on' : '') + '"><div class="ic">' + IC[q.kind] + '</div><div class="tx"><div class="nm">' + esc(q.title) + '</div><div class="sb">' + esc(q.hint || '') + '</div></div><div class="bt">' +
      (q.tracked ? '<span class="tg">📍 Tracking</span>' : '<button class="tk" data-qt="' + esc(q.id) + '">📍 Track</button>') + '<button data-qt="' + esc(q.id) + '" data-go>🧭 Go</button></div></div>'; }).join('');
    var fh = L.found.map(function (j) { return '<div class="qi"><div class="ic">📌</div><div class="tx"><div class="nm">' + esc(j.title) + '</div><div class="sb">' + esc(j.who + (j.room ? ' · ' + j.room : '')) + '</div>' + (j.where ? '<div class="wh">Found: ' + esc(j.where) + '</div>' : '') + '</div><div class="bt">' +
      '<button data-qg="' + esc(j.id) + '">🧭 Go</button><button class="tk" data-jb="' + esc(j.id) + '">🛠️ Take</button></div></div>'; }).join('');
    return '<div class="ls">' + '<div class="qh">On the go</div>' + (ah || '<div class="qf">Nothing on the go - talk to someone with a gold <b>!</b></div>') +
      '<div class="qh">Jobs you have found</div>' + (fh || '<div class="qf">Read the noticeboards round the school (the orange <b>!</b>) and pick up notes to find teachers’ jobs.</div>') +
      '<div class="qf">✅ ' + L.done + ' done' + (L.posted ? ' · 📌 ' + L.posted + ' jobs posted on noticeboards' : '') + '</div>' +
      (BC.game.journal ? '<div class="rp"><button data-app="jq">📖 The story, the trials and your collections</button></div>' : '') + '</div>'; }
  function notesTab(nNew) { var L = BC.game && BC.game.notesLog ? BC.game.notesLog() : []; if (!L.length) return '<div class="ls"><div class="none">No notes yet.<br><br>Read the noticeboards round the school and out on the grounds, and pick up any notes you find lying about - some of them lead to jobs.</div></div>';
    return '<div class="ls">' + L.map(function (o, i) { var go = o.job && BC.game.job && BC.game.job(o.job), gs = go && go.state;
      return '<div class="nt' + (i === 0 && nNew ? ' op' : '') + '"><div class="nh"><span class="ic">' + o.ic + '</span><div class="tx"><b>' + esc(o.title) + '</b><small>' + esc(o.where || '') + '</small></div><span class="ar">›</span></div><div class="nb">' + esc(o.text || '') + '</div>' +
        (gs === 'offer' ? '<div class="nr"><button data-qg="' + esc(o.job) + '">🧭 Show me the way</button></div>' : gs === 'done' ? '<div class="nr"><small style="color:#39ff9e">✅ Job done</small></div>' : '') + '</div>'; }).join('') + '</div>'; }
  function notesN() { var L = BC.game && BC.game.notesLog ? BC.game.notesLog() : []; return L.length; }
  function notesNew() { var g = G(); if (!g) return 0; var n = notesN(); return n > (g.flags.notesSeen || 0) ? n - (g.flags.notesSeen || 0) : 0; }
  function notesSeen() { var g = G(); if (g) g.flags.notesSeen = notesN(); }
  function show(app) { if (typeof app === 'string' && appById(app)) tab = app; else if (!(EL && !EL.hidden)) tab = 'home'; css(); if (!EL) { EL = document.createElement('div'); EL.id = 'gMsg'; EL.hidden = true; EL.innerHTML = '<div class="ph"></div>'; document.body.appendChild(EL); EL.addEventListener('click', function (e) { if (e.target === EL) close(); }); }
    if (!st()) return; render(); EL.hidden = false; if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
    if (!busyOn && BC.game && BC.game.busy) { BC.game.busy(1); busyOn = true; } }
  function close() { if (EL) EL.hidden = true; open = null; if (busyOn && BC.game && BC.game.busy) { BC.game.busy(-1); busyOn = false; } }
  function badge() { if (!BTN) return; var ms = st(), u = (ms ? ms.log.filter(function (e) { return !e.me && !e.seen; }).length : 0) + notesNew(); var b = BTN.querySelector('.bd'); if (u) { if (!b) { b = document.createElement('span'); b.className = 'bd'; BTN.appendChild(b); } b.textContent = u; } else if (b) b.remove(); }
  function addBtn() { var col = document.getElementById('gBtns'); if (!col) return false; if (document.getElementById('gMsgBtn')) { BTN = document.getElementById('gMsgBtn'); return true; } css();
    BTN = document.createElement('button'); BTN.id = 'gMsgBtn'; BTN.textContent = '📱 Phone'; BTN.title = 'Phone - quests, notes, messages, the map, settings and more (N)'; BTN.onclick = function () { show('home'); };
    var set = document.getElementById('gSetBtn'); if (set && set.nextSibling) col.insertBefore(BTN, set.nextSibling); else col.appendChild(BTN); badge(); return true; }
  window.addEventListener('keydown', function (e) { var tg = e.target && e.target.tagName; if (/INPUT|TEXTAREA|SELECT/.test(tg || '')) return; if (e.code === 'KeyN' && !e.repeat && BC.gameOn && G()) { if (EL && !EL.hidden) close(); else if (!(BC.uiBusy && BC.uiBusy())) show(); } });

  function update(m, dt, t) {
    T = t; if (!BC.gameOn || !G()) { inited = false; return; }
    if (!BTN || !BTN.isConnected) addBtn();
    if ((chkT -= dt) <= 0) { chkT = 1; check(); }
    var calm = (BC.cine && BC.cine.on) || (BC.uiBusy && BC.uiBusy() && !(EL && !EL.hidden));
    if (!calm && Q.length && T - lastAt > 7) { Q.sort(function (a, b) { return a.at - b.at; }); if (Q[0].at <= T) { var q = Q.shift(); lastAt = T; deliver(q.M); } }
  }
  BC.messages = { open: show, close: close, send: function (id) { if (BYID[id]) queue(BYID[id], 1); }, list: function () { var ms = st(); return ms ? ms.log : []; }, __q: function () { return Q; }, __flush: function () { while (Q.length) deliver(Q.shift().M); }, __dbg: function () { return { T: T, lastAt: lastAt, chkT: chkT, inited: inited, busy: BC.uiBusy && BC.uiBusy(), cine: !!(BC.cine && BC.cine.on), ms: !!st() }; } };
  BC.hooks = BC.hooks || []; BC.hooks.push({ update: update });
})(window.BC = window.BC || {});
