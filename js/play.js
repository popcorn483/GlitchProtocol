/* ERGS: The Glitch Protocol - the game, played in the replica of the new school: Byte City's whole story (game/js/story.js) -
   the prologue, six chapters and the finale, every teacher's quest and mini-game, the side quests, ICT stations, Easter eggs and
   the codex - with malware roaming the grounds to fight (js/combat.js) and PIXEL, your drone companion.
   Choose a level (KS3, Year 11, Year 12, AS Level) and every question, assignment and trial comes from that course (js/learn.js).
   Teachers (robots, as in Byte City; by title and surname) stand at the front of their classrooms and talk about how their
   subject links to Digital Technology; glitch bots roam the corridors and grounds; data shards are scattered about; three
   Firewall Trials wait at the Boat Club, the Portora Gates and the rugby clubhouse; and THE GLITCH waits on top of Portora
   Castle, reached up scaffolding. The drone turns all of it off: a tour of the building as a quadcopter, nothing else. */
(function (BC) {
  'use strict';
  var L = BC.LEARN; if (!L) return;
  var M4 = BC.M4, RP = null, W = null, R = null, me = null, T = 0;
  var KEY = 'ergs-glitch-2', G = null, started = false, gameOn = false, titleOpen = false, busy = 0;
  var RELAYS = [], NPCS = [], BOTS = [], SHARDS = [], TRIALS = [], BOSS = null, SCAF = null, CASTLE = null, BUTLER0 = null, SPAWN = [-7, 1.95, 12, 0];
  BC.gameOn = false;
  BC.uiBusy = function () { return busy > 0 || titleOpen; };

  // ---------------- page ----------------
  var css = '' +
    'body.game #where{display:none}#gTitle{position:fixed;inset:0;z-index:30;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 45%,rgba(8,12,20,.22),rgba(8,12,20,.6));color:#eef3f8;overflow:auto}' +
    '.gt-sty{margin-top:12px;display:flex;flex-direction:column;gap:6px}.gt-sty span{display:flex;flex-wrap:wrap;gap:6px}.gt-sty button{font-size:12px;padding:6px 9px;background:#2a3646;color:#fff;border-radius:8px;border:1px solid transparent}.gt-sty button.on{border-color:#39ff9e;background:#1f4a3a}' +
    '#gTitle[hidden],#gHud[hidden],#gDlg[hidden],#gQz[hidden],#gJ[hidden],#gPrompt[hidden],#gArrow[hidden]{display:none}' +
    '.gt-in{max-width:620px;padding:26px 22px;text-align:center;margin:14px;background:rgba(9,14,24,.8);border:1px solid rgba(255,255,255,.08);border-radius:18px;box-shadow:0 10px 40px rgba(0,0,0,.45)}.gt-in small{letter-spacing:.18em;text-transform:uppercase;color:#9fb3c8;font-size:12px}' +
    '.gt-in h1{margin:.25em 0 .1em;font-size:clamp(30px,7vw,52px);letter-spacing:.04em;color:#39ff9e;text-shadow:0 0 18px rgba(57,255,158,.35)}' +
    '.gt-in p{color:#c9d6e3;line-height:1.5;margin:.6em 0 1.2em}.gt-lv{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:0 0 16px}' +
    '.gt-lv button{background:#1d2a3d;border:2px solid #2c3e57;border-radius:14px;padding:12px;text-align:left;color:#eef3f8}.gt-lv button b{display:block;font-size:17px}' +
    '.gt-lv button span{font-size:12px;color:#9fb3c8;font-weight:500}.gt-lv button.on{border-color:#39ff9e;background:#173a2f}' +
    '.gt-far,.gt-sty{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:12px}.gt-far span,.gt-sty span{font-weight:700;margin-right:4px}.gt-far button,.gt-sty button{background:#25344a;border-radius:10px;padding:7px 11px;font-size:13px;color:#eef3f8}.gt-far button.on,.gt-sty button.on{background:#2e7d5b}.gt-far small,.gt-sty small{flex-basis:100%;color:#9fb3c8;font-size:11.5px}' +
    '.gt-go{display:flex;flex-direction:column;gap:9px}.gt-go button{font-size:16px;padding:13px;border-radius:14px}.gt-go .pri{background:#2e7d5b}.gt-go .sec{background:#25344a}' +
    '#gHud{position:fixed;left:10px;top:calc(max(10px,env(safe-area-inset-top)) + 46px);z-index:5;display:flex;flex-direction:column;gap:6px;pointer-events:none;max-width:min(330px,62vw)}' +
    '.gh-card{background:rgba(14,20,30,.78);color:#fff;border-radius:12px;padding:8px 11px;font-size:13px}.gh-card b{font-size:14px}' +
    '.gh-bar{height:6px;border-radius:4px;background:rgba(255,255,255,.15);margin-top:5px;overflow:hidden}.gh-bar i{display:block;height:100%;background:#39ff9e}.gh-bar.hp i{background:#ff6b81}' +
    '#gRace{position:fixed;left:50%;top:calc(max(10px,env(safe-area-inset-top)) + 52px);transform:translateX(-50%);z-index:7;background:rgba(14,20,30,.85);color:#fff;border:1px solid #ffd166;border-radius:14px;padding:6px 14px;font:600 15px system-ui;text-align:center;pointer-events:none}#gRace small{display:block;font-weight:400;font-size:11px;opacity:.75}#gRace[hidden]{display:none}' +
    '.gh-trk{font-size:12px;color:#ffb3c0;margin-bottom:4px}.gh-trk b{color:#ff8a9a}#gInfBtn{background:rgba(120,16,32,.85);color:#fff}#gInfBtn.on{box-shadow:0 0 0 2px #ffd166 inset}#gInfBtn span{font-weight:700}' +
    '.gh-row{display:flex;gap:10px;flex-wrap:wrap;margin-top:4px;color:#cfe0ef}#gQuest b{color:#ffd166}#gQuest small{display:block;color:#cfe0ef;margin-top:3px;line-height:1.35}' +
    '#gBtns{position:fixed;right:10px;top:calc(max(10px,env(safe-area-inset-top)) + 46px);z-index:5;display:flex;flex-direction:column;gap:6px}body:not(.game) #gBtns .gonly{display:none}' +
    '#gPrompt{position:fixed;left:50%;bottom:max(22%,172px);transform:translateX(-50%);z-index:6;background:rgba(14,20,30,.85);color:#fff;padding:9px 14px;border-radius:12px;font:600 15px system-ui;pointer-events:auto;cursor:pointer;user-select:none;border:1px solid rgba(57,255,158,.5)}' +
    '#gPrompt:hover{background:rgba(20,40,30,.92)}' +
    '#gPrompt kbd{background:#39ff9e;color:#0b1a12;border-radius:6px;padding:1px 7px;margin-right:6px}' +
    '#gArrow{position:fixed;left:50%;top:calc(max(10px,env(safe-area-inset-top)) + 8px);transform:translateX(-50%);z-index:6;display:flex;align-items:center;gap:8px;background:rgba(14,20,30,.78);color:#fff;border-radius:20px;padding:5px 12px 5px 6px;font:600 13px system-ui;pointer-events:none}' +
    '#gMark{position:fixed;z-index:6;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;pointer-events:none;color:#fff;font:700 12px system-ui;text-shadow:0 1px 3px #000}' +
    '#gMark i{font-style:normal;font-size:26px;color:#3dffa0;line-height:1;filter:drop-shadow(0 0 6px rgba(61,255,160,.8))}#gMark.edge i{color:#ffd166;font-size:30px}#gMark[hidden]{display:none}' +
    '#gArrow i{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#ffd166;color:#1b1b1b;font-style:normal;font-size:16px}' +
    '#gToasts{position:fixed;left:50%;top:11%;transform:translateX(-50%);z-index:12;display:flex;flex-direction:column;gap:8px;align-items:center;pointer-events:none;width:min(92vw,520px)}' +
    '.gach{display:flex;gap:10px;align-items:center;border:1px solid #ffd166;background:linear-gradient(135deg,rgba(40,30,8,.95),rgba(14,20,30,.95))!important}.gach .ai{font-size:30px}.gach b{color:#ffd166!important}.gach small{display:block;color:#c9d3dd;font-size:12px}#gRun{position:fixed;top:66px;left:50%;transform:translateX(-50%);z-index:6;background:rgba(14,20,30,.85);color:#fff;border:1px solid #39ff9e;border-radius:12px;padding:7px 14px;font:600 15px system-ui;text-align:center;pointer-events:none}#gRun[hidden]{display:none}#gRun span{font:700 20px ui-monospace,monospace;color:#39ff9e;margin-left:8px}#gRun small{display:block;font-weight:500;font-size:12px;color:#9fb3c8}.achl li{display:flex;gap:10px;align-items:center}.achl li .ai{font-size:24px;width:32px;text-align:center}.achl li.no{opacity:.55}.achl li small{display:block}'
    + '.gtoast{background:rgba(14,20,30,.9);color:#fff;border-radius:12px;padding:10px 14px;font-size:14px;line-height:1.4;box-shadow:0 6px 20px rgba(0,0,0,.35);animation:gt .3s ease}.gtoast b{color:#39ff9e}.gtoast.gwise{background:rgba(24,24,30,.82);color:#e9e4d8;font-size:13.5px;border-left:3px solid #c8a96a}.gtoast.gwise i{font-style:italic}' +
      '#gThought{position:fixed;left:14px;bottom:92px;max-width:min(56vw,360px);z-index:11;pointer-events:none;font:italic 12.5px/1.35 system-ui,sans-serif;color:#ece6d6;background:rgba(10,12,16,.42);padding:4px 9px;border-radius:7px;opacity:0;transition:opacity .5s}#gThought.on{opacity:.88}' +
    '.gbanner{background:linear-gradient(90deg,#173a2f,#1d2a3d);border:1px solid #39ff9e;font-size:16px;text-align:center}.gbanner small{display:block;color:#cfe0ef;font-size:13px}' +
    '@keyframes gt{from{opacity:0;transform:translateY(-8px)}}' +
    '#gDlg{position:fixed;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:20;width:min(94vw,680px);background:rgba(12,18,28,.94);color:#eef3f8;border:1px solid #2c3e57;border-radius:16px;padding:14px 16px}' +
    '#gDlg .who{font-weight:700;color:#39ff9e}#gDlg .who small{color:#9fb3c8;font-weight:500;margin-left:8px}#gDlg .txt{font-size:16px;line-height:1.5;margin:8px 0 10px;min-height:2.6em}' +
    '#gDlg .ch{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}#gDlg .ch button{background:#25344a}#gDlg .ch button.pri{background:#2e7d5b}' +
    '#gQz{position:fixed;inset:0;z-index:22;display:grid;place-items:center;background:rgba(6,10,16,.55)}' +
    '.qz{width:min(94vw,620px);background:#101826;color:#eef3f8;border:1px solid #2c3e57;border-radius:18px;padding:16px;box-shadow:0 12px 40px rgba(0,0,0,.5)}' +
    '.qz .hd{display:flex;justify-content:space-between;gap:10px;align-items:baseline}.qz .hd b{color:#ffd166}.qz .hd small{color:#9fb3c8}' +
    '.qz .q{font-size:18px;line-height:1.45;margin:12px 0}.qz .as{display:grid;gap:8px}.qz .as button{text-align:left;background:#1d2a3d;border:2px solid #2c3e57;padding:11px 12px;font-size:15px;font-weight:500}' +
    '.qz .as button.ok{border-color:#39ff9e;background:#173a2f}.qz .as button.no{border-color:#ff6b81;background:#3a1720}.qz .why{margin-top:10px;color:#cfe0ef;font-size:14px;line-height:1.45}' +
    '.qz .ft{display:flex;justify-content:space-between;align-items:center;margin-top:12px;gap:10px}.qz .ft button{background:#2e7d5b}.qz .bars{display:flex;gap:10px;flex:1}' +
    '.qz .bars div{flex:1;font-size:12px;color:#9fb3c8}.qz .tm{height:5px;border-radius:3px;background:rgba(255,255,255,.12);margin-top:8px;overflow:hidden}.qz .tm i{display:block;height:100%;background:#ffd166}' +
    '#gJ{position:fixed;inset:0;z-index:24;display:grid;place-items:center;background:rgba(6,10,16,.6)}.jn{width:min(94vw,720px);max-height:86vh;overflow:auto;background:#101826;color:#eef3f8;border:1px solid #2c3e57;border-radius:18px;padding:16px}' +
    '.jn h2{margin:0 0 4px;color:#39ff9e;font-size:20px}.jn h3{margin:16px 0 6px;color:#ffd166;font-size:15px}.jn .tabs{display:flex;gap:6px;margin:10px 0}.jn .tabs button{background:#25344a}.jn .tabs button.on{background:#2e7d5b}' +
    '.jn ul{list-style:none;padding:0;margin:0;display:grid;gap:6px}.jn li{background:#16213a;border-radius:10px;padding:8px 10px;font-size:14px;line-height:1.4}.jn li.done{opacity:.6}.jn li small{color:#9fb3c8;display:block}' +
    '.jn .sp{display:grid;grid-template-columns:1fr 120px 52px;gap:8px;align-items:center;font-size:14px;margin:5px 0}.jn .sp .gh-bar{margin:0}' +
    '#gLabels{position:fixed;inset:0;pointer-events:none;z-index:4}#gLabels div{position:absolute;transform:translate(-50%,-100%);background:rgba(14,20,30,.72);color:#fff;font:600 12px system-ui;padding:3px 8px;border-radius:8px;white-space:nowrap}' +
    '#gLabels div small{color:#9fb3c8;font-weight:500;margin-left:5px}#gLabels div.bad{background:rgba(80,10,25,.8)}#gLabels div.kit{background:rgba(19,41,75,.88);border-bottom:2px solid #c8202f;font-size:13px}#gLabels div.kit small{color:#ffd9dc}#gLabels div.pup{background:rgba(14,20,30,.6);font-size:11px}#gLabels div.ctf{background:rgba(6,34,22,.86);color:#39ff9e;border:1px solid rgba(57,255,158,.75);box-shadow:0 0 10px rgba(57,255,158,.3);font-size:12.5px;z-index:2}#gLabels div.ctf small{color:#b9ffd9}' +
    '#gTouch{position:fixed;right:16px;bottom:40px;z-index:5;display:none;flex-direction:column;gap:10px}#gTouch button{width:62px;height:62px;font-size:20px;border-radius:50%}' +
    '@media (hover:none){body.game:not(.fly) #gTouch{display:flex}}#gCrash{position:fixed;inset:0;z-index:26;display:grid;place-items:center;background:rgba(60,0,15,.55);color:#fff;font:700 26px system-ui;text-align:center}#gCrash[hidden]{display:none}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  function el(tag, attrs, html, parent) { var e = document.createElement(tag); if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; (parent || document.body).appendChild(e); return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(id) { return document.getElementById(id); }
  var UI = {
    title: el('div', { id: 'gTitle', hidden: '' }), hud: el('div', { id: 'gHud', hidden: '' }), btns: el('div', { id: 'gBtns' }), prompt: el('div', { id: 'gPrompt', hidden: '' }),
    arrow: el('div', { id: 'gArrow', hidden: '' }, '<i>▲</i><span></span>'), mark: el('div', { id: 'gMark', hidden: '' }, '<i>◆</i><span></span>'), toasts: el('div', { id: 'gToasts' }), dlg: el('div', { id: 'gDlg', hidden: '' }),
    qz: el('div', { id: 'gQz', hidden: '' }), jn: el('div', { id: 'gJ', hidden: '' }), labels: el('div', { id: 'gLabels' }),
    touch: el('div', { id: 'gTouch' }, '<button id="gAct">E</button><button id="gJump" class="pad" title="Jump"><b>B</b><small>JUMP</small></button>'), crash: el('div', { id: 'gCrash', hidden: '' }, '⚠ SYSTEM CRASH<br><small style="font-size:15px;font-weight:500">Rebooting…</small>')
  };
  UI.hud.innerHTML = '<div class="gh-card" id="gStat"></div><div class="gh-card" id="gQuest"></div>';
  UI.btns.innerHTML = '<button id="gJBtn" class="gonly">📜 Journal</button><button id="gInfBtn" class="gonly" hidden title="The areas malware still holds (I)">🦠 <span>0</span> to clear</button><button id="gMenu">🎮 Menu</button>';

  // (v482) on a phone a pop-up is a small card at the top of the screen, two at most (the oldest goes when a third comes) and gone in
  //  three seconds - they had sat in the middle of the view, three deep, for four
  function toast(html, ms, cls) { var tch = window.matchMedia && window.matchMedia('(hover: none)').matches; if (tch) { ms = Math.min(ms || 3800, /gbanner|gach/.test(cls || '') ? 3400 : 3000); while (UI.toasts.children.length >= 2) UI.toasts.firstChild.remove(); } else while (UI.toasts.children.length >= 4) UI.toasts.firstChild.remove();   // (v483: four at most on a big screen)
    var t = el('div', { class: 'gtoast ' + (cls || '') }, html, UI.toasts); setTimeout(function () { t.style.transition = 'opacity .4s'; t.style.opacity = 0; setTimeout(function () { t.remove(); }, 450); }, ms || 3800); }
  function banner(title, sub) { toast('<b>' + esc(title) + '</b><small>' + (sub || '') + '</small>', 4200, 'gbanner'); }

  // ---------------- save ----------------
  function fresh(level) { return { v: 2, level: level, xp: 0, bits: 0, integ: 100, main: 0, step: 0, relays: { court: true }, assign: {}, shards: {}, shardN: 0, botN: 0, trials: {}, boss: false, topics: {}, seen: {}, notes: [], pos: null, done: false,
    q: {}, track: null, unlocked: 0, packets: {}, citizens: {}, codex: {}, flags: {}, arcade: {}, gallery: [], owned: {}, inv: {}, kiosk: '', look: null, title: '' }; }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && s.v === 2 && L[s.level] ? s : null; } catch (e) { return null; } }
  function save() { if (!G) return; G.pos = [me.x, me.y, me.z, me.yaw]; try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) { } }
  function lvl() { return Math.floor(Math.sqrt(G.xp / 60)) + 1; }
  function reward(xp, bits) { var l0 = lvl(); G.xp += xp; G.bits += bits || 0; if (lvl() > l0) banner('Level up!', 'You are now level ' + lvl()); }
  function bank() { return L[G.level]; }
  function u4() { return G.level === 'y12' || G.level === 'as'; }

  // ---------------- questions ----------------
  function pick(topic) {
    var qs = bank().qs, idx = [];
    for (var i = 0; i < qs.length; i++) if (topic == null || qs[i][5] === topic) idx.push(i);
    if (!idx.length) for (i = 0; i < qs.length; i++) idx.push(i);
    var key = G.level + ':', best = 1e9, pool = [];
    idx.forEach(function (i) { var n = G.seen[key + i] || 0; if (n < best) { best = n; pool = [i]; } else if (n === best) pool.push(i); });
    var k = pool[Math.floor(Math.random() * pool.length)]; G.seen[key + k] = (G.seen[key + k] || 0) + 1; return qs[k];
  }
  function record(t, ok) { var k = G.level + ':' + t, r = G.topics[k] || (G.topics[k] = [0, 0]); r[1]++; if (ok) r[0]++; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // one question card; resolves true / false. o: { title, sub, bars: html, timer: seconds }
  function card(q, o) {
    return new Promise(function (res) {
      busy++; UI.qz.hidden = false;
      var opts = shuffle([0, 1, 2, 3]).map(function (i) { return { t: q[1 + i], ok: i === 0 }; }), answered = false, result = false, tmr = null, left = o.timer || 0;
      UI.qz.innerHTML = '<div class="qz"><div class="hd"><b>' + esc(o.title) + '</b><small>' + esc(bank().topics[q[5]]) + '</small></div>' + (o.bars ? '<div class="bars" style="margin-top:8px">' + o.bars + '</div>' : '') +
        (left ? '<div class="tm"><i id="gTm" style="width:100%"></i></div>' : '') + '<div class="q">' + esc(q[0]) + '</div><div class="as">' +
        opts.map(function (a, i) { return '<button data-i="' + i + '"><b>' + (i + 1) + '</b> · ' + esc(a.t) + '</button>'; }).join('') + '</div><div class="why" id="gWhy"></div><div class="ft"><small style="color:#9fb3c8">' + esc(o.sub || bank().spec) + '</small><button id="gNext" hidden>Next ▸</button></div></div>';
      var btns = UI.qz.querySelectorAll('.as button'); window.__qzOk = opts.map(function (a) { return a.ok; }).indexOf(true);
      function done(i) {
        if (answered) return; answered = true; if (tmr) clearInterval(tmr);
        var ok = i >= 0 && opts[i].ok; result = ok; btns.forEach(function (b, j) { if (opts[j].ok) b.classList.add('ok'); else if (j === i) b.classList.add('no'); });
        $('gWhy').innerHTML = (ok ? '✅ <b>Correct.</b> ' : i < 0 ? '⏱️ <b>Out of time.</b> ' : '❌ <b>Not quite.</b> ') + esc(q[6] || '');
        record(q[5], ok); var nx = $('gNext'); nx.hidden = false; nx.focus();
        nx.onclick = function () { close(ok); };
      }
      var closed = false; function close(ok) { if (closed) return; closed = true; document.removeEventListener('keydown', kd, true); UI.qz.hidden = true; busy--; res(ok); }
      function kd(e) { if (!answered && /^Digit[1-4]$/.test(e.code)) { done(+e.code.slice(5) - 1); e.preventDefault(); } else if (answered && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); close(result); } }
      btns.forEach(function (b) { b.onclick = function () { done(+b.getAttribute('data-i')); }; });
      document.addEventListener('keydown', kd, true);
      if (left) tmr = setInterval(function () { left -= 0.1; var bar = $('gTm'); if (bar) bar.style.width = Math.max(0, left / o.timer * 100) + '%'; if (left <= 0) done(-1); }, 100);
    });
  }
  // a set of questions: n of them (need right to pass), on one topic (or mixed)
  async function quiz(title, n, topic, need) {
    var right = 0;
    for (var i = 0; i < n; i++) { var ok = await card(pick(topic), { title: title + ' · ' + (i + 1) + ' of ' + n }); if (ok) right++; }
    save(); return { right: right, n: n, pass: right >= need };
  }

  // ---------------- dialogue ----------------
  function talkBox(who, text, choices) {
    return new Promise(function (res) {
      busy++; UI.dlg.hidden = false;
      UI.dlg.innerHTML = '<div class="who">' + esc(who.name) + (who.role ? '<small>' + esc(who.role) + '</small>' : '') + '</div><div class="txt">' + text + '</div><div class="ch">' +
        (choices || ['Next ▸']).map(function (c, i) { return '<button data-i="' + i + '" class="' + (i === 0 ? 'pri' : '') + '">' + esc(c) + '</button>'; }).join('') + '</div>';
      if (BC.Babble) try { BC.Babble.speak(text, voiceWho(who)); } catch (e) {}   // (v220: the speaker's squeaky chatter - js/babble.js)
      function fin(i) { if (BC.Babble) BC.Babble.stop(); document.removeEventListener('keydown', kd, true); UI.dlg.hidden = true; busy--; res(i); }
      function kd(e) { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); fin(0); } else if (choices && /^Digit[1-9]$/.test(e.code) && +e.code.slice(5) <= choices.length) { e.preventDefault(); fin(+e.code.slice(5) - 1); } }
      UI.dlg.querySelectorAll('button').forEach(function (b) { b.onclick = function () { fin(+b.getAttribute('data-i')); }; });
      document.addEventListener('keydown', kd, true);
    });
  }
  async function say(who, lines) { for (var i = 0; i < lines.length; i++) await talkBox(who, esc(lines[i])); }
  // (v240) sitting in on a lesson: the teacher takes the class through a few points of their subject, then asks you a question
  var LESSON = null;
  async function lesson(id) {
    var n = npc(id); if (!n || !n.staff || LESSON || busy) return; LESSON = id; var st = n.staff, who = { id: n.id, name: n.name, role: st.subj + ' · teaching the class' };
    try { n.talking = true;
      var lines = shuffle((st.talk || []).slice()).slice(0, 2), open = ['Right, everyone, settle down - eyes this way.', 'Morning, everyone. Phones away, please.', 'OK, let’s make a start. Someone close that door?'][Math.floor(Math.random() * 3)];
      await say(who, [open + (G.flags['lesson_' + id] ? ' Nice to see you back.' : ' Oh - we have a visitor. Grab a seat.')].concat(lines));
      var ok = await card(pick(st.topics[G.level]), { title: 'Hands up · ' + st.subj });
      if (ok) { reward(12, 4); sfx('good'); await say(who, ['Exactly right. See, everyone - that’s what listening looks like.']); }
      else { sfx('bad'); await say(who, ['Not quite - have a look over your notes on that one. We’ll come back to it.']); }
      if (!G.flags['lesson_' + id]) { G.flags['lesson_' + id] = 1; var nl = Object.keys(G.flags).filter(function (k) { return /^lesson_/.test(k); }).length; toast('🔔 Lesson over · ' + nl + ' lesson' + (nl > 1 ? 's' : '') + ' sat in on', 2400); }
      else toast('🔔 The bell goes - lesson over', 1800);
      BC.lifeRush = T + 8; save();
    } finally { LESSON = null; n.talking = false; } }
  function voiceWho(who) {   // (who is talking, for their voice: the person of that name, their kind and whether a she)
    if (!who) return {}; var n = who.id && who.id !== 'me' && who.id !== 'pix' ? npc(who.id) : null;
    if (!n && who.name && who.name !== 'You') n = NPCS.filter(function (q) { return q.name === who.name; })[0];
    return { id: who.id || (n && n.id) || who.name, name: who.name, role: who.role, kind: n ? n.kind : who.kind, fem: n && n.look ? (n.look.skirt ? true : /^(Mrs|Miss|Ms)\b/.test(n.name || '') ? true : null) : null }; }

  // ---------------- the world's people ----------------
  function storyLook(id) { var S = BC.Story && BC.Story.NPCS, n = S && S.filter(function (x) { return x.id === id; })[0]; return n ? { name: n.name, role: n.role, look: n.look, idle: n.idle || [] } : null; }
  function floorAt(x, z, y) {   // the floor (not a desk or a tree) at or a little above y
    var g = W.groundAt(x, z), Ls = RP.nearAll(x, z, 0.25);
    for (var i = 0; i < Ls.length; i++) { var c = Ls[i]; if (c.kind === 7 || c.kind === 6 || c.game || c.y1 > y + 1.0 || c.y1 <= g) continue; var l = W.cols.local(c, x, z); if (Math.abs(l[0]) <= c.hw + 0.1 && Math.abs(l[1]) <= c.hd + 0.1) g = c.y1; }
    return g;
  }
  // ---------------- where a robot can stand: on the floor of its own room, clear of walls, desks, stairs and other robots ----------------
  var TAKEN = [];
  function standOK(x, z, y, room, r) {
    r = r || 0.45; var g = floorAt(x, z, y + 0.3); if (Math.abs(g - y) > 0.3) return false;
    var Ls = RP.nearAll(x, z, r + 0.2);
    for (var i = 0; i < Ls.length; i++) { var c = Ls[i]; if (c.kind === 3 || c.kind === 4 || c.game || c.y1 <= g + 0.1 || c.y0 >= g + 1.8) continue;
      var l = W.cols.local(c, x, z); if (Math.abs(l[0]) <= c.hw + r && Math.abs(l[1]) <= c.hd + r) return false; }
    for (var k = 0; k < TAKEN.length; k++) { var t = TAKEN[k]; if (Math.abs(t[1] - g) < 1 && Math.hypot(t[0] - x, t[2] - z) < 1.7) return false; }   // (v267: 1.7 m apart - people and things to use had stood shoulder to shoulder, hard to pick one)
    var DL = (W.doors && W.doors.list) || [];   // (never in a doorway, nor right in front of one)
    for (var q = 0; q < DL.length; q++) { var d = DL[q]; if (Math.abs(d.y - g) < 1 && Math.hypot(d.x - x, d.z - z) < d.len / 2 + 0.75) return false; }
    if (room && BC.roomAt && BC.roomAt(x, g, z) !== room) return false;
    return true;
  }
  function wallBetween(x0, z0, x1, z1, y) { var n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.2);
    for (var i = 1; i < n; i++) { var u = i / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u, L2 = RP.nearAll(x, z, 0.02);
      for (var k = 0; k < L2.length; k++) { var c = L2[k]; if ((c.kind !== 1 && c.kind !== 2) || y < c.y0 || y > c.y1) continue; var l = W.cols.local(c, x, z); if (Math.abs(l[0]) <= c.hw && Math.abs(l[1]) <= c.hd) return true; } }
    return false; }
  // the nearest good spot to (x, z) in the same room as the anchor (a room's name tag, which is always inside it): searched in
  // widening rings; no wall between the spot and the anchor
  function spotNear(x, z, y, ax, az, room, maxR, r) {
    for (var d = 0; d <= (maxR || 7); d += 0.3) {
      var n = d === 0 ? 1 : Math.max(6, Math.round(d * 6.283 / 0.35));
      for (var k = 0; k < n; k++) { var a = k / n * 6.283 + d, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d;
        if (!standOK(px, pz, y, room, r)) continue;
        if (wallBetween(px, pz, ax, az, y + 1.2)) continue;
        return [px, floorAt(px, pz, y + 0.3), pz]; }
    }
    return null;
  }
  function take(p) { TAKEN.push(p); return p; }
  // a cabinet's place: back to a solid stretch of wall (never in a doorway or an opening - there is no wall behind those - nor
  //  narrowing one: a metre of wall each side), 1.6 m clear of every door, of the front wall's board, and of the other cabinets;
  //  the back wall first, then the side walls
  function wallAt(x, z, y) { var L2 = RP.nearAll(x, z, 0.05); for (var k = 0; k < L2.length; k++) { var c = L2[k]; if (c.kind !== 1 || y < c.y0 || y > c.y1) continue; var l = W.cols.local(c, x, z); if (Math.abs(l[0]) <= c.hw + 0.02 && Math.abs(l[1]) <= c.hd + 0.02) return true; } return false; }
  function solidAt(x, z, y) { var L2 = RP.nearAll(x, z, 0.05); for (var k = 0; k < L2.length; k++) { var c = L2[k]; if ((c.kind !== 1 && c.kind !== 2) || y < c.y0 || y > c.y1) continue; var l = W.cols.local(c, x, z); if (Math.abs(l[0]) <= c.hw + 0.02 && Math.abs(l[1]) <= c.hd + 0.02) return true; } return false; }
  // an opening in this wall (a way in with no door leaf - an open doorway, the end of a screen) within 2.4 m along it: walking along the
  //  wall from the spot (stopping at a corner), any place where nothing stands between the room and the far side of the wall line
  function openingNear(px, pz, y, n, tg) {
    for (var e = -1; e <= 1; e += 2) for (var o = 0.3; o <= 2.4; o += 0.3) {
      var ax = px + tg[0] * o * e, az = pz + tg[1] * o * e; if (wallBetween(px, pz, ax, az, y + 1.0)) break;
      var qx = ax + n[0] * 0.95, qz = az + n[1] * 0.95;
      if (!wallBetween(ax, az, qx, qz, y + 1.0) && Math.abs(floorAt(qx, qz, y + 0.3) - y) < 0.4) return true; }
    return false;
  }
  function cabinetSpot(r, room) {
    var DL = (W.doors && W.doors.list) || [], y = r.y, sides = [];
    [[r.ex, r.ez, r.wX, r.wZ], [[-r.ex[0], -r.ex[1]], r.ez, r.wX, r.wZ], [r.ez, r.ex, r.wZ, r.wX], [[-r.ez[0], -r.ez[1]], r.ex, r.wZ, r.wX]].forEach(function (sd) {
      var n = sd[0], tg = sd[1], half = sd[2] / 2, len = sd[3], dot = n[0] * r.inn[0] + n[1] * r.inn[1];
      if (dot < -0.7) return;   // (not the front wall: the board is there)
      sides.push({ n: n, tg: tg, half: half, len: len, pri: dot > 0.7 ? 0 : 1 }); });
    sides.sort(function (a, b) { return a.pri - b.pri; });
    for (var si = 0; si < sides.length; si++) { var sd = sides[si], n = sd.n, tg = sd.tg;
      for (var t = 0; t <= sd.len / 2 - 0.9; t += 0.5) for (var e = -1; e <= 1; e += 2) { if (t === 0 && e > 0) continue; var tt = t * e;
        // the wall's face along this side, found by a ray outwards
        var fx = r.x + tg[0] * tt, fz = r.z + tg[1] * tt, f = -1;
        for (var q = sd.half - 1.0; q < sd.half + 0.8; q += 0.05) if (solidAt(fx + n[0] * q, fz + n[1] * q, y + 1.0)) { f = q; break; }
        if (f < 0) continue;
        var px = fx + n[0] * (f - 0.36), pz = fz + n[1] * (f - 0.36);
        if ([-1.0, -0.5, 0, 0.5, 1.0].some(function (o) { return !solidAt(px + n[0] * 0.55 + tg[0] * o, pz + n[1] * 0.55 + tg[1] * o, y + 1.0); })) continue;
        if (DL.some(function (d) { return Math.abs(d.y - y) < 1 && Math.hypot(d.x - px, d.z - pz) < 1.6 + d.len / 2; })) continue;
        if (openingNear(px, pz, y, n, tg)) continue;
        if (STATIONS.some(function (o) { return Math.abs(o.y - y) < 1 && Math.hypot(o.x - px, o.z - pz) < 1.4; }) || TAKEN.some(function (o) { return Math.abs(o[1] - y) < 1 && Math.hypot(o[0] - px, o[2] - pz) < 1.7; })) continue;
        // (its own floor, in this room, and nothing else where it stands - desks, units, benches - nor a robot's place)
        var g = floorAt(px, pz, y + 0.3); if (Math.abs(g - y) > 0.3 || (room && BC.roomAt && BC.roomAt(px, g, pz) !== room)) continue;
        if (RP.nearAll(px, pz, 0.8).some(function (c) { if (c.kind === 1 || c.kind === 2 || c.kind === 3 || c.kind === 4 || c.game || c.y1 <= g + 0.1 || c.y0 >= g + 1.8) return false; var l = W.cols.local(c, px, pz); return Math.abs(l[0]) <= c.hw + 0.4 && Math.abs(l[1]) <= c.hd + 0.4; })) continue;
        return [px, floorAt(px, pz, y + 0.3), pz, Math.atan2(-n[0], -n[1])]; } }
    return null;
  }
  function labelFor(name, x, z, y) {   // the name tag of a fitted room (several rooms share a name: the one nearest its centre)
    var best = null, bd = 1e9; W.labels.forEach(function (l) { if (l[4] !== name || Math.abs(l[2] - y) > 1.3) return; var d = Math.hypot(l[0] - x, l[1] - z); if (d < bd) { bd = d; best = l; } });
    return best;
  }
  function placeStaff() {   // every teacher in their own department's room (the room schedule's names), at the front by the display
    L.staff.forEach(function (s, si) {
      var info = storyLook(s.id) || (s.name ? { name: s.name, look: newStaffLook(s, si), idle: [] } : null); if (!info) return;   // (v376: the staff list's own teachers - their own robots)
      var pl = PLACE[s.id] || s.place, at = s.ph ? phSpot(s.ph) : pl ? roomSpot(pl[0], pl[1], pl[2], pl[3]) : null; if (!at) return;
      NPCS.push({ id: s.id, kind: 'staff', staff: s, name: info.name, role: s.subj, look: teacherLook(info.name, s.id, info.look), idle: info.idle, x: at.p[0], y: at.p[1], z: at.p[2], ry: at.ry, ry0: at.ry, seed: Math.random() * 10, room: at.room, inside: true });
    });
    var hb = storyLook('hubbot'), hub = W.labels.filter(function (l) { return /ICT Hub/.test(l[4] || '') && l[2] < 1 && !offLimits(l[0], l[2], l[1]); })[0];
    var rk = RACKS.filter(function (q) { return Math.abs(q.y) < 1; })[0];
    if (hb && rk) { var hp0 = spotNear(rk.front[0], rk.front[2], rk.y, rk.front[0], rk.front[2], null, 1.2, 0.3) || [rk.front[0], rk.y, rk.front[2]]; take(hp0);
      NPCS.push({ id: 'hubbot', kind: 'robot', name: hb.name, role: 'Network switch, ICT Hub', look: hb.look, x: hp0[0], y: hp0[1], z: hp0[2], ry: rk.ry, ry0: rk.ry, seed: 3, room: 'ICT Hub', inside: true,
        lines: ['This is an ICT Hub. Not a room - a cupboard full of server cabinets. There’s one like it on each floor.', 'Every network cable in this part of the school ends here, in my switches. ALL TRAFFIC PASSES THROUGH ME.', 'It’s warm in here. Servers make a lot of heat, so the hub has its own cooling.'].concat(hb.idle || []) }); hb = null; }
    if (hb && hub) { var hroom = BC.roomAt ? BC.roomAt(hub[0], hub[2], hub[1]) : null, hp = spotNear(hub[0] + 1.2, hub[1], hub[2], hub[0], hub[1], hroom, 6) || [hub[0], floorAt(hub[0], hub[1], hub[2] + 0.3), hub[1]]; take(hp);
      NPCS.push({ id: 'hubbot', kind: 'robot', name: hb.name, role: 'Central switch', look: hb.look, x: hp[0], y: hp[1], z: hp[2], ry: 0, ry0: 0, seed: 3, lines: hb.idle, room: 'ICT Hub', inside: true }); }
    var mrb = NPCS.filter(function (n) { return n.id === 'mrb'; })[0];
    if (mrb) { mrb.home = [mrb.x, mrb.y, mrb.z, mrb.ry]; mrb.recep = BUTLER0; }
  }
  // ---------------- pupils: robots in uniform in the classrooms, named from the CTF's pupil list (first name + initial) ----------------
  // (the Teacher tab publishes the names to a small public document - public/citizens - that the old Byte City read too; the game
  // reads it with one request, keeps a copy on the computer and shares that copy with the old game)
  var PUPILS = [], NAMES_KEY = 'bytecity-citizens-v1';
  var PUPIL_LINES = ['Have you found any data shards yet? They glow blue.', 'Glitch bots keep turning up in the halls - debug them before they spread!',
    'Mr Butler’s room is the place to start if you’re stuck.', 'I’m revising for the test - binary, then networks, then databases.',
    'Did you know every door in this building is on the network?', 'The view of the lough from upstairs is the best in the school.',
    'Strong passwords: long, random, and never the same twice.', 'I always lose my way between the science labs and the dining room.',
    'Our teacher says the Firewall Trials are out at the Boat Club, the Gates and the rugby clubhouse.', 'Back up your work. Then back up the back-up.',
    // (v206: dry humour, IT flavoured)
    'My password is the name of my first pet plus 123. The pet was called Password.', 'I lost my coursework. Well. The computer lost it. I just didn’t save it.',
    'Someone set the printer’s name to “Printer Not Found”. Respect.', 'I emailed my homework to myself so it’d be safe. That was in September.',
    'The Wi-Fi is fastest in the corridor outside the staff room. Make of that what you will.', 'My little brother thinks the cloud is weather. He’s not totally wrong.',
    'I put “proficient in Excel” on my CV. I can make a cell yellow.', 'Apparently “it was like that when I got here” is not a valid excuse. I’ve checked.',
    'I tried to delete the malware. It asked if I was sure. I wasn’t.', 'Two-factor authentication. The second factor is my mum.',
    'Our class group chat has 312 unread messages. None of them are about homework.', 'I don’t need a password manager. I have a notebook. It’s called PASSWORDS.'];
  // (v206) a dry aside a teacher might drop into conversation now and then
  var STAFF_QUIPS = ['Have you tried turning it off and on again? I have. It didn’t help. It never does with Year 9.', 'The network is fine. It is the people on it I worry about.',
    'I set my out-of-office in 2019. Nobody has noticed.', 'There are two kinds of people: those who back up, and those who have not lost everything yet.',
    'Somebody has set the photocopier to print everything at A5. I will find them.', 'I have forty-seven tabs open. Each one is important. None of them is the one I want.',
    'The interactive whiteboard has decided it is a normal whiteboard today. I respect its choice.', 'If you are reading the error message, you are already ahead of most of the staff room.',
    'Password expiry reminder number three. I will change it to the same thing with a 2 on the end. Like a professional.', 'It is not a bug. It is an undocumented feature. Write that down.'];
  // (v197) a teacher as a person: Mr / Mrs / Miss / Ms from the name, the rest of the look steady from their id
  function teacherLook(name, id, fallback) {
    // (v199: the teachers stay robots - their own - dressed for school: the staff lanyard and ID badge, and a tie on most)
    if (!fallback) return fallback; var hsh = 0; String(id).split('').forEach(function (ch) { hsh = (hsh * 31 + ch.charCodeAt(0)) % 100003; });
    var l = JSON.parse(JSON.stringify(fallback)); l.lanyard = true; if (l.pattern === 'belly' || !l.pattern) l.pattern = 'none';
    if (l.tie !== 'grand' && !/^(Mrs|Miss|Ms)\b/.test(name) && hsh % 5 !== 0) l.tieCol = ['#1b2142', '#7a1428', '#2c3e50', '#5b2c6f', '#145a32', '#8e1b1b'][hsh % 6];
    return l; }
  function pupilLook(i) {
    var O = BC.Char && BC.Char.OPTIONS, rnd = (function (s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; })(9001 + i * 31);
    if (!O) return null;
    var fem = rnd() < 0.5;   // (v199: pupils are robots in the ERGS uniform - blazer, shirt and tie, trousers or a skirt)
    return { body: ['bot', 'bot', 'mech'][Math.floor(rnd() * 3)], eyes: O.eyes[Math.floor(rnd() * O.eyes.length)].id, hat: ['none', 'none', 'none', 'quiff', 'bun', 'spikes', 'headphones'][Math.floor(rnd() * 7)], back: rnd() < 0.6 ? 'pack' : 'none', pattern: 'uniform', skirt: fem,   // (the uniform cut for the robots with a torso and legs)
      iris: O.irises[Math.floor(rnd() * O.irises.length)], c1: ['#9aa6b2', '#dfe6e9', '#54a0ff', '#1dd1a1', '#ff9f43', '#c8a2ff', '#ee5253', '#feca57'][Math.floor(rnd() * 8)], c2: '#ffffff', c3: '#2d3436', scale: 0.82 + rnd() * 0.12 };
  }
  // ---------------- office staff: a member of staff at the desk in each office, seated, named by their post ----------------
  var OFFICE_LINES = ['Reports, reports, reports. Close the door on your way out, please.', 'If you have found a glitch bot, tell Mr Butler - not me!',
    'Lock your screen when you leave your desk: Windows key and L.', 'Every document in this office is backed up to the school network overnight.',
    'Never click a link in an email you were not expecting - phishing gets teachers too.', 'The data shards? I have not seen any in here. Try the corridors.', 'The printer is out of toner. It has been out of toner since 2021. It still prints. Nobody knows how.', 'Reply all. Two words that end careers.'];
  function staffLook(i) {
    var O = BC.Char && BC.Char.OPTIONS, rnd = (function (s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; })(4243 + i * 57);
    if (!O) return null;
    return { body: O.body[Math.floor(rnd() * O.body.length)].id, eyes: O.eyes[Math.floor(rnd() * O.eyes.length)].id, hat: ['none', 'none', 'quiff', 'bun', 'cap'][Math.floor(rnd() * 5)], back: 'none', pattern: rnd() < 0.5 ? 'stripes' : 'none',
      iris: O.irises[Math.floor(rnd() * O.irises.length)], c1: ['#34495e', '#6c5ce7', '#2d3436', '#8e44ad', '#16a085', '#7f8c8d'][Math.floor(rnd() * 6)], c2: '#dfe6e9', c3: '#2d3436', scale: 0.92 };
  }
  function post(room) {   // "Head of Science's Office" -> "Head of Science"; "PE Office" -> "PE teacher"
    var p = room.replace(/['’]s Office$/i, '').replace(/ Office$/i, '').trim();
    return /head|principal|bursar|senco|careers|pastoral|year|manager|nurse|deputy|vice/i.test(p) ? p : p + ' teacher';
  }
  // ---------------- (v270) the school's two IT technicians, each at the repair bench in his own room, fixing computers ----------------
  var TECH_LINES = {
    Aidan: ['Another laptop with a cracked screen. Someone used it as a tray for their lunch.', 'Most faults are a loose cable. The rest are a loose user.',
      'If your PC is slow, restart it before you call me. Please. I beg you.', 'That tower on the shelf? A Year 8 tried to install a game on it. It did not survive.',
      'Anti-static mat, wrist strap on. Static electricity can kill a memory stick before you ever feel a spark.', 'RAM, drives, power supplies - this box has spares of everything. Mostly.'],
    Niall: ['Welcome to the ICT Resource room. Every broken computer on this floor comes through that door sooner or later.', 'Back up your work. I can fix a laptop. I cannot always fix a lost file.',
      'This one has a dead power supply. Swap it out, test it, label it, back to the ICT room.', 'Never pour a drink anywhere near a keyboard. I have seen things. Sticky things.',
      'Thermal paste, a clean fan, and suddenly this PC runs like new. Dust is the enemy.', 'If a pop-up says your computer has a virus and asks you to call a number - it is the pop-up that is the virus.'] };
  function placeTechs() {
    (BC.__techSpots || []).forEach(function (q, i) {
      var nm = q.y > 2 ? 'Niall' : 'Aidan'; if (NPCS.some(function (n) { return n.id === 'tech' + nm; })) return;
      var lk = staffLook(i + 11); if (!lk) return; lk.lanyard = true; lk.tieCol = undefined;
      var p = [q.x, floorAt(q.x, q.z, q.y + 0.3), q.z]; take(p);
      NPCS.push({ id: 'tech' + nm, kind: 'office', name: nm, role: 'IT Technician · ' + q.room, look: lk, x: p[0], y: p[1], z: p[2], ry: q.ry, ry0: q.ry, seed: 40 + i * 3.1, room: q.room, inside: true, lines: TECH_LINES[nm] });
    });
  }
  function placeOffices() {
    return;   // (no member of staff without a name: the offices' named teachers are where the story puts them - js/play.js PLACE)
    (BC.__seats || []).forEach(function (q, i) {
      if (NPCS.some(function (n) { return n.kind === 'staff' && Math.abs(n.y - q.y) < 1 && Math.hypot(n.x - q.x, n.z - q.z) < 3; })) return;
      var look = staffLook(i); if (!look) return;
      NPCS.push({ id: 'off' + i, kind: 'office', name: post(q.room), role: q.room, look: look, x: q.x, y: q.y, z: q.z, ry: q.ry, ry0: q.ry, seed: 70 + i * 1.7, sit: true, room: q.room, lines: [OFFICE_LINES[i % OFFICE_LINES.length]] });
    });
  }
  // ---------------- a band rehearsing in the ensemble room, and robots working out in the Fitness Room ----------------
  function placeExtras() {
    var O = BC.Char && BC.Char.OPTIONS; if (!O) return;
    function look(i, c1, hat, back) { var rnd = (function (s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; })(777 + i * 13);
      return { body: 'bot', eyes: O.eyes[Math.floor(rnd() * O.eyes.length)].id, hat: hat || 'none', back: back || 'none', pattern: 'none', iris: O.irises[Math.floor(rnd() * O.irises.length)], c1: c1, c2: '#dfe6e9', c3: '#2d3436', scale: 0.9 }; }
    function group(roomName, labelRe, members, lines, id0) {
      var r = (SR || []).filter(function (q) { return q[3] === roomName && Math.abs(q[2]) < 0.5; }); if (!r.length) return;
      var lab = (W.labels || []).filter(function (l) { return labelRe.test(l[4] || '') && Math.abs(l[2]) < 0.5; })[0], c = lab ? [lab[0], lab[1]] : [r[0][0], r[0][1]];
      var room = BC.roomAt ? BC.roomAt(c[0], 0, c[1]) : null;
      members.forEach(function (m, i) {
        // (v249: a robot with a machine of its own in the fitness suite - js/furnish.js - is on it, working out, not standing about)
        var gm = (BC.GYM || []).filter(function (g) { return g.bot === m[2]; })[0];
        if (gm) { var lk = look(i + id0.length, m[4], m[5], m[6]), sc = lk.scale, gx = gm.k === 'bench' ? gm.hx + Math.sin(gm.a) * 1.8 * sc : gm.x, gz = gm.k === 'bench' ? gm.hz + Math.cos(gm.a) * 1.8 * sc : gm.z;
          NPCS.push({ id: id0 + i, kind: 'robot', name: m[2], role: m[3], look: lk, x: gx, y: gm.y + (gm.foot || 0), z: gz, ry: gm.a, ry0: gm.a, seed: 90 + i * 2.3, room: roomName, inside: true, lines: lines, gym: gm.k, g: gm }); return; }
        var p = spotNear(c[0] + m[0], c[1] + m[1], 0, c[0], c[1], room, 2.5, 0.3); if (!p) return; take(p);
        var ry = Math.atan2(c[0] - p[0], c[1] - p[2]);
        NPCS.push({ id: id0 + i, kind: 'robot', name: m[2], role: m[3], look: look(i + id0.length, m[4], m[5], m[6]), x: p[0], y: p[1], z: p[2], ry: ry, ry0: ry, seed: 90 + i * 2.3, room: roomName, inside: true, lines: lines }); });
    }
    var BANDM = [[-0.8, 0.9, 'Riff-Bot', 'Lead guitar · The Bit Shifters', '#c0392b', 'headphones', 'guitar'], [0.9, 0.9, 'Bass-Bot', 'Bass · The Bit Shifters', '#2980b9', 'none', 'bass'],
      [0, -1.2, 'Kick-Bot', 'Drums · The Bit Shifters', '#27ae60', 'spikes', 'drums'], [0.2, 1.6, 'Echo-Bot', 'Vocals · The Bit Shifters', '#8e44ad', 'quiff', 'vocals']],
      BANDL = ['We’re The Bit Shifters - rehearsing for the school concert!', 'One, two, one-two-three-four!', 'Our drummer runs at 120 beats per minute. Exactly. Every time. It’s a bit robotic.', 'Sound is just numbers - we sample it 44,100 times a second.', 'This one’s in E minor. Four chords and the truth - well, four chords.', 'Turn it up to eleven! (We’re robots. It goes to 255.)'];
    // (v256) at their instruments, playing (js/band.js): the guitarist and bassist either side at the front, the singer at the mic, the
    //  drummer sat behind the kit - all facing the front of the room, where js/furnish.js set the kit up
    var bLab = (W.labels || []).filter(function (l) { return /Comb|Ens/i.test(l[4] || '') && Math.abs(l[2]) < 0.5; })[0];
    var BK = bLab && BC.Band ? (BC.BANDKIT || []).filter(function (b) { return Math.abs(b.y) < 0.5; }).sort(function (a, b) { return Math.hypot(a.kit[0] - bLab[0], a.kit[1] - bLab[1]) - Math.hypot(b.kit[0] - bLab[0], b.kit[1] - bLab[1]); })[0] : null;
    if (BK && Math.hypot(BK.kit[0] - bLab[0], BK.kit[1] - bLab[1]) < 6) {
      var fy = Math.atan2(-BK.f[0], -BK.f[1]), cx = 0, cz = 0;
      BANDM.forEach(function (m, i) { var at = { guitar: BK.gtr, bass: BK.bass, drums: BK.stool, vocals: BK.voc }[m[6]], y = BK.y;
        take([at[0], y, at[1]]); cx += at[0] / 4; cz += at[1] / 4;
        NPCS.push({ id: 'band' + i, kind: 'robot', name: m[2], role: m[3], look: look(i + 4, m[4], m[5], m[6] === 'guitar' ? 'none' : undefined), x: at[0], y: y, z: at[1], ry: fy, ry0: fy, seed: 90 + i * 2.3,
          room: 'Ensemble Practice Room', inside: true, lines: BANDL, band: m[6] }); });
      BC.Band.setKit(BK, fy); BC.Band.setMic(BK, BK.voc[0], BK.voc[1], fy); BC.Band.place(BK, [cx, cz]);
    } else group('Ensemble Practice Room', /Comb|Ens/i, BANDM, BANDL, 'band');
    group('Fitness Room', /Fitness/i, [[-1.5, 0.5, 'Flex-Bot', 'Working out', '#e67e22', 'none'], [1.2, -0.8, 'Rep-Bot', 'Working out', '#16a085', 'cap'], [0.4, 1.6, 'Cardio-Bot', 'Working out', '#c0392b', 'none']],
      ['Rep 47... rep 48... my servos are burning!', 'Leg day. I don’t have legs. I’m doing it anyway.', 'Cardio keeps my fans spinning. Want to spot me?', 'Hydrate! (I use coolant.)'], 'gym');
  }
  function placePupils() {
    // (v250) the named pupils spread over the whole school - one in each classroom, taken in turn from every part of the building
    //  rather than room by room down the list (which filled one end first), then the rest in the library, the dining hall, the
    //  foyer and concourse, the sixth form centre, the common spaces, and outside on the lawns and in the courtyard
    var rooms0 = (W.rooms || []).filter(function (r) { return r.front && /class|ict|art/.test(r.cls) && r.y < 6; }), n = 0, MAX = 64;
    var rooms = [], left = rooms0.slice();
    while (left.length) { var far = 0, fd = -1;
      left.forEach(function (r, i) { var d = rooms.length ? Math.min.apply(null, rooms.map(function (q) { return Math.hypot(q.x - r.x, q.z - r.z) + Math.abs(q.y - r.y) * 8; })) : -r.z; if (d > fd) { fd = d; far = i; } });
      rooms.push(left.splice(far, 1)[0]); }
    rooms.forEach(function (r, ri) {
      var lab = labelFor(r.name, r.x, r.z, r.y), ax = lab ? lab[0] : r.x, az = lab ? lab[1] : r.z, y = lab ? lab[2] : r.y, room = BC.roomAt ? BC.roomAt(ax, y, az) : null;
      for (var k = 0; k < 1 && n < 40; k++) {
        // among the desks, towards the back half of the room, facing the front
        var bx = r.x - r.inn[0] * 0.0 + r.inn[0] * (1.0 + k * 1.3) + r.side[0] * (k ? -1.6 : 1.2), bz = r.z + r.inn[1] * (1.0 + k * 1.3) + r.side[1] * (k ? -1.6 : 1.2);
        var p = spotNear(bx, bz, y, ax, az, room, 3.5, 0.32); if (!p) continue; take(p);
        var ry = Math.atan2(-r.inn[0], -r.inn[1]), look = pupilLook(n); if (!look) return;
        PUPILS.push({ id: 'pup' + n, qi: n * 7, kind: 'pupil', name: 'Pupil', named: false, role: 'Pupil', look: look, x: p[0], y: p[1], z: p[2], ry: ry, ry0: ry, seed: 40 + n * 1.3, room: room || r.name, lines: [PUPIL_LINES[n % PUPIL_LINES.length]] });
        n++;
      }
    });
    // (the common spaces and outside: a pupil or two at each, standing about)
    var COMMON = /^(Library|Learning Resource|Dining|Foyer|Concourse|Street|Atrium|Sixth|Common|Social|Chill|Main Hall|Multi-Purpose)/i;
    (W.labels || []).filter(function (l) { return COMMON.test(l[4] || '') && l[2] < 6; }).forEach(function (l, li) {
      if (PUPILS.some(function (q) { return Math.abs(q.y - l[2]) < 1 && Math.hypot(q.x - l[0], q.z - l[1]) < 6; })) return;
      for (var k = 0; k < 2 && n < MAX; k++) { var room = BC.roomAt ? BC.roomAt(l[0], l[2], l[1]) : null, p = spotNear(l[0] + (k ? 1.6 : -1.2), l[1] + (k ? -0.8 : 1.0), l[2], l[0], l[1], room, 3.5, 0.32); if (!p) continue; take(p);
        var ry = (li * 2.3 + k * 2.1) % 6.283, look = pupilLook(n); if (!look) return;
        PUPILS.push({ id: 'pup' + n, qi: n * 7, kind: 'pupil', name: 'Pupil', named: false, role: 'Pupil', look: look, x: p[0], y: p[1], z: p[2], ry: ry, ry0: ry, seed: 40 + n * 1.3, room: room || l[4], lines: [PUPIL_LINES[n % PUPIL_LINES.length]] }); n++; } });
    [[-11, -44], [-34, 4], [-12, 22], [52, -40], [-20, 35], [8, -20]].forEach(function (o, oi) { if (n >= MAX) return; var gy = W.groundAt(o[0], o[1]), p = spotNear(o[0], o[1], gy, o[0], o[1], null, 4, 0.32); if (!p) return; take(p);
      var ry = oi * 1.7, look = pupilLook(n); if (!look) return;
      PUPILS.push({ id: 'pup' + n, qi: n * 7, kind: 'pupil', name: 'Pupil', named: false, role: 'Pupil', look: look, x: p[0], y: p[1], z: p[2], ry: ry, ry0: ry, seed: 40 + n * 1.3, room: null, lines: [PUPIL_LINES[n % PUPIL_LINES.length]] }); n++; });
    PUPILS.forEach(function (p) { NPCS.push(p); });
    loadPupilNames(); loadSquads();
  }
  function properName(t) {   // "jake m" -> "Jake M"; "SARAH O'NEILL" -> "Sarah O'Neill"; "mcAllister" keeps its capital A
    return String(t).replace(/\s+/g, ' ').trim().split(' ').map(function (w) {
      var low = w === w.toLowerCase(), up = w === w.toUpperCase() && w.length > 2, base = (low || up) ? w.toLowerCase() : w;
      return base.replace(/(^|[-'’])([a-z\u00e0-\u00fe])/g, function (m, a, c) { return a + c.toUpperCase(); }).replace(/^(Mc|Mac)([a-z])(?=[a-z]{2})/, function (m, a, c) { return (low || up) && a === 'Mc' ? a + c.toUpperCase() : m; });
    }).join(' ');
  }
  BC.properName = properName;
  function applyNames(list) {
    var names = shuffle((list || []).map(function (x) { return properName(String(x).replace(/[<>&"]/g, '').trim().slice(0, 24)); }).filter(Boolean));
    PUPILS.forEach(function (p, i) { if (names[i]) { p.name = names[i]; p.named = true; var rl = BC.cadetRole ? BC.cadetRole(p.name) : null;   // (v272: the Cadet Squad - js/chronicle.js)
      if (rl) { p.role = 'Cadet Squad · ' + rl.r; p.cadet = rl; } if (p.look) { p.look.lanyard = true; p.look.lanyardCol = '#39ff9e'; p.look.badgeCol = '#0f3324'; } } });
    BC.CTF_SET = {}; names.forEach(function (nm) { BC.CTF_SET[nm] = 1; });
    BC.PUPIL_NAMES = names; BC.PUPIL_NAMED = PUPILS.length;   // (v240: the rest name the pupils about the school - js/interact.js)
  }
  // ---- the 1st XV and the Medallions, named from ERGS Live: the public scoreboard (live/state) keeps each match's team sheet; the
  //      latest sheet with a full side for each squad gives the names, first name and initial. Kept on the computer, refreshed every 6 h ----
  var SQUADS = { xv1: [], meds: [] }, SQUADS_KEY = 'bytecity-ergslive-squads-v1';
  function squadOf(t) { var x = String(t || '').toLowerCase().replace(/[’'.]/g, '').replace(/\s+/g, ' ').trim();
    if (/\b(girl|girls|women|ladies|sg|jg)\b/.test(x)) return ''; if (/\b(meds?|medallions?|u15|under ?15)\b/.test(x)) return 'meds';
    if (/\b(1st|first|1)\s*(xv|15s?)\b|\b1xv\b|\bseniors?\b/.test(x)) return 'xv1'; return ''; }
  function shortName(n) { var w = String(n || '').replace(/\([^)]*\)/g, '').replace(/[<>&"]/g, '').trim().split(/\s+/).filter(Boolean); if (!w.length || /^\d+$/.test(w[0])) return '';
    return properName(w.length > 1 ? w[0] + ' ' + w[w.length - 1].charAt(0) : w[0]); }
  function applySquads(st) {
    var ms = ((st && st.matches) || []).filter(function (m) { return m && Array.isArray(m.players) && m.players.length >= 10 && squadOf(m.team); });
    function when(m) { var t = Date.parse(m.ko || '') || m.ftAt || m.created || 0; return t; }
    ms.sort(function (a, b) { return when(b) - when(a); });
    ['xv1', 'meds'].forEach(function (k) { var m = ms.filter(function (q) { return squadOf(q.team) === k; })[0]; if (!m) return;
      var ps = m.players.slice().sort(function (a, b) { return (+a.n || 99) - (+b.n || 99); }), seen = {}, out = [];
      ps.forEach(function (p) { var nm = shortName(p && (p.name || ((p.f || '') + ' ' + (p.l || '')))); if (nm && !seen[nm]) { seen[nm] = 1; out.push(nm); } });
      if (out.length >= 8) SQUADS[k] = out.slice(0, 12); });
  }
  function loadSquads() {
    var c = null; try { c = JSON.parse(localStorage.getItem(SQUADS_KEY) || 'null'); } catch (e) { }
    if (c && c.s) { SQUADS.xv1 = c.s.xv1 || []; SQUADS.meds = c.s.meds || []; if (Date.now() - c.got < 6 * 3600000) return; }
    setTimeout(function () {
      fetch('https://firestore.googleapis.com/v1/projects/ergs-live/databases/(default)/documents/live/state?key=AIzaSyBvMYvV6mZral-L7i7jCQ0Sr-73YaGjXag', { cache: 'no-store', credentials: 'omit' })
        .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
          var js = j && j.fields && j.fields.json && j.fields.json.stringValue; if (!js) return; var st = null; try { st = JSON.parse(js); } catch (e) { return; }
          applySquads(st); try { localStorage.setItem(SQUADS_KEY, JSON.stringify({ got: Date.now(), s: SQUADS })); } catch (e) { }
        }).catch(function () { });
    }, 3500);
  }
  function loadPupilNames() {
    var cached = null; try { cached = JSON.parse(localStorage.getItem(NAMES_KEY) || 'null'); } catch (e) { }
    if (cached && cached.n && cached.n.length) applyNames(cached.n);
    if (cached && cached.n && cached.n.length && Date.now() - cached.got < 6 * 3600000) return;   // (fresh enough: refreshed at most every 6 hours)
    setTimeout(function () {
      var url = 'https://firestore.googleapis.com/v1/projects/ergs-ctf/databases/(default)/documents/public/citizens?key=AIzaSyBJsg2mmHPhc2-U8IPkxczOaTcgjRAHGOU';
      fetch(url, { cache: 'no-store', credentials: 'omit' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        var v = j && j.fields && j.fields.n && j.fields.n.arrayValue && j.fields.n.arrayValue.values; if (!v || !v.length) return;
        var n = v.map(function (x) { return x.stringValue; }).filter(Boolean);
        try { localStorage.setItem(NAMES_KEY, JSON.stringify({ got: Date.now(), n: n })); } catch (e) { }
        applyNames(n);
      }).catch(function () { });
    }, 2500);
  }
  var GLITCH_LOOKS = ['drone', 'bot', 'rover', 'cube'];
  // places no one can walk to yet: Level B1 (no stair from the floors above lands where the drawings put it - see the notes) and the
  //  ground-floor ICT Hub by the junction of the two wings, which has no floor drawn under it
  function offLimits(x, y, z) { return y < -2 || (Math.abs(y) < 1 && x > -35.3 && x < -32.3 && z > -94.9 && z < -91.6) || (y > 6 && x > -38 && x < 21 && z > -32.6 && z < -4); }   // (and Portora House's first floor: its stairs are still being checked)
  // ---------------- the ICT Hubs: not rooms you work in, just cupboards of server cabinets (one or two on each floor) ----------------
  var RACKS = [];
  function placeRacks() {
    var DL = (W.doors && W.doors.list) || [];
    function solidAt(x, z, y) { var Ls = RP.nearAll(x, z, 0.06); for (var i = 0; i < Ls.length; i++) { var c = Ls[i]; if ((c.kind !== 1 && c.kind !== 2) || c.y1 < y + 1 || c.y0 > y + 1) continue; var l = W.cols.local(c, x, z); if (Math.abs(l[0]) <= c.hw + 0.02 && Math.abs(l[1]) <= c.hd + 0.02) return true; } return false; }
    SR.filter(function (r) { return r[3] === 'ICT Hub' && !offLimits(r[0], r[2], r[1]); }).forEach(function (r) {
      var x = r[0], z = r[1], y = floorAt(x, z, r[2] + 0.3); if (Math.abs(y - r[2]) > 0.5) return;
      var door = null, dd = 1e9; DL.forEach(function (d) { if (Math.abs(d.y - y) > 1) return; var e = Math.hypot(d.x - x, d.z - z); if (e < dd) { dd = e; door = d; } });
      var best = null;
      // (square to the cupboard's own walls - the door's wall gives their line - and against the wall facing the door where it can)
      var A0 = door && dd < 4 ? door.a : 0, DIRS = [];
      for (var k = 0; k < 4; k++) DIRS.push(A0 + k * Math.PI / 2);
      if (!door || dd >= 4) for (k = 0; k < 24; k++) DIRS.push(k / 24 * 6.2832);
      for (k = 0; k < DIRS.length; k++) { var a = DIRS[k], dx = Math.sin(a), dz = Math.cos(a), hit = null;
        for (var t = 0.2; t < 2.4; t += 0.04) if (solidAt(x + dx * t, z + dz * t, y)) { hit = t; break; }
        if (hit == null || hit < 0.75) continue;
        var away = door && dd < 4 ? -((door.x - x) * dx + (door.z - z) * dz) / Math.max(0.2, dd) : 0, sc = away * 2 - Math.abs(hit - 1.0);
        if (!best || sc > best.s) best = { s: sc, a: a, t: hit, dx: dx, dz: dz }; }
      if (!best) return;
      var D = 0.62, Wd = 0.8, cx = x + best.dx * (best.t - D / 2 - 0.04), cz = z + best.dz * (best.t - D / 2 - 0.04), ry = best.a + Math.PI;   // (its front faces into the cupboard)
      W.cols.add(cx, cz, Wd / 2, D / 2, ry, y, y + 2.0, 7);
      // (a second rack beside it where the cupboard is wide enough)
      var sx2 = cx - Math.cos(ry) * (Wd + 0.02), sz2 = cz + Math.sin(ry) * (Wd + 0.02), pair = !solidAt(sx2 - Math.cos(ry) * 0.45, sz2 + Math.sin(ry) * 0.45, y) && !solidAt(sx2, sz2, y);
      if (pair) W.cols.add(sx2, sz2, Wd / 2, D / 2, ry, y, y + 2.0, 7);
      RACKS.push({ x: cx, y: y, z: cz, ry: ry, w: Wd, d: D, pair: pair, seed: RACKS.length * 3.7, front: [cx + Math.sin(ry) * (D / 2 + 0.75), y, cz + Math.cos(ry) * (D / 2 + 0.75)] });
    });
  }
  function drawRacks(R, e) {
    var mc = R.meshCache; if (!mc.box) return;
    RACKS.forEach(function (k) { if (Math.hypot(k.x - e[0], k.z - e[2]) > 14 || Math.abs(k.y - e[1]) > 4 || !R.inView(k.x, k.y + 1, k.z, 1.4)) return;
      var w = M4.trs(k.x, k.y, k.z, k.ry);
      function bx(x, y, z, sx, sy, sz, col, em) { R.draw(mc.box, M4.mul(w, M4.trs(x, y, z, 0, sx, sy, sz)), col, em || 0); }
      // a 42U rack: black frame and side panels, a glass front door with its handle, and the kit behind it - patch panels with
      //  their rainbow of patch leads, switches with rows of port lights, 1U and 2U servers with drive bays and status lights, a
      //  UPS at the foot with its display, the cable management and a ladder tray up to the ceiling; a second rack beside it
      [0, 1].forEach(function (j) { var ox = (j ? -1 : 1) * (k.w / 2 + 0.01) * 0 + (j ? -(k.w + 0.02) : 0); if (j && !k.pair) return;
        bx(ox, 1.0, 0, k.w, 2.0, k.d, [0.05, 0.055, 0.065]);
        [-1, 1].forEach(function (e) { bx(ox + e * (k.w / 2 - 0.03), 1.0, k.d / 2 + 0.01, 0.05, 1.98, 0.02, [0.11, 0.12, 0.14]); });   // the rails
        var Y = 0.12, rowsU = [['ups', 0.26], ['srv2', 0.18], ['srv2', 0.18], ['srv1', 0.09], ['srv1', 0.09], ['gap', 0.05], ['sw', 0.09], ['patch', 0.09], ['cm', 0.06], ['sw', 0.09], ['patch', 0.09], ['cm', 0.06], ['sw', 0.09], ['patch', 0.09], ['srv1', 0.09], ['srv1', 0.09]];
        rowsU.forEach(function (q, u) { var hgt = q[1], yy = Y + hgt / 2, f = k.d / 2 + 0.012, W2 = k.w - 0.12; Y += hgt + 0.004; if (Y > 1.95) return;
          if (q[0] === 'gap') return;
          if (q[0] === 'ups') { bx(ox, yy, f, W2, hgt, 0.01, [0.1, 0.1, 0.11]); bx(ox - 0.15, yy + 0.03, f + 0.004, 0.12, 0.06, 0.004, [0.2, 0.6, 1], 0.9); bx(ox + 0.18, yy, f + 0.004, 0.02, 0.02, 0.004, [0.2, 1, 0.3], 1.2); return; }
          if (q[0] === 'cm') { bx(ox, yy, f, W2, hgt, 0.02, [0.03, 0.03, 0.035]); for (var c = 0; c < 6; c++) bx(ox - W2 / 2 + 0.05 + c * (W2 - 0.1) / 5, yy, f + 0.012, 0.012, hgt * 0.8, 0.02, [0.08, 0.08, 0.09]); return; }
          if (q[0] === 'patch') { bx(ox, yy, f, W2, hgt, 0.01, [0.12, 0.12, 0.13]); var PC = [[0.2, 0.45, 1], [1, 0.85, 0.1], [0.95, 0.2, 0.25], [0.2, 0.85, 0.35], [1, 0.5, 0.1], [0.75, 0.75, 0.8]];
            for (var pp = 0; pp < 12; pp++) { bx(ox - W2 / 2 + 0.04 + pp * (W2 - 0.08) / 11, yy, f + 0.006, 0.02, 0.02, 0.006, [0.02, 0.02, 0.02]); if (pp % 2 === 0 || pp % 5 === 0) bx(ox - W2 / 2 + 0.04 + pp * (W2 - 0.08) / 11, yy - 0.05, f + 0.03, 0.008, 0.11, 0.008, PC[(pp + u) % PC.length], 0.15); } return; }
          if (q[0] === 'sw') { bx(ox, yy, f, W2, hgt, 0.01, [0.16, 0.17, 0.19]); for (var sp = 0; sp < 24; sp++) { var col = sp % 12, rw = sp < 12 ? 0.018 : -0.018, on = Math.sin(T * (5 + (sp * 13) % 11) + k.seed * 3 + sp + u) > -0.2;
              bx(ox - W2 / 2 + 0.06 + col * (W2 - 0.14) / 11, yy + rw, f + 0.006, 0.014, 0.012, 0.004, [0.05, 0.05, 0.05]); bx(ox - W2 / 2 + 0.06 + col * (W2 - 0.14) / 11 + 0.008, yy + rw + 0.008, f + 0.008, 0.004, 0.004, 0.003, sp % 7 === 3 ? [1, 0.6, 0.1] : [0.2, 1, 0.35], on ? 1.6 : 0.05); } return; }
          // servers: a bezel, a row of drive bays with their activity lights, the power and health lights at one end
          bx(ox, yy, f, W2, hgt - 0.008, 0.012, [0.19, 0.2, 0.23]); var nb = q[0] === 'srv2' ? 12 : 8;
          for (var db = 0; db < nb; db++) { var dx2 = ox - W2 / 2 + 0.08 + db * (W2 - 0.2) / (nb - 1); bx(dx2, yy, f + 0.007, (W2 - 0.2) / nb * 0.85, hgt * 0.6, 0.004, [0.28, 0.3, 0.34]);
            var act = Math.sin(T * (7 + (db * 5 + u * 3) % 13) + k.seed + db * 2.1) > 0.3; bx(dx2 + 0.012, yy + hgt * 0.22, f + 0.01, 0.006, 0.006, 0.003, [0.3, 0.7, 1], act ? 1.6 : 0.05); }
          bx(ox + W2 / 2 - 0.03, yy, f + 0.008, 0.01, 0.01, 0.004, [0.2, 1, 0.3], 1.3); bx(ox + W2 / 2 - 0.05, yy, f + 0.008, 0.01, 0.01, 0.004, (Math.sin(T * 0.7 + k.seed + u) > 0.92) ? [1, 0.6, 0.1] : [0.15, 0.4, 1], 1.0);
        });
        bx(ox, 1.0, k.d / 2 + 0.05, k.w - 0.04, 1.96, 0.01, [0.4, 0.55, 0.65], 0.0);   // the glass door (its frame below, its handle)
        bx(ox + k.w / 2 - 0.06, 1.05, k.d / 2 + 0.07, 0.025, 0.3, 0.025, [0.6, 0.62, 0.66]);
        bx(ox, 2.08, 0, 0.3, 0.12, k.d * 0.8, [0.1, 0.1, 0.12]);   // the cable entry on top
      });
      bx(-k.w / 2, 2.4, 0, k.w * 2.4, 0.04, 0.3, [0.55, 0.57, 0.6]); [-1, 1].forEach(function (e) { bx(-k.w / 2, 2.4, e * 0.14, k.w * 2.4, 0.06, 0.02, [0.55, 0.57, 0.6]); });   // ladder tray
      for (var cb = 0; cb < 5; cb++) bx(-k.w / 2 - k.w + 0.1 + cb * k.w * 0.45, 2.43, 0, 0.05, 0.04, 0.26, [[0.2, 0.45, 1], [1, 0.85, 0.1], [0.2, 0.85, 0.35], [0.9, 0.2, 0.25], [0.2, 0.45, 1]][cb], 0.1);   // the bundles on it
    });
  }
  // (every glitch bot has a name - what THE GLITCH has made of it)
  var GLITCH_NAMES = ['Jitter', 'Static', 'Lag', 'Buffer', 'Popup', 'Crash', 'Freeze', 'Flicker', 'Stutter', 'Timeout', 'Overflow', 'Scramble', 'Null', 'Spam', 'Typo', 'Ping'];
  function placeBots() {
    var homes = [];
    // (in the big rooms - the halls, the dining room, the foyer, the hub and the library - not lost in the corridors)
    W.labels.forEach(function (l) { if (/Dining Room|Multi Purpose Hall|Foyer|Sports Hall|Stage|Library/.test(l[4] || '') && !offLimits(l[0], l[2], l[1])) homes.push([l[0], l[2] + (l[4] === 'Stage' ? 0.8 : 0), l[1], BC.roomAt ? BC.roomAt(l[0], l[2], l[1]) : null]); });   // (v267: the stage's deck is 0.8 m up)
    [[-36, 2.0, -3], [122, null, 72], [-100, null, -470], [-80, null, -540], [-36, null, 205], [4, null, -585], [-120, null, -430], [60, null, -250]].forEach(function (h) { homes.push([h[0], h[1] == null ? W.groundAt(h[0], h[2]) : h[1], h[2], null]); });
    homes.forEach(function (h, i) {
      var p = h[3] ? (spotNear(h[0], h[2], h[1], h[0], h[2], h[3], 6, 0.6) || [h[0], floorAt(h[0], h[2], h[1] + 0.3), h[2]]) : [h[0], floorAt(h[0], h[2], h[1]), h[2]]; take(p);
      BOTS.push({ i: i, name: GLITCH_NAMES[i % GLITCH_NAMES.length], hx: p[0], hz: p[2], hy: p[1], x: p[0], y: p[1], z: p[2], ry: 0, tx: p[0], tz: p[2], seed: i * 1.7, hp: 3, dead: 0, room: h[3],
        look: { body: GLITCH_LOOKS[i % 4], eyes: 'visor', hat: i % 3 ? 'antenna' : 'none', back: 'none', pattern: 'belly', c1: '#2b0f1e', c2: '#ff3b5c', c3: '#ff9f1a', iris: '#ff3b5c', scale: 0.85 } });
    });
  }
  function placeShards() {
    var pts = [];
    [[-14, null, 6], [-22, null, -2], [-29, null, -8], [-8, null, 18]].forEach(function (p) { pts.push([p[0], W.groundAt(p[0], p[2]) + 0.3, p[2]]); });   // (three or four on the way in from the front, for the prologue)
    (W.rooms || []).forEach(function (r, i) { if (/class|ict|art|office|other/.test(r.cls) && !offLimits(r.x, r.y, r.z) && !/Store|Darkroom/.test(r.name || '')) pts.push([r.x, r.y, r.z]); });   // (a data packet in every fitted room)
    W.labels.forEach(function (l) { if (/Dining Room|Sports Hall|Stage|Fitness|Library|Staff Room|Foyer/.test(l[4] || '') && !offLimits(l[0], l[2], l[1])) pts.push([l[0], l[2] + (l[4] === 'Stage' ? 0.8 : 0), l[1]]); });
    var S = BC.ESTATE_SITES || {};
    [[-34, null, -1], [-20, null, 30], [133.2, null, 47.62], [128.75, null, 77.61], [-24.24, null, 194.57], [-45.21, null, -628.21], [-97.57, null, -541.83], [-100.75, null, -461.73], [-56.09, null, -478.07], [26.73, null, -615.14], [60, null, -240], [-10, null, 80]].forEach(function (p) { pts.push([p[0], W.groundAt(p[0], p[2]), p[2]]); });
    pts.forEach(function (p, i) { var y = floorAt(p[0], p[2], p[1]); SHARDS.push({ i: i, x: p[0], y: y + 1.1, z: p[2], t: 0 }); });
  }
  // ---- what the glitch bots are doing: each has a job from THE GLITCH - jamming a data relay out in the grounds (no fast travel to
  //      it) or corrupting an ICT station's cabinet (it will not start) - and stays by it until it is debugged; back after a while ----
  var AIMED = null;
  function botTarget(b) { return b.tgt && b.tgt.o; }
  function aimBots() {
    if (!G || AIMED === G.level || !BOTS.length) return; AIMED = G.level;
    RELAYS.concat(STATIONS).forEach(function (o) { o.corrupt = null; });
    var relays = RELAYS.filter(function (r) { return r.id !== 'castle'; }), stns = openStations(), used = [];
    BOTS.forEach(function (b, i) {
      var want = b.room ? stns : relays, pool = want.filter(function (o) { return used.indexOf(o) < 0; });
      if (!pool.length) pool = relays.concat(stns).filter(function (o) { return used.indexOf(o) < 0; }); if (!pool.length) return;
      // (each station a different floor or wing from the last, so they spread through the school)
      var o = pool.slice().sort(function (p, q) { return Math.hypot(p.x - b.hx, p.z - b.hz) + Math.abs(p.y - b.hy) * 20 - Math.hypot(q.x - b.hx, q.z - b.hz) - Math.abs(q.y - b.hy) * 20; })[b.room ? (i * 3) % Math.min(pool.length, 7) : 0];
      used.push(o); var isRelay = RELAYS.indexOf(o) >= 0, room = !isRelay && BC.roomAt ? BC.roomAt(o.x, o.y, o.z) : null;
      var p = isRelay ? [o.x + 2.6, floorAt(o.x + 2.6, o.z - 1.2, o.y + 1), o.z - 1.2] : (spotNear(o.x + Math.sin(o.ry) * 1.6, o.z + Math.cos(o.ry) * 1.6, o.y, o.x, o.z, room, 3, 0.45) || [o.x + Math.sin(o.ry) * 1.6, o.y, o.z + Math.cos(o.ry) * 1.6]);
      b.tgt = { kind: isRelay ? 'relay' : 'station', o: o }; b.hx = b.x = b.tx = p[0]; b.hy = b.y = p[1]; b.hz = b.z = b.tz = p[2]; b.room = room; b.r0 = isRelay ? 3.5 : 1.8;
      if (!b.dead) o.corrupt = b;
    });
  }
  function jobOf(b) { var o = botTarget(b); return !o ? 'Corrupted by THE GLITCH' : b.tgt.kind === 'relay' ? 'jamming the ' + o.name + ' data relay' : 'corrupting the ' + o.name + ' cabinet'; }
  function placeRelays() {   // data relays: once found, fast travel between them from the journal
    [['court', 'Visitor entrance', -33.5, -1.5], ['boat', 'Boat Club', 141.15, 51.74], ['gates', 'Main Gates', -33.15, 187.43], ['field', 'Main sports field', 66, -205], ['rugby', 'Rugby clubhouse', -55.39, -484.22], ['castle', 'Portora Castle', 0, 0]].forEach(function (r) {
      var x = r[2], z = r[3]; if (r[0] === 'castle') { var S = BC.ESTATE_SITES && BC.ESTATE_SITES.castle; if (!S) return; x = S.x - 4; z = S.z + 17; }
      RELAYS.push({ id: r[0], name: r[1], x: x, z: z, y: floorAt(x, z, W.groundAt(x, z) + 2) });
    });
    // (the ICT Hubs are the school network's nodes: find one - its glazed door, the racks lit up behind it - and it is a fast-travel point)
    RACKS.forEach(function (k, i) { RELAYS.push({ id: 'hub' + i, name: 'ICT Hub · ' + storey(k.y) + (RACKS.filter(function (q) { return Math.abs(q.y - k.y) < 1; }).length > 1 ? ' (' + String.fromCharCode(65 + RACKS.filter(function (q, j) { return j < i && Math.abs(q.y - k.y) < 1; }).length) + ')' : ''),
      x: k.front[0], z: k.front[2], y: k.y, hub: true }); });
  }
  function travel(id) {
    var r = RELAYS.filter(function (x) { return x.id === id; })[0]; if (!r) return;
    if (r.corrupt && !r.corrupt.dead) { toast('📡 The <b>' + esc(r.name) + '</b> relay is jammed by <b>' + esc(r.corrupt.name) + '</b>, a glitch bot. Walk there and debug it to fast travel again.', 5200); return; }
    me.x = r.x + 1.6; me.z = r.z + 1.6; me.y = r.y + 0.05; me.vy = 0; me.yaw = Math.atan2(1.6, 1.6); save(); toast('⚡ Fast travel · <b>' + esc(r.name) + '</b>');
  }
  // ---------------- every collectable checked where it ended up (v171): a data packet is never inside a desk or a bench, in a
  //  doorway, in a store or a cupboard; a station never inside a wall or a pane; nothing below the ground or under the water ----------------
  var STOREISH = /\b(stores?|storage|st\.?|clnr|cleaners?'?|equip\.?|cupboard|cpd|riser|plant|switch room|boiler|tank room|comms|server room|data|elec|meter|bin store|duct|void|darkroom|kiln)\b/i;
  function blockedAt(x, z, y, r, kinds) { var Ls = RP.nearAll(x, z, r + 0.2);
    for (var i = 0; i < Ls.length; i++) { var c = Ls[i]; if (c.off || c.kind === 3 || c.kind === 4 || c.game || c.y1 <= y + 0.1 || c.y0 >= y + 1.8) continue; if (kinds && kinds.indexOf(c.kind) < 0) continue;
      var l = W.cols.local(c, x, z); if (Math.abs(l[0]) <= c.hw + r && Math.abs(l[1]) <= c.hd + r) return true; }
    return false; }
  function inDoorway(x, z, y) { var DL = (W.doors && W.doors.list) || []; for (var q = 0; q < DL.length; q++) { var d = DL[q]; if (Math.abs(d.y - y) > 1) continue; var dx = x - d.x, dz = z - d.z, ca = Math.cos(d.a), sa = Math.sin(d.a);
    if (Math.abs(dx * ca - dz * sa) < d.len / 2 + 0.3 && Math.abs(dx * sa + dz * ca) < 1.2) return true; } return false; }
  function settle() {
    var moved = 0, dropped = 0;
    var keepS = SHARDS.filter(function (s) { var fy = s.y - 1.1, room = BC.roomAt ? BC.roomAt(s.x, fy + 0.3, s.z) : null;
      if (room && STOREISH.test(room)) { dropped++; return false; }
      var g = floorAt(s.x, s.z, fy + 0.3), wet = W.lough !== undefined && g < W.lough - 0.05 && W.groundAt(s.x, s.z) < W.lough;
      if (!wet && Math.abs(g - fy) < 0.3 && !blockedAt(s.x, s.z, fy, 0.3) && !inDoorway(s.x, s.z, fy)) return true;
      var y0 = wet ? W.lough + 0.2 : fy, p = spotNear(s.x, s.z, y0, s.x, s.z, room, 6, 0.3);
      if (!p) { dropped++; return false; }
      s.x = p[0]; s.y = p[1] + 1.1; s.z = p[2]; moved++; return true; });
    // (v384) none in a staff-only room - offices, prep and resource rooms, the staff room, Portora House's offices - and none bunched:
    //  each at least 7.5 m from the last one kept on its floor (rooms listed twice, a label and its room, small rooms side by side)
    var STAFFP = /office\b|resource room|prep room|interview|staff|technician|principal|secretar|bursar|meeting|medical|sick|bedroom|vice principal/i, PHL = BC.PH_LABELS || [];
    function phAt(x, z, y) { var b = null, bd = 5; PHL.forEach(function (r) { if (Math.abs(r[2] - y) > 1.5) return; var d = Math.hypot(r[0] - x, r[1] - z); if (d < bd) { bd = d; b = r; } }); return b ? b[4] : ''; }
    var kept = []; keepS = keepS.filter(function (s) { var fy = s.y - 1.1, room = (BC.roomAt ? BC.roomAt(s.x, fy + 0.3, s.z) : '') || '';
      if (STAFFP.test(room) || STAFFP.test(phAt(s.x, s.z, fy))) { dropped++; return false; }
      if (kept.some(function (o) { return Math.hypot(o.x - s.x, o.z - s.z) < 7.5 && Math.abs(o.y - s.y) < 2.5; })) { dropped++; return false; }
      kept.push(s); return true; });
    SHARDS.length = 0; keepS.forEach(function (s) { SHARDS.push(s); });   // (the same array: the HUD and the save hold it)
    STATIONS.forEach(function (st) { if (!blockedAt(st.x, st.z, st.y, 0.2, [1, 2])) return; var p = spotNear(st.x, st.z, st.y, st.x, st.z, null, 3, 0.35); if (p) { st.x = p[0]; st.y = p[1]; st.z = p[2]; moved++; } });
    EGGS.forEach(function (e) { var gr = W.groundAt(e.x, e.z); if (e.y > gr - 0.5 && !(W.lough !== undefined && e.y < W.lough - 0.05)) return;
      var p = spotNear(e.x, e.z, Math.max(gr, W.lough || gr) + 0.05, e.x, e.z, null, 12, 0.4); if (p) { e.x = p[0]; e.y = p[1]; e.z = p[2]; moved++; } });
    if (window.console) console.log('game: settled', moved, 'moved,', dropped, 'dropped');
  }
  // (v484) no quest right beside another. Every teacher and story character, threat file, Easter egg, ICT station, scaffold climb, data
  //  relay and teacher's job at least QGAP apart on its floor: a teacher who stood at the front beside a colleague, or right over a
  //  threat file on their own computer, moves to the clearest spot in the same room (the files, eggs, stations and jobs belong to their
  //  furniture and walls, so they stay put); and no data packet within PGAP of any of them, nor of anyone else
  var QGAP = 5, PGAP = 3.5, QPTS = [], WALLSPOT = null;
  // (how far a point is from the nearest quest placed so far - for the threat files and Easter eggs as they are placed)
  function qGapNow(x, y, z) { var m = 1e9; function t(px, py, pz) { if (Math.abs(py - y) < 2.5) { var d = Math.hypot(px - x, pz - z); if (d < m) m = d; } }
    STATIONS.forEach(function (o) { t(o.x, o.y, o.z); }); EGGS.forEach(function (o) { t(o.x, o.y, o.z); }); THREATS.forEach(function (o) { t(o.x, o.y, o.z); });
    if (JB) JB.list().forEach(function (J) { if (J.spot) t(J.spot[0], J.spot[2], J.spot[1]); });
    NPCS.forEach(function (n) { if (n.x != null && n.kind !== 'robot' && n.kind !== 'boss' && n.kind !== 'pupil' && !/^pup\d/.test(n.id)) t(n.x, n.y, n.z); }); return m; }
  // (a teacher's job on its wall, slid along the same wall - never past its end, nor over a doorway - until it is clear of the others)
  function slideJob(J, L) { var s = J.spot, nx = s[3], nz = s[4], ux = nz, uz = -nx, w = (J.size && J.size[0]) || 1.2, y = s[2], DL = (W.doors && W.doors.list) || [];
    function wallAt(x, z) { var bx = x - nx * 0.06, bz = z - nz * 0.06; return RP.nearAll(bx, bz, 0.3).some(function (c) { if (c.kind !== 1 || c.y0 > y + 1.0 || c.y1 < y + 2.2) return false; var l = W.cols.local(c, bx, bz); return Math.abs(l[0]) <= c.hw + 0.02 && Math.abs(l[1]) <= c.hd + 0.02; }); }
    function ok(x, z) { for (var e = -w / 2; e <= w / 2 + 1e-6; e += w / 4) if (!wallAt(x + ux * e, z + uz * e)) return false;
      for (var q = 0; q < DL.length; q++) { var d = DL[q]; if (Math.abs(d.y - y) < 1 && Math.hypot(d.x - x, d.z - z) < d.len / 2 + w / 2 + 0.3) return false; } return true; }
    if (!wallAt(s[0], s[1])) return false;   // (a spot not on a solid wall of ours - a freestanding or floor piece - stays where it is)
    var best = null, bg = -1;
    for (var k = 1; k <= 20; k++) for (var sg = -1; sg <= 1; sg += 2) { var o = sg * k * 0.25, x = s[0] + ux * o, z = s[1] + uz * o; if (!ok(x, z)) continue;
      var g = 1e9; L.forEach(function (q) { if (q.id === J.id && q.k === 'job') return; if (Math.abs(q.y - y) < 2.5) g = Math.min(g, Math.hypot(q.x - x, q.z - z)); });
      if (g >= QGAP) { best = [x, z]; bg = g; k = 99; break; } if (g > bg) { bg = g; best = [x, z]; } }
    if (!best) return false; J.spot = [best[0], best[1], s[2], s[3], s[4]]; J.mesh = null; return true; }
  function spreadQuests() {
    var fixed = [], movers = [], mv = 0, mp = 0;
    function add(x, y, z, k, id, o) { var q = { x: x, y: y, z: z, k: k, id: id, o: o || null }; fixed.push(q); return q; }
    THREATS.forEach(function (o) { add(o.x, o.y, o.z, 'clue', o.id); }); EGGS.forEach(function (o) { add(o.x, o.y, o.z, 'egg', o.id); });
    STATIONS.forEach(function (o) { add(o.x, o.y, o.z, 'station', o.id); }); SCAFS.forEach(function (o) { add(o.x, o.gy, o.z, 'scaf', o.id); });
    RELAYS.forEach(function (o) { add(o.x, o.y, o.z, 'relay', o.id); }); if (JB) JB.list().forEach(function (J) { if (J.spot) add(J.spot[0], J.spot[2], J.spot[1], 'job', J.id); });
    NPCS.forEach(function (n) { if (n.x == null || n.kind === 'robot' || n.kind === 'boss' || n.kind === 'pupil' || n.object || /^pup\d/.test(n.id)) return;
      if (!n.sit && n.id !== 'mrb' && n.id !== 'glitch') movers.push(n); else add(n.x, n.y, n.z, 'npc', n.id, n); });
    function gap(x, y, z, L, skip) { var m = 1e9; for (var i = 0; i < L.length; i++) { var o = L[i]; if (o === skip || Math.abs(o.y - y) > 2.5) continue; var d = Math.hypot(o.x - x, o.z - z); if (d < m) m = d; } return m; }
    function clearest(x0, y0, z0, room, L, need, maxR, r, skip) { var best = null, bg = gap(x0, y0, z0, L, skip);
      for (var d = 0.8; d <= maxR; d += 0.4) { var n = Math.max(8, Math.round(d * 6.283 / 0.5));
        for (var k = 0; k < n; k++) { var a = k / n * 6.283 + d * 0.7, px = x0 + Math.sin(a) * d, pz = z0 + Math.cos(a) * d;
          if (!standOK(px, pz, y0, room, r) || wallBetween(px, pz, x0, z0, y0 + 1.2)) continue; var py = floorAt(px, pz, y0 + 0.3), g = gap(px, py, pz, L, skip);
          if (g >= need) return [px, py, pz]; if (g > bg + 0.6) { bg = g; best = [px, py, pz]; } } }
      return best; }
    // the teachers' jobs: one too near another quest slides along its own wall (the threat files, eggs and stations stay on their furniture)
    var js = 0; fixed.forEach(function (q) { if (q.k !== 'job' || !JB) return; var g = 1e9; fixed.forEach(function (o) { if (o !== q && Math.abs(o.y - q.y) < 2.5) g = Math.min(g, Math.hypot(o.x - q.x, o.z - q.z)); });
      if (g >= QGAP) return; var J = JB.get(q.id); if (J && J.spot && slideJob(J, fixed)) { q.x = J.spot[0]; q.z = J.spot[1]; js++; } });
    // the Easter eggs that stand on their own against a wall (not a room's own PC, copier or desk): to another stretch of the same room's wall
    var me2 = 0; fixed.forEach(function (q) { if (q.k !== 'egg') return; var e = EGGS.filter(function (o) { return o.id === q.id; })[0]; if (!e || e.mon || e.copier || e.top || !e.inside) return;
      var g0 = gap(q.x, q.y, q.z, fixed, q); if (g0 >= QGAP) return; var room = BC.roomAt ? BC.roomAt(e.x, e.y + 0.3, e.z) : null, best = null, bg = g0, tall = /^(tv|board|wap)$/.test(e.kind);
      for (var k = 0; k < 16; k++) { var a = k * 0.785, r0 = 3 + (k >> 3) * 3, ws = WALLSPOT ? WALLSPOT(e.x + Math.sin(a) * r0, e.z + Math.cos(a) * r0, e.y, room, 8, tall, null) : null; if (!ws) continue;
        var g = gap(ws.p[0], ws.p[1], ws.p[2], fixed, q); if (g > bg + 0.5) { bg = g; best = ws; } if (g >= QGAP) break; }
      if (best) { if (e.col) e.col.off = true; e.x = best.p[0]; e.y = best.p[1]; e.z = best.p[2]; e.ry = best.ry || 0; q.x = e.x; q.y = e.y; q.z = e.z; take(best.p); me2++;
        var d = { pc: [0.5, 0.3, -0.03, 0.78], printer: [0.31, 0.29, -0.02, 1.03], lost: [0.31, 0.21, -0.08, 0.4], plaque: [0.3, 0.2, 0, 0.9] }[e.kind]; if (d && W.cols) { e.col = W.cols.add(e.x + Math.sin(e.ry) * d[2], e.z + Math.cos(e.ry) * d[2], d[0], d[1], e.ry, e.y, e.y + d[3], 7); e.col.game = true; } } });
    // the people: each in turn kept clear of everything already settled (the fixed things first), in its own room
    movers.forEach(function (n) { var q = { x: n.x, y: n.y, z: n.z, k: 'npc', id: n.id, o: n };
      if (gap(n.x, n.y, n.z, fixed) < QGAP) { var room = BC.roomAt ? BC.roomAt(n.x, n.y + 0.3, n.z) : null, p = clearest(n.x, n.y, n.z, room, fixed, QGAP, room ? 11 : 14, 0.4);
        if (p) { var cx = n.x, cz = n.z; n.x = p[0]; n.y = p[1]; n.z = p[2]; take(p); q.x = p[0]; q.y = p[1]; q.z = p[2]; mv++;
          var fy = Math.atan2(cx - p[0], cz - p[2]); if (isFinite(fy)) { n.ry = n.ry0 = fy; } } }   // (turned to face the way they came - into the room)
      fixed.push(q); });
    // the data packets: out from beside anyone or anything - the pupils too - and kept apart from each other
    var all = fixed.slice(); NPCS.forEach(function (n) { if (n.x != null && (n.kind === 'pupil' || /^pup\d/.test(n.id))) all.push({ x: n.x, y: n.y, z: n.z, k: 'pupil' }); });
    var pk = SHARDS.map(function (o) { return { x: o.x, y: o.y - 1.1, z: o.z, k: 'packet', o: o }; });
    pk.forEach(function (q) { var o = q.o, L = all.concat(pk.filter(function (w) { return w !== q; }));
      if (gap(q.x, q.y, q.z, all) >= PGAP) return; var room = BC.roomAt ? BC.roomAt(q.x, q.y + 0.3, q.z) : null, p = clearest(q.x, q.y, q.z, room, all, PGAP, 10, 0.3);
      if (p && gap(p[0], p[1], p[2], pk, q) > 3) { o.x = p[0]; o.y = p[1] + 1.1; o.z = p[2]; q.x = p[0]; q.y = p[1]; q.z = p[2]; mp++; } });
    // (one that still has nowhere clear to go is not put out at all - like those settle() drops from staff rooms)
    var keep = pk.filter(function (q) { return gap(q.x, q.y, q.z, all) >= PGAP - 0.3; }), dropped = pk.length - keep.length; pk = keep;
    SHARDS.length = 0; keep.forEach(function (q) { SHARDS.push(q.o); });
    QPTS = fixed.concat(pk.map(function (q) { return { x: q.x, y: q.y, z: q.z, k: 'packet' }; }));
    BC.__spread = { people: mv, jobs: js, packets: mp, eggs: me2, dropped: dropped }; if (window.console) console.log('game: spread', mv, 'people,', js, 'jobs,', mp, 'packets,', me2, 'eggs');
  }
  function placeTrials() {
    TRIALS.push(
      { id: 'boat', name: 'The Boat Club', x: 136.06, z: 57.68, hint: 'Go down to the Enniskillen Royal Boat Club on the river bank below the school.' },
      { id: 'gates', name: 'The Main Gates', x: -28.75, z: 194.51, hint: 'Walk down the drive to the main gates.' },
      { id: 'rugby', name: 'The Rugby Clubhouse', x: -52.09, z: -491.55, hint: 'Head up Castle Lane to the rugby clubhouse by the pitches.' }
    );
    TRIALS.forEach(function (t) { t.y = W.groundAt(t.x, t.z); });
  }

  // ---------------- scaffold climbs round the grounds (game only): a tower of boards to jump up, a data cache on its top deck ----------------
  //  (one in each part of the grounds where malware roams, on open, level grass - clear of the roads, paths, trees and buildings)
  var SCAF2 = null, SCAFS = [];
  // (v228: no scaffold poles, tubes or boards any more - every climb is hard-light tech: hovering graphite pads with glowing edges and a
  //  lit hover plate under each, light-bar rails, holo banners. Cyan: a pad that stays put; amber: one that moves; red: THE GLITCH's arena)
  var TECH = null;
  function techCols() { if (TECH) return TECH; var hex = BC.hex;
    TECH = { slab: hex('#1b2230'), top: hex('#29354a'), seam: hex('#3c4d66'), cyan: hex('#3ee6ff', 1), cyanS: hex('#3ee6ff', 0.7), line: hex('#c4f8ff', 0.9),
      red: hex('#ff2d55', 1), redS: hex('#ff2d55', 0.65), gold: hex('#ffd23f', 1), navy: hex('#13294b') }; return TECH; }
  // a hovering pad, its top at y (world), w by d, its glow in edge/under
  function techPad(B, x, y, z, w, d, edge, under, ry) { var BOX = BC.P.box(), MT = BC.MAT, T = techCols(), a = ry || 0, ca = Math.cos(a), sa = Math.sin(a);
    function at(u, v) { return [x + u * ca + v * sa, z - u * sa + v * ca]; }
    function bx(u, yy, v, ww, hh, dd, col, mt) { var q = at(u, v); B.add(BOX, M4.trs(q[0], yy, q[1], a, ww, hh, dd), col, mt); }
    bx(0, y - 0.085, 0, w, 0.15, d, T.slab, MT.metal);                                   // the slab
    bx(0, y - 0.006, 0, w - 0.24, 0.012, d - 0.24, T.top, MT.gloss);                      // its deck plate, inset
    bx(0, y - 0.004, 0, w - 0.24, 0.014, 0.025, T.seam, MT.metal); bx(0, y - 0.004, 0, 0.025, 0.014, d - 0.24, T.seam, MT.metal);   // (panel seams)
    // the glowing rim - (v235) 3 mm proud of the slab's edges: in their plane the glow and the dark metal flickered through each other
    bx(0, y - 0.025, -d / 2 + 0.032, w + 0.006, 0.05, 0.07, edge, MT.paint); bx(0, y - 0.025, d / 2 - 0.032, w + 0.006, 0.05, 0.07, edge, MT.paint);
    bx(-w / 2 + 0.032, y - 0.025, 0, 0.07, 0.05, d - 0.14, edge, MT.paint); bx(w / 2 - 0.032, y - 0.025, 0, 0.07, 0.05, d - 0.14, edge, MT.paint);
    bx(0, y - 0.17, 0, w * 0.6, 0.02, d * 0.6, under, MT.paint);                          // the hover plate underneath
    bx(0, y - 0.165, 0, w - 0.1, 0.012, d - 0.1, T.slab, MT.metal); }
  // a light-bar rail (hard light: no posts), from (x0,z0) to (x1,z1) at height y over the deck
  function techRail(B, x0, z0, x1, z1, y, col) { var BOX = BC.P.box(), MT = BC.MAT, L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0);
    B.add(BOX, M4.trs((x0 + x1) / 2, y + 1.05, (z0 + z1) / 2, a, L, 0.05, 0.05), col, MT.paint); B.add(BOX, M4.trs((x0 + x1) / 2, y + 0.55, (z0 + z1) / 2, a, L, 0.035, 0.035), col, MT.paint); }
  function buildScaffolds() {
    var B = new BC.Builder(), hex = BC.hex, MT = BC.MAT, T = techCols();
    var SITES = [['lawns', 'Front Lawns', -8, 55], ['drive', 'The Drive', -40, 130], ['shore', 'Boat Club Shore', 112, 55], ['fields', 'Eisenhower Fields', 62, -205], ['rugby', 'Rugby Pitches', -75, -420], ['busway', 'Bus Drop-off', -62, -200],
      // (v314) and ten more, round the rest of the grounds - each on open grass well away from the others
      ['lower', 'Lower Lawns', 46, 106], ['westlawn', 'West Lawn', -80, 52], ['loughlawn', 'Lough Shore Lawns', 106, -116], ['shorepath', 'Shore Path', 136, -200], ['backfield', 'The Back Field', -62, -308],
      ['topfield', 'The Top Field', 52, -368], ['shoremeadow', 'Shore Meadow', 70, -446], ['meadow', 'Castle Road Meadow', -2, -482], ['castlehill', 'Castle Hill', 20, -536], ['westfield', 'West Field', -134, -620]];
    // (v314) never on a pitch where a game is played, nor just off its lines: the rugby pitches' rectangles and 8 m round them
    var PIT = (BC.ESTATE_SITES && BC.ESTATE_SITES.pitches) || [];
    function onPitch(x, z) { return PIT.some(function (P) { var dx = x - P.x, dz = z - P.z, ca = Math.cos(P.a), sa = Math.sin(P.a); return Math.abs(dx * ca - dz * sa) < P.X + 8 + EXT && Math.abs(dx * sa + dz * ca) < P.Z + (P.G || 0) + 8 + EXT; }); }
    // (v310) the climbs easier, a little longer and spread out: thirteen pads, 2.3 m square (were 1.7), each 0.55 m up from the last
    //  (was 0.7), round a wider spiral - 4.2 m out from the tower (was 2.6), so the pads are not stacked tight over each other - to a
    //  top deck at 7.7 m; the two moving pads slower and travelling less. Where the grass is not open enough for that, the old, tighter
    //  spiral. (Each pad's collider now turns with the pad, as drawn - they were square to the axes, so a corner of a pad could let you
    //  through, or hold you up in the air beside it)
    var EXT = 4.5;
    function clear(x, z) {
      if (W.inFoot && W.inFoot(x, z)) return false; if (onPitch(x, z)) return false; if (W.waterDist && W.waterDist(x, z) < EXT - 0.5) return false;
      var g0 = W.groundAt(x, z), lo = g0, hi = g0;
      for (var a = 0; a < 12; a++) for (var r = 1.5; r <= EXT + 0.01; r += 1.5) { var px = x + Math.cos(a * 0.5236) * r, pz = z + Math.sin(a * 0.5236) * r, g = W.groundAt(px, pz); lo = Math.min(lo, g); hi = Math.max(hi, g);
        if (W.clsAt && W.clsAt(px, pz) > 2 && W.clsAt(px, pz) !== 7) return false; if (W.inFoot && W.inFoot(px, pz)) return false; }
      if (hi - lo > 1.0) return false;
      if (W.forest && W.forest.list && W.forest.list.some(function (t) { var tx = t.x !== undefined ? t.x : t[0], tz = t.z !== undefined ? t.z : t[2]; var rr = (t.r || 3) + EXT - 0.9; return Math.abs(tx - x) < rr && Math.abs(tz - z) < rr && Math.hypot(tx - x, tz - z) < rr; })) return false;   // (clear of every tree's canopy)
      return !RP.nearAll(x, z, EXT + 1).some(function (c) { var l = W.cols.local(c, x, z); return Math.abs(l[0]) < c.hw + EXT && Math.abs(l[1]) < c.hd + EXT && c.y1 > g0 - 0.5; });
    }
    var LAY = [{ n: 13, R: 4.2, da: 0.86, dh: 0.55, S: 2.3, ext: 6.0, deck: 3.0 }, { n: 12, R: 3.0, da: 1.2, dh: 0.62, S: 2.0, ext: 4.6, deck: 2.6 }];
    SITES.forEach(function (st) {
      // (the wide spiral only where there is room for it about as near the area's middle as the tight one would stand - within 12 m
      //  further out - and never within 35 m of another climb)
      function find(lay, rmax) { EXT = lay.ext; for (var k = 0; k < 140; k++) { var a = k * 2.399, r = 2 + k * 0.45; if (r > rmax) break; var x = st[2] + Math.cos(a) * r, z = st[3] + Math.sin(a) * r;
        if (SCAFS.some(function (o) { return Math.hypot(o.x - x, o.z - z) < 35; })) continue; if (clear(x, z)) return [x, z, r]; } return null; }
      var fb = find(LAY[1], 99), wide = find(LAY[0], fb ? fb[2] + 12 : 99), spot = wide || fb, L = wide ? LAY[0] : LAY[1];
      if (!spot) return; var cx = spot[0], cz = spot[1], gy = W.groundAt(cx, cz);
      function bx(x, y, z, w, h, d, col, mat) { B.add(BC.P.box(), M4.trs(cx + x, gy + y, cz + z, 0, w, h, d), col, mat); }
      function col(x, z, hw, hd, y0, y1, kind, ang) { var c = W.cols.add(cx + x, cz + z, hw, hd, ang || 0, gy + y0, gy + y1, kind); c.game = true; return c; }
      // the pads spiralling up round a tower - a jump each - and the railed top deck
      var BDS = [], PS = L.S, MV = {}; MV[4] = 1; MV[L.n - 4] = 2;   // (two pads move: one slides out and back from the tower, one rides up and down)
      for (var i = 0; i < L.n; i++) { var an = i * L.da + st[2] * 0.01; BDS.push([Math.cos(an) * L.R, Math.sin(an) * L.R, L.dh * (i + 1), PS / 2, an]); }
      BDS.forEach(function (b, i) { var px = b[0], pz = b[1], h = b[2];
        if (MV[i] === 1) { addMover(cx + px, gy + h, cz + pz, PS, PS, Math.cos(b[4]), 0, Math.sin(b[4]), 0.55, 4.6, i); return; }
        if (MV[i] === 2) { addMover(cx + px, gy + h, cz + pz, PS, PS, 0, 1, 0, 0.28, 5.2, i); return; }
        techPad(B, cx + px, gy + h, cz + pz, PS, PS, T.cyan, T.cyanS, b[4]); col(px, pz, PS / 2, PS / 2, h - 0.1, h, 3, b[4]);
        bx(px, h + 0.004, pz, 0.08, 0.006, 0.08, T.line, MT.paint); });   // (a point of light at its middle: where to land)
      // the top deck: a bigger pad, light-bar rails round it - left open on the side (or the two sides) the last pad is on, where the
      //  last jump arrives (v248: the rails used to stand on the same three sides at every climb, and where the spiral ended on one of
      //  them the last jump hit the rail), and a holo banner over the far side
      var D = L.dh * (L.n + 1), DK = L.deck, DH = DK / 2 - 0.03, LB = BDS[BDS.length - 1], lbl = Math.hypot(LB[0], LB[1]) || 1, lx = LB[0] / lbl, lz = LB[1] / lbl;
      techPad(B, cx, gy + D, cz, DK, DK, T.cyan, T.cyanS); col(0, 0, DK / 2, DK / 2, D - 0.16, D, 3);
      [[-DH, -DH, DH, -DH, 0, -1], [-DH, DH, DH, DH, 0, 1], [-DH, -DH, -DH, DH, -1, 0], [DH, -DH, DH, DH, 1, 0]].forEach(function (r) {
        if (r[4] * lx + r[5] * lz > 0.3) return;   // (the way on: open)
        techRail(B, cx + r[0], cz + r[1], cx + r[2], cz + r[3], gy + D, T.cyan);
        col((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, Math.abs(r[2] - r[0]) / 2 + 0.03, Math.abs(r[3] - r[1]) / 2 + 0.03, D, D + 1.1, 8); });
      var bnx = -lx, bnz = -lz, ba = Math.atan2(bnx, bnz) + Math.PI, bpx = bnx * (DK / 2 - 0.05), bpz = bnz * (DK / 2 - 0.05);   // (the banner over the side away from the way on, facing it)
      [[2.6, 1.4, 0.7, 0.04, T.navy], [2.6, 1.2, 0.5, 0.01, T.gold], [2.22, 1.4, 0.03, 0.06, T.cyan], [2.98, 1.4, 0.03, 0.06, T.cyan]].forEach(function (q, k) { var o = k === 1 ? 0.03 : 0;
        B.add(BC.P.box(), M4.trs(cx + bpx - bnx * o, gy + D + q[0], cz + bpz - bnz * o, ba, q[1], q[2], q[3]), q[4], MT.paint); });
      SCAFS.push({ id: st[0], name: st[1], x: cx, z: cz, y: gy + D, gy: gy, last: [cx + LB[0], gy + LB[2], cz + LB[1]] });
    });
    if (SCAFS.length) SCAF2 = R.upload(B); BC.SCAFS = SCAFS;
  }
  async function openCache(q) {
    if (G.flags['scaf_' + q.id]) { toast('📦 You have already emptied this data cache.'); return; }
    G.flags['scaf_' + q.id] = 1; q.done = true; reward(60, 40); sfx('coin');
    var n = SCAFS.filter(function (o) { return G.flags['scaf_' + o.id]; }).length;
    banner('Scaffold climb: ' + q.name, '📦 Data cache opened · +60 XP · +40 bits<small>' + n + ' of ' + SCAFS.length + ' scaffold climbs done</small>'); checkPassive(); save();
  }
  // ---------------- moving boards (v171): in every scaffold climb some boards slide to and fro, or ride up and down like a hoist -
  //  a board you stand on carries you with it. Drawn each frame; their colliders follow them (registered over the whole of the way
  //  they travel, so the grid always finds them) ----------------
  var MOVERS = [];
  function addMover(x, y, z, w, d, ax, ay, az, amp, per, ph) {
    var ex = Math.abs(ax) * amp, ez = Math.abs(az) * amp;
    var c = W.cols.add(x, z, w / 2 + ex, d / 2 + ez, 0, y - 0.1 - Math.abs(ay) * amp, y + Math.abs(ay) * amp, 3); c.game = true;   // (registered over its whole run)
    c.hw = w / 2; c.hd = d / 2; c.y0 = y - 0.1; c.y1 = y;
    var m = { c: c, x0: x, y0: y, z0: z, w: w, d: d, ax: ax, ay: ay, az: az, amp: amp, per: per, ph: ph }; MOVERS.push(m); return m; }
  function moversUpdate(me, dt, t) {
    MOVERS.forEach(function (m) { var c = m.c, k = Math.sin(t * 6.2832 / m.per + m.ph);
      var nx = m.x0 + m.ax * m.amp * k, ny = m.y0 + m.ay * m.amp * k, nz = m.z0 + m.az * m.amp * k, dx = nx - c.cx, dy = ny - c.y1, dz = nz - c.cz;
      if (gameOn && !me.fly && Math.abs(me.y - c.y1) < 0.12 && Math.abs(me.x - c.cx) < m.w / 2 + 0.15 && Math.abs(me.z - c.cz) < m.d / 2 + 0.15) { me.x += dx; me.z += dz; me.y += dy; }   // (it carries you)
      c.cx = nx; c.cz = nz; c.y1 = ny; c.y0 = ny - 0.1; });
  }
  function moversDraw() { var mc = R.meshCache; if (!mc.box) return;
    MOVERS.forEach(function (m) { var c = m.c, y = c.y1, AMB = [1.0, 0.66, 0.12];   // (v228: a hovering tech pad like the rest, its glow amber: a pad that moves)
      if (!R.inView(c.cx, y, c.cz, Math.max(m.w, m.d) * 0.75 + 0.3) || (R.camEye && Math.hypot(c.cx - R.camEye[0], c.cz - R.camEye[2]) > 230)) return;   // (v325: fifty pads, nine pieces each, were drawn every frame wherever they were)
      R.draw(mc.box, M4.trs(c.cx, y - 0.085, c.cz, 0, m.w, 0.15, m.d), [0.105, 0.135, 0.19], 0);
      R.draw(mc.box, M4.trs(c.cx, y - 0.006, c.cz, 0, m.w - 0.24, 0.012, m.d - 0.24), [0.16, 0.21, 0.29], 0);
      [-1, 1].forEach(function (s) { R.draw(mc.box, M4.trs(c.cx + s * (m.w / 2 - 0.035), y - 0.025, c.cz, 0, 0.07, 0.05, m.d), AMB, 1); R.draw(mc.box, M4.trs(c.cx, y - 0.025, c.cz + s * (m.d / 2 - 0.035), 0, m.w, 0.05, 0.07), AMB, 1); });
      R.draw(mc.box, M4.trs(c.cx, y - 0.17, c.cz, 0, m.w * 0.6, 0.02, m.d * 0.6), AMB, 0.8);
      R.draw(mc.box, M4.trs(c.cx, y + 0.004, c.cz, 0, m.w - 0.5, 0.006, 0.1), AMB, 0.9); R.draw(mc.box, M4.trs(c.cx, y + 0.004, c.cz, 0, 0.1, 0.006, m.d - 0.5), AMB, 0.9); });
  }
  // ---------------- Portora Castle: scaffolding up to the boss arena (game only) ----------------
  var PLAT = [[-6, 8.5, 0.7], [-6, 6, 1.4], [-3.6, 4.6, 2.1], [-1, 5.8, 2.8], [1.5, 7.4, 3.5], [4, 6, 4.2], [6, 3.8, 4.9], [6, 1.2, 5.6], [3.8, -0.4, 6.3], [1.2, 0.8, 7.0], [-1.4, -0.4, 7.7], [-3.9, 0.9, 8.4], [-6.2, -0.6, 9.1], [-6.2, -3.1, 9.8], [-3.6, -3.25, 10.5]];
  var DECK = 11.2;
  function buildCastle() {
    var S = BC.ESTATE_SITES && BC.ESTATE_SITES.castle; if (!S) return;
    var gy = W.groundAt(S.x, S.z), B = new BC.Builder(), BOX = BC.P.box(), hex = BC.hex, MT = BC.MAT, T = techCols();
    CASTLE = { x: S.x, z: S.z, y: gy };
    function bx(x, y, z, w, h, d, col, mat) { B.add(BOX, M4.trs(S.x + x, gy + y, S.z + z, 0, w, h, d), col, mat); }
    function col(x, z, hw, hd, y0, y1, kind) { var c = W.cols.add(S.x + x, S.z + z, hw, hd, 0, gy + y0, gy + y1, kind); c.game = true; return c; }
    // (every fourth pad moves - it slides along the way on, or rides up and down - and is drawn each frame; the rest hover)
    var MOVE = { 3: [1, 0, 0, 0.7, 4.4], 7: [0, 1, 0, 0.45, 5.0], 11: [0, 0, 1, 0.7, 4.6] };   // (v310: gentler - less travel, slower)
    PLAT.forEach(function (p, i) {
      var S2 = 1.9, H2 = S2 / 2;   // (boards 1.9 m square: a forgiving landing)
      if (MOVE[i]) { var mv = MOVE[i]; addMover(S.x + p[0], gy + p[2], S.z + p[1], S2, S2, mv[0], mv[1], mv[2], mv[3], mv[4], i); return; }
      techPad(B, S.x + p[0], gy + p[2], S.z + p[1], S2, S2, T.cyan, T.cyanS); col(p[0], p[1], H2, H2, p[2] - 0.1, p[2], 3);
      var nx = PLAT[i + 1] || [-3.6, -4.4], dx = nx[0] - p[0], dz = nx[1] - p[1], dl = Math.hypot(dx, dz) || 1;   // a light line: the way on, towards the next pad
      B.add(BOX, M4.trs(S.x + p[0] + dx / dl * 0.35, gy + p[2] + 0.004, S.z + p[1] + dz / dl * 0.35, Math.atan2(-dz, dx), 0.7, 0.006, 0.1), T.line, MT.paint);
    });
    // the arena: a boarded deck across the tops of the ruined house's walls, railed, open where the scaffold arrives
    //  (v228: it hovers - a graphite deck with THE GLITCH's red light round its rim and in bands under it, no scaffold frame beneath)
    var X0 = -9.4, X1 = 9.4, Z0 = -12.0, Z1 = -4.4;
    techPad(B, S.x + (X0 + X1) / 2, gy + DECK, S.z + (Z0 + Z1) / 2, X1 - X0, Z1 - Z0, T.red, T.redS); col((X0 + X1) / 2, (Z0 + Z1) / 2, (X1 - X0) / 2, (Z1 - Z0) / 2, DECK - 0.2, DECK, 3);
    for (var k = 0; k < 9; k++) bx(X0 + (k + 0.5) * (X1 - X0) / 9, DECK - 0.2, (Z0 + Z1) / 2, 0.12, 0.04, Z1 - Z0 - 0.6, T.redS, MT.paint);   // (light bands underneath)
    for (var k2 = 1; k2 < 6; k2++) bx((X0 + X1) / 2, DECK + 0.002, Z0 + k2 * (Z1 - Z0) / 6, X1 - X0 - 0.4, 0.008, 0.03, T.seam, MT.metal);   // (deck panel seams)
    function rail(x0, z0, x1, z1) { var cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = Math.max(0.06, Math.abs(x1 - x0)), d = Math.max(0.06, Math.abs(z1 - z0));
      techRail(B, S.x + x0, S.z + z0, S.x + x1, S.z + z1, gy + DECK, T.red); col(cx, cz, w / 2 + 0.05, d / 2 + 0.05, DECK, DECK + 1.1, 8); }
    rail(X0, Z0, X1, Z0); rail(X0, Z0, X0, Z1); rail(X1, Z0, X1, Z1); rail(X0, Z1, -4.6, Z1); rail(-2.4, Z1, X1, Z1);
    // THE GLITCH's banner: a hologram hovering over the arena's corner
    bx(X1 - 1.3, DECK + 4.4, Z0 + 0.4, 1.8, 1.0, 0.03, T.red, MT.paint); bx(X1 - 1.3, DECK + 4.4, Z0 + 0.38, 1.5, 0.7, 0.01, hex('#1a0b14'), MT.paint);
    bx(X1 - 1.3, DECK + 4.4, Z0 + 0.37, 0.9, 0.08, 0.01, T.red, MT.paint); bx(X1 - 1.3, DECK + 4.55, Z0 + 0.37, 0.6, 0.06, 0.01, T.red, MT.paint);
    SCAF = R.upload(B);
    BOSS = { x: S.x + 6, y: gy + DECK, z: S.z + -8.2, ry: -Math.PI / 2, hp: 8, max: 8, seed: 1,
      look: { body: 'mech', eyes: 'visor', hat: 'antenna', back: 'cape', pattern: 'belly', c1: '#1a0b14', c2: '#ff2d55', c3: '#ffcc00', iris: '#ff2d55', scale: 2.4 } };
  }

  // ---------------- the story: Byte City's whole story (game/js/story.js), played in the real school ----------------
  // Prologue, six chapters and the finale, every teacher's quest and mini-game, the side quests, the codex. Each quest step is a
  // talk, a mini-game (game/js/games.js), a place to reach, an item to fetch, or a count of things done (data packets, ICT
  // stations, pupils helped, Easter eggs, teachers' subject links, real CTF flags, paintings). Where Byte City's world had
  // something the real school has not (sky islands, rooftop beacons, gem trails) those side quests are left out.
  var S = BC.Story || { Q: {}, NPCS: [], CODEX: {}, SUBJECT_LINKS: {}, STATIONS: [] };
  // (v181: the real school has no bell tower - Byte City's does. In the replica the signal that flashes a strange message on its own
  //  is the big screen in the visitor foyer; Mrs Donald teaches Modern Languages. The story's text is changed here, not in Byte City)
  (function fixBellTower(o, seen) { if (!o || typeof o !== 'object' || seen.indexOf(o) >= 0) return; seen.push(o);
    Object.keys(o).forEach(function (k) { var v = o[k];
      if (typeof v === 'string') o[k] = v.replace(/Modern Languages · Bell tower/g, 'Modern Languages').replace(/up at the bell tower says it keeps/g, 'says the big screen in the foyer keeps')
        .replace(/The Bell tower Signal/g, 'The Foyer Screen Signal').replace(/the bell tower signal/gi, 'the foyer screen signal').replace(/the bell tower message/gi, 'the foyer screen message')
        .replace(/Bell Tower Scaffold/g, 'Castle Scaffold').replace(/bell tower/gi, 'foyer screen');
      else if (typeof v === 'object') fixBellTower(v, seen); }); })(S, []);
  // (in the replica the finale starts out on the estate: before the castle, break THE GLITCH's firewall at its three outposts - the
  //  Boat Club on the river, the rugby clubhouse by the pitches and the Portora Gates - so the grounds are part of the main story)
  if (S.Q && S.Q.f_climb && !S.Q.f_trials) {
    S.Q.f_trials = { id: 'f_trials', title: 'Break the Firewall', ch: 7, main: true, spec: 'Finale · Firewall Trials', after: S.Q.f_climb.after,
      steps: [{ kind: 'talk', npc: 'mrb', hint: 'Talk to Mr Butler about THE GLITCH’s firewall.', say: [
          ['mrb', 'Cadet - THE GLITCH has walled itself up in Portora Castle behind a firewall, and it’s anchored at three outposts round the estate.'],
          ['mrb', 'One at the Boat Club down on the river, one at the rugby clubhouse beside the pitches, and one at the main gates on Lough Shore Road.'],
          ['pix', 'Each one is a Firewall Trial: five questions, get four right and that part of the firewall comes down. I’ll mark them for you!'],
          ['mrb', 'Open the map (M) and look at the Grounds tab if you get lost. Off you go - and mind the malware in the grounds.']] },
        { kind: 'trials', n: 3, hint: 'Pass the three Firewall Trials: the Boat Club, the rugby clubhouse and the main gates.' }],
      reward: { bits: 80, xp: 120 } };
    S.Q.f_climb.after = 'f_trials';
  }
  // (v383) every teacher's job (js/jobs.js): a side quest from them once you have arrived - put back on the wall near their room
  //  what THE GLITCH took off it, and answer their quick question there
  var JB = BC.JOBS;
  if (JB && S.Q) JB.list().forEach(function (J) { if (!J.spot || S.Q[J.qid]) return;
    S.Q[J.qid] = { id: J.qid, title: J.title, side: true, job: J.id, giver: J.id, after: 'p_arrive', spec: 'Teacher’s job',
      offer: [[J.id, J.ask], [J.id, J.floor === 'out' ? 'It’s outside - follow the arrow to the glitch, and I’ll have a quick question for you there.' : 'It’s near my room - follow the arrow to the glitch, and I’ll have a quick question for you there.']],
      steps: [{ kind: 'job', job: J.id, hint: J.verb }], reward: { bits: 15, xp: 40 } }; });
  var JOBQ = (location.search.match(/[?&]jobs=(\w+)/) || [])[1];   // (?jobs=all shows every job done, ?jobs=on every wall glitching - for checking them)
  function jobQ(id) { return JB && JB.has(id) && S.Q['job_' + id] ? S.Q['job_' + id] : null; }
  function jobState(J) { var q = G && G.q && G.q[J.qid]; return !q ? 0 : q.done ? 2 : q.started ? 1 : 0; }
  var NOT_HERE = { s_gems: 1, s_cores: 1, s_roof: 1 };
  function qs(id) { return G.q[id] || (G.q[id] = { s: 0, done: false, started: false }); }
  function done(id) { return !!(G.q && G.q[id] && G.q[id].done); }
  function available(Q) { if (NOT_HERE[Q.id]) return false; var st0 = !!(G && G.q[Q.id] && G.q[Q.id].started);
    if (Q.side) return st0;   // (v231: a side quest is open only once you have taken it on from its giver - the one with a ! over their head)
    return !Q.after || done(Q.after) || st0; }   // (a quest already under way stays open)
  var SG = BC.SAGA || {};
  function giverOf(Q) { return Q.giver && npc(Q.giver) ? Q.giver : 'mrb'; }
  function offerable(Q) { if (!G || !Q.side || NOT_HERE[Q.id] || done(Q.id) || (G.q[Q.id] && G.q[Q.id].started)) return false; if (Q.after && !done(Q.after)) return false; var n = npc(giverOf(Q)); return !!(n && npcVisible(n)); }
  var OFFERS = {}, offersT = -1;
  function offersFor(id) { if (!G) return []; if (T - offersT > 0.5 || offersT < 0) { offersT = T; OFFERS = {}; Object.keys(S.Q).forEach(function (k) { var Q = S.Q[k]; if (offerable(Q)) (OFFERS[giverOf(Q)] = OFFERS[giverOf(Q)] || []).push(Q); }); } return OFFERS[id] || []; }
  function offersReset() { offersT = -1; }
  // (v449) worked out once a frame, not once for every person, packet and marker that asks - with hundreds of quests and jobs, and a
  //  crowd at the visitor entrance each asking whether a quest is waiting on them, it was a good part of every frame; made afresh as soon
  //  as a quest starts, moves on a step or ends
  var AQ = null, AQT = -1, AQG = null;
  function aqReset() { AQ = null; }
  function activeQuests() { if (AQ && AQT === T && AQG === G) return AQ; AQT = T; AQG = G; return (AQ = Object.keys(S.Q).map(function (k) { return S.Q[k]; }).filter(function (Q) { return available(Q) && !done(Q.id); })); }
  function mainQuest() { return activeQuests().filter(function (Q) { return Q.main; })[0] || null; }
  function tracked() { if (!G) return null; var t = G.track && S.Q[G.track]; if (t && available(t) && !done(t.id)) return t; return mainQuest() || activeQuests()[0] || null; }
  function stepOf(Q) { return Q ? Q.steps[qs(Q.id).s] : null; }
  function startNewQuests() {
    activeQuests().forEach(function (Q) { var st = qs(Q.id); if (!st.started) { st.started = true; aqReset(); if (Q.id !== 'p_arrive') banner(Q.side ? 'New side quest' : 'New quest', esc(Q.title));
      // (v231: a new chapter - Mr Butler warps in to brief you; and a main quest that starts with a word from him, he brings to you)
      if (Q.main && Q.id !== 'p_arrive') { var br = SG.BRIEF && SG.BRIEF[Q.ch] && !G.flags['brief_' + Q.ch] ? SG.BRIEF[Q.ch] : null; if (br) G.flags['brief_' + Q.ch] = 1;
        var s0 = stepOf(Q), mt = s0 && s0.kind === 'talk' && s0.npc === 'mrb';
        if (br || mt) queueVisit({ lines: br, quest: mt ? Q.id : null }); } } });
    announceOffers();
  }
  function announceOffers() { if (!G) return; offersReset(); var seen = G.flags.offSeen || (G.flags.offSeen = {}), fresh = Object.keys(S.Q).map(function (k) { return S.Q[k]; }).filter(function (Q) { return offerable(Q) && !seen[Q.id]; });
    if (!fresh.length) return; fresh.forEach(function (Q) { seen[Q.id] = 1; });
    if (fresh.some(function (Q) { return Q.job; }) && !G.flags.jobsAnn) { G.flags.jobsAnn = 1; setTimeout(function () { toast('📌 <b>Teachers have posted jobs</b><small>THE GLITCH has wiped things off the walls round the school. Read the noticeboards, notes and boards round the school and out in the grounds - look for the orange !</small>', 7000); }, 9000); }
    fresh = fresh.filter(function (Q) { return !Q.job; }); if (!fresh.length) { save(); return; }
    var names = []; fresh.forEach(function (Q) { var n = npc(giverOf(Q)); if (n && names.indexOf(n.name) < 0) names.push(n.name); });
    setTimeout(function () { toast('❗ <b>' + (fresh.length > 1 ? fresh.length + ' new jobs' : 'A new job') + ' on offer</b><small>' + esc(names.slice(0, 3).join(', ')) + (names.length > 3 ? ' and ' + (names.length - 3) + ' more' : '') + ' - look for the ❗ over their heads</small>', 6000); }, 3200); save(); }
  function advanceQ(Q) {
    var st = qs(Q.id); aqReset(); st.s++; while (st.s < Q.steps.length && (!stepOK(Q.steps[st.s]) || (Q.steps[st.s].kind === 'custom' && G.flags && G.flags.looked))) st.s++;   // (v272: the steps of a story that went another way; v480: choosing your look, once you have)
    if (st.s >= Q.steps.length) completeQuest(Q); else { sfx('good'); hudT = 0; }
    save();
  }
  function completeQuest(Q) {
    var st = qs(Q.id); st.done = true; aqReset(); var r = Q.reward || {}, bits = r.bits || 0, xp = r.xp || 0;
    reward(xp, bits);
    (r.codex || []).forEach(function (c) { G.codex[c] = Date.now(); });
    if (r.unlock !== undefined && r.unlock > G.unlocked) G.unlocked = r.unlock;
    if (r.item) G.owned[r.item] = 1;
    if (r.title) G.title = r.title;
    if (G.track === Q.id) G.track = null;
    sfx('quest');
    var rew = [bits ? '+' + bits + ' bits' : '', xp ? '+' + xp + ' XP' : '', (r.codex || []).length ? '📘 Codex: ' + r.codex.map(function (c) { return S.CODEX[c] ? S.CODEX[c].t : c; }).join(', ') : ''].filter(Boolean).join(' · ');
    banner('Quest complete: ' + Q.title, rew);
    if (SG.FIX && SG.FIX[Q.id]) { var fq = SG.FIX[Q.id]; queueVisit({ spell: fq[0], what: fq[1], say: fq[2] }); visitAt = Math.max(visitAt, T + 2.6); }
    if (SG.ECHO && SG.ECHO[Q.id]) { queueVisit({ echo: SG.ECHO[Q.id], echoKey: Q.id, tx: SG.TX && SG.TX[Q.id] }); visitAt = Math.max(visitAt, T + 2.6); }
    else if (SG.TX && SG.TX[Q.id]) queueVisit({ tx: SG.TX[Q.id] });
    offersReset();
    if (Q.id === 'p_arrive') { var mb = npc('mrb'); if (mb && mb.home) { mb.x = mb.home[0]; mb.y = mb.home[1]; mb.z = mb.home[2]; mb.ry = mb.ry0 = mb.home[3]; } }
    if (Q.id === 'f_end') { G.done = true; setTimeout(function () { banner('THE GLITCH PROTOCOL · COMPLETE', 'ADA is restored · thanks for playing'); }, 2600); }
    if (Q.id === 'p_arrive' && BC.cine && BC.cine.titleCard && !(G.flags && G.flags.titleSeen)) {   // (v181: the title card, once the first quest's talk is over)
      G.flags.titleSeen = true; save(); var tw = setInterval(function () { if (BC.uiBusy && BC.uiBusy()) return; clearInterval(tw); setTimeout(function () { BC.cine.titleCard(startNewQuests); }, 600); }, 300);
    } else setTimeout(startNewQuests, 1800);
    hudT = 0;
  }
  function ctfSolved() { try { var d = JSON.parse(localStorage.getItem('mbctf-progress-v1') || '{}'); return Object.keys(d.solved || {}).filter(function (k) { return !(d.solved[k] && d.solved[k].r); }).length; } catch (e) { return 0; } }
  var LV_ORDER = ['ks3', 'y11', 'y12', 'as'];
  function stationOpen(o) { var me2 = LV_ORDER.indexOf(G && G.level); if (me2 < 0) me2 = 1; return !o.lv || o.lv.some(function (l) { return LV_ORDER.indexOf(l) <= me2; }); }
  function openStations() { return STATIONS.filter(stationOpen); }
  function stationsDone() { return openStations().filter(function (o) { return G.arcade[o.id] && G.arcade[o.id].done; }).length; }
  function tidyRoom(n) {   // a room's name off the plans' labels, without the area, the codes and the stray letters
    var t = String(n || '').split(/\s+/).filter(function (w) { return w && !/^\d+$/.test(w) && !/^\d+m2$/i.test(w) && !/^[A-Za-z]$/.test(w) && w !== '-'; }).join(' ');
    return /[aeiou][a-z]{2}/i.test(t) && /^[A-Z0-9]/.test(t) ? t : 'Classroom'; }
  function counterFor(kind) {
    if (kind === 'packets') return pkGot();
    if (kind === 'gallery') return G.gallery.length;
    if (kind === 'citizens') return Object.keys(G.citizens).length;
    if (kind === 'trials') return Object.keys(G.trials || {}).filter(function (k) { return G.trials[k]; }).length;
    if (kind === 'ctf') return ctfSolved();
    if (kind === 'stations') return stationsDone();
    if (kind === 'eggs') return Object.keys(G.flags).filter(function (k) { return k.indexOf('egg_') === 0; }).length;
    if (kind === 'links') return Object.keys(G.flags).filter(function (k) { return k.indexOf('link_') === 0; }).length;
    return 0;
  }
  function needOf(s) {   // (the pupils' questions: no more than there are named pupils in the school)
    if (s.kind === 'citizens') { var k = PUPILS.filter(function (p) { return p.named; }).length; return k ? Math.min(s.n, k) : s.n; }
    if (s.kind === 'stations') { var o = openStations().length; return o ? (s.n >= 22 ? o : Math.min(s.n, o)) : s.n; }   // ("every station": every one open at your level)
    if (s.kind === 'packets') return SHARDS.length ? Math.min(s.n, SHARDS.length) : s.n;
    return s.n; }
  function pkGot() { return G ? SHARDS.filter(function (o) { return G.packets[o.i]; }).length : 0; }   // (v384: the packets still out there that you have - not one that has since been moved out of a staff room)
  function zoneCleared(id) { return (G.cleared && G.cleared[id]) || (G.malware === 'off'); }
  function zoneOf(id) { var Z = BC.Combat && BC.Combat.zones ? BC.Combat.zones() : []; return Z.filter(function (z) { return z.id === id; })[0]; }
  function checkPassive() {   // steps that complete by themselves
    if (!G) return;
    activeQuests().forEach(function (Q) {
      var s = stepOf(Q); if (!s) return;
      if (s.kind === 'clear') { if (zoneCleared(s.zone)) advanceQ(Q); return; }
      if (s.kind === 'collect') { if (colCount(s.set) >= colNeed(s)) advanceQ(Q); return; }
      if (s.kind === 'puzzle') { var pz = SPOT[s.at]; if (pz && !PUZ && !busy && !BC.uiBusy() && Math.hypot(me.x - pz[0], me.z - pz[2]) < 2.6 && Math.abs(me.y - pz[1]) < 2.5) openPuzzle(Q, s); return; }
      if (s.kind === 'race') return;
      if (['packets', 'gallery', 'citizens', 'ctf', 'stations', 'links', 'eggs', 'trials'].indexOf(s.kind) >= 0 && counterFor(s.kind) >= needOf(s)) advanceQ(Q);
      else if (s.kind === 'fetch') { var fp = SPOT[s.at]; if (fp && Math.hypot(me.x - fp[0], me.z - fp[2]) < 2.6 && Math.abs(me.y - fp[1]) < 2.5) { G.inv[s.item] = 1; sfx('coin'); toast('🎒 You picked up: <b>' + (s.icon || '') + ' ' + esc(s.item) + '</b>'); advanceQ(Q); } }
      else if (s.kind === 'reach') { var p = SPOT[s.spot]; if (p && Math.hypot(me.x - p[0], me.z - p[2]) < (s.r || 4) && Math.abs(me.y - p[1]) < 3) advanceQ(Q); }
    });
  }
  function storey(y) { return y < -2 ? 'Level B1' : y < 2 ? 'Level 00' : y < 7 ? 'Level 01' : ''; }
  function whereOf(n) { if (!n) return ''; if (n.recep && Math.hypot(n.x - n.recep[0], n.z - n.recep[2]) < 1) return 'reception (Level 00)'; return (n.room ? 'the ' + n.room : SPOTNAME && n.spot && SPOTNAME[n.spot] ? SPOTNAME[n.spot] : 'the grounds') + (n.inside ? ' (' + storey(n.y) + ')' : ''); }
  // (v307) the area holding a point, while the malware still holds it (as BC.zoneHeld: within its ring and 12 m round it, not indoors)
  function heldBy(x, z) { var Z = BC.Combat && BC.Combat.zones ? BC.Combat.zones() : []; if (W && W.inFoot && W.inFoot(x, z)) return null;
    for (var i = 0; i < Z.length; i++) { var q = Z[i]; if (!q.secured && Math.hypot(q.cx - x, q.cz - z) < q.r1 + 12) return q; } return null; }
  function hintOf(Q) {
    if (!Q) return G && G.done ? 'Free roam: side quests, ICT stations, malware and data packets in your journal (J).' : '';
    var s = stepOf(Q); if (!s) return '';
    // (v307) whoever the step needs keeps out of an area the malware holds: the hint says which area to clear first
    var hn = s.npc ? npc(s.npc) : null, hz = hn && !hn.object && hn.kind !== 'boss' ? heldBy(hn.x, hn.z) : null;
    if (hz && (s.kind === 'talk' || s.kind === 'race' || s.kind === 'game')) return 'Clear the ' + hz.name + ' of malware first - ' + hn.name + ' won’t come out while it is infected. Then ' + (s.kind === 'race' ? 'talk to ' : 'find ') + hn.name + '.';
    if (s.kind === 'job') { var jn = npc(s.job), JJ = JB && JB.get(s.job); return (JJ ? JJ.verb.replace(/^\S+\s/, '') : 'Fix it') + ': follow the arrow to the glitch' + (JJ && JJ.floor === 'out' ? ' outside' : '') + (jn && jn.room && !(JJ && JJ.floor === 'out') && JJ && JJ.spot && Math.hypot(JJ.spot[0] - jn.x, JJ.spot[1] - jn.z) < 15 ? ' near ' + (staffOnly(jn) ? (/Portora/.test(jn.room) ? 'the offices in Portora House' : 'the staff offices') : whereOf(jn)) : '') + ', then press ' + (TOUCHUI ? 'A' : 'E') + ' there.'; }
    if (s.kind === 'collect') return s.hint.replace(/\b6\b/, colNeed(s)) + ' · ' + Math.min(colCount(s.set), colNeed(s)) + '/' + colNeed(s);
    if (s.kind === 'race') return RACE ? 'Run! Hoop ' + (RACE.i + 1) + ' of ' + RACE.rings.length + '.' : s.hint;
    if (s.kind === 'puzzle') return s.hint;
    var n = s.npc ? npc(s.npc) : null;
    if (s.kind === 'talk' && s.hintOwn) return s.hint;
    if (s.kind === 'talk') return 'Talk to ' + (n ? n.name : s.npc) + (n ? ' in ' + whereOf(n) : '') + '.';
    if (s.kind === 'game') return here(s.hint).replace(/\s*\(.*\)\s*$/, '') + (n ? ' · ' + n.name + ', ' + whereOf(n) : '');
    if (s.kind === 'reach') return s.spot === 'academy' ? 'Go in through the glazed visitor entrance to reception.' : s.spot === 'towerTop' ? 'Go down to Portora Castle by the water and climb the scaffolding inside it to the top.' : 'Go to the marked place.';
    if (s.kind === 'custom') return 'Use the Wardrobe Mirror in the foyer, beside reception, to choose your look.';
    if (s.kind === 'clear') { var zc = zoneOf(s.zone), left = zc ? BC.Combat.zoneAlive(zc) : 0;
      if (zc && zc.awaitBoss) { var zF = BC.Combat.famous(zc.id), zo = threatOf(zc.id), zs = threatState(zc.id);   // (v446: then its famous malware)
        return BC.Combat.zoneBoss(zc) ? 'Delete ' + zF.nm + ' - the famous malware controlling ' + s.zone + '.' : zs === 'found' ? 'Run the threat scan at ' + s.zone + '\'s ' + (zc.node ? zc.node.kind : 'network node') + ' to draw out ' + zF.nm + '.' : 'Find the threat file on the malware controlling ' + s.zone + (zo ? ' - it is in the ' + zo.room : '') + '.'; }
      return 'Delete every piece of malware in ' + s.zone + (zc ? ' · ' + left + ' left' : '') + '. Deleted malware stays deleted.' + (zc && BC.Combat.sug ? ' Suggested level ' + BC.Combat.sug(zc).lv + '.' : ''); }
    if (s.kind === 'fetch') return 'Find the ' + (s.icon || '') + ' ' + s.item + ' · ' + (SPOTNAME[s.at] || '') + '.';
    var nn = needOf(s), c = Math.min(counterFor(s.kind), nn);
    if (s.kind === 'trials') { var tn = TRIALS.filter(function (t) { return !(G.trials || {})[t.id]; }).map(function (t) { return t.name; });
      return 'Pass the Firewall Trials · ' + counterFor('trials') + '/' + s.n + (tn.length ? ' · still to do: ' + tn.join(', ') : ''); }
    var what = { packets: 'glowing data packets (round the school and grounds)', stations: 'ICT stations (the glowing cabinets in the classrooms)', citizens: 'pupils’ questions (pupils with a ? in the classrooms)', ctf: 'challenges on the real CTF board (notice board in the foyer)', eggs: 'Easter eggs hidden round the school and grounds', links: 'teachers: ask how their subject uses Digital Technology (💡)', gallery: 'paintings in Miss Brady’s Pixel Studio (2D Classroom)' }[s.kind] || s.kind;
    return (s.kind === 'links' ? 'Ask ' + s.n + ' ' : (s.kind === 'gallery' ? 'Paint ' : s.kind === 'citizens' ? 'Answer ' : s.kind === 'stations' ? 'Complete ' : s.kind === 'ctf' ? 'Solve ' : 'Find ') + nn + ' ') + what + ' · ' + c + '/' + nn;
  }
  function targetOf(Q) {
    var s = stepOf(Q); if (!s) return null;
    function near(list) { var b = null, bd = 1e9; list.forEach(function (o) { var d = Math.hypot(o.x - me.x, o.z - me.z) + Math.abs(o.y - me.y) * 3; if (d < bd) { bd = d; b = o; } }); return b ? [b.x, b.y, b.z] : null; }
    if (s.kind === 'race' && RACE) { var rg = RACE.rings[RACE.i]; return rg ? [rg.x, rg.gy, rg.z] : null; }
    if (s.kind === 'job') { var JJ2 = JB && JB.get(s.job), JF = JJ2 && JB.frame(JJ2), jo2 = JJ2 && JJ2.floor ? JJ2.size[3] / 2 + 0.7 : 0.9; return JF ? [JF.x + JF.nx * jo2, JF.y, JF.z + JF.nz * jo2] : null; }
    if (s.kind === 'collect') return near((COL[s.set] || []).filter(function (o) { return !colGot(s.set, o.i); }));
    if (s.kind === 'puzzle') { var pz = SPOT[s.at]; return pz ? [pz[0], pz[1], pz[2]] : null; }
    if (s.npc) { var n = npc(s.npc); return n ? [n.x, n.y, n.z] : null; }
    if (s.kind === 'custom') { var w = npc('wardrobe'); return w ? [w.x, w.y, w.z] : null; }
    if (s.kind === 'clear') { var zc = zoneOf(s.zone); if (!zc) return null; var en = BC.Combat.enemies().filter(function (e) { return e.zone === zc && e.alive && !e.t.minion; }); if (en.length) return near(en);
      if (zc.awaitBoss && zc.fam) { var zs = threatState(zc.id), zo = threatOf(zc.id); if (zs === 'file' && zo) return [zo.x, zo.y, zo.z]; if (zs === 'found' && zc.node) return [zc.node.x, zc.node.y, zc.node.z]; }   // (v446)
      return [zc.cx, W.groundAt(zc.cx, zc.cz), zc.cz]; }
    if (s.kind === 'reach' || s.kind === 'fetch') { var p = SPOT[s.spot || s.at]; return p ? [p[0], p[1], p[2]] : null; }
    if (s.kind === 'trials') return near(TRIALS.filter(function (t) { return !(G.trials || {})[t.id]; }));
    if (s.kind === 'packets') return near(SHARDS.filter(function (o) { return !G.packets[o.i]; }));
    if (s.kind === 'citizens') return near(PUPILS.filter(function (o) { return o.named && !G.citizens[o.id]; }));
    if (s.kind === 'stations') { var stL = openStations().filter(function (o) { return !(G.arcade[o.id] && G.arcade[o.id].done); }), stB = null, stD = 1e9;
      stL.forEach(function (o) { var d = Math.hypot(o.x - me.x, o.z - me.z) + Math.abs(o.y - me.y) * 3; if (d < stD) { stD = d; stB = o; } });
      if (stB && stB.corrupt && !stB.corrupt.dead) return [stB.corrupt.x, stB.corrupt.y, stB.corrupt.z];   // (v458: a station a glitch bot is corrupting will not start - the arrow goes to the bot to debug first)
      return stB ? [stB.x, stB.y, stB.z] : null; }
    if (s.kind === 'eggs') return near(EGGS.filter(function (o) { return !G.flags['egg_' + o.id]; }));
    if (s.kind === 'links') return near(NPCS.filter(function (o) { return S.SUBJECT_LINKS[o.id] && !G.flags['link_' + o.id]; }));
    if (s.kind === 'ctf') { var b = npc('board'); return b ? [b.x, b.y, b.z] : null; }
    if (s.kind === 'gallery') { var h = npc('hue'); return h ? [h.x, h.y, h.z] : null; }
    return null;
  }
  // (v230) the infected areas - the zones malware still holds. One can be tracked (from the map or the 🦠 button): the arrow and the
  //  marker then lead to it instead of the quest, until it's cleared - then on to the next nearest, until none are left
  // (v385) everything there is to do round the school, for the zones (js/zones.js): where each thing is, and whether it is done
  function sideQ(Q) { return !Q.job && !Q.main && (Q.side || /^Side quest/.test(Q.spec || '')); }
  function zoneItems() { if (!G) return []; var L = [], CZ = BC.Combat && BC.Combat.zones ? BC.Combat.zones() : [], l = lvl();
    CZ.forEach(function (z) { var al = z.secured ? 0 : BC.Combat.zoneAlive(z); L.push({ k: 'virus', id: z.id, name: z.name, x: z.cx, y: W.groundAt(z.cx, z.cz), z: z.cz, done: !!(z.secured || zoneCleared(z.id)),
      sub: z.secured || zoneCleared(z.id) ? 'Secured' : z.awaitBoss ? '👑 ' + (threatState(z.id) === 'found' ? 'Run the threat scan at its node' : 'Find its threat file in the school') + sugTxt(z) : al + ' malware left' + sugTxt(z) }); });
    THREATS.forEach(function (o) { var z = czone(o.zone), F = BC.Combat && BC.Combat.famous ? BC.Combat.famous(o.zone) : null; if (!z || !F || (!z.fam && !G.flags['thr_' + o.zone])) return;   // (v446)
      var got = !!G.flags['thr_' + o.zone] || !!z.secured, open = !!z.awaitBoss || got, OZ = BC.zones ? BC.zones.list.filter(function (q) { return q.out && q.inf && q.inf.indexOf(o.zone) >= 0; })[0] : null;
      L.push({ k: 'clue', id: o.zone, name: open ? 'Threat file: ' + F.nm + ' (' + F.yr + ')' : 'A threat file (clear ' + z.name + ' first)', x: o.x, y: o.y, z: o.z, done: got, zid: OZ ? OZ.id : null, secret: !open,
        sub: got ? (z.secured ? 'Read · ' + F.nm + ' deleted' : 'Read · now run the threat scan in ' + z.name) : open ? 'In the ' + o.room + ' · ' + storeyName(o.y) : 'Delete the malware in ' + z.name + ' first' }); });
    SCAFS.forEach(function (q) { L.push({ k: 'scaf', id: q.id, name: q.name + ' scaffold climb', x: q.x, y: q.gy, z: q.z, done: !!G.flags['scaf_' + q.id], sub: 'A data cache on the top deck' }); });
    SHARDS.forEach(function (o) { L.push({ k: 'packet', id: 'pk' + o.i, name: 'Data packet', x: o.x, y: o.y - 1.1, z: o.z, done: !!G.packets[o.i], sub: W.inFoot && W.inFoot(o.x, o.z) ? storeyName(o.y - 1.1) : 'Outside' }); });
    EGGS.forEach(function (e) { var f = !!G.flags['egg_' + e.id]; L.push({ k: 'egg', id: e.id, name: f ? e.name : 'A hidden Easter egg', x: e.x, y: e.y, z: e.z, done: f, sub: f ? 'Found' : 'Hidden somewhere in this zone - look for something odd', secret: !f }); });
    if (JB) JB.list().forEach(function (J) { if (!J.spot || !S.Q[J.qid]) return; var n = npc(J.id), st = jobState(J); if (!st && !jobFound(J.id)) return; L.push({ k: 'job', id: J.id, name: J.title, x: J.spot[0], y: J.spot[2], z: J.spot[1], done: st === 2,
      sub: (n ? n.name : '') + (st === 2 ? ' · done' : st === 1 ? ' · taken on' : done('p_arrive') ? ' · on offer' : ' · after you arrive'), q: J.qid, who: J.id }); });
    openStations().forEach(function (o) { L.push({ k: 'station', id: o.id, name: o.name, x: o.x, y: o.y, z: o.z, done: !!(G.arcade[o.id] && G.arcade[o.id].done), sub: 'ICT station' + (o.room ? ' · ' + o.room : '') }); });
    RELAYS.forEach(function (r) { var f = !!(G.relays && G.relays[r.id]); L.push({ k: 'relay', id: r.id, name: f ? r.name : 'A data relay', x: r.x, y: r.y, z: r.z, done: f, sub: f ? 'Found - fast travel from 📱 Phone › Travel' : 'Not found yet' }); });
    Object.keys(S.Q).forEach(function (k) { var Q = S.Q[k]; if (!sideQ(Q)) return; var gid = giverOf(Q); if (gid === 'pix' && !Q.zone) return;
      var st = G.q[Q.id], dn = done(Q.id), on = !!(st && st.started && !dn), of = !dn && !on && offerable(Q); if (!dn && !on && !of) return;
      var p = null, gn = npc(gid); if (Q.zone) { var gz = CZ.filter(function (z) { return z.name === Q.zone; })[0]; if (gz) p = [gz.cx, W.groundAt(gz.cx, gz.cz), gz.cz]; }
      if (!p && gn) p = [gn.x, gn.y, gn.z]; if (!p) return;
      L.push({ k: 'side', id: Q.id, name: Q.title, x: p[0], y: p[1], z: p[2], done: dn, sub: dn ? 'Done' : on ? hintOf(Q) : 'On offer from ' + (gn ? gn.name : 'someone'), q: Q.id, who: gid }); });
    return L; }
  // (following one: an infected area is tracked as before, a quest you are on is tracked, a job or a side quest not yet taken on leads to
  //  whoever gives it, and anything else - a packet, a climb, a station, a relay - is a point the guide arrow leads to)
  function zoneTrack(it) { if (!G || !it) return;
    if (it.k === 'virus') { trackZone(it.id); return; }
    if ((it.k === 'side' || it.k === 'job') && it.q && G.q[it.q] && G.q[it.q].started && !done(it.q)) { G.track = it.q; G.trackZone = null; G.guide = null; save(); hudT = 0; toast('📍 <b>' + esc(S.Q[it.q].title) + '</b><small>' + esc(hintOf(S.Q[it.q])) + '</small>', 4200); return; }
    if ((it.k === 'side' || it.k === 'job') && it.who) { var n = npc(it.who); if (n && staffOnly(n)) { toast('📱 <b>' + esc(n.name) + ' is in a staff area</b><small>Call them from 📱 Contacts to take the job on.</small>', 4200); return; } setGuide('p:' + it.who); return; }
    if (it.secret) return;
    var zn = BC.zones ? BC.zones.zoneOf(it.x, it.y, it.z) : null; G.zpt = { x: it.x, y: it.y, z: it.z, name: it.name, zone: zn ? zn.name : '' }; G.guide = 'z:' + it.k + ':' + it.id; G.trackZone = null; GW = null; save(); hudT = 0;
    toast('🧭 Guiding you to <b>' + esc(it.name) + '</b><small>' + esc(zn ? zn.name : '') + ' · follow the arrow at the top</small>', 3200); }
  function zonesLeft() { var Z = BC.Combat && BC.Combat.zones ? BC.Combat.zones() : []; return Z.filter(function (z) { return !z.secured; }); }
  function trackedZone() { if (!G || !G.trackZone) return null; var z = zonesLeft().filter(function (q) { return q.id === G.trackZone; })[0]; return z || null; }
  function nearestZone(x, z, not) { var b = null, bd = 1e9; zonesLeft().forEach(function (q) { if (q.id === not) return; var d = Math.hypot(q.cx - x, q.cz - z); if (d < bd) { bd = d; b = q; } }); return b; }
  function trackZone(id) { if (!G) return; G.trackZone = id || null; save(); hudT = 0;
    var z = trackedZone(); if (z) toast('🎯 Tracking <b>' + esc(z.name) + '</b><small>' + BC.Combat.zoneAlive(z) + ' malware left · follow the arrow, or the red pillar of light</small>', 3600); }
  // (v234) the guide: a department chosen at a sign or on the map - the arrow follows the corridors and the stairs there
  //  (BC.wayNext: the walking-distance fields of js/wayfind.js), and lets go when you arrive
  var GW = null, TGNOW = null;
  // (v378) or a person - 'p:<id>', chosen from the phone's Contacts: along the corridors to their department, then straight to them,
  //  with the stairs called out when they are on another storey; it lets go when you are standing with them
  // (v379) staff-only places - the offices, prep and resource rooms, the interview room: out of bounds to pupils, so the phone's
  //  Contacts never guides you into one (ask at Reception instead)
  function staffOnly(n) { return !!n && /Portora House · (Principal|Office)|Office\b|Resource Room|Prep Room|Interview Room|Staff|Technician|Store/i.test(n.room || ''); }
  // (v380) teleport from the phone's Contacts: you appear in front of the teacher, facing them - never into a staff area, nor into an
  //  area the malware still holds (they are not there till it is cleared), nor in the middle of a race
  function teleportTo(id) {
    var n = npc(id); if (!G || !n) return false;
    if (staffOnly(n)) { toast('🔒 <b>' + esc(n.name) + ' is in a staff area</b><small>Pupils can’t go there - ask at Reception.</small>', 3400); return false; }
    if (!npcVisible(n)) { toast('🦠 <b>' + esc(n.name) + '’s area is still infected</b><small>Clear the malware there first - they’ll be back once it’s safe.</small>', 3600); return false; }
    if (RACE) { toast('🏁 <b>Not in the middle of a race!</b>', 2600); return false; }
    var ry = n.ry0 != null ? n.ry0 : n.ry || 0, room = BC.roomAt ? BC.roomAt(n.x, n.y, n.z) : null;
    var p = spotNear(n.x + Math.sin(ry) * 1.5, n.z + Math.cos(ry) * 1.5, n.y, n.x, n.z, room, 3, 0.3) || spotNear(n.x, n.z, n.y, n.x, n.z, room, 3, 0.3); if (!p) { toast('Couldn’t find a clear spot by <b>' + esc(n.name) + '</b> - try 🧭 Find.', 3000); return false; }
    if (me.fly && BC.setFly) BC.setFly(false);
    sparkle(me.x, me.y + 1, me.z, 40); sfx('warp');
    me.x = p[0]; me.y = p[1] + 0.05; me.z = p[2]; me.vy = 0; me.yaw = Math.atan2(-(n.x - p[0]), -(n.z - p[2])); me.pitch = 0;
    sparkle(me.x, me.y + 1, me.z, 60); if (G.guide === 'p:' + id) { G.guide = null; GW = null; } save();
    toast('✨ Teleported to <b>' + esc(n.name) + '</b>', 2600); return true; }
  function guidePerson() { if (G && G.guide && /^z:/.test(G.guide)) return G.zpt ? { x: G.zpt.x, y: G.zpt.y, z: G.zpt.z, name: G.zpt.name, role: G.zpt.zone || '', point: true } : null;   // (v385: a thing in a zone)
    return G && G.guide && /^p:/.test(G.guide) ? npc(G.guide.slice(2)) : null; }
  function guideDept() { var P = guidePerson(); if (P) { var zp = BC.zoneAt ? BC.zoneAt(P.x, P.y, P.z) : null, dp = zp && zp.dept; return { id: G.guide, name: P.name, col: dp ? dp.col : '#0f9fa8', person: P, dept: dp }; }
    return G && G.guide && BC.deptById ? BC.deptById(G.guide) : null; }
  function guideStep() { var D = guideDept(); if (!D) { if (G && G.guide && /^[pz]:/.test(G.guide)) G.guide = null; GW = null; return null; }
    if (D.person && staffOnly(D.person)) { G.guide = null; GW = null; return null; }   // (never into a staff area - an old save's guide included)
    if (D.person) { var P = D.person, dh = Math.hypot(P.x - me.x, P.z - me.z), dy = P.y - me.y;
      if (dh < 2.6 && Math.abs(dy) < 1.6) { G.guide = null; GW = null; save(); toast('📍 <b>' + (P.point ? 'Here it is: ' : 'You’ve found ') + esc(P.name) + '</b><small>' + esc(P.role || '') + (P.point ? '' : ' · walk up and talk to them.') + '</small>', 3200); sfx('ach'); return null; }
      var wp = D.dept && BC.wayNext ? BC.wayNext(me.x, me.y, me.z, D.dept.id) : null;
      if (wp && !wp.arrived && dh > 6) { wp.D = D; GW = wp; return wp; }
      GW = { x: P.x, y: P.y, z: P.z, d: Math.hypot(dh, dy), straight: true, D: D, stairs: Math.abs(dy) > 2, up: dy > 0 }; return GW; }
    var w = BC.wayNext ? BC.wayNext(me.x, me.y, me.z, D.id) : null;
    if (w && w.arrived) { G.guide = null; GW = null; save(); toast('📍 <b>You’ve reached ' + esc(D.name) + '</b><small>The guide has switched off. Pick another place at any sign.</small>', 3200); sfx('ach'); return null; }
    if (!w) { var sp = BC.deptSpot(D.id, me.y); GW = sp ? { x: sp.x, y: sp.y, z: sp.z, d: Math.hypot(sp.x - me.x, sp.z - me.z), straight: true, D: D } : null; return GW; }
    w.D = D; GW = w; return w; }
  function finalTarget() { if (!G || RACE || !G.guide) return null; var P = guidePerson(); if (P) return [P.x, P.y, P.z];   // (v475: where the guide is taking you, the place itself)
    var D = guideDept(), sp = D && BC.deptSpot ? BC.deptSpot(D.id, me.y) : null; return sp ? [sp.x, sp.y, sp.z] : null; }
  function setGuide(id) { if (!G) return; G.guide = id || null; save(); GW = null; hudT = 0; var D = guideDept();
    if (D && D.person && staffOnly(D.person)) { G.guide = null; save(); toast('🔒 <b>' + esc(D.person.name) + ' is in a staff area</b><small>Pupils can’t go there - ask at Reception.</small>', 3400); return; }
    if (D && D.person) { toast('🧭 Guiding you to <b>' + esc(D.name) + '</b><small>Follow the arrow at the top.</small>', 3000); return; }
    if (D) toast('🧭 Guiding you to <b>' + esc(D.name) + '</b><small>Follow the arrow at the top - it keeps to the corridors and the stairs.</small>', 3400); }
  function target() { if (!G) return null; if (RACE) { var rg = RACE.rings[RACE.i]; if (rg) return [rg.x, rg.gy, rg.z]; } if (G.guide) { var gw = guideStep(); if (gw) return [gw.x, gw.y, gw.z]; } var tz = trackedZone(); if (tz) return zoneAim(tz) || [tz.cx, W.groundAt(tz.cx, tz.cz), tz.cz]; return targetOf(tracked()); }
  // (v456) a tracked area whose ordinary malware is all deleted: the arrow goes where the next step is - its threat file in the school, then
  //  its network node for the scan, then the famous one itself - not to the empty middle of the area (after one area was cleared the next
  //  was tracked, and if that one was waiting on its file the arrow left you standing in an empty field)
  function zoneAim(z) { if (!z || !z.awaitBoss || !z.fam) return null; var b = BC.Combat.zoneBoss(z); if (b) return [b.x, b.y, b.z];
    var st = threatState(z.id), o = threatOf(z.id); if (st === 'file' && o) return [o.x, o.y, o.z]; if (st === 'found' && z.node) return [z.node.x, z.node.y, z.node.z]; return null; }
  function pendingAll(id) { if (!G) return []; return activeQuests().filter(function (Q) { var s = stepOf(Q); return s && s.npc === id; }); }
  function pendingFor(id) { if (!G) return null; var list = activeQuests(); for (var i = 0; i < list.length; i++) { var s = stepOf(list[i]); if (s && s.npc === id) return list[i]; } return null; }
  function npcVisible(n) { if (n.kind === 'pupil' && !n.named) return false;   // (only pupils named from the CTF's list)
    if (n.kind !== 'boss' && !n.object && BC.zoneHeld && BC.zoneHeld(n.x, n.z, 12)) return false;   // (v307: nobody stands about in an area the malware still holds - they come back when it is cleared)
    if (!G) return true; var fb = G.q && G.q.f_boss, beat = !!(fb && (fb.done || fb.s >= 2)); if (n.id === 'glitch') return !beat && done('f_climb'); if (n.id === 'ada') return beat;   /* (v457: ADA appears as soon as THE GLITCH is beaten - the finale's last step is talking to her, and she had only come once the finale was over, so it could never end) */ if (n.id === 'bandit' || n.id === 'proxy') return done('c_cipher'); if (n.vis) return !!n.vis({ G: G, done: done, qs: qs, day: BC.day }); return true; }
  function npc(id) { return NPCS.filter(function (n) { return n.id === id; })[0]; }

  // ---------------- sounds (the mini-games' tiny synth) ----------------
  if (!BC.Audio) BC.Audio = (function () {
    var ctx = null;
    function ac() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; }
    function tone(f, d, type, vol, slide, delay) { var c = ac(); if (!c) return; var t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
      g.gain.setValueAtTime(vol || 0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.02); }
    var lib = { click: function () { tone(660, 0.05, 'square', 0.04); }, good: function () { tone(660, 0.1, 'triangle', 0.12); tone(990, 0.16, 'triangle', 0.12, 0, 0.08); },
      bad: function () { tone(220, 0.22, 'sawtooth', 0.07, 140); }, win: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.22, 'triangle', 0.12, 0, i * 0.1); }); },
      coin: function () { tone(988, 0.07, 'square', 0.06); tone(1319, 0.18, 'square', 0.06, 0, 0.06); }, jump: function () { tone(300, 0.15, 'sine', 0.08, 600); },
      hit: function () { tone(140, 0.12, 'square', 0.1, 60); tone(880, 0.2, 'triangle', 0.1, 1760, 0.05); }, talk: function () { tone(440 + Math.random() * 200, 0.04, 'square', 0.025); },
      quest: function () { [392, 523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.3, 'triangle', 0.1, 0, i * 0.09); }); },
      warp: function () { tone(260, 0.4, 'sine', 0.08, 1300); tone(520, 0.35, 'triangle', 0.05, 2600, 0.06); },
      spell: function () { [784, 988, 1175, 1568, 1976, 2349].forEach(function (f, i) { tone(f, 0.22, 'triangle', 0.06, 0, i * 0.05); }); tone(196, 0.6, 'sine', 0.07, 392); },
      glitch: function () { for (var i = 0; i < 6; i++) tone(80 + Math.random() * 900, 0.06, 'sawtooth', 0.05, 0, i * 0.05); }, splash: function () { tone(400, 0.4, 'sine', 0.1, 80); }, ach: function () { [523.3, 659.3, 784, 1046.5].forEach(function (f, i) { tone(f, 0.22 + i * 0.05, 'triangle', 0.075, 0, i * 0.085); }); tone(1568, 0.5, 'sine', 0.03, 0, 0.36); }, title: function () { tone(55, 6.5, 'sine', 0.12); [[220, 0.2], [277.2, 0.9], [329.6, 1.6], [440, 2.3], [554.4, 3.1]].forEach(function (q) { tone(q[0], 6.2 - q[1], 'triangle', 0.045, 0, q[1]); }); [880, 1108.7, 1318.5, 1760].forEach(function (f, i) { tone(f, 1.6, 'sine', 0.03, 0, 3.4 + i * 0.22); }); }, rise: function () { tone(55, 0.7, 'sawtooth', 0.05, 150); tone(140, 0.5, 'triangle', 0.05, 520, 0.35); tone(980, 0.25, 'sine', 0.04, 1500, 0.8); }, boing: function () { tone(180, 0.35, 'sine', 0.14, 720); } };
    return { play: function (n) { if (lib[n]) try { lib[n](); } catch (e) { } }, set: function () { }, unlock: ac };
  })();
  function sfx(n) { if (BC.Audio) BC.Audio.play(n); }
  BC.qbankNow = function () { return (BC.QBANK || []).filter(function (q) { return !q.unit4 || (G && G.unlocked >= 6) || u4(); }); };

  // ---------------- dialogue with speakers (the story's lines: [speaker, html]; 'fx' lines are effects) ----------------
  function speaker(id) {
    if (id && typeof id === 'object') return { name: id.name, role: id.role || 'Pupil' };
    if (id === 'me') return { name: 'You', role: 'Cyber Cadet', id: 'me' };
    if (id === 'pix') return { name: 'PIXEL', role: 'Your drone companion', id: 'pix' };
    var n = npc(id); if (n) return { name: n.name, role: n.role, id: n.id };
    var d = (S.NPCS || []).filter(function (x) { return x.id === id; })[0]; return d ? { name: d.name, role: d.role } : { name: String(id), role: '' };
  }
  function fx(kind) {
    if (kind === 'flicker') { sfx('glitch'); var f = el('div', { style: 'position:fixed;inset:0;z-index:19;background:#fff;opacity:.85;pointer-events:none;transition:opacity .9s' }); setTimeout(function () { f.style.opacity = 0; }, 60); setTimeout(function () { f.remove(); }, 1000); }
    else if (kind === 'pixel') { G.flags.pixel = 1; sfx('win'); toast('🛸 <b>PIXEL</b> has joined you - your drone companion.'); }
    else if (kind === 'restore') { sfx('quest'); banner('ADA restored', 'The school’s systems are coming back online'); }
    else if (kind === 'confetti') { sfx('win'); toast('🎉🎉🎉'); }
    else if (kind === 'cast') castSpell(CUR_SPELL && CUR_SPELL.spell, CUR_SPELL && CUR_SPELL.what);
  }
  var HERE = [
    [/Hub-Bot in the middle of the STEAM Block runs our network\./, 'Hub-Bot runs our network from the ICT Hub - a cupboard of server cabinets on the ground floor.'],
    [/from the server racks by the STEAM Block/, 'from the server cabinets in an ICT Hub']];
  function here(t) { HERE.forEach(function (h) { t = t.replace(h[0], h[1]); }); return BC.cadetText ? BC.cadetText(t) : t; }
  async function dialog(lines, choices) {
    var r = 0, shown = lines.filter(function (l) { return l[0] !== 'fx'; }).length, k = 0;
    for (var i = 0; i < lines.length; i++) { var L0 = lines[i];
      if (L0[0] === 'fx') { fx(L0[1]); continue; }
      k++; r = await talkBox(speaker(L0[0]), here(L0[1]), k === shown ? choices : null); }
    return r;
  }
  // (v272) a quest's talk: lines can depend on what you chose before ([who, text, {f: flag, v: value or [values], not: true}]); a talk can
  //  end in a choice (remembered in s.flag, with s.reply[i] said after choice i), or in a question to get right (s.quiz: the right
  //  choice; s.wrong: said when it is not - and the step is not done)
  function sayOK(L) { var c = L[2]; if (!c || typeof c !== 'object' || Array.isArray(c)) return true; var v = G.flags[c.f], ok = Array.isArray(c.v) ? c.v.indexOf(v) >= 0 : c.v === undefined ? !!v : v === c.v; return c.not ? !ok : ok; }
  function sayOf(a) { return (a || []).filter(sayOK).map(function (L) { return [L[0], L[1]]; }); }
  async function talkStep(Q, s) {
    // (v480) if you have chosen your look already, Mr Butler sees it rather than sending you to the mirror - and goes straight on
    var lk = s.lookedSay && G.flags && G.flags.looked, s0 = qs(Q.id).s;
    var r = await dialog(sayOf(lk ? s.say.slice(0, -1).concat([s.lookedSay]) : s.say), s.choices || null);
    if (s.quiz !== undefined) { if (r !== s.quiz) { sfx('bad'); await dialog(sayOf(s.wrong || [[s.npc, 'Not quite. Think it through and talk to me again.']])); return false; } sfx('good'); }
    if (s.set) Object.keys(s.set).forEach(function (k) { G.flags[k] = s.set[k]; });
    if (s.flag) { G.flags[s.flag] = r; if (s.reply && s.reply[r]) await dialog(sayOf(s.reply[r])); }
    else if (s.quiz !== undefined && s.right) await dialog(sayOf(s.right));
    advanceQ(Q);
    if (lk && !done(Q.id) && qs(Q.id).s > s0 + 1) { var nx = stepOf(Q); if (nx && nx.kind === 'talk' && nx.npc === s.npc) return talkStep(Q, nx); }
    return true;
  }
  function stepOK(st) { var c = st && st.when; if (!c) return true; return sayOK([0, 0, c]); }
  function gameIntro(g) {
    return ({ binary: 'Ready to relabel the containers?', hex: 'Here are the manifests - ready?', ascii: 'Shall we decode the signal?', bitmap: 'Ready to restore the paintings?', sound: 'Let’s fix that sound. Ready?', compress: 'Ready to squeeze some files?', boss: 'This is it, Cadet. Ready?' })[g] || 'Ready to give it a go?';
  }
  async function playGame(g) { if (!BC.Games || !BC.Games[g]) { toast('This activity is missing.'); return false; } busy++; try { return !!(await BC.Games[g]()); } finally { busy--; } }

  // ---------------- people and things of the story, placed in the real school ----------------
  // (the teachers stand in their own departments' rooms; the rest of Byte City's cast where they fit in the new school)
  var SR = (BC.SCHOOL && BC.SCHOOL.rooms) || [], SPOT = {}, SPOTNAME = {}, STATIONS = [], EGGS = [], PUPIL_Q = 0, THREATS = [];
  // (v446) the threat files: for each infected area's famous malware (js/combat.js FAMOUS), a file on it in a classroom - one of the
  //  room's computers showing it, or a poster on its noticeboard - and how to beat it. [area, room, storey, a pc or a board, the defence]
  var THREAT_AT = [
    ['Front Lawns', 'English Classroom', 0, 'pc', 'Do not open attachments you were not expecting, and keep macros switched off in Word.'],
    ['Lower Lawns', 'Computer Graphics', 4.15, 'pc', 'Install security updates (patches) as soon as they come out - Microsoft had already fixed the flaw Sasser used.'],
    ['West Lawn', 'Business Studies', 4.15, 'pc', 'Anti-malware software - and two-factor authentication, so a stolen password on its own is not enough.'],
    ['The Drive', 'Maths Classroom', 0, 'board', 'Patch servers, and use a firewall to block every port that does not need to be open.'],
    ['Bus Drop-off', 'History Classroom', 4.15, 'board', 'Keep web servers patched - and firewalls and traffic filtering keep a DDoS flood out.'],
    ['Lough Shore Lawns', 'ICT Classroom', 0, 'board', 'Strong passwords and patched systems - the worm guessed weak passwords and used known bugs.'],
    ['Boat Club Shore', 'Languages Classroom', 0, 'pc', 'Never open an attachment just because the email is nice to you - check who sent it and what kind of file it really is.'],
    ['Eisenhower Fields', 'Sixth Form Annex', 4.15, 'pc', 'Email filtering and anti-virus software - and never open zip files from people you do not know.'],
    ['The Top Field', 'Physics Classroom', 0, 'board', 'Be suspicious of shocking headlines with a link or an attachment - that is social engineering.'],
    ['The Back Field', 'ICT Classroom', 4.15, 'pc', 'Patch servers and keep anti-virus up to date - Nimda used every route in that it could find.'],
    ['Rugby Pitches', 'Dining Room', 0, 'board', 'Long, strong passwords that are on no list, accounts that lock after a few wrong guesses, and USB autorun turned off.'],
    ['Shore Meadow', 'Learning Support Classroom', 4.15, 'pc', 'Regular backups kept offline - then you never need to pay.'],
    ['Castle Road Meadow', 'Biology Classroom', 0, 'board', 'Install updates - the fix was out two months before WannaCry struck - and keep offline backups.'],
    ['1st XV Pitch', 'Systems and Design', 0, 'pc', 'Change the default password on every device - cameras and routers too.'],
    ['Castle Shore', 'Chemistry Classroom', 0, 'board', 'Never plug in a USB stick you found, and keep critical systems cut off from other networks and watched.']];
  function srName(x, y, z) {   // the room schedule's name for the room a point is in (its label nearest, among the rooms whose extent holds it)
    var best = null, bd = 1e9; SR.forEach(function (r) { var b = r[4]; if (!b || Math.abs(r[2] - y) > 1.2 || x < b[0] || x > b[2] || z < b[1] || z > b[3]) return; var d = Math.hypot(r[0] - x, r[1] - z); if (d < bd) { bd = d; best = r[3]; } }); return best; }
  function roomsNamed(name, y) { return SR.filter(function (r) { return r[3] === name && (y == null || Math.abs(r[2] - y) < 0.5); }); }
  function fitRoomNear(x, y, z, name) { var best = null, bd = 5;
    // (the fitted room of that name first - a room's label can stand well away from the middle of a big room, so up to 14 m)
    if (name) { var bn = 14; (W.rooms || []).forEach(function (r) { var d = Math.hypot(r.x - x, r.z - z); if (r.front && r.desk && r.name === name && Math.abs(r.y - y) < 0.5 && d < bn && !USED_FIT[r.x + ',' + r.z]) { bn = d; best = r; } }); if (best) { USED_FIT[best.x + ',' + best.z] = 1; return best; } }
    (W.rooms || []).forEach(function (r) { var d = Math.hypot(r.x - x, r.z - z); if (r.front && Math.abs(r.y - y) < 0.5 && d < bd) { bd = d; best = r; } }); return best; }
  var USED_FIT = {};
  // (every teacher in a classroom of their own subject, at the teacher's desk. The drawings have no Geography classroom - only its
  //  resource room - so the three geographers teach in the humanities' History classrooms beside it; Mr Johnston teaches Technology in
  //  Systems and Design, Mr Glass Digital Technology in the ground-floor ICT Classroom, Mr Gallagher Economics in the Classroom)
  var PLACE = { mrb: ['ICT Classroom', 4.15], cipher: ['ICT Classroom', 0], sampla: ['Music Classroom'], hue: ['2D Classroom'], ohm: ['Manufacture Room'], zip: ['Business Studies'],
    chip: ['Physics Classroom'], mag: ['Chemistry Classroom'], patch: ['Biology Classroom'], hogg: ['Biology Classroom'], tcp: ['English Classroom'], penny: ['English Classroom'], dot: ['Maths Classroom'],
    hexer: ['Maths Classroom'], loop: ['Maths Classroom'], rhea: ['History Classroom'], nimbus: ['History Classroom'], morse: ['Languages Classroom'], judge: ['History Classroom'],
    dpo: ['History Classroom'], dojo: ['PE Classroom'], val: ['Physics Classroom'], trace: ['English Resource Room', 0, 'English Classroom'], reed: ['Geography Resource Room', 4.15, 'History Classroom', 1], kernel: ['Systems and Design'] };   // (v237: each in their own department - the library, geography's own room, business)
  var USED_ROOM = {};
  function roomSpot(name, y, alt, off) {   // a free spot in the named room (the next of that name not yet used by a teacher)
    var list = roomsNamed(name, y); if (!list.length && alt) list = roomsNamed(alt, y); if (!list.length) return null;
    var r = list.filter(function (q) { return !USED_ROOM[q.join()]; })[0] || list[0]; USED_ROOM[r.join()] = 1;
    var fr = fitRoomNear(r[0], r[2], r[1], off ? null : name), room = BC.roomAt ? BC.roomAt(r[0], r[2], r[1]) : null, p = null, ry = 0;
    if (fr && fr.desk && !off) { var il = Math.hypot(fr.inn[0], fr.inn[1]) || 1, ix = fr.inn[0] / il, iz = fr.inn[1] / il;   // (at the teacher's desk: in the chair's place behind it, facing the class)
      var bx = fr.desk[0] - ix * 0.8, bz = fr.desk[1] - iz * 0.8, droom = BC.roomAt ? BC.roomAt(bx, r[2], bz) : room;   // (seen from the desk's own room - the label can stand behind a screen)
      p = spotNear(bx, bz, r[2], fr.desk[0] + ix * 0.6, fr.desk[1] + iz * 0.6, droom || room, 1.4, 0.25); ry = Math.atan2(ix, iz); }
    if (!p && fr && !off) { var fx0 = fr.front[0] + fr.inn[0] * 1.25 + fr.side[0] * 1.5, fz0 = fr.front[1] + fr.inn[1] * 1.25 + fr.side[1] * 1.5; p = spotNear(fx0, fz0, r[2], r[0], r[1], room, 4.5); ry = Math.atan2(fr.inn[0], fr.inn[1]); }
    if (!p) { var ox = off ? Math.sin(off) * 2.2 : 0, oz = off ? Math.cos(off) * 2.2 : 0; p = spotNear(r[0] + ox, r[1] + oz, r[2], r[0], r[1], room, 6); if (p) ry = Math.atan2(r[0] - p[0], r[1] - p[2]); }
    // (v268: a teacher must end up in the room they teach in - the fitted room found for a label can be the one next door (Mr Sloane
    //  had been put in the Fitness Room, Mr McDevitt in the corridor outside the Manufacture Room): where the room schedule names the
    //  room the spot is in, it must be theirs; where it gives the room no extent, the spot must be in the same room as its label)
    var BXS = SR.filter(function (q) { return (q[3] === r[3] || (alt && q[3] === alt)) && q[4] && Math.abs(q[2] - r[2]) < 0.5; }).map(function (q) { return q[4]; });
    function rightRoom(q) { if (!q) return false; var nm = srName(q[0], q[1], q[2]), ok = nm === r[3] || (alt && nm === alt);
      if (nm && !ok) return false; if (BXS.length && !BXS.some(function (b) { return q[0] > b[0] + 0.3 && q[0] < b[2] - 0.3 && q[2] > b[1] + 0.3 && q[2] < b[3] - 0.3; })) return false;   // (within the schedule's extent for a room of that name, where it gives one)
      if (nm) return true; return !BC.roomAt || !room || BC.roomAt(q[0], q[1] + 0.1, q[2]) === room; }
    if (BXS.length && !(r[0] > BXS[0][0] && r[0] < BXS[0][2] && r[1] > BXS[0][1] && r[1] < BXS[0][3])) {   // (a label standing outside its room's extent: look round the middle of the room instead)
      var bm = BXS[0]; r = [(bm[0] + bm[2]) / 2, (bm[1] + bm[3]) / 2, r[2], r[3], r[4]]; room = BC.roomAt ? BC.roomAt(r[0], r[2], r[1]) : room; }
    if (p && !rightRoom(p)) { var p2 = null;
      for (var tries = 0; tries < 3 && !p2; tries++) { var cand = spotNear(r[0], r[1], r[2], r[0], r[1], room, 4 + tries * 2.5, 0.35); if (rightRoom(cand)) p2 = cand; }
      if (p2) { p = p2; ry = Math.atan2(r[0] - p[0], r[1] - p[2]); if (fr && fr.inn) ry = Math.atan2(fr.inn[0], fr.inn[1]); } }
    if (!p) p = [r[0], floorAt(r[0], r[1], r[2] + 0.3), r[1]];
    return { p: take(p), ry: ry, room: name, inside: true };
  }
  function newStaffLook(s, si) {   // (v376) a robot of their own for each teacher from the staff list: body, colours, eyes and hat spread by a hash of their id
    var O = BC.Char && BC.Char.OPTIONS; if (!O) return null; var h = 0; String(s.id + s.name).split('').forEach(function (ch) { h = (h * 131 + ch.charCodeAt(0)) % 1000003; });
    var fem = /^(Mrs|Miss|Ms)\b/.test(s.name), B = ['bot', 'mech', 'bot', 'cube', 'mech', 'bot', 'rover', 'mech'], C1 = ['#34495e', '#6c5ce7', '#2d3436', '#8e44ad', '#16a085', '#7f8c8d', '#c0392b', '#2980b9', '#d35400', '#27ae60', '#b33771', '#596275'];
    var H = fem ? ['none', 'bun', 'none', 'bun', 'headphones', 'none'] : ['none', 'quiff', 'none', 'cap', 'none', 'spikes'];
    return { body: B[(h + si) % B.length], eyes: O.eyes[(h >> 3) % O.eyes.length].id, hat: H[(h >> 5) % H.length], back: 'none', pattern: (h >> 7) % 2 ? 'stripes' : 'none',
      iris: O.irises[(h >> 9) % O.irises.length], c1: C1[(h >> 2) % C1.length], c2: '#dfe6e9', c3: '#2d3436', scale: 0.88 + ((h >> 4) % 6) * 0.02, slim: (h >> 6) % 4 === 0 }; }
  function phSpot(q) {   // (v376) a place by an office in Portora House (data/ph_rooms.js: x, z, storey), clear of its furniture
    var room = BC.roomAt ? BC.roomAt(q[0], q[2], q[1]) : null, p = spotNear(q[0], q[1], q[2], q[0], q[1], room, 3.5, 0.3) || spotNear(q[0], q[1], q[2], q[0], q[1], null, 5, 0.3);
    if (!p) return null; var best = 0, ry = 0;   // (facing the most open way across the room - towards its middle and its door - not the wall behind)
    for (var k = 0; k < 16; k++) { var a = k / 16 * 6.283, d = 0.4; while (d < 5 && !wallBetween(p[0], p[2], p[0] + Math.sin(a) * d, p[2] + Math.cos(a) * d, p[1] + 1.2)) d += 0.3; if (d > best) { best = d; ry = a; } }
    return { p: take(p), ry: ry, room: q[3] ? 'Portora House · ' + q[3] : 'Portora House', inside: true }; }
  function outside(x, z) { return { p: take([x, floorAt(x, z, W.groundAt(x, z) + 1.5), z]), ry: 0, room: '', inside: false }; }
  function placeStory() {
    // where the story's places are in the real school
    // the foyer: the open hall west of the General Office, whose hatch is reception (the visitor entrance's doors open into it from the south)
    var recL = W.labels.filter(function (l) { return /General Office/.test(l[4] || '') && l[2] < 1; })[0];
    var foyer = recL ? [recL[0] - 9.5, recL[1] - 1.5] : roomsNamed('Foyer and Display', 0)[0];
    function rp(name, y, label) { var r = roomsNamed(name, y)[0]; if (!r) return; var room = BC.roomAt ? BC.roomAt(r[0], r[2], r[1]) : null, p = spotNear(r[0], r[1], r[2], r[0], r[1], room, 6, 0.3) || [r[0], floorAt(r[0], r[1], r[2] + 0.3), r[1]]; return { p: p, label: label }; }
    var CS = BC.ESTATE_SITES && BC.ESTATE_SITES.castle;
    var sp = {
      academy: foyer ? { p: [foyer[0], 0, foyer[1]], label: 'reception, inside the visitor entrance' } : null,
      recycle: rp('Kitchen', 0, 'by the bins in the Kitchen behind the Dining Room'), softshop: rp('Technician\'s Room', 0, 'in the Technician’s Room'),
      bank: rp('General Office', 0, 'in the General Office (reception)'), sports: (function () { var d = roomsNamed('Dining Room', 0)[0], room = d && BC.roomAt ? BC.roomAt(d[0], 0, d[1]) : null, p = d ? spotNear(-51.5, -91.7, 0, -51.5, -91.7, room, 3, 0.4) : null; return p ? { p: take(p), label: 'by the Dining Room’s glass wall over the Sports Hall' } : null; })(),
      servers: (function () { var k = RACKS.filter(function (q) { return Math.abs(q.y) < 1; })[1] || RACKS[0]; if (!k) return null; return { p: [k.front[0], k.front[1], k.front[2]], label: 'at the server cabinets in the ICT Hub (' + storey(k.y) + ')' }; })(),
      lab: rp('ICT Classroom', 4.15, 'in the ICT Classroom on Level 01'), library: rp('Sixth Form Annex', 4.15, 'in the Sixth Form Annex (the study library)'),
      solarfarm: { p: [-12, W.groundAt(-12, 38) + 0.1, 38], label: 'on the lawn in front of the school' }, pitches: { p: [-70.83, W.groundAt(-70.83, -472.91) + 0.1, -472.91], label: 'by the rugby pitches, beside the clubhouse on Castle Lane' },
      gate: { p: [-30.06, W.groundAt(-30.06, 181.47) + 0.1, 181.47], label: 'at the main gates, at the end of the drive' },
      towerTop: CS && BOSS ? { p: [BOSS.x - 3, BOSS.y, BOSS.z], label: 'the top of Portora Castle' } : null };
    Object.keys(sp).forEach(function (k) { if (sp[k]) { SPOT[k] = sp[k].p; SPOTNAME[k] = sp[k].label; } });
    // the story's cast who are not teachers
    var EXTRA = { unit7: ['Manufacture Room', null, 2.1], bandit: ['Interview Room'], pete: ['Dining Room', null, 1.2], owen: ['Reprographics'], sorter: ['Kitchen'],
      yt1: ['Chill-Out Room'], yt2: ['Sixth Form Annex', null, 2.6], yt3: ['Computer Graphics', null, 3.7], shop: ['Dining Room', null, 4.4] };
    var info0 = function (id) { return (S.NPCS || []).filter(function (x) { return x.id === id; })[0]; };
    function add(id, at, kind) { var d = info0(id); if (!d || !at) return; NPCS.push({ id: id, kind: kind || 'story', name: d.name, role: d.role, look: d.look || {}, idle: d.idle || [], x: at.p[0], y: at.p[1], z: at.p[2], ry: at.ry, ry0: at.ry, seed: Math.random() * 10, room: at.room, inside: at.inside, object: !!d.object }); }
    Object.keys(EXTRA).forEach(function (id) { var e = EXTRA[id]; USED_ROOM = {}; add(id, roomSpot(e[0], e[1], null, e[2])); });
    // (the foyer's notice board, kiosk and wardrobe mirror stand back to its walls - a solid stretch, clear of doorways and openings -
    //  facing into the foyer, the nearest first)
    function wallC(x, z, yh) { var L2 = RP.nearAll(x, z, 0.05); for (var k = 0; k < L2.length; k++) { var c = L2[k]; if ((c.kind !== 1 && c.kind !== 2) || yh < c.y0 || yh > c.y1) continue; var l = W.cols.local(c, x, z); if (Math.abs(l[0]) <= c.hw + 0.02 && Math.abs(l[1]) <= c.hd + 0.02) return c; } return null; }
    function wallSpotNear(cx, cz, y, room, R, wallOnly, nm) { var SA = wallOnly ? wallAt : solidAt;   // (nm: only a spot in the room of that name)   // (v303 wallOnly: a screen or a noticeboard hangs on a solid wall, never on glass)
      var DL = (W.doors && W.doors.list) || [], best = null, cx0 = cx, cz0 = cz;
      for (var k = 0; k < 48; k++) { cx = cx0; cz = cz0; var t = k * Math.PI / 24, n = [Math.sin(t), Math.cos(t)], tg = [n[1], -n[0]], f = -1;
        for (var q = 0.8; q < R; q += 0.05) if (solidAt(cx + n[0] * q, cz + n[1] * q, y + 1.0)) { f = q; break; }
        if (f < 0 || !SA(cx + n[0] * f, cz + n[1] * f, y + 1.0)) continue; var fd = f;
        // (v270: squared to the wall it meets - its face's own normal, not the ray's - so it stands in line with the room's desks and
        //  units round the walls, not skewed across a corner)
        var wc = wallC(cx + n[0] * f, cz + n[1] * f, y + 1.0); if (wc) { var wn = wc.hw >= wc.hd ? [wc.sa, wc.ca] : [wc.ca, -wc.sa]; if (wn[0] * n[0] + wn[1] * n[1] < 0) wn = [-wn[0], -wn[1]];
          if (wn[0] * n[0] + wn[1] * n[1] > 0.6) { var hx = cx + n[0] * f, hz = cz + n[1] * f; n = wn; tg = [n[1], -n[0]]; f = 0; for (var q2 = -0.6; q2 < 0.6; q2 += 0.02) if (SA(hx - n[0] * q2, hz - n[1] * q2, y + 1.0)) f = q2; cx = hx - n[0] * (f + 0.02); cz = hz - n[1] * (f + 0.02); f = 0; } }
        var px = cx + n[0] * (f - 0.33), pz = cz + n[1] * (f - 0.33);
        if ([-0.8, -0.4, 0, 0.4, 0.8].some(function (o) { return !SA(px + n[0] * 0.5 + tg[0] * o, pz + n[1] * 0.5 + tg[1] * o, y + 1.0); })) { cx = cx0; cz = cz0; continue; }
        // (its desk's footprint and the floor in front of it clear of the room's own furniture)
        if ([-0.55, 0, 0.55].some(function (o) { return [0, 0.3, 0.75].some(function (dp) { var qx = px + tg[0] * o - n[0] * dp, qz = pz + tg[1] * o - n[1] * dp;
            return RP.nearAll(qx, qz, 0.05).some(function (c) { if (c.kind !== 7 || c.game || c.y1 <= y + 0.1 || c.y0 >= y + 1.8) return false; var l = W.cols.local(c, qx, qz); return Math.abs(l[0]) <= c.hw + 0.05 && Math.abs(l[1]) <= c.hd + 0.05; }); }); })) { cx = cx0; cz = cz0; continue; }
        if (DL.some(function (d) { return Math.abs(d.y - y) < 1 && Math.hypot(d.x - px, d.z - pz) < 1.6 + d.len / 2; }) || openingNear(px, pz, y, n, tg)) continue;
        if (TAKEN.some(function (o) { return Math.abs(o[1] - y) < 1 && Math.hypot(o[0] - px, o[2] - pz) < 1.8; })) continue;
        if (!standOK(px, pz, y, room, 0.35)) continue;
        if (nm && BC.roomAt && BC.roomAt(px, y + 0.3, pz) !== nm) continue;
        if (!best || fd < best.f) best = { f: fd, p: [px, floorAt(px, pz, y + 0.3), pz], ry: Math.atan2(-n[0], -n[1]) }; }
      cx = cx0; cz = cz0;
      return best; }
    // (v181: the foyer's one solid wall is its north wall - the two stores' south wall, z -42.74, x -52.2 to -42.8, no doors (Level 00
    //  plan): the notice boards hang on it, the wardrobe mirror and the kiosk stand against it at either end)
    var FW = { wardrobe: -51.4, board: -47.4, kiosk: -43.6 }, fwz = -42.74;
    if (foyer && solidAt(-47.4, fwz - 0.12, 1.2) && solidAt(-51.4, fwz - 0.12, 1.2) && solidAt(-43.6, fwz - 0.12, 1.2) && !solidAt(-47.4, fwz + 0.25, 1.2)) {
      Object.keys(FW).forEach(function (id) { var px = FW[id], pz = fwz + 0.33; add(id, { p: take([px, floorAt(px, pz, 0.3), pz]), ry: 0, room: 'Foyer', inside: true }, 'object'); var o = NPCS[NPCS.length - 1]; if (o && o.id === id) o.wall = true; });
      foyer = null; }
    if (foyer) { ['board', 'kiosk', 'wardrobe'].forEach(function (id) { var room = BC.roomAt ? BC.roomAt(foyer[0], 0, foyer[1]) : null, w = wallSpotNear(foyer[0], foyer[1], 0, room, 9);
      if (w) add(id, { p: take(w.p), ry: w.ry, room: 'Foyer', inside: true }, 'object');
      else { var p = spotNear(foyer[0], foyer[1], 0, foyer[0], foyer[1], room, 6, 0.5); if (p) add(id, { p: take(p), ry: Math.atan2(foyer[0] - p[0], foyer[1] - p[2]), room: 'Foyer', inside: true }, 'object'); } }); }
    var court = RELAYS.filter(function (r) { return r.id === 'court'; })[0]; if (court) add('warden', outside(court.x + 3, court.z - 2.5));
    if (BOSS) { add('glitch', { p: [BOSS.x, BOSS.y, BOSS.z], ry: BOSS.ry, room: 'top of Portora Castle', inside: false }, 'boss'); add('ada', { p: [BOSS.x - 1.5, BOSS.y, BOSS.z + 1.2], ry: -Math.PI / 2, room: 'top of Portora Castle', inside: false }); }
    // the ICT stations: an arcade cabinet each, in the classrooms
    var rooms = (W.rooms || []).filter(function (r) { return r.front && /class|ict|art/.test(r.cls) && !offLimits(r.x, r.y, r.z) && !/Store|Tank|Plant|Boiler|Switch|Ref\./.test(r.name || '') && !(r.x > -38 && r.x < 21 && r.z > -32.6 && r.z < -4); });   // (the new build's classrooms: not Portora House)
    // (a cabinet goes in the room its station names where there is one - the Sixth Form Annex for the AS ones, the ICT rooms for the
    //  Year 12 programming ones, the PE classroom down at Level B1 for health and safety - otherwise in the next classroom round;
    //  several to a room stand side by side along its back wall)
    var inRoom = {};
    WALLSPOT = wallSpotNear;   // (v484: for spreadQuests)
    function roomByName(nm) { var c = []; SR.forEach(function (q) { if (q[3] !== nm) return; var b = q[4], f = null, bd = 1e9;   // (the fitted room inside the schedule's extent for it, nearest its label)
        (W.rooms || []).forEach(function (r) { if (!r.front || Math.abs(r.y - q[2]) > 0.5) return; var inb = b && r.x > b[0] && r.x < b[2] && r.z > b[1] && r.z < b[3], d = Math.hypot(r.x - q[0], r.z - q[1]); if ((inb || d < 6) && d < bd) { bd = d; f = r; } });
        if (f && c.indexOf(f) < 0) c.push(f); }); return c; }
    (S.STATIONS || []).forEach(function (st, i) {
      // (its named room first - each of that name in turn - then the classrooms round the school, until one has a free stretch of wall)
      var cand = st[6] ? roomByName(st[6]) : [], order = [], r = null, p = null;
      if (cand.length) { var c0 = (inRoom[st[6]] || 0); for (var q = 0; q < cand.length; q++) order.push(cand[(c0 + q) % cand.length]); inRoom[st[6]] = c0 + 1; }
      for (q = 0; q < rooms.length; q++) order.push(rooms[(i * 7 + 3 + q) % rooms.length]);
      for (q = 0; q < order.length && !p; q++) { r = order[q]; if ((r.__st || 0) >= 1) continue; /* (v484: one ICT station to a room - two had stood side by side) */ var room = BC.roomAt ? BC.roomAt(r.x, r.y, r.z) : null; p = cabinetSpot(r, room); }
      if (!p) return; r.__st = (r.__st || 0) + 1; take(p);
      STATIONS.push({ id: st[0], name: st[1], topic: st[2], pass: st[4], lv: (st[5] || 'ks3 y11 y12 as').split(' '), x: p[0], y: p[1], z: p[2], ry: p[3] != null ? p[3] : Math.atan2(r.x - p[0], r.z - p[2]), room: srName(p[0], p[1], p[2]) || tidyRoom(r.name) });
    });
    // Mr Butler's Easter eggs: his other apps, hidden round the school
    var EG = [
      ['ergslive', '🏉 ERGS Live scoreboard', 'Dining Room', 0, 'https://popcorn483.github.io/ergs-live/', '🏉 Open ERGS Live', ['ERGS 1st XV vs The Glitch: 42 – 0. Full time.', 'This scoreboard runs on ERGS Live - the real rugby app for live scores and Team of the Week.']],
      ['ctfpc', '🚩 Mr B’s CTF terminal', 'ICT Classroom', 0, 'https://popcorn483.github.io/MrButlersCTF/index.html', '🚩 Open Mr B’s CTF', ['Someone left this PC logged in to Mr B’s CTF. Flags everywhere. Lovely.', 'The real CTF has hundreds of challenges - and every flag you capture there counts towards the “Real Flags” quest.']],
      ['dtapp', '📘 Digital Technology App', 'ICT Classroom', 4.15, 'https://popcorn483.github.io/ergsDigitalTechnology', '📘 Open the revision app', ['This screen is open on the ERGS Digital Technology App - revision notes, quizzes and past-paper practice for the whole GCSE.', 'Rumour has it pupils who use it regularly get better results. The rumour is called “evidence”.']],
      ['byteception', '🖥️ A very confusing PC', 'Computer Graphics', 4.15, null, null, ['This computer is running Byte City. Inside Byte City. On which there is a computer running Byte City.', 'Please do not think about this too hard. PIXEL has already crashed twice.']],
      ['newsletter', '📰 Staff noticeboard', 'Staff Room', 4.15, null, null, ['“ERGS Digital Skills & AI - the latest issue is out! This week: 5 ways to save time with AI (that aren’t cheating).”', 'Underneath, in pen: “Who keeps taking the good stapler?”']],
      ['mug', '☕ Mr Butler’s mug', 'General Office', 0, null, null, ['“WORLD’S OKAYEST CODER”. It’s still warm.', 'There’s a sticky note on it: “Do not use the staffroom kettle - it’s on the IoT network and NullSec turned it into a crypto miner.”']],
      ['wilde', '📜 Old Portora plaque', '@castle', 0, null, null, ['“Oscar Wilde (1854–1900) and Samuel Beckett (1906–1989) were both pupils at Portora Royal School.”', 'Wilde once wrote: “I can resist everything except temptation.” The Glitch says the same about unpatched software.']],
      ['medallion', '🏉 The Medallion XV’s kit', '@medallion', 0, null, null, ['The Medallion XV’s kit bag, a ball and a line of cones, left by the near pitch after training. Written on the bag: “Hands up, call it early, pass it flat!”', 'The Medallion Shield is the biggest schools’ rugby cup for under-16s in Ulster - and it has been played for since 1910.']],
      ['rowers', '🚣 The crew’s outing', '@rowers', 0, null, null, ['A crew from the boat club carries their eight down to the pontoon - eight rowers and a cox, the boat upside down on their shoulders.', '“Hands on! Up to shoulders - ready - lift!” The river below Portora is where the school has rowed for well over a century.']],
      ['goldball', '🏆 Golden rugby ball', '@rugby', 0, null, null, ['A golden rugby ball, left by the rugby clubhouse. Nobody knows how it got here.', 'Engraved on it: “ERGS 1st XV - still undefeated (against robots)”.']],
      ['duck', '🦆 The debugging duck', 'ICT Classroom', 4.15, null, null, ['A rubber duck in a tiny hi-vis vest. A label says: “Explain your code to me. Line. By. Line.”', 'Rubber-duck debugging is real: saying what each line does out loud finds the bug most of the time. The rest of the time the duck just judges you.']],
      ['biscuits', '🍪 The secret biscuit tin', 'Staff Room', 4.15, null, null, ['A biscuit tin hidden behind the kettle, labelled “PE DEPARTMENT RECEIPTS”. It contains three chocolate digestives.', 'There were forty on Monday. Nobody will say what happened. Encrypt your biscuits.']],
      ['printer', '🖨️ The Reprographics printer', 'Reprographics', 0, null, null, ['A sticky note on the printer: “PC LOAD LETTER”. Underneath, in three different pens: “what does that MEAN”.', 'Printers are output devices. This one mostly outputs error messages.']],
      ['socks', '🧦 Lost property', 'PE Classroom', -4.15, null, null, ['The lost property box: fourteen left socks, a gum shield, and a calculator still showing 0.1 + 0.2 = 0.30000000000000004.', 'That last one is a real floating-point rounding error. The socks are a mystery nobody in Computer Science can solve.']],
      ['wifi', '📶 The Wi-Fi sweet spot', 'Dining Room', 0, null, null, ['A worn patch of floor by the window. Full Wi-Fi bars, here and only here. Every Year 8 in the school knows it.', 'Signal strength drops with distance and walls - that is why big buildings need lots of access points.']]];
    // (v238) each one a real thing in its room, where it belongs - a screen on the wall, a PC on a desk, a mug on a shelf - with a
    //  glint and a few sparkles round it until you have found it (js/play.js drawEgg)
    var EGGKIND = { ergslive: 'tv', ctfpc: 'pc', dtapp: 'pc', byteception: 'pc', newsletter: 'board', mug: 'mug', wilde: 'plaque', medallion: 'kit', rowers: 'oars',
      goldball: 'goldball', duck: 'duck', biscuits: 'tin', printer: 'printer', socks: 'lost', wifi: 'wap' };
    // (v303) a thing that belongs on a desk goes on a real one in its room: a PC egg is one of the room's own computers, its screen
    //  showing the app; the printer's note is stuck on the room's own copier; the mug, the duck and the biscuit tin stand on a free
    //  patch of a real desk, worktop or table, clear of the screens, keyboards and papers already on it and back from its edges.
    //  Only a room with none of these gets the thing on its own stand by the wall
    var USEDF = [];
    function inRoomOf(x, y, z, rr) { if (Math.abs(y - rr[2]) > 0.5) return false; var b = rr[4];
      if (b && b.length >= 4) return x > Math.min(b[0], b[2]) - 0.3 && x < Math.max(b[0], b[2]) + 0.3 && z > Math.min(b[1], b[3]) - 0.3 && z < Math.max(b[1], b[3]) + 0.3 && (!BC.roomAt || BC.roomAt(x, y + 0.3, z) === rr[3] || BC.roomAt(x, y + 0.3, z) == null);
      return Math.hypot(x - rr[0], z - rr[1]) < 8 && (!BC.roomAt || BC.roomAt(x, y + 0.3, z) === rr[3]); }
    // (v484: of the room's own, the nearest its label that is clear of every quest already placed - else the clearest)
    function nearestOf(L, rr, h) { var best = null, bd = 1e9, far = null, fg = -1; L.forEach(function (m) { if (USEDF.indexOf(m) >= 0 || !inRoomOf(m[0], m[2] - h, m[1], rr)) return; var d = Math.hypot(m[0] - rr[0], m[1] - rr[1]), g = qGapNow(m[0], m[2] - h, m[1]);
        if (g >= QGAP && d < bd) { bd = d; best = m; } if (g > fg) { fg = g; far = m; } }); best = best || far; if (best) USEDF.push(best); return best; }
    function topSpot(rr, rad, hmin) { var best = null, OT = BC.ONTOP || [];
      (BC.TOPS || []).forEach(function (t) { var h = t[2] - rr[2]; if (h < hmin || h > 1.05 || !inRoomOf(t[0], rr[2], t[1], rr)) return;
        var ca = Math.cos(t[3]), sa = Math.sin(t[3]), R0 = Math.hypot(t[4], t[5]) + 1, NB = OT.filter(function (q) { return Math.abs(q[2] - t[2]) < 0.06 && Math.hypot(q[0] - t[0], q[1] - t[1]) < R0; });
        for (var u = -t[4] + rad + 0.03; u <= t[4] - rad - 0.03 + 1e-6; u += 0.04) for (var v = -t[5] + rad + 0.03; v <= t[5] - rad - 0.03 + 1e-6; v += 0.04) {
          var x = t[0] + u * ca + v * sa, z = t[1] - u * sa + v * ca, cl = 0.4;
          for (var i = 0; i < NB.length; i++) { var q = NB[i], dx = x - q[0], dz = z - q[1], qc = Math.cos(q[5]), qs = Math.sin(q[5]), lx = Math.abs(dx * qc - dz * qs) - q[3], lz = Math.abs(dx * qs + dz * qc) - q[4];
            cl = Math.min(cl, Math.hypot(Math.max(lx, 0), Math.max(lz, 0)) + Math.min(Math.max(lx, lz), 0) - rad); }
          if (cl < 0.015) continue;
          var sc = cl * 10 - Math.hypot(x - rr[0], z - rr[1]) * 0.02;
          if (!best || sc > best.sc) best = { sc: sc, p: [x, t[2], z], ry: t[3] }; } });
      if (best) OT.push([best.p[0], best.p[2], best.p[1], rad, rad, 0]); return best; }
    function onFurn(K, rr) {
      if (K === 'pc') { var m = nearestOf(BC.MONS || [], rr, 0.74); if (m) return { p: [m[0], m[2], m[1]], ry: m[3], mon: m[4] }; }
      if (K === 'printer') { var c = nearestOf(BC.COPIERS || [], rr, 0); if (c) return { p: [c[0], c[2], c[1]], ry: c[3], copier: c[4] || 1.06 }; }
      if (K === 'mug' || K === 'duck' || K === 'tin' || K === 'pc') { var t = topSpot(rr, K === 'tin' ? 0.12 : K === 'pc' ? 0.34 : 0.08, K === 'tin' ? 0.35 : 0.6); if (t) return { p: t.p, ry: t.ry, top: true }; }
      return null; }
    EG.forEach(function (e) {
      var at = null;
      if (e[2] === '@castle' && CASTLE) at = outside(CASTLE.x + 4, CASTLE.z + 14);
      else if (e[2] === '@medallion') { var M = scenePts().coach; if (M) at = outside(M[0], M[1]); }
      else if (e[2] === '@rowers') { var Rw = scenePts().pontoon; if (Rw) at = outside(Rw[0], Rw[1]); }   // (on the hard standing above the pontoon, where the crew pass)
      else if (e[2] === '@rugby') { var rg = RELAYS.filter(function (r) { return r.id === 'rugby'; })[0]; if (rg) at = outside(rg.x - 4, rg.z + 3); }
      else { var rr0 = roomsNamed(e[2], e[3] || null)[0];   // (indoors: on a little stand back against a solid stretch of the room's wall, not floating in the middle of it)
        if (rr0) { var of = onFurn(EGGKIND[e[0]], rr0); if (of) { at = { p: take(of.p), ry: of.ry, room: e[2], inside: true }; at.mon = of.mon; at.copier = of.copier; at.top = of.top; } }
        if (rr0 && !at) { var rm0 = BC.roomAt ? BC.roomAt(rr0[0], rr0[2], rr0[1]) : null, ws = wallSpotNear(rr0[0], rr0[1], rr0[2], rm0, 16, /^(tv|board|wap)$/.test(EGGKIND[e[0]] || ''), e[2]); if (ws) at = { p: take(ws.p), ry: ws.ry, room: e[2], inside: true }; }
        if (!at) { var rf = roomByName(e[2]).filter(function (q) { return e[3] == null || Math.abs(q.y - e[3]) < 0.5; })[0];   // (v270: else against the fitted room's own walls, as the stations are - never loose in the middle)
          if (rf) { var rmf = BC.roomAt ? BC.roomAt(rf.x, rf.y, rf.z) : null, cp = cabinetSpot(rf, rmf); if (cp) at = { p: take([cp[0], cp[1], cp[2]]), ry: cp[3] != null ? cp[3] : Math.atan2(rf.x - cp[0], rf.z - cp[2]), room: e[2], inside: true }; } }
        if (!at) { USED_ROOM = {}; at = roomSpot(e[2], e[3], null, 1.3 + EGGS.length); } }
      if (at) EGGS.push({ id: e[0], name: e[1], url: e[4], btn: e[5], lines: e[6], x: at.p[0], y: at.p[1], z: at.p[2], ry: at.ry || 0, kind: EGGKIND[e[0]] || 'shelf', inside: !!at.inside, mon: at.mon || null, copier: at.copier || 0, top: !!at.top });
    });
    // (the ones that stand on the floor are solid: the desk, the copier, the box, the plinth)
    EGGS.forEach(function (o) { var d = { pc: [0.5, 0.3, -0.03, 0.78], printer: [0.31, 0.29, -0.02, 1.03], lost: [0.31, 0.21, -0.08, 0.4], plaque: [0.3, 0.2, 0, 0.9] }[o.kind]; if (!d || !W.cols || o.mon || o.copier || o.top) return;
      var c = W.cols.add(o.x + Math.sin(o.ry) * d[2], o.z + Math.cos(o.ry) * d[2], d[0], d[1], o.ry, o.y, o.y + d[3], 7); c.game = true; o.col = c; });
    // (v446) the threat files - a computer of the room's own where it has one, else on a desk or the wall, as the Easter eggs are
    THREATS.length = 0;
    var WBU = [];
    THREAT_AT.forEach(function (e, i) { var at = null, K = e[3], rr0 = roomsNamed(e[1], e[2])[0];
      if (K === 'board') {   // (a printout stuck to one of the room's own side whiteboards, by its lower corner - never a board of our own over its displays)
        var wbs = (BC.WBOARDS || []).filter(function (b) { return b.room === e[1] && Math.abs(b.y - e[2]) < 0.5 && WBU.indexOf(b) < 0; }), wb = wbs.filter(function (b) { return qGapNow(b.x, b.y, b.z) >= QGAP; })[0] || wbs[0];   // (v484: one clear of the other quests)
        if (wb) { WBU.push(wb); var sd = wb.s > 0 ? -1 : 1; at = { p: [wb.x + wb.u[0] * 0.3 * sd + wb.n[0] * 0.006, wb.y, wb.z + wb.u[1] * 0.3 * sd + wb.n[1] * 0.006], ry: Math.atan2(wb.n[0], wb.n[1]) }; K = 'sheet'; }
        else K = 'pc'; }
      if (rr0 && !at) { var of = onFurn(K, rr0); if (of) { at = { p: take(of.p), ry: of.ry, mon: of.mon, top: of.top }; } }
      if (rr0 && !at) { var rm0 = BC.roomAt ? BC.roomAt(rr0[0], rr0[2], rr0[1]) : null, ws = wallSpotNear(rr0[0], rr0[1], rr0[2], rm0, 16, false, e[1]); if (ws) at = { p: take(ws.p), ry: ws.ry }; }
      if (!at) { var rf = roomByName(e[1]).filter(function (q) { return Math.abs(q.y - e[2]) < 0.5; })[0];
        if (rf) { var rmf = BC.roomAt ? BC.roomAt(rf.x, rf.y, rf.z) : null, cp = cabinetSpot(rf, rmf); if (cp) at = { p: take([cp[0], cp[1], cp[2]]), ry: cp[3] != null ? cp[3] : Math.atan2(rf.x - cp[0], rf.z - cp[2]) }; } }
      if (!at) { USED_ROOM = {}; at = roomSpot(e[1], e[2], null, 2.3 + i); }
      if (at) THREATS.push({ id: 'thr_' + e[0], zone: e[0], room: e[1], def: e[4], x: at.p[0], y: at.p[1], z: at.p[2], ry: at.ry || 0, kind: K, mon: at.mon || null, top: !!at.top, thr: true }); });
  }

  // ================= (v231) the story, built out: Mr Butler's visits, jobs on offer, and the grounds' activities =================
  // ---- Mr Butler, techno-wizard: he warps in beside you, says his piece, casts a spell that fixes what THE GLITCH broke, and warps
  //  out again. Visits queue up and play one after another - he stays for the next one if there is one ----
  var VQ = [], VIS = { here: false, running: false, endT: 0, home: null }, visitAt = 0, SPK = [], RINGS = [], CUR_SPELL = null;
  function queueVisit(v) { if (G) VQ.push(v); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function sparkle(x, y, z, n, col) {
    for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = 0.5 + Math.random() * 2;
      SPK.push({ x: x + Math.sin(a) * 0.25, y: y + Math.random() * 1.6, z: z + Math.cos(a) * 0.25, vx: Math.sin(a) * v, vy: 0.4 + Math.random() * 2.4, vz: Math.cos(a) * v, age: 0, life: 0.7 + Math.random() * 0.9,
        col: col || (Math.random() < 0.5 ? [0.78, 0.5, 1, 1] : Math.random() < 0.5 ? [0.3, 1, 0.65, 1] : [1, 0.85, 0.35, 1]), s: 0.05 + Math.random() * 0.07 }); }
    if (SPK.length > 700) SPK.splice(0, SPK.length - 700); }
  function butlerSpot() {   // (in front of you, on your floor, with room to stand and nothing between you)
    var fx0 = -Math.sin(me.yaw), fz0 = -Math.cos(me.yaw), b = npc('mrb');
    for (var k = 0; k < 18; k++) { var a = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.38, d = k > 11 ? 1.4 : 2.3, ca = Math.cos(a), sa = Math.sin(a), dx = fx0 * ca - fz0 * sa, dz = fx0 * sa + fz0 * ca;
      var x = me.x + dx * d, z = me.z + dz * d, y = floorAt(x, z, me.y + 0.5);
      if (Math.abs(y - me.y) > 0.45 || !clearAt(x, z, y, 0.32, b) || wallBetween(me.x, me.z, x, z, me.y + 1.0)) continue;
      if (W.waterDist && W.waterDist(x, z) < 0.5 && y < W.groundAt(x, z) + 0.5) continue;
      return [x, y, z]; }
    return null; }
  async function butlerArrive() {
    var b = npc('mrb'); if (!b) return false; var p = butlerSpot(); if (!p) return false;
    if (!VIS.here) VIS.home = [b.x, b.y, b.z, b.ry, b.ry0];
    b.x = p[0]; b.y = p[1]; b.z = p[2]; b.ry = b.ry0 = Math.atan2(me.x - p[0], me.z - p[2]); b.warpT = T; b.warpOut = 0; VIS.here = true;
    sparkle(p[0], p[1], p[2], 80); sfx('warp'); await sleep(700); return true; }
  function butlerLeave() {
    var b = npc('mrb'); VIS.here = false; if (!b || !VIS.home) return; sparkle(b.x, b.y, b.z, 70); sfx('warp'); b.warpOut = T; var h = VIS.home;
    setTimeout(function () { if (VIS.here) return; b.x = h[0]; b.y = h[1]; b.z = h[2]; b.ry = h[3]; b.ry0 = h[4]; b.warpOut = 0; b.warpT = T; }, 450); }
  function castSpell(name, what) {
    var b = npc('mrb'), x = b && VIS.here ? b.x : me.x, y = b && VIS.here ? b.y : me.y, z = b && VIS.here ? b.z : me.z;
    if (b) b.castT = T; sparkle(x, y + 0.3, z, 110); RINGS.push({ x: x, y: y + 0.07, z: z, t: T }); RINGS.push({ x: me.x, y: me.y + 0.07, z: me.z, t: T + 0.25 }); sfx('spell');
    var f = el('div', { style: 'position:fixed;inset:0;z-index:18;background:radial-gradient(circle,rgba(160,110,255,0) 35%,rgba(120,255,190,.4));pointer-events:none;transition:opacity 1.2s' }, '', document.body);
    setTimeout(function () { f.style.opacity = 0; }, 90); setTimeout(function () { f.remove(); }, 1400);
    if (name) toast('✨ <b>' + esc(name) + '</b><small>Mr Butler fixed ' + esc(what || 'it') + '</small>', 4600);
    pillarsPop(me.x, me.z, 45); }
  var CAST_INTRO = ['Nicely done, Cadet! Now - stand back a little…', 'Excellent work. Right. This calls for a spell.', 'Well done! Allow me to tidy up.', 'Lovely. Let me just put the rest right…', 'Good job. Mind your eyebrows.'];
  async function runVisit(v) {
    VIS.running = true;
    try {
      if (!VIS.here) await butlerArrive();   // (no room to stand beside you: he speaks anyway, over PIXEL's speaker)
      if (v.lines) await dialog(v.lines);
      if (v.spell) { CUR_SPELL = v; await dialog([['mrb', CAST_INTRO[Math.floor(Math.random() * CAST_INTRO.length)]], ['fx', 'cast'], ['mrb', '<b>' + esc(v.spell.toUpperCase()) + '</b><br>' + esc(v.say)]]); CUR_SPELL = null; }
      if (v.echo) { G.flags['echo_' + v.echoKey] = 1; save(); toast('💾 <b>ADA memory fragment ' + v.echo.n + ' of 6</b><small>“' + esc(v.echo.title) + '” - saved to 📱 Phone › Journal › Story</small>', 5200);
        await dialog([['mrb', 'Hold on. What’s this, caught in the code… a fragment of ADA’s memory. Listen.']].concat(v.echo.say)); }
      if (v.tx) await dialog([['fx', 'flicker'], ['pix', '⚠ Incoming transmission…']].concat(v.tx));
      if (v.quest) { var Q = S.Q[v.quest], s = Q && stepOf(Q); if (Q && s && s.kind === 'talk' && s.npc === 'mrb' && available(Q) && !done(Q.id)) await talkStep(Q, s); }
    } finally { VIS.running = false; VIS.endT = T; visitAt = T + 0.7; hudT = 0; }
  }
  function visitTick() {
    if (VIS.running) return;
    if (!VQ.length) { if (VIS.here && T - VIS.endT > 1.6 && !busy && !BC.uiBusy()) butlerLeave(); return; }
    if (!G || !gameOn || me.fly || busy || BC.uiBusy() || (BC.cine && BC.cine.on) || T < visitAt) return;
    runVisit(VQ.shift()).catch(function () { VIS.running = false; });
  }
  function sagaZone(zn) {   // (an area cleared: he restores its network device)
    if (!G || !zn || G.flags['zfix_' + zn.id]) return; var zf = SG.ZONE && SG.ZONE[zn.name]; if (!zf) return;
    G.flags['zfix_' + zn.id] = 1; queueVisit({ spell: zf[0], what: 'the ' + (zn.node && zn.node.kind ? zn.node.kind : 'network') + ' at ' + zn.name, say: zf[1] }); visitAt = Math.max(visitAt, T + 3); }

  // ---- jobs on offer: talk to someone with a ! over their head; they explain; take it on, or not yet ----
  async function offerJob(n, Q) {
    if (Q.job && G) { G.flags.jbd = G.flags.jbd || {}; G.flags.jbd[n.id] = 1; JBAT = -9; }   // (v486: heard it from them - found)
    var s0 = Q.steps[0] || {}, lines = Q.offer ? Q.offer.slice() : [[n.id, 'Have you got a minute, Cadet? I could use a hand.'], [n.id, esc(here(s0.hint || ''))]];
    var c = await dialog(lines, ['✅ I’ll do it', 'Not right now']);
    if (c !== 0) { toast('❗ ' + esc(n.name) + ' will keep the job for you.', 3000); return false; }
    qs(Q.id).started = true; aqReset(); if (Q.job) G.track = Q.id; offersReset(); sfx('quest'); banner(Q.job ? 'New job' : 'New side quest', esc(Q.title)); save(); hudT = 0;
    var s = stepOf(Q);
    if (s && s.npc === n.id && s.kind === 'talk') await talkStep(Q, s);
    else if (s && s.npc === n.id && s.kind === 'race') await startRace(n, Q, s);
    else if (s && s.npc === n.id && s.kind === 'game') { var ok = await playGame(s.game); if (ok) advanceQ(Q); }
    else toast('📜 <b>' + esc(Q.title) + '</b><small>' + esc(hintOf(Q)) + '</small>', 6000);
    checkPassive(); return true; }

  // ---- out in the grounds: things to collect (runaway mowers, rugby balls, oars, ducklings), dead drops to crack, a sprint to run ----
  var COL = {}, PUZ = null, RACE = null, COURSES = {};
  function colGot(set, i) { return !!(G && G.flags['c_' + set + '_' + i]); }
  function colCount(set) { return (COL[set] || []).filter(function (o) { return colGot(set, o.i); }).length; }
  function colActive(set) {   // (the quest whose step is collecting this set, while it is)
    if (!G) return null; var qq = activeQuests(); for (var i = 0; i < qq.length; i++) { var s = stepOf(qq[i]); if (s && s.kind === 'collect' && s.set === set) return { Q: qq[i], s: s }; } return null; }
  function questOn(id) { var Q = S.Q[id]; return !!(Q && G && available(Q) && !done(id)); }
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function okGround(x, z, o) {
    if (W.inFoot && W.inFoot(x, z)) return false;
    var wd = W.waterDist ? W.waterDist(x, z) : 99; if (wd < (o.wmin != null ? o.wmin : 2.5) || (o.wmax != null && wd > o.wmax)) return false;
    var g = W.groundAt(x, z); if (Math.abs(W.groundAt(x + 0.8, z) - g) > 0.5 || Math.abs(W.groundAt(x, z + 0.8) - g) > 0.5 || Math.abs(W.groundAt(x - 0.8, z) - g) > 0.5) return false;
    if (RP.nearAll(x, z, 1.2).some(function (c) { var l0 = W.cols.local(c, x, z); return c.kind === 4 && c.y0 > g + 1.8 && c.y0 < g + 4.5 && Math.abs(l0[0]) < c.hw && Math.abs(l0[1]) < c.hd; })) return false;   // (v422: never indoors - under a ceiling or a roof out in the grounds)
    if (RP.nearAll(x, z, 1.2).some(function (c) { if ((c.kind === 3 || c.kind === 4) && c.y1 < g + 0.35) return false; var l = W.cols.local(c, x, z); return Math.abs(l[0]) < c.hw + (o.pad || 0.9) && Math.abs(l[1]) < c.hd + (o.pad || 0.9) && c.y1 > g + 0.12 && c.y0 < g + 2.2; })) return false;
    return true; }
  function groundSpot(x0, z0, R, o, r) { o = o || {}; r = r || rng(Math.round(Math.abs(x0 * 131 + z0 * 71)) + 7);
    for (var k = 0; k < 400; k++) { var a = r() * 6.283, d = k === 0 ? 0 : Math.sqrt(r()) * R * Math.min(1, 0.25 + k / 120), x = x0 + Math.sin(a) * d, z = z0 + Math.cos(a) * d;
      if (o.avoid && o.avoid.some(function (p) { return Math.hypot(p[0] - x, p[2] - z) < (o.sep || 6); })) continue;
      if (okGround(x, z, o)) return [x, floorAt(x, z, W.groundAt(x, z) + 1.5), z]; }
    return null; }
  function scatter(set, n, x0, z0, R, o, seed) { var r = rng(seed), out = [], av = [];
    for (var i = 0; i < n; i++) { var p = groundSpot(x0, z0, R, Object.assign({ avoid: av, sep: o.sep || 7 }, o), r);
      if (!p) p = groundSpot(x0, z0, R * 1.6, Object.assign({}, o, { avoid: av, sep: (o.sep || 7) * 0.6, wmin: o.wmin != null ? Math.min(o.wmin, 0.3) : 2, wmax: o.wmax != null ? o.wmax + 4 : null, pad: 0.4 }), r);   // (a second, wider look)
      if (!p) continue; av.push(p);
      out.push({ i: out.length, x: p[0], y: p[1], z: p[2], h: r() * 6.283, hx: x0, hz: z0, R: R, ph: r() * 6 }); }
    COL[set] = out; }
  function colNeed(s) { var L = (COL[s.set] || []).length; return L ? Math.min(s.n, L) : s.n; }
  function placeSaga() {
    COL = {}; COURSES = {};
    var info = function (id) { return (S.NPCS || []).filter(function (x) { return x.id === id; })[0]; };
    function put(id, x0, z0, R, where, o) { var d = info(id); if (!d) return; var p = groundSpot(x0, z0, R, o || {}); if (!p) return; take(p);
      NPCS.push({ id: id, kind: 'story', name: d.name, role: d.role, look: d.look || {}, idle: d.idle || [], duck: !!d.duck, vis: d.vis || null, x: p[0], y: p[1], z: p[2], ry: 0, ry0: Math.atan2(-p[0], -p[2]), seed: Math.random() * 10, room: where, inside: false, grounds: true }); }
    put('gr8', -22, 24, 14, 'grounds, on the front lawns'); put('scrum', -68, -466, 12, 'grounds by the rugby clubhouse'); put('cox', 128, 47, 14, 'Boat Club yard');
    put('quack', 122, 98, 30, 'reeds on the lough shore, north of the Boat Club', { wmin: 0.8, wmax: 4.5, pad: 0.6 }); put('proxy', -37, 171, 12, 'grounds by the main gates');
    (S.PLACES || []).forEach(function (pl) { put(pl[0], pl[1], pl[2], pl[3], pl[4], pl[5]); });   // (v272: the story's newer characters - js/chronicle.js)
    // the jobs' things, out in the grounds (the same places every time)
    scatter('mowers', 6, -10, 50, 26, { sep: 7 }, 1201); scatter('balls', 6, -98, -452, 46, { sep: 9 }, 1303); scatter('oars', 6, 134, 58, 55, { wmin: 0.6, wmax: 5, pad: 0.6, sep: 8 }, 1409); scatter('ducks', 6, 118, 40, 70, { wmin: 0.5, wmax: 4, pad: 0.5, sep: 9 }, 1511);
    // the four dead drops
    var dd = { drop_boat: [149, 70, 16, { wmin: 0.6, wmax: 4, pad: 0.5 }, 'under the slipway by the Boat Club'], drop_pav: [-52, -480, 12, {}, 'behind the rugby clubhouse'], drop_field: [40, -186, 18, {}, 'by the hedge at the Eisenhower Fields'] };
    if (CASTLE) dd.drop_castle = [CASTLE.x - 14, CASTLE.z + 9, 12, { pad: 0.4 }, 'in the castle wall at Portora Castle'];
    Object.keys(dd).forEach(function (k) { var e = dd[k], p = groundSpot(e[0], e[1], e[2], e[3]) || groundSpot(e[0], e[1], e[2] * 2, { pad: 0.3, wmin: 0.3 }) || groundSpot(e[0], e[1], e[2] * 3, { pad: 0.2, wmin: 0 }); if (p) { SPOT[k] = p; SPOTNAME[k] = e[4]; } });
    // Scrum-E's Pitch Sprint: ten hoops weaving round the far pitch (try line to try line), its own frame turned with the pitch
    var P = BC.PITCHES && BC.PITCHES[2];
    if (P) { var ca = Math.cos(P.a), sa = Math.sin(P.a), L = [[0, 19], [10, 13], [14, 2], [8, -8], [13, -18], [0, -21], [-13, -16], [-8, -5], [-14, 6], [-6, 15]];
      COURSES.sprint = L.map(function (q, i) { var x = P.x + q[0] * ca + q[1] * sa, z = P.z - q[0] * sa + q[1] * ca, n = L[(i + 1) % L.length], nx = P.x + n[0] * ca + n[1] * sa, nz = P.z - n[0] * sa + n[1] * ca, gy = W.groundAt(x, z);
        return { x: x, z: z, gy: gy, y: gy + 1.35, ry: Math.atan2(nx - x, nz - z) }; }); }
  }
  // ---- collecting: run into a mower to trip its cut-out, pick up a ball or an oar, find a duckling (it follows you home) ----
  var COL_ICON = { mowers: ['🤖', 'Mower switched off'], balls: ['🏉', 'Rugby ball found'], oars: ['🚣', 'Oar found'], ducks: ['🐥', 'Duckling found - it’s following you'] };
  function collectTick(dt) {
    Object.keys(COL).forEach(function (set) { var on = colActive(set); if (!on) return;
      COL[set].forEach(function (o) { if (colGot(set, o.i)) return;
        if (set === 'mowers' && Math.hypot(o.x - me.x, o.z - me.z) < 90) {   // (the runaway mowers: they trundle about the lawn, turning away from anything in their way)
          var sp = 1.6, nx = o.x + Math.sin(o.h) * sp * dt, nz = o.z + Math.cos(o.h) * sp * dt;
          if (Math.hypot(nx - o.hx, nz - o.hz) > o.R || !okGround(nx, nz, { pad: 0.5, wmin: 2 })) o.h += 1.7 + Math.random() * 2.2; else { o.x = nx; o.z = nz; o.y = W.groundAt(nx, nz); }
          if (Math.random() < dt * 0.4) o.h += (Math.random() - 0.5) * 1.6; }
        if (Math.hypot(o.x - me.x, o.z - me.z) < (set === 'mowers' ? 1.5 : 1.7) && Math.abs(o.y - me.y) < 2) {
          G.flags['c_' + set + '_' + o.i] = 1; var n = colCount(set); sfx('coin'); sparkle(o.x, o.y, o.z, 30, [0.4, 1, 0.6, 1]);
          toast(COL_ICON[set][0] + ' <b>' + COL_ICON[set][1] + '</b><small>' + n + ' of ' + colNeed(on.s) + '</small>', 2600); hudT = 0; save(); checkPassive(); } }); });
    // the ducklings you have found follow you in a line, and go home to Captain Quack when the job is done
    var dk = COL.ducks; if (dk && G) { var Qd = npc('quack'), home = done('x_ducks'), lead = { x: me.x, z: me.z };
      dk.forEach(function (o, k) { if (!colGot('ducks', o.i)) { if (!questOn('x_ducks')) return; return; }
        if (home && Qd) { var a = k / dk.length * 6.283 + T * 0.15; o.x += (Qd.x + Math.sin(a) * 1.3 - o.x) * Math.min(1, dt * 2); o.z += (Qd.z + Math.cos(a) * 1.3 - o.z) * Math.min(1, dt * 2); o.y = W.groundAt(o.x, o.z); return; }
        if (Math.hypot(o.x - me.x, o.z - me.z) > 60) { o.x = me.x; o.z = me.z; }
        var dx = lead.x - o.x, dz = lead.z - o.z, d = Math.hypot(dx, dz) || 1; if (d > 0.75) { var mv = Math.min(d - 0.75, dt * 7); o.x += dx / d * mv; o.z += dz / d * mv; o.h = Math.atan2(dx, dz); }
        o.y = floorAt(o.x, o.z, me.y + 0.6); lead = o; }); }
  }
  // ---- the dead drops: a tin with a message to crack ----
  async function openPuzzle(Q, s) {
    PUZ = s; try {
      if (s.say) await dialog(s.say);
      var a = await dialog([['pix', '<b>' + esc(s.q[0]) + '</b>']], s.q[1]);
      if (a === s.q[2]) { sfx('good'); await dialog([[s.who || 'pix', (s.ok || 'Cracked it!') + ' ' + esc(s.q[3])]]); reward(30, 15); advanceQ(Q); }
      else { sfx('bad'); await dialog([[s.who || 'pix', s.retry || 'Hmm, not that one. Step away and come back to the tin to have another go.']]); PUZ = { wait: s }; return; }
    } finally { if (PUZ === s) PUZ = null; } }
  function puzzleTick() { if (PUZ && PUZ.wait) { var s = PUZ.wait, p = SPOT[s.at]; if (!p || Math.hypot(me.x - p[0], me.z - p[2]) > 5) PUZ = null; } }
  // ---- the Pitch Sprint: the clock starts at the first hoop; all ten inside the limit ----
  async function startRace(n, Q, s) {
    var C = COURSES[s.course]; if (!C) { toast('The hoops aren’t out today.'); return; }
    var go = await dialog([[n.id, 'TEN HOOPS. ' + (s.limit || 45) + ' SECONDS. THE CLOCK STARTS WHEN YOU RUN THROUGH THE FIRST ONE. THE GOLD ONE. GO!']], ['🏃 Go!', 'Not yet']); if (go !== 0) return;
    RACE = { Q: Q, s: s, rings: C, i: 0, t0: 0, limit: s.limit || 45 }; hudT = 0; sfx('click'); }
  function raceTick(dt) {
    if (!RACE) { if (UI.race) UI.race.hidden = true; return; }
    var rg = RACE.rings[RACE.i], el2 = UI.race || (UI.race = el('div', { id: 'gRace' }, '', document.body));
    if (rg && Math.hypot(me.x - rg.x, me.z - rg.z) < 1.9 && Math.abs(me.y + 0.9 - rg.y) < 1.8) {
      if (RACE.i === 0) RACE.t0 = T; sfx(RACE.i === RACE.rings.length - 1 ? 'win' : 'coin'); sparkle(rg.x, rg.y - 0.8, rg.z, 24, [1, 0.85, 0.3, 1]); RACE.i++; hudT = 0; }
    var tt = RACE.t0 ? T - RACE.t0 : 0; el2.hidden = false;
    el2.innerHTML = '⏱ <b>' + tt.toFixed(1) + ' s</b> · hoop ' + Math.min(RACE.i + 1, RACE.rings.length) + ' of ' + RACE.rings.length + (RACE.t0 ? '' : ' · run through the gold hoop to start') + '<small>limit ' + RACE.limit + ' s · gold 28 · silver 36</small>';
    if (RACE.i >= RACE.rings.length) { var R0 = RACE; RACE = null; el2.hidden = true;
      var md = tt < 28 ? '🥇 Gold' : tt < 36 ? '🥈 Silver' : tt <= R0.limit ? '🥉 Bronze' : null, best = G.flags.sprintBest;
      if (md) { if (!best || tt < best) G.flags.sprintBest = tt; banner('Pitch Sprint · ' + md, tt.toFixed(1) + ' seconds' + (best && tt < best ? ' · a new best!' : best ? ' · your best ' + best.toFixed(1) + ' s' : ''));
        if (tt < 28 && !G.flags.sprintGold) { G.flags.sprintGold = 1; reward(80, 60); toast('🥇 Scrum-E is speechless. Well - Scrum-E says “HUH.”'); }
        if (R0.Q && stepOf(R0.Q) === R0.s) advanceQ(R0.Q); }
      else { sfx('bad'); toast('⏱ ' + tt.toFixed(1) + ' s - over the ' + R0.limit + ' s limit. Talk to Scrum-E to try again.', 4200); }
      save(); return; }
    if (RACE.t0 && tt > RACE.limit + 25) { RACE = null; el2.hidden = true; toast('⏱ The sprint timed out. Talk to Scrum-E to try again.'); }
    if (!RACE.t0 && Math.hypot(me.x - rg.x, me.z - rg.z) > 250) { RACE = null; el2.hidden = true; }
  }
  function sagaUpdate(m, dt, t) {
    if (!started || !G) return; if (BC.cine && BC.cine.on) return;
    for (var i = SPK.length - 1; i >= 0; i--) { var p = SPK[i]; p.age += dt; if (p.age > p.life) { SPK.splice(i, 1); continue; } var dk = Math.exp(-1.6 * dt); p.vx *= dk; p.vz *= dk; p.vy = p.vy * dk - 0.9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; }
    for (var j = RINGS.length - 1; j >= 0; j--) if (T - RINGS[j].t > 1.4) RINGS.splice(j, 1);
    if (!gameOn || me.fly) return;
    visitTick(); collectTick(dt); puzzleTick(); raceTick(dt);
  }
  // ---- drawing: the things in the grounds, the hoops, the ducks, Mr Butler's staff and his magic ----
  function duckModel(R, x, y, z, ry, s, adult) {
    var mc = R.meshCache, sp = mc.sphere || mc.box, bx = mc.box, w = M4.trs(x, y, z, ry, s, s, s), bob = 0.02 * Math.sin(T * 6 + x);
    function d(m, x2, y2, z2, sx, sy, sz, col, g, rx) { R.draw(m, M4.mul(w, M4.trs(x2, y2 + bob, z2, 0, sx, sy, sz, rx || 0)), col, g || 0); }
    var body = adult ? [0.97, 0.97, 0.95, 1] : [1, 0.86, 0.25, 1];
    d(sp, 0, 0.22, 0, 0.42, 0.32, 0.6, body); d(sp, 0, 0.27, -0.27, 0.22, 0.2, 0.3, body);   // (body, tail)
    d(sp, 0, 0.52, 0.22, 0.26, 0.26, 0.26, adult ? [0.97, 0.97, 0.95, 1] : [1, 0.9, 0.35, 1]);   // (head)
    d(bx, 0, 0.49, 0.38, 0.11, 0.045, 0.14, [1, 0.6, 0.12, 1]); [-1, 1].forEach(function (k) { d(sp, k * 0.085, 0.56, 0.33, 0.045, 0.045, 0.045, [0.05, 0.05, 0.08, 1]); });
    if (adult) { d(mc.cyl || bx, 0, 0.68, 0.2, 0.24, 0.08, 0.24, [0.1, 0.16, 0.36, 1]); d(bx, 0, 0.65, 0.33, 0.2, 0.025, 0.1, [0.1, 0.16, 0.36, 1]); d(bx, 0, 0.7, 0.31, 0.06, 0.05, 0.01, [1, 0.82, 0.3, 1], 0.5); }   // (Captain Quack's cap)
  }
  function sagaDraw(R2, c, t) {
    if (!started || !G || !gameOn || me.fly || !R.meshCache.box) return;
    var mc = R.meshCache, bx = mc.box, sp = mc.sphere || bx, e = R.camEye || [me.x, me.y, me.z];
    // the collectables, while their job is on
    Object.keys(COL).forEach(function (set) { var on = colActive(set), dk = set === 'ducks'; if (!on && !(dk && (questOn('x_ducks') || done('x_ducks')))) return;
      COL[set].forEach(function (o) { var got = colGot(set, o.i); if (got && !dk) return; if (!got && !on) return; if (Math.hypot(o.x - e[0], o.z - e[2]) > 90) return;
        if (set === 'mowers') { var w = M4.trs(o.x, o.y, o.z, o.h, 1, 1, 1); R.draw(mc.rbox || bx, M4.mul(w, M4.trs(0, 0.22, 0, 0, 0.62, 0.26, 0.82)), [0.2, 0.62, 0.25, 1], 0);
          R.draw(bx, M4.mul(w, M4.trs(0, 0.37, 0.12, 0, 0.42, 0.06, 0.3)), [0.12, 0.14, 0.18, 1], 0); R.draw(bx, M4.mul(w, M4.trs(0, 0.38, 0.31, 0, 0.3, 0.05, 0.02)), [1, 0.3, 0.25, 1], 0.6 + 0.4 * Math.sin(T * 10 + o.i));
          [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { R.draw(mc.cyl || bx, M4.mul(w, M4.trs(q[0] * 0.33, 0.1, q[1] * 0.28, 0, 0.18, 0.08, 0.18, 0, Math.PI / 2)), [0.08, 0.08, 0.1, 1], 0); }); }
        else if (set === 'balls') { R.draw(sp, M4.trs(o.x, o.y + 0.17, o.z, o.h, 0.22, 0.22, 0.34), [0.96, 0.96, 0.94, 1], 0); R.draw(bx, M4.trs(o.x, o.y + 0.17, o.z, o.h, 0.226, 0.06, 0.2), [0.48, 0.08, 0.16, 1], 0); }
        else if (set === 'oars') { R.draw(bx, M4.trs(o.x, o.y + 0.05, o.z, o.h, 0.05, 0.05, 2.9), [0.95, 0.95, 0.92, 1], 0); R.draw(mc.rbox || bx, M4.trs(o.x + Math.sin(o.h) * 1.35, o.y + 0.05, o.z + Math.cos(o.h) * 1.35, o.h, 0.2, 0.03, 0.5), [0.1, 0.35, 0.85, 1], 0); }
        else if (dk) duckModel(R, o.x, o.y, o.z, o.h, 0.4, false); }); });
    // the dead drops: a tin with a soft purple glow while the job is on
    activeQuests().forEach(function (Q) { var s = stepOf(Q); if (!s || s.kind !== 'puzzle') return; var p = SPOT[s.at]; if (!p || Math.hypot(p[0] - e[0], p[2] - e[2]) > 90) return;
      if (s.noTin) { R.draw(bx, M4.trs(p[0], p[1] + 2.55 + 0.06 * Math.sin(T * 2.2), p[2], T * 1.3, 0.16, 0.16, 0.16, Math.PI / 4, Math.PI / 4), [1, 0.82, 0.3, 1], 0.9 + 0.3 * Math.sin(T * 4)); return; }   // (v262: a history panel to read - a gold marker over it, no tin)
      R.draw(mc.rbox || bx, M4.trs(p[0], p[1] + 0.12, p[2], 0.4, 0.34, 0.2, 0.24), [0.55, 0.58, 0.62, 1], 0); R.draw(bx, M4.trs(p[0], p[1] + 0.23, p[2], 0.4, 0.3, 0.02, 0.2), [0.75, 0.45, 1, 1], 0.6 + 0.4 * Math.sin(T * 4)); });
    // the sprint's hoops: gold the next, cyan the rest
    if (RACE) RACE.rings.forEach(function (rg, i) { if (i < RACE.i) return; var nx = i === RACE.i, s0 = nx ? 1.55 + 0.08 * Math.sin(T * 6) : 1.4;
      R.draw(mc.torus || bx, M4.trs(rg.x, rg.y, rg.z, rg.ry, s0, s0, s0, Math.PI / 2), nx ? [1, 0.82, 0.25, 1] : [0.3, 0.9, 1, 1], nx ? 1.2 : 0.7); });
    // Captain Quack
    NPCS.forEach(function (n) { if (!n.duck || Math.hypot(n.x - e[0], n.z - e[2]) > 80) return; duckModel(R, n.x, n.y, n.z, n.ry, 0.62, true); });
  }
  function sagaAlpha() {
    if (!started || !G || !gameOn || me.fly) return;
    var mc = R.meshCache, bm = mc.beam || mc.cyl, sp = mc.sphere || mc.box, e = R.camEye || [me.x, me.y, me.z];
    // (v485) each ! pings a ring out every second and a bit, and from further off stands under a thin column of light
    MARKS.forEach(function (m) { var c = m.col; if (QM && m.d < 45 && !m.board) { var a = ((T * 0.7 + m.seed * 0.29) % 1), r = 0.45 + a * 0.9;   // (a ring spreading out over the floor round their feet)
        R.draw(QM.ring, M4.trs(m.x, m.gy + 0.04, m.z, 0, r * 2, 1.2, r * 2), [c[0], c[1], c[2], 0.75 * (1 - a)], 1.3); R.draw(QM.ring, M4.trs(m.x, m.gy + 0.04, m.z, 0, 0.9, 1.2, 0.9), [c[0], c[1], c[2], 0.35], 1); }
      if (bm && !m.job && m.d > 20 && m.d < 110) { var h = 9 + m.d * 0.05, al = Math.min(0.24, (m.d - 20) / 60); R.draw(bm, M4.trs(m.x, m.top + h / 2 + 0.2, m.z, 0, 0.07 * m.S / 0.62, h, 0.07 * m.S / 0.62), [c[0], c[1], c[2], al], 1); } });
    SPK.forEach(function (p) { var k = 1 - p.age / p.life, sz = p.s * Math.min(1, k * 3); R.draw(sp, M4.trs(p.x, p.y, p.z, 0, sz, sz, sz), [p.col[0], p.col[1], p.col[2], Math.min(1, k * 1.5)], 1); });
    RINGS.forEach(function (r) { var a = T - r.t; if (a < 0) return; var s = 0.4 + a * 3.2; R.draw(mc.torus || mc.box, M4.trs(r.x, r.y, r.z, a, s, s * 0.6, s), [0.55, 1, 0.75, Math.max(0, 0.8 - a * 0.6)], 1); });
    var b = npc('mrb');   // (his arrival and his going: a column of light)
    if (b && bm) { var wa = b.warpT ? T - b.warpT : 9, wo = b.warpOut ? T - b.warpOut : 9, a2 = Math.max(wa < 0.9 ? 1 - wa / 0.9 : 0, wo < 0.6 ? 1 - wo / 0.6 : 0);
      if (a2 > 0) { R.draw(bm, M4.trs(b.x, b.y + 1.6, b.z, 0, 0.55, 3.2, 0.55), [0.7, 0.5, 1, 0.45 * a2], 1); R.draw(bm, M4.trs(b.x, b.y + 1.6, b.z, 0, 0.2, 3.2, 0.2), [0.85, 1, 0.9, 0.7 * a2], 1); } }
    // a soft beacon over each thing still to find for a job that's on, so you can spot it across the grass
    if (bm) Object.keys(COL).forEach(function (set) { if (!colActive(set)) return; COL[set].forEach(function (o) { if (colGot(set, o.i)) return; var d = Math.hypot(o.x - e[0], o.z - e[2]); if (d < 4 || d > 140) return;
      R.draw(bm, M4.trs(o.x, o.y + 4, o.z, 0, 0.18, 8, 0.18), [1, 0.85, 0.3, 0.22], 1); }); });
    if (bm) activeQuests().forEach(function (Q) { var s = stepOf(Q); if (!s || s.kind !== 'puzzle') return; var p = SPOT[s.at]; if (!p) return; var d = Math.hypot(p[0] - e[0], p[2] - e[2]); if (d < 4 || d > 160) return;
      R.draw(bm, M4.trs(p[0], p[1] + 5, p[2], 0, 0.22, 10, 0.22), [0.75, 0.45, 1, 0.25], 1); });
  }
  // ================= (v486) JOB BOARDS: the teachers' jobs are posted round the school, Witcher-style =================
  // Every noticeboard in the school, a note pinned up beside each history display, and freestanding boards outside - at the front,
  //  in the lower courtyard, by the games area, at the rugby clubhouse, the boat club and the bus drop-off - carries its notices and
  //  one job, from a teacher near it. Read it and the job is found: that teacher's blue ! appears over their head and on the mini
  //  map. Until then there is no ! - the teachers' jobs don't fill the map, you come across them. Take a job on (or find it) and the
  //  board puts up the next. A board with a job you haven't read has an orange ! over it. (Talking to a teacher still gets you their job.)
  var JBOARDS = null, JBA = {}, JBAT = -9;
  var OUTB = [
    ['front', 'Front of school', -28.2, 14.6, null, -28.2, 4, [['🚌 Home time', 'Buses leave from the drop-off at the end of the day - don’t be late for yours.'], ['🎭 School show', 'Rehearsals in Steele Hall after school this week. Cast list on the Drama board.'], ['🌳 Keep off the grass', 'The front lawns are being reseeded - please use the paths.']]],
    ['court', 'The lower courtyard', -12, -109, -4.15, -6, -104, [['🍎 Break time', 'Fruit and toast in the dining room at break - 50p.'], ['🎨 Art terrace', 'GCSE art on show up on the art terrace on Thursday.'], ['🧹 Keep it tidy', 'Litter goes in the recycling points - paper, cans and bottles, general waste.']]],
    ['sport', 'The games area', null, null, null, null, null, [['⚽ Five-a-side', 'Lunchtime league on the games area - sign up with your form teacher by Friday.'], ['🏑 3G pitch', 'Hockey boots or trainers only on the 3G. No studs.'], ['🎾 Tennis', 'The courts can be booked at the PE office.']]],
    ['rugby', 'The rugby clubhouse', -46, -486, null, -52.09, -491.55, [['🏉 1st XV', 'Home fixture on Saturday at 11:00 - all welcome, bring a scarf.'], ['🥤 Lost property', 'Water bottles left in the clubhouse go to the PE office on Friday.'], ['🏋️ Training', 'Strength and conditioning before school, Tuesday and Thursday.']]],
    ['boat', 'Portora Boat Club', 131, 53, null, 136.06, 57.68, [['🚣 Outings', 'Juniors after school, seniors after them - check the board on the day.'], ['🦺 Safety first', 'Life jacket on before you touch a boat. No exceptions.'], ['🚩 Red flag', 'If the red flag is up the lough is too rough - no outings.']]],
    ['bus', 'The bus drop-off', -42, -150, -4.2, -54.6, -156.8, [['🚌 Bus passes', 'Show your pass every morning, please.'], ['☔ Wet weather', 'On wet days wait inside the sports block doors, not out in the rain.'], ['🚲 Bikes', 'Bike racks by the sports block - lock it, always.']]]];
  function jbStaff(x, y, z) { return offLimits(x, y, z) || !!(BC.roomAt && /Office|Staff|Prep Room|Resource|Technician|Store|Interview|Principal/i.test(BC.roomAt(x, y + 0.3, z) || '')); }
  function jbWall(x, z, y, n) { var bx = x - n[0] * 0.08, bz = z - n[1] * 0.08; return RP.nearAll(bx, bz, 0.3).some(function (c) { if (c.kind !== 1 || c.y0 > y + 1.0 || c.y1 < y + 2.0) return false; var l = W.cols.local(c, bx, bz); return Math.abs(l[0]) <= c.hw + 0.03 && Math.abs(l[1]) <= c.hd + 0.03; }); }
  function jbQGap(x, y, z) { var m = 1e9; QPTS.forEach(function (q) { if (Math.abs(q.y - y) < 2.5) m = Math.min(m, Math.hypot(q.x - x, q.z - z)); }); return m; }
  function jbBuild() { if (JBOARDS) return JBOARDS; var L = BC.IX && BC.IX.list ? BC.IX.list() : []; if (!L.length || !BC.IX.add) return null; JBOARDS = [];
    L.forEach(function (o) { var id = String(o.id); if (!/^nb\d+$/.test(id) || !o.n || jbStaff(o.x, o.y, o.z)) return; JBOARDS.push({ id: id, kind: 'nb', nm: 'Notice board', x: o.x - o.n[0] * 0.6, y: o.y, z: o.z - o.n[1] * 0.6, n: o.n }); });
    L.forEach(function (o) { var id = String(o.id); if (!/^heritage\d+$/.test(id) || !o.n || jbStaff(o.x, o.y, o.z)) return; var n = o.n, tx = -n[1], tz = n[0], wx = o.x - n[0] * 0.6, wz = o.z - n[1] * 0.6;
      [1.35, -1.35, 1.9, -1.9].some(function (off) { var x = wx + tx * off, z = wz + tz * off; if (!jbWall(x, z, o.y, n) || jbQGap(x, o.y, z) < 3.5) return false;
        if (L.some(function (q) { return q !== o && Math.abs(q.y - o.y) < 1.5 && Math.hypot(q.x - (x + n[0] * 0.6), q.z - (z + n[1] * 0.6)) < 1.2 && !/^(cseat|seat)/.test(String(q.id)); })) return false;
        var b = { id: 'jn_' + id, kind: 'note', nm: 'A note on the wall', x: x + n[0] * 0.015, y: o.y, z: z + n[1] * 0.015, n: n }; JBOARDS.push(b);
        BC.IX.add({ id: 'jbn' + JBOARDS.length, x: x + n[0] * 0.6, y: o.y, z: z + n[1] * 0.6, r: 1.4, n: n, label: function () { var J = jbJob(b); return J ? '📝 A note: ' + (jobFound(J.id) ? 'Help wanted (read)' : 'HELP WANTED') : ''; }, act: function () { jbOpen(b); }, cond: function () { return !!jbJob(b); } }); return true; }); });
    OUTB.forEach(function (d) { var x = d[2], z = d[3], y = d[4], fx = d[5], fz = d[6];
      if (d[0] === 'sport') { var U = [0.9597, 0.2813], V = [-0.2813, 0.9597], s0 = 30, t0 = 148.2; x = 49 + U[0] * s0 + V[0] * t0; z = -306 + U[1] * s0 + V[1] * t0; y = 0; fx = x - V[0] * 5; fz = z - V[1] * 5; }
      var y0 = y != null ? y : W.groundAt(x, z), p = null;
      for (var k = 0; k < 90 && !p; k++) { var a = k * 2.399, r0 = Math.sqrt(k / 90) * 7, px = x + Math.sin(a) * r0, pz = z + Math.cos(a) * r0; if (!standOK(px, pz, y != null ? y0 : W.groundAt(px, pz), null, 0.8)) continue; var py = floorAt(px, pz, (y != null ? y0 : W.groundAt(px, pz)) + 0.3); if (jbQGap(px, py, pz) < 5) continue; p = [px, py, pz]; }
      if (!p) return; var dx = fx - p[0], dz = fz - p[2], dl = Math.hypot(dx, dz) || 1, n = [dx / dl, dz / dl], b = { id: 'jo_' + d[0], kind: 'out', nm: d[1], x: p[0], y: p[1], z: p[2], n: n, notes: d[7] }; JBOARDS.push(b);
      if (W.cols) { var c = W.cols.add(p[0], p[2], 0.62, 0.12, Math.atan2(n[0], n[1]) + Math.PI / 2, p[1], p[1] + 2.0, 7); c.game = true; }
      BC.IX.add({ id: 'jbo_' + d[0], x: p[0] + n[0] * 0.9, y: p[1], z: p[2] + n[1] * 0.9, r: 1.8, label: function () { var J = jbJob(b); return '📌 Read the board · ' + d[1] + (J && !jobFound(J.id) ? ' · a job posted!' : ''); }, act: function () { jbOpen(b); } }); });
    return JBOARDS; }
  function jobFound(id) { var J = JB && JB.get(id); if (!J) return true; return jobState(J) > 0 || !!(G && G.flags && G.flags.jbd && G.flags.jbd[id]); }
  // (v489) each board has its own jobs, one or two and no more, fixed once for your save (G.flags.jba): the nearest teachers' jobs to it.
  //  It shows one at a time; read it and the board's second job (if it has one) goes up; after that it's just the notices. School
  //  noticeboards and the outdoor boards get two, the notes beside displays one; jobs no board has are found on notes or by asking.
  function jbAlloc() { if (!G || !JB || !JBOARDS) return {}; var A = G.flags.jba, ok = A && JBOARDS.every(function (b) { return A[b.id]; });
    if (ok) return A; A = A || {}; var used = {}; Object.keys(A).forEach(function (k) { A[k].forEach(function (id) { used[id] = 1; }); });
    var all = JB.list().filter(function (J) { return S.Q[J.qid] && npc(J.id); });
    function near(b) { var best = null, bd = 1e9; all.forEach(function (J) { if (used[J.id]) return; var n = npc(J.id), d = Math.hypot(n.x - b.x, n.z - b.z) + Math.abs(n.y - b.y) * 6; if (d < bd) { bd = d; best = J; } }); if (best) used[best.id] = 1; return best; }
    var fresh = JBOARDS.filter(function (b) { return !A[b.id]; }); fresh.forEach(function (b) { var J = near(b); A[b.id] = J ? [J.id] : []; });
    fresh.forEach(function (b) { if (b.kind === 'note' || !A[b.id].length) return; var J = near(b); if (J) A[b.id].push(J.id); });
    G.flags.jba = A; save(); return A; }
  function jbOnBoard(id) { var A = G && G.flags.jba; if (!A) return false; return Object.keys(A).some(function (k) { return A[k].indexOf(id) >= 0; }); }
  function jbJobs() { if (!G || !JB || !JBOARDS) return {}; if (T - JBAT < 1) return JBA; JBAT = T; JBA = {}; var A = jbAlloc();
    JBOARDS.forEach(function (b) { (A[b.id] || []).some(function (id) { var J = JB.get(id), Q = J && S.Q[J.qid]; if (J && Q && npc(J.id) && offerable(Q) && !jobFound(J.id)) { JBA[b.id] = J; return true; } return false; }); });
    return JBA; }
  function jbLeft(b) { var A = jbAlloc(); return (A[b.id] || []).filter(function (id) { var J = JB.get(id); return J && jobState(J) < 2 && !jobFound(id); }).length; }
  function jbJob(b) { return jbJobs()[b.id] || null; }
  function jbNoticeHTML(b) { var J = jbJob(b); if (!J) return '<div class="note" style="--r:0.4deg;background:#eef2f5"><b>📌 ' + (jbLeft(b) ? 'No jobs posted here just now' : 'The jobs on this board have been taken') + '</b><br>' + (jbLeft(b) ? 'Come back later - ' : '') + 'other boards round the school and out in the grounds have their own.</div>';
    var n = npc(J.id), rm = n && n.room ? tidyRoom(n.room) : '', st = n ? storeyName(n.y) : '';
    return '<div class="note" style="--r:-0.6deg;background:#fff3c4;border:2px solid #e0a33a"><b style="color:#9a4a00">📌 HELP WANTED</b> · <b>' + esc(J.title) + '</b><br>' + esc(J.ask || '') +
      '<br><small style="color:#654">- ' + esc(n ? n.name : '') + (rm ? ', ' + esc(rm) : '') + (st ? ' (' + esc(st) + ')' : '') + '</small></div><div class="row"><button class="go" data-jgo="' + esc(J.id) + '">🧭 Show me the way to ' + esc(n ? n.name : 'them') + '</button></div>'; }
  function jbRead(b) { var J = jbJob(b); if (!J || jobFound(J.id)) return; G.flags.jbd = G.flags.jbd || {}; G.flags.jbd[J.id] = 1; G.flags.jbw = G.flags.jbw || {}; G.flags.jbw[J.id] = { w: b.nm, t: Date.now() }; JBAT = -9; var n = npc(J.id); reward(3, 0); save(); hudT = 0; sfx('quest');
    setTimeout(function () { toast('📌 <b>Job found: ' + esc(J.title) + '</b><small>' + esc(n ? n.name : 'A teacher') + ' has a job for you - their blue ! is on your mini map now</small>', 4600); }, 250); }
  function jbGo(id) { var J = JB && JB.get(id); if (!J) return; zoneTrack({ k: 'job', id: J.id, q: J.qid, who: J.id, name: J.title }); }
  function jbBind(el, close) { Array.prototype.forEach.call(el.querySelectorAll('[data-jgo]'), function (bt) { bt.onclick = function () { var id = bt.getAttribute('data-jgo'); if (close) close(); jbGo(id); }; }); }
  function jbOpen(b) { if (!BC.IX || !BC.IX.modal) return; var J = jbJob(b), h = '<h3><span class="big">' + (b.kind === 'note' ? '📝' : '📌') + '</span>' + esc(b.nm) + '</h3>';
    if (b.notes) h += b.notes.map(function (q, i) { return '<div class="note" style="--r:' + (i % 2 ? 0.6 : -0.5) + 'deg"><b>' + esc(q[0]) + '</b><br>' + esc(q[1]) + '</div>'; }).join('');
    h += jbNoticeHTML(b) + '<div class="row"><button class="x" data-x>Done</button></div>';
    BC.IX.modal(h, function (el) { jbBind(el, BC.IX.close); }); jbRead(b); }
  function jbNear(o) { if (!jbBuild()) return null; for (var i = 0; i < JBOARDS.length; i++) if (JBOARDS[i].id === String(o.id)) return JBOARDS[i]; return null; }
  // drawing: the freestanding boards, the notes, and the orange ! over a board with a job you haven't read
  function jbDraw(R, e) { if (!JBOARDS) return; var mc = R.meshCache, bx = mc.box; if (!bx) return; var JA = jbJobs();
    JBOARDS.forEach(function (b) { var d = Math.hypot(b.x - e[0], b.z - e[2]); if (d > 140) return; var ry = Math.atan2(b.n[0], b.n[1]), J = JA[b.id];
      if (b.kind === 'out' && d < 120) { var tx = -b.n[1], tz = b.n[0], WD = [0.36, 0.25, 0.16, 1];
        [-0.58, 0.58].forEach(function (o) { R.draw(bx, M4.trs(b.x + tx * o, b.y + 1.05, b.z + tz * o, ry, 0.09, 2.1, 0.09), WD, 0); });
        R.draw(bx, M4.trs(b.x, b.y + 1.45, b.z, ry, 1.3, 0.95, 0.06), [0.55, 0.4, 0.26, 1], 0); R.draw(bx, M4.trs(b.x + b.n[0] * 0.032, b.y + 1.45, b.z + b.n[1] * 0.032, ry, 1.18, 0.83, 0.01), [0.72, 0.56, 0.36, 1], 0);
        R.draw(bx, M4.trs(b.x + b.n[0] * 0.06, b.y + 2.02, b.z + b.n[1] * 0.06, ry, 1.5, 0.06, 0.28, -0.35, 0), [0.2, 0.25, 0.3, 1], 0);
        [[-0.32, 1.62, 0.3, 0.22, [0.98, 0.98, 0.95]], [0.15, 1.6, 0.34, 0.26, [0.85, 0.93, 1]], [-0.3, 1.27, 0.26, 0.3, [1, 0.96, 0.75]], [0.2, 1.25, 0.3, 0.2, [0.9, 1, 0.9]]].forEach(function (q) {
          R.draw(bx, M4.trs(b.x + b.n[0] * 0.04 + tx * q[0], b.y + q[1], b.z + b.n[1] * 0.04 + tz * q[0], ry, q[2], q[3], 0.004), [q[4][0], q[4][1], q[4][2], 1], 0); });
        if (J) R.draw(bx, M4.trs(b.x + b.n[0] * 0.045, b.y + 1.42, b.z + b.n[1] * 0.045, ry, 0.36, 0.3, 0.004), [1, 0.88, 0.55, 1], jobFound(J.id) ? 0.05 : 0.5 + 0.25 * Math.sin(T * 3)); }
      if (b.kind === 'note' && J && d < 40) R.draw(bx, M4.trs(b.x, b.y + 1.45, b.z, ry, 0.22, 0.3, 0.006), [1, 0.93, 0.62, 1], jobFound(J.id) ? 0.05 : 0.45 + 0.25 * Math.sin(T * 3));
      if (J && !jobFound(J.id) && d < 110) { var hy = b.kind === 'out' ? 2.55 : b.kind === 'note' ? 2.0 : 2.5, m = qMark(R, b.x + b.n[0] * 0.3, b.y + hy, b.z + b.n[1] * 0.3, d, 'board', (parseInt(String(b.id).replace(/\D/g, ''), 10) || 3) * 1.7, e); m.gy = b.y; m.board = b; MARKS.push(m); } }); }

  // ================= (v486) NOTES TO PICK UP, round the school and out in the grounds =================
  // A crumpled note under a bench, a page in a plastic sleeve tied to a tree on the towpath, a team sheet blown against the clubhouse
  //  fence... Pick one up and it goes in your phone's Notes. Some are just notes - a training log, a history jotter - and some are a
  //  teacher's plea for help: those find you that teacher's job, as a noticeboard does. A note glints so you can spot it.
  var PNOTES = [
    ['bench', 'Upper courtyard', -16, -60, null, 1, 'A crumpled note', 'Found on the ground in the upper courtyard.'],
    ['court', 'Lower courtyard', -1, -110, -4.15, 1, 'A folded note', 'Tucked under a bench in the lower courtyard.'],
    ['front', 'Front lawns', 2, 25, null, 1, 'A flyer on the grass', 'Blown across the front lawns.'],
    ['gates', 'Portora Gates', -26, 188, null, 1, 'A note behind the gate column', 'Someone wedged it behind one of the columns.'],
    ['drop', 'Bus drop-off', -48, -146, -4.2, 1, 'A note at the drop-off', 'Stuck to the railings by the bus drop-off.'],
    ['sport', 'By the 3G pitch', 30, -192, null, 1, 'A PE kit list', 'Dropped by the games area gate.'],
    ['rugby', 'Rugby clubhouse', -58, -482, null, 1, 'A team sheet', 'Blown against the fence by the clubhouse.'],
    ['boat', 'Portora Boathouse', 128, 47, null, 0, 'A soggy page from a training log', 'Outing 3: a 2 km piece at rate 28, the lough flat as glass. Cox’s notes: “Catch together! Legs, then body, then arms.” Someone left the boathouse lights on AGAIN.'],
    ['castle', 'Portora Castle', 70, -598, null, 0, 'A page from a history jotter', 'Portora Castle - built about 1613 for Sir William Cole. Four round flanker towers round a walled bawn. In the 1800s Portora boys blew part of it up with home-made gunpowder. (Ask Sir: were they expelled??)'],
    ['lough', 'The towpath', 172, -292, null, 0, 'A page in a plastic sleeve, tied to a tree', 'Year 10 English trip: Samuel Beckett, a boarder at Portora, swam in Lough Erne before breakfast. Imagine that in January. Brrr.'],
    ['glitch', 'The path by Portora House', -37.6, -16, null, 0, 'A scrap of printout', 'THE GLITCH WAS HERE\n01000111 01001100 01001001 01010100 01000011 01001000\n(8-bit binary, one letter each - decode it.)']];
  var PN = null;
  function pnBuild() { if (PN) return PN; if (!BC.IX || !BC.IX.add || !BC.IX.list || !BC.IX.list().length || !QPTS.length) return null; PN = [];
    PNOTES.forEach(function (d, i) { var x = d[2], z = d[3], y = d[4], p = null;
      for (var k = 0; k < 120 && !p; k++) { var a = k * 2.399, r0 = Math.sqrt(k / 120) * 9, px = x + Math.sin(a) * r0, pz = z + Math.cos(a) * r0, gy0 = y != null ? y : W.groundAt(px, pz);
        if (!standOK(px, pz, gy0, null, 0.45) || (W.waterDist && W.waterDist(px, pz) < 2)) continue; var py = floorAt(px, pz, gy0 + 0.3); if (jbQGap(px, py, pz) < 4) continue;
        var sy = BC.surfY ? BC.surfY(px, pz) : null, mh = BC.meshH ? BC.meshH(px, pz) : null; if (sy != null && Math.abs(sy - py) < 0.25) py = Math.max(py, sy); else if (mh != null && Math.abs(mh - py) < 0.25) py = Math.max(py, mh);   /* on the paving's top, not under it */
        p = [px, py, pz]; }
      if (!p) return; var o = { id: d[0], where: d[1], x: p[0], y: p[1], z: p[2], job: !!d[5], title: d[6], text: d[7], ry: i * 1.7 }; PN.push(o);
      o.ix = BC.IX.add({ id: 'pnote_' + o.id, x: o.x, y: o.y, z: o.z, r: 1.6, label: function () { return '📝 Pick up the note'; }, act: function () { pnPick(o); }, cond: function () { return !pnGot(o.id); } }); });
    return PN; }
  function pnGot(id) { return !!(G && G.flags.pnotes && G.flags.pnotes[id]); }
  function pnPick(o) { if (!G || pnGot(o.id)) return; G.flags.pnotes = G.flags.pnotes || {}; var J = null, txt = o.text, n = null;
    if (o.job && JB) { jbAlloc(); var cand0 = JB.list().filter(function (Jq) { var Q = S.Q[Jq.qid], nq = npc(Jq.id); return Q && nq && offerable(Q) && !jobFound(Jq.id); }), cand1 = cand0.filter(function (Jq) { return !jbOnBoard(Jq.id); }), cand = cand1.length ? cand1 : cand0, bd = 1e9;   /* (v489: a job no board has, first) */
      cand.forEach(function (Jq) { var nq = npc(Jq.id), d = Math.hypot(nq.x - o.x, nq.z - o.z) + Math.abs(nq.y - o.y) * 6; if (d < bd) { bd = d; J = Jq; } }); }
    if (J) { n = npc(J.id); txt = o.text + '\n\n“' + (J.ask || '') + '” - ' + (n ? n.name : 'a teacher'); G.flags.jbd = G.flags.jbd || {}; G.flags.jbd[J.id] = 1; G.flags.jbw = G.flags.jbw || {}; G.flags.jbw[J.id] = { w: 'a note · ' + o.where, t: Date.now() }; JBAT = -9; }
    else if (o.job) txt = o.text + '\n\nA teacher’s note: “Thank you for all your help round the school, Cadet!”';
    G.flags.pnotes[o.id] = { t: Date.now(), title: o.title, where: o.where, text: txt, job: J ? J.id : null }; reward(J ? 5 : 3, 1); save(); hudT = 0; sfx('quest');
    var h = '<h3><span class="big">📝</span>' + esc(o.title) + '</h3><div class="note" style="--r:-0.5deg;white-space:pre-line">' + esc(txt) + '</div>' +
      (J ? '<div class="row"><button class="go" data-jgo="' + esc(J.id) + '">🧭 Show me the way to ' + esc(n ? n.name : 'them') + '</button></div>' : '') + '<p><small>Saved to your 📱 phone › Notes.</small></p><div class="row"><button class="x" data-x>Done</button></div>';
    if (BC.IX && BC.IX.modal) BC.IX.modal(h, function (el) { jbBind(el, BC.IX.close); });
    if (J) setTimeout(function () { toast('📝 <b>Job found: ' + esc(J.title) + '</b><small>' + esc(n ? n.name : 'A teacher') + ' needs a hand - their blue ! is on your mini map</small>', 4600); }, 300); }
  function pnDraw(R, e) { if (!PN) return; var mc = R.meshCache, bx = mc.box, sp = mc.sphere || bx; if (!bx) return;
    PN.forEach(function (o) { if (pnGot(o.id)) return; var d = Math.hypot(o.x - e[0], o.z - e[2]); if (d > 70) return; var fl = 0.04 * Math.sin(T * 4 + o.ry);
      R.draw(bx, M4.trs(o.x, o.y + 0.012, o.z, o.ry, 0.21, 0.004, 0.29, fl, 0), [0.97, 0.96, 0.9, 1], 0.1); var sx = Math.sin(o.ry), cx = Math.cos(o.ry); for (var li = 0; li < 5; li++) { var lz = -0.1 + li * 0.045, lw = li === 4 ? 0.09 : 0.15; R.draw(bx, M4.trs(o.x + sx * lz - cx * (0.15 - lw) * 0.5, o.y + 0.0145, o.z + cx * lz + sx * (0.15 - lw) * 0.5, o.ry, lw, 0.002, 0.008, fl, 0), [0.3, 0.33, 0.45, 1], 0); }
      if (d < 45) { var gl = Math.max(0, Math.sin(T * 2.2 + o.ry)), gs = 0.02 + 0.045 * gl; R.draw(sp, M4.trs(o.x, o.y + 0.22 + 0.04 * Math.sin(T * 1.6 + o.ry), o.z, T, gs, gs, gs), [1, 0.95, 0.7, 1], 0.6 + 1.6 * gl); } }); }

  // Mr Butler's staff (in his right hand, its crystal glowing - brighter as he casts) and the ! over everyone with a job on offer
  function sagaChars(R, shadow, e) {
    var mc = R.meshCache, bx = mc.box; if (!bx) return;
    var b = npc('mrb'); if (b && npcVisible(b) && !(b.warpOut && T - b.warpOut > 0.2) && Math.hypot(b.x - e[0], b.z - e[2]) < 60) {
      var s = (b.look && b.look.scale) || 0.72, ca = Math.cos(b.ry), sa = Math.sin(b.ry), rx = b.x + ca * 0.5 * s + sa * 0.22 * s, rz = b.z - sa * 0.5 * s + ca * 0.22 * s, H = 2.0 * s, cst = b.castT ? Math.max(0, 1 - (T - b.castT) / 1.4) : 0;
      R.draw(mc.cyl || bx, M4.trs(rx, b.y + H / 2, rz, 0, 0.06 * s, H, 0.06 * s), [0.32, 0.2, 0.12, 1], 0);
      if (!shadow) { R.draw(mc.torus || bx, M4.trs(rx, b.y + H + 0.02, rz, T, 0.18 * s, 0.18 * s, 0.18 * s, Math.PI / 2), [1, 0.82, 0.3, 1], 0.4);
        R.draw(mc.octa || mc.sphere || bx, M4.trs(rx, b.y + H + 0.14 * s, rz, T * 1.8, 0.16 * s * (1 + cst), 0.24 * s * (1 + cst), 0.16 * s * (1 + cst)), [0.35, 1, 0.65, 1], 0.9 + 0.6 * cst + 0.2 * Math.sin(T * 4)); } }
    if (shadow) return;
    MARKS = [];
    NPCS.forEach(function (n) { if (!npcVisible(n) || n.object) return; var d = Math.hypot(n.x - e[0], n.z - e[2]); if (d > 170 || pendingFor(n.id) || !offersFor(n.id).length) return;
      var job = offersFor(n.id).every(function (q) { return q.job; }); if (job && !jobFound(n.id)) return;   // (v486: a teacher's job shows only once you've found it on a board)
      var m = qMark(R, n.x, n.y + (n.duck ? 1.25 : 2.2), n.z, d, job, n.seed || 0, e); m.n = n; m.gy = n.y; MARKS.push(m); });
    if (jbBuild()) jbDraw(R, e); if (pnBuild()) pnDraw(R, e);
  }
  // (v485) the ! over anyone with a quest or a job for you: a solid, glowing ! - gold for a quest, blue for a teacher's job - outlined in
  //  dark so it reads against sky, walls and trees alike, bobbing, swaying, and hopping every couple of seconds with a squash as it lands;
  //  it grows with distance so it can still be picked out across the grounds (and a ring pings out from it - sagaAlpha - with a thin
  //  column of light above it from further off, and a pulsing ! on the mini map)
  var MARKS = [], QM = null;
  function qMark(R, x, y0, z, d, job, seed, e) {
    if (!QM) QM = { bar: R.prim('qm_bar', BC.P.cyl(18, 1, 0.4, true)), sph: R.prim('qm_sph', BC.P.sphere(18)), ring: R.prim('qm_ring', BC.P.torus(40, 0.035)) };
    var k = Math.min(3.8, 1 + Math.max(0, d - 9) / 20), ph = (T * 0.42 + seed * 0.37) % 1, hop = ph < 0.16 ? Math.sin(ph / 0.16 * Math.PI) : 0, land = ph >= 0.16 && ph < 0.26 ? Math.sin((ph - 0.16) / 0.1 * Math.PI) : 0;
    var S = 0.62 * k * (1 + 0.05 * Math.sin(T * 5 + seed)), sy = 1 + hop * 0.1 - land * 0.18, sw = 1 - hop * 0.05 + land * 0.14, tilt = 0.15 * Math.sin(T * 2.7 + seed) * (1 - land);
    var y = y0 + (0.09 * Math.sin(T * 2.3 + seed) + hop * 0.32) * Math.min(k, 2), ex = e[0] - x, ez = e[2] - z, el = Math.hypot(ex, ez) || 1, ry = Math.atan2(ex, ez);
    var up = [-Math.cos(ry) * Math.sin(tilt), Math.cos(tilt), Math.sin(ry) * Math.sin(tilt)], back = [-ex / el, -ez / el];
    var col = job === 'board' ? [1, 0.56, 0.16, 1] : job ? [0.32, 0.88, 1, 1] : [1, 0.8, 0.12, 1], glow = 1.5 + hop * 0.8, DK = [0.03, 0.04, 0.08, 1];
    function part(mesh, oy, w, h, c, gl, out) { var o = oy * S * sy, g = out ? 1 : 0, px = x + up[0] * o + back[0] * 0.09 * S * g, py = y + up[1] * o, pz = z + up[2] * o + back[1] * 0.09 * S * g, f = out ? 1.32 : 1;
      R.draw(mesh, M4.trs(px, py, pz, ry, w * S * sw * f, h * S * sy * (out ? 1.12 : 1), w * S * sw * f, 0, tilt), c, gl); }
    [true, false].forEach(function (out) { var c = out ? DK : col, gl = out ? 0 : glow;
      part(QM.bar, 0.6, 0.34, 0.64, c, gl, out); part(QM.sph, 0.92, 0.34, 0.3, c, gl, out); part(QM.sph, 0.07, 0.29, 0.29, c, gl, out); });
    return { x: x, y: y + 0.08 * S, z: z, gy: y0, top: y + 1.05 * S * sy, S: S, d: d, job: job, col: col, seed: seed }; }
  BC.hooks = BC.hooks || []; BC.hooks.push({ update: sagaUpdate, draw: sagaDraw, alpha: sagaAlpha });

  // ---------------- talking ----------------
  async function talkTo(n) {
    n.talking = true; var who = { name: n.name, role: n.role, id: n.id };
    try {
      var PQ = pendingAll(n.id), Q = PQ[0] || null;
      if (PQ.length > 1) {   // (v272: two jobs need the same person - you choose which to talk about)
        var pc = await dialog([[n.id, 'Two things on the go, Cadet - which one?']], PQ.map(function (q) { return (stepOf(q).kind === 'game' ? '🎮 ' : '💬 ') + q.title; }).concat(['Never mind']));
        Q = PQ[pc] || null; if (!Q) return; }
      if (Q) {
        var s = stepOf(Q);
        if (s.kind === 'talk') { await talkStep(Q, s); return; }
        if (s.kind === 'race') { await startRace(n, Q, s); return; }
        if (s.kind === 'game') {
          var go = await dialog([[n.id, gameIntro(s.game)]], ['Let’s do it!', 'Not right now']); if (go !== 0) return;
          var ok = await playGame(s.game);
          if (ok) advanceQ(Q); else toast('Come back to ' + esc(n.name) + ' when you’re ready.');
          return;
        }
      }
      var offs = offersFor(n.id).filter(function (q) { return !q.job; }); if (offs.length) { await offerJob(n, offs[0]); return; }   // (v383: a teacher's own job is on their menu instead, so it never stands between you and their lesson)
      if (n.id === 'scrum' && done('x_sprint')) { var bst = G.flags.sprintBest; var cs = await dialog([['scrum', 'BACK FOR MORE? THE HOOPS ARE STILL OUT.' + (bst ? ' YOUR BEST: ' + bst.toFixed(1) + ' SECONDS.' : '')]], ['🏃 Run the Pitch Sprint again', 'Bye']); if (cs === 0) await startRace(n, null, { course: 'sprint', limit: 45 }); return; }
      if (n.duck) { await dialog([[n.id, esc(n.idle[Math.floor(Math.random() * n.idle.length)] || 'Quack.')]]); return; }
      if (n.id === 'wardrobe') return wardrobe(n);
      if (n.id === 'shop') return shop(n);
      if (n.id === 'board') return noticeBoard();
      if (n.id === 'kiosk') return kioskQuiz();
      if (n.kind === 'robot' || n.kind === 'office') { await say(who, [n.lines[Math.floor(Math.random() * n.lines.length)] || 'BEEP.']); return; }
      if (n.kind === 'pupil') return pupilQ(n);
      if (n.id === 'hue' && done('d_bitmap')) {
        var c0 = await dialog([['hue', 'Welcome back, artist! What would you like to do?']], ['🎨 Open the Pixel Studio', 'Just saying hi']);
        if (c0 === 0 && BC.Games && BC.Games.studio) { busy++; var art = null; try { art = await BC.Games.studio(); } finally { busy--; } if (art) { G.gallery.push(art); if (G.gallery.length > 12) G.gallery.shift(); reward(5, 10); toast('🖼️ Saved to your gallery.'); checkPassive(); save(); } }
        return;
      }
      var LK = S.SUBJECT_LINKS && S.SUBJECT_LINKS[n.id], st = n.staff, choices = [], acts = [];
      var JQ = jobQ(n.id); if (JQ && offerable(JQ)) { choices.push('🛠️ Job: ' + JQ.title); acts.push('job'); } else if (JQ && G.q[JQ.id] && G.q[JQ.id].started && !done(JQ.id)) { choices.push('📍 Where is that job again?'); acts.push('jobwhere'); }
      if (LK) { choices.push((/^(Digital Technology|ICT|Computing)$/i.test(LK[0]) ? '💡 Where is Digital Technology used around the school?' : '💡 How does ' + LK[0] + ' use Digital Technology?') + (G.flags['link_' + n.id] ? '' : ' (+XP)')); acts.push('link'); }
      if (st && !G.assign[n.id]) { choices.push('📘 Assignment: ' + bank().topics[st.topics[G.level]]); acts.push('assign'); }
      if (st) { choices.push('❓ Ask me a revision question'); acts.push('rev'); }
      choices.push('Bye'); acts.push('bye');
      var idle = (n.idle && n.idle.length ? n.idle : st ? st.talk : null) || ['Hello, Cadet!']; if (n.kind === 'staff' && Math.random() < 0.3) idle = STAFF_QUIPS; if (n.kind === 'staff' && BC.day && BC.day.dark() && S.NIGHT_QUIPS && Math.random() < 0.6) idle = S.NIGHT_QUIPS;   // (v206: now and then, a dry aside)
      if (JB && JB.has(n.id) && done('job_' + n.id) && Math.random() < 0.35) idle = [JB.get(n.id).thanks];   // (v383: still pleased you put it back)
      var ch1 = await dialog([[n.id, esc(idle[Math.floor(Math.random() * idle.length)])]], choices), act = acts[ch1];
      if (act === 'job') { await offerJob(n, JQ); return; } if (act === 'jobwhere') { G.track = JQ.id; hudT = 0; save(); toast('📍 <b>' + esc(JQ.title) + '</b><small>' + esc(hintOf(JQ)) + '</small>', 5200); return; }
      if (act === 'link') {
        var seen = G.flags['link_' + n.id];
        await dialog(LK[2].map(function (t) { return [n.id, t]; }));
        var q = LK[3], ans = await dialog([[n.id, '<b>Quick check:</b> ' + q[0]]], q[1]);
        if (ans === q[2]) { sfx('good'); if (!seen) { G.flags['link_' + n.id] = 1; reward(25, 10); toast('💡 Spec link - ' + esc(LK[1]) + ' · +25 XP +10 bits'); checkPassive(); save(); } await dialog([[n.id, 'Spot on! ' + q[3]]]); }
        else { sfx('bad'); await dialog([[n.id, 'Not quite. ' + q[3] + ' Come back and try again any time.']]); }
      } else if (act === 'assign') {
        var topic = st.topics[G.level], tn = bank().topics[topic];
        var c = await talkBox(who, 'An assignment for you: <b>' + esc(tn) + '</b>. Three questions - get two right and I’ll sign it off.', ['Start the assignment', 'Not now']);
        if (c !== 0) return;
        var r = await quiz('Assignment · ' + st.subj, 3, topic, 2);
        if (r.pass) { G.assign[n.id] = true; reward(40, 20); await say(who, ['Signed off - ' + r.right + ' out of 3. Well done!']); banner('Assignment complete', esc(n.name) + ' · ' + esc(tn) + ' · +40 XP'); }
        else await say(who, [r.right + ' out of 3. Have another look at ' + tn + ' and come back to me.']);
      } else if (act === 'rev') { var ok2 = await card(pick(st.topics[G.level]), { title: 'Quick question · ' + st.subj }); if (ok2) reward(8, 2); }
    } finally { n.talking = false; save(); }
  }
  // (v272) the Cadet Squad: what they say as the story goes on, a tip from their CTF speciality, and a challenge of their own
  function storyCh() { if (done('f_boss')) return 8; if (done('k_test') || (G.q.f_climb && G.q.f_climb.started)) return 7; var c = 0; Object.keys(S.Q).forEach(function (k) { var q = S.Q[k]; if (q.main && done(k) && q.ch > c) c = q.ch; }); return c; }
  async function cadetTalk(n) {
    var rl = n.cadet, who = { name: '🚩 ' + n.name, role: n.role }, L = S.CADET_LINES || [], pool = L[Math.min(L.length - 1, storyCh())] || ['Hi!'];
    var line = pool[Math.floor(Math.random() * pool.length)].replace('{role}', rl.r), opts = [], acts = [];
    if (!G.flags['cadx_' + n.id]) { opts.push('🚩 Squad challenge · ' + rl.r + ' (+30 XP)'); acts.push('chal'); }
    opts.push(rl.ic + ' A tip from a ' + rl.r.toLowerCase() + ' specialist'); acts.push('tip');
    if (!G.citizens[n.id]) { opts.push('❓ Answer their revision question'); acts.push('q'); }
    opts.push('Bye'); acts.push('bye');
    var a = acts[await talkBox(who, esc(BC.cadetText ? BC.cadetText(line) : line), opts)];
    if (a === 'chal') { var q = rl.q, ord = shuffle([0, 1, 2, 3].slice(0, q[1].length)), r = await talkBox(who, esc(q[0]), ord.map(function (i) { return q[1][i]; }));
      if (ord[r] === 0) { G.flags['cadx_' + n.id] = 1; reward(30, 20); sfx('good'); var k = PUPILS.filter(function (p) { return p.named && G.flags['cadx_' + p.id]; }).length, tot = PUPILS.filter(function (p) { return p.named; }).length;
        await say(who, ['Flag captured! 🚩 ' + q[2]]); toast('🚩 <b>Squad challenge complete</b><small>' + k + ' of ' + tot + ' cadets · +30 XP +20 bits</small>', 3400);
        if (k === tot && tot > 2 && !G.flags.squadAll) { G.flags.squadAll = 1; reward(150, 100); banner('The whole Cadet Squad', 'Every squad challenge captured · +150 XP +100 bits'); } checkPassive(); save(); }
      else { sfx('bad'); await say(who, ['Not quite! Have another think and come back to me.']); } return; }
    if (a === 'tip') { await say(who, [rl.tip]); return; }
    if (a === 'q') return pupilQ(n, true);
  }
  async function pupilQ(n, asked) {   // a pupil with a question (Byte City's citizens)
    if (n.cadet && !asked) return cadetTalk(n);
    if (G.citizens[n.id]) { await say({ name: n.name, role: 'Pupil' }, [n.lines[0]]); return; }
    var ch = await talkBox({ name: n.name, role: 'Pupil' }, 'Hello! I’ve been wondering about something - can you help me with a question?', ['Sure, ask away', 'Maybe later']);
    if (ch !== 0) return;
    var bank0 = BC.qbankNow(); if (!bank0.length || !BC.Games || !BC.Games.single) return;
    busy++; var ok = false; try { ok = await BC.Games.single(bank0[(n.qi || 0) % bank0.length]); } finally { busy--; }
    if (ok) { G.citizens[n.id] = 1; reward(15, 15); toast('🙂 ' + esc(n.name) + ' thanks you · +15 bits +15 XP'); sfx('coin'); checkPassive(); save(); }
  }
  async function noticeBoard() {
    var n = ctfSolved();
    var c = await talkBox({ name: 'Notice board', role: 'Real CTF practice' }, 'NOTICE BOARD - Mr B’s CTF practice. Real capture-the-flag challenges to get ready for the competition. You have solved <b>' + n + '</b> so far on this computer.', ['🚩 Open the CTF challenge board', '📚 CTF lessons', 'Close']);
    if (c === 0) window.open('https://popcorn483.github.io/MrButlersCTF/index.html#board', '_blank'); if (c === 1) window.open('https://popcorn483.github.io/MrButlersCTF/index.html#lessons', '_blank');
    checkPassive();
  }
  async function kioskQuiz() {
    var today = new Date().toISOString().slice(0, 10);
    if (G.kiosk === today) { await talkBox({ name: 'Data Kiosk', role: 'Daily quiz' }, 'You’ve done today’s quiz. Come back tomorrow for a new one!'); return; }
    if (!BC.Games || !BC.Games.kiosk) return;
    busy++; var ok = false; try { ok = await BC.Games.kiosk(); } finally { busy--; }
    if (ok) { G.kiosk = today; reward(40, 30); toast('📊 Daily quiz done · +30 bits +40 XP'); save(); }
  }
  // ---- the classrooms' interactive boards: a three-question lesson at your own level (its topic chosen by the room), +XP the first
  //      time each board is passed ----
  function boardKey(o) { return Math.round(o.fx * 10) + ',' + Math.round(o.fz * 10) + ',' + Math.round(o.y); }
  // (v242) a department's board runs its own subject's quick-fire round (js/boardgames.js); the Digital Technology boards, the course quiz
  function boardSubject(o) { var z = BC.zoneAt ? BC.zoneAt(o.fx, o.y + 0.1, o.fz) || BC.zoneAt(o.x, o.y + 0.1, o.z) : null, id = z && z.dept ? z.dept.id : '';
    return /^(maths|english|science|lang|hum|bus|td|art|music|he|pe)$/.test(id) ? id : id === 'dt' ? 'dt' : 'general'; }
  async function useBoard(o) {
    var subj = boardSubject(o);
    if (subj !== 'dt' && !BC.BoardGames && BC.needLate) await BC.needLate();
    if (subj !== 'dt' && BC.BoardGames) { var k0 = boardKey(o), room = srName(o.x, o.y, o.z) || 'Classroom', sc = 0; G.boards = G.boards || {};
      busy++; try { sc = await BC.BoardGames.play(subj, room); } finally { busy--; }
      if (sc >= 5 && !G.boards[k0]) { G.boards[k0] = 1; reward(25, 10); toast('🖥️ Board complete: <b>' + esc(BC.BoardGames.title(subj)) + '</b> · ' + sc + ' · +25 XP +10 bits · ' + Object.keys(G.boards).length + ' boards used'); }
      else if (sc > 0) toast('🖥️ ' + esc(BC.BoardGames.title(subj)) + ' · ' + sc + (sc >= 5 ? ' - nice!' : ' - five or more earns the board'));
      checkPassive(); save(); return; }
    var B = bank(), k = boardKey(o), topic = Math.abs(Math.round(o.fx * 3 + o.fz * 7)) % B.topics.length; G.boards = G.boards || {};
    var r = await quiz('🖥️ ' + (srName(o.x, o.y, o.z) || 'Classroom') + ' · ' + B.topics[topic], 3, topic, 2);
    if (r.pass && !G.boards[k]) { G.boards[k] = 1; reward(25, 10); toast('🖥️ Lesson passed: <b>' + esc(B.topics[topic]) + '</b> · ' + r.right + '/3 · +25 XP +10 bits · ' + Object.keys(G.boards).length + ' boards used'); }
    else if (r.pass) toast('🖥️ ' + r.right + '/3 - good revision.'); else toast('🖥️ ' + r.right + '/3 - try this board again when you’re ready.');
    checkPassive(); save();
  }
  async function station(o) {
    if (o.corrupt && !o.corrupt.dead) { toast('🛑 <b>' + esc(o.name) + '</b> will not start - <b>' + esc(o.corrupt.name) + '</b>, a glitch bot, is corrupting it. Debug the bot first.', 5000); return; }
    if (!BC.Arcade && BC.needLate) await BC.needLate();
    if (!BC.Arcade || !BC.Arcade[o.id]) { toast('This station is out of order.'); return; }
    busy++; var sc = 0; try { sc = await BC.Arcade[o.id](); } finally { busy--; }
    var a = G.arcade[o.id] || (G.arcade[o.id] = { best: 0, done: false }); sc = +sc || 0;
    if (sc > a.best) a.best = sc;
    if (!a.done && sc >= o.pass) { a.done = true; reward(30, 20); toast('🕹️ ICT station complete: <b>' + esc(o.name) + '</b> · +30 XP +20 bits'); }
    checkPassive(); save();
  }
  // (v446) an infected area's famous malware: 'file' - its ordinary malware is deleted, so its threat file (in the school) can be read;
  //  'found' - read: go back and run a threat scan at the area's network node to draw it out; null - neither (still malware about, or
  //  done)
  function czone(id) { var Z = BC.Combat && BC.Combat.zones ? BC.Combat.zones() : []; return Z.filter(function (z) { return z.id === id; })[0] || null; }
  function threatState(id) { if (!G) return null; var z = czone(id); if (!z || !z.awaitBoss || z.secured) return null; return G.flags['thr_' + id] ? 'found' : 'file'; }
  function threatOf(id) { return THREATS.filter(function (o) { return o.zone === id; })[0] || null; }
  function guideTo(p, name, key) { var zn = BC.zones ? BC.zones.zoneOf(p.x, p.y, p.z) : null; G.zpt = { x: p.x, y: p.y, z: p.z, name: name, zone: zn ? zn.name : '' }; G.guide = key; G.trackZone = null; GW = null; save(); hudT = 0; }
  function bossClue(z) { var o = threatOf(z.id), F = BC.Combat.famous(z.id); if (!o || !F) return;   // (the area's ordinary malware just deleted: off to its file)
    guideTo(o, 'Threat file · ' + o.room, 'z:clue:' + z.id);
    setTimeout(function () { toast('🔎 <b>Find the threat file</b> on ' + esc(z.name) + '\'s famous malware<small>It is in the ' + esc(o.room) + ' (' + storeyName(o.y) + ') · follow the arrow at the top</small>', 6000); }, 4200); }
  async function openThreat(o) {
    var F = BC.Combat.famous(o.zone), z = czone(o.zone); if (!F || !z) return; var first = !G.flags['thr_' + o.zone];
    G.flags['thr_' + o.zone] = 1; if (first) { reward(25, 15); sfx('quest'); }
    await dialog([['pix', '<b>⚠️ THREAT FILE: ' + esc(F.nm) + ' (' + F.yr + ')</b> · ' + esc(F.kind)], ['pix', esc(F.fact)], ['pix', '🛡️ <b>How to beat it:</b> ' + esc(o.def)],
      ['pix', 'It is what is controlling <b>' + esc(z.name) + '</b>. Go back to the area\'s ' + (z.node ? z.node.icon + ' ' + esc(z.node.kind) : 'network node') + ' and run a threat scan there to draw it out.']]);
    if (z.node) guideTo({ x: z.node.x, y: z.node.y, z: z.node.z }, z.name + ' · ' + (z.node.kind || 'network node'), 'z:scan:' + z.id);
    toast('📡 <b>Run the threat scan</b> at ' + esc(z.name) + '\'s ' + (z.node ? esc(z.node.kind) : 'network node') + '<small>Follow the arrow · ' + (first ? '+25 XP +15 bits · ' : '') + 'press the button by it to draw out ' + esc(F.nm) + '</small>', 6000); save(); }
  function runScan(z) { if (busy || !BC.Combat.summon) return; var e = BC.Combat.summon(z.id); if (!e) return;
    if (G.guide && /^z:(scan|clue):/.test(G.guide)) { G.guide = null; G.zpt = null; } G.trackZone = z.id; save(); hudT = 0; }
  async function openEgg(e) {
    var first = !G.flags['egg_' + e.id];
    if (first) { G.flags['egg_' + e.id] = 1; reward(30, 25); sfx('quest'); toast('🥚 Easter egg found: <b>' + esc(e.name) + '</b> · +30 XP +25 bits'); }
    var c = await dialog(e.lines.map(function (t) { return ['pix', esc(t)]; }), e.url ? [e.btn, 'Close'] : null);
    if (e.url && c === 0) window.open(e.url, '_blank');
    checkPassive(); save();
  }
  // ---------------- the Wardrobe Mirror (v480) ----------------
  // You step up to the glass and the view turns to the mirror's view of you, so every change shows as you make it: your robot in the
  //  top of the screen (a phone held upright) or to the left (sideways, or a computer), the choices in a panel by it - tabs for the body,
  //  face, head, back, style and colours; tiles for each choice, with what you have still to buy or earn shown locked; swatches for
  //  the colours and one to pick any colour. Drag to turn round. Surprise me, Undo, Done. In play, the glass reflects you and anyone
  //  near it (mirrorReflect). The Prologue's step to choose your look counts once you have chosen it - before Mr Butler asks, or in an
  //  earlier game on this device - and he notices rather than sending you back.
  var MIRV = null, MIRS = {};
  var WD_ICON = { body: { bot: '🤖', rover: '🚙', drone: '🛸', tank: '🚜', mech: '🦾', cube: '🧊' }, eyes: { two: '👀', one: '🔵', visor: '📟', sleepy: '😴', happy: '😊', cool: '😎' },
    hat: { none: '⭕', quiff: '💇', spikes: '⚡', bun: '🍡', cap: '🧢', beanie: '🧶', tophat: '🎩', antenna: '📡', headphones: '🎧', crown: '👑', cone: '🚧', propeller: '🚁', halo: '😇', wizard: '🧙', grad: '🎓' },
    back: { none: '⭕', pack: '🎒', cape: '🦸', wings: '🕊️', jet: '🚀' }, pattern: { belly: '📺', none: '⬜', stripes: '🏁', spots: '🔩', overalls: '🔋', uniform: '👔' } };
  var WD_TABS = [['body', 'Body', '🤖'], ['eyes', 'Face', '👀'], ['hat', 'Head', '🎩'], ['back', 'Back', '🎒'], ['pattern', 'Style', '👔'], ['col', 'Colours', '🎨']];
  var WD_COLS = [['c1', 'Body'], ['c2', 'Trim'], ['c3', 'Details'], ['iris', 'Eye glow']];
  var WD_GLOW = ['#2e86de', '#54a0ff', '#48dbfb', '#00d2d3', '#1dd1a1', '#3df5a6', '#10ac84', '#b8f53d', '#feca57', '#ff9f43', '#e67e22', '#ee5253', '#c0392b', '#ff6b81', '#ff9ff3', '#c8a2ff', '#8e44ad', '#5f27cd', '#f5f6fa'];
  function owns(cat, o) { return (!o.cost && !o.unlock) || !!(G && G.owned && G.owned[cat + ':' + o.id]); }   // (bought, or a quest's reward - the jet pack and the graduation cap had been free to anyone)
  function wdPalette(k) { var O = BC.Char.OPTIONS; return k === 'iris' ? WD_GLOW : ['#1f3a73', '#8e1b2f', '#c8202f', '#e2b13c'].concat((O.colours || []).filter(function (c) { return c !== '#a0522d'; })); }   // (the school's navy, maroon, red and gold first; nineteen and one of your own - two even rows)
  function wdSame(a, b) { return ['body', 'eyes', 'hat', 'back', 'pattern', 'c1', 'c2', 'c3', 'iris'].every(function (k) { return String(a[k]).toLowerCase() === String(b[k]).toLowerCase(); }); }
  // a look carried into a new game keeps only what is free to wear in it
  function wdClean(lk) { var O = BC.Char && BC.Char.OPTIONS, D = BC.avatarDefault || {}, o = Object.assign({}, D, lk || {}); if (!O) return o;
    ['body', 'eyes', 'hat', 'back', 'pattern'].forEach(function (c) { var it = (O[c] || []).filter(function (x) { return x.id === o[c]; })[0]; if (!it || it.cost || it.unlock) o[c] = D[c] || (O[c][0] && O[c][0].id); }); return o; }
  // the camera at the mirror (js/app.js asks each frame): in front of you, looking back; you framed clear of the panel
  BC.mirrorCam = function (vw, dt) {
    if (!MIRV) return null; var n = MIRV.n, ry = n.ry0 || 0, fx = Math.sin(ry), fz = Math.cos(ry);
    if (!MIRV.drag && !MIRV.free) MIRV.spin = Math.sin((T - MIRV.t0) * 0.55) * 0.42;   // (a slow turn one way and the other, until you turn it yourself)
    var asp = (window.innerWidth || 1) / (window.innerHeight || 1), port = asp < 1, fov = port ? 1.7 : 1.0, sx = port ? 0 : -0.38, sy = port ? 0.5 : 0.02;
    var hgt = { mech: 1.8, drone: 1.6, rover: 1.45, tank: 1.35, cube: 1.15 }[BC.avatarLook.body] || 1.5, C = [vw[0], vw[1] + hgt * 0.5, vw[2]];
    var room = (vw[0] - n.x) * fx + (vw[2] - n.z) * fz, dist = Math.max(0.9, Math.min(2.25, room + 0.25)),   /* (the camera where the glass is - the mirror's own view - or a step back into it: the mirror is left out while you use it) */ eye = [vw[0] - fx * dist, vw[1] + Math.min(1.2, hgt * 0.7), vw[2] - fz * dist];
    var d = [C[0] - eye[0], C[1] - eye[1], C[2] - eye[2]], dl = Math.hypot(d[0], d[1], d[2]) || 1, rt = [-d[2], 0, d[0]], rl = Math.hypot(rt[0], rt[2]) || 1; rt = [rt[0] / rl, 0, rt[2] / rl];
    var tv = Math.tan(fov / 2), th = tv * asp, ox = -sx * dl * th, oy = -sy * dl * tv;
    return { eye: eye, target: [C[0] + rt[0] * ox, C[1] + oy, C[2] + rt[2] * ox], fov: fov, ry: ry + Math.PI + MIRV.spin };
  };
  function wardrobe(n) {
    var O = BC.Char && BC.Char.OPTIONS; n = n || npc('wardrobe'); if (!O || !n || MIRV || !G) return;
    busy++; var look = BC.avatarLook, look0 = JSON.parse(JSON.stringify(look)), tab = 'body';
    // (step up to the glass - about two metres in front of it, facing it)
    var ry = n.ry0 || 0, fx = Math.sin(ry), fz = Math.cos(ry);
    //  (with room behind you too, where you can: closing the mirror, the camera comes back behind you - by a wall it would be in your head)
    [true, false].some(function (wantBack) { return [1.9, 2.15, 1.65, 2.45, 1.4].some(function (k) { var x = n.x + fx * k, z = n.z + fz * k, y = floorAt(x, z, n.y + 0.3); if (Math.abs(y - n.y) > 0.3 || !clearAt(x, z, y, 0.28, null)) return false;
      if (wantBack && !(clearAt(x + fx * 0.8, z + fz * 0.8, y, 0.15, null) && clearAt(x + fx * 1.4, z + fz * 1.4, y, 0.15, null))) return false;
      me.x = x; me.y = y; me.z = z; me.vy = 0; if (me.view) { me.view[0] = x; me.view[1] = y; me.view[2] = z; } return true; }); });
    me.yaw = ry; me.pitch = 0.04;
    MIRV = { n: n, spin: 0, free: false, drag: null, t0: T }; document.body.classList.add('wd-open');
    var box = el('div', { id: 'gWard', class: 'wd' }, '<div class="wd-spin"><span>↔ Drag to turn round</span></div><div class="wd-panel" role="dialog" aria-label="Wardrobe Mirror">' +
      '<div class="wd-hd"><div><b>🪞 Wardrobe Mirror</b><small>Changes show straight away</small></div><button class="wd-x" data-a="done" aria-label="Done">✕</button></div>' +
      '<div class="wd-tabs">' + WD_TABS.map(function (t) { return '<button data-t="' + t[0] + '"><i>' + t[2] + '</i>' + t[1] + '</button>'; }).join('') + '</div>' +
      '<div class="wd-body"></div><div class="wd-ft"><button class="wd-sec" data-a="rand">🎲 Surprise me</button><button class="wd-sec" data-a="undo">↺ Undo</button><button class="wd-pri" data-a="done">Done ✓</button></div></div>');
    var body = box.querySelector('.wd-body'), spin = box.querySelector('.wd-spin');
    function tiles(c) {
      var L = (O[c] || []).slice().sort(function (a, b) { return (owns(c, b) ? 1 : 0) - (owns(c, a) ? 1 : 0); });
      return '<div class="wd-grid">' + L.map(function (o) { var own = owns(c, o), on = look[c] === o.id;
        return '<button class="wd-tile' + (on ? ' on' : '') + (own ? '' : ' lock') + '" data-c="' + c + '" data-i="' + o.id + '"' + (on ? ' aria-pressed="true"' : '') + '><i>' + ((WD_ICON[c] || {})[o.id] || '•') + '</i><b>' + esc(o.name) + '</b>' +
          (own ? '' : '<small>' + (o.cost ? '🔒 🪙 ' + o.cost + ' · Mod Shop' : '🔒 Quest reward') + '</small>') + '</button>'; }).join('') + '</div>';
    }
    function colours() {
      return WD_COLS.map(function (k) { var cur = String(look[k[0]] || '#888888').toLowerCase(), pal = wdPalette(k[0]);
        return '<div class="wd-crow"><span>' + k[1] + '</span><div class="wd-sw">' + pal.map(function (c) { return '<button class="sw' + (c.toLowerCase() === cur ? ' on' : '') + '" data-k="' + k[0] + '" data-v="' + c + '" style="background:' + c + '" aria-label="' + k[1] + ' ' + c + '"></button>'; }).join('') +
          '<label class="sw cust' + (pal.map(function (c) { return c.toLowerCase(); }).indexOf(cur) < 0 ? ' on' : '') + '" title="Any colour"' + (pal.map(function (c) { return c.toLowerCase(); }).indexOf(cur) < 0 ? ' style="background:' + cur + '"' : '') + '><input type="color" data-k="' + k[0] + '" value="' + cur + '"><span>+</span></label></div></div>'; }).join('');
    }
    function paint(keep) {
      box.querySelectorAll('.wd-tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.t === tab); });
      var st = keep ? body.scrollTop : 0; body.innerHTML = tab === 'col' ? colours() : tiles(tab); body.scrollTop = st;
      box.querySelector('[data-a="undo"]').disabled = wdSame(look, look0);
    }
    function finish() {
      if (!MIRV) return; box.remove(); document.removeEventListener('keydown', onKey, true); document.body.classList.remove('wd-open'); MIRV = null; busy--;
      G.look = Object.assign({}, look); G.flags.looked = 1; me.pitch = 0.04; sfx('good');
      var adv = false; activeQuests().slice().forEach(function (Q) { var s0 = stepOf(Q); if (s0 && s0.kind === 'custom') { advanceQ(Q); adv = true; } });
      if (!adv) toast('🪞 <b>Looking sharp!</b><small>Come back to the mirror any time to change your look.</small>');
      save();
    }
    function onKey(e) { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); finish(); } }
    document.addEventListener('keydown', onKey, true);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !box.contains(b)) return;
      if (b.dataset.t) { tab = b.dataset.t; sfx('click'); paint(); return; }
      if (b.dataset.a === 'done') return finish();
      if (b.dataset.a === 'undo') { Object.assign(look, look0); sfx('click'); paint(true); return; }
      if (b.dataset.a === 'rand') { ['body', 'eyes', 'hat', 'back', 'pattern'].forEach(function (c) { var L = (O[c] || []).filter(function (o) { return owns(c, o); }); if (L.length) look[c] = L[Math.floor(Math.random() * L.length)].id; });
        var pal = wdPalette('c1'), a = pal[Math.floor(Math.random() * pal.length)], c2 = pal[Math.floor(Math.random() * pal.length)]; if (c2 === a) c2 = '#f5f6fa';
        look.c1 = a; look.c2 = c2; look.c3 = pal[Math.floor(Math.random() * pal.length)]; look.iris = WD_GLOW[Math.floor(Math.random() * WD_GLOW.length)]; sfx('coin'); paint(true); return; }
      if (b.dataset.k) { look[b.dataset.k] = b.dataset.v; sfx('click'); paint(true); return; }
      if (b.dataset.c) { var c = b.dataset.c, o = (O[c] || []).filter(function (x) { return x.id === b.dataset.i; })[0]; if (!o) return;
        if (!owns(c, o)) { sfx('bad'); toast(o.cost ? '🛍️ <b>' + esc(o.name) + '</b> is in Modz’s Mod Shop<small>🪙 ' + o.cost + ' bits · buy it there, then wear it here</small>' : '🏆 <b>' + esc(o.name) + '</b> is a quest reward<small>Keep going with the story to earn it</small>'); return; }
        look[c] = o.id; sfx('click'); paint(true); }
    });
    box.addEventListener('input', function (e) { var t = e.target; if (t && t.dataset && t.dataset.k) { look[t.dataset.k] = t.value; var lb = t.parentNode; if (lb) { lb.style.background = t.value; } box.querySelectorAll('.sw[data-k="' + t.dataset.k + '"]').forEach(function (x) { x.classList.remove('on'); }); if (lb) lb.classList.add('on'); box.querySelector('[data-a="undo"]').disabled = wdSame(look, look0); } });
    spin.addEventListener('pointerdown', function (e) { MIRV.drag = { x: e.clientX, s: MIRV.spin }; MIRV.free = true; try { spin.setPointerCapture(e.pointerId); } catch (x) {} spin.classList.add('used'); e.preventDefault(); });
    spin.addEventListener('pointermove', function (e) { if (MIRV && MIRV.drag) MIRV.spin = MIRV.drag.s + (e.clientX - MIRV.drag.x) * 0.012; });
    ['pointerup', 'pointercancel'].forEach(function (k) { spin.addEventListener(k, function () { if (MIRV) MIRV.drag = null; }); });
    paint();
  }
  // the mirror itself: a cheval glass on a turned walnut stand (js/sculpt.js), its glass lit round the edge - brighter as you come up
  function mirrorModel(R, n) {
    if (MIRV && MIRV.n === n && R.pass !== 'shadow') return;   // (you are looking out of it)
    var mc = R.meshCache, MI = BC.Sculpt.mirror(R), W0 = M4.trs(n.x, n.y, n.z, n.ry0 || 0), WOOD = [0.3, 0.185, 0.105], WOOD2 = [0.2, 0.125, 0.07], BRASS = [0.82, 0.64, 0.33];
    function at(m, x, y, z, sx, sy, sz, rx, rz) { return M4.mul(m, M4.trs(x, y, z, 0, sx === undefined ? 1 : sx, sy === undefined ? 1 : sy, sz === undefined ? 1 : sz, rx || 0, rz || 0)); }
    [-1, 1].forEach(function (sd) {
      R.draw(mc.scMirPost, at(W0, sd * MI.PX, 0, -0.03), WOOD, 0, 6); R.draw(mc.scMirFoot, at(W0, sd * MI.PX, 0, 0), WOOD, 0, 6);
      R.draw(mc.cyl, at(W0, sd * (MI.PX - 0.05), MI.PY, -0.03, 0.022, 0.1, 0.022, 0, Math.PI / 2), BRASS, 0, 9);   // (the pivot)
      R.draw(mc.sph, at(W0, sd * (MI.PX + 0.035), MI.PY, -0.03, 0.04, 0.04, 0.04), BRASS, 0, 9); });   // (its knob)
    R.draw(mc.cyl, at(W0, 0, 0.17, -0.03, 0.024, 2 * MI.PX, 0.024, 0, Math.PI / 2), WOOD, 0, 6);   // (the stretcher)
    var WA = at(W0, 0, MI.PY, -0.03, 1, 1, 1, -0.05);   // (the glass and its frame, leaning back a little on the pivots)
    R.draw(mc.scMirFrame, WA, WOOD, 0, 6); R.draw(mc.scMirBack, WA, WOOD2, 0, 6); R.draw(mc.scMirGlass, WA, [0.8, 0.84, 0.86], 0, 35);
    if (R.pass === 'shadow') return;
    var nr = Math.hypot(me.x - n.x, me.z - n.z) < 3.4 && Math.abs(me.y - n.y) < 1.5;
    R.draw(mc.scMirLed, WA, [0.4, 1, 0.78, 1], nr ? 0.75 + 0.2 * Math.sin(T * 3) : 0.4);
    mirrorReflect(R, WA, n);
  }
  // what is in front of the glass, seen in it: drawn reflected through the glass's plane, only where the glass shows (the stencil)
  //  and with nothing behind it in the way (the depth there set back to the far plane first, then put back) - you, and up to two others
  function mirrorReflect(R, WA, mn) {
    var gl = R.gl, mc = R.meshCache, e = R.camEye, cam = BC.replica && BC.replica.cam; if (!gl || !e || !BC.Char || !cam || MIRS.off) return;
    var nl = Math.hypot(WA[8], WA[9], WA[10]) || 1, nv = [WA[8] / nl, WA[9] / nl, WA[10] / nl], p = [WA[8] * 0.006 + WA[12], WA[9] * 0.006 + WA[13], WA[10] * 0.006 + WA[14]];
    function front(x, y, z) { return (x - p[0]) * nv[0] + (y - p[1]) * nv[1] + (z - p[2]) * nv[2]; }
    if (front(e[0], e[1], e[2]) < 0.05) return;   // (from behind it: nothing to see)
    var fw = [cam.target[0] - e[0], cam.target[1] - e[1], cam.target[2] - e[2]]; if ((p[0] - e[0]) * fw[0] + (p[1] - e[1]) * fw[1] + (p[2] - e[2]) * fw[2] <= 0 || Math.hypot(p[0] - e[0], p[2] - e[2]) > 14) return;   // (behind you, or too far to matter)
    var L = [], v = me.view || [me.x, me.y, me.z];
    if (started && !me.fly) { var fd = front(v[0], v[1] + 0.8, v[2]); if (fd > 0.15 && fd < 7 && Math.hypot(v[0] - p[0], v[2] - p[2]) < 8)
      L.push([BC.avatarLook, { t: T, walk: MIRV ? 0 : Math.min(1.3, (me.speed || 0) / 2.6), seed: 1, air: me.onGround === false ? 1 : 0, sit: !!BC.sitLock, seat: BC.sitLock ? 0.46 : undefined }, v[0], v[1], v[2], me.third ? me.ry : me.yaw + Math.PI]); }
    NPCS.filter(function (o) { if (o.object || o.duck || !o.look || !npcVisible(o) || Math.abs(o.y - mn.y) > 1.5) return false; o._mf = front(o.x, o.y + 0.8, o.z); o._md = Math.hypot(o.x - p[0], o.z - p[2]); return o._mf > 0.25 && o._md < 5; })
      .sort(function (a, b) { return a._md - b._md; }).slice(0, 2).forEach(function (o) { L.push([o.look, { t: T + o.seed, walk: o.walk || 0, seed: o.seed, sit: !!o.sit, seat: o.sit && !(o.look && o.look.human) ? 0.47 : undefined, talk: !!o.talking }, o.x, o.y, o.z, o.ry]); });
    if (!L.length) return;
    if (MIRS.sb === undefined) { try { MIRS.sb = gl.getParameter(gl.STENCIL_BITS) || 0; } catch (x) { MIRS.sb = 0; } } if (!MIRS.sb) return;
    var d2 = 2 * (p[0] * nv[0] + p[1] * nv[1] + p[2] * nv[2]), RM = [];
    for (var c = 0; c < 3; c++) for (var r = 0; r < 4; r++) RM.push(r === 3 ? 0 : (r === c ? 1 : 0) - 2 * nv[r] * nv[c]);
    RM.push(d2 * nv[0], d2 * nv[1], d2 * nv[2], 1);
    try {
      gl.enable(gl.STENCIL_TEST); gl.stencilMask(0xff); gl.clearStencil(0); gl.clear(gl.STENCIL_BUFFER_BIT);
      gl.colorMask(false, false, false, false); gl.depthMask(false); gl.depthFunc(gl.LEQUAL); gl.stencilFunc(gl.ALWAYS, 1, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
      R.draw(mc.scMirGlass, WA, null, 0, 35);   // (1: where the glass shows)
      gl.stencilFunc(gl.EQUAL, 1, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); gl.depthMask(true); gl.depthFunc(gl.ALWAYS); gl.depthRange(1, 1);
      R.draw(mc.scMirGlass, WA, null, 0, 35); gl.depthRange(0, 1);   // (2: nothing behind it - the wall - in the way)
      gl.colorMask(true, true, true, true); gl.depthFunc(gl.LESS); gl.frontFace(gl.CW);
      L.forEach(function (q) { BC.Char.draw(R, q[0], Object.assign(q[1], { preM: RM }), q[2], q[3], q[4], q[5]); });   // (3: the reflections - turned over, so their faces wind the other way)
    } finally {
      gl.frontFace(gl.CCW); gl.colorMask(false, false, false, false); gl.depthFunc(gl.ALWAYS); gl.stencilFunc(gl.EQUAL, 1, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.ZERO); gl.depthMask(true);
      R.draw(mc.scMirGlass, WA, null, 0, 35);   // (4: the glass's own depth back, and the stencil cleared)
      gl.colorMask(true, true, true, true); gl.depthFunc(gl.LESS); gl.disable(gl.STENCIL_TEST);
    }
  }
  function shop(n) {
    var O = BC.Char && BC.Char.OPTIONS; if (!O) return;
    busy++; var box = el('div', { style: 'position:fixed;inset:0;z-index:24;display:grid;place-items:center;background:rgba(6,10,16,.6)' });
    function render() {
      var cats = ['hat', 'eyes', 'back', 'pattern'], names = { hat: 'Hats', eyes: 'Eyes', back: 'Back items', pattern: 'Patterns' };
      box.innerHTML = '<div class="jn"><h2>🛍️ Modz’s Mod Shop</h2><small style="color:#9fb3c8">🪙 ' + G.bits + ' bits · buy it here, wear it at the Wardrobe Mirror</small>' + cats.map(function (c) {
        var items = (O[c] || []).filter(function (o) { return o.cost; }); if (!items.length) return '';
        return '<h3>' + names[c] + '</h3><div style="display:flex;flex-wrap:wrap;gap:6px">' + items.map(function (o) { var own = owns(c, o); return '<button data-c="' + c + '" data-i="' + o.id + '" style="background:' + (own ? '#2e7d5b' : '#25344a') + '">' + esc(o.name) + ' · ' + (own ? '✅' : '🪙 ' + o.cost) + '</button>'; }).join('') + '</div>';
      }).join('') + '<div style="margin-top:14px;text-align:right"><button id="gSdone" style="background:#2e7d5b">Close</button></div></div>';
      box.querySelectorAll('button[data-c]').forEach(function (b) { b.onclick = function () {
        var c = b.dataset.c, o = O[c].filter(function (x) { return x.id === b.dataset.i; })[0];
        if (owns(c, o)) { BC.avatarLook[c] = o.id; G.look = Object.assign({}, BC.avatarLook); toast('Wearing ' + esc(o.name)); save(); return; }
        if (G.bits < o.cost) { sfx('bad'); toast('Not enough bits - collect data packets, defeat malware and finish quests!'); return; }
        G.bits -= o.cost; G.owned[c + ':' + o.id] = 1; BC.avatarLook[c] = o.id; G.look = Object.assign({}, BC.avatarLook); sfx('coin'); toast('🛍️ Bought and wearing ' + esc(o.name)); save(); render(); }; });
      box.querySelector('#gSdone').onclick = function () { box.remove(); busy--; };
    }
    render();
  }

  async function duel(b) {
    b.fight = true; var who = { name: b.name, role: 'Glitch bot · ' + jobOf(b) };
    await talkBox(who, '<i>KZZT. ' + esc(['UNAUTHORISED USER DETECTED.', 'SCRAMBLING… SCRAMBLING…', 'YOU CANNOT PATCH ME.', 'ERROR ERROR ERROR.'][b.i % 4]) + '</i><br>Answer correctly to debug it. Wrong answers damage your integrity.', ['Debug it']);
    while (b.hp > 0 && G.integ > 0) {
      var ok = await card(pick(null), { title: 'Debugging ' + b.name, bars: bars(b.hp, 3, b.name) });
      if (ok) { b.hp--; } else { G.integ = Math.max(0, G.integ - 20); }
    }
    b.fight = false;
    if (b.hp <= 0) { b.dead = T; b.hp = 3; G.botN++; reward(25, 10); var tg = botTarget(b); if (tg) tg.corrupt = null;
      toast('🤖 ' + esc(b.name) + ' debugged! <b>+25 XP</b> · +10 bits' + (tg ? '<br>' + (b.tgt.kind === 'relay' ? '📡 The <b>' + esc(tg.name) + '</b> relay works again - fast travel is back.' : '🕹️ The <b>' + esc(tg.name) + '</b> cabinet is working again.') : '')); checkPassive(); }
    else crash();
    save();
  }
  function bars(hp, max, who) { return '<div>' + who + '<div class="gh-bar hp"><i style="width:' + (hp / max * 100) + '%"></i></div></div><div>Your integrity<div class="gh-bar"><i style="width:' + G.integ + '%"></i></div></div>'; }
  async function trial(t) {
    var who = { name: 'Firewall pylon', role: t.name };
    var c = await talkBox(who, '<b>Firewall Trial: ' + esc(t.name) + '</b><br>Five questions from across ' + esc(bank().long) + '. Get four right to break this part of the firewall.', ['Begin the trial', 'Not yet']);
    if (c !== 0) return;
    var r = await quiz('Firewall Trial · ' + t.name, 5, null, 4);
    if (r.pass) { G.trials[t.id] = true; reward(60, 40); banner('Trial passed: ' + t.name, r.right + '/5 · +60 XP'); checkPassive(); }
    else toast('🔥 ' + r.right + '/5 - the firewall holds. Try the trial again.');
  }
  var bossBusy = false;
  async function bossFight() {
    if (bossBusy || G.boss) return; bossBusy = true;
    var who = { name: 'THE GLITCH', role: '???' };
    await say(who, ['S̷o̴ ̶y̵o̷u̴ ̸c̵l̶i̵m̶b̸e̷d̴ ̷u̷p̸ ̶h̴e̵r̴e̷,̶ ̵C̵a̷d̷e̷t̸.', 'I̸ ̷a̶m̴ ̶e̶v̵e̴r̸y̷ ̷b̶u̶g̶ ̷y̸o̵u̵ ̷n̷e̶v̸e̴r̷ ̶f̴i̸x̷e̶d̴.̷ ̵Y̶o̴u̴ ̵c̴a̴n̸n̵o̵t̵ ̴p̵a̴t̵c̶h̴ ̵m̵e̵.', 'Answer fast. Each correct answer strips away part of THE GLITCH. You have 25 seconds a question.']);
    while (BOSS.hp > 0 && G.integ > 0) {
      var ok = await card(pick(null), { title: 'THE GLITCH', bars: bars(BOSS.hp, BOSS.max, 'THE GLITCH'), timer: 25 });
      if (ok) { BOSS.hp--; if (BOSS.hp === 5) toast('⚡ THE GLITCH: <i>R̸E̷R̷O̶U̵T̷I̷N̴G̸…</i>'); if (BOSS.hp === 2) toast('⚡ THE GLITCH is breaking up!'); }
      else G.integ = Math.max(0, G.integ - 20);
    }
    if (BOSS.hp <= 0) {
      G.boss = true; reward(200, 150);
      await say({ name: 'ADA', role: 'The school’s AI (restored)' }, ['…Rebooting. Backup restored. Hello, Cadet. Thank you.', 'THE GLITCH has been removed and NullSec’s worm is quarantined. Every system in the school is back under control.', 'Mr Butler will want to hear about this.']);
      checkPassive();
    } else { BOSS.hp = Math.max(BOSS.hp, Math.ceil(BOSS.max / 2)); crash(); }
    bossBusy = false; save();
  }
  function crash() {
    UI.crash.hidden = false; busy++;
    setTimeout(function () {
      UI.crash.hidden = true; busy--; G.integ = 100;
      var c = CASTLE && Math.hypot(me.x - CASTLE.x, me.z - CASTLE.z) < 40;
      if (c) { me.x = CASTLE.x - 6; me.z = CASTLE.z + 10.5; me.y = CASTLE.y; } else { me.x = SPAWN[0]; me.y = SPAWN[1]; me.z = SPAWN[2]; }
      me.vy = 0; save();
    }, 1600);
  }

  // what's in reach for E
  function nearest() {
    // (v267: what you are looking at wins over what is merely nearest - each candidate scored by its distance plus how far off your
    //  line of sight it is (a metre and a half for something beside you, three behind); things you can only sit on or read count a
    //  little less than people and quests, so a crowded room no longer hands you the wrong one)
    var best = null, bd = 1e9, HY = me.fly ? 3.5 : 0, fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw);
    function S(x, z, d) { var dx = x - me.x, dz = z - me.z, L = Math.hypot(dx, dz); if (L < 0.35) return d; return d + 1.5 * (1 - (dx * fx + dz * fz) / L); }
    NPCS.forEach(function (n) { if (!npcVisible(n)) return; var d = Math.hypot(n.x - me.x, n.z - me.z); var sN = S(n.x, n.z, d) - (d < 3.4 && pendingFor(n.id) ? 1.2 : 0);   /* (v456: someone your quest is waiting on wins over a pupil passing between you - in the crowd at reception you got a chat with a pupil, not Mr Butler) */ if (d < 3.4 && Math.abs(n.y - me.y) < 1.5 + HY && sN < bd) { bd = sN; var q = pendingFor(n.id);
      best = { k: 'npc', o: n, label: (n.object ? 'Use the ' : 'Talk to ') + n.name + (q ? ' · ' + (stepOf(q).kind === 'game' ? '🎮 ' : '💬 ') + q.title : n.cadet && !G.flags['cadx_' + n.id] ? ' · 🚩 squad challenge' : n.kind === 'pupil' && !G.citizens[n.id] ? ' · ❓ a question' : n.cadet ? ' · 🚩 Cadet Squad' : '') }; } });
    SCAFS.forEach(function (q) { if (G.flags['scaf_' + q.id]) return; var d = Math.hypot(q.x - me.x, q.z - me.z); var sQ = S(q.x, q.z, d); if (d < 2.2 && Math.abs(q.y - me.y) < 1.4 && sQ < bd) { bd = sQ; best = { k: 'cache', o: q, label: '📦 Open the data cache · ' + q.name + ' scaffold climb' }; } });
    (BC.BOARDS || []).forEach(function (o) { var d = Math.hypot(o.x - me.x, o.z - me.z); var sB = S(o.x, o.z, d) + 0.3; if (d < 2.3 && Math.abs(o.y - me.y) < 1.5 + HY && sB < bd) { bd = sB; var k = boardKey(o);
      var sj = o._sj || (o._sj = boardSubject(o)); best = { k: 'board', o: o, label: '🖥️ Use the interactive board · ' + (sj === 'dt' || !BC.BoardGames ? 'a ' + bank().name + ' lesson' : BC.BoardGames.title(sj)) + (G.boards && G.boards[k] ? ' ✅' : '') }; } });
    openStations().forEach(function (o) { var d = Math.hypot(o.x - me.x, o.z - me.z); var sT = S(o.x, o.z, d); if (d < 2.6 && Math.abs(o.y - me.y) < 1.5 + HY && sT < bd) { bd = sT; best = { k: 'station', o: o, label: (o.corrupt && !o.corrupt.dead ? '🛑 ' + o.name + ' - corrupted by ' + o.corrupt.name : 'Play the ICT station: ' + o.name + ' · ' + o.topic + (G.arcade[o.id] && G.arcade[o.id].done ? ' ✅' : '')) }; } });
    EGGS.forEach(function (o) { var d = Math.hypot(o.x - me.x, o.z - me.z); var sE = S(o.x, o.z, d); if (d < 2.6 && Math.abs(o.y - me.y) < 1.5 + HY && sE < bd) { bd = sE; best = { k: 'egg', o: o, label: 'Look at the ' + o.name.replace(/^\S+\s/, '').replace(/^the\s+/i, '') }; } });
    THREATS.forEach(function (o) { var st = threatState(o.zone); if (!st) return; var d = Math.hypot(o.x - me.x, o.z - me.z), sF = S(o.x, o.z, d) - (st === 'file' ? 1.2 : 0.4), F = BC.Combat.famous(o.zone);   // (v446; v457: a file you have still to read wins over whoever is standing by it)
      if (d < 2.6 && Math.abs(o.y - me.y) < 1.5 + HY && sF < bd && F) { bd = sF; best = { k: 'threat', o: o, label: '🔎 Read the threat file · ' + F.nm + ' (' + F.yr + ')' }; } });
    (BC.Combat && BC.Combat.zones ? BC.Combat.zones() : []).forEach(function (z) { if (threatState(z.id) !== 'found' || !z.node || BC.Combat.zoneBoss(z)) return; var n = z.node, d = Math.hypot(n.x - me.x, n.z - me.z), sZ = S(n.x, n.z, d) - 0.5, F = BC.Combat.famous(z.id);
      if (d < 3.4 && Math.abs(n.y - me.y) < 2 + HY && sZ < bd && F) { bd = sZ; best = { k: 'summon', o: z, label: '👑 Run a threat scan · draw out ' + F.nm }; } });
    BOTS.forEach(function (b) { if (b.dead) return; var d = Math.hypot(b.x - me.x, b.z - me.z); var sG = S(b.x, b.z, d); if (d < 3.6 && Math.abs(b.y - me.y) < 1.8 + HY && sG < bd) { bd = sG; best = { k: 'bot', o: b, label: 'Debug ' + b.name + ' (glitch bot)' }; } });
    if (done('p_arrive')) TRIALS.forEach(function (t) { if (G.trials[t.id]) return; var d = Math.hypot(t.x - me.x, t.z - me.z), sF = S(t.x, t.z, d); if (d < 3.2 && sF < bd) { bd = sF; best = { k: 'trial', o: t, label: 'Firewall Trial: ' + t.name }; } });
    if (BC.partitionNear) { var pn = BC.partitionNear(me); if (pn) { var dp = Math.hypot(pn.o.btn[0] - me.x, pn.o.btn[1] - me.z), sP = S(pn.o.btn[0], pn.o.btn[1], dp); if (sP < bd) { bd = sP; best = pn; } } }
    if (JB && G) JB.list().forEach(function (J) { if (jobState(J) !== 1) return; var F = JB.frame(J); if (!F) return; var jo = J.floor ? J.size[3] / 2 + 0.5 : 0.6, px = F.x + F.nx * jo, pz = F.z + F.nz * jo, dj = Math.hypot(px - me.x, pz - me.z), sJ = S(F.x, F.z, dj) - 0.3;
      if (dj < (J.floor ? 3.2 : 2.8) && Math.abs(F.y - me.y) < 1.5 + HY && sJ < bd && (me.x - F.x) * F.nx + (me.z - F.z) * F.nz > 0.15) { bd = sJ; best = { k: 'job', o: J, label: J.verb + ' · ' + J.title }; } });   // (v383)
    if (BC.IX) { var ixn = BC.IX.near(me, HY, bd, S); if (ixn) { bd = ixn.d; best = { k: 'ix', o: ixn.o, label: ixn.label }; } }   // (v234: js/interact.js - signs, lockers, fountains, pianos...)
    ((W.doors && W.doors.list) || []).forEach(function (d) { if (!d.store) return; var dd = Math.hypot(d.x - me.x, d.z - me.z), sD = S(d.x, d.z, dd) + 0.4; if (dd < 1.9 + (HY ? 1 : 0) && Math.abs(d.y - me.y) < 1.4 + HY && sD < bd) { bd = sD; best = { k: 'store', o: d, label: 'Search the ' + d.store.name.replace(/\s+/g, ' ') }; } });
    return best;
  }
  var TOUCHUI = !!(window.matchMedia && window.matchMedia('(hover: none)').matches);
  // (v383) a teacher's job: their quick question at the glitching wall - right, and the thing is back on the wall for good
  async function doJob(J) {
    var Q = S.Q[J.qid]; if (!Q || done(Q.id) || busy) return; var n = npc(J.id), q = J.q, ch = [q[1]].concat(q[2]), ord = shuffle([0, 1, 2, 3].slice(0, ch.length));
    var r = await dialog([['pix', (n ? esc(n.name) : 'The teacher') + '’s check before it goes back: <b>' + esc(q[0]) + '</b>']], ord.map(function (i) { return esc(ch[i]); }).concat(['Not yet']));
    if (r === ord.length || r == null || r < 0) return;
    if (ord[r] !== 0) { sfx('bad'); await dialog([['pix', 'Not quite. ' + esc(q[3]) + ' Have another go.']]); return; }
    sfx('good'); J.t0 = performance.now() / 1000; var F = JB.frame(J); if (F) { var Z = J.size; sparkle(F.x + F.nx * 0.35, F.y + Z[1] - 0.2, F.z + F.nz * 0.35, 30); }
    advanceQ(Q); setTimeout(function () { toast('💬 <b>' + esc(n ? n.name : '') + '</b><small>' + esc(J.thanks) + '</small>', 5600); }, 2400); }
  function interact() {
    if (!gameOn || BC.uiBusy()) return; var n = nearest(); if (!n) return;
    if (me.fly && n.k === 'bot') { BC.replica.setFly(false); }   // (a glitch bot is debugged on foot: you land beside it)
    if (n.k === 'cache') openCache(n.o); else if (n.k === 'board') useBoard(n.o); else if (n.k === 'npc') talkTo(n.o); else if (n.k === 'station') station(n.o); else if (n.k === 'egg') openEgg(n.o); else if (n.k === 'bot') duel(n.o); else if (n.k === 'trial') trial(n.o); else if (n.k === 'boss') bossFight(); else if (n.k === 'threat') openThreat(n.o); else if (n.k === 'summon') runScan(n.o); else if (n.k === 'store') searchStore(n.o); else if (n.k === 'partition') BC.togglePartition(n.o); else if (n.k === 'ix') BC.IX.use(n.o); else if (n.k === 'job') doJob(n.o);
  }
  // a store's shut door: knock and look through the gap once for a find (+5 XP, +2 bits); after that it is just a store
  var FINDS = ['a box of whiteboard markers', 'a spare USB stick', 'a coil of network cable', 'a roll of gaffer tape', 'a crate of old keyboards', 'a stack of exam paper', 'a lost PE bag', 'a box of batteries', 'a spare mouse', 'a bundle of HDMI leads'];
  function searchStore(d) {
    var key = Math.round(d.x * 10) + ',' + Math.round(d.z * 10) + ',' + Math.round(d.y * 10); G.stores = G.stores || {};
    if (G.stores[key]) { toast('📦 ' + esc(d.store.name) + ' - already searched. Nothing else in here.'); return; }
    G.stores[key] = 1; reward(5, 2); save();
    var f = FINDS[Math.abs(Math.round(d.x * 7 + d.z * 13)) % FINDS.length];
    toast('📦 ' + esc(d.store.name) + ': you found ' + f + '! <b>+5 XP</b> · +2 bits (' + Object.keys(G.stores).length + ' stores searched)');
  }

  // ---------------- journal ----------------
  // ---------------- the journal (v317): one clean panel - its sections down the side (along the top on a phone), your level in the
  //  header, and in each section rows: a status mark, the name and a line under it, and what you can do with it on the right ----------------
  var JTAB = 'quests';
  var JICON = { explore: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>', zones: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>', quests: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>', story: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7"/>',
    codex: '<path d="M12 3l8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4M4 17l8 4 8-4"/>', spec: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', notes: '<path d="M6 3h9l5 5v13H6z"/><path d="M14 3v6h6M9 13h7M9 17h5"/>',
    travel: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', ach: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>' };
  var JTABS = [['quests', 'Quests'], ['zones', 'Zones'], ['explore', 'Explore'], ['story', 'Story'], ['codex', 'Codex'], ['spec', 'Specification'], ['notes', 'Notes'], ['travel', 'Fast travel'], ['ach', 'Achievements']];
  function jClose() { if (UI.jn.hidden) return; UI.jn.hidden = true; busy--; }
  function jRow(mark, title, sub, right, cls) { return '<div class="jr' + (cls ? ' ' + cls : '') + '"><span class="mk">' + mark + '</span><div class="jt"><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>' + (right ? '<div class="jx-r">' + right + '</div>' : '') + '</div>'; }
  var MK = { done: '<i class="m ok">✓</i>', on: '<i class="m on">▸</i>', lock: '<i class="m lk">•</i>', star: '<i class="m st">★</i>', job: '<i class="m jb">!</i>', pin: '<i class="m pn">◆</i>' };
  var JZT = [];
  function journal(tab) {
    if (!G) return; tab = tab || JTAB || 'quests'; JTAB = tab; if (UI.jn.hidden) busy++; UI.jn.hidden = false;
    var B = bank(), l = lvl(), x0 = (l - 1) * (l - 1) * 60, x1 = l * l * 60, pc = Math.max(0, Math.min(100, (G.xp - x0) / (x1 - x0) * 100)), h = '';
    if (tab === 'quests') {
      var tq = tracked();
      if (tq) { var tch = (S.CHAPTERS || []).filter(function (c) { return c.n === tq.ch; })[0];
        h += '<div class="jcur"><div class="tag">Tracking</div><b>' + esc(tq.title) + '</b><small>' + esc(tq.side ? 'Side quest' : tch ? tch.title : '') + '</small><p>' + esc(hintOf(tq)) + '</p></div>'; }
      h += '<h4>The story</h4><div class="jl">' + (S.CHAPTERS || []).map(function (c) {
        var qsC = Object.keys(S.Q).map(function (k) { return S.Q[k]; }).filter(function (Q) { return Q.main && Q.ch === c.n; });
        var nd = qsC.filter(function (Q) { return done(Q.id); }).length, op = qsC.filter(function (Q) { return available(Q) && !done(Q.id); }), all = nd === qsC.length && qsC.length;
        var nm = esc(c.title.replace(/·.*/, '').trim()), sub = esc((c.title.split('·')[1] || '').trim());
        var right = '<span class="cnt">' + nd + ' / ' + qsC.length + '</span><span class="mini"><i style="width:' + (qsC.length ? nd / qsC.length * 100 : 0) + '%"></i></span>';
        return jRow(all ? MK.done : op.length ? MK.on : MK.lock, nm, sub, right, all ? 'dn' : op.length ? 'cur' : 'lk') +
          (op.length ? '<div class="jsub">' + op.map(function (Q) { return '<div class="jq' + (Q === tq ? ' tr' : '') + '"><b>' + esc(Q.title) + (Q === tq ? ' <em>Tracking</em>' : '') + '</b><small>' + esc(hintOf(Q)) + '</small></div>'; }).join('') + '</div>' : '');
      }).join('') + '</div>';
      var side = activeQuests().filter(function (Q) { return Q.side; });
      h += '<h4>Side quests</h4><div class="jl">' + (side.length ? side.map(function (Q) { return jRow(Q === tq ? MK.pin : MK.star, esc(Q.title), esc(hintOf(Q)), '<button class="jb' + (Q === tq ? ' on' : '') + '" data-tr="' + Q.id + '">' + (Q === tq ? 'Tracking' : 'Track') + '</button>'); }).join('') : '<div class="je">No side quests open right now.</div>') + '</div>';
      var offL = []; if (JB) { var jd = JB.list().filter(function (J) { return jobState(J) === 2; }).length, jt = JB.list().filter(function (J) { return S.Q[J.qid]; }).length, jo = JB.list().filter(function (J) { return S.Q[J.qid] && offerable(S.Q[J.qid]); }).length;
        if (jt && done('p_arrive')) offL.push(jRow(MK.job, 'Teachers’ jobs · ' + jd + ' of ' + jt + ' done', jo ? jo + ' teachers still need a hand - look for the blue ! or call them from 📱 Contacts' : 'Every job taken on')); }
      NPCS.forEach(function (n) { var o = offersFor(n.id).filter(function (q) { return !q.job; }); if (o.length && npcVisible(n)) offL.push(jRow(MK.job, esc(n.name) + ' has ' + (o.length > 1 ? o.length + ' jobs' : 'a job') + ' for you', esc(whereOf(n) || 'in the grounds')));
        else if (o.length && !n.object) { var hz = heldBy(n.x, n.z); if (hz) offL.push(jRow(MK.lock, esc(n.name) + ' will have ' + (o.length > 1 ? 'jobs' : 'a job') + ' for you', 'Once the ' + esc(hz.name) + ' is cleared of malware', '', 'lk')); } });   // (v307)
      if (offL.length) h += '<h4>Jobs on offer</h4><p class="jp">Talk to anyone with a ! over their head to hear what they need.</p><div class="jl">' + offL.join('') + '</div>';
      h += '<h4>Firewall Trials</h4><div class="jl">' + TRIALS.map(function (t) { var ok = G.trials[t.id]; return jRow(ok ? MK.done : MK.lock, esc(t.name), ok ? 'Broken' : 'Still standing', '', ok ? 'dn' : ''); }).join('') + '</div>';
      var C = [[pkGot() + ' / ' + SHARDS.length, 'Data packets'], [stationsDone() + ' / ' + openStations().length, 'ICT stations'], [counterFor('eggs') + ' / ' + EGGS.length, 'Easter eggs'],
        [Object.keys(G.citizens).length, 'Pupils helped'], [counterFor('links'), 'Subject links'], [G.botN, 'Glitch bots debugged'], [G.kills || 0, 'Malware deleted'], [Object.keys(G.assign).length, 'Assignments signed off']];
      h += '<h4>Collections</h4><div class="jg">' + C.map(function (c) { return '<div class="jtile"><b>' + c[0] + '</b><small>' + c[1] + '</small></div>'; }).join('') + '</div><div class="jacts"><button class="jb" data-arm>Armoury & Malware-dex</button></div>';
    } else if (tab === 'story') {
      // (v231) the story so far, chapter by chapter, and ADA's memory fragments as you recover them
      var RC = SG.RECAP || {}, EC = SG.ECHO || {}, any = false;
      h += '<h4>The story so far</h4>' + (S.CHAPTERS || []).map(function (c) { var qsC = Object.keys(S.Q).map(function (k) { return S.Q[k]; }).filter(function (Q) { return Q.main && Q.ch === c.n; });
        var nd = qsC.filter(function (Q) { return done(Q.id); }).length, began = qsC.some(function (Q) { return G.q[Q.id] && G.q[Q.id].started; }); if (!began || !RC[c.n]) return ''; any = true;
        return '<div class="jcard"><div class="jch"><b>' + esc(c.title) + '</b><span class="chip' + (nd < qsC.length ? '' : ' ok') + '">' + (nd < qsC.length ? 'In progress' : 'Complete') + '</span></div><p>' + esc(nd < qsC.length && c.n > 0 ? RC[c.n].split('. ')[0] + '…' : RC[c.n]) + '</p></div>'; }).join('');
      if (!any) h += '<div class="je">The story begins when you take on your first quest.</div>';
      var ek = Object.keys(EC).filter(function (k) { return G.flags['echo_' + k]; });
      h += '<h4>ADA’s memory · ' + ek.length + ' of ' + Object.keys(EC).length + ' fragments</h4>' + (ek.length ? '<div class="jl">' + ek.map(function (k) { var ec = EC[k];
        return jRow('<i class="m mem">' + ec.n + '</i>', 'Fragment ' + ec.n + ' · ' + esc(ec.title), ec.say.map(function (q) { return q[1]; }).join(' ')); }).join('') + '</div>' : '<div class="je">Mr Butler recovers a fragment of ADA’s memory each time a chapter ends.</div>');
    } else if (tab === 'codex') {
      var cx = Object.keys(G.codex || {});
      h += '<h4>Revision notes unlocked · ' + cx.length + ' of ' + Object.keys(S.CODEX || {}).length + '</h4>' + (cx.length ? '<div class="jl">' + cx.map(function (k) { var c = S.CODEX[k]; return c ? '<div class="jcard"><div class="jch"><b>' + esc(c.t) + '</b>' + (c.u ? '<span class="chip">' + esc(c.u) + '</span>' : '') + '</div><p>' + esc(c.x || '') + '</p></div>' : ''; }).join('') + '</div>' : '<div class="je">Finish quests to unlock revision notes.</div>');
    } else if (tab === 'spec') {
      h += '<h4>' + esc(B.spec) + '</h4><p class="jp">Every answer you give is recorded against its topic. Aim for a green bar on each.</p><div class="jl">';
      B.topics.forEach(function (t, i) { var r = G.topics[G.level + ':' + i] || [0, 0], p = r[1] ? r[0] / r[1] : 0, col = !r[1] ? '#3a4658' : p >= 0.7 ? '#2bbf7e' : p >= 0.4 ? '#e8b33f' : '#e5566b';
        h += '<div class="jsp"><span>' + esc(t) + '</span><span class="bar"><i style="width:' + (p * 100) + '%;background:' + col + '"></i></span><span class="cnt">' + (r[1] ? Math.round(p * 100) + '%' : '–') + '<small>' + r[0] + '/' + r[1] + '</small></span></div>'; });
      h += '</div>';
    } else if (tab === 'ach') {
      var nA = ACHS.filter(function (a) { return ACH.got[a.id]; }).length;
      h += '<h4>Achievements · ' + nA + ' of ' + ACHS.length + '</h4><div class="jach">' + ACHS.map(function (a) { var ok = ACH.got[a.id], b = a.id === 'tow' || a.id === 'tow2' ? ACH.best.tow : a.id === 'try' ? ACH.best.try : 0;
        return '<div class="ja' + (ok ? ' got' : '') + '"><span class="ai">' + (ok ? a.i : '🔒') + '</span><div><b>' + esc(a.n) + '</b><small>' + esc(a.d) + (b ? ' · Your best ' + fmtT(b) : '') + '</small></div></div>'; }).join('') + '</div>';
    } else if (tab === 'zones' && BC.zones) {   // (v385) every zone, what is done in it and what is still to do - each thing can be followed
      var SM = BC.zones.summary(true), here = BC.zones.zoneOf(me.x, me.y, me.z), ZK = { virus: ['🦠', 'Infected area'], clue: ['🔎', 'Threat files'], scaf: ['🏗️', 'Scaffold climb'], packet: ['🔷', 'Data packets'], egg: ['🥚', 'Easter eggs'],
        job: ['🛠️', 'Teachers’ jobs'], station: ['🖥️', 'ICT stations'], relay: ['📡', 'Data relays'], side: ['📜', 'Side quests'] }, ORD = ['virus', 'clue', 'scaf', 'side', 'job', 'station', 'packet', 'egg', 'relay'];
      var zs = BC.zones.list.slice().sort(function (a, b) { return (a === here ? -1 : 0) - (b === here ? -1 : 0); }), tn = 0, td = 0; zs.forEach(function (z) { tn += SM[z.id].n; td += SM[z.id].d; });
      JZT = []; h += '<h4>Zones</h4><p class="jp">You are in <b>' + esc(here.name) + '</b>. ' + td + ' of ' + tn + ' things done across the school. Open a zone to see what is left, and follow any of it.</p><div class="zl">' +
        zs.map(function (z) { var m = SM[z.id], left = m.list.filter(function (it) { return !it.done; }).sort(function (a, b) { return ORD.indexOf(a.k) - ORD.indexOf(b.k); }), pc = m.n ? Math.round(m.d / m.n * 100) : 100, fin = m.n && m.d === m.n;
          var chips = ORD.filter(function (k) { return m.kinds[k]; }).map(function (k) { var c = m.kinds[k]; return '<span class="zk' + (c.d === c.n ? ' ok' : '') + '" title="' + ZK[k][1] + '">' + ZK[k][0] + ' ' + c.d + '/' + c.n + '</span>'; }).join('');
          return '<details class="zc' + (fin ? ' fin' : '') + '"' + (z === here ? ' open' : '') + '><summary><span class="ze" style="background:' + z.col + '">' + z.emo + '</span><span class="zn"><b>' + esc(z.name) + (z === here ? ' <em>You are here</em>' : '') + '</b>' +
            '<span class="zb"><i style="width:' + pc + '%"></i></span></span><span class="zp">' + (fin ? '✓' : m.d + '/' + m.n) + '</span></summary><div class="zks">' + chips + '</div>' +
            (left.length ? '<div class="zi">' + left.map(function (it) { var i = JZT.push(it) - 1, tr = !it.secret;
              return '<div class="zr"><span>' + ZK[it.k][0] + '</span><div><b>' + esc(it.name) + '</b><small>' + esc(it.sub || '') + '</small></div>' + (tr ? '<button class="jb" data-zt="' + i + '">' + (it.k === 'virus' ? '🎯 Track' : '🧭 Go') + '</button>' : '') + '</div>'; }).join('') + '</div>'
              : '<div class="zdone">' + (m.n ? '🏅 Everything here is done.' : 'Nothing to do here yet.') + '</div>') + '</details>'; }).join('') + '</div>';
    } else if (tab === 'explore' && BC.Explore) {   // (v478: js/explore.js - places to discover, things to do, the spotter's card)
      h += (BC.Pastimes ? BC.Pastimes.day() : '') + BC.Explore.html() + (BC.Pastimes ? BC.Pastimes.html() : '');   // (v483: js/pastimes.js - football, fishing, detecting, litter, the Cipher Trail, the photo hunt)
    } else if (tab === 'travel') {
      G.relays = G.relays || { court: true };
      h += '<h4>Fast travel</h4><p class="jp">Data relays you have found. Walk near a relay to add it.</p><div class="jl">' + RELAYS.map(function (r) { var ok = G.relays[r.id], jam = ok && r.corrupt && !r.corrupt.dead;
        return jRow(ok ? '<i class="m on">⌁</i>' : MK.lock, ok ? esc(r.name) : 'Not found yet', jam ? 'Jammed by ' + esc(r.corrupt.name) : ok ? '' : 'Explore to find this relay', ok && !jam ? '<button class="jb go" data-go="' + r.id + '">Go</button>' : '', ok ? (jam ? 'jam' : '') : 'lk'); }).join('') + '</div>';
    } else {
      h += '<h4>Revision notes from data shards</h4>' + (G.notes.length ? '<div class="jl">' + G.notes.map(function (n) { return '<div class="jcard"><div class="jch"><span class="chip">' + esc(B.topics[n[0]] || '') + '</span></div><p>' + esc(n[1]) + '</p></div>'; }).join('') + '</div>' : '<div class="je">Collect data shards to unlock revision notes.</div>');
    }
    UI.jn.innerHTML = '<div class="jx" role="dialog" aria-label="Journal"><header><div class="ttl"><div class="tt">Journal</div><div class="sub">' + esc(B.long) + ' · ' + esc(B.spec) + '</div></div>' +
      '<div class="lvl"><div class="lvn">Level ' + l + '</div><div class="lvb"><i style="width:' + pc + '%"></i></div><div class="lvx">' + (G.xp - x0) + ' / ' + (x1 - x0) + ' XP</div></div><button class="x" data-x aria-label="Close">✕</button></header>' +
      '<div class="bd"><nav>' + JTABS.map(function (t) { return '<button data-t="' + t[0] + '" class="' + (t[0] === tab ? 'on' : '') + '"><svg viewBox="0 0 24 24">' + JICON[t[0]] + '</svg>' + t[1] + '</button>'; }).join('') + '</nav><div class="pane">' + h + '</div></div></div>';
    UI.jn.querySelector('[data-x]').onclick = jClose;
    UI.jn.onclick = function (e) { if (e.target === UI.jn) jClose(); };
    UI.jn.querySelectorAll('nav button').forEach(function (b) { b.onclick = function () { journal(b.getAttribute('data-t')); }; });
    UI.jn.querySelectorAll('button[data-go]').forEach(function (b) { b.onclick = function () { jClose(); travel(b.getAttribute('data-go')); }; });
    UI.jn.querySelectorAll('button[data-tr]').forEach(function (b) { b.onclick = function () { G.track = b.getAttribute('data-tr'); G.trackZone = null; save(); journal('quests'); hudT = 0; }; });
    UI.jn.querySelectorAll('button[data-arm]').forEach(function (b) { b.onclick = function () { jClose(); if (BC.Combat) BC.Combat.armoury(); }; });
    UI.jn.querySelectorAll('button[data-zt]').forEach(function (b) { b.onclick = function () { var it = JZT[+b.getAttribute('data-zt')]; jClose(); zoneTrack(it); }; });
    if (tab === 'explore' && BC.Explore) { BC.Explore.bind(UI.jn.querySelector('.pane'), jClose); if (BC.Pastimes) BC.Pastimes.bind(UI.jn.querySelector('.pane'), jClose); }
  }
  window.addEventListener('keydown', function (e) { if (!UI.jn || UI.jn.hidden) return; if (e.code === 'Escape' || (e.code === 'KeyJ' && !e.repeat)) { e.preventDefault(); e.stopPropagation(); jClose(); } }, true);   // (v317: Esc or J closes it)

  // ---------------- achievements (v186) ----------------
  //  kept apart from the save game, on this device, across new games: the ones unlocked (with when) and the best times
  var ACH_KEY = 'ergs-glitch-ach', ACH = (function () { try { return JSON.parse(localStorage.getItem(ACH_KEY) || 'null') || {}; } catch (e) { return {}; } })();
  ACH.got = ACH.got || {}; ACH.best = ACH.best || {};
  function achSave() { try { localStorage.setItem(ACH_KEY, JSON.stringify(ACH)); } catch (e) { } }
  var ACHS = [
    { id: 'tow', i: '🏃', n: 'The Towpath Run', d: 'Run the towpath from Portora Castle to the boathouse - 646 m along the Erne - on foot: no drone, no fast travel.' },
    { id: 'tow2', i: '⚡', n: 'Towpath Flyer', d: 'Run the towpath from the castle to the boathouse in under 2:00.' },
    { id: 'try', i: '🏉', n: 'Try Line to Try Line', d: 'Sprint the length of a rugby pitch, try line to try line, in under 20 seconds.' },
    { id: 'castle', i: '🏰', n: 'King of the Castle', d: 'Stand in the courtyard of Portora Castle (1612).' },
    { id: 'boat', i: '🚣', n: 'Messing About in Boats', d: 'Find the Portora boathouse of Enniskillen Royal Boat Club.' },
    { id: 'pitch', i: '🥾', n: 'Boots On', d: 'Set foot on one of the rugby pitches by Castle Lane.' },
    { id: 'gates', i: '⛩️', n: 'Nice Try', d: 'Walk up to the main gates while THE GLITCH has them locked.' },
    { id: 'k10', i: '🦠', n: 'Pest Control', d: 'Defeat 10 pieces of malware.' },
    { id: 'k50', i: '🛡️', n: 'Human Antivirus', d: 'Defeat 50 pieces of malware.' },
    { id: 'packets', i: '🔷', n: 'Packet Sniffer', d: 'Recover every data packet.' },
    { id: 'relays', i: '📡', n: 'Full Signal', d: 'Find every data relay.' },
    { id: 'trials', i: '🔥', n: 'Firewall Fighter', d: 'Pass every Firewall Trial.' },
    { id: 'boss', i: '👾', n: 'Ctrl+Alt+Defeat', d: 'Defeat THE GLITCH at Portora Castle.' },
    { id: 'end', i: '🎓', n: 'System Restored', d: 'Finish The Glitch Protocol.' },
    { id: 'film', i: '🎬', n: 'Director’s Cut', d: 'Watch the opening film again from the menu.' },
    { id: 'passport', i: '🗺️', n: 'Know Your Way Around', d: 'Get your department passport stamped in every department of the school.' },
    { id: 'regular', i: '🧰', n: 'Part of the Furniture', d: 'Use 25 different things around the school - lockers, fountains, pianos, boards, benches...' },
    { id: 'rainbow', i: '🌈', n: 'Over the Rainbow', d: 'Look out at a rainbow over the school after a shower.' },
    { id: 'rain', i: '☔', n: 'Singing in the Rain', d: 'Defeat a piece of malware out in the pouring rain.' },
    { id: 'snowman', i: '⛄', n: 'Snow Day', d: 'Find one of the pupils’ snowmen on the lawns after a snowfall.' },
    // (v478: js/explore.js)
    { id: 'poi5', i: '📍', n: 'Out and About', d: 'Discover five places round Portora Hill.' },
    { id: 'poiall', i: '🗺️', n: 'Local Historian', d: 'Discover every place round Portora Hill.' },
    { id: 'kick', i: '🏉', n: 'Between the Posts', d: 'Kick a conversion on the rugby pitch.' },
    { id: 'kick5', i: '🎯', n: 'Perfect Five', d: 'Land all five kicks at goal in one go.' },
    { id: 'skim', i: '🪨', n: 'Ducks and Drakes', d: 'Skim a stone seven times on the Erne.' },
    { id: 'orient', i: '🧭', n: 'Map Reader', d: 'Finish the orienteering course round the school.' },
    { id: 'orient2', i: '⚡', n: 'Fast Feet', d: 'Finish the orienteering course under par.' },
    { id: 'birds', i: '🔭', n: 'Spotter', d: 'Tick off every creature on the spotter’s card.' },
    // (v483: js/pastimes.js)
    { id: 'goal', i: '⚽', n: 'Back of the Net', d: 'Score a goal on the multi-use games area.' },
    { id: 'shoot8', i: '🧤', n: 'Sharpshooter', d: 'Put eight past Keeper-Bot in one shooting practice.' },
    { id: 'angler', i: '🎣', n: 'Angler', d: 'Catch five different kinds of fish in Lough Erne.' },
    { id: 'pike', i: '🐊', n: 'Pike!', d: 'Land a pike - the lough’s top predator.' },
    { id: 'timeteam', i: '🪙', n: 'Time Team', d: 'Dig up all seven finds from the past round Portora Castle.' },
    { id: 'eco', i: '♻️', n: 'Eco-Schools', d: 'Put 25 pieces of litter in the right recycling bins.' },
    { id: 'codebreak', i: '🔐', n: 'Codebreaker', d: 'Crack the Cadet Squad’s strongbox on the Cipher Trail.' },
    { id: 'photo', i: '📸', n: 'School Photographer', d: 'Photograph everything on the photo hunt list.' },
    { id: 'daily', i: '📅', n: 'Daily Grind', d: 'Finish all three of a day’s challenges.' }
  ];
  function fmtT(t) { var m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); }
  function achieve(id) {
    if (ACH.got[id]) return; var a = ACHS.filter(function (x) { return x.id === id; })[0]; if (!a) return;
    ACH.got[id] = Date.now(); achSave(); sfx('ach');
    toast('<span class="ai">' + a.i + '</span><div><b>Achievement unlocked</b><br>' + esc(a.n) + '<small>' + esc(a.d) + '</small></div>', 5600, 'gach');
  }
  // the towpath run: armed on the castle's bank at the path's end, timed from the moment you set off, finished at the boathouse end;
  //  void if you take the drone, fast travel, or leave the path for more than a few seconds
  var TP = null, TOW = null, PIT = null, achT = 0, achLast = null, towHint = 0, runHud = null, achKills = null;
  function tpInit() { var P = BC.GROUNDS2 && BC.GROUNDS2.towpath; if (!P) return null; var c = [0];
    for (var i = 1; i < P.length; i++) c.push(c[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P: P, c: c, L: c[c.length - 1] }; }
  function tpNear(x, z) {   // [distance off the path, distance along it from the boathouse end]
    var P = TP.P, best = 1e18, s = 0;
    for (var i = 1; i < P.length; i++) { var a = P[i - 1], b = P[i], dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1e-6,
      u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2)), px = a[0] + dx * u - x, pz = a[1] + dz * u - z, d = px * px + pz * pz;
      if (d < best) { best = d; s = TP.c[i - 1] + u * Math.sqrt(l2); } }
    return [Math.sqrt(best), s];
  }
  function runShow(html) { if (!runHud) runHud = el('div', { id: 'gRun', hidden: '' }); if (html == null) { runHud.hidden = true; return; } runHud.hidden = false; runHud.innerHTML = html; }
  function towTick(dt, cheat) {
    if (!TP) TP = tpInit(); if (!TP) return;
    var e0 = TP.P[TP.P.length - 1], e1 = TP.P[0], dC = Math.hypot(me.x - e0[0], me.z - e0[1]), dB = Math.hypot(me.x - e1[0], me.z - e1[1]);
    if (!TOW) {
      if (cheat) return;
      if (dC < 20) { TOW = { ready: true, t: 0, off: 0 }; if (!(towHint & 1) && !ACH.got.tow) { towHint |= 1; toast('🏃 <b>The Towpath Run</b><br>Run from here to the boathouse along the river - the clock starts when you set off down the towpath.', 5500); } }
      else if (dB < 14 && !(towHint & 2) && !ACH.got.tow) { towHint |= 2; toast('🏃 <b>The Towpath Run</b> starts at Portora Castle - run the towpath from there back to here.', 4500); }
      return;
    }
    if (cheat) { if (!TOW.ready) toast('🏃 Towpath Run abandoned - on foot only!', 3000); TOW = null; runShow(null); return; }
    var n = tpNear(me.x, me.z);
    if (TOW.ready) {
      if (dC > 40 && n[0] > 14) { TOW = null; return; }   // (wandered off without starting)
      if (n[1] < TP.L - 6 && n[0] < 10) { TOW.ready = false; TOW.t = 0; sfx('rise'); }
      else return;
    }
    TOW.t += dt; TOW.off = n[0] > 14 ? TOW.off + dt : 0;
    if (TOW.off > 5 || TOW.t > 900) { toast('🏃 Towpath Run abandoned - stay on the towpath!', 3000); TOW = null; runShow(null); return; }
    if (n[1] < 9 && dB < 16) {
      var t = TOW.t; TOW = null; runShow(null); var pb = !ACH.best.tow || t < ACH.best.tow; if (pb) { ACH.best.tow = t; achSave(); }
      toast('🏁 <b>Towpath Run</b> · ' + fmtT(t) + (pb ? ' · personal best!' : ' · best ' + fmtT(ACH.best.tow)), 5000);
      achieve('tow'); if (t < 120) achieve('tow2'); return;
    }
    runShow('🏃 <b>Towpath Run</b> <span>' + fmtT(TOW.t) + '</span><small>' + Math.max(0, Math.round(n[1])) + ' m to the boathouse</small>');
  }
  // try line to try line: armed standing on a try line, timed from leaving it, done crossing the far one
  function tryTick(dt, cheat) {
    var PS = BC.PITCHES; if (!PS) return; var hit = -1, lx = 0, lz = 0;
    for (var i = 0; i < PS.length; i++) { var p = PS[i], c = Math.cos(p.a), s = Math.sin(p.a), dx = me.x - p.x, dz = me.z - p.z, x1 = dx * c - dz * s, z1 = dx * s + dz * c;
      if (Math.abs(x1) < p.X + 2 && Math.abs(z1) < p.Z + p.G + 2) { hit = i; lx = x1; lz = z1; break; } }
    if (hit < 0 || cheat) { if (PIT && PIT.t > 0) runShow(null); PIT = null; return; }
    var P0 = PS[hit]; if (Math.abs(lx) < P0.X && Math.abs(lz) < P0.Z) achieve('pitch');
    var sd = lz > 0 ? 1 : -1;
    if (Math.abs(lz) > P0.Z - 2.5 && Math.abs(lz) < P0.Z + P0.G && Math.abs(lx) < P0.X && (!PIT || PIT.i !== hit || PIT.sd === sd)) {
      if (PIT && PIT.t > 0) runShow(null); PIT = { i: hit, sd: sd, t: 0 }; return; }
    if (!PIT || PIT.i !== hit) return;
    PIT.t += dt; runShow('🏉 <b>Try line to try line</b> <span>' + fmtT(PIT.t) + '</span>');
    if (-lz * PIT.sd > P0.Z) { var t = PIT.t; PIT = null; runShow(null); var pb = !ACH.best.try || t < ACH.best.try; if (pb) { ACH.best.try = t; achSave(); }
      if (t < 20) achieve('try'); toast('🏉 Try line to try line · <b>' + fmtT(t) + '</b>' + (t < 20 ? '' : ' - under 20 s for the achievement') + (pb ? ' · personal best!' : ''), 4000); }
    else if (PIT.t > 40) { PIT = null; runShow(null); }
  }
  function achTick(dt) {
    if (!G || !me) return;
    var jump = achLast ? Math.hypot(me.x - achLast[0], me.z - achLast[1]) : 0; achLast = [me.x, me.z];
    var cheat = !!me.fly || jump > 10;   // (the drone; or a jump across the map - fast travel)
    if (!TOW || TOW.ready) tryTick(dt, cheat); towTick(dt, cheat);
    if ((achT -= dt) > 0) return; achT = 0.5;
    var g = G;
    if (Math.hypot(me.x - 58, me.z + 614.4) < 11) achieve('castle');
    if (Math.hypot(me.x - 146, me.z - 35) < 24) achieve('boat');
    var PG = BC.PORTORA_GATE; if (PG && PG.open < 0.05 && Math.hypot(me.x - PG.x, me.z - PG.z) < 7) achieve('gates');
    if ((g.kills || 0) >= 10) achieve('k10'); if ((g.kills || 0) >= 50) achieve('k50');
    // (v392) the weather's two: a rainbow seen (facing away from the sun while one is out), and malware beaten in heavy rain
    var wxA = BC.weather ? BC.weather.now() : null, kl = g.kills || 0;
    if (wxA && wxA.bow > 0.45 && !ACH.got.rainbow) { var sn = RP.R && RP.R.env && RP.R.env.sun; if (sn) { var fx = -Math.sin(me.yaw || 0), fz = -Math.cos(me.yaw || 0), ax = -sn[0], az = -sn[2], al = Math.hypot(ax, az) || 1; if ((fx * ax + fz * az) / al > 0.6) achieve('rainbow'); } }
    if (wxA && wxA.rain > 0.5 && achKills !== null && kl > achKills) achieve('rain'); achKills = kl;
    if (BC.snowmen && !ACH.got.snowman && BC.snowmen.list().some(function (sm) { return sm.k > 0.45 && Math.hypot(sm.x - me.x, sm.z - me.z) < 4.5; })) achieve('snowman');
    if (SHARDS.length && pkGot() >= SHARDS.length) achieve('packets');
    if (RELAYS.length && RELAYS.every(function (r) { return g.relays && g.relays[r.id]; })) achieve('relays');
    if (TRIALS.length && TRIALS.every(function (t) { return g.trials[t.id]; })) achieve('trials');
    if (done('f_boss')) achieve('boss'); if (g.done) achieve('end');
  }

  // ---------------- title ----------------
  var selLevel = 'y11';
  function showTitle() {
    titleOpen = true; UI.title.hidden = false; var sv = load(); if (sv) selLevel = sv.level;
    if (!started && BC.cine && BC.cine.tour) BC.cine.tour(true);   // (v472: a slow tour of the school's places behind the title)
    if (BC.cine && BC.cine.preload && !sv && !BC.tourOnly && !(G && G.flags && G.flags.introSeen)) setTimeout(function () { BC.cine.preload(); }, 400);   // (v215: a new player's opening film fetched while the title is read)
    UI.title.innerHTML = '<div class="gt-in"><small>Byte City · Enniskillen Royal Grammar School</small><h1>THE GLITCH PROTOCOL</h1>' +
      '<p>The new school’s AI, ADA, has been infected by NullSec’s worm and become THE GLITCH. Learn from every department, fight the malware loose in the grounds, and climb Portora Castle to restore ADA: Byte City’s whole story, in the real building.</p>' +
      '<p style="font-size:12.5px;line-height:1.45;color:#ffd98a;background:rgba(255,190,60,.1);border:1px solid rgba(255,190,60,.35);border-radius:10px;padding:8px 11px;margin:10px 0 0">🚧 <b>Work in progress.</b> Byte City is built from the architects’ plans of the new school, and the game is still being made: rooms, layouts, people and details may change as the building is finished and as the game is updated.</p>' +
      '<div class="gt-lv">' + L.levels.map(function (k) { return '<button data-l="' + k + '" class="' + (k === selLevel ? 'on' : '') + '"><b>' + L[k].name + '</b><span>' + esc(L[k].spec) + '</span></button>'; }).join('') + '</div>' +
      '<div class="gt-go">' + (started ? '<button class="pri" id="gtRes">▶ Resume</button>' : '') + (sv && !started ? '<button class="pri" id="gtCont">▶ Continue · ' + esc(L[sv.level].name) + ' · Level ' + (Math.floor(Math.sqrt(sv.xp / 60)) + 1) + '</button>' : '') +
      '<button class="' + (sv || started ? 'sec' : 'pri') + '" id="gtNew">' + (sv || started ? '↺ New game at ' : '▶ Play at ') + '<span id="gtLv">' + L[selLevel].name + '</span></button>' +
      (started && BC.settings ? '<button class="sec" id="gtSet">⚙️ Settings</button>' : '') + (started && BC.cine ? '<button class="sec" id="gtFilm">🎬 Watch the opening film</button>' : '') + '<button class="sec" id="gtTour">🚁 Drone tour only - no NPCs or tasks</button></div>' +
      (BC.setFar ? '<div class="gt-far"><span>🔭 Draw distance</span>' + [['auto', 'Auto'], ['near', 'Near'], ['standard', 'Standard'], ['far', 'Far'], ['max', 'Max']].map(function (q) { return '<button data-f="' + q[0] + '" class="' + (BC.farKey() === q[0] ? 'on' : '') + '">' + q[1] + '</button>'; }).join('') + '<small>How far away grass, furniture, signs and detail appear. Lower it if the game feels slow.</small></div>' : '') +
      (BC.replica && BC.replica.R && BC.STYLES ? '<div class="gt-sty"><span>🎨 Look</span>' + [[9, '📸 Realistic'], [8, 'Natural daylight'], [2, 'Animated film'], [7, 'Painterly']].map(function (q) { return '<button data-s="' + q[0] + '" class="' + (BC.replica.R.style === q[0] ? 'on' : '') + '">' + q[1] + '</button>'; }).join('') + '<small>Realistic: every room lit by its own ceiling lights, soft shade in the corners, real colour. The game remembers your choice.</small></div>' : '') +
      '<p style="font-size:12px;color:#9fb3c8;margin-top:14px">' + (window.matchMedia && matchMedia('(hover: none)').matches ? 'Left stick to move · drag the right side to look · 🏃 to run · B to jump · A to talk, use or attack · 🚁 the drone · 📱 your phone' : 'WASD / arrows to move · drag to look · Shift to run · Space to jump · E to talk or interact · click or K to attack · 1-6 weapons · B armoury · J journal · V first / third person · F drone') + '</p><p style="font-size:12px;margin:0"><a style="color:#9fb3c8" href="game/classic.html">The original Byte City</a> · <a style="color:#9fb3c8" href="https://popcorn483.github.io/MrButlersCTF/index.html">Mr B’s CTF</a></p></div>';
    UI.title.querySelectorAll('.gt-lv button').forEach(function (b) { b.onclick = function () { selLevel = b.getAttribute('data-l'); UI.title.querySelectorAll('.gt-lv button').forEach(function (x) { x.classList.toggle('on', x === b); }); $('gtLv').textContent = L[selLevel].name; armed = false; }; });
    UI.title.querySelectorAll('.gt-sty button').forEach(function (b) { b.onclick = function () { if (BC.replica && BC.replica.R) BC.replica.R.setStyle(+b.getAttribute('data-s')); try { localStorage.setItem('mbctf-look', b.getAttribute('data-s')); } catch (er) {}
      UI.title.querySelectorAll('.gt-sty button').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    UI.title.querySelectorAll('.gt-far button').forEach(function (b) { b.onclick = function () { BC.setFar(b.getAttribute('data-f')); UI.title.querySelectorAll('.gt-far button').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    var armed = false;
    $('gtNew').onclick = function () { if ((sv || started) && !armed) { armed = true; this.innerHTML = 'Start over at ' + L[selLevel].name + '? Tap again'; return; } var f0 = fresh(selLevel); if (sv && sv.look && sv.flags && sv.flags.looked) { f0.look = wdClean(sv.look); f0.flags.looked = 1; } begin(f0); };   // (v480: your look comes with you into a new game)
    if ($('gtCont')) $('gtCont').onclick = function () { begin(sv); };
    if ($('gtRes')) $('gtRes').onclick = function () { closeTitle(); };
    if ($('gtSet')) $('gtSet').onclick = function () { closeTitle(); BC.settings.open(); };   // (v312: on a phone the ⚙️ lives here, to keep the top of the screen clear)
    if ($('gtFilm')) $('gtFilm').onclick = function () { closeTitle(); achieve('film'); var b0 = [me.x, me.y, me.z, me.yaw, me.pitch]; BC.cine.intro(function () { me.x = b0[0]; me.y = b0[1]; me.z = b0[2]; me.yaw = b0[3]; me.pitch = b0[4]; me.vy = 0; }); };
    $('gtTour').onclick = function () { closeTitle(); if (started) { save(); } started = false; setGame(false); RP.setFly(true); toast('🚁 Drone tour: fly anywhere. NPCs, tasks and scaffolding are switched off. <b>🎮 Menu</b> to play.'); };
  }
  function closeTitle() { titleOpen = false; UI.title.hidden = true; if (BC.cine && BC.cine.tour) BC.cine.tour(false); }
  function setGame(on) { gameOn = on; BC.gameOn = on; BC.jumpV = on ? 4.8 : 4.2; BC.speedMul = on ? 1.2 : 1; document.body.classList.toggle('game', on); UI.hud.hidden = !on; UI.arrow.hidden = !on; UI.mark.hidden = true; if (!on) { UI.prompt.hidden = true; UI.labels.innerHTML = ''; } }
  function begin(save0) {
    G = save0; closeTitle(); started = true; AIMED = null; SCAFS.forEach(function (q) { q.done = !!(G.flags && G.flags['scaf_' + q.id]); });
    ['q', 'packets', 'citizens', 'codex', 'flags', 'arcade', 'owned', 'inv'].forEach(function (k) { if (!G[k]) G[k] = {}; }); if (!G.gallery) G.gallery = [];
    if (G.look && BC.avatarLook) Object.assign(BC.avatarLook, G.look);
    // (v480) a look already chosen - in this game before the step asked for it (a save from before), or carried from the last game -
    //  counts for the Prologue's step at the Wardrobe Mirror
    if (!G.flags.looked && G.look && BC.avatarDefault && !wdSame(G.look, BC.avatarDefault)) G.flags.looked = 1;
    if (G.flags.looked) activeQuests().slice().forEach(function (Q) { var s0 = stepOf(Q); if (s0 && s0.kind === 'custom') advanceQ(Q); });
    var mb0 = npc('mrb'); if (mb0 && mb0.recep && !done('p_arrive')) { mb0.x = mb0.recep[0]; mb0.y = mb0.recep[1]; mb0.z = mb0.recep[2]; mb0.ry = mb0.ry0 = Math.PI; }
    if (done('p_arrive')) { var mb = npc('mrb'); if (mb && mb.home) { mb.x = mb.home[0]; mb.y = mb.home[1]; mb.z = mb.home[2]; mb.ry = mb.ry0 = mb.home[3]; } }
    BOSS && (BOSS.hp = BOSS.max);
    SHARDS.forEach(function (s) { s.t = s.i % bank().topics.length; });
    if (G.pos) { me.x = G.pos[0]; me.y = G.pos[1]; me.z = G.pos[2]; me.yaw = G.pos[3]; } else { me.x = SPAWN[0]; me.y = SPAWN[1]; me.z = SPAWN[2]; me.yaw = SPAWN[3]; }
    me.pitch = 0.05; me.vy = 0; setGame(true); RP.setFly(false);
    if (!G.q.p_arrive) {
      // (a new game opens with the film - the drive in through the Portora Gates and up the hill, THE GLITCH's takeover - and starts
      //  you at the glazed visitor entrance, where it ends: js/cine.js)
      var go = function (film) { var e = BC.cine && BC.cine.entrance; if (e && film) { me.x = e[0]; me.z = e[1]; me.y = RP.floorUnder(e[0], e[1], 3, 0.3); me.yaw = 0; me.pitch = 0.05; me.vy = 0; }
        banner('The Glitch Protocol · Prologue', 'Walk up to the glazed visitor entrance and find Mr Butler at reception'); startNewQuests(); save(); };
      if (BC.cine && !(G.flags && G.flags.introSeen)) { G.flags.introSeen = true; setTimeout(function () { BC.cine.intro(function () { go(true); }); }, 150); } else setTimeout(function () { go(false); }, 400);
    }
    if (BC.Combat) BC.Combat.reset();
    save();
  }

  // ---------------- per frame ----------------
  var hudT = 0, saveT = 0, passT = 0, labelPool = [], PIX = { x: 0, y: 0, z: 0 };
  // ---------------- people about (v220): staff and pupils walk about their own rooms - a few steps to a clear spot, a pause, on again -
  //  never through a desk, a wall or another person, never out of the room; they stop and turn to you when you come up to them ----
  function wanders(n) { return !n.object && !n.sit && n.kind !== 'robot' && n.kind !== 'office' && n.kind !== 'boss' && !/^(glitch|ada|hubbot)$/.test(n.id) && (n.kind === 'staff' || n.kind === 'pupil' || n.kind === 'story'); }
  function clearAt(x, z, y, r, self) {   // (room to stand: the floor level, nothing solid within r from the knees to the head, nobody else there)
    if (Math.abs(floorAt(x, z, y + 0.3) - y) > 0.25) return false;
    var Ls = RP.nearAll(x, z, r + 0.1);
    for (var i = 0; i < Ls.length; i++) { var c = Ls[i]; if (c.kind === 3 || c.kind === 4 || c.game || c.y1 <= y + 0.15 || c.y0 >= y + 1.8) continue;
      var l = W.cols.local(c, x, z); if (Math.abs(l[0]) <= c.hw + r && Math.abs(l[1]) <= c.hd + r) return false; }
    for (var k = 0; k < NPCS.length; k++) { var o = NPCS[k]; if (o === self || Math.abs(o.y - y) > 1) continue; var ox = o.wd && o.wd.tgt ? o.wd.tgt[0] : o.x, oz = o.wd && o.wd.tgt ? o.wd.tgt[1] : o.z;
      if (Math.hypot(o.x - x, o.z - z) < 0.85 || Math.hypot(ox - x, oz - z) < 0.85) return false; }
    return true; }
  function pathClear(x0, z0, x1, z1, y, self) { var L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(L / 0.3));
    for (var i = 1; i <= n; i++) { var u = i / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u, Ls = RP.nearAll(x, z, 0.4);
      for (var k = 0; k < Ls.length; k++) { var c = Ls[k]; if (c.kind === 3 || c.kind === 4 || c.game || c.y1 <= y + 0.15 || c.y0 >= y + 1.8) continue;
        var l = W.cols.local(c, x, z); if (Math.abs(l[0]) <= c.hw + 0.26 && Math.abs(l[1]) <= c.hd + 0.26) return false; } }
    return !wallBetween(x0, z0, x1, z1, y + 1.0); }
  function wanderPick(n) { var w = n.wd;
    for (var k = 0; k < 7; k++) { var a = Math.random() * 6.283, r = 0.8 + Math.random() * w.R, x = w.h[0] + Math.sin(a) * r, z = w.h[2] + Math.cos(a) * r;
      if (Math.hypot(x - n.x, z - n.z) < 0.9) continue;
      if (w.room && BC.roomAt && BC.roomAt(x, w.h[1], z) !== w.room) continue;
      if (!clearAt(x, z, w.h[1], 0.3, n) || !pathClear(n.x, n.z, x, z, w.h[1], n)) continue;
      return [x, z]; }
    return null; }
  function wanderUpdate(dt) {
    if (!me || !W) return;
    for (var i = 0; i < NPCS.length; i++) { var n = NPCS[i];
      if (n.wd === undefined) { n.wd = wanders(n) ? { st: 0, t: 1 + Math.random() * 7, tgt: null, h: [n.x, n.y, n.z, n.ry0], sp: n.kind === 'pupil' ? 0.95 + Math.random() * 0.2 : 0.75 + Math.random() * 0.15,
        R: n.kind === 'pupil' ? 4.5 : 3.2, room: BC.roomAt ? BC.roomAt(n.x, n.y, n.z) : null, at: [n.x, n.z], wk: 0 } : null; }
      var w = n.wd; if (!w) continue;
      if (Math.hypot(n.x - w.at[0], n.z - w.at[1]) > 0.4 || Math.abs(n.y - w.h[1]) > 0.5) {   // (moved by the story - a new post: wander from there)
        w.h = [n.x, n.y, n.z, n.ry0]; w.room = BC.roomAt ? BC.roomAt(n.x, n.y, n.z) : null; w.st = 0; w.tgt = null; w.t = 2; }
      var dme = Math.hypot(n.x - me.x, n.z - me.z), near = dme < 3.2 && Math.abs(n.y - me.y) < 1.5;
      if (dme > 45 || Math.abs(n.y - me.y) > 8 || !npcVisible(n)) { w.at = [n.x, n.z]; continue; }   // (out of sight: left where they are)
      if (n.talking || near) { w.wk += (0 - w.wk) * Math.min(1, dt * 6); n.walk = w.wk; w.at = [n.x, n.z]; if (w.st === 1) w.t = 0.5; continue; }   // (stop for you)
      if (w.st === 0) { w.t -= dt; w.wk += (0 - w.wk) * Math.min(1, dt * 6);
        if (w.t <= 0) { var tg = wanderPick(n); if (tg) { w.tgt = tg; w.st = 1; w.stuck = 0; } else w.t = 1.5 + Math.random() * 3; } }
      else { var dx = w.tgt[0] - n.x, dz = w.tgt[1] - n.z, d = Math.hypot(dx, dz);
        if (d < 0.08) { w.st = 0; w.tgt = null; w.t = 2.5 + Math.random() * (n.kind === 'pupil' ? 6 : 9);
          if (Math.random() < 0.5) n.ry0 = w.h[3];   // (half the time turned back to the front, as they were; else facing on)
        } else {
          var blocked = Math.hypot(me.x - (n.x + dx / d * 0.6), me.z - (n.z + dz / d * 0.6)) < 0.75;
          for (var k = 0; k < NPCS.length && !blocked; k++) { var o = NPCS[k]; if (o === n || Math.abs(o.y - n.y) > 1) continue; if (Math.hypot(o.x - (n.x + dx / d * 0.5), o.z - (n.z + dz / d * 0.5)) < 0.6) blocked = true; }
          if (blocked) { w.stuck += dt; w.wk += (0 - w.wk) * Math.min(1, dt * 6); if (w.stuck > 1.2) { w.st = 0; w.tgt = null; w.t = 0.5 + Math.random(); } }
          else { var hd = Math.atan2(dx, dz), turn = (((hd - n.ry + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
            n.ry0 = hd; w.wk += (0.55 - w.wk) * Math.min(1, dt * 5);
            var sp = w.sp * Math.max(0.25, 1 - Math.abs(turn) / 1.6) * Math.min(1, d / 0.4 + 0.3), st = Math.min(d, sp * dt);
            n.x += dx / d * st; n.z += dz / d * st; } } }
      n.walk = w.wk; w.at = [n.x, n.z]; }
  }
  function update(m, dt, t) {
    T = t; if (!started) return;
    if (BC.cine && BC.cine.on) return;   // (a film or a cut scene: the game stands still - js/cine.js)
    wanderUpdate(dt);
    if (gameOn) {
      achTick(dt);
      if (!BC.uiBusy()) G.integ = Math.min(100, G.integ + dt * 3);
      // data shards
      SHARDS.forEach(function (s) { if (G.packets[s.i]) return; if (Math.hypot(s.x - me.x, s.z - me.z) < 1.3 && Math.abs(s.y - (me.y + 1)) < 1.6) {
        G.packets[s.i] = true; G.shardN++; sfx('coin'); reward(15, 5); var q = bank().qs.filter(function (x) { return x[5] === s.t; }), note = q.length ? q[(G.shardN * 7) % q.length][6] : '';
        if (note) G.notes.unshift([s.t, note]); toast('🔷 Data packet recovered · <b>' + esc(bank().topics[s.t]) + '</b><br>' + esc(note)); checkPassive(); save(); } });
      RELAYS.forEach(function (r) { if (G.relays && !G.relays[r.id] && Math.hypot(r.x - me.x, r.z - me.z) < (r.hub ? 3.5 : 9) && (!r.hub || Math.abs(r.y - me.y) < 2)) { G.relays[r.id] = true; toast('📡 Data relay found: <b>' + esc(r.name) + '</b>. Fast travel here from your journal (J).', 5000); save(); } });
      // glitch bots keep to their jobs, face you when close; come back after a while
      aimBots();
      BOTS.forEach(function (b) {
        if (b.dead) { if (T - b.dead > 150) { b.dead = 0; var tg0 = botTarget(b); if (tg0) tg0.corrupt = b; } return; }
        var d = Math.hypot(b.x - me.x, b.z - me.z);
        if (b.fight || (d < 6 && Math.abs(b.y - me.y) < 2)) { b.ry = Math.atan2(me.x - b.x, me.z - b.z); b.walk = 0; return; }
        var dx = b.tx - b.x, dz = b.tz - b.z, L2 = Math.hypot(dx, dz);
        if (L2 < 0.3 || (b.stuck || 0) > 1) { var a = Math.random() * 6.283, r = 0.6 + Math.random() * (b.r0 || 4.5), tx = b.hx + Math.sin(a) * r, tz = b.hz + Math.cos(a) * r;
          if (b.room && BC.roomAt && BC.roomAt(tx, b.hy, tz) !== b.room) { b.stuck = 0; return; }   // (each keeps to its own room)
          b.tx = tx; b.tz = tz; b.stuck = 0; return; }
        var sp = 0.9 * dt, nx = b.x + dx / L2 * sp, nz = b.z + dz / L2 * sp;
        if (blocked(nx + dx / L2 * 0.4, nz + dz / L2 * 0.4, b.y)) { b.stuck = (b.stuck || 0) + dt * 4; b.walk = 0; return; }
        b.x = nx; b.z = nz; b.ry = Math.atan2(dx, dz); b.walk = 0.6;
      });
      // the boss starts when you reach the arena
      if ((passT -= dt) < 0) { passT = 0.3; checkPassive(); }
      if (G.flags.pixel) { var pxw = [me.x - Math.sin(me.yaw - 0.9) * 1.1, me.y + 2.1 + 0.12 * Math.sin(T * 2.2), me.z - Math.cos(me.yaw - 0.9) * 1.1]; PIX.x += (pxw[0] - PIX.x) * Math.min(1, dt * 3); PIX.y += (pxw[1] - PIX.y) * Math.min(1, dt * 3); PIX.z += (pxw[2] - PIX.z) * Math.min(1, dt * 3); if (Math.hypot(PIX.x - me.x, PIX.z - me.z) > 12) { PIX.x = pxw[0]; PIX.y = pxw[1]; PIX.z = pxw[2]; } }
      // prompt, labels, HUD
      var n = BC.uiBusy() ? null : nearest();
      UI.prompt.hidden = !n; if (n) { var h = (me.fly ? '<kbd>👆</kbd>' : TOUCHUI ? '<kbd>A</kbd>' : '<kbd>E</kbd>') + esc(n.label); if (UI.prompt._h !== h) { UI.prompt.innerHTML = h; UI.prompt._h = h; } }
      // (v314) on a touch screen A is the one button for both: with someone to talk to or something to use in reach it does that
      //  (you are never fighting then - weapons are away round people and in school), and otherwise it attacks
      var ab = TOUCHUI && $('gAtk'); if (ab) { var cap = !n ? 'ATTACK' : n.k === 'npc' ? 'TALK' : n.k === 'bot' ? 'DEBUG' : 'USE'; if (ab._cap !== cap) { ab._cap = cap; ab.lastChild.textContent = cap; ab.classList.toggle('act', !!n); } }
      labels();
      zoneTick(dt);
      if ((hudT -= dt) < 0) { hudT = 0.2; hud(); }
    }
    if ((saveT += dt) > 20) { saveT = 0; save(); }
  }
  function blocked(x, z, y) {
    var L2 = RP.nearAll(x, z, 0.35), C = W.cols;
    for (var i = 0; i < L2.length; i++) { var c = L2[i]; if (c.y1 <= y + 0.4 || c.y0 >= y + 1.4) continue; var l = C.local(c, x, z); if (Math.abs(l[0]) <= c.hw + 0.3 && Math.abs(l[1]) <= c.hd + 0.3) return true; }
    return Math.abs(RP.floorUnder(x, z, y + 0.4, 0.2) - y) > 0.45;
  }
  // ---------------- zones: every part of the school and its grounds has a name - shown under your stats, and announced as you enter it ----------------
  //  (outside: the named areas round the grounds, and the six where malware roams - its danger level and whether you have secured it;
  //   inside: the department whose rooms you are among, and the floor)
  var AREAS = [['Upper Courtyard', -11, -44, 18], ['Main Car Park', 52, -40, 30], ['West Car Park', -97, -25, 28], ['Bus Drop-off', -45, -190, 24], ['Lower Car Park', 40, 160, 24],
    ['North Car Park', -120, -362, 22], ['Main Gates', -28, 195, 16], ['Visitor Entrance', -40, -2, 12]];
  var DEPTS = [[/Biology|Chemistry|Physics|Science/, 'Science Wing'], [/English|Maths/, 'English & Maths'], [/Languages/, 'Modern Languages'], [/ICT|Business|Reprographics/, 'ICT & Business'],
    [/Manufacture|Systems and Design|2D|3D|Ceramics|Kiln|Clay|Darkroom|Special Materials|Technician|Computer Graphics/, 'Technology & Art'], [/Home Economics/, 'Home Economics'],
    [/Music|Ensemble|Keyboard|Instrument|Recording/, 'Music Suite'], [/Gymnasium|Sports Hall|PE |PE$|Changing|Fitness|Shower|Gym /, 'Sports Block'], [/Dining|Kitchen|Multi-Purpose Hall|Stage|Chair Store/, 'Dining Hall & Stage'],
    [/Sixth Form/, 'Sixth Form'], [/History|Geography|RE /, 'Humanities'], [/Learning Support/, 'Learning Support'], [/General Office|Foyer|Interview|Medical|Staff Room|Head of|Group Room/, 'Front of School'],
    [/Boardroom|Seale/, 'Portora House']];
  function storeyName(y) { return y < -2 ? 'Level B1' : y < 2 ? 'Level 00' : y < 6 ? 'Level 01' : 'Level 02'; }
  function zoneHere() {
    // (indoors: within the buildings' footprint, or under a floor slab of theirs)
    var inside = !me.fly && ((W.inFoot && W.inFoot(me.x, me.z)) || RP.nearAll(me.x, me.z, 0.1).some(function (c) { if ((c.kind !== 3 && c.kind !== 4) || c.y0 < me.y + 2.2 || c.y0 > me.y + 9) return false; var l = W.cols.local(c, me.x, me.z); return Math.abs(l[0]) <= c.hw && Math.abs(l[1]) <= c.hd; }));
    if (inside) {
      var n = srName(me.x, me.y + 0.3, me.z), best = null, bd = 12;
      if (!n) SR.forEach(function (r) { if (Math.abs(r[2] - me.y) > 1.2) return; var d = Math.hypot(r[0] - me.x, r[1] - me.z); if (d < bd && DEPTS.some(function (q) { return q[0].test(r[3]); })) { bd = d; best = r[3]; } });
      var nm = n || best || '', dp = DEPTS.filter(function (q) { return q[0].test(nm); })[0];
      if (me.x > -45 && me.x < 25 && me.z > -36 && me.z < 0) return { name: 'Portora House', sub: storeyName(me.y), inside: true };
      var zw = BC.zoneAt ? BC.zoneAt(me.x, me.y, me.z) : null; if (zw && zw.dept) return { name: zw.dept.name, sub: zw.lname[0] + ' · ' + zw.lname[1], inside: true, dept: zw.dept };   // (v234: the department's area, from js/wayfind.js)
      return { name: dp ? dp[1] : /Circulation|Staircore|Lift|Corridor/.test(nm) || !nm ? 'Corridors' : nm, sub: storeyName(me.y), inside: true };
    }
    var Z = BC.Combat && BC.Combat.zones ? BC.Combat.zones() : [], zb = null, zd = 1e9;   // (v385: an infected area first - it matters more than the car park's name)
    Z.forEach(function (z) { var d = Math.hypot(me.x - z.cx, me.z - z.cz); if (d < z.r1 + 4 && d < zd) { zd = d; zb = z; } });
    if (zb && !zb.secured && zb.awaitBoss) { var zf = BC.Combat.famous(zb.id), zst = threatState(zb.id), zbo = BC.Combat.zoneBoss(zb);   // (v446)
      return { name: zb.name, sub: zbo ? '👑 ' + zf.nm + ' is here - delete it!' : zst === 'found' ? '👑 Run the threat scan at its ' + (zb.node ? zb.node.kind : 'node') : '👑 Find its threat file in the school', danger: true, zone: zb }; }
    if (zb && !zb.secured) { var zlt = BC.Combat.types && BC.Combat.types[zb.lead]; return { name: zb.name, sub: (zlt ? zlt.ic + ' ' + zlt.nest : '🦠 Infected') + ' · ' + BC.Combat.zoneAlive(zb) + ' left', danger: true, zone: zb }; }
    for (var i = 0; i < AREAS.length; i++) { var a = AREAS[i]; if (Math.hypot(me.x - a[1], me.z - a[2]) < a[3]) return { name: a[0], sub: 'School grounds', safe: true }; }
    if (zb) return { name: zb.name, sub: '🛡️ Secured', zone: zb };
    if (CASTLE && Math.hypot(me.x - CASTLE.x, me.z - CASTLE.z) < 30) return { name: 'Portora Castle', sub: 'The ruins' };
    return { name: 'School grounds', sub: me.z < -300 ? 'Castle Lane' : me.x > 100 ? 'The lough shore' : 'ERGS' };
  }
  var ZNOW = null, ZSEEN = '', ZT = 0;
  // (v207) your own wisecracks: now and then, walking into a place, a dry one-liner in your head (never more than one a minute)
  var WISE = [
    [/ICT|Digital|Computing|Hub/, ['The ICT suite. Where passwords go to be written on sticky notes.', 'Every PC in here is “updating”. It has been since lunch.', 'Somebody has left Caps Lock on. Somebody always has.']],
    [/Science|Lab|Chemistry|Biology|Physics/, ['Nothing in here is labelled “definitely safe”. Noted.', 'The fire blanket looks well used. Encouraging.']],
    [/Dining|Canteen|Servery/, ['The Wi-Fi is strongest next to the chips. I have no further questions.', 'The queue for the tills has its own weather system.']],
    [/Library|Learning Res/, ['The quietest room in the school. Also the slowest Wi-Fi. Related? Probably.']],
    [/Staff/, ['The staff room. Here be coffee. And forty unread emails each.', 'I am not supposed to be in here. Neither is the malware. Fair’s fair.']],
    [/Sports|Fitness|Gym|PE/, ['The sports hall. My kit is in the other bag. Obviously.', 'Nobody has ever won an argument with a climbing wall.']],
    [/Music|Ensemble|Practice/, ['Somebody in here only knows the first four bars of everything.']],
    [/Art|Design|Technology|Workshop/, ['The only room where “I meant to do that” counts as a plan.']],
    [/Mathematics|Maths/, ['Maths. My calculator is more confident than I am.']],
    [/Home Economics|Food/, ['Something in here was a cake once. I respect its journey.']],
    [/Portora House/, ['Portora House. Older than the internet, and somehow better at staying up.']],
    [/Portora Castle/, ['Four hundred years old, no Wi-Fi, and still the most secure building on site.']],
    [/Boat|lough/i, ['The boat club. Water and electronics: a combination with a long, wet history.']],
    [/Rugby/, ['Nobody tackles malware like a prop forward. Nobody asked them to.']],
    [/Office|Reception/, ['Reception. The printer here has seen things.']]];
  var WISE_GROUNDS = ['Fresh air. No notifications. Unsettling.', 'Outside. The Wi-Fi gave up three trees ago.'], WISE_DANGER = ['That is a lot of red on the map. I am sure it is fine.', 'Malware ahead. I have read the terms and conditions. Nobody has read the terms and conditions.'];
  var wiseT = -1e9;
  function wisecrack(z) { if (!z || T - wiseT < 180 || Math.random() > 0.3) return; var L = null;
    if (z.danger) L = WISE_DANGER; else { for (var i = 0; i < WISE.length; i++) if (WISE[i][0].test(z.name)) { L = WISE[i][1]; break; } if (!L && /grounds/i.test(z.sub || '') && Math.random() < 0.3) L = WISE_GROUNDS; }
    if (!L) return; wiseT = T; var q = L[Math.floor(Math.random() * L.length)];
    setTimeout(function () { thought(q); }, 1400); }
  // (v281) the player's passing thoughts: a quiet line low in the corner, not a box across the middle of the view - and fewer of them
  function thought(q) { var e = document.getElementById('gThought'); if (!e) { e = document.createElement('div'); e.id = 'gThought'; document.body.appendChild(e); }
    e.textContent = q; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function () { e.classList.remove('on'); }, 4500); }
  BC.wisecrack = function (q) { if (T - wiseT < 90 || Math.random() > 0.5) return; wiseT = T; thought(q); };
  var ZID = '', ZIDT = 0, ZCHK = 0, ZTO = -9;
  function zoneTick(dt) {
    zoneDone(dt);
    var zn = BC.zones && !me.fly ? BC.zones.zoneOf(me.x, me.y, me.z) : null;   // (v385: the zone you are in - named on screen in place of the area)
    if (zn && zn.id !== ZID) { ZIDT += dt; if (ZIDT > 1.2) { var wz = ZID; ZID = zn.id; ZIDT = 0; if (wz) { var sm = BC.zones.summary()[zn.id], lf = sm.n - sm.d;
      ZTO = T; toast(zn.emo + ' <b>' + esc(zn.name) + '</b><small>' + (sm.n ? (lf ? lf + ' thing' + (lf === 1 ? '' : 's') + ' still to do here · tap the zone at the top to see them' : '🏅 Everything here is done') : 'Zone') + '</small>', 3000, 'gzone'); } } } else ZIDT = 0;
    var z = zoneHere(); ZNOW = z; if (z.name === ZSEEN) { ZT = 0; return; }
    ZT += dt; if (ZT < 1.2) return; ZT = 0; var was = ZSEEN; ZSEEN = z.name;
    if (was && !(z.inside && z.name === 'Corridors')) { if (z.danger && T - ZTO > 4) zoneToast(z); wisecrack(z); }
  }
  // (v442) walking into an infected area: what holds it, how many of each are left, and what it is attacking - in the area's colour
  function zoneToast(z) { var zz = z.zone; if (zz.awaitBoss) { var F = BC.Combat.famous(zz.id), o = threatOf(zz.id), st = threatState(zz.id);   // (v446)
      if (F && !BC.Combat.zoneBoss(zz)) { toast('<span style="color:' + (zz.col || '#ff5a78') + '">●</span> 👑 <b>' + esc(zz.name) + '</b> · its malware is deleted<small>' + (st === 'found' ? 'Run the threat scan at its ' + (zz.node ? zz.node.icon + ' ' + esc(zz.node.kind) : 'network node') + ' to draw out ' + esc(F.nm) + '.' : 'Something famous still controls it. Find its threat file' + (o ? ' in the ' + esc(o.room) : ' in the school') + ' - open the zones list (or the map) to be guided there.') + sugHtml(zz) + '</small>', 4800, 'gzone bad'); return; } }
    var zmx = BC.Combat.zoneMix ? BC.Combat.zoneMix(zz) : [], zlt = BC.Combat.types && BC.Combat.types[zz.lead];
    toast('<span style="color:' + (zz.col || '#ff5a78') + '">●</span> ' + (zlt ? zlt.ic : '🦠') + ' <b>' + esc(z.name) + '</b> · ' + esc(zlt ? zlt.nest : 'Infected area') + '<small>' + zmx.map(function (m) { return m.ic + ' ' + esc(m.name) + ' ×' + m.n; }).join(' · ') +
      (BC.Combat.zoneBoss && BC.Combat.zoneBoss(zz) ? '<br>👑 Mini boss: <b>' + esc(BC.Combat.zoneBoss(zz).mini.nm) + '</b> (' + BC.Combat.zoneBoss(zz).mini.yr + ')' : '') +
      (zz.node ? '<br>Attacking its ' + zz.node.icon + ' ' + esc(zz.node.kind) + ' · the colour under each one marks it as from here' : '') + sugHtml(zz) + '</small>', sugWarn(zz) ? 5600 : 4200, 'gzone bad'); }
  // (v447) an area's suggested level against yours - plain for the zones list, coloured for the toast as you walk in
  function sugTxt(z) { if (!BC.Combat.sug) return ''; var S = BC.Combat.sug(z); return ' · suggested level ' + S.lv + ' (you are ' + S.me + ' - ' + S.w.toLowerCase() + ')'; }
  function sugWarn(z) { return BC.Combat.sug && BC.Combat.sug(z).d >= 4; }
  function sugHtml(z) { if (!BC.Combat.sug) return ''; var S = BC.Combat.sug(z); return '<br><b style="color:' + S.c + '">' + (S.d >= 4 ? '⚠️ ' : '') + 'Suggested level ' + S.lv + ' · ' + S.w + '</b> - you are level ' + S.me + ', ' + S.tip + '.'; }
  // (a zone with everything in it done: a banner and a reward, once. An old save's finished zones are counted quietly the first time)
  function zoneDone(dt) { if (!G || !BC.zones || (ZCHK += dt) < 3) return; ZCHK = 0; var SM = BC.zones.summary(), first = !G.flags.zonesSeen; G.flags.zonesSeen = 1;
    BC.zones.list.forEach(function (z) { var m = SM[z.id]; if (!m.n || m.d < m.n || G.flags['zone_' + z.id]) return; G.flags['zone_' + z.id] = 1; if (first) return;
      reward(150, 100); sfx('quest'); banner('Zone complete: ' + z.name, '🏅 Everything here is done · +150 XP · +100 bits<small>' + BC.zones.list.filter(function (q) { return G.flags['zone_' + q.id]; }).length + ' of ' + BC.zones.list.length + ' zones complete</small>'); });
    if (first) save(); }
  var HQ = { sig: '', until: 0 };
  function hud() {
    if (!HQ.tap && $('gQuest')) { HQ.tap = 1; $('gQuest').addEventListener('click', function () { HQ.until = performance.now() < HQ.until ? 0 : performance.now() + 8000; this.classList.toggle('open', performance.now() < HQ.until); }); }
    var B = bank(), l = lvl(), x0 = (l - 1) * (l - 1) * 60, x1 = l * l * 60;
    $('gStat').classList.toggle('hurt', G.integ < 99);   // (v315: the parts named, so a phone can show it as just "Lv 1" and a thin bar)
    $('gStat').innerHTML = '<b class="gs-yr">' + esc(B.name) + '</b><span class="gs-dot"> · </span><span class="gs-lw">Level </span><span class="gs-lv">' + l + '</span><div class="gh-bar"><i style="width:' + ((G.xp - x0) / (x1 - x0) * 100) + '%"></i></div>' +
      '<div class="gh-bar hp" title="Integrity"><i style="width:' + G.integ + '%"></i></div><div class="gh-row"><span>🪙 ' + G.bits + '</span><span>🔷 ' + pkGot() + '</span><span>🦠 ' + (G.kills || 0) + '</span><span>🤖 ' + G.botN + '</span></div>' +
      (ZNOW ? (function () { var zn = BC.zones ? BC.zones.zoneOf(me.x, me.y, me.z) : null, sm = zn && BC.zones.summary()[zn.id], lf = sm ? sm.n - sm.d : 0;
        return '<div class="gh-zone" style="margin-top:4px;font-size:12px;color:' + (ZNOW.danger ? (ZNOW.zone && ZNOW.zone.col) || '#ff8a9a' : '#bfe3ff') + '">' + (zn ? zn.emo + ' ' + esc(zn.name) : '📍 ' + esc(ZNOW.name)) + ' <span style="opacity:.75">· ' + (ZNOW.danger ? esc(ZNOW.sub) : sm && sm.n ? (lf ? lf + ' to do' : '✓ all done') : esc(ZNOW.sub)) + '</span>' + (ZNOW.danger && ZNOW.zone && BC.Combat.sug ? (function () { var S = BC.Combat.sug(ZNOW.zone); return ' <b style="color:' + S.c + '">· Lv ' + S.lv + '</b>'; })() : '') + '</div>'; })() : '');
    var Qt = tracked(), ch = Qt && (S.CHAPTERS || []).filter(function (c) { return c.n === Qt.ch; })[0], ZL = zonesLeft(), TZ = trackedZone(), ib = $('gInfBtn');
    if (ib) { var cbt = BC.Combat && BC.Combat.zones && BC.Combat.zones().length; ib.hidden = !cbt; ib.lastChild.textContent = ZL.length ? ' to clear' : ' all clear'; ib.querySelector('span').textContent = ZL.length || '✓'; ib.classList.toggle('on', !!TZ); }
    var GD = guideDept(); $('gQuest').innerHTML = (GD ? '<div class="gh-trk" style="border-color:' + GD.col + '">🧭 Heading to <b>' + esc(GD.name) + '</b></div>' : '') + (TZ ? '<div class="gh-trk">🎯 Clearing <b>' + esc(TZ.name) + '</b> · ' + (TZ.awaitBoss ? '👑 ' + (BC.Combat.zoneBoss(TZ) ? esc(BC.Combat.famous(TZ.id).nm) + ' is out' : threatState(TZ.id) === 'found' ? 'run the threat scan' : 'find the threat file') : BC.Combat.zoneAlive(TZ) + ' malware left') + (BC.Combat.sug ? (function () { var S = BC.Combat.sug(TZ); return ' · <b style="color:' + S.c + '">Lv ' + S.lv + '</b>'; })() : '') + '</div>' : '') + (Qt ? '<span style="font-size:11px;color:#9fb3c8;text-transform:uppercase;letter-spacing:.06em">' + esc(Qt.side ? 'Side quest' : ch ? ch.title : '') + '</span><br>' : '') + '<b>' + esc(Qt ? Qt.title : 'Free roam') + '</b><small>' + esc(hintOf(Qt)) + '</small>';
    // (v314) on a phone the job is a one-line pill (js/css/phone.css): it opens out to show what to do for a few seconds when the job
    //  or its step changes, and whenever you tap it
    var qsig = (Qt ? Qt.id + ':' + qs(Qt.id).s : '') + '|' + (TZ ? TZ.id : '') + '|' + (GD ? GD.name : ''), qn = performance.now();
    if (qsig !== HQ.sig) { HQ.sig = qsig; HQ.until = qn + (TOUCHUI ? 4500 : 8000); }   // (v482: on a phone, opened out for less long)
    $('gQuest').classList.toggle('open', qn < HQ.until);
    // (v475) the guide's next step along the corridors (tg) says which way to turn; the map's dot, the marker on screen and the distance
    //  are the place itself, at the end of the way (fin) - not the next corner, a few metres off
    var tg = target(), fin = finalTarget() || tg; TGNOW = fin && !me.fly ? fin : null; UI.arrow.hidden = !tg || me.fly; if (!tg || me.fly) UI.mark.hidden = true;
    // (v482) the way there that you can walk (js/nav.js) - through the doors, round the buildings, up the stairs: the arrow turns you
    //  along it and the distance is the walk; the map draws it. Until it is found (a moment), straight there as before
    var NV = BC.nav ? BC.nav.want(RACE ? null : TGNOW) : null; if (NV && tg) tg = NV.next;
    if (tg) {
      // the pill at the top says it in words (ahead / turn left / turn right / behind you, how far, which way to change floor); a
      // marker on screen sits over the objective itself, or at the edge of the screen on the side to turn to
      var dx = tg[0] - me.x, dz = tg[2] - me.z, fwdx = -Math.sin(me.yaw), fwdz = -Math.cos(me.yaw), ang = Math.atan2(fwdx * dz - fwdz * dx, fwdx * dx + fwdz * dz);
      var dy = fin[1] - me.y, d = Math.hypot(dx, dz), deg = ang * 180 / Math.PI, side = deg > 0 ? 'right' : 'left';
      var fdx = fin[0] - me.x, fdz = fin[2] - me.z, dF = Math.hypot(fdx, fdz), angF = Math.atan2(fwdx * fdz - fwdz * fdx, fwdx * fdx + fwdz * fdz), degF = angF * 180 / Math.PI;
      var dShow = NV ? Math.max(dF, NV.len) : GW && G.guide && !RACE ? Math.max(dF, GW.straight ? 0 : GW.d) : dF;   // (the walk along the corridors when the guide has it, never less than straight there)
      var word = Math.abs(deg) < 20 ? 'Ahead' : Math.abs(deg) > 135 ? 'Behind you' : 'Turn ' + side;
      UI.arrow.firstChild.textContent = Math.abs(deg) < 20 ? '⬆' : Math.abs(deg) > 135 ? '⬇' : deg > 0 ? '➡' : '⬅';
      if (GW && G.guide && !RACE) UI.arrow.lastChild.innerHTML = '🧭 ' + esc(GW.D.name) + ' · <b>' + word + '</b> · ' + Math.round(dShow) + ' m' + (GW.stairs ? ' · take the stairs <b>' + (GW.up ? 'up' : 'down') + '</b>' : '');
      else UI.arrow.lastChild.innerHTML = (TZ ? '🦠 ' + esc(TZ.name) + ' · ' : '') + '<b>' + word + '</b> · ' + Math.round(NV ? dShow : d) + ' m' + (TZ ? '' : dy > 2.5 ? ' · go <b>up</b> a floor' : dy < -2.5 ? ' · go <b>down</b> a floor' : '');   // (an area outside: the ground's rise and fall is no floor to change)
      if (!me.fly) {
        var p = R.project ? R.project(fin[0], fin[1] + 1.6, fin[2]) : null, W2 = innerWidth, H2 = innerHeight, m = 46, x, y, edge = false;
        if (p && Math.abs(degF) < 90) { x = p[0]; y = p[1]; if (x < m || x > W2 - m || y < m + 40 || y > H2 - m) edge = true; x = Math.max(m, Math.min(W2 - m, x)); y = Math.max(m + 40, Math.min(H2 - m, y)); }
        else { edge = true; x = degF > 0 ? W2 - m : m; y = H2 / 2; }
        if (TOUCHUI && edge && (x <= m + 1 || x >= W2 - m - 1)) y = Math.min(y, H2 * 0.42);   // (v314: on a touch screen, at the side, kept up above the thumbs' buttons)
        var MINI = !document.body.classList.contains('hud-no-mini');   // (v448: with the mini map on, the way round to something off screen is on the map - no arrow at the screen's edge)
        UI.mark.hidden = edge && MINI; UI.mark.style.left = x + 'px'; UI.mark.style.top = y + 'px'; UI.mark.classList.toggle('edge', edge);
        UI.mark.firstChild.textContent = edge ? (x > W2 / 2 ? '▶' : x < W2 / 2 && Math.abs(degF) >= 90 ? '◀' : y < H2 / 2 ? '▲' : y > H2 / 2 + 1 ? '▼' : '◀') : '◆';
        UI.mark.lastChild.textContent = Math.round(dShow) + ' m';
      }
    }
  }
  var HUDR = null, HUDRT = -1;
  function labels() {
    var cam = R.camEye; if (!cam) return; var shown = 0, cand = [], placed = [], small = Math.min(innerWidth, innerHeight) < 540, maxN = small ? 3 : 7;
    if (!HUDR || T - HUDRT > 0.5 || T < HUDRT) { HUDRT = T; HUDR = []; ['gHud', 'gBtns', 'top', 'gTouch', 'gCbt', 'gArrow', 'gPrompt', 'gMiniBox'].forEach(function (id) { var e = document.getElementById(id); if (!e || e.hidden) return; var r = e.getBoundingClientRect(); if (r.width > 1) HUDR.push([r.left, r.top, r.right, r.bottom]); }); }   // (never under the HUD's own cards and buttons - (v449) measured twice a second, not every frame: each measure made the browser lay the page out again)
    placed = HUDR.slice();
    // (nearest first; a label that would sit on top of a nearer one is left out, so names never pile up in a heap - on a phone, three at most)
    function put(x, y, z, html, cls, dist, len, ctf) { cand.push([dist, x, y, z, html, cls, len, 0, ctf]); }
    function place(c) { if (shown >= maxN) return; var p = R.project(c[1], c[2], c[3]); if (!p || p[0] < -50 || p[0] > innerWidth + 50 || p[1] < 0) return;
      var w = Math.max(56, c[6] * (small ? 6 : 7.2)) + 18, h = small ? 18 : 24, bx = [p[0] - w / 2, p[1] - h, p[0] + w / 2, p[1]];
      if (placed.some(function (q) { return bx[0] < q[2] + 4 && bx[2] > q[0] - 4 && bx[1] < q[3] + 3 && bx[3] > q[1] - 3; })) return; placed.push(bx);
      var d = labelPool[shown] || (labelPool[shown] = el('div', null, '', UI.labels)); d.style.display = ''; d.className = c[5] || ''; if (c[8]) d.className = 'ctf'; if (d._h !== c[4]) { d.innerHTML = c[4]; d._h = c[4]; } d.style.left = p[0] + 'px'; d.style.top = p[1] + 'px'; shown++; }
    // (v272: the Cadet Squad - the pupils named from Mr Butler's CTF - wear a green 🚩 tag that stays above their heads, out to 30 m,
    //  placed before anyone else's so it never flickers out)
    NPCS.forEach(function (n) { if (n.kind !== 'pupil' || !n.named || !npcVisible(n)) return; var d = Math.hypot(n.x - me.x, n.z - me.z); if (d > 30 || Math.abs(n.y - me.y) > 3) return;
      if (!(n._svT > T - 0.3 && n._svT <= T)) { n._svT = T; n._sv = seen(n.x, n.y + 1.2, n.z); } if (!n._sv) return; var sp = n.cadet ? n.cadet.ic + ' ' + n.cadet.r : 'Cadet Squad';
      var p = R.project(n.x, n.y + 2.0, n.z); if (!p || p[0] < -50 || p[0] > innerWidth + 50 || p[1] < 0) return; var dv = labelPool[shown] || (labelPool[shown] = el('div', null, '', UI.labels));
      var hh = '🚩 ' + esc(n.name) + '<small>' + esc(sp) + (G && !G.flags['cadx_' + n.id] ? ' · ❗' : '') + '</small>'; dv.style.display = ''; dv.className = 'ctf'; if (dv._h !== hh) { dv.innerHTML = hh; dv._h = hh; }
      dv.style.left = p[0] + 'px'; dv.style.top = p[1] + 'px'; var ww = (n.name.length + sp.length) * (small ? 6 : 7) + 40; placed.push([p[0] - ww / 2, p[1] - 24, p[0] + ww / 2, p[1]]); shown++; maxN++; });
    NPCS.forEach(function (n) { if (n.kind === 'pupil' && n.named) return; if (!npcVisible(n)) return; var d = Math.hypot(n.x - me.x, n.z - me.z); if (d < 11 && Math.abs(n.y - me.y) < 2.5 && seen(n.x, n.y + 1, n.z)) put(n.x, n.y + 2.05, n.z, esc(n.name) + '<small>' + (offersFor(n.id).length ? '❗ Has a job for you' : esc(n.role.split(' · ')[0])) + '</small>', '', d, Math.max(n.name.length, small ? 0 : n.role.split(' · ')[0].length)); });
    BOTS.forEach(function (b) { if (b.dead) return; var d = Math.hypot(b.x - me.x, b.z - me.z); if (d < 9 && Math.abs(b.y - me.y) < 2.5 && seen(b.x, b.y + 1, b.z)) put(b.x, b.y + 1.7, b.z, esc(b.name) + '<small>Glitch bot · ' + esc(jobOf(b)) + '</small>', 'bad', d, Math.max(10, jobOf(b).length * 0.75)); });
    // (v240: the squads' and the crew's names are clear from the touchline - out to 38 m, with room of their own on screen)
    var nScn = 0; SCN.forEach(function (q) { var d = Math.hypot(q[0] - me.x, q[2] - me.z); if (d < 38 && Math.abs(q[1] - me.y) < 6) { nScn++; var cf = !!(BC.CTF_SET && BC.CTF_SET[q[3]]); put(q[0], q[1] + 2.0, q[2], (cf ? '🚩 ' : '') + esc(q[3]) + '<small>' + esc(q[4]) + '</small>', 'kit', d + 0.01, Math.max(q[3].length, q[4].length * 0.8) + (cf ? 3 : 0), cf); } });
    maxN += Math.min(nScn, small ? 4 : 12);
    cand.sort(function (a, b) { return a[0] - b[0]; }); cand.forEach(place);
    // (and the pupils about the school - every one of them named, with their year, out to 13 m: v262. Only those drawn this moment, nearest
    //  first, with a place of their own on screen after the teachers' and the cast's; a tag that would land on another is lifted clear of it)
    var LF = BC.life && BC.life.list ? BC.life.list() : [], lt = BC.life && BC.life.now ? BC.life.now() : T, pc = [];
    LF.forEach(function (p, k) { if (!(p._drT > lt - 0.35)) return; var d = Math.hypot(p.x - me.x, p.z - me.z); if (d < 13 && Math.abs(p.y - me.y) < 2) pc.push([d, p, k]); });
    pc.sort(function (a, b) { return a[0] - b[0]; }); cand = []; maxN = shown + (small ? 4 : 12);
    pc.slice(0, small ? 8 : 18).forEach(function (q) { var p = q[1]; if (!(p._svT > T - 0.25 && p._svT <= T)) { p._svT = T; p._sv = seen(p.x, p.y + 1, p.z); }   // (the line of sight re-checked four times a second)
      if (!BC.lifeName || !p._sv) return; var nm = BC.lifeName(p, q[2]); if (!nm) return;
      var inf = BC.lifeInfo ? BC.lifeInfo(p) : null, sub = p.chat > T || p.say > lt ? '💬' : inf ? inf.short : 'Pupil';
      put(p.x, p.y + (p.sit ? 1.25 : 1.55), p.z, esc(nm) + '<small>' + esc(sub) + '</small>', 'pup', q[0], (nm.length + sub.length) * 0.82 + 2); });
    cand.forEach(function (c) { var n0 = shown; place(c); if (shown === n0 && shown < maxN) { var c2 = c.slice(); c2[2] += small ? 0.32 : 0.36; place(c2); } });
    for (var i = shown; i < labelPool.length; i++) labelPool[i].style.display = 'none';
  }
  function seen(x, y, z) {   // a clear line from the eye (walls block labels)
    var e = R.camEye, n = Math.ceil(Math.hypot(x - e[0], z - e[2]) / 0.5);
    for (var i = 1; i < n; i++) { var t = i / n, px = e[0] + (x - e[0]) * t, pz = e[2] + (z - e[2]) * t, py = e[1] + (y - e[1]) * t, L2 = RP.nearAll(px, pz, 0.05);
      for (var k = 0; k < L2.length; k++) { var c = L2[k]; if ((c.kind === 1) && py > c.y0 && py < c.y1) { var l = W.cols.local(c, px, pz); if (Math.abs(l[0]) <= c.hw && Math.abs(l[1]) <= c.hd) return false; } } }
    return true;
  }

  // ---------------- drawing ----------------
  // ---------------- life in the grounds: a crew carrying their eight out to the pontoon ----------------
  function scenePts() {
    var ES = BC.ESTATE_SITES || {}, out = {};
    var P3 = ES.pitches && ES.pitches[2]; if (P3) { var c = Math.cos(P3.a), s = Math.sin(P3.a); out.pitch = P3; out.pf = function (lx, lz) { return [P3.x + lx * c + lz * s, P3.z - lx * s + lz * c]; }; out.coach = out.pf(P3.X + 3.5, 4); }
    var Y0 = BC.BOAT_YARD || { x: 146.0, z: 58.0, a: -0.10 }, cy = Math.cos(Y0.a), sy = Math.sin(Y0.a); out.yf = function (lx, lz) { return [Y0.x + lx * cy + lz * sy, Y0.z - lx * sy + lz * cy]; }; out.pontoon = out.yf(6.5, 2);
    return out;
  }
  var KIT = null, KIT1 = null, CREW = null, SCN = [];
  // (the robots out in the grounds have names too: the squads' players from ERGS Live (below), the coaches and the Boat Club's crew
  //  named for their jobs - Bow-Bot to Stroke-Bot, and Cox-Bot; these are the stand-ins while the team sheets load)
  var KIT_NAMES = ['Prop-Bot', 'Hooker-Bot', 'Lock-Bot', 'Flanker-Bot', 'Scrum-Bot', 'Fly-Bot', 'Centre-Bot', 'Wing-Bot', 'Full-Bot', 'Tackle-Bot', 'Ruck-Bot', 'Kick-Bot', 'Coach-Bot'];
  var CREW_NAMES = ['Bow-Bot', 'Oar-Bot', 'Blade-Bot', 'Catch-Bot', 'Drive-Bot', 'Feather-Bot', 'Rigger-Bot', 'Stroke-Bot', 'Cox-Bot'];
  function scn(x, y, z, name, role) { if (SCN.length < 64) SCN.push([x, y, z, name, role]); }
  function sceneLooks() {
    if (KIT || !BC.Char || !BC.Char.OPTIONS) return; KIT = []; CREW = [];
    // (v197: people in kit - the squads in navy jerseys hooped in red, navy shorts and socks; the crew in navy rowing suits with a red side
    //  stripe, as in the club's photographs, the cox in a jacket and cap)
    // (v199: robots in kit - the squads in navy jerseys hooped in red, the crew in navy rowing suits, the cox in a cap)
    function rugby(seed, tall) { var l = pupilLook(seed); if (!l) return null; l.c1 = '#13294b'; l.c2 = '#c8202f'; l.c3 = '#13294b'; l.pattern = 'hoops'; l.skirt = false; l.back = 'none'; l.hat = 'none'; l.scale = tall ? 0.93 : 0.86; return l; }
    for (var i = 0; i < 14; i++) { var l = rugby(200 + i, false); if (!l) return; KIT.push(l); }
    KIT1 = []; for (i = 0; i < 13; i++) KIT1.push(rugby(240 + i, true));
    for (i = 0; i < 9; i++) { var r = pupilLook(300 + i); r.c1 = '#1d3f8f'; r.c2 = '#ffffff'; r.c3 = '#1d3f8f'; r.pattern = 'none'; r.skirt = false; r.back = 'none'; r.hat = i === 8 ? 'cap' : 'none'; r.scale = i === 8 ? 0.8 : 0.9; CREW.push(r); }
  }
  function scenes(R, shadow, e) {
    if (!shadow) SCN.length = 0;
    sceneLooks(); if (!KIT) return; var SP = scenePts();
    function vis(x, y, z) { var d = Math.hypot(x - e[0], z - e[2]); return d < (shadow ? 30 : 75) && R.inView(x, y + 1, z, 1.5); }
    // the squads training: the Medallion XV on the near pitch, the 1st XV on the next - three lines of four run a passing drill up the
    //  pitch and jog back, the ball passed along each line, their coach on the touchline. Every player is named from the squad's
    //  latest team sheet on ERGS Live (first name and initial), the coaches are Coach-Bots
    function drill(P, LOOKS, NAMES, team, ph0, seed0) {
      if (!P || Math.hypot(P.x - e[0], P.z - e[2]) > 120) return; var c = Math.cos(P.a), sn = Math.sin(P.a);
      function pf(lx, lz) { return [P.x + lx * c + lz * sn, P.z - lx * sn + lz * c]; }
      for (var g = 0; g < 3; g++) { var ph = ((T / 22 + g / 3 + ph0) % 1), run = ph < 0.5, f = run ? ph / 0.5 : (ph - 0.5) / 0.5, lz = run ? -24 + 48 * f : 24 - 48 * f, ry0 = run ? 0 : Math.PI;
        for (var k = 0; k < 4; k++) { if (NAMES.length && g * 4 + k >= NAMES.length) continue;   // (as many as the team sheet names)
          var lx = -18 + g * 1.2 + k * 4.2, q = pf(lx, lz + (run ? -k * 1.1 : k * 0.4)), y = W.groundAt(q[0], q[1]);
          if (!vis(q[0], y, q[1])) continue;
          BC.Char.draw(R, LOOKS[g * 4 + k], { t: T * (run ? 1.6 : 1.0) + k, walk: run ? 1.3 : 0.55, seed: seed0 + g * 4 + k }, q[0], y, q[1], P.a + ry0); if (!shadow) scn(q[0], y, q[1], NAMES[g * 4 + k] || KIT_NAMES[g * 4 + k], team); }
        if (run && !shadow && R.meshCache.sph) { var pass = (f * 6) % 1, from = Math.floor(f * 6) % 4, to = Math.min(3, from + 1), bxx = -18 + g * 1.2 + (from + (to - from) * pass) * 4.2, bq = pf(bxx, lz - (from + pass) * 1.1 + 0.6), by = W.groundAt(bq[0], bq[1]) + 1.1 + Math.sin(pass * Math.PI) * 0.5;
          R.draw(R.meshCache.sph, M4.trs(bq[0], by, bq[1], P.a + T * 3, 0.17, 0.11, 0.11), [0.95, 0.93, 0.86], 0); } }
      var cq = pf(P.X + 2.2, 4), cyy = W.groundAt(cq[0], cq[1]); if (vis(cq[0], cyy, cq[1])) { BC.Char.draw(R, LOOKS[12], { t: T, walk: 0, seed: seed0 + 12, talk: Math.sin(T * 0.7 + seed0) > 0.2 }, cq[0], cyy, cq[1], P.a - Math.PI / 2); if (!shadow) scn(cq[0], cyy, cq[1], 'Coach-Bot', team + ' coach'); }
    }
    var PIT = (BC.ESTATE_SITES || {}).pitches || [];
    // (v305: the squads' running drill is gone - lines of players running up and down the pitches beside the matches; the pitches
    //  have their real matches, js/life.js)
    void drill; void PIT;
    riverLife(R, shadow, e, vis); if (!shadow) clubState(); clubLife(R, shadow, e, vis);
    // the crew: out of the boat shed, down the hard standing and the gangway to the pontoon with the boat on their shoulders, the boat
    //  lowered to the water and lifted again, and back up to the shed (a 90 s round)
    if (SP.yf && Math.hypot(144 - e[0], 55 - e[2]) < 110 && clubOpen() && quietAt(144, 55, 60)) {
      var PATH = [[5.0, 20], [6.0, 8], [7.0, -5], [9.45, -4.2], [9.45, 3.5], [9.45, 14]].map(function (q) { return SP.yf(q[0], q[1]); });   // (v190: the yard as the aerial has it - js/estate.js YARD)
      var LEN = [0]; for (var i = 1; i < PATH.length; i++) LEN.push(LEN[i - 1] + Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1]));
      var TOT = LEN[LEN.length - 1];
      function at(sd) { sd = Math.max(0, Math.min(TOT, sd)); for (var i = 1; i < PATH.length; i++) if (sd <= LEN[i]) { var t = (sd - LEN[i - 1]) / (LEN[i] - LEN[i - 1] || 1), a = PATH[i - 1], b = PATH[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[0] - a[0], b[1] - a[1])]; } var q = PATH[PATH.length - 1]; return [q[0], q[1], 0]; }
      var cyc = T % 90, s0, walking = true, low = 0;
      if (cyc < 38) s0 = TOT * cyc / 38; else if (cyc < 52) { s0 = TOT; walking = false; low = cyc < 45 ? (cyc - 38) / 7 : 1 - (cyc - 45) / 7; } else s0 = TOT * (1 - (cyc - 52) / 38);
      var back = cyc >= 52, pts = [];
      for (var k2 = 0; k2 < 8; k2++) { var q2 = at(s0 - 1.6 - k2 * 1.45), side = (k2 % 2 ? 1 : -1) * 0.42, nx = Math.cos(q2[2]), nz = -Math.sin(q2[2]); pts.push([q2[0] + nx * side, q2[1] + nz * side, q2[2]]); }
      var lead = at(s0 + 0.6), tail = at(s0 - 13.0), mid = at(s0 - 6.5), heading = Math.atan2(lead[0] - tail[0], lead[1] - tail[1]);
      pts.forEach(function (q3, k3) { var y = floorAt(q3[0], q3[1], 1e3) ; y = W.groundAt(q3[0], q3[1]) > -26.8 ? floorAt(q3[0], q3[1], W.groundAt(q3[0], q3[1]) + 2) : y;
        if (vis(q3[0], y, q3[1])) { BC.Char.draw(R, CREW[k3], { t: T + k3 * 0.3, walk: walking ? 0.55 : 0, seed: 40 + k3 }, q3[0], y, q3[1], back ? heading + Math.PI : heading); if (!shadow) scn(q3[0], y, q3[1], CREW_NAMES[k3], 'Boat Club eight'); } });
      var cx = at(s0 + 1.8), cy2 = floorAt(cx[0], cx[1], W.groundAt(cx[0], cx[1]) + 2);
      if (vis(cx[0], cy2, cx[1])) { BC.Char.draw(R, CREW[8], { t: T, walk: walking ? 0.55 : 0, seed: 49, talk: true }, cx[0], cy2, cx[1], back ? heading + Math.PI : heading); if (!shadow) scn(cx[0], cy2, cx[1], CREW_NAMES[8], 'Boat Club cox'); }
      if (!shadow && R.meshCache.rbox) {   // the boat, upside down on their shoulders (lowered to the water at the pontoon and lifted again)
        var by2 = floorAt(mid[0], mid[1], W.groundAt(mid[0], mid[1]) + 2) + 1.55, wx = mid[0], wz = mid[1];
        if (low > 0) { var o2 = SP.yf(12.0, 0), o1 = SP.yf(9.45, 0); wx = mid[0] + (o2[0] - o1[0]) * low; wz = mid[1] + (o2[1] - o1[1]) * low; by2 = by2 + (-26.5 - by2) * low; }
        if (Math.hypot(wx - e[0], wz - e[2]) < 90) { R.draw(R.meshCache.rbox, M4.trs(wx, by2, wz, heading + Math.PI / 2, 12.4, 0.3, 0.46), [0.95, 0.95, 0.92], 0);
          R.draw(R.meshCache.rbox, M4.trs(wx, by2 + 0.16, wz, heading + Math.PI / 2, 12.2, 0.04, 0.12), [0.82, 0.12, 0.16], 0); } }
    }
  }
  // ---- (v240) the river: an eight out on the Erne below the school, rowing up and down between the boathouse and the castle - eight
  //      rowers and a cox, the oars together at 26 strokes a minute - and the cross-country club running the towpath. The eight's line
  //      is the towpath's, moved out into the river (where the water starts along each stretch, plus half the way across to at most 16 m)
  var RIV = null, CREW2 = null, RUNK = null, RIVPOS = null, RUNPOS = null;
  function riverLine() {
    if (RIV !== null) return RIV; RIV = false; var TP = BC.GROUNDS2 && BC.GROUNDS2.towpath; if (!TP || !W.waterDist) return RIV;
    var pts = [];
    for (var i = 2; i < TP.length - 2; i += 3) { var a = TP[i - 2], b = TP[i + 2], tx = b[0] - a[0], tz = b[1] - a[1], L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L; var nx = tz, nz = -tx, p = TP[i], best = null;
      [1, -1].forEach(function (sg) { var d0 = -1; for (var d = 2; d < 90; d += 1) { var w = W.waterDist(p[0] + nx * sg * d, p[1] + nz * sg * d);
        if (d0 < 0 && w < -1.5) d0 = d; else if (d0 >= 0 && (w > -1.5 || d - d0 > 32)) { var dd = d0 + Math.min(16, Math.max(5, (d - d0) / 2)); if (!best || d0 < best[0]) best = [d0, sg, dd]; return; } }
        if (d0 >= 0 && (!best || d0 < best[0])) best = [d0, sg, d0 + 16]; });
      if (best && best[0] < 45) pts.push([p[0] + nx * best[1] * best[2], p[1] + nz * best[1] * best[2]]); }
    for (var it = 0; it < 3; it++) pts = pts.map(function (q, k) { if (!k || k === pts.length - 1) return q; var a2 = pts[k - 1], b2 = pts[k + 1]; return [(a2[0] + 2 * q[0] + b2[0]) / 4, (a2[1] + 2 * q[1] + b2[1]) / 4]; });
    pts = pts.filter(function (q) { return W.waterDist(q[0], q[1]) < -2; });
    if (pts.length < 8) return RIV;
    var Ls = [0]; for (var k2 = 1; k2 < pts.length; k2++) Ls.push(Ls[k2 - 1] + Math.hypot(pts[k2][0] - pts[k2 - 1][0], pts[k2][1] - pts[k2 - 1][1]));
    RIV = { P: pts, L: Ls, tot: Ls[Ls.length - 1] }; return RIV; }
  function along(PL, sd) { var P = PL.P, L = PL.L; sd = Math.max(0, Math.min(PL.tot - 0.01, sd)); var i = 1; while (i < L.length - 1 && L[i] < sd) i++;
    var f = (sd - L[i - 1]) / ((L[i] - L[i - 1]) || 1), a = P[i - 1], b = P[i]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[0] - a[0], b[1] - a[1])]; }
  var TPL = null;
  function towLine() { if (TPL !== null) return TPL; TPL = false; var TP = BC.GROUNDS2 && BC.GROUNDS2.towpath; if (!TP || TP.length < 4) return TPL;
    var Ls = [0]; for (var k = 1; k < TP.length; k++) Ls.push(Ls[k - 1] + Math.hypot(TP[k][0] - TP[k - 1][0], TP[k][1] - TP[k - 1][1])); TPL = { P: TP, L: Ls, tot: Ls[Ls.length - 1] }; return TPL; }
  function pingpong(t, speed, tot, rest) { var leg = tot / speed + rest, u = t % (2 * leg), back = u >= leg, v = back ? u - leg : u; return { s: back ? tot - Math.min(tot, v * speed) : Math.min(tot, v * speed), back: back, resting: v * speed > tot }; }
  // (v305) people out in the grounds - the crew with their boat, the eight on the water, the runners - only where the malware has been
  //  cleared: no live malware within r of them, no uncleared zone reaching within r (as js/life.js does for the games)
  var QA = { t: -1, c: {} };
  function quietAt(x, z, r) { var k = Math.round(x / 10) + ',' + Math.round(z / 10) + ',' + r; if (QA.t !== Math.floor(T)) { QA.t = Math.floor(T); QA.c = {}; } if (k in QA.c) return QA.c[k];
    var C = BC.Combat, ok = true;
    if (C && C.zones) ok = !C.zones().some(function (zn) { return zn && !zn.secured && Math.hypot(zn.cx - x, zn.cz - z) - (zn.r1 || 0) < r; });
    if (ok && C && C.enemies) ok = !C.enemies().some(function (en) { return en && en.alive && Math.abs(en.x - x) < r && Math.abs(en.z - z) < r && Math.hypot(en.x - x, en.z - z) < r; });
    return (QA.c[k] = ok); }
  // (v306) the Boat Club: shut while the malware holds the shore - the clubhouse's two doors locked, the boat shed's roller door down,
  //  nobody about; clearing the Boat Club Shore opens it all and the club comes back to life: the crew carrying the eight down, the
  //  eight on the lough, rowers in the crew room with their coach, members in the clubroom upstairs
  var CLUB = { made: false, doors: [], cols: [], shutCol: null, open: null, msgT: 0, looks: null, areas: [] };
  function zoneSecured(name) { if (!G || G.malware === 'off') return true; var Z = BC.Combat && BC.Combat.zones ? BC.Combat.zones() : []; var z = Z.filter(function (q) { return q.name === name; })[0]; return !z || !!z.secured; }
  function clubOpen() { return zoneSecured('Boat Club Shore'); }
  function clubFrame(H) { var c = Math.cos(H.a), sn = Math.sin(H.a); return function (lx, lz) { return [H.x + lx * c + lz * sn, H.z - lx * sn + lz * c]; }; }
  // (v307) the buildings out in the grounds shut while their area is held: the Boat Club (its clubhouse doors and the boat shed's
  //  roller door) till the Boat Club Shore is cleared, the rugby clubhouse's doors till the Rugby Pitches are
  function clubSetup() { if (CLUB.made) return; var H = BC.BOAT_CLUBHOUSE; if (!H || !W.doors || !W.doors.list || !W.cols) return; CLUB.made = true;
    function lockDoors(list, y, area) { list.forEach(function (q) { var d = { x: q.at[0], z: q.at[1], y: y, a: q.a, len: q.len, t: 0, locked: true, club: true, glass: !!q.glass, pair: !!q.pair }; W.doors.list.push(d); area.doors.push(d);
      var c = W.cols.add(d.x, d.z, d.len / 2 + 0.05, 0.1, d.a, d.y - 0.1, d.y + 2.3, 1); c.game = true; area.cols.push(c); }); }
    var A1 = { zone: 'Boat Club Shore', what: 'The Boat Club', doors: [], cols: [], open: null }; lockDoors(H.doors, H.y + 0.1, A1); CLUB.areas.push(A1); CLUB.doors = A1.doors;
    // (v420) the clubhouse's own doors inside, as its plans draw them: they open as you come to them, but the staff room's, the stores'
    //  and the plant room's stay locked, the store's shut (staff only; a store can be searched, as the school's are)
    function innerDoors(list, y) { (list || []).forEach(function (q) { var d = { x: q.at[0], z: q.at[1], y: y, a: q.a, len: q.len, t: 0, pair: !!q.pair, club: true };
      if (q.store) d.store = { name: q.store }; if (q.locked) d.locked = true; W.doors.list.push(d);   // (a store's door: shut, searchable; the staff room's and the plant's: locked)
      if (q.store || q.locked) W.cols.add(d.x, d.z, d.len / 2 + 0.05, 0.1, d.a, d.y - 0.1, d.y + 2.3, 1); }); }
    innerDoors(H.inner, H.y + 0.1);
    // the roller doors down while the shore is held: the boat shed's open end (3.5 m), the launch house's in its river gable (2.4 m)
    CLUB.shuts = []; A1.shuts = CLUB.shuts;
    function shutter(x, z, y, ang, w, h) { var c = W.cols.add(x, z, w / 2, 0.1, ang, y - 0.2, y + h, 1); c.game = true; A1.cols.push(c); CLUB.shuts.push({ x: x, z: z, y: y, a: ang, w: w, h: h }); }
    var S = BC.BOAT_SHED; if (S) { var Fs = clubFrame(S), sc = Fs(0, -S.hl - 0.05); shutter(sc[0], sc[1], S.y, S.a, 2 * S.hw - 1.2, 3.5); }
    var LH = BC.BOAT_LAUNCH; if (LH && LH.door) shutter(LH.door.at[0], LH.door.at[1], LH.y, LH.door.a, LH.door.w, LH.door.h);
    if (BC.PAVILION) { var A2 = { zone: 'Rugby Pitches', what: 'The rugby clubhouse', doors: [], cols: [], open: null }; lockDoors(BC.PAVILION.doors, BC.PAVILION.y, A2); CLUB.areas.push(A2);
      innerDoors(BC.PAVILION.inner, BC.PAVILION.y);   // (v422: the new clubhouse's doors inside - the kitchen's, the office's, the staff room's and the lock-up's side door locked)
      A2.shuts = []; (BC.PAVILION.shuts || []).forEach(function (q) { var c = W.cols.add(q.at[0], q.at[1], q.w / 2, 0.1, q.a, q.y - 0.2, q.y + q.h, 1); c.game = true; A2.cols.push(c);
        A2.shuts.push({ x: q.at[0], z: q.at[1], y: q.y, a: q.a, w: q.w, h: q.h }); }); } }   // (the kit lock-up's roller door: down till the pitches are cleared)
  function clubState() { clubSetup(); if (!CLUB.made) return;
    CLUB.areas.forEach(function (A) { var o = zoneSecured(A.zone);
      if (o !== A.open) { A.open = o; A.doors.forEach(function (d) { d.locked = !o; d.t = 0; }); A.cols.forEach(function (c) { c.off = o; });
        if (o && G && A.seenShut && BC.game && BC.game.toast) BC.game.toast('🔓 <b>' + A.what + ' is open again</b><small>The area is clear of malware - people are coming back.</small>', 4200); if (!o) A.seenShut = 1; }
      if (!o) { var near = A.doors.some(function (d) { return Math.hypot(d.x - me.x, d.z - me.z) < 1.8 && Math.abs(d.y - me.y) < 1.5; }) || (A.shuts || []).some(function (q) { return Math.hypot(q.x - me.x, q.z - me.z) < q.w / 2 + 2 && Math.abs(q.y - me.y) < 2; });
        if (near && Date.now() - CLUB.msgT > 8000) { CLUB.msgT = Date.now(); toast('🔒 <b>' + A.what + ' is shut</b><small>Malware has taken over this area. Clear the ' + A.zone + ' to open it.</small>', 4200); } } });
    CLUB.open = CLUB.areas[0] ? CLUB.areas[0].open : true; }
  function clubLife(R, shadow, e, vis) {
    if (!CLUB.made) return;
    if (R.meshCache.box) CLUB.areas.forEach(function (A) { if (!A.open) (A.shuts || []).forEach(function (S) { if (Math.hypot(S.x - e[0], S.z - e[2]) > 120) return;   // the roller doors, down (v422: each area's own - the boat club's, the rugby lock-up's)
      R.draw(R.meshCache.box, M4.trs(S.x, S.y + S.h / 2, S.z, S.a, S.w, S.h, 0.08), [0.36, 0.39, 0.42], 0);
      var nx = Math.sin(S.a), nz = Math.cos(S.a), ns = Math.round(S.h / 0.29); for (var sl = 0; sl < ns; sl++) { [-1, 1].forEach(function (sd) { R.draw(R.meshCache.box, M4.trs(S.x + sd * nx * 0.05, S.y + 0.15 + sl * 0.29, S.z + sd * nz * 0.05, S.a, S.w - 0.04, 0.03, 0.02), [0.27, 0.29, 0.31], 0); }); } }); });
    var H = BC.BOAT_CLUBHOUSE; if (!CLUB.open || !H || Math.hypot(H.x - e[0], H.z - e[2]) > 45) return;
    if (!CLUB.looks) { CLUB.looks = []; for (var i = 0; i < 10; i++) { var l = pupilLook(520 + i); if (!l) { CLUB.looks = null; return; } if (i < 6) { l.c1 = '#13294b'; l.c2 = '#c8202f'; l.c3 = '#13294b'; l.pattern = 'none'; l.skirt = false; } l.back = 'none'; l.hat = 'none'; CLUB.looks.push(l); } }
    var F = clubFrame(H), y0 = H.y + 0.1, fwd = H.a + Math.PI / 2, NM = BC.PUPIL_NAMES || [], nb = (BC.PUPIL_NAMED || 0) + 140;
    function nm(k, alt) { return NM.length ? NM[(nb + k) % NM.length] : alt; }
    function put(k, lx, lz, yy, pose, ry, label, role) { var q = F(lx, lz); if (!vis(q[0], yy, q[1])) return; BC.Char.draw(R, CLUB.looks[k], pose, q[0], yy, q[1], ry); if (!shadow) scn(q[0], yy, q[1], nm(k, label), role); }
    // (v420) in the crew room: (v425) three on the sofa under the river window, chatting; the coach by the whiteboard behind them;
    //  someone at the tea point; two on the bench outside the Enniskillen end, by the way in
    (H.sofa || []).forEach(function (q, k) {
      put(k, q[0], q[1], y0, { t: T + k * 0.7, seed: 520 + k, sit: true, seat: 0.47, talk: Math.sin(T * 0.7 + k * 2.1) > 0.3 }, fwd + (H.sofaTurn || 0), 'Rower', 'Boat Club · in the crew room'); });
    if (H.coach) put(5, H.coach[0], H.coach[1], y0, { t: T, walk: 0, seed: 525, talk: Math.sin(T * 0.8) > 0 }, H.a + Math.PI, 'Coach', 'Boat Club · coach');
    if (H.tea) put(6, H.tea[0], H.tea[1], y0, { t: T, walk: 0, seed: 526, talk: Math.sin(T * 0.5 + 1) > 0.5 }, H.a + Math.PI, 'Member', 'Boat Club · making the tea');
    (H.bench || []).forEach(function (q, i) { put(7 + i, q[0], q[1], H.y + 0.05, { t: T, seed: 527 + i, sit: true, seat: 0.47, talk: Math.sin(T * 0.9) > 0 === !i }, H.a, 'Member', 'Boat Club · outside the clubhouse'); });
  }
  var RLS = null;
  function riverLife(R, shadow, e, vis) {
    if (!CREW2) { CREW2 = []; for (var i = 0; i < 9; i++) { var r = pupilLook(330 + i); if (!r) { CREW2 = null; return; } r.c1 = '#13294b'; r.c2 = '#c8202f'; r.c3 = '#13294b'; r.pattern = 'none'; r.skirt = false; r.back = 'none'; r.hat = i === 8 ? 'cap' : 'none'; r.scale = i === 8 ? 0.78 : 0.88; CREW2.push(r); }
      RUNK = []; for (var j = 0; j < 6; j++) { var q = pupilLook(420 + j); q.c1 = '#c8202f'; q.c2 = '#ffffff'; q.c3 = '#13294b'; q.pattern = 'none'; q.skirt = false; q.back = 'none'; q.hat = j % 3 === 1 ? 'headphones' : 'none'; RUNK.push(q); } }
    var NM = BC.PUPIL_NAMES || [], nb = (BC.PUPIL_NAMED || 0) + 64;
    function nameOf(k, alt) { return NM.length ? NM[(nb + k) % NM.length] : alt; }
    var RL = riverLine(), y0 = (W.lough !== undefined ? W.lough : -26.65);
    if (RL && R.meshCache.rbox) {
      var pp = pingpong(T + 40, 3.4, RL.tot, 14), c = along(RL, pp.s), hd = c[2] + (pp.back ? Math.PI : 0), dx = Math.sin(hd), dz = Math.cos(hd), lx = Math.cos(hd), lz = -Math.sin(hd);
      RIVPOS = [c[0], c[1], hd];
      if (Math.hypot(c[0] - e[0], c[1] - e[2]) < 150 && clubOpen() && quietAt(c[0], c[1], 50)) {
        var ph = pp.resting ? 0 : T * 26 / 60 * Math.PI * 2, sw = pp.resting ? 0 : Math.sin(ph), inW = Math.cos(ph) > 0;
        if (!shadow) { var SP8 = BC.MODELS && BC.MODELS.shellPrims ? (RLS = RLS || BC.MODELS.shellPrims(17.4, 0.56, 0.32, false)) : null;   // (v427: the eight's own hull lines)
          if (SP8) { var m8 = M4.trs(c[0], y0 + 0.26, c[1], hd + Math.PI / 2); R.draw(R.prim('rs8h', SP8.hull), m8, [0.96, 0.96, 0.93], 0); R.draw(R.prim('rs8d', SP8.deck), m8, [0.13, 0.16, 0.29], 0); R.draw(R.prim('rs8c', SP8.cockpit), m8, [0.17, 0.17, 0.19], 0); R.draw(R.prim('rs8k', SP8.keel), m8, [0.78, 0.12, 0.18], 0); }
          else { R.draw(R.meshCache.rbox, M4.trs(c[0], y0 + 0.1, c[1], hd + Math.PI / 2, 17.4, 0.32, 0.56), [0.96, 0.96, 0.93], 0);
          R.draw(R.meshCache.rbox, M4.trs(c[0], y0 + 0.27, c[1], hd + Math.PI / 2, 17.0, 0.03, 0.5), [0.13, 0.16, 0.29], 0);
          R.draw(R.meshCache.rbox, M4.trs(c[0], y0 + 0.2, c[1], hd + Math.PI / 2, 17.5, 0.05, 0.58), [0.78, 0.12, 0.18], 0); } }
        for (var k = 0; k < 9; k++) { var cox = k === 8, a = cox ? -7.4 : 5.6 - k * 1.45, sl = cox ? 0 : -0.22 * sw, x = c[0] + dx * (a + sl), z = c[1] + dz * (a + sl), yy = y0 + 0.08;
          if (!vis(x, yy, z)) continue;
          // (v249: each rower on the sliding seat working the stroke - legs, back and arms - in time with the oars; the cox sat in the stern)
          BC.Char.draw(R, CREW2[k], cox ? { t: T + k * 0.2, seed: 70 + k, sit: true, seat: 0.2, talk: Math.sin(T * 1.3) > 0 } : Object.assign({ t: T + k * 0.2, seed: 70 + k, seat: 0.16 }, BC.Char.exercise('row', 0, 0.5 + 0.5 * sw)), x, yy - 0.08, z, cox ? hd : hd + Math.PI);
          if (!shadow) { scn(x, yy, z, cox ? nameOf(8, 'Cox') : nameOf(k, ['Bow', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Stroke'][k]), cox ? 'Boat Club · cox' : 'Boat Club eight · ' + ['bow', '2', '3', '4', '5', '6', '7', 'stroke'][k] + ' seat');
            if (!cox) { var sd = k % 2 ? 1 : -1, px = x + lx * sd * 0.82, pz = z + lz * sd * 0.82, ang = 0.62 * sw, ox = lx * sd * Math.cos(ang) + dx * Math.sin(ang), oz = lz * sd * Math.cos(ang) + dz * Math.sin(ang), oy = inW ? -0.05 : 0.22;
              var ex = px + ox * 3.0, ez = pz + oz * 3.0, mx = (px + ex) / 2, mz = (pz + ez) / 2, ry = Math.atan2(-(ez - pz), ex - px), pitch = Math.atan2(y0 + 0.55 - (y0 + oy), 3.0);
              R.draw(R.meshCache.rbox, M4.trs(mx, (y0 + 0.55 + y0 + oy) / 2, mz, ry, 3.1, 0.035, 0.035, 0, -pitch), [0.92, 0.92, 0.9], 0);
              R.draw(R.meshCache.rbox, M4.trs(ex, y0 + oy, ez, ry, 0.5, 0.18, 0.02), [0.13, 0.16, 0.29], 0); } } }
      } }
    var TL = towLine();
    if (TL && Math.hypot(TL.P[0][0] - e[0], TL.P[0][1] - e[2]) < 900) for (var r2 = 0; r2 < RUNK.length; r2++) {
      var grp = r2 < 4 ? 0 : 1, rp = pingpong(T + (grp ? 210 : 0) + (r2 % 4) * 1.6, grp ? 2.7 : 3.1, TL.tot, 20), q2 = along(TL, rp.s), rh = q2[2] + (rp.back ? Math.PI : 0), side = ((r2 % 2) ? 0.45 : -0.45);
      var rx = q2[0] + Math.cos(rh) * side, rz = q2[1] - Math.sin(rh) * side, ry2 = W.groundAt(rx, rz); if (!r2) RUNPOS = [rx, rz, rh, ry2]; if (!vis(rx, ry2, rz) || !quietAt(rx, rz, 50)) continue;
      BC.Char.draw(R, RUNK[r2], { t: T * 1.9 + r2, walk: rp.resting ? 0 : 1.4, seed: 90 + r2, talk: rp.resting }, rx, ry2, rz, rh);
      if (!shadow) scn(rx, ry2, rz, nameOf(20 + r2, 'Runner'), 'Cross-country club · towpath run'); }
  }
  // (v375) a wave raised and lowered over about half a second, not snapped up and down
  function waveEase(o, on) { var dt = Math.min(0.1, Math.max(0, T - (o._wvT === undefined ? T : o._wvT))); o._wvT = T; o._wv = Math.max(0, Math.min(1, (o._wv || 0) + (on ? 2.4 : -2.4) * dt)); return o._wv; }
  function chars(R, shadow) {
    if (!BC.Char) return; var e = R.camEye || [me.x, me.y, me.z];
    scenes(R, shadow, e); sagaChars(R, shadow, e);
    var onRoad = BC.cine && BC.cine.on && BC.cineNearRoute ? function (o) { return BC.cineNearRoute(o.x, o.z, 3.2); } : function () { return false; };   // (nobody stands in the film car's way)
    NPCS.forEach(function (n) { if (!npcVisible(n) || n.id === 'glitch' || onRoad(n)) return; if (shadow && n.inside && W.inFoot && W.inFoot(n.x, n.z)) return;   /* (v240: no sun indoors to cast their shadow) */ var d = Math.hypot(n.x - e[0], n.z - e[2]); if (!n.object && BC.seeChar && !BC.seeChar(n, e)) return;   /* (v237: nobody drawn through walls) */   /* (THE GLITCH itself is drawn as the pixel hive: js/glitch.js) */ if (n.kind === 'pupil' && (shadow || d > 26 || Math.abs(n.y - e[1]) > 3.5)) return; if (d > (shadow ? 30 : n.id === 'glitch' ? 160 : 70) || !R.inView(n.x, n.y + 1, n.z, 1.5)) return;
      if (n.object) { objectModel(R, n); return; }
      if (n.duck) return;   // (v231: Captain Quack - drawn as a duck, sagaDraw)
      if (n.id === 'mrb' && ((n.warpOut && T - n.warpOut > 0.2) || (n.warpT && T - n.warpT < 0.15))) return;   // (mid-teleport)
      if (n.band && BC.Band) {   // (v256: The Bit Shifters - playing, js/band.js; they don't stop to face you)
        var bp = BC.Band.pose(n.band, T, n.seed); if (n.talking) bp.talk = true;
        BC.Char.draw(R, n.look, bp, n.x, n.y, n.z, n.ry0); if (!shadow) BC.Band.held(R, n, bp); return; }
      if (n.gym) {   // (v249: on a machine - working it; a pause to talk; the bar or handles drawn in its hands)
        var gp = Object.assign({ t: T + n.seed, seed: n.seed, talk: !!n.talking }, BC.Char.exercise(n.gym, n.talking ? 0 : T + n.seed)); if (n.talking && n.gym === 'tread') gp.walk = 0;
        if (n.g.seat) gp.seat = n.g.seat; if (n.gym === 'bench') gp.lie = n.g.lie;
        BC.Char.draw(R, n.look, gp, n.x, n.y, n.z, n.ry0); if (!shadow && BC.gymHeld) BC.gymHeld({ gym: n.gym, g: n.g, ry: n.ry0, x: n.x, y: n.y, z: n.z }, gp); return; }
      var face = !n.sit && (n.talking || Math.hypot(n.x - me.x, n.z - me.z) < 3.5); var ry = face ? Math.atan2(me.x - n.x, me.z - n.z) : n.ry0;   // (seated at a desk: stays facing it)
      n.ry += (((ry - n.ry + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * 0.15;
      BC.Char.draw(R, n.look, { t: T + n.seed, walk: n.walk || 0, seed: n.seed, sit: !!n.sit, seat: n.sit && !(n.look && n.look.human) ? 0.47 : undefined, talk: !!n.talking, wave: waveEase(n, !n.talking && d < 5 && G && pendingFor(n.id)), lookX: 0 }, n.x, n.y + (n.id === 'glitch' ? 0.3 * Math.sin(T * 1.7) : 0), n.z, n.ry); });   // (seated: down on the chair)
    BOTS.forEach(function (b) { if (b.dead || onRoad(b)) return; var d = Math.hypot(b.x - e[0], b.z - e[2]); if (d > (shadow ? 30 : 70) || !R.inView(b.x, b.y + 1, b.z, 1.5) || (BC.seeChar && !BC.seeChar(b, e))) return;
      BC.Char.draw(R, b.look, { t: T + b.seed, walk: b.walk || 0, seed: b.seed, talk: !!b.fight }, b.x, b.y + 0.05 * Math.sin(T * 3 + b.seed), b.z, b.ry); });
    if (G.flags && G.flags.pixel && !shadow && R.meshCache.rbox) {   // PIXEL, your drone companion, at your shoulder
      var pm = M4.trs(PIX.x, PIX.y, PIX.z, me.yaw + Math.PI, 0.5, 0.5, 0.5);
      [['rbox', [0, 0, 0], [0.5, 0.3, 0.5], [0.95, 0.97, 1], 0], ['sph', [0, 0.02, 0.26], [0.22, 0.22, 0.08], [0.25, 0.95, 1], 1], ['cyl', [0, 0.22, 0], [0.04, 0.14, 0.04], [0.5, 0.55, 0.6], 0], ['sph', [0, 0.3, 0], [0.08, 0.08, 0.08], [1, 0.4, 0.6], 1]].forEach(function (q) {
        R.draw(R.meshCache[q[0]], M4.mul(pm, M4.trs(q[1][0], q[1][1], q[1][2], 0, q[2][0], q[2][1], q[2][2])), q[3], q[4]); });
      [-1, 1].forEach(function (sd) { R.draw(R.meshCache.rbox, M4.mul(pm, M4.trs(sd * 0.36, 0.05, 0, T * 30 * sd, 0.3, 0.02, 0.06)), [0.2, 0.22, 0.26], 0); }); }
  }
  // the story's objects: the Wardrobe Mirror, the CTF notice board, the Data Kiosk
  function objectModel(R, n) {
    var mc = R.meshCache, w = M4.trs(n.x, n.y, n.z, n.ry0 || 0); if (!mc.box) return;
    function bx(x, y, z, sx, sy, sz, col, em) { R.draw(mc.box, M4.mul(w, M4.trs(x, y, z, 0, sx, sy, sz)), col, em || 0); }
    if (n.id === 'wardrobe') { if (BC.Sculpt && BC.Sculpt.mirror) mirrorModel(R, n); else { bx(0, 1.0, 0, 0.9, 2.0, 0.1, [0.42, 0.28, 0.16]); bx(0, 1.0, 0.06, 0.74, 1.8, 0.02, [0.75, 0.88, 0.95], 0.35); bx(0, 0.04, 0, 1.0, 0.08, 0.5, [0.35, 0.24, 0.14]); } }
    else if (n.id === 'board' && n.wall) {   // on the wall: the CTF board in its frame, a school notice board either side
      [[-2.2, 0], [0, 1], [2.2, 0]].forEach(function (q) { var x0 = q[0], z0 = -0.3, ctf = q[1];
        bx(x0, 1.45, z0 - 0.005, 1.5, 1.05, 0.03, [0.78, 0.8, 0.82]); bx(x0, 1.45, z0 + 0.012, 1.4, 0.95, 0.02, ctf ? [0.62, 0.45, 0.28] : [0.18, 0.3, 0.55]);   // (aluminium frame, cork / blue felt)
        (ctf ? [[-0.4, 1.6, [1, 0.85, 0.3]], [0.1, 1.65, [0.6, 0.9, 1]], [0.45, 1.35, [1, 0.6, 0.7]], [-0.2, 1.25, [0.7, 1, 0.6]]]
             : [[-0.42, 1.62, [0.97, 0.97, 0.95]], [0.05, 1.6, [1, 0.93, 0.6]], [0.44, 1.58, [0.97, 0.97, 0.95]], [-0.3, 1.22, [0.8, 0.9, 1]], [0.2, 1.24, [0.97, 0.97, 0.95]]])
          .forEach(function (p) { bx(x0 + p[0], p[1], z0 + 0.03, ctf ? 0.3 : 0.24, ctf ? 0.24 : 0.32, 0.01, p[2], ctf ? 0.2 : 0.05); });
        if (ctf) bx(x0, 2.03, z0 + 0.02, 0.9, 0.1, 0.01, [0.95, 0.2, 0.3], 0.5); }); }   // (its red header strip)
    else if (n.id === 'board') { bx(-0.6, 0.6, 0, 0.06, 1.2, 0.06, [0.3, 0.3, 0.32]); bx(0.6, 0.6, 0, 0.06, 1.2, 0.06, [0.3, 0.3, 0.32]); bx(0, 1.35, 0, 1.4, 0.95, 0.06, [0.62, 0.45, 0.28]);
      [[-0.4, 1.5, [1, 0.85, 0.3]], [0.1, 1.55, [0.6, 0.9, 1]], [0.45, 1.25, [1, 0.6, 0.7]], [-0.2, 1.15, [0.7, 1, 0.6]]].forEach(function (p) { bx(p[0], p[1], 0.04, 0.3, 0.24, 0.01, p[2], 0.2); });
      bx(0, 1.88, 0.04, 0.7, 0.1, 0.01, [0.22, 1, 0.62], 0.8); }
    else { bx(0, 0.55, 0, 0.5, 1.1, 0.4, [0.12, 0.14, 0.18]); bx(0, 1.25, 0.05, 0.56, 0.42, 0.06, [0.1, 0.4, 0.9], 0.9); bx(0, 1.25, 0.09, 0.46, 0.08, 0.01, [1, 1, 1], 1); }
  }
  var MESH = {};
  // ---- (v238) the Easter eggs as things in the room: local frame - origin on the floor 0.33 m out from the wall, +z into the room, the
  //      wall's face at z -0.33 (outdoors: on the ground, facing the way given). Until found: a soft glint and sparkles about the
  //      thing's 'hot' point; once found it stays, an ordinary part of the room
  var EGM = {};
  function egMesh() { if (EGM.box) return; EGM.box = R.prim('egg_box', BC.P.box()); EGM.cyl = R.prim('egg_cyl', BC.P.cyl(16)); EGM.sph = R.prim('egg_sph', BC.P.sphere(12)); }
  function drawEgg(o, live) {
    egMesh(); var w = M4.trs(o.x, o.y, o.z, o.ry), T = performance.now() / 1000, gl = live ? 0.35 + 0.35 * Math.max(0, Math.sin(T * 2.2 + o.x)) : 0, hot = [0, 1, 0];
    function B(x, y, z, sx, sy, sz, c, em, ry2) { R.draw(EGM.box, M4.mul(w, M4.trs(x, y, z, ry2 || 0, sx, sy, sz)), c, em || 0); }
    function C(x, y, z, sx, sy, sz, c, em) { R.draw(EGM.cyl, M4.mul(w, M4.trs(x, y, z, 0, sx, sy, sz)), c, em || 0); }
    function S(x, y, z, sx, sy, sz, c, em) { R.draw(EGM.sph, M4.mul(w, M4.trs(x, y, z, 0, sx, sy, sz)), c, em || 0); }
    function desk() { B(0, 0.735, -0.03, 1.0, 0.03, 0.6, [0.78, 0.72, 0.62]); [[-0.46, -0.3], [0.46, -0.3], [-0.46, 0.24], [0.46, 0.24]].forEach(function (q) { B(q[0], 0.36, q[1], 0.04, 0.72, 0.04, [0.3, 0.32, 0.35]); }); }
    function shelf(h) { B(0, h, -0.2, 0.62, 0.03, 0.26, [0.74, 0.62, 0.46]); [-0.24, 0.24].forEach(function (q) { B(q, h - 0.08, -0.31, 0.03, 0.14, 0.03, [0.35, 0.36, 0.38]); }); }
    var k = o.kind;
    if (k === 'tv') {   // the canteen's scoreboard screen, on the wall
      B(0, 2.05, -0.3, 1.3, 0.76, 0.05, [0.06, 0.06, 0.07]); B(0, 2.05, -0.272, 1.2, 0.66, 0.01, [0.05, 0.22, 0.12], 0.9);
      B(-0.28, 2.18, -0.265, 0.36, 0.14, 0.004, [1, 1, 1], 1.4); B(0.28, 2.18, -0.265, 0.36, 0.14, 0.004, [1, 0.8, 0.2], 1.4); B(0, 1.92, -0.265, 0.7, 0.1, 0.004, [0.7, 1, 0.8], 1.1);
      hot = [0, 2.05, -0.25]; }
    else if (k === 'pc' && o.mon) {   // (v303) one of the room's own computers: its screen showing the app (the screen faces local +x)
      var sc0 = o.thr ? [0.75 + 0.25 * Math.sin(T * 4), 0.08, 0.1] : o.id === 'ctfpc' ? [0.05, 0.35, 0.12] : o.id === 'dtapp' ? [0.15, 0.35, 0.8] : [0.5 + 0.5 * Math.sin(T * 3), 0.5 + 0.5 * Math.sin(T * 3 + 2), 0.5 + 0.5 * Math.sin(T * 3 + 4)];
      if (o.mon === 'cg') { B(0.0185, 0.40, 0, 0.002, 0.33, 0.51, sc0, 1.1); B(0.0195, 0.48, 0, 0.001, 0.04, 0.34, [1, 1, 1], 1.3); hot = [0.05, 0.4, 0]; }
      else if (o.mon === 'imac') { B(0.0085, 0.38, 0, 0.002, 0.326, 0.52, sc0, 1.1); B(0.0098, 0.46, 0, 0.001, 0.04, 0.34, [1, 1, 1], 1.3); hot = [0.04, 0.38, 0]; }
      else { B(0.0132, 0.286, 0, 0.002, 0.298, 0.51, sc0, 1.1); B(0.0145, 0.36, 0, 0.001, 0.04, 0.34, [1, 1, 1], 1.3); hot = [0.04, 0.29, 0]; } }
    else if (k === 'printer' && o.copier) {   // (v303) the room's own copier: the sticky note on its lid (the copier's front is local +x)
      var ct = o.copier > 0.5 ? o.copier : 1.06; B(0.1, ct + 0.002, 0.08, 0.08, 0.003, 0.08, [1, 0.92, 0.3], 0, 0.3); B(0.1, ct + 0.0045, 0.08, 0.05, 0.001, 0.008, [0.2, 0.2, 0.6], 0, 0.3); hot = [0.1, ct + 0.02, 0.08]; }
    else if (k === 'pc' && o.top) {   // (v303) a PC set down on a real desk in the room, its screen on
      B(0, 0.01, -0.1, 0.2, 0.02, 0.16, [0.15, 0.15, 0.17]); B(0, 0.11, -0.12, 0.04, 0.2, 0.03, [0.15, 0.15, 0.17]); B(0, 0.31, -0.12, 0.58, 0.36, 0.03, [0.08, 0.08, 0.09]);
      var sc1 = o.thr ? [0.75 + 0.25 * Math.sin(T * 4), 0.08, 0.1] : o.id === 'ctfpc' ? [0.05, 0.35, 0.12] : o.id === 'dtapp' ? [0.15, 0.35, 0.8] : [0.5 + 0.5 * Math.sin(T * 3), 0.5 + 0.5 * Math.sin(T * 3 + 2), 0.5 + 0.5 * Math.sin(T * 3 + 4)];
      B(0, 0.31, -0.103, 0.53, 0.31, 0.005, sc1, 1.1); B(0, 0.4, -0.099, 0.36, 0.04, 0.003, [1, 1, 1], 1.3); B(0, 0.008, 0.12, 0.44, 0.015, 0.14, [0.2, 0.2, 0.22]); hot = [0, 0.31, -0.06]; }
    else if (k === 'pc') {   // a PC on a little desk against the wall, its screen on
      desk(); B(0, 0.76, -0.16, 0.2, 0.02, 0.16, [0.15, 0.15, 0.17]); B(0, 0.86, -0.18, 0.04, 0.2, 0.03, [0.15, 0.15, 0.17]);
      B(0, 1.06, -0.18, 0.58, 0.36, 0.03, [0.08, 0.08, 0.09]);
      var sc = o.thr ? [0.75 + 0.25 * Math.sin(T * 4), 0.08, 0.1] : o.id === 'ctfpc' ? [0.05, 0.35, 0.12] : o.id === 'dtapp' ? [0.15, 0.35, 0.8] : [0.5 + 0.5 * Math.sin(T * 3), 0.5 + 0.5 * Math.sin(T * 3 + 2), 0.5 + 0.5 * Math.sin(T * 3 + 4)];
      B(0, 1.06, -0.163, 0.53, 0.31, 0.005, sc, 1.1); B(0, 1.15, -0.159, 0.36, 0.04, 0.003, [1, 1, 1], 1.3);
      B(0, 0.755, 0.06, 0.44, 0.015, 0.14, [0.2, 0.2, 0.22]); B(0.32, 0.755, 0.08, 0.06, 0.02, 0.1, [0.2, 0.2, 0.22]); hot = [0, 1.06, -0.12]; }
    else if (k === 'sheet') {   // (v446) a threat file printed out and held to a whiteboard with four magnets: a red header, a warning sign, lines of text
      B(0, 1.24, 0.002, 0.4, 0.52, 0.004, [0.98, 0.97, 0.94], 0.3); B(0, 1.45, 0.005, 0.36, 0.07, 0.002, [0.82, 0.08, 0.1], 0.9 + gl);
      B(-0.11, 1.31, 0.005, 0.09, 0.09, 0.002, [0.95, 0.72, 0.08], 0.7, 0.785); for (var tl4 = 0; tl4 < 6; tl4++) B(tl4 < 2 ? 0.07 : 0, 1.34 - tl4 * 0.055 - (tl4 > 1 ? 0.04 : 0), 0.005, tl4 < 2 ? 0.17 : 0.32, 0.014, 0.002, [0.25, 0.26, 0.3]);
      [[-0.17, 1.47], [0.17, 1.47], [-0.17, 1.01], [0.17, 1.01]].forEach(function (q) { B(q[0], q[1], 0.012, 0.04, 0.04, 0.02, [0.15, 0.3, 0.75]); }); hot = [0, 1.29, 0.03]; }
    else if (k === 'board') {   // a cork noticeboard on the wall, the newsletter pinned in the middle
      B(0, 1.5, -0.31, 1.1, 0.78, 0.03, [0.62, 0.45, 0.28]); B(0, 1.5, -0.317, 1.16, 0.84, 0.02, [0.85, 0.85, 0.82]);
      [[-0.32, 1.66, [1, 1, 0.95]], [0.3, 1.7, [0.95, 0.85, 0.4]], [-0.34, 1.3, [0.6, 0.8, 1]], [0.33, 1.3, [1, 0.7, 0.75]]].forEach(function (q) { B(q[0], q[1], -0.292, 0.28, 0.24, 0.004, q[2]); });
      if (o.thr) { B(0, 1.5, -0.289, 0.42, 0.56, 0.004, [0.98, 0.96, 0.9], 0.35); B(0, 1.71, -0.286, 0.36, 0.08, 0.002, [0.85, 0.1, 0.12], 0.9); B(0, 1.5, -0.286, 0.12, 0.12, 0.002, [0.95, 0.75, 0.1], 0.8, 0.785);   // (v446: a red THREAT FILE poster pinned over the rest)
        [1.36, 1.31, 1.26].forEach(function (yy) { B(0, yy, -0.286, 0.3, 0.015, 0.002, [0.3, 0.3, 0.32]); }); }
      else { B(0, 1.5, -0.29, 0.3, 0.4, 0.004, [1, 1, 1], 0.3); B(0, 1.64, -0.288, 0.24, 0.05, 0.002, [0.12, 0.35, 0.75], 0.4); } hot = [0, 1.5, -0.27]; }
    else if (k === 'mug' || k === 'duck' || k === 'tin') {   // on a little shelf on the wall
      var y0 = 1.135, zq = -0.2; if (o.top) { y0 = 0; zq = 0; } else shelf(1.12);   // (v303: on a real desk's top where the room has one)
      if (k === 'mug') { C(0, y0 + 0.055, zq, 0.09, 0.11, 0.09, [0.96, 0.96, 0.94]); C(0, y0 + 0.105, zq, 0.075, 0.005, 0.075, [0.28, 0.15, 0.08]); B(0.06, y0 + 0.055, zq, 0.02, 0.06, 0.02, [0.96, 0.96, 0.94]); B(0, y0 + 0.06, zq + 0.047, 0.05, 0.04, 0.002, [0.8, 0.1, 0.15]); B(-0.08, y0 + 0.002, zq + 0.07, 0.07, 0.003, 0.07, [1, 0.92, 0.3]); hot = [0, y0 + 0.08, zq]; }
      else if (k === 'duck') { S(0, y0 + 0.06, zq, 0.15, 0.11, 0.12, [1, 0.86, 0.15]); S(0.04, y0 + 0.15, zq, 0.08, 0.08, 0.08, [1, 0.86, 0.15]); B(0.09, y0 + 0.145, zq, 0.05, 0.02, 0.035, [1, 0.5, 0.1]); B(0, y0 + 0.07, zq, 0.155, 0.04, 0.125, [0.9, 1, 0.2], 0.3); hot = [0, y0 + 0.1, zq]; }
      else { C(0, y0 + 0.07, zq, 0.22, 0.14, 0.22, [0.7, 0.12, 0.14]); C(0, y0 + 0.145, zq, 0.225, 0.01, 0.225, [0.85, 0.75, 0.3]); B(0, y0 + 0.07, zq + 0.112, 0.12, 0.06, 0.003, [0.95, 0.92, 0.85]); hot = [0, y0 + 0.08, zq]; } }
    else if (k === 'printer') {   // the copier against the wall, a sticky note on its lid
      B(0, 0.5, -0.02, 0.62, 1.0, 0.58, [0.86, 0.87, 0.88]); B(0, 1.01, -0.02, 0.62, 0.03, 0.58, [0.3, 0.32, 0.35]); B(0, 0.7, 0.27, 0.5, 0.06, 0.01, [0.2, 0.2, 0.22]);
      B(0.18, 0.92, 0.272, 0.12, 0.06, 0.004, [0.2, 0.6, 1], 0.8); B(-0.15, 1.03, 0.1, 0.08, 0.004, 0.08, [1, 0.92, 0.3]); B(0.05, 0.3, 0.27, 0.5, 0.1, 0.01, [0.75, 0.76, 0.78]); hot = [0, 1.05, 0.05]; }
    else if (k === 'lost') {   // the lost property box on the floor by the wall: socks spilling over its edge
      B(0, 0.18, -0.08, 0.62, 0.36, 0.42, [0.32, 0.45, 0.62]); B(0, 0.35, -0.08, 0.56, 0.02, 0.36, [0.1, 0.1, 0.12]);
      [[-0.18, 0.37, -0.1, [1, 1, 1]], [0.05, 0.38, -0.02, [0.85, 0.2, 0.2]], [0.2, 0.37, -0.14, [0.2, 0.3, 0.8]], [-0.02, 0.39, -0.16, [0.95, 0.85, 0.2]], [0.24, 0.3, 0.14, [0.2, 0.7, 0.3]]].forEach(function (q, i) { B(q[0], q[1], q[2], 0.18, 0.05, 0.07, q[3], 0, i * 0.7); });
      B(0, 0.24, 0.133, 0.3, 0.08, 0.004, [1, 1, 1]); hot = [0, 0.4, -0.08]; }
    else if (k === 'wap') {   // the Wi-Fi access point high on the wall, its light blinking; the floor worn pale under it
      R.draw(EGM.cyl, M4.mul(w, M4.trs(0, 2.45, -0.278, 0, 0.26, 0.04, 0.26, Math.PI / 2)), [0.95, 0.95, 0.96], 0);
      B(0, 2.45, -0.255, 0.03, 0.03, 0.005, Math.sin(T * 6) > 0 ? [0.3, 0.7, 1] : [0.1, 0.2, 0.3], 2);
      C(0, 0.003, 0.4, 0.9, 0.004, 0.7, [0.72, 0.72, 0.7]); hot = [0, 2.45, -0.25]; }
    else if (k === 'plaque') {   // a stone plinth with a bronze plaque
      B(0, 0.45, 0, 0.6, 0.9, 0.4, [0.62, 0.6, 0.56]); R.draw(EGM.box, M4.mul(w, M4.trs(0, 0.92, 0.03, 0, 0.5, 0.04, 0.32, -0.5)), [0.62, 0.42, 0.18], 0.15); hot = [0, 0.95, 0.03]; }
    else if (k === 'kit') {   // a kit bag, a ball and a line of cones on the grass
      B(0, 0.14, 0, 0.7, 0.28, 0.32, [0.08, 0.12, 0.35]); B(0, 0.29, 0, 0.5, 0.03, 0.04, [0.1, 0.1, 0.1]); S(0.6, 0.11, 0.2, 0.3, 0.19, 0.19, [0.95, 0.95, 0.95]);
      [-0.9, -0.4, 0.1, 0.6].forEach(function (q) { C(q, 0.06, 0.9, 0.18, 0.12, 0.18, [1, 0.5, 0.1]); }); hot = [0, 0.3, 0]; }
    else if (k === 'oars') {   // a pair of oars resting on a trestle
      [-0.4, 0.4].forEach(function (q) { B(q, 0.35, 0, 0.06, 0.7, 0.5, [0.4, 0.3, 0.2]); });
      [-0.1, 0.1].forEach(function (q) { B(0, 0.73, q, 3.6, 0.04, 0.04, [0.9, 0.9, 0.88]); B(1.65, 0.73, q, 0.4, 0.02, 0.14, [0.1, 0.35, 0.2]); }); hot = [0, 0.75, 0]; }
    else if (k === 'goldball') {   // a golden rugby ball on its tee
      C(0, 0.05, 0, 0.14, 0.1, 0.14, [0.9, 0.4, 0.1]); R.draw(EGM.sph, M4.mul(w, M4.trs(0, 0.25, 0, T * 0.4, 0.2, 0.2, 0.32, 0.6)), [1, 0.8, 0.25], 0.5 + gl); hot = [0, 0.25, 0]; }
    else { shelf(1.12); hot = [0, 1.2, -0.2]; }
    if (!live) return;
    // the glint and the sparkles
    var hp = M4.mul(w, M4.trs(hot[0], hot[1], hot[2], 0, 1, 1, 1)), hx = hp[12], hy = hp[13], hz = hp[14];
    for (var i = 0; i < 4; i++) { var ph = T * (0.9 + i * 0.13) + i * 1.7 + o.x, r = 0.28 + 0.06 * Math.sin(T * 1.3 + i), tw = Math.max(0, Math.sin(T * 3.1 + i * 2.3));
      if (tw < 0.15) continue; var sz = 0.035 * tw + 0.01;
      R.draw(MESH.oct, M4.trs(hx + Math.cos(ph) * r, hy + 0.12 * Math.sin(ph * 1.7) + 0.08, hz + Math.sin(ph) * r, T * 2 + i, sz, sz * 1.6, sz), [1, 0.92, 0.55, 1], 2.4); }
    var gp = 0.5 + 0.5 * Math.sin(T * 2.2 + o.x); if (gp > 0.85) R.draw(MESH.oct, M4.trs(hx, hy + 0.05, hz, T * 4, 0.06 * (gp - 0.85) / 0.15, 0.12 * (gp - 0.85) / 0.15, 0.06 * (gp - 0.85) / 0.15), [1, 1, 0.9, 1], 3);
  }
  function shapes() { if (MESH.oct) return; MESH.oct = R.prim('g_oct', BC.P.octa()); MESH.cyl = R.prim('g_cyl', BC.P.cyl(16)); MESH.tor = R.prim('g_tor', BC.P.torus(24, 0.08)); }
  // ---------------- the computer pillars (the Firewall Trials' posts and the data relays): each sunk under a steel hatch in the
  //  grass, it bursts up out of the ground - a shudder, a spray of earth, a hum - when you come within 26 m, and sinks back once you
  //  are 40 m off. In the opening film they stay down until THE GLITCH locks the school, when the Gates' pair burst up (js/cine.js).
  //  Always on grass - never on a road, a drive, a car park, a path or a court: one put there is moved to the nearest clear grass (pillarsOffRoad) ----------------
  var PIL_LAST = 0;
  function pillarList() { return TRIALS.map(function (t) { t.pk = 't'; return t; }).concat(RELAYS.filter(function (r) { return !r.hub; }).map(function (r) { r.pk = 'r'; return r; })); }
  function roadish(x, z) { var c = W.clsAt ? W.clsAt(x, z) : 0; if (c >= 3) return true;   // (on grass only: not a road, a drive, a car park, paving or a court)
    var rn = W.roadNear && W.roadNear(x, z); return !!(rn && rn[0] < ((rn[2] && rn[2].w) || 6) / 2 + 1.2); }
  function pillarSpotOK(x, z) { if (W.inFoot && W.inFoot(x, z)) return false; if (W.waterDist && W.waterDist(x, z) < 2) return false;
    for (var a = 0; a < 8; a++) { var px = x + Math.cos(a * 0.785) * 1.5, pz = z + Math.sin(a * 0.785) * 1.5; if (roadish(px, pz)) return false; } if (roadish(x, z)) return false;
    var gy = W.groundAt(x, z); if (floorAt(x, z, gy + 2) > gy + 0.3) return false;   // (on the ground itself, not up on a planter or a wall)
    return !blockedAt(x, z, gy, 0.8); }
  function pillarsOffRoad() { pillarList().forEach(function (p) { if (pillarSpotOK(p.x, p.z)) return;
      for (var r = 1; r <= 70; r += r < 24 ? 0.5 : 1) { var best = null, na = r < 24 ? 24 : 48; for (var k = 0; k < na; k++) { var a = k / na * Math.PI * 2, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; if (pillarSpotOK(x, z)) { best = [x, z]; break; } }
        if (best) { p.x = +best[0].toFixed(2); p.z = +best[1].toFixed(2); p.y = floorAt(p.x, p.z, W.groundAt(p.x, p.z) + 2); return; } } }); }
  function pillarCol(p) { if (p.col || !W.cols) return; p.col = W.cols.add(p.x, p.z, p.pk === 't' ? 0.3 : 0.45, p.pk === 't' ? 0.3 : 0.45, 0, p.y - 0.2, p.y + 2.8, 7); p.col.game = true; p.col.off = true; }
  function backOut(k) { var c = 2.2; k -= 1; return 1 + (c + 1) * k * k * k + c * k * k; }
  function pillarsDraw(e) {
    var now = BC.cineClock ? BC.cineClock() : performance.now(), dt = Math.max(0, Math.min(0.1, (now - (PIL_LAST || now)) / 1000)); PIL_LAST = now;   // (on the film's clock while a film runs)
    var film = BC.cine && BC.cine.on, box = R.meshCache.box, disc = R.meshCache.disc || box, sph = R.meshCache.sph || box;
    pillarList().forEach(function (p) {
      if (Math.hypot(p.x - e[0], p.z - e[2]) > 200) return; pillarCol(p);
      var d = Math.hypot(p.x - me.x, p.z - me.z), want = film ? (p.force ? 1 : 0) : (d < 26 ? 1 : d > 40 ? 0 : (p.up || 0));
      if (want && !p.up && !film && d < 30) sfx('rise'); if (want && !p.up && film) sfx('rise');
      p.up = want; p.k = Math.max(0, Math.min(1, (p.k || 0) + (want ? dt / 1.1 : -dt / 1.6)));
      if (p.col) p.col.off = p.k < 0.6;
      var k = p.k, ek = want ? (k <= 0 ? 0 : Math.min(1.12, backOut(k))) : k * k * (3 - 2 * k), H = p.pk === 't' ? 3.3 : 2.9, yo = -(1 - ek) * (H + 0.15);
      var shake = want && k > 0 && k < 0.6 ? 0.03 * Math.sin(now * 0.09) : 0, x = p.x + shake, z = p.z - shake, y = p.y + yo;
      // the hatch in the grass: a steel disc with a glowing seam (lit brighter while the pillar is coming up)
      var seam = p.pk === 't' ? (G.trials[p.id] ? [0.25, 0.9, 0.5, 1] : [1.0, 0.35, 0.2, 1]) : [0.25, 0.85, 1, 1];
      R.draw(disc, M4.trs(p.x, p.y + 0.025, p.z, 0, 1.25, 0.01, 1.25), [0.2, 0.22, 0.25, 1], 0, 9);
      R.draw(MESH.tor, M4.trs(p.x, p.y + 0.03, p.z, 0, 0.66, 0.66, 0.66, Math.PI / 2), seam, k > 0 && k < 1 ? 1.6 : 0.5);
      if (k <= 0.001) return;
      // (a spray of earth and turf as it breaks through)
      if (want && k < 0.75) for (var q = 0; q < 10; q++) { var a = q * 2.4 + p.x, f = k / 0.75, rr = 0.5 + f * (1.2 + (q % 3) * 0.4), hh = 2.6 * f * (1 - f) * (0.6 + (q % 4) * 0.2);
        R.draw(box, M4.trs(p.x + Math.cos(a) * rr, p.y + 0.1 + hh, p.z + Math.sin(a) * rr, a + f * 6, 0.14 * (1 - f) + 0.03, 0.1 * (1 - f) + 0.03, 0.14 * (1 - f) + 0.03), q % 3 ? [0.3, 0.24, 0.16, 1] : [0.3, 0.45, 0.2, 1], 0); }
      if (p.pk === 't') { var tc = G.trials[p.id] ? [0.25, 0.9, 0.5, 1] : [1.0, 0.35, 0.2, 1];
        R.draw(MESH.cyl, M4.trs(x, y + 1.1, z, 0, 0.32, 2.2, 0.32), [0.18, 0.2, 0.24, 1], 0);
        R.draw(MESH.oct, M4.trs(x, y + 2.7 + 0.15 * Math.sin(T * 2), z, T, 0.35, 0.5, 0.35), tc, 1.6);
        R.draw(MESH.tor, M4.trs(x, y + 1.6, z, T * 0.7, 0.9, 0.9, 0.9, Math.PI / 2), tc, 1.2); return; }
      var r = p, on = G.relays && G.relays[r.id], jam = r.corrupt && !r.corrupt.dead;
      if (jam) { var jf = Math.sin(T * 19 + r.x) > 0; R.draw(MESH.cyl, M4.trs(x, y + 0.9, z, 0, 0.5, 1.8, 0.5), [0.16, 0.18, 0.22, 1], 0);
        R.draw(MESH.cyl, M4.trs(x + (jf ? 0.04 : -0.04), y + 2.3, z, T * 3, 0.22, 1.0, 0.22), jf ? [1, 0.18, 0.28, 1] : [0.4, 0.05, 0.1, 1], jf ? 1.6 : 0.4);
        R.draw(MESH.tor, M4.trs(x, y + 1.95, z, T * 2.6, 0.7, 0.7, 0.7, Math.PI / 2 + 0.3 * Math.sin(T * 7)), [1, 0.18, 0.28, 1], 1.0); return; }
      R.draw(MESH.cyl, M4.trs(x, y + 0.9, z, 0, 0.5, 1.8, 0.5), [0.16, 0.18, 0.22, 1], 0);
      R.draw(MESH.cyl, M4.trs(x, y + 2.3 + 0.1 * Math.sin(T * 2), z, T, 0.22, 1.0, 0.22), on ? [0.25, 0.95, 1, 1] : [0.5, 0.55, 0.6, 1], on ? 1.6 : 0.3);
      R.draw(MESH.tor, M4.trs(x, y + 1.95, z, -T * 0.9, 0.7, 0.7, 0.7, Math.PI / 2), on ? [0.25, 0.95, 1, 1] : [0.5, 0.55, 0.6, 1], on ? 1.2 : 0.2); });
  }
  // (the film: the pillars within r of (x, z) burst up now and stay up until it ends)
  function pillarsPop(x, z, r) { pillarList().forEach(function (p) { if (Math.hypot(p.x - x, p.z - z) < r) p.force = true; }); }
  function pillarsReset() { pillarList().forEach(function (p) { p.force = false; p.k = 0; p.up = 0; }); }
  function draw(R2, cam, t) {
    if (!gameOn) return; shapes();
    if (SCAF) R.draw(SCAF, M4.ident());
    if (SCAF2) R.draw(SCAF2, M4.ident());
    moversDraw();
    chars(R, false);
    var e = R.camEye;
    var film0 = BC.cine && BC.cine.on;   // (the film shows none of the game's pick-ups)
    if (JB && G) JB.draw(R, me, function (J) { var jq = JB.force || JOBQ, k = jq === 'all' ? 2 : jq === 'on' ? 1 : jobState(J); return film0 && k === 1 ? 0 : k; });   // (v383: the teachers' jobs - the things put back, and the glitching walls)
    SCAFS.forEach(function (q) { if (film0 || G.flags['scaf_' + q.id] || Math.hypot(q.x - e[0], q.z - e[2]) > 90) return; R.draw(MESH.oct, M4.trs(q.x, q.y + 0.75 + 0.1 * Math.sin(T * 2.4), q.z, T * 1.6, 0.32, 0.45, 0.32), [0.35, 1, 0.6, 1], 1.8); });
    SHARDS.forEach(function (s) { if (film0 || G.packets[s.i] || Math.hypot(s.x - e[0], s.z - e[2]) > 90 || !R.inView(s.x, s.y, s.z, 0.6)) return;
      R.draw(MESH.oct, M4.trs(s.x, s.y + 0.12 * Math.sin(T * 2 + s.i), s.z, T * 1.6 + s.i, 0.24, 0.36, 0.24), [0.3, 0.75, 1.0, 1], 1.4); });
    pillarsDraw(e);
    drawRacks(R, e);
    // the ICT stations (arcade cabinets), Easter eggs and things to fetch
    STATIONS.forEach(function (o) { if (!stationOpen(o) || Math.hypot(o.x - e[0], o.z - e[2]) > 45 || !R.inView(o.x, o.y + 1, o.z, 1.5)) return; var w = M4.trs(o.x, o.y, o.z, o.ry), dn = G.arcade[o.id] && G.arcade[o.id].done;
      R.draw(R.meshCache.box, M4.mul(w, M4.trs(0, 0.85, 0, 0, 0.7, 1.7, 0.6)), [0.13, 0.12, 0.2], 0); var cor = o.corrupt && !o.corrupt.dead, fl = cor && Math.sin(T * 23 + o.x) > 0.2;
      R.draw(R.meshCache.box, M4.mul(w, M4.trs(0, 1.25, 0.31, 0, 0.55, 0.45, 0.02)), cor ? (fl ? [1, 0.15, 0.25] : [0.35, 0.02, 0.08]) : dn ? [0.25, 0.95, 0.5] : [0.3, 0.6, 1], 1.2);
      R.draw(R.meshCache.box, M4.mul(w, M4.trs(0, 1.78, 0.2, 0, 0.66, 0.16, 0.24)), [1, 0.3, 0.75], 1); R.draw(R.meshCache.box, M4.mul(w, M4.trs(0, 0.9, 0.36, 0, 0.6, 0.08, 0.2)), [0.25, 0.25, 0.3], 0); });
    EGGS.forEach(function (o) { if (Math.hypot(o.x - e[0], o.z - e[2]) > 40 || !R.inView(o.x, o.y + 1, o.z, 1.5)) return; drawEgg(o, !G.flags['egg_' + o.id]); });
    THREATS.forEach(function (o) { var st = threatState(o.zone); if (!st || Math.hypot(o.x - e[0], o.z - e[2]) > 40 || !R.inView(o.x, o.y + 1, o.z, 1.5)) return; drawEgg(o, st === 'file'); });   // (v446)
    activeQuests().forEach(function (Q) { var st = stepOf(Q); if (!st || st.kind !== 'fetch') return; var fp = SPOT[st.at]; if (!fp || Math.hypot(fp[0] - e[0], fp[2] - e[2]) > 60) return;
      R.draw(MESH.oct, M4.trs(fp[0], fp[1] + 1.0 + 0.1 * Math.sin(T * 3), fp[2], T * 2, 0.26, 0.36, 0.26), [1, 0.62, 0.2, 1], 1.6); R.draw(MESH.tor, M4.trs(fp[0], fp[1] + 0.06, fp[2], T, 0.7, 0.7, 0.7, Math.PI / 2), [1, 0.62, 0.2, 1], 1.2); });
    // a yellow diamond over everyone who has a story step for you
    NPCS.forEach(function (n) { if (!npcVisible(n) || !pendingFor(n.id) || Math.hypot(n.x - e[0], n.z - e[2]) > 45) return; R.draw(MESH.oct, M4.trs(n.x, n.y + (n.id === 'glitch' ? 6.5 : n.object ? 2.4 : 2.55) + 0.08 * Math.sin(T * 3), n.z, T * 2, 0.16, 0.24, 0.16), [1, 0.82, 0.25, 1], 1.5); });
    var tg = target(); if (tg && Math.hypot(tg[0] - me.x, tg[2] - me.z) > 3) R.draw(MESH.oct, M4.trs(tg[0], tg[1] + 3.4 + 0.2 * Math.sin(T * 2.5), tg[2], T * 1.3, 0.4, 0.6, 0.4), [0.22, 1, 0.62, 1], 1.8);
  }
  function shadow(R2) { if (!gameOn) return; if (SCAF) R.draw(SCAF, M4.ident()); if (SCAF2) R.draw(SCAF2, M4.ident()); chars(R, true); }
  function fly(f) {
    if (!started || gameOn === !f) return;
    setGame(!f);
    if (f) toast('🚁 Drone tour: NPCs, tasks and scaffolding are switched off. Press <b>Walk</b> (or F) to return to the game.', 5000);
    else toast('🎮 Back in the game.');
  }
  function key(e) {
    if (e.code === 'KeyE' && gameOn && !me.fly) interact();
    else if (e.code === 'KeyJ' && gameOn) journal();
    else if (e.code === 'Escape' && !BC.uiBusy()) showTitle();
  }
  function ready(rp) {
    RP = rp; W = rp.W; R = rp.R; me = rp.me;
    if (BC.Char) BC.Char.init(R);
    BUTLER0 = null;
    placeRacks(); placeStaff(); placeTechs(); placeExtras();   // (no un-named office staff: only the story's named teachers)
    placeBots(); placePupils(); placeShards(); placeTrials(); placeRelays(); buildCastle(); buildScaffolds(); placeStory(); placeSaga(); settle(); pillarsOffRoad();
    // (the school's people and robots a little smaller than life: the rooms read as roomy, not full)
    NPCS.concat(BOTS).forEach(function (n) { if (!n.look || n.id === 'glitch' || n.kind === 'boss') return; n.look = Object.assign({}, n.look, { scale: (n.look.scale || 1) * 0.69 }); });   // (about three quarters of a door's height)
    var gl = npc('glitch'); if (gl && BOSS) { gl.look = BOSS.look; gl.role = 'NullSec’s worm, wearing ADA'; }
    initCombat();
    // Mr Butler waits at reception for a new pupil
    var mb = npc('mrb'), rec = W.labels.filter(function (l) { return /General Office/.test(l[4] || ''); })[0];
    if (mb && rec) { var rx = rec[0] - 4.2, rz = rec[1] - 3.2, rp = spotNear(rx, rz, 0, rx, rz, null, 3) || [rx, floorAt(rx, rz, 0), rz]; mb.recep = rp; mb.x = rp[0]; mb.y = rp[1]; mb.z = rp[2]; mb.ry = mb.ry0 = Math.PI; }
    if (mb && mb.recep) { SPOT.academy = [mb.recep[0] - 1.2, mb.recep[1], mb.recep[2]]; SPOTNAME.academy = 'reception, inside the visitor entrance'; }   // the reception desk, where Mr Butler waits
    spreadQuests();   // (v484: no quest right beside another - after everyone, Mr Butler included, has their place)
    $('gMenu').onclick = function () { showTitle(); };
    $('gJBtn').onclick = function () { journal(); };
    $('gInfBtn').onclick = function () { if (BC.map) BC.map.open('infected'); };
    window.addEventListener('keydown', function (e) { if (e.code === 'KeyI' && started && gameOn && !BC.uiBusy() && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '') && BC.map) BC.map.open('infected'); });
    $('gAct').addEventListener('click', function (e) { e.preventDefault(); interact(); });
    // the prompt itself is the interact button (on foot or in the drone): tap or click it
    UI.prompt.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); interact(); });
    $('gJump').addEventListener('touchstart', function (e) { e.preventDefault(); BC.jumpReq = true; }, { passive: false });
    $('gJump').addEventListener('click', function () { BC.jumpReq = true; });
    if (window.console) console.log('game: staff', NPCS.length, 'bots', BOTS.length, 'shards', SHARDS.length);
    var q = (location.search.match(/[?&]play=(\w+)/) || [])[1];
    if (q && L[q]) begin(fresh(q));
    else if (!BC.tourOnly) showTitle();
  }
  // ---------------- combat (js/combat.js): malware loose in the grounds, cyber-defence weapons ----------------
  var FXP = [], cbtOn = false;
  function initCombat() {
    if (!BC.Combat || cbtOn) return; cbtOn = true;
    ['cbt', 'hurt'].forEach(function (id) { if (!document.getElementById(id)) { var c = document.createElement(id === 'cbt' ? 'canvas' : 'div'); c.id = id; document.body.appendChild(c); } });
    if (!document.getElementById('crash')) el('div', { id: 'crash', hidden: '', style: 'position:fixed;inset:0;z-index:26;display:grid;place-items:center;align-content:center;background:rgba(60,0,15,.6);color:#fff;font:700 26px system-ui;text-align:center' }, '<b>⚠ SYSTEM CRASH</b><small style="display:block;font-size:15px;font-weight:500;margin-top:8px">Rebooting… please do not switch off your pupil.</small><p style="font-size:14px;font-weight:500">Tip: the school is a safe zone - go inside to heal. Upgrade weapons at the Armoury (B).</p>');
    var hw = el('div', { id: 'gCbt', style: 'position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:5;display:none;flex-direction:column;align-items:center;gap:4px;pointer-events:auto' },
      '<div class="who" style="width:220px;background:rgba(14,20,30,.78);border-radius:12px;padding:6px 10px;color:#fff;font-size:12px"><b>Health</b> <span id="hudHpT" style="float:right">100 / 100</span><div class="hp"><i id="hudHp"></i></div></div><div id="hotwrap"><div id="hbName" style="text-align:center;color:#fff;font:600 12px system-ui;text-shadow:0 1px 2px #000"></div><div id="hotbar"></div></div>');
    if (!R.meshCache.beam && BC.P) R.prim('beam', BC.P.cyl(14));
    var FXCAP = (window.matchMedia && matchMedia('(hover: none)').matches) ? 420 : 900, FX = { spawn: function (o) { if (FXP.length < FXCAP) { o.age = 0; o.life = o.life || 0.5; o.size = o.size || 0.12; FXP.push(o); } }, dust: function (x, y, z, n) { for (var i = 0; i < (n || 8) && FXP.length < FXCAP + 60; i++) { var a = Math.random() * 6.283, v = 1 + Math.random() * 3; FXP.push({ x: x, y: y + 0.1, z: z, vx: Math.cos(a) * v, vy: 1 + Math.random() * 2, vz: Math.sin(a) * v, g: 6, life: 0.5, size: 0.14, col: [0.75, 0.72, 0.66], age: 0 }); } } };
    var CW = {
      groundAt: function (x, z) { return W.groundAt(x, z); },
      inLough: function (x, z) { return W.groundAt(x, z) < W.lough + 0.6 || (W.waterDist && W.waterDist(x, z) < 0); },
      waterDist: function (x, z) { return W.waterDist ? W.waterDist(x, z) : 99; },
      inside: function (x, z, m) { if (!W.inFoot) return false; if (W.inFoot(x, z)) return true; if (!m) return false; for (var a = 0; a < 8; a++) if (W.inFoot(x + Math.cos(a * 0.785) * m, z + Math.sin(a * 0.785) * m)) return true; return false; },
      near: function (x, z) { return RP.nearAll(x, z, 2.5).filter(function (c) { return c.kind !== 6; }).map(function (c) { var ex = Math.abs(c.hw * c.ca) + Math.abs(c.hd * c.sa), ez = Math.abs(c.hw * c.sa) + Math.abs(c.hd * c.ca); return { x0: c.cx - ex, x1: c.cx + ex, z0: c.cz - ez, z1: c.cz + ez, top: c.y1, bottom: c.y0 }; }); },
      collide: function (e, r, h) { var Ls = RP.nearAll(e.x, e.z, r + 0.2), C = W.cols, g = W.groundAt(e.x, e.z);
        for (var i = 0; i < Ls.length; i++) { var c = Ls[i]; if (c.kind === 6 || c.y1 <= e.y + 0.4 || c.y0 >= e.y + h) continue; var l = C.local(c, e.x, e.z), qx = Math.max(-c.hw, Math.min(c.hw, l[0])), qz = Math.max(-c.hd, Math.min(c.hd, l[1])), dx = l[0] - qx, dz = l[1] - qz, d = Math.hypot(dx, dz);
          if (d < r && d > 1e-4) { var p = r - d, nx = dx / d, nz = dz / d; e.x += (nx * c.ca + nz * c.sa) * p; e.z += (-nx * c.sa + nz * c.ca) * p; }
          else if (d <= 1e-4) {   // (v225: right inside it - out by the nearest face, not left there)
            var ox = c.hw - Math.abs(l[0]), oz = c.hd - Math.abs(l[1]), sx = l[0] < 0 ? -1 : 1, sz = l[1] < 0 ? -1 : 1, mx = 0, mz = 0;
            if (ox < oz) mx = sx * (ox + r); else mz = sz * (oz + r);
            e.x += mx * c.ca + mz * c.sa; e.z += -mx * c.sa + mz * c.ca; } }
        var f = RP.floorUnder(e.x, e.z, e.y + 0.5, 0.2); if (e.y <= f) { e.y = f; e.vy = 0; e.onGround = true; } else e.onGround = e.y - f < 0.05; },
      // (v311) anything built within r of the spot (not the trees, not the game's own climbs): a house, a shed, the pavilion, a wall
      builtNear: function (x, z, r) { var g = W.groundAt(x, z); return RP.nearAll(x, z, r).some(function (c) { if (c.kind === 6 || c.game || c.y1 < g + 0.9 || c.y0 > g + 3) return false;
        var l = W.cols.local(c, x, z), dx = Math.max(0, Math.abs(l[0]) - c.hw), dz = Math.max(0, Math.abs(l[1]) - c.hd); return dx * dx + dz * dz < r * r; }); },
      treeNear: function (x, z, r) { return RP.nearAll(x, z, r).some(function (c) { if (c.kind !== 6) return false; var l = W.cols.local(c, x, z), dx = Math.max(0, Math.abs(l[0]) - c.hw), dz = Math.max(0, Math.abs(l[1]) - c.hd); return dx * dx + dz * dz < r * r; }); },
      // (v311) the infected areas: each on open ground - the Rugby Pitches on the pitches themselves, off the Castle Lane houses; the
      //  Boat Club Shore and the Drive moved off the buildings - and five more, out in the grounds, each a job from someone there (js/saga.js)
      zones: [
        { name: 'Front Lawns', x: -8, z: 55, r: 24, lvl: 1, types: ['virus', 'adware', 'virus', 'worm'] }, { name: 'The Drive', x: -44, z: 120, r: 24, lvl: 3, types: ['ddos', 'virus', 'ddos', 'adware'] }, { name: 'Boat Club Shore', x: 104, z: 60, r: 22, lvl: 5, types: ['phisher', 'spyware', 'phisher', 'virus'] },
        { name: 'Eisenhower Fields', x: 63.35, z: -247.6, r: 26, lvl: 6, big: 1, types: ['pharmer', 'worm', 'pharmer', 'trojan', 'spyware'] }, { name: 'Rugby Pitches', x: -118, z: -470, r: 42, lvl: 9, big: 1, types: ['brute', 'ransomware', 'brute', 'trojan', 'botnet'] },
        { name: 'Castle Shore', x: 18, z: -592, r: 22, lvl: 12, sug: 15, boss: 1, types: ['rootkit', 'ransomware', 'phisher', 'rootkit', 'botnet'] },
        { name: 'Lower Lawns', x: 46, z: 106, r: 22, lvl: 2, side: 1, types: ['adware', 'adware', 'virus'], node: ['💧', 'sprinkler controller'] },
        { name: 'Lough Shore Lawns', x: 106, z: -116, r: 26, lvl: 4, side: 1, types: ['worm', 'virus', 'worm', 'phisher'], node: ['📶', 'Wi-Fi bridge'] },
        { name: 'The Top Field', x: 52, z: -368, r: 26, lvl: 7, side: 1, types: ['spyware', 'trojan', 'spyware', 'worm'], node: ['🚁', 'drone dock'] },
        { name: 'Castle Road Meadow', x: -2, z: -482, r: 24, lvl: 10, side: 1, types: ['ransomware', 'rootkit', 'ransomware', 'pharmer'], node: ['🔋', 'solar battery store'] },
        { name: '1st XV Pitch', x: -58, z: -604, r: 28, lvl: 11, side: 1, big: 1, types: ['botnet', 'brute', 'ransomware', 'spyware'], node: ['📺', 'scoreboard'] },
        // (v442) each area's first kind is its lead - most of its malware, the kind it is known for (js/combat.js NEST)
        // (v385) and four more, so that every zone out in the grounds (js/zones.js) has its infected area as well as its scaffold climb
        { name: 'West Lawn', x: -80, z: 52, r: 20, lvl: 2, types: ['trojan', 'adware', 'virus', 'adware'], node: ['🌡️', 'soil sensor hub'] },
        { name: 'Bus Drop-off', x: -62, z: -200, r: 18, lvl: 4, types: ['ddos', 'worm', 'ddos', 'virus'], node: ['🚏', 'bus-stop display'] },
        { name: 'The Back Field', x: -62, z: -308, r: 22, lvl: 8, types: ['pharmer', 'spyware', 'rootkit', 'pharmer'], node: ['🔦', 'floodlight controller'] },
        { name: 'Shore Meadow', x: 70, z: -446, r: 22, lvl: 9, types: ['phisher', 'ransomware', 'phisher', 'trojan'], node: ['🐝', 'beehive monitor'] }]
    };
    BC.Combat.init({ R: R, W: CW, player: me, cam: { get eye() { return RP.cam ? RP.cam.eye : [me.x, me.y + 1.6, me.z]; }, get target() { return RP.cam ? RP.cam.target : [me.x - Math.sin(me.yaw), me.y + 1.6, me.z - Math.cos(me.yaw)]; } },
      FX: FX, Audio: BC.Audio, G: function () { if (G && !G.look) G.look = BC.avatarLook; return G; }, mode: function () { return started && gameOn && !me.fly ? (BC.uiBusy() ? 'dialog' : 'play') : 'off'; }, T: function () { return T; },
      level: function () { return G ? lvl() : 1; }, npcs: function () { return NPCS; }, people: function () { return NPCS; }, malware: function () { return (G && G.malware) || 'calm'; }, cleared: function (zn) { sagaZone(zn); checkPassive(); if (G && G.trackZone === zn.id) { var nz = nearestZone(me.x, me.z, zn.id); G.trackZone = nz ? nz.id : null; save(); hudT = 0;
        setTimeout(function () { toast(nz ? '🎯 Next infected area: <b>' + esc(nz.name) + '</b><small>' + zonesLeft().length + ' left to clear · tracking it now (change it on the map)</small>' : '🛡️ <b>Every infected area is clear!</b>', 5200); }, 4500); } if (BC.cine && BC.cine.zoneCleared) BC.cine.zoneCleared(zn); },
      bossClue: function (zn) { bossClue(zn); },
      toast: function (h) { toast(h); }, banner: function (a, b) { banner(a, b); }, burst: function (x, y, z, n) { FX.dust(x, y, z, Math.min(30, n || 10)); }, shake: function () { },
      openPanel: function (kind, html) { busy++; var box = el('div', { class: 'cbt-panel', style: 'position:fixed;inset:0;z-index:24;display:grid;place-items:center;background:rgba(6,10,16,.6)' }, '<div class="jn" style="max-width:860px">' + html + '</div>');
        box.querySelectorAll('[data-close]').forEach(function (b) { b.onclick = function () { box.remove(); busy--; }; }); var close0 = box.remove.bind(box); box.remove = function () { close0(); }; return box; },
      save: function () { save(); }, updateHUD: function () { hudT = 0; }, spawn: function () { return [SPAWN[0], SPAWN[1], SPAWN[2]]; } });
    // aim and attack: click (not a drag) or K / Q (F is the drone); 1-6 weapons, Tab to cycle, B the Armoury
    var cv = R.gl && R.gl.canvas, dn = null;
    if (cv) { cv.addEventListener('pointerdown', function (e) { dn = [e.clientX, e.clientY, performance.now()]; });
      cv.addEventListener('pointerup', function (e) { if (BC.plJust) { BC.plJust = false; dn = null; return; } if (!dn) return; var moved = Math.hypot(e.clientX - dn[0], e.clientY - dn[1]); if (moved < 6 && performance.now() - dn[2] < 350 && e.pointerType === 'mouse' && started && gameOn && !me.fly && !BC.uiBusy()) { BC.Combat.down(); setTimeout(function () { BC.Combat.up(); }, 60); } dn = null; }); }
    window.addEventListener('keydown', function (e) { if (!started || !gameOn || me.fly || BC.uiBusy() || e.repeat) return; if (e.code === 'KeyK' || e.code === 'KeyQ') { BC.Combat.down(); e.preventDefault(); } else if (/^Digit[1-6]$|^Tab$|^KeyB$/.test(e.code) && BC.Combat.key(e.code)) e.preventDefault(); });
    window.addEventListener('keyup', function (e) { if (e.code === 'KeyK' || e.code === 'KeyQ') BC.Combat.up(); });
    var ta = el('button', { id: 'gAtk', class: 'pad', title: 'Attack', style: 'display:none' }, '<b>A</b><small>ATTACK</small>'), tw = el('button', { id: 'tWpn', style: 'display:none' }, '🗡️');
    UI.touch.appendChild(ta); UI.touch.appendChild(tw); ta.style.display = ''; tw.style.display = '';
    ta.addEventListener('touchstart', function (e) { e.preventDefault(); if (ta.classList.contains('act') && !BC.uiBusy() && nearest()) { ta._int = 1; interact(); return; } ta._int = 0; BC.Combat.down(); }, { passive: false });
    ta.addEventListener('touchend', function () { if (ta._int) { ta._int = 0; return; } BC.Combat.up(); });
    tw.addEventListener('touchstart', function (e) { e.preventDefault(); BC.Combat.key('Tab'); }, { passive: false });
  }
  function combatUpdate(dt) {
    if (!cbtOn || !G || !started) return;
    var hw = document.getElementById('gCbt'); if (hw) { var showC = gameOn && !me.fly; if (hw._s !== showC) { hw._s = showC; hw.style.display = showC ? 'flex' : 'none'; }
      // (v452) a clean screen: the health bar only while it matters - hurt, healing, or malware about - fading out once all is calm
      if ((hw._ct = (hw._ct || 0) + dt) > 0.3) { hw._ct = 0; var calm = !!(BC.Combat.calm && BC.Combat.calm()); if (hw._calm !== calm) { hw._calm = calm; hw.classList.toggle('calm', calm); } } }
    if (gameOn && !me.fly && !(BC.cine && BC.cine.on)) BC.Combat.update(dt);
    for (var i = FXP.length - 1; i >= 0; i--) { var p = FXP[i]; p.age += dt; if (p.age > p.life) { FXP.splice(i, 1); continue; } p.vy -= (p.g || 0) * dt; if (p.drag) { var dk = Math.exp(-p.drag * dt); p.vx = (p.vx || 0) * dk; p.vy *= dk; p.vz = (p.vz || 0) * dk; } p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt; p.z += (p.vz || 0) * dt; }
    BC.Combat.overlay();
  }
  function combatDraw(R2) { if (!cbtOn || !G || !started || !gameOn || me.fly) return; BC.Combat.draw(false);
    var bx = R.meshCache.box, sp = R.meshCache.sphere || bx; FXP.forEach(function (p) { var k = 1 - p.age / p.life, sz = p.size * (1 + (p.grow || 0) * (1 - k)) * Math.min(1, k / 0.3), r = (p.spin || 0) * p.age;
      if (!R.inView(p.x, p.y, p.z, sz + 0.1)) return;   // (v325: a mote out of the picture is not drawn - a fight by the pitches had a thousand alive)   // (v202: drag, spin, a shrink away at the end of life, soft round motes as well as pixels)
      R.draw(p.sh === 'sph' ? sp : bx, M4.trs(p.x, p.y, p.z, r, sz, sz * (p.sy || 1), sz, r * 0.7), p.col || [1, 1, 1], p.glow === undefined ? 1 : p.glow); }); }
  function combatAlpha() { if (!cbtOn || !G || !started || !gameOn || me.fly) return; if (BC.Combat.drawAlpha) BC.Combat.drawAlpha(); }
  BC.hooks = BC.hooks || []; BC.hooks.push({ ready: ready, update: function (m, dt, t) { moversUpdate(m, dt, t); update(m, dt, t); combatUpdate(dt); }, draw: function (R2, c, t) { draw(R2, c, t); combatDraw(R2); }, alpha: combatAlpha, shadow: shadow, fly: fly, key: key });
  BC.game = { questPts: function () { return QPTS; }, marks: function () { return MARKS; },
    // (v486: for the phone - js/messages.js - your quests, and the notes you have read and picked up)
    questLog: function () { if (!G) return null; var tq = tracked(), act = activeQuests().filter(function (Q) { var st = G.q[Q.id]; return Q.main || (st && st.started); }).map(function (Q) { return { id: Q.id, title: Q.title, hint: hintOf(Q), kind: Q.main ? 'main' : Q.job ? 'job' : 'side', ch: Q.ch || 0, tracked: !!(tq && tq.id === Q.id) }; });
      var found = JB ? JB.list().filter(function (J) { var Q = S.Q[J.qid]; return Q && jobFound(J.id) && jobState(J) === 0 && offerable(Q); }).map(function (J) { var n = npc(J.id), w = G.flags.jbw && G.flags.jbw[J.id]; return { id: J.id, title: J.title, who: n ? n.name : '', room: n && n.room ? tidyRoom(n.room) : '', where: w ? w.w : '' }; }) : [];
      var nd = Object.keys(G.q).filter(function (k) { return G.q[k] && G.q[k].done; }).length, posted = JBOARDS ? Object.keys(jbJobs()).length : 0; return { active: act, found: found, done: nd, posted: posted }; },
    questTrack: function (id) { if (!G || !S.Q[id] || done(id)) return; G.track = id; G.trackZone = null; G.guide = null; save(); hudT = 0; toast('📍 <b>' + esc(S.Q[id].title) + '</b><small>' + esc(hintOf(S.Q[id])) + '</small>', 4200); },
    jobGo: function (id) { jbGo(id); },
    journal: function (t) { journal(t); }, menu: function () { showTitle(); },   // (v487: for the phone's apps)
    pickNotes: function () { return pnBuild() || []; }, pickNote: function (id) { var o = (pnBuild() || []).filter(function (q) { return q.id === id; })[0]; if (o) pnPick(o); return !!o; },
    notesLog: function () { if (!G) return []; var L = []; Object.keys(G.flags.pnotes || {}).forEach(function (k) { var o = G.flags.pnotes[k]; L.push({ ic: '📝', title: o.title, where: o.where, text: o.text, t: o.t || 0, job: o.job }); });
      Object.keys(G.flags.jbw || {}).forEach(function (id) { var J = JB && JB.get(id), w = G.flags.jbw[id]; if (!J || /^a note/.test(w.w)) return; var n = npc(id), st = jobState(J);
        L.push({ ic: '📌', title: 'Help wanted: ' + J.title, where: w.w, text: '“' + (J.ask || '') + '” - ' + (n ? n.name : ''), t: w.t || 0, job: id, state: st }); });
      if (BC.Pastimes && BC.Pastimes.notes) BC.Pastimes.notes().forEach(function (o) { L.push(o); });
      return L.sort(function (a, b) { return (b.t || 0) - (a.t || 0); }); }, jobBoard: { html: function (o) { var b = jbNear(o); return b ? jbNoticeHTML(b) : ''; }, read: function (o) { var b = jbNear(o); if (b) jbRead(b); }, bind: function (el, close) { jbBind(el, close); }, list: function () { return (JBOARDS || []).map(function (b) { var J = jbJob(b); return { id: b.id, kind: b.kind, x: b.x, y: b.y, z: b.z, job: J ? J.id : null, found: J ? jobFound(J.id) : null }; }); }, open: function (id) { var b = (JBOARDS || []).filter(function (q) { return q.id === id; })[0]; if (b) jbOpen(b); } }, threat: function (id) { return threatState(id); }, target: function () { return TGNOW; }, dir: function () { return UI.arrow.hidden || !TGNOW ? null : { ic: UI.arrow.firstChild.textContent, html: UI.arrow.lastChild.innerHTML }; }, inv: function () { return { packets: pkGot(), files: G ? Object.keys(G.flags).filter(function (k) { return /^thr_/.test(k) && G.flags[k]; }).length : 0 }; }, /* (v448: for the mini map and the phone) */ threats: function () { return THREATS; }, zoneItems: function () { return zoneItems(); }, zoneTrack: function (it) { zoneTrack(it); }, openZones: function () { if (G && !busy) journal('zones'); }, npcList: function () { return NPCS; }, staffOnly: function (n) { return staffOnly(n); }, teleport: function (id) { return teleportTo(id); }, npcVisible: function (n) { return npcVisible(n); }, reward: function (xp, bits) { reward(xp, bits || 0); save(); }, lvl: function () { return G ? lvl() : 1; }, busyNow: function () { return busy > 0; }, lesson: function (id) { return lesson(id); }, riverPos: function () { return RIVPOS; }, runPos: function () { return RUNPOS; }, riverLine: function () { return riverLine(); }, glitch: function () { return BOSS ? { x: BOSS.x, y: BOSS.y, z: BOSS.z, hp: BOSS.hp, max: BOSS.max, gone: !!(G && done('f_boss')) } : null; }, pillarsPop: function (x, z, r) { pillarsPop(x, z, r); }, pillarsReset: function () { pillarsReset(); }, pillars: function () { return pillarList(); }, toast: function (h, ms) { toast(h, ms); }, zone: function () { return zoneHere(); }, objective: function () { var Qt = G && tracked(); return Qt ? { title: Qt.title, hint: hintOf(Qt) } : (G && G.done ? { title: 'Free roam', hint: hintOf(null) } : null); }, relays: RELAYS, travel: travel, state: function () { return G; }, npcs: NPCS, bots: BOTS, shards: SHARDS, trials: TRIALS, boss: function () { return BOSS; }, castle: function () { return CASTLE; }, journal: journal, begin: function (l) { begin(fresh(l)); }, saga: { visit: function (v) { queueVisit(v); }, offers: function (id) { return offersFor(id).map(function (q) { return q.id; }); }, col: function () { return COL; }, spots: function () { return SPOT; }, courses: function () { return COURSES; }, race: function () { return RACE; }, start: function () { startNewQuests(); }, offer: offerJob }, trackZone: trackZone, trackedZone: function () { return trackedZone(); }, zonesLeft: zonesLeft, interact: interact, spots: SPOT, stations: STATIONS, eggs: EGGS, racks: RACKS,
    reward: function (xp, bits, ach) { if (!G) return; reward(xp || 0, bits || 0); if (ach) achieve(ach); save(); hudT = 0; }, achieve: function (id) { achieve(id); }, sfx: function (k) { sfx(k); },
    // (v383) the teachers' jobs, for the phone's Contacts: where each stands, taking one on by phone, and following it
    job: function (id) { var Q = jobQ(id); if (!Q || !G) return null; var q = G.q[Q.id]; return { title: Q.title, state: q && q.done ? 'done' : q && q.started ? 'on' : offerable(Q) ? 'offer' : 'later' }; },
    jobTake: function (id) { var Q = jobQ(id), n = npc(id); if (!Q || !n || !offerable(Q)) return false; offerJob(n, Q); return true; },
    jobTrack: function (id) { var Q = jobQ(id); if (!Q || !G || done(Q.id)) return; G.track = Q.id; hudT = 0; save(); toast('📍 <b>' + esc(Q.title) + '</b><small>' + esc(hintOf(Q)) + '</small>', 5200); },
    guide: function (id) { setGuide(id); }, wardrobe: function () { if (G && !busy) wardrobe(); }, mirrorOpen: function () { return !!MIRV; }, quest: function (id) { return G && G.q[id] ? JSON.parse(JSON.stringify(G.q[id])) : null; }, guiding: function () { return G && G.guide; }, flags: function () { return G ? (G.flags = G.flags || {}) : null }, save: function () { save(); }, busy: function (d) { busy += d; } };
})(window.BC = window.BC || {});
