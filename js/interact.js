/* Things to use about the school (v234). Walk up to one and the prompt offers it (E, or tap the prompt):
   - any wayfinding sign (floor directory, department graphic, hanging sign, corridor board): WHERE TO? - every department, how far
     and which floor, your department passport - pick one and the arrow guides you there along the corridors;
   - lockers (open one: the door swings, and there may be something inside), notice boards (school news, clubs, a revision tip),
     drinking fountains, vending machines (a fizzy drink: a burst of speed), the tills at the servery and the café (lunch puts your
     integrity back), the trophy cabinet (your achievements) and the school bell (everyone hurries), flame tests on the trolleys in
     the science labs, cooking at the hobs in Home Economics, the keyboards and the piano in Music (play the tunes on the board),
     the shelves in Portora House's library, basketball in the sports hall, chairs and benches to sit on, and the pupils about the
     school - chat, or ask them the way.
   play.js asks BC.IX.near() what is in reach and calls BC.IX.use() when you use it. */
(function (BC) {
  'use strict';
  var M4 = BC.M4, RP = null, W = null, R = null, me = null, T = 0, built = false, ITEMS = [], GRID = new Map();
  var BOX = null, SPH = null, CONE = null, CYL = null;
  function gk(gx, gz) { return (gx + 5000) * 10000 + gz + 5000; }
  function add(o) { ITEMS.push(o); var k = gk(Math.floor(o.x / 8), Math.floor(o.z / 8)), L = GRID.get(k); if (!L) GRID.set(k, L = []); L.push(o); return o; }
  function St() { return BC.game && BC.game.state ? BC.game.state() : null; }
  function flags() { var g = St(); if (!g) return {}; return g.flags = g.flags || {}; }
  function save() { if (BC.game && BC.game.save) BC.game.save(); }
  function toast(h, ms) { if (BC.game && BC.game.toast) BC.game.toast(h, ms); }
  function reward(x, b) { if (BC.game && BC.game.reward) BC.game.reward(x, b); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function pick(a, s) { return a[Math.abs(Math.floor(s)) % a.length]; }
  function hsh(x, z) { return Math.abs(Math.round(x * 13.7 + z * 7.3)); }
  function integ(d) { var g = St(); if (!g) return 0; var b = g.integ; g.integ = Math.max(0, Math.min(100, (g.integ || 0) + d)); return g.integ - b; }
  // ---- sound: little synthesised effects on the game's own audio context ----
  function ac() { return BC.Audio && BC.Audio.unlock ? BC.Audio.unlock() : null; }
  function tone(f, d, type, vol, slide, delay) { var c = ac(); if (!c) return; var t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.1, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.05); }
  function noise(d, vol, f, q, delay) { var c = ac(); if (!c) return; var n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0); for (var i = 0; i < n; i++) a[i] = Math.random() * 2 - 1;
    var s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + (delay || 0); s.buffer = b; bp.type = 'bandpass'; bp.frequency.value = f || 1200; bp.Q.value = q || 0.8;
    g.gain.setValueAtTime(vol || 0.1, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(bp); bp.connect(g); g.connect(c.destination); s.start(t); }
  var SND = {
    locker: function () { noise(0.12, 0.25, 900, 2); tone(180, 0.18, 'square', 0.05, 120, 0.02); tone(420, 0.25, 'triangle', 0.03, 300, 0.05); },
    shut: function () { noise(0.1, 0.3, 700, 2); tone(140, 0.15, 'square', 0.06, 90); },
    gulp: function () { [0, 0.28, 0.56].forEach(function (d) { tone(320, 0.14, 'sine', 0.12, 160, d); noise(0.08, 0.05, 500, 3, d); }); },
    water: function () { noise(1.2, 0.08, 2400, 0.6); },
    can: function () { noise(0.06, 0.25, 3000, 4); tone(900, 0.08, 'triangle', 0.06, 500, 0.02); noise(0.08, 0.2, 2000, 3, 0.35); tone(700, 0.1, 'triangle', 0.05, 400, 0.36); noise(0.25, 0.08, 5000, 1, 0.8); },
    bell: function () { for (var k = 0; k < 14; k++) { tone(1320, 0.09, 'square', 0.035, 0, k * 0.09); tone(1980, 0.08, 'triangle', 0.02, 0, k * 0.09 + 0.01); } },
    till: function () { tone(1568, 0.08, 'square', 0.04); tone(2093, 0.2, 'square', 0.04, 0, 0.09); noise(0.15, 0.08, 1500, 1, 0.2); },
    page: function () { noise(0.25, 0.12, 3500, 0.7); },
    sizzle: function () { noise(2.6, 0.06, 5000, 0.4); },
    swish: function () { noise(0.35, 0.1, 2500, 1.2); },
    rim: function () { tone(523, 0.3, 'triangle', 0.08); tone(784, 0.25, 'triangle', 0.04, 0, 0.01); },
    bounce: function () { tone(110, 0.12, 'sine', 0.15, 70); },
    flame: function () { noise(0.8, 0.08, 400, 0.5); },
    note: function (f) { tone(f, 1.1, 'triangle', 0.13); tone(f * 2, 0.5, 'sine', 0.04); tone(f * 3, 0.25, 'sine', 0.015); },
    ok: function () { if (BC.game && BC.game.sfx) BC.game.sfx('good'); }, win: function () { if (BC.game && BC.game.sfx) BC.game.sfx('win'); }, bad: function () { if (BC.game && BC.game.sfx) BC.game.sfx('bad'); }
  };

  // ---- the card that opens over the game ----
  var BOXEL = null, OPEN = false, KEYH = null, onClose = null;
  function css() {
    var s = document.createElement('style');
    s.textContent = '#ixBox{position:fixed;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:rgba(6,10,16,.5);padding:10px}' +
      '#ixBox[hidden]{display:none}#ixBox .ixCard{background:linear-gradient(180deg,#1d2633,#151c26);color:#eef3f8;border-radius:16px;padding:14px 14px 12px;width:min(94vw,560px);max-height:90vh;overflow:auto;' +
      'box-shadow:0 12px 40px rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.08);font:14px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}' +
      '#ixBox h3{margin:0 0 6px;font-size:17px;display:flex;align-items:center;gap:8px}#ixBox h3 .big{font-size:22px}#ixBox p{margin:6px 0}#ixBox small{color:#9fb3c8}' +
      '#ixBox .row{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}#ixBox button{font:600 14px system-ui,sans-serif;border:0;border-radius:10px;padding:9px 12px;background:#2a3646;color:#fff;cursor:pointer}' +
      '#ixBox button:hover{filter:brightness(1.15)}#ixBox button.go{background:#2e7d5b}#ixBox button.x{background:#3a4352;margin-left:auto}' +
      '#ixBox .depts{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:7px;margin-top:8px}' +
      '#ixBox .dp{display:flex;align-items:center;gap:8px;text-align:left;background:#222c3a;border-left:5px solid var(--c);padding:8px 9px}#ixBox .dp .em{font-size:18px}' +
      '#ixBox .dp b{display:block;font-size:13.5px;line-height:1.2}#ixBox .dp small{display:block;font-weight:500;font-size:11.5px}#ixBox .dp.here{outline:2px solid #ffd166}' +
      '#ixBox .here-b{display:flex;align-items:center;gap:9px;padding:8px 10px;border-radius:10px;background:#222c3a;border-left:5px solid var(--c)}' +
      '#ixBox .stamps{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}#ixBox .stamps span{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-size:15px;background:#2a3442;filter:grayscale(1);opacity:.35}' +
      '#ixBox .stamps span.on{filter:none;opacity:1;background:var(--c);box-shadow:inset 0 0 0 2px rgba(255,255,255,.35)}' +
      '#ixBox .note{background:#fff8d6;color:#2b2a20;border-radius:6px;padding:9px 11px;margin:8px 0;box-shadow:0 2px 0 rgba(0,0,0,.25);transform:rotate(var(--r))}#ixBox .note b{color:#7a2b10}' +
      '#ixBox .piano{position:relative;height:150px;margin:10px 0 4px;user-select:none;touch-action:none}#ixBox .wk{position:absolute;top:0;height:150px;background:#fbfbf7;border:1px solid #333;border-radius:0 0 6px 6px;color:#555;font:600 11px system-ui;display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px}' +
      '#ixBox .bk{position:absolute;top:0;height:92px;background:#16181c;border-radius:0 0 5px 5px;z-index:2;color:#aaa;font:600 10px system-ui;display:flex;align-items:flex-end;justify-content:center;padding-bottom:4px}' +
      '#ixBox .wk.on{background:#ffe08a}#ixBox .bk.on{background:#6b5a2a}#ixBox .seq{font:600 13px ui-monospace,Menlo,monospace;letter-spacing:.06em;background:#0f141b;border-radius:8px;padding:7px 9px;margin:4px 0}' +
      '#ixBox .seq i{color:#39ff9e;font-style:normal}#ixBox .bar{height:12px;background:#0f141b;border-radius:6px;overflow:hidden;margin:10px 0}#ixBox .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff9f43,#ffd166)}' +
      '#ixBox .salt{background:#222c3a;border-bottom:4px solid var(--c)}#ixBox .flame{height:70px;border-radius:50% 50% 45% 45%/70% 70% 30% 30%;width:44px;margin:8px auto;background:radial-gradient(circle at 50% 75%,#fff 0,var(--c) 45%,transparent 72%);filter:blur(.5px);animation:ixfl .18s infinite alternate}' +
      '@keyframes ixfl{from{transform:scaleY(1)}to{transform:scaleY(1.08) translateY(-2px)}}' +
      '#ixMeter{position:fixed;left:50%;bottom:max(42%,250px);transform:translateX(-50%);width:min(70vw,340px);z-index:7;background:rgba(12,18,28,.85);border-radius:12px;padding:8px 10px;color:#fff;font:600 13px system-ui;text-align:center;pointer-events:auto}' +
      '#ixMeter[hidden]{display:none}#ixMeter .trk{position:relative;height:16px;border-radius:8px;background:linear-gradient(90deg,#3a4352 0,#3a4352 var(--a),#2e7d5b var(--a),#39ff9e var(--m),#2e7d5b var(--b),#3a4352 var(--b));margin-top:6px}' +
      '#ixMeter .mk{position:absolute;top:-4px;width:6px;height:24px;border-radius:3px;background:#ffd166;box-shadow:0 0 8px #ffd166}';
    document.head.appendChild(s);
    BOXEL = document.createElement('div'); BOXEL.id = 'ixBox'; BOXEL.hidden = true; document.body.appendChild(BOXEL);
    BOXEL.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); BOXEL.addEventListener('click', function (e) { if (e.target === BOXEL) close(); });
    var mt = document.createElement('div'); mt.id = 'ixMeter'; mt.hidden = true; document.body.appendChild(mt);
    mt.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); if (HG) shoot(); });
  }
  function modal(html, bind, keys) {
    if (!BOXEL) css(); if (!OPEN && BC.game && BC.game.busy) BC.game.busy(1); OPEN = true; onClose = null;
    BOXEL.innerHTML = '<div class="ixCard">' + html + '</div>'; BOXEL.hidden = false;
    Array.prototype.forEach.call(BOXEL.querySelectorAll('[data-x]'), function (b) { b.onclick = close; });
    if (KEYH) window.removeEventListener('keydown', KEYH, true);
    KEYH = function (e) { if (e.code === 'Escape') { e.preventDefault(); close(); return; } if (keys) keys(e); }; window.addEventListener('keydown', KEYH, true);
    if (bind) bind(BOXEL); }
  function close() { if (!OPEN) return; OPEN = false; BOXEL.hidden = true; BOXEL.innerHTML = ''; if (KEYH) { window.removeEventListener('keydown', KEYH, true); KEYH = null; } if (BC.game && BC.game.busy) BC.game.busy(-1); if (onClose) { var f = onClose; onClose = null; f(); } }
  function $$(sel) { return BOXEL.querySelectorAll(sel); }

  // ---------- WHERE TO? ----------
  function where(o, who) {
    var ZG = BC.ZG; if (!ZG || !BC.DEPTS) return;
    var z = BC.zoneAt(me.x, me.y, me.z), here = z && z.dept, L = z && z.level, c = ZG.cellOf(me.x, me.z), guide = BC.game && BC.game.guiding ? BC.game.guiding() : null;
    var rows = BC.DEPTS.map(function (D) { var lv = BC.deptLevels(D.id); if (!lv.length) return null; var f = L && L.fields[D.i], v = f && c >= 0 ? f[c] : ZG.FAR, same = v !== ZG.FAR;
      var lvn = lv.map(function (y) { return BC.levelName(y)[0].replace('Level ', ''); }).filter(function (q, i, a) { return a.indexOf(q) === i; });
      var up = !same && L && lv.some(function (y) { return y > L.y + 0.5; }), dn = !same && L && lv.every(function (y) { return y < L.y - 0.5; });
      var sub = here === D ? 'You are here' : same ? '≈ ' + v + ' m · this floor' : (up ? '⬆ upstairs' : dn ? '⬇ downstairs' : 'another building') + ' · Level ' + lvn.join(' & ');
      return { D: D, v: here === D ? -1 : same ? v : 5000 + (up ? 0 : 100), sub: sub }; }).filter(Boolean).sort(function (a, b) { return a.v - b.v; });
    var pp = BC.passport ? BC.passport() : [], ns = pp.filter(function (q) { return q.seen; }).length;
    var h = '<h3><span class="big">🧭</span>' + (who ? esc(who) + ' points the way' : 'Where to?') + '</h3>' +
      (here ? '<div class="here-b" style="--c:' + here.col + '"><span style="font-size:20px">' + here.emo + '</span><div>You are in <b>' + esc(here.name) + '</b><br><small>' + esc(z.lname[0] + ' · ' + z.lname[1]) + '</small></div></div>'
        : '<div class="here-b" style="--c:#5b6b7c"><span style="font-size:20px">📍</span><div>' + (z ? 'You are in the corridors<br><small>' + esc(z.lname[0] + ' · ' + z.lname[1]) + '</small>' : 'You are outside the school buildings') + '</div></div>') +
      '<p style="margin:10px 0 0"><small>Pick a department and the arrow at the top of the screen leads you there - along the corridors and up or down the stairs.</small></p>' +
      '<div class="depts">' + rows.map(function (r) { return '<button class="dp' + (r.D === here ? ' here' : '') + '" data-g="' + r.D.id + '" style="--c:' + r.D.col + '"><span class="em">' + r.D.emo + '</span><span><b>' + esc(r.D.name) + '</b><small>' + esc(r.sub) + '</small></span></button>'; }).join('') + '</div>' +
      '<p style="margin:12px 0 0"><b>🗺️ Department passport · ' + ns + ' of ' + pp.length + '</b> <small>- walk into a department to get it stamped</small></p><div class="stamps">' +
      pp.map(function (q) { return '<span class="' + (q.seen ? 'on' : '') + '" title="' + esc(q.name) + '" style="--c:' + q.col + '">' + q.emo + '</span>'; }).join('') + '</div>' +
      '<div class="row">' + (guide ? '<button data-stop>✋ Stop guiding</button>' : '') + (BC.map ? '<button data-map>🗺 Open the map</button>' : '') + '<button class="x" data-x>Close</button></div>';
    modal(h, function (b) {
      Array.prototype.forEach.call(b.querySelectorAll('[data-g]'), function (bt) { bt.onclick = function () { var id = bt.getAttribute('data-g'); close(); if (here && here.id === id) { toast('📍 You’re already in ' + esc(here.name) + '.', 2200); return; } if (BC.game && BC.game.guide) BC.game.guide(id); }; });
      var st = b.querySelector('[data-stop]'); if (st) st.onclick = function () { close(); BC.game.guide(null); toast('✋ Guide switched off.', 1800); };
      var mp = b.querySelector('[data-map]'); if (mp) mp.onclick = function () { close(); setTimeout(function () { BC.map.open(); }, 50); }; });
  }
  BC.wherePicker = function () { if (!me && BC.replica) me = BC.replica.me; where(null); };

  // ---------- lockers ----------
  var LOCKC = ['#2f78b7', '#e94e3c', '#f2b830', '#3aa76d', '#8e5aa8'], OPENL = null;
  var FINDS = [['📘', 'a revision guide, full of someone else’s highlighting', 6, 1], ['🎽', 'a forgotten PE bag. It smells like last term.', 3, 0], ['💾', 'a USB stick labelled DEFINITELY NOT HOMEWORK', 5, 3],
    ['📝', 'a note in binary: 01001000 01101001 - it says “Hi”', 8, 1], ['🥪', 'a packed lunch from last term. You shut the door, fast.', 2, 0], ['🪙', 'two bits rattling in an old pencil case', 2, 2],
    ['📕', 'a library book, three years overdue', 4, 0], ['🎶', 'a clarinet in its case. Someone will be looking for that.', 4, 1], ['🧥', 'an ERGS hoodie, two sizes too big', 3, 1],
    ['🗓️', 'a timetable with every free period circled in gold pen', 3, 1], ['🔋', 'a spare battery pack - fully charged', 4, 2], ['🧩', 'a Rubik’s cube, solved on every side but one', 5, 1]];
  var EMPTY = ['Empty - just a crisp packet and a smell of old trainers.', 'Empty. Someone has written “ADA WAS HERE” on the inside of the door.', 'Nothing in this one but a lonely sock.', 'Empty - apart from a sticker that says “Keep Calm and Debug”.'];
  function lockerAct(o) {
    var q = o.q, u = (me.x - q.wx) * q.ux + (me.z - q.wz) * q.uz, col = Math.max(0, Math.min(5, Math.floor((u + q.len / 2) / (q.len / 6)))), tier = me.pitch > 0.22 ? 0 : 1;
    var key = 'lk' + hsh(q.wx, q.wz), F = flags(), f = F[key] ? null : FINDS[hsh(q.wx * 3, q.wz) % FINDS.length];
    OPENL = { q: q, col: col, tier: tier, t0: T, until: T + 4.2, item: f ? '#ffd166' : null, colr: q.col || LOCKC[(q.ci || 0) % 5] };
    SND.locker(); setTimeout(SND.shut, 4000);
    var num = tier * 6 + col + 1;
    if (f) { F[key] = 1; reward(f[2], f[3]); save(); toast(f[0] + ' <b>Locker ' + num + '</b>: you found ' + esc(f[1]) + '<small>+' + f[2] + ' XP' + (f[3] ? ' · +' + f[3] + ' 🪙' : '') + '</small>', 3600); }
    else toast('🔐 <b>Locker ' + num + '</b><small>' + esc(pick(EMPTY, T * 7 + col)) + '</small>', 2600); }
  // ---------- notice boards ----------
  var NOTICES = [['📣 House Quiz', 'Thursday lunchtime in the Main Hall. Bring a pen and your best guess.'], ['🎭 School show auditions', 'Drama Studio, Monday after school. No experience needed - just enthusiasm.'],
    ['🚣 Rowing club', 'Early starts at the boathouse on the Erne. Wrap up warm!'], ['💻 Code Club', 'Tuesdays in the ICT suite. This term: build your own game in Python.'],
    ['🏉 1st XV training', 'Wednesday 3.30pm on the pitches by Castle Lane. Boots, gumshield, water.'], ['🔍 LOST', 'One pixel, last seen near the ICT Hub. Answers to “Bit”. Reward offered.'],
    ['🎵 Senior choir', 'Rehearsals in the Music Classroom, Friday mornings. Altos especially welcome.'], ['🌱 Eco-Schools', 'Help plant the new hedgerow by the lower courtyard. Gloves provided.'],
    ['♟️ Chess club', 'Room by the Library, Mondays. The trophy cabinet has space for another cup.'], ['🧪 Science week', 'Flame tests, slime and a very loud demonstration. Check the trolleys in the labs.'],
    ['🍝 Dining hall', 'Today: chicken curry, veggie pasta bake, pizza slice. Fruit pot always available.'], ['📚 Library', 'Portora House, second floor. Ask about the old Portora collection.'],
    ['🔐 Cyber safety', 'Never share your password - not even with your best friend. Not even with ADA.'], ['🏃 Charity run', 'Sponsored towpath run along the Erne, castle to boathouse. Sign up at reception.'],
    ['🎨 Art exhibition', 'GCSE and A-level work on show in the Art department. Opening night Thursday.'], ['📈 Young Enterprise', 'Our team’s stall is at the Christmas fair. Come and buy something!']];
  function boardAct(o) {
    var s = hsh(o.x, o.z) + Math.floor(Date.now() / 864e5), n = [pick(NOTICES, s), pick(NOTICES, s + 5), pick(NOTICES, s + 11)], tip = null;
    var qb = BC.qbankNow ? BC.qbankNow() : null; if (qb && qb.length) { var q = qb[(s * 7) % qb.length]; if (q && q[0] && q[1]) tip = q; }
    var F = flags(), key = 'nb' + hsh(o.x, o.z), first = !F[key]; if (first) { F[key] = 1; reward(2, 0); save(); }
    SND.page(); var JBd = BC.game && BC.game.jobBoard, jh = JBd ? JBd.html(o) : '';   // (v486: and the job pinned to it - js/play.js)
    modal('<h3><span class="big">📌</span>Notice board</h3>' + jh + n.map(function (q, i) { return '<div class="note" style="--r:' + ((i % 2 ? 0.6 : -0.5)) + 'deg"><b>' + esc(q[0]) + '</b><br>' + esc(q[1]) + '</div>'; }).join('') +
      (tip ? '<div class="note" style="--r:-0.3deg;background:#d6ecff"><b>💡 Revision tip</b><br>' + esc(tip[0]) + '<br><b style="color:#1f5fa8">' + esc(tip[1]) + '</b>' + (tip[6] ? '<br><small style="color:#355">' + esc(tip[6]) + '</small>' : '') + '</div>' : '') +
      (first ? '<p><small>+2 XP for keeping up with the news.</small></p>' : '') + '<div class="row"><button class="x" data-x>Done</button></div>', function (el) { if (JBd) JBd.bind(el, close); });
    if (JBd) JBd.read(o); }
  // ---------- drinking fountains ----------
  var SPLASH = null;
  function fountainAct(o) {
    var F = flags(), now = Date.now(); if (F.fountT && now - F.fountT < 15000) { toast('💧 You’re not thirsty just yet.', 1800); return; }
    F.fountT = now; var got = integ(10); save(); SND.water(); setTimeout(SND.gulp, 300);
    SPLASH = { o: o, t0: T }; toast('💧 <b>Ahh, cold water.</b><small>' + (got > 0 ? '+' + got + ' integrity' : 'You’re fully topped up') + ' · fill your bottle, stay sharp</small>', 2600); }
  // ---------- vending machines ----------
  var CAN = null, BOOST = 0;
  function vendAct(o) {
    var g = St(); if (!g) return; var DR = [['⚡', 'Byte-Boost', 'fizzy orange · a burst of speed for 40 seconds', 2, 'boost'], ['💧', 'Still water', '+15 integrity', 1, 'water'], ['🧃', 'Apple juice', '+8 integrity and +2 XP', 2, 'juice']];
    modal('<h3><span class="big">🥤</span>Cool drinks</h3><p><small>You have ' + g.bits + ' 🪙 bits.</small></p><div class="row" style="flex-direction:column">' +
      DR.map(function (d, i) { return '<button data-d="' + i + '" style="text-align:left">' + d[0] + ' <b>' + d[1] + '</b> · ' + d[3] + ' 🪙<br><small>' + d[2] + '</small></button>'; }).join('') + '</div><div class="row"><button class="x" data-x>Close</button></div>',
      function (b) { Array.prototype.forEach.call(b.querySelectorAll('[data-d]'), function (bt) { bt.onclick = function () { var d = DR[+bt.getAttribute('data-d')];
        if (g.bits < d[3]) { SND.bad(); toast('🪙 Not enough bits for that - collect more around the school.', 2200); return; }
        g.bits -= d[3]; close(); SND.can(); CAN = { o: o, t0: T };
        if (d[4] === 'boost') { BOOST = T + 40; toast('⚡ <b>Byte-Boost!</b><small>You feel fast. Very fast. 40 seconds of extra speed.</small>', 3000); }
        else if (d[4] === 'water') { var w = integ(15); toast('💧 <b>Still water</b><small>' + (w > 0 ? '+' + w + ' integrity' : 'Fully topped up') + '</small>', 2400); }
        else { var j = integ(8); reward(2, 0); toast('🧃 <b>Apple juice</b><small>' + (j > 0 ? '+' + j + ' integrity · ' : '') + '+2 XP</small>', 2400); }
        save(); }; }); }); }
  // ---------- the tills: lunch and the café ----------
  function tillAct(o) {
    var g = St(); if (!g) return; var cafe = o.cafe;
    var MENU = cafe ? [['☕', 'Hot chocolate', 1, 6], ['🥪', 'Cheese toastie', 2, 12], ['🧁', 'Blueberry muffin', 1, 7]] : [['🍛', 'Chicken curry & rice', 3, 30], ['🍝', 'Veggie pasta bake', 3, 30], ['🍕', 'Pizza slice & wedges', 2, 20], ['🍎', 'Fruit pot & water', 1, 12]];
    modal('<h3><span class="big">' + (cafe ? '☕' : '🍽️') + '</span>' + (cafe ? 'The café' : 'Lunch at the servery') + '</h3><p>' + (cafe ? '“What can I get you, love?”' : '“Next please! Tray, cutlery, and what’ll it be?”') + ' <small>You have ' + g.bits + ' 🪙 bits · integrity ' + Math.round(g.integ) + '%</small></p><div class="row" style="flex-direction:column">' +
      MENU.map(function (m, i) { return '<button data-m="' + i + '" style="text-align:left">' + m[0] + ' <b>' + m[1] + '</b> · ' + m[2] + ' 🪙 <small>· +' + m[3] + ' integrity</small></button>'; }).join('') + '</div><div class="row"><button class="x" data-x>Not hungry</button></div>',
      function (b) { Array.prototype.forEach.call(b.querySelectorAll('[data-m]'), function (bt) { bt.onclick = function () { var m = MENU[+bt.getAttribute('data-m')];
        if (g.bits < m[2]) { SND.bad(); toast('🪙 Not enough bits - the dinner lady shakes her head kindly.', 2400); return; }
        g.bits -= m[2]; var got = integ(m[3]); reward(1, 0); save(); close(); SND.till();
        toast(m[0] + ' <b>' + esc(m[1]) + '</b><small>Delicious. ' + (got > 0 ? '+' + got + ' integrity · ' : '') + '+1 XP</small>', 2800); }; }); }); }
  // ---------- the bell and the trophy cabinet ----------
  function bellAct() { var F = flags(), now = Date.now(); if (F.bellT && now - F.bellT < 30000) { toast('🔔 The office staff give you a look. Maybe not again just yet.', 2200); return; }
    F.bellT = now; save(); SND.bell(); BC.lifeRush = T + 20; toast('🔔 <b>Brrrriiing!</b><small>Everyone hurries off to class.</small>', 2600); }
  function trophyAct() { if (BC.game && BC.game.journal) BC.game.journal('ach'); }
  // ---------- flame tests ----------
  var SALTS = [['Lithium', 'Li⁺', 'crimson red', '#ff2d3d'], ['Sodium', 'Na⁺', 'yellow-orange', '#ffb000'], ['Potassium', 'K⁺', 'lilac', '#b07cff'], ['Calcium', 'Ca²⁺', 'orange-red', '#ff6a1a'], ['Copper', 'Cu²⁺', 'blue-green', '#19c2a0']];
  var FLAMEON = null;
  function flameAct(o) {
    var F = flags(); F.ft = F.ft || {};
    function draw(msg) { var n = Object.keys(F.ft).length;
      modal('<h3><span class="big">🔥</span>Flame tests</h3><p>Dip the wire loop in a metal salt and hold it in the hot blue flame of the Bunsen burner. Each metal ion colours the flame its own way. <small>Goggles on!</small></p>' +
        '<div class="row">' + SALTS.map(function (s, i) { return '<button class="salt" data-s="' + i + '" style="--c:' + s[3] + '">' + (F.ft[i] ? '✓ ' : '') + s[0] + ' chloride</button>'; }).join('') + '</div>' + (msg || '') +
        '<p><small>Tested ' + n + ' of 5.' + (n >= 5 && !F.ftq ? ' Ready for the quick quiz?' : F.ftq ? ' Quiz passed ✅' : '') + '</small></p>' +
        '<div class="row">' + (n >= 5 && !F.ftq ? '<button class="go" data-q>📝 Quick quiz (+20 XP)</button>' : '') + '<button class="x" data-x>Done</button></div>',
        function (b) { Array.prototype.forEach.call(b.querySelectorAll('[data-s]'), function (bt) { bt.onclick = function () { var i = +bt.getAttribute('data-s'), s = SALTS[i]; F.ft[i] = 1; save();
            FLAMEON = { o: o, col: s[3], until: T + 6 }; SND.flame();
            draw('<div class="flame" style="--c:' + s[3] + '"></div><p style="text-align:center"><b>' + s[0] + ' ion (' + s[1] + ')</b> - the flame burns <b style="color:' + s[3] + '">' + s[2] + '</b>.</p>'); }; });
          var qb = b.querySelector('[data-q]'); if (qb) qb.onclick = function () { quiz(0, 0); }; }); }
    function quiz(k, right) { var order = [2, 4, 0], s = SALTS[order[k]];
      if (k >= 3) { if (right === 3) { F.ftq = 1; save(); reward(20, 3); SND.win(); toast('🧪 <b>Flame tests mastered!</b><small>+20 XP · +3 🪙</small>', 3000); draw(); } else { SND.bad(); draw('<p>' + right + ' of 3 - have another look at the colours and try again.</p>'); } return; }
      var opts = SALTS.map(function (q) { return q; }).sort(function (a, b) { return (a[0].length * 7 + k) % 5 - (b[0].length * 7 + k) % 5; });
      modal('<h3><span class="big">📝</span>Question ' + (k + 1) + ' of 3</h3><p>Which metal ion gives a <b>' + s[2] + '</b> flame?</p><div class="row">' + opts.map(function (q) { return '<button data-a="' + q[0] + '">' + q[0] + ' (' + q[1] + ')</button>'; }).join('') + '</div>',
        function (b) { Array.prototype.forEach.call(b.querySelectorAll('[data-a]'), function (bt) { bt.onclick = function () { var ok = bt.getAttribute('data-a') === s[0]; if (ok) SND.ok(); else SND.bad(); quiz(k + 1, right + (ok ? 1 : 0)); }; }); }); }
    draw(); }
  // ---------- cooking ----------
  var COOK = null;
  function hobAct(o) {
    var F = flags(), now = Date.now(); if (F.cookT && now - F.cookT < 25000) { toast('🍳 Let the hob cool down for a moment.', 1800); return; }
    var DISH = [['🥞', 'Pancakes', 'Golden and fluffy. Lemon and sugar, obviously.'], ['🍳', 'Scrambled eggs', 'Soft, creamy, a little pepper.'], ['🥘', 'Vegetable stir fry', 'Crunchy veg, a splash of soy. Five a day sorted.'], ['🍪', 'Oat cookies', 'Your Home Economics teacher would be proud.']];
    modal('<h3><span class="big">🍳</span>Cook something</h3><p>Wash your hands, tie your hair back, apron on. What are you making?</p><div class="row">' + DISH.map(function (d, i) { return '<button data-c="' + i + '">' + d[0] + ' ' + d[1] + '</button>'; }).join('') + '</div><div class="row"><button class="x" data-x>Not now</button></div>',
      function (b) { Array.prototype.forEach.call(b.querySelectorAll('[data-c]'), function (bt) { bt.onclick = function () { var d = DISH[+bt.getAttribute('data-c')];
        COOK = { o: o, t0: T, until: T + 3.2 }; SND.sizzle();
        modal('<h3><span class="big">' + d[0] + '</span>Cooking ' + esc(d[1].toLowerCase()) + '…</h3><div class="bar"><i id="ixCookBar"></i></div><p><small>Keep stirring…</small></p>');
        var t0 = Date.now(), iv = setInterval(function () { var p = Math.min(1, (Date.now() - t0) / 3000), el = document.getElementById('ixCookBar'); if (el) el.style.width = (p * 100) + '%';
          if (p >= 1) { clearInterval(iv); F.cookT = Date.now(); var got = integ(12); reward(3, 0); save(); SND.win();
            modal('<h3><span class="big">' + d[0] + '</span>' + esc(d[1]) + '!</h3><p>' + esc(d[2]) + '</p><p><small>' + (got > 0 ? '+' + got + ' integrity · ' : '') + '+3 XP</small></p><div class="row"><button class="x" data-x>Tuck in</button></div>'); } }, 60); }; }); }); }
  // ---------- music: the keyboards and the piano ----------
  var KEYS = [['C', 261.63, 0, 'A'], ['C#', 277.18, 1, 'W'], ['D', 293.66, 0, 'S'], ['D#', 311.13, 1, 'E'], ['E', 329.63, 0, 'D'], ['F', 349.23, 0, 'F'], ['F#', 369.99, 1, 'T'], ['G', 392.0, 0, 'G'], ['G#', 415.3, 1, 'Y'], ['A', 440.0, 0, 'H'], ['A#', 466.16, 1, 'U'], ['B', 493.88, 0, 'J'], ['C²', 523.25, 0, 'K']];
  var TUNES = [['Ode to Joy', 'Beethoven, 1824', 'E E F G G F E D C C D E E D D'], ['Twinkle, Twinkle', 'traditional', 'C C G G A A G F F E E D D C'], ['Frère Jacques', 'traditional', 'C D E C C D E C E F G E F G']];
  function pianoAct(o) {
    var F = flags(); F.tunes = F.tunes || {}; var played = [];
    var whites = KEYS.filter(function (k) { return !k[2]; }), ww = 100 / whites.length;
    var kh = KEYS.map(function (k, i) { var wi = whites.indexOf(k); if (!k[2]) return '<div class="wk" data-k="' + i + '" style="left:' + (wi * ww) + '%;width:' + ww + '%">' + k[0].replace('²', '') + '<br>' + k[3] + '</div>';
      var prevW = whites.indexOf(KEYS[i - 1]); return '<div class="bk" data-k="' + i + '" style="left:' + ((prevW + 1) * ww - ww * 0.3) + '%;width:' + (ww * 0.6) + '%">' + k[3] + '</div>'; }).join('');
    modal('<h3><span class="big">' + (o.k === 'piano' ? '🎹' : '🎹') + '</span>' + (o.k === 'piano' ? 'The piano' : 'A keyboard') + '</h3><p><small>Tap the keys, or play them on your keyboard (A S D F G H J K for the white notes, W E T Y U for the black). Play a tune from the board to earn a bonus.</small></p>' +
      '<div class="piano">' + kh + '</div><div class="seq" id="ixSeq">♪</div><div>' + TUNES.map(function (t) { return '<div class="seq">' + (F.tunes[t[0]] ? '✅ ' : '') + '<b>' + t[0] + '</b> <small>(' + t[1] + ')</small><br>' + t[2] + '</div>'; }).join('') + '</div>' +
      '<div class="row"><button class="x" data-x>Close the lid</button></div>',
      function (b) { Array.prototype.forEach.call(b.querySelectorAll('[data-k]'), function (el) { el.addEventListener('pointerdown', function (e) { e.preventDefault(); press(+el.getAttribute('data-k')); }); }); },
      function (e) { var i = KEYS.map(function (k) { return 'Key' + k[3]; }).indexOf(e.code); if (i >= 0 && !e.repeat) { e.preventDefault(); e.stopPropagation(); press(i); } });
    function press(i) { var k = KEYS[i]; SND.note(k[1]); var el = BOXEL.querySelector('[data-k="' + i + '"]'); if (el) { el.classList.add('on'); setTimeout(function () { el.classList.remove('on'); }, 160); }
      played.push(k[0].replace('²', '')); if (played.length > 20) played.shift();
      var sq = document.getElementById('ixSeq'); if (sq) sq.innerHTML = '♪ ' + played.slice(-14).join(' ');
      var s = played.join(' ');
      TUNES.forEach(function (t) { if (s.slice(-t[2].length) === t[2] && !F.tunes[t[0]]) { F.tunes[t[0]] = 1; reward(15, 2); save(); setTimeout(SND.win, 900); if (sq) sq.innerHTML = '♪ <i>' + t[0] + ' - bravo! +15 XP · +2 🪙</i>'; played = []; } }); } }
  // ---------- the library ----------
  var BOOKS = [['The Picture of Dorian Gray', 'Oscar Wilde, 1890', 'Oscar Wilde was a pupil at Portora Royal School - one of the two schools that came together as ERGS.'],
    ['Gulliver’s Travels', 'Jonathan Swift, 1726', 'Swift imagined the floating island of Laputa, run by scientists - one of the first satires about technology.'],
    ['Frankenstein', 'Mary Shelley, 1818', 'Often called the first science-fiction novel. Its creator is a scientist; the “monster” is never named.'],
    ['Dracula', 'Bram Stoker, 1897', 'Stoker was born in Dublin. The novel is told in letters, diaries and telegrams - an early “multimedia” story.'],
    ['Sketch of the Analytical Engine, with Notes', 'Ada Lovelace, 1843', 'Lovelace’s Note G holds what is often called the first computer program - to work out Bernoulli numbers.'],
    ['The Time Machine', 'H. G. Wells, 1895', 'Wells coined the phrase “time machine”. No Wi-Fi in the year 802,701, apparently.'],
    ['Alice’s Adventures in Wonderland', 'Lewis Carroll, 1865', 'Carroll was a mathematician - logic puzzles hide all through the book.'],
    ['An Investigation of the Laws of Thought', 'George Boole, 1854', 'Boole, a professor in Cork, invented the algebra of TRUE and FALSE that every computer runs on.']];
  function libAct(o) { var F = flags(); F.books = F.books || {}; var i = (hsh(me.x * 5, me.z * 3) + Object.keys(F.books).length * 3) % BOOKS.length, bk = BOOKS[i], first = !F.books[i];
    if (first) { F.books[i] = 1; reward(3, 0); save(); } SND.page();
    modal('<h3><span class="big">📖</span>' + esc(bk[0]) + '</h3><p><small>' + esc(bk[1]) + '</small></p><p>' + esc(bk[2]) + '</p><p><small>' + (first ? '+3 XP · ' : '') + 'Books read: ' + Object.keys(F.books).length + ' of ' + BOOKS.length + '</small></p><div class="row"><button data-n>📚 Another book</button><button class="x" data-x>Put it back</button></div>',
      function (b) { b.querySelector('[data-n]').onclick = function () { libAct(o); }; }); }
  // ---------- sitting down ----------
  var SIT = null;
  function sitAct(o) { SIT = { x: o.sx, z: o.sz, y: o.y, a: o.a }; me.x = o.sx; me.z = o.sz; if (o.a !== undefined) me.yaw = o.a; BC.sitDrop = o.drop || 0.5; BC.sitLock = true;
    toast('🪑 You sit down for a moment.<small>Move to get up again.</small>', 2000); }
  function stand() { SIT = null; BC.sitDrop = 0; BC.sitLock = false; }
  // ---------- basketball ----------
  var HG = null, BALL = null, STREAK = 0;
  function hoopAct(o) { if (HG) { shoot(); return; } if (BALL) return; var hp = BC.HOOP, d = Math.hypot(hp.ring[0] - me.x, hp.ring[2] - me.z);
    HG = { t0: T, d: d, ideal: Math.max(0.2, Math.min(0.85, 0.28 + (d - 2.2) * 0.1)) }; var mt = document.getElementById('ixMeter'); mt.hidden = false;
    var a = Math.max(0, HG.ideal - 0.12) * 100, b = Math.min(1, HG.ideal + 0.12) * 100;
    mt.innerHTML = '🏀 Power - tap again (or E) in the green<div class="trk" style="--a:' + a + '%;--m:' + (HG.ideal * 100) + '%;--b:' + b + '%"><div class="mk"></div></div>'; }
  function shoot() { if (!HG) return; var p = (Math.sin((T - HG.t0) * 3.4 - Math.PI / 2) + 1) / 2, e = Math.abs(p - HG.ideal), hp = BC.HOOP; document.getElementById('ixMeter').hidden = true;
    var res = e < 0.05 ? 'swish' : e < 0.12 ? (Math.random() < 0.55 ? 'rim-in' : 'rim-out') : 'miss', fwd = [hp.ring[0] - me.x, hp.ring[2] - me.z], L = Math.hypot(fwd[0], fwd[1]) || 1;
    var over = (p - HG.ideal) * 2.2, end = res === 'swish' || res === 'rim-in' ? [hp.ring[0], hp.ring[1] - 0.1, hp.ring[2]] : [hp.ring[0] + fwd[0] / L * over + (Math.random() - 0.5) * 0.4, hp.ring[1] - 0.15 + (res === 'rim-out' ? 0.08 : -0.4), hp.ring[2] + fwd[1] / L * over];
    BALL = { a: [me.x + fwd[0] / L * 0.4, me.y + 1.75, me.z + fwd[1] / L * 0.4], b: end, t0: T, dur: 0.95 + L * 0.03, res: res }; HG = null; SND.swish(); }
  function landed(B) { var F = flags();
    if (B.res === 'swish' || B.res === 'rim-in') { STREAK++; if (B.res === 'rim-in') SND.rim(); else SND.swish(); var first = !F.hoop1; if (first) { F.hoop1 = 1; reward(5, 1); }
      if (STREAK === 5 && !F.hoop5) { F.hoop5 = 1; reward(15, 3); SND.win(); } save();
      toast('🏀 <b>' + (B.res === 'swish' ? 'SWISH!' : 'In off the rim!') + '</b><small>Streak ' + STREAK + (first ? ' · +5 XP for your first basket' : '') + (STREAK === 5 && F.hoop5 ? ' · five in a row! +15 XP' : '') + '</small>', 2200); }
    else { STREAK = 0; SND.bounce(); toast('🏀 ' + (B.res === 'rim-out' ? 'Off the rim! So close.' : pick(['Airball.', 'Short!', 'Long!', 'Brick.'], T * 9)) + '<small>Watch the meter - stop it in the green.</small>', 1800); } }
  // ---------- pupils ----------
  var NAMES = ['Aoife M.', 'Cian D.', 'Niamh K.', 'Ruairí B.', 'Erin W.', 'Callum F.', 'Orla T.', 'Jack H.', 'Sophie R.', 'Daniel C.', 'Megan L.', 'Conor G.', 'Grace A.', 'Oisín P.', 'Hannah S.', 'Matthew E.'];
  var CHAT = ['Have you done the homework? Me neither.', 'Don’t go near the ICT Hub - the screens keep flickering. Something weird is going on.', 'Mr Butler fixed my laptop with a wave of his staff. A WAVE.',
    'The dining hall does curry on Thursdays. Best day of the week.', 'I got lost on my first day. The signs help - look for the colours on the walls.', 'Did you hear the bell? Was that the bell? Was it?',
    'If you’re looking for Science, follow the green.', 'They say the old Portora library has a book by Oscar Wilde in it. A real one.', 'I bet I could beat you to the boathouse.',
    'Try the flame tests in the labs - lithium goes bright red. Ace.', 'Somebody played Ode to Joy on the music room piano for an hour yesterday.', 'Lockers are for books. Mine is for snacks.'];
  // (v240) the department's own in-jokes, by where the pupil is standing; out in the grounds, the grounds'
  var SUBJ = {
    maths: ['Parallel lines have so much in common. Shame they’ll never meet.', 'Why was six afraid of seven? Because seven ate nine. Mrs Downey groaned so loud the class next door heard.', 'I worked out the chance of a surprise test today. It came out as 1.', 'My calculator says 0.1 + 0.2 = 0.30000000000000004. Mr Butler says that’s a computer thing, not a maths thing.', 'I don’t trust stairs. They’re always up to something. (It’s a maths corridor - everything’s about angles.)'],
    english: ['I’m reading a book about anti-gravity. I can’t put it down.', 'We’re doing Macbeth. Someone sneezed during “double, double, toil and trouble” and the whole room jumped.', 'I asked if “irregardless” is a word. Apparently it isn’t, irregardless.', 'Our creative writing task: a story in six words. Mine: “Homework eaten. Dog unrepentant. Detention pending.”'],
    science: ['Never trust an atom. They make up everything.', 'I told a chemistry joke. There was no reaction.', 'If you’re not part of the solution, you’re part of the precipitate.', 'Flame tests today: lithium’s red, copper’s green. Best lesson of the year.', 'The fume cupboard is NOT for keeping your lunch warm. Ask me how I know.'],
    lang: ['Je ne sais pas. My answer to everything in French.', '“An bhfuil cead agam dul go dtí an leithreas?” Most useful sentence I know.', 'Spanish oral next week. I can order churros. That’s it. That’s the whole oral.', 'Learning German: every word is three other words wearing a trench coat.'],
    hum: ['History repeats itself. That’s why there are resits.', 'Geography fieldwork: two hours in the rain measuring a river. The river won.', 'What did the Romans ever do for us? A 40-mark essay, apparently.', 'Enniskillen’s been an island town for a thousand years. The canteen queue makes it feel longer.'],
    bus: ['I run a tuck shop out of my locker. Overheads: one padlock.', 'Supply and demand: the canteen ran out of pizza, so my pizza went up in value.', 'Every good business needs a USP. Mine is crisps.'],
    dt: ['There are 10 kinds of people: those who understand binary and those who don’t.', 'To understand recursion, you must first understand recursion.', 'My password is “incorrect” - when I forget it, the computer tells me.', 'A SQL query walks into a bar, goes up to two tables and asks: “Can I join you?”', '“Have you tried turning it off and on again?” Mr Butler’s answer. It works every time.', 'Never click a link from “the principal” with a .ru address. Learned that in Year 9.'],
    td: ['The laser cutter smells of toast. Burnt toast. That’s normal, apparently.', 'Measure twice, cut once. I measured once and cut twice.', 'My clock project is right twice a day. It’s a start.'],
    art: ['There’s no such thing as a mistake in art. I made two anyway.', 'I painted a self-portrait. Everyone thinks it’s a potato.', 'The kiln is like an oven for pots. Do NOT put your sandwich in.'],
    music: ['Somebody played Ode to Joy on the music room piano for an hour yesterday.', 'I’m in the orchestra. Triangle. It’s a very ding-portant job.', 'Mrs Bloomfield can hear a wrong note from the other end of the corridor.'],
    he: ['We made scones. Mine would make a good doorstop.', 'Rule one: wash your hands. Rule two: don’t lick the spoon. I failed rule two.'],
    pe: ['Bleep test on Monday. I got to level 6 and lay down on the floor.', 'Rugby trials next week. I’m going for winger - mostly running away.', 'The fitness suite playlist has been the same three songs since September.', '“Pain is just weakness leaving the body.” My legs disagree.'],
    library: ['Shh. (That’s the whole conversation. It’s the library.)', 'I’m reading a book on the history of glue. Can’t put it down.', 'The librarian can hear a crisp packet open from fifty metres.'],
    dining: ['Curry on Thursdays. Best day of the week.', 'The chip queue goes round the hall. Worth it.', 'I’ve been saving this seat since period 3.', 'Don’t take the last cookie. Everyone will know.'],
    hall: ['Assembly ran over again. I aged a year.', 'The stage lights are so bright you can’t see the audience. That’s the point, says Drama Club.'],
    admin: ['Late slip from the General Office. Third this week.', 'The Reprographics printer has a sticky note that says PC LOAD LETTER. Nobody knows what it means.'],
    sixth: ['Sixth formers get the good common room. And the good toaster.', 'UCAS. Four letters. Endless stress.'],
    ls: ['The chill-out room is the calmest place in school. Bring a book.'],
    outside: ['Bet I could beat you to the boathouse.', 'They say the old Portora library had a book that belonged to Oscar Wilde.', 'The crew are out on the Erne again. Up at six every morning. Madness.', 'The view of the lough from the top of the hill is unreal.', 'Did you see the rugby? The Medallions are flying this year.'] };
  function placeOf(p) { var z = BC.zoneAt ? BC.zoneAt(p.x, p.y, p.z) : null; if (z && z.dept) return z.dept.id; if (W && W.inFoot && !W.inFoot(p.x, p.z)) return 'outside'; return ''; }
  // (the pupils about the school are named from the same list as the story's pupils - the CTF's citizens; until it has loaded, a stand-in)
  // (v250) the pupils about the school who are not the CTF's own are named for famous people of the subject whose rooms they are in -
  //  the scientists in the science wing, the writers by the English rooms, the athletes in PE - first name and initial, as every
  //  pupil is; somewhere with no subject (the dining hall, the corridors between, outside), the school's own famous: Portora's old
  //  boys and the North's best known
  var FAMOUS = {
    maths: ['Isaac N.', 'Emmy N.', 'Leonhard E.', 'Carl G.', 'Srinivasa R.', 'Maryam M.', 'Hypatia A.', 'William H.', 'George B.', 'Sophie G.', 'John N.', 'Andrew W.', 'Katherine J.', 'Blaise P.'],
    english: ['William S.', 'Jane A.', 'Charles D.', 'Emily B.', 'Mary S.', 'Seamus H.', 'George O.', 'Virginia W.', 'Maya A.', 'Agatha C.', 'Robert B.', 'Charlotte B.', 'John K.', 'Harper L.'],
    science: ['Albert E.', 'Marie C.', 'Rosalind F.', 'Jocelyn B.', 'Robert B.', 'Ernest R.', 'Dorothy H.', 'Louis P.', 'Michael F.', 'Stephen H.', 'Nikola T.', 'Lise M.', 'Gregor M.', 'Ernest W.'],
    lang: ['Victor H.', 'Johann G.', 'Miguel C.', 'Simone B.', 'Federico G.', 'Albert C.', 'Isabel A.', 'Antoine S.', 'Dante A.', 'Pablo N.', 'Gustave F.', 'Gabriel G.', 'Hans A.', 'Leo T.'],
    hum: ['Winston C.', 'Nelson M.', 'Rosa P.', 'Ernest S.', 'Amelia E.', 'Florence N.', 'Marco P.', 'Ibn B.', 'Edmund H.', 'Roald A.', 'Brian B.', 'Mary S.', 'Christopher C.', 'Harriet T.'],
    bus: ['Henry F.', 'Coco C.', 'Steve J.', 'Walt D.', 'Estée L.', 'Anita R.', 'Arthur G.', 'Andrew C.', 'Adam S.', 'Madam C.', 'Henry H.', 'Ray K.', 'Ruth H.', 'John D.'],
    dt: ['Ada L.', 'Grace H.', 'Tim B.', 'Margaret H.', 'Dennis R.', 'Linus T.', 'Charles B.', 'John V.', 'Hedy L.', 'Steve W.', 'Radia P.', 'Annie E.', 'Guido R.', 'Alan T.'],
    td: ['Isambard B.', 'James D.', 'Leonardo V.', 'Thomas E.', 'Alexander G.', 'Harry F.', 'Zaha H.', 'Frank L.', 'Charles R.', 'Mary A.', 'Orville W.', 'Henry B.', 'James W.', 'Eileen G.'],
    art: ['Frida K.', 'Vincent G.', 'Pablo P.', 'Claude M.', 'Michelangelo B.', 'Georgia O.', 'Andy W.', 'Rembrandt R.', 'Yayoi K.', 'Henri M.', 'Paul H.', 'Jack Y.', 'Louis L.', 'Salvador D.'],
    music: ['Wolfgang M.', 'Ludwig B.', 'Johann B.', 'Clara S.', 'Frédéric C.', 'Ella F.', 'Freddie M.', 'Van M.', 'Hildegard B.', 'Antonín D.', 'Pyotr T.', 'Nina S.', 'Scott J.', 'Duke E.'],
    he: ['Delia S.', 'Mary B.', 'Julia C.', 'Jamie O.', 'Nigella L.', 'Marguerite P.', 'Fanny C.', 'Isabella B.', 'Gordon R.', 'Darina A.', 'Auguste E.', 'Madhur J.', 'Ken H.', 'Prue L.'],
    pe: ['Mary P.', 'George B.', 'Jessica E.', 'Rory M.', 'Usain B.', 'Serena W.', 'Brian O.', 'Katie T.', 'Barry M.', 'Jesse O.', 'Mo F.', 'Joey D.', 'Kelly H.', 'Steve R.'],
    library: ['Oscar W.', 'Samuel B.', 'Clive L.', 'Bram S.', 'Jonathan S.', 'William Y.', 'James J.', 'Joanne R.', 'Roald D.', 'Philip P.', 'Terry P.', 'Enid B.', 'Lewis C.', 'Beatrix P.'],
    general: ['Oscar W.', 'Samuel B.', 'Henry L.', 'Neil H.', 'Clive L.', 'Seamus H.', 'Mary P.', 'George B.', 'Van M.', 'Jocelyn B.', 'Ernest S.', 'Harry F.', 'John B.', 'Rory M.', 'Bram S.', 'Ernest W.', 'William H.', 'Katie T.', 'Brian O.', 'Joey D.'] };
  FAMOUS.dining = FAMOUS.hall = FAMOUS.admin = FAMOUS.sixth = FAMOUS.ls = FAMOUS.outside = FAMOUS.general;
  var FAMUSED = {};
  BC.lifeName = function (p, k) { if (p.nm && p.nmReal) return p.nm;
    var d = placeOf(p), L = FAMOUS[d] || FAMOUS.general, c = FAMUSED[d] = (FAMUSED[d] || 0) + 1;
    p.nm = L[(c - 1 + (d.length * 5)) % L.length]; p.nmReal = true; return p.nm; };
  function pupilAct(o) { var p = o.p; p.chat = T + 8; var LF = BC.life && BC.life.list ? BC.life.list() : [], nm = BC.lifeName(p, LF.indexOf(p)), pl = placeOf(p), sj = SUBJ[pl];
    var line = sj && (Math.floor(T / 7 + p.seed) % 3 !== 0) ? pick(sj, p.seed * 13 + Math.floor(T / 15)) : pick(CHAT, p.seed * 17 + Math.floor(T / 20));
    // (v262: who they are - year, form, home town - and, half the time, something of their own: their club, their homework, the school's history)
    var inf = BC.lifeInfo ? BC.lifeInfo(p) : null; if (BC.Lore && BC.Lore.pupilLine && ((Math.floor(T / 5) + Math.floor(p.seed * 7)) % 2 === 0)) line = BC.Lore.pupilLine(p, pl) || line;
    modal('<h3><span class="big">🙂</span>' + esc(nm) + (inf ? '<small style="display:block;font-size:12px;font-weight:500;color:#9fb3c8;margin-top:2px">' + esc(inf.long) + '</small>' : '') + '</h3><p>“' + esc(line) + '”</p><div class="row"><button class="go" data-w>🧭 Ask the way</button><button class="x" data-x>👋 See you</button></div>',
      function (b) { b.querySelector('[data-w]').onclick = function () { close(); setTimeout(function () { where(null, nm); }, 30); }; });
    onClose = function () { p.chat = T + 1; }; }

  // ---------- what is where ----------
  function build() {
    if (built) return; if (!BC.replica || !BC.replica.W || !BC.ZG) return; RP = BC.replica; W = RP.W; R = RP.R; me = RP.me; built = true;
    var q = new BC.Builder(); q.add(BC.P.box(), M4.ident(), [1, 1, 1, 0], BC.MAT.paint); BOX = R.upload(q);
    q = new BC.Builder(); q.add(BC.P.sphere(14), M4.ident(), [1, 1, 1, 0], BC.MAT.paint); SPH = R.upload(q);
    q = new BC.Builder(); q.add(BC.P.cone ? BC.P.cone(12) : BC.P.sphere(10), M4.ident(), [1, 1, 1, 0], BC.MAT.paint); CONE = R.upload(q);
    q = new BC.Builder(); q.add(BC.P.cyl(14, 1, 1, true), M4.ident(), [1, 1, 1, 0], BC.MAT.metal); CYL = R.upload(q);
    function off(p, n, d) { return [p[0] + n[0] * d, p[1] + n[1] * d]; }
    (BC.DIRECTORIES || []).forEach(function (d, i) { var p = off(d.p, d.n, 0.8); add({ id: 'dir' + i, x: p[0], z: p[1], y: d.y, r: 1.9, n: d.n, label: '🧭 Floor directory · where do you want to go?', act: where }); });
    (BC.WALLGFX || []).forEach(function (g, i) { var p = off([g.x, g.z], g.n, 0.7), D = BC.DEPTS[g.d - 1]; add({ id: 'gfx' + i, x: p[0], z: p[1], y: g.y, r: 1.8, n: g.n, label: '🧭 ' + D.name + ' · where to next?', act: where }); });
    (BC.HANGSIGNS || []).forEach(function (h, i) { add({ id: 'hang' + i, x: h.x, z: h.z, y: h.y, r: 1.5, label: '🧭 Read the sign · where to?', act: where }); });
    (BC.DRESS || []).forEach(function (d, i) { var n = [d.nx, d.nz];
      if (d.k === 'sign') { var p = off([d.wx, d.wz], n, 0.7); add({ id: 'way' + i, x: p[0], z: p[1], y: d.y, r: 1.8, n: n, label: '🧭 Direction board · where to?', act: where }); }
      else if (d.k === 'lock') { var p2 = off([d.wx, d.wz], n, d.dep + 0.9); add({ id: 'lock' + i, k: 'lock', x: p2[0], z: p2[1], y: d.y, r: 1.6, n: n, q: d, label: '🔐 Open a locker', act: lockerAct }); }
      else if (d.k === 'board') { var p3 = off([d.wx, d.wz], n, 0.6); add({ id: 'nb' + i, x: p3[0], z: p3[1], y: d.y, r: 1.6, n: n, label: '📌 Read the notice board', act: boardAct }); }
      else if (d.k === 'bench') { var p4 = off([d.wx, d.wz], n, 0.75), s = off([d.wx, d.wz], n, 0.5); add({ id: 'bench' + i, x: p4[0], z: p4[1], y: d.y, r: 1.0, sx: s[0], sz: s[1], a: Math.atan2(-n[0], -n[1]), drop: 0.55, label: '🪑 Sit on the bench', act: sitAct, cond: function () { return !SIT; } }); } });
    (BC.FOUNTAINS || []).forEach(function (f, i) { var p = off([f.x, f.z], f.n, 0.65); add({ id: 'ft' + i, x: p[0], z: p[1], y: f.y, r: 1.3, n: f.n, sp: off([f.x, f.z], f.n, 0.12), label: '💧 Have a drink of water', act: fountainAct }); });
    (BC.VENDING || []).forEach(function (v, i) { var p = off([v.x, v.z], v.n, 1.25); add({ id: 'vm' + i, x: p[0], z: p[1], y: v.y, r: 1.3, n: v.n, tray: off([v.x, v.z], v.n, 0.82), u: v.u, label: '🥤 Buy a cold drink', act: vendAct }); });
    (BC.TROPHY || []).forEach(function (t, i) { var p = off([t.x, t.z], t.n, 0.9); add({ id: 'tro' + i, x: p[0], z: p[1], y: t.y, r: 1.5, n: t.n, label: '🏆 Look in the trophy cabinet', act: trophyAct }); });
    if (BC.BELL) { var bp = off([BC.BELL.x, BC.BELL.z], BC.BELL.n, 0.5); add({ id: 'bell', x: bp[0], z: bp[1], y: BC.BELL.y, r: 1.1, n: BC.BELL.n, label: '🔔 Ring the school bell', act: bellAct }); }
    (BC.FLAME || []).forEach(function (f, i) { add({ id: 'fl' + i, x: f.x, z: f.z, y: f.y, r: 1.5, b: f.b, label: '🔥 Do the flame tests', act: flameAct }); });
    (BC.PROPS || []).forEach(function (p, i) { if (p.k === 'hob') add({ id: 'hob' + i, x: p.x + (p.f ? p.f[0] * 1.6 : 0), z: p.z + (p.f ? p.f[1] * 1.6 : 0), y: p.y - 0.9, r: 1.1, h: p, label: '🍳 Cook at the hob', act: hobAct });
      else if (p.k === 'keys' || p.k === 'piano') add({ id: p.k + i, k: p.k, x: p.x, z: p.z, y: p.y - 0.78, r: 1.4, label: p.k === 'piano' ? '🎹 Play the piano' : '🎹 Play the keyboard', act: pianoAct }); });
    (W.labels || BC.SCHOOL.labels || []).forEach(function (l, i) { if (/^library$/i.test(l[4] || '')) add({ id: 'lib' + i, x: l[0], z: l[1], y: l[2], r: 4.0, label: '📖 Browse the library shelves', act: libAct }); });
    add({ id: 'till', x: -61.15, z: -84.85, y: 0, r: 1.3, label: '🍽️ Buy lunch at the till', act: tillAct });
    add({ id: 'cafe', x: -49.0, z: -89.5, y: 0, r: 1.4, cafe: true, label: '☕ Order at the café', act: tillAct });
    if (BC.HOOP) { var H = BC.HOOP, cp = [H.ring[0] + H.dir[0] * 4.2, H.ring[2] + H.dir[1] * 4.2]; add({ id: 'hoop', x: cp[0], z: cp[1], y: H.y, r: 3.4, label: function () { return HG ? '🏀 Shoot!' : '🏀 Shoot a hoop'; }, act: hoopAct }); }
    var occ = (BC.life && BC.life.list ? BC.life.list() : []).filter(function (p) { return p.sit; });
    (BC.SEATS || []).forEach(function (s, i) { if (occ.some(function (p) { return Math.hypot(p.x - s[0], p.z - s[1]) < 0.3; })) return; add({ id: 'seat' + i, x: s[0], z: s[1], y: s[2], r: 0.75, sx: s[0], sz: s[1], a: s[3] + Math.PI, drop: 0.5, label: '🪑 Sit down', act: sitAct, cond: function () { return !SIT; } }); });
    // (v240) the classroom chairs: sit down - and where a teacher is taking a class, sit in on the lesson (js/play.js lesson)
    function teacherFor(cs) { var N = BC.game && BC.game.npcs ? BC.game.npcs : []; if (cs[5] === undefined) cs[5] = BC.roomAt ? BC.roomAt(cs[0], cs[2] + 0.1, cs[1]) || '' : '';
      for (var i = 0; i < N.length; i++) { var n = N[i]; if (n.kind !== 'staff' || Math.abs(n.y - cs[2]) > 0.6 || Math.hypot(n.x - cs[0], n.z - cs[1]) > 13) continue; if (n._rm === undefined) n._rm = BC.roomAt ? BC.roomAt(n.x, n.y + 0.1, n.z) || '' : '';
        if (cs[5] ? cs[5] === n._rm : n.room === cs[4]) return n; } return null; }
    function lessonSit(o) { sitAct(o); var t = teacherFor(o.cs); if (t && BC.game && BC.game.lesson) setTimeout(function () { if (SIT) BC.game.lesson(t.id); }, 700); }
    (BC.CSEATS || []).forEach(function (s, i) { add({ id: 'cseat' + i, x: s[0], z: s[1], y: s[2], r: 0.55, sx: s[0], sz: s[1], a: s[3] + Math.PI, drop: 0.5, cs: s,
      label: function (o) { var t = teacherFor(o.cs); return t ? '🧑‍🏫 Sit in on ' + t.name + '’s lesson' : '🪑 Sit down'; }, act: lessonSit,
      cond: function () { return !SIT && !(BC.LESSON_SEATS_USED || {})[i]; } }); });
    if (window.console) console.log('things to use', ITEMS.length);
  }
  BC.IX = {
    near: function (m, HY, bd, S) {   // (v267: S scores a candidate by distance and how far off your line of sight it is - js/play.js; seats and signs count a little less)
      me = m; if (!built) build(); if (!built) return null; var best = null, bdist = bd, gx = Math.floor(m.x / 8), gz = Math.floor(m.z / 8); S = S || function (x, z, d) { return d; };
      for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) { var L = GRID.get(gk(gx + a, gz + b)); if (!L) continue;
        for (var i = 0; i < L.length; i++) { var o = L[i], d = Math.hypot(o.x - m.x, o.z - m.z); if (d > o.r || Math.abs(o.y - m.y) > 1.4 + HY) continue; var sc = S(o.x, o.z, d) + (o.cs ? 0.6 : 0.25); if (sc >= bdist) continue;
          if (o.n && (m.x - o.x) * o.n[0] + (m.z - o.z) * o.n[1] < -0.35) continue; if (o.cond && !o.cond()) continue; best = o; bdist = sc; } }
      var LF = BC.life && BC.life.list ? BC.life.list() : [];
      for (var k = 0; k < LF.length; k++) { var p = LF[k]; if (p.hide || p.zh) continue; var dp = Math.hypot(p.x - m.x, p.z - m.z), sp = S(p.x, p.z, dp) + 0.1; if (dp < 1.9 && sp < bdist && Math.abs(p.y - m.y) < 1.2) { best = p._ix || (p._ix = { id: 'pupil' + k, p: p, label: function (o2) { return '💬 Chat to ' + BC.lifeName(o2.p, LF.indexOf(o2.p)); }, act: pupilAct }); bdist = sp; } }
      return best ? { o: best, d: bdist, label: typeof best.label === 'function' ? best.label(best) : best.label } : null; },
    use: function (o) { var F = flags(); F.ixu = F.ixu || {}; var k = String(o.id).replace(/\d+$/, '') + ':' + o.id; if (!F.ixu[k]) { F.ixu[k] = 1; if (Object.keys(F.ixu).length >= 25 && BC.game && BC.game.achieve) BC.game.achieve('regular'); }
      o.act(o); },
    list: function () { if (!built) build(); return ITEMS; }, where: function () { where(null); }, close: close,
    add: add, modal: function (html, bind, keys) { if (!me && BC.replica) me = BC.replica.me; modal(html, bind, keys); }, isOpen: function () { return !!OPEN; },   // (v262: js/lore.js's history panels)
    // (v483: something that moves about - a ball, a piece of litter picked up and put down somewhere else - js/pastimes.js)
    move: function (o, x, y, z) { var k0 = gk(Math.floor(o.x / 8), Math.floor(o.z / 8)), k1 = gk(Math.floor(x / 8), Math.floor(z / 8)); o.x = x; o.z = z; if (y != null) o.y = y; if (k0 === k1) return;
      var L = GRID.get(k0); if (L) { var i = L.indexOf(o); if (i >= 0) L.splice(i, 1); } var L2 = GRID.get(k1); if (!L2) GRID.set(k1, L2 = []); L2.push(o); }
  };

  // ---------- each frame ----------
  function update(m, dt, t) {
    T = t; if (!RP && BC.replica && BC.replica.W) { RP = BC.replica; W = RP.W; R = RP.R; me = RP.me; } if (!me) return;
    if (SIT) { if (!BC.gameOn || me.fly || (BC.moveIn || 0) > 0.15 || BC.jumpReq || me.vy > 1) stand(); else { me.x = SIT.x; me.z = SIT.z; BC.sitDrop = Math.max(0, me.y - SIT.y) + 0.5; } }
    BC.speedBoost = BOOST > T && BC.gameOn ? 1.35 : 1;
    if (HG) { var mk = document.querySelector('#ixMeter .mk'); if (mk) { var p = (Math.sin((T - HG.t0) * 3.4 - Math.PI / 2) + 1) / 2; mk.style.left = 'calc(' + (p * 100) + '% - 3px)'; }
      if (!BC.HOOP || Math.hypot(BC.HOOP.ring[0] - me.x, BC.HOOP.ring[2] - me.z) > 9 || T - HG.t0 > 12) { HG = null; document.getElementById('ixMeter').hidden = true; } }
    if (BALL && T - BALL.t0 > BALL.dur) { var B = BALL; BALL = null; landed(B); }
    if (OPEN && !BC.gameOn) close();
  }
  function draw(R2) {
    if (!built || !BC.gameOn || me.fly) return;
    // a locker door swung open, the locker dark inside, perhaps something in it
    if (OPENL) { var L = OPENL, q = L.q, k = T - L.t0, th = k < 0.35 ? (k / 0.35) : T > L.until - 0.3 ? Math.max(0, (L.until - T) / 0.3) : 1; th = 1.85 * (1 - Math.pow(1 - th, 3));
      if (T > L.until) OPENL = null; else {
        var cw = q.len / 6, u0 = -q.len / 2 + L.col * cw, y0 = q.y + (L.tier ? 0.97 : 0.09), hgt = 0.8, fx = q.wx + q.nx * (q.dep + 0.012), fz = q.wz + q.nz * (q.dep + 0.012);
        var hx = fx + q.ux * (u0 + 0.004), hz = fz + q.uz * (u0 + 0.004), mid = [fx + q.ux * (u0 + cw / 2), fz + q.uz * (u0 + cw / 2)], ry0 = Math.atan2(-q.uz, q.ux);
        R2.draw(BOX, M4.trs(mid[0] + q.nx * 0.002, y0 + hgt / 2, mid[1] + q.nz * 0.002, ry0, cw - 0.02, hgt, 0.004), [0.06, 0.07, 0.08, 1], 0);
        if (L.item) R2.draw(BOX, M4.trs(mid[0] - q.nx * 0.12, y0 + 0.12, mid[1] - q.nz * 0.12, ry0 + 0.2, 0.16, 0.22, 0.05), [1, 0.82, 0.4, 1], 0.25);
        var dx = q.ux * Math.cos(th) + q.nx * Math.sin(th), dz = q.uz * Math.cos(th) + q.nz * Math.sin(th), c = BC.hex(L.colr);
        R2.draw(BOX, M4.trs(hx + dx * (cw - 0.012) / 2, y0 + hgt / 2, hz + dz * (cw - 0.012) / 2, Math.atan2(-dz, dx), cw - 0.012, hgt, 0.018), [c[0], c[1], c[2], 1], 0); } }
    // the fountain's arc of water
    if (SPLASH) { var sk = T - SPLASH.t0; if (sk > 1.6) SPLASH = null; else { var o = SPLASH.o, n = o.n, sp = o.sp;
        for (var i = 0; i < 9; i++) { var u = i / 8, x = sp[0] + n[0] * u * 0.12, z = sp[1] + n[1] * u * 0.12, y = o.y + 1.0 + Math.sin(u * Math.PI) * 0.09; R2.draw(SPH, M4.trs(x, y, z, 0, 0.018, 0.018, 0.018), [0.55, 0.8, 1, 0.9], 0.3); } } }
    // a can dropping into the vending machine's tray
    if (CAN) { var ck = T - CAN.t0; if (ck > 3) CAN = null; else { var tr = CAN.o.tray, cy = CAN.o.y + Math.max(0.22, 0.75 - ck * ck * 4); R2.draw(CYL, M4.trs(tr[0] + CAN.o.n[0] * 0.02, cy, tr[1] + CAN.o.n[1] * 0.02, 0, 0.065, 0.12, 0.065, ck > 0.35 ? Math.PI / 2 : 0), [0.9, 0.25, 0.2, 1], 0.1); } }
    // a flame test burning
    if (FLAMEON) { if (T > FLAMEON.until) FLAMEON = null; else { var b = FLAMEON.o.b, fc = BC.hex(FLAMEON.col), fl = 1 + 0.12 * Math.sin(T * 31) + 0.08 * Math.sin(T * 17);
        R2.draw(CONE, M4.trs(b[0], b[1] + 0.03, b[2], T * 2, 0.045, 0.15 * fl, 0.045), [fc[0], fc[1], fc[2], 1], 1.6);
        R2.draw(CONE, M4.trs(b[0], b[1] - 0.005, b[2], 0, 0.025, 0.06, 0.025), [0.35, 0.55, 1, 1], 1.4); } }
    // a pan on the hob, steam rising
    if (COOK) { if (T > COOK.until + 1.5) COOK = null; else { var h = COOK.o.h; R2.draw(CYL, M4.trs(h.x, h.y + 0.03, h.z, 0, 0.26, 0.05, 0.26), [0.18, 0.19, 0.2, 1], 0);
        R2.draw(CYL, M4.trs(h.x, h.y + 0.045, h.z, 0, 0.22, 0.02, 0.22), [0.95, 0.78, 0.4, 1], 0.1);
        for (var s = 0; s < 4; s++) { var ph = ((T * 0.8 + s * 0.25) % 1); R2.draw(SPH, M4.trs(h.x + Math.sin(s * 2.1 + T) * 0.06, h.y + 0.12 + ph * 0.5, h.z + Math.cos(s * 1.7) * 0.06, 0, 0.05 + ph * 0.06, 0.05 + ph * 0.06, 0.05 + ph * 0.06), [1, 1, 1, 0.5 * (1 - ph)], 0.2); } } }
    // the basketball in the air
    if (BALL) { var bk = Math.min(1, (T - BALL.t0) / BALL.dur), A = BALL.a, Bb = BALL.b, arc = Math.max(0.5, (Bb[1] - A[1]) * 0.5 + 0.75);
      var bx = A[0] + (Bb[0] - A[0]) * bk, bz = A[2] + (Bb[2] - A[2]) * bk, by = A[1] + (Bb[1] - A[1]) * bk + 4 * arc * bk * (1 - bk);
      R2.draw(SPH, M4.trs(bx, by, bz, T * 6, 0.12, 0.12, 0.12), [0.95, 0.45, 0.1, 1], 0.05); }
  }
  BC.hooks = BC.hooks || []; BC.hooks.push({ update: update, draw: draw });
})(window.BC = window.BC || {});
