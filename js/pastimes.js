/* Pastimes (v483): more to do round Portora Hill - things you pick up, kick, cast, dig, carry, crack and photograph.
   - ⚽ Footballs: one on the multi-use games area below the 3G pitch and one in the lower courtyard. Run into one to dribble it (the
     faster you run, the harder the touch), or Shoot when you are on it (at the goal, if you are facing near enough to it). It rolls,
     bounces off the fences and walls, and a goal on the games area's five-a-side goals counts. Shooting practice there: 60 seconds
     against Keeper-Bot, from a new spot after every shot.
   - 🎣 Fishing on Lough Erne, along the shore from the boathouse: cast (stop the meter in the green for a long one), wait for the
     float to go under and strike, then play the fish - reel while the line holds, ease off before it snaps, don't leave it slack.
     Roach, rudd, perch and bream, the odd brown trout, a pike if you're lucky and an eel if you're luckier. Every one goes back.
   - 🪙 Metal detecting round Portora Castle: pick up the detector by the castle, follow the beeps to where they are loudest and dig.
     Seven finds from the site's past to collect (a musket ball from the wars of 1689, a clay pipe, a Georgian halfpenny...) - and
     plenty of ring pulls.
   - ♻️ Litter: pieces about the grounds to pick up and put in the right bin at the recycling points - paper and card; cans and
     plastic bottles; general waste (crisp packets and paper cups can't be recycled in most schemes).
   - 🔐 The Cipher Trail: a strongbox in Portora House's library with a four-digit code, and three notes left round the main school
     by the Cadet Squad - a Caesar cipher, a number in binary, a number in hex - each with a decoder to work it out with.
   - 📸 The Photo Hunt: the school photographer's list - the castle, the boathouse, the gates, Steele Hall, Portora House, the ERGS
     sign, THE GLITCH, Mr Butler and a swan. The camera is in the journal (Things to do) or on C.
   - 📅 Today's challenges: three a day drawn from all of the above (the same for everyone on the same date), 20 XP each and 30 more
     for all three.
   All of it in the journal's Explore tab (with the guide arrow to take you there), on the map and on the mini map. */
(function (BC) {
  'use strict';
  var M4 = BC.M4, RP = null, W = null, R = null, me = null, T = 0, SET = false, IXD = false, MESH = null, LX = null, LZ = null, PV = [0, 0], dT = 0, PLT = 0;
  var BKEY = 'ergs-glitch-pastimes', BEST = (function () { try { return JSON.parse(localStorage.getItem(BKEY) || 'null') || {}; } catch (e) { return {}; } })();
  function bestSave() { try { localStorage.setItem(BKEY, JSON.stringify(BEST)); } catch (e) { } }
  function G() { return BC.game && BC.game.state ? BC.game.state() : null; }
  function FL() { var g = G(); return g ? (g.flags = g.flags || {}) : {}; }
  function toast(h, ms) { if (BC.game && BC.game.toast) BC.game.toast(h, ms); }
  function reward(x, b, a) { if (BC.game && BC.game.reward) BC.game.reward(x, b, a); }
  function achieve(id) { if (BC.game && BC.game.achieve) BC.game.achieve(id); }
  function save() { if (BC.game && BC.game.save) BC.game.save(); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function busy() { return !!((BC.uiBusy && BC.uiBusy()) || (BC.cine && BC.cine.on) || (BC.game && BC.game.busyNow && BC.game.busyNow()) || (BC.IX && BC.IX.isOpen && BC.IX.isOpen())); }
  function gy(x, z) { return W.groundAt(x, z) || 0; }
  function faceTo(x, z) { me.yaw = Math.atan2(-(x - me.x), -(z - me.z)); }
  function fwd() { return [-Math.sin(me.yaw), -Math.cos(me.yaw)]; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pickW(L) { var t = 0; L.forEach(function (o) { t += o.w; }); var r = Math.random() * t; for (var i = 0; i < L.length; i++) { r -= L[i].w; if (r <= 0) return L[i]; } return L[L.length - 1]; }
  // ---- sounds ----
  var AC = null;
  function ac() { if (!AC && BC.Audio && BC.Audio.unlock) { try { AC = BC.Audio.unlock(); } catch (e) { } } return AC && AC.createOscillator ? AC : null; }
  function tone(f, d, type, vol, slide, delay) { var c = ac(); if (!c) return; try { var t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); g.gain.setValueAtTime(vol || 0.1, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.02); } catch (e) { } }
  function noise(d, vol, f, q, delay) { var c = ac(); if (!c) return; try { var n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0); for (var i = 0; i < n; i++) a[i] = Math.random() * 2 - 1;
    var s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + (delay || 0); s.buffer = b; bp.type = 'bandpass'; bp.frequency.value = f || 1200; bp.Q.value = q || 0.8;
    g.gain.setValueAtTime(vol || 0.1, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(bp); bp.connect(g); g.connect(c.destination); s.start(t); } catch (e) { } }
  var SND = { kick: function (p) { tone(95, 0.12, 'sine', 0.2 + 0.15 * p, 45); noise(0.05, 0.12, 1800, 2); }, bounce: function (v) { tone(140, 0.07, 'sine', Math.min(0.15, 0.03 + v * 0.02), 80); },
    post: function () { tone(880, 0.5, 'triangle', 0.12, 860); tone(1320, 0.35, 'sine', 0.05); }, net: function () { noise(0.35, 0.1, 700, 0.7); },
    whistle: function () { tone(2600, 0.12, 'square', 0.04, 2500); tone(2600, 0.35, 'square', 0.04, 2400, 0.16); }, cheer: function () { noise(1.4, 0.08, 1100, 0.5); noise(1.0, 0.05, 2400, 0.6, 0.2); },
    cast: function () { noise(0.4, 0.08, 3200, 1.5); }, plop: function () { tone(360, 0.25, 'sine', 0.12, 90); }, reel: function () { noise(0.05, 0.04, 4200, 6); },
    snap: function () { tone(1800, 0.06, 'square', 0.08, 300); noise(0.08, 0.12, 2500, 3); }, splash: function () { noise(0.5, 0.15, 900, 0.6); },
    beep: function (s) { tone(520 + s * 1100, 0.05, 'sine', 0.05 + s * 0.05); }, dig: function () { noise(0.18, 0.14, 500, 0.9); }, ding: function () { tone(1568, 0.1, 'triangle', 0.08); tone(2093, 0.22, 'triangle', 0.07, 0, 0.09); },
    bin: function () { noise(0.12, 0.2, 800, 2); tone(220, 0.1, 'square', 0.04, 150, 0.03); }, key: function () { tone(1200, 0.04, 'square', 0.04); }, shutter: function () { noise(0.05, 0.2, 3000, 2); noise(0.04, 0.15, 1800, 2, 0.08); },
    buzz: function () { tone(160, 0.3, 'sawtooth', 0.06, 140); }, open: function () { tone(440, 0.12, 'triangle', 0.07); tone(660, 0.14, 'triangle', 0.07, 0, 0.1); tone(880, 0.3, 'triangle', 0.07, 0, 0.2); },
    good: function () { if (BC.Audio) BC.Audio.play('good'); }, bad: function () { if (BC.Audio) BC.Audio.play('bad'); }, win: function () { if (BC.Audio) BC.Audio.play('win'); } };
  // ---- where a thing can stand (as js/explore.js) ----
  function standable(x, z, y, clr) { clr = clr == null ? 1.1 : clr; if (W.inFoot && W.inFoot(x, z) && y == null) return false; var g = y != null ? RP.floorUnder(x, z, y + 1, 0.05) : gy(x, z); if (y != null && Math.abs(g - y) > 0.6) return false;
    if (W.waterDist && W.waterDist(x, z) < 2.5) return false;
    if (y == null && (Math.abs(gy(x + 0.8, z) - g) > 0.45 || Math.abs(gy(x - 0.8, z) - g) > 0.45 || Math.abs(gy(x, z + 0.8) - g) > 0.45 || Math.abs(gy(x, z - 0.8) - g) > 0.45)) return false;
    if (RP.nearAll(x, z, clr + 0.5).some(function (c) { if ((c.kind === 3 || c.kind === 4) && c.y1 < g + 0.35) return false; var l = W.cols.local(c, x, z); return c.y1 > g + 0.1 && c.y0 < g + 2.2 && Math.abs(l[0]) < c.hw + clr && Math.abs(l[1]) < c.hd + clr; })) return false;
    return g; }
  // (v484: and clear of every quest - BC.game.questPts - by need metres)
  function qGap(x, y, z) { var Q = BC.game && BC.game.questPts ? BC.game.questPts() : [], m = 1e9; for (var i = 0; i < Q.length; i++) { var q = Q[i]; if (Math.abs(q.y - y) < 2.5) m = Math.min(m, Math.hypot(q.x - x, q.z - z)); } return m; }
  function clearSpot(x0, z0, y0, R0, clr, need) { for (var k = 0; k < 260; k++) { var a = k * 2.399, d = k === 0 ? 0 : Math.sqrt(k / 260) * R0, x = x0 + Math.sin(a) * d, z = z0 + Math.cos(a) * d, g = standable(x, z, y0, clr); if (g !== false && qGap(x, g, z) >= need) return { x: x, z: z, y: g }; } return spotNear(x0, z0, y0, R0, clr); }
  function spotNear(x0, z0, y0, R0, clr) { for (var k = 0; k < 200; k++) { var a = k * 2.399, d = k === 0 ? 0 : Math.sqrt(k / 200) * R0, x = x0 + Math.sin(a) * d, z = z0 + Math.cos(a) * d, g = standable(x, z, y0, clr); if (g !== false) return { x: x, z: z, y: g }; } return null; }

  // =================================================================================================================================
  // ON SCREEN: the activity panel, the meter, the camera's viewfinder
  // =================================================================================================================================
  var PN = null, MTR = null, CAMEL = null, FLASH = null, HOLD = false, MW = null, WAIT = null;
  function css() { if (PN) return; var st = document.createElement('style');
    st.textContent = '#ptPanel{position:fixed;left:50%;bottom:max(19%,150px);transform:translateX(-50%);width:min(86vw,380px);z-index:13;background:rgba(12,18,28,.86);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:8px 11px 9px;color:#eef3f8;font:500 12.5px system-ui;text-align:center;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);box-shadow:0 8px 22px rgba(0,0,0,.35);user-select:none;-webkit-user-select:none}' +
      '#ptPanel[hidden]{display:none}#ptPanel b{color:#ffd166}#ptPanel .tt{font:700 13.5px system-ui;color:#fff}#ptPanel .st{margin-top:2px;color:#b9c7d6;min-height:16px}' +
      '#ptPanel .bar{position:relative;height:12px;border-radius:6px;background:#2a3342;margin:7px 2px 2px;overflow:hidden}#ptPanel .bar i{position:absolute;left:0;top:0;bottom:0;border-radius:6px;background:linear-gradient(90deg,#39ff9e,#ffd166 70%,#ff5d5d)}' +
      '#ptPanel .bar.sig i{background:linear-gradient(90deg,#2b6cff,#39ff9e)}#ptPanel .bar em{position:absolute;right:6px;top:-1px;font:700 10px system-ui;color:#fff;font-style:normal}' +
      '#ptPanel .bt{display:flex;gap:7px;justify-content:center;margin-top:7px;flex-wrap:wrap}#ptPanel button{font:700 13px system-ui;color:#0e1520;background:#ffd166;border:0;border-radius:10px;padding:8px 14px;min-height:36px;touch-action:none;cursor:pointer}' +
      '#ptPanel.mini{display:flex;align-items:center;gap:10px;width:auto;max-width:86vw;padding:5px 6px 5px 12px;border-radius:12px}#ptPanel.mini .st{display:none}#ptPanel.mini .bt{margin-top:0}#ptPanel.mini button{min-height:30px;padding:5px 10px;font-size:12px}' +
      '#ptPanel button.go{background:#39ff9e}#ptPanel button.x{background:#3a4352;color:#e6edf5}#ptPanel button[disabled]{opacity:.38}#ptPanel button.on{background:#ff9f1c;transform:scale(.97)}' +
      '#ptMeter{position:fixed;left:50%;bottom:max(19%,150px);transform:translateX(-50%);width:min(78vw,360px);z-index:14;background:rgba(12,18,28,.88);border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:9px 11px 11px;color:#fff;font:600 13px system-ui;text-align:center;cursor:pointer}' +
      '#ptMeter[hidden]{display:none}#ptMeter b{color:#ffd166}#ptMeter .trk{position:relative;height:18px;border-radius:9px;background:linear-gradient(90deg,#3a4352 0,#3a4352 var(--a),#2e7d5b var(--a),#39ff9e var(--m),#2e7d5b var(--b),#3a4352 var(--b));margin-top:7px}' +
      '#ptMeter .mk{position:absolute;top:-4px;width:6px;height:26px;border-radius:3px;background:#ffd166;box-shadow:0 0 8px #ffd166}#ptMeter small{display:block;margin-top:5px;font-weight:500;font-size:11px;color:#9fb3c8}' +
      '#ptCam{position:fixed;inset:0;z-index:11;pointer-events:none}#ptCam[hidden]{display:none}#ptCam .fr{position:absolute;inset:12% 14%;border-radius:6px;background:' +
      'linear-gradient(#fff,#fff) top left/28px 2px no-repeat,linear-gradient(#fff,#fff) top left/2px 28px no-repeat,linear-gradient(#fff,#fff) top right/28px 2px no-repeat,linear-gradient(#fff,#fff) top right/2px 28px no-repeat,' +
      'linear-gradient(#fff,#fff) bottom left/28px 2px no-repeat,linear-gradient(#fff,#fff) bottom left/2px 28px no-repeat,linear-gradient(#fff,#fff) bottom right/28px 2px no-repeat,linear-gradient(#fff,#fff) bottom right/2px 28px no-repeat;opacity:.9}' +
      '#ptCam .ctr{position:absolute;left:50%;top:50%;width:56px;height:56px;margin:-28px 0 0 -28px;border:2px solid rgba(255,255,255,.85);border-radius:50%}#ptCam .ctr.hit{border-color:#39ff9e;box-shadow:0 0 12px #39ff9e}' +
      '#ptCam .lab{position:absolute;left:50%;top:calc(50% + 36px);transform:translateX(-50%);font:700 12px system-ui;color:#fff;text-shadow:0 1px 3px #000;white-space:nowrap}' +
      '#ptCam .sh{position:absolute;left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translateX(-50%);width:66px;height:66px;border-radius:50%;border:4px solid #fff;background:rgba(255,255,255,.25);pointer-events:auto;font-size:26px}' +
      '#ptCam .cx{position:absolute;right:max(14px,env(safe-area-inset-right));top:max(70px,calc(env(safe-area-inset-top) + 64px));pointer-events:auto;background:rgba(12,18,28,.8);color:#fff;border:0;border-radius:10px;padding:8px 12px;font:700 13px system-ui}' +
      '#ptCam .ct{position:absolute;left:50%;top:max(12px,env(safe-area-inset-top));transform:translateX(-50%);background:rgba(12,18,28,.75);color:#fff;border-radius:10px;padding:5px 11px;font:600 12px system-ui}' +
      '#ptFlash{position:fixed;inset:0;background:#fff;z-index:12;pointer-events:none;opacity:0;transition:opacity .35s}' +
      'body.pt-cam #hud,body.pt-cam #gHud,body.pt-cam #gArrow,body.pt-cam #hotbar,body.pt-cam #gLabels{visibility:hidden}' +
      '.ptKey{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px auto 4px;max-width:260px}.ptKey button{font:700 18px system-ui!important;padding:9px!important}' +
      '.ptCode{display:flex;gap:8px;justify-content:center;margin:6px 0}.ptCode span{width:38px;height:46px;border-radius:9px;background:#0e1520;border:2px solid #3a4352;font:800 24px ui-monospace,monospace;color:#39ff9e;display:flex;align-items:center;justify-content:center}' +
      '.ptCipher{font:700 17px ui-monospace,monospace;letter-spacing:2px;background:#0e1520;border-radius:10px;padding:10px;margin:8px 0;color:#ffd166;word-break:break-word}.ptPlain{font:700 15px ui-monospace,monospace;letter-spacing:1.5px;color:#39ff9e;min-height:20px}' +
      '.ptBits{display:flex;gap:4px;justify-content:center;margin:8px 0}.ptBits button{width:34px;padding:6px 0!important;font:800 15px ui-monospace,monospace!important}.ptBits button.on{background:#39ff9e!important;color:#0e1520!important}.ptBits small{display:block;font-size:9px}' +
      '.ptHex{display:grid;grid-template-columns:repeat(8,1fr);gap:3px;font:600 11px ui-monospace,monospace;margin:8px 0}.ptHex span{background:#0e1520;border-radius:5px;padding:3px 0}' +
      '@media (hover:none) and (max-height:540px){#ptPanel,#ptMeter{bottom:10px;width:min(52vw,380px)}#ptCam .fr{inset:10% 18%}}';
    document.head.appendChild(st);
    PN = document.createElement('div'); PN.id = 'ptPanel'; PN.hidden = true; document.body.appendChild(PN);
    MTR = document.createElement('div'); MTR.id = 'ptMeter'; MTR.hidden = true; document.body.appendChild(MTR);
    MTR.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); fire(); });
    FLASH = document.createElement('div'); FLASH.id = 'ptFlash'; document.body.appendChild(FLASH);
    PN.addEventListener('pointerdown', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; e.preventDefault(); e.stopPropagation(); var a = b.getAttribute('data-a');
      if (a === 'hold') { HOLD = true; b.classList.add('on'); return; } act(a); });
    var rel = function () { if (!HOLD) return; HOLD = false; var b = PN.querySelector('button[data-a="hold"]'); if (b) b.classList.remove('on'); };
    window.addEventListener('pointerup', rel, true); window.addEventListener('pointercancel', rel, true); window.addEventListener('blur', rel); }
  var PB = '', PT = '', PS = '', PBAR = '';
  // (the buttons are only rebuilt when they change - the words and the bar are updated in place, so a held Reel stays held)
  function panel(title, status, bar, buttons, mini) { css(); if (title == null) { if (!PN.hidden) PN.hidden = true; PB = PT = PS = PBAR = ''; HOLD = false; return; } PN.classList.toggle('mini', !!mini);
    var bh = (buttons || []).map(function (b) { return '<button data-a="' + b[0] + '" class="' + (b[2] || '') + '"' + (b[3] ? ' disabled' : '') + '>' + b[1] + '</button>'; }).join(''), bk = bar ? (bar.cls || '') + '|' + (bar.t || '') : '';
    if (bh !== PB || bk !== PBAR || PN.hidden) { var hadHold = HOLD && /data-a="hold"/.test(bh);
      PN.innerHTML = '<div class="tt"></div><div class="st"></div>' + (bar ? '<div class="bar' + (bar.cls ? ' ' + bar.cls : '') + '"><i></i>' + (bar.t ? '<em>' + bar.t + '</em>' : '') + '</div>' : '') + '<div class="bt">' + bh + '</div>';
      PB = bh; PBAR = bk; PT = PS = null; PN.hidden = false; if (hadHold) { var hb = PN.querySelector('button[data-a="hold"]'); if (hb) hb.classList.add('on'); } else HOLD = false; }
    if (title !== PT) { PT = title; PN.firstChild.innerHTML = title; } var st = status || ''; if (st !== PS) { PS = st; PN.children[1].innerHTML = st; }
    if (bar) { var i = PN.querySelector('.bar i'); if (i) i.style.width = Math.round(Math.max(0, Math.min(1, bar.v)) * 100) + '%'; } }
  function meter(html, a, m, b, fn, sp) { css(); if (html == null) { MTR.hidden = true; WAIT = null; MW = null; return; }
    MW = { t0: T, sp: sp || 3.2 }; WAIT = fn; MTR.hidden = false;
    MTR.innerHTML = html + '<div class="trk" style="--a:' + (Math.max(0, a) * 100) + '%;--m:' + (m * 100) + '%;--b:' + (Math.min(1, b) * 100) + '%"><div class="mk"></div></div><small>E, or tap here</small>'; }
  function mval() { return MW ? (Math.sin((T - MW.t0) * MW.sp - Math.PI / 2) + 1) / 2 : 0; }
  function fire() { if (!WAIT || !MW || T - MW.t0 < 0.15) return; var f = WAIT, p = mval(); WAIT = null; MW = null; MTR.hidden = true; f(p); }
  // the panel's buttons: whichever activity is on takes them
  function act(a) { if (ACT === 'fish') fishAct(a); else if (ACT === 'detect') detAct(a); else if (ACT === 'shoot') shootAct(a); else if (CARRY && a === 'drop') dropLitter(); }
  window.addEventListener('keydown', function (e) { if (e.repeat) return; if (!SET || busy()) return;
    if (WAIT && (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); e.stopImmediatePropagation(); fire(); return; }
    if (CAM) { if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') { e.preventDefault(); e.stopImmediatePropagation(); snap(); } else if (e.code === 'Escape' || e.code === 'KeyC') { e.preventDefault(); e.stopImmediatePropagation(); camOff(); } return; }
    if (e.code === 'KeyC' && BC.gameOn && G() && !ACT && !me.fly) { camOn(); return; }
    if (!PN || PN.hidden) return; var main = PN.querySelector('.bt button:not(.x):not([disabled])');
    if (main && (e.code === 'KeyE' || e.code === 'Space') && main.getAttribute('data-a') === 'hold') { e.preventDefault(); e.stopImmediatePropagation(); HOLD = true; main.classList.add('on'); return; }
    if (main && (e.code === 'KeyE' || e.code === 'Enter')) { e.preventDefault(); e.stopImmediatePropagation(); act(main.getAttribute('data-a')); return; }
    if (e.code === 'Escape') { var x = PN.querySelector('.bt button.x'); if (x) { e.preventDefault(); e.stopImmediatePropagation(); act(x.getAttribute('data-a')); } } }, true);
  window.addEventListener('keyup', function (e) { if ((e.code === 'KeyE' || e.code === 'Space') && HOLD) { HOLD = false; var b = PN && PN.querySelector('button[data-a="hold"]'); if (b) b.classList.remove('on'); } }, true);

  var ACT = null;   // the activity that has your hands: 'fish' | 'detect' | 'shoot' (and the camera, CAM)

  // =================================================================================================================================
  // ⚽ FOOTBALLS
  // =================================================================================================================================
  var SP_TL = [49, -306], SP_U = [0.9597, 0.2813], SP_V = [-0.2813, 0.9597], SP_W = 60.4, T0M = 105.5, MLM = 40;   // (the sports area's frame - js/world.js)
  function spP(s, t) { return [SP_TL[0] + SP_U[0] * s + SP_V[0] * t, SP_TL[1] + SP_U[1] * s + SP_V[1] * t]; }
  function spL(x, z) { var dx = x - SP_TL[0], dz = z - SP_TL[1]; return [dx * SP_U[0] + dz * SP_U[1], dx * SP_V[0] + dz * SP_V[1]]; }
  function onPad(x, z) { var l = spL(x, z); return l[0] > 0 && l[0] < SP_W && l[1] > 0 && l[1] < T0M + MLM; }
  var BR = 0.11, BALLS = [], GOALS = [];
  function ballSetup() {
    var mc = spP(SP_W / 2, T0M + MLM / 2), tc = T0M + MLM / 2;
    BALLS.push({ id: 'muga', home: [mc[0], 0.095 + BR, mc[1]], area: 'muga' });
    var lc = clearSpot(-3, -100, -4.15, 9, 0.8, 5); if (lc) BALLS.push({ id: 'court', home: [lc.x, lc.y + BR, lc.z], area: 'court' });
    BALLS.forEach(function (b) { b.x = b.home[0]; b.y = b.home[1]; b.z = b.home[2]; b.vx = b.vy = b.vz = 0; b.rx = 0; b.ry = 0; b.gone = 0; b.idle = 0; });
    // the games area's five-a-side goals: the goal line (s), which way is out of the pitch (k), the mouth (t)
    GOALS = [{ s: 1.7, k: -1, t: tc, hw: 1.5, h: 2.0 }, { s: SP_W - 1.7, k: 1, t: tc, hw: 1.5, h: 2.0 }]; }
  function floorAt(x, z, y) { var f = RP.floorUnder(x, z, y + 0.25, 0.05); if (onPad(x, z) && f < 0.2) f = Math.max(f, 0.095); return f; }
  function ballStep(b, h) {
    var px = b.x, pz = b.z; b.vy -= 9.81 * h; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h;
    var fl = floorAt(b.x, b.z, b.y), gr = false;
    if (b.y - BR <= fl + 0.002) { b.y = fl + BR; if (b.vy < -1.4) { SND.bounce(-b.vy); b.vy = -b.vy * 0.52; b.vx *= 0.9; b.vz *= 0.9; } else { b.vy = 0; gr = true; } }
    if (gr) { var sp = Math.hypot(b.vx, b.vz), k = Math.max(0, sp - h * (0.9 + sp * 0.28)); if (sp > 0) { b.vx *= k / sp; b.vz *= k / sp; } }
    // walls, fences, posts: out of anything solid at the ball's height, the way in that is shortest, and off it
    var L = RP.nearAll(b.x, b.z, 0.5);
    for (var i = 0; i < L.length; i++) { var c = L[i]; if (c.off || c.kind === 7 && c.y1 < b.y - 0.05) continue; if (c.y1 < b.y - BR * 0.6 || c.y0 > b.y + BR) continue; if ((c.kind === 3 || c.kind === 4) && c.y1 < b.y + 0.05) continue;
      var l = W.cols.local(c, b.x, b.z), px2 = c.hw + BR - Math.abs(l[0]), pz2 = c.hd + BR - Math.abs(l[1]); if (px2 <= 0 || pz2 <= 0) continue;
      var ex = [c.ca, -c.sa], ez = [c.sa, c.ca], n = px2 < pz2 ? [ex[0] * Math.sign(l[0] || 1), ex[1] * Math.sign(l[0] || 1)] : [ez[0] * Math.sign(l[1] || 1), ez[1] * Math.sign(l[1] || 1)], pen = Math.min(px2, pz2);
      b.x += n[0] * pen; b.z += n[1] * pen; var vn = b.vx * n[0] + b.vz * n[1]; if (vn < 0) { b.vx -= 1.6 * vn * n[0]; b.vz -= 1.6 * vn * n[1]; if (vn < -2) SND.bounce(-vn * 0.6); } }
    b.ry = Math.atan2(b.vx, b.vz); b.rx += Math.hypot(b.vx, b.vz) * h / BR;
    if (b.area === 'muga') goalCheck(b, px, pz); }
  function goalCheck(b, px, pz) { var l0 = spL(px, pz), l1 = spL(b.x, b.z);
    GOALS.forEach(function (g, gi) { var a0 = (l0[0] - g.s) * g.k, a1 = (l1[0] - g.s) * g.k; if (!(a0 < 0 && a1 >= 0)) return;
      var u = a0 / (a0 - a1), t = l0[1] + (l1[1] - l0[1]) * u, y = b.y - 0.095;
      if (Math.abs(Math.abs(t - g.t) - g.hw) < BR + 0.04 && y < g.h) { var vs = (b.vx * SP_U[0] + b.vz * SP_U[1]), vt = (b.vx * SP_V[0] + b.vz * SP_V[1]); vs = -vs * 0.5; b.vx = SP_U[0] * vs + SP_V[0] * vt; b.vz = SP_U[1] * vs + SP_V[1] * vt; SND.post(); if (SH) SH.shot = 'post'; return; }
      if (Math.abs(t - g.t) < g.hw && y < g.h) goal(b, gi);
      else if (Math.abs(t - g.t) < g.hw && Math.abs(y - g.h) < BR + 0.05) { b.vy = -Math.abs(b.vy) * 0.5; var vs2 = (b.vx * SP_U[0] + b.vz * SP_U[1]) * -0.5, vt2 = b.vx * SP_V[0] + b.vz * SP_V[1]; b.vx = SP_U[0] * vs2 + SP_V[0] * vt2; b.vz = SP_U[1] * vs2 + SP_V[1] * vt2; SND.post(); if (SH) SH.shot = 'bar'; } }); }
  function goal(b, gi) {
    SND.net(); b.vx *= 0.15; b.vz *= 0.15; b.vy *= 0.3; b.scoredT = T;
    ev('goal'); if (SH) { SH.goals++; SH.shot = 'goal'; SND.cheer(); toast('⚽ <b>GOAL!</b><small>' + SH.goals + ' in shooting practice · ' + Math.max(0, Math.ceil(SH.end - T)) + ' s left</small>', 1600); return; }
    var F = FL(); F.ptg = (F.ptg || 0) + 1; SND.cheer(); SND.whistle();
    if (F.ptg === 1) { reward(10, 2, 'goal'); toast('⚽ <b>GOAL!</b><small>Your first on the games area · try shooting practice against Keeper-Bot</small>', 4200); }
    else { if (!(F.ptgT > T - 20)) reward(2, 0); toast('⚽ <b>GOAL!</b><small>' + F.ptg + ' scored on the games area</small>', 2200); }
    F.ptgT = T; save(); }
  function ballHome(b) { b.x = b.home[0]; b.y = b.home[1] + 0.4; b.z = b.home[2]; b.vx = b.vy = b.vz = 0; b.gone = 0; b.idle = 0; b.scoredT = null; }
  function ballTouch(b) {   // you: run into it to dribble it, faster for a harder touch
    if (me.fly) return; var dx = b.x - me.x, dz = b.z - me.z, d = Math.hypot(dx, dz), R0 = 0.42; if (d > R0 || b.y - (me.y || 0) > 0.75 || b.y < me.y - 0.5) return;
    var nx = d > 1e-4 ? dx / d : fwd()[0], nz = d > 1e-4 ? dz / d : fwd()[1]; b.x = me.x + nx * R0; b.z = me.z + nz * R0;
    var ps = Math.hypot(PV[0], PV[1]); if (ps < 0.3) { var vn = b.vx * nx + b.vz * nz; if (vn < 0) { b.vx -= 1.5 * vn * nx; b.vz -= 1.5 * vn * nz; } return; }
    var f = ps > 5 ? 1.55 : 1.25, ux = PV[0] / ps, uz = PV[1] / ps, tx = ux * 0.75 + nx * 0.25, tz = uz * 0.75 + nz * 0.25, tl = Math.hypot(tx, tz) || 1, v = ps * f + 0.6;
    if (b.vx * tx + b.vz * tz < v * 0.8) { b.vx = tx / tl * v; b.vz = tz / tl * v; if (ps > 5) b.vy = Math.max(b.vy, 1.2); if (!(b.tT > T - 0.25)) SND.kick(Math.min(1, ps / 7)); b.tT = T; } }
  function shootBall(b) {   // a hard shot where you are facing - at the goal, if you are facing near enough to it
    var f = fwd(), dir = [f[0], f[1]], lift = Math.max(0, Math.min(0.5, -me.pitch)) * 9;
    if (b.area === 'muga') { GOALS.forEach(function (g) { var c = spP(g.s, g.t), gx = c[0] - b.x, gz = c[1] - b.z, gd = Math.hypot(gx, gz); if (gd < 30 && (gx * f[0] + gz * f[1]) / gd > Math.cos(0.42)) { var jit = (Math.random() - 0.5) * 0.09; dir = [gx / gd * Math.cos(jit) - gz / gd * Math.sin(jit), gz / gd * Math.cos(jit) + gx / gd * Math.sin(jit)]; lift = Math.max(lift, gd > 14 ? 2.2 : 1.2) + Math.random() * 1.2; } }); }
    var v = 16 + Math.random() * 2; b.vx = dir[0] * v; b.vz = dir[1] * v; b.vy = 2.4 + lift; b.y += 0.02; SND.kick(1); if (SH) { SH.shot = 'fly'; SH.shotT = T; SH.kicked = true; } }
  function ballsTick(dt) {
    var n = Math.max(1, Math.ceil(dt / 0.008)), h = Math.min(dt, 0.1) / n;
    BALLS.forEach(function (b) { var dm = Math.hypot(b.x - me.x, b.z - me.z); if (dm > 160 && !SH) return;
      if (!(b.idle > 0.6 && b.vy === 0 && dm > 1.5)) for (var k = 0; k < n; k++) { ballTouch(b); ballStep(b, h); }
      var wet = W.waterDist && W.waterDist(b.x, b.z) < -0.3, far = Math.hypot(b.x - b.home[0], b.z - b.home[2]) > (b.area === 'muga' ? 45 : 35), slow = Math.hypot(b.vx, b.vz) < 0.05;
      b.idle = slow ? b.idle + dt : 0; if (wet || b.y < (W.lough || -30) - 2) b.gone += dt; else if (far && slow && Math.hypot(me.x - b.x, me.z - b.z) > 20) b.gone += dt; else b.gone = 0;
      if (b.gone > 2.5 || (b.scoredT && T - b.scoredT > 3 && !SH)) ballHome(b);
      if (b.ix && (!b.ixT || T - b.ixT > 0.25)) { b.ixT = T; BC.IX.move(b.ix, b.x, b.y - BR, b.z); } }); }
  // ---- shooting practice: 60 seconds, a new spot after every shot, Keeper-Bot in goal ----
  var SH = null, KB = { t: 0, v: 0, dive: 0 };
  function shootStart() { if (ACT || CARRY) { handsFull(); return; } var b = BALLS[0]; if (!b) return; SH = { goals: 0, shots: 0, end: T + 60, shot: null, spot: null }; ACT = 'shoot'; KB.t = GOALS[1].t; KB.v = 0; KB.dive = 0;
    SND.whistle(); shootSpot(); toast('⚽ <b>Shooting practice</b><small>60 seconds · walk onto the ball and Shoot (or run it in) · Keeper-Bot is in the far goal</small>', 4000); }
  function shootSpot() { var g = GOALS[1], s = g.s - rnd(9, 16), t = g.t + rnd(-6, 6), p = spP(s, t), b = BALLS[0]; b.x = p[0]; b.z = p[1]; b.y = 0.095 + BR; b.vx = b.vy = b.vz = 0; b.scoredT = null; SH.spot = p; SH.shot = null; SH.kicked = false; SH.shotT = null;
    var s2 = s - 1.2, q = spP(s2, t); me.x = q[0]; me.z = q[1]; me.y = floorAt(q[0], q[1], 1); me.vy = 0; var c = spP(g.s, g.t); faceTo(c[0], c[1]); me.pitch = -0.05; }
  function shootAct(a) { if (a === 'stop') shootEnd(true); else if (a === 'shoot') { var b = BALLS[0]; if (Math.hypot(b.x - me.x, b.z - me.z) < 1.6) { SH.shots++; shootBall(b); } } }
  function shootEnd(quit) { if (!SH) return; var s = SH; SH = null; ACT = null; panel(null); ballHome(BALLS[0]);
    if (quit && !s.goals) { toast('⚽ Shooting practice stopped.', 2000); return; }
    var pb = BEST.shoot == null || s.goals > BEST.shoot; if (pb) { BEST.shoot = s.goals; bestSave(); } SND.whistle(); ev('keeper', s.goals);
    if (s.goals) reward(Math.min(40, 4 * s.goals), Math.floor(s.goals / 2), s.goals >= 8 ? 'shoot8' : s.goals >= 1 ? 'goal' : null);
    toast('⚽ <b>Shooting practice · ' + s.goals + ' goal' + (s.goals === 1 ? '' : 's') + '</b><small>' + s.shots + ' shots' + (pb && s.goals ? ' · your best yet!' : ' · best ' + (BEST.shoot || 0)) + (s.goals >= 8 ? '' : ' · 8 for Sharpshooter') + '</small>', 5000); }
  function keeperTick(dt) { if (!SH) return; var g = GOALS[1], b = BALLS[0], l = spL(b.x, b.z), vs = b.vx * SP_U[0] + b.vz * SP_U[1], vt = b.vx * SP_V[0] + b.vz * SP_V[1], want = g.t;
    if (vs > 2.5 && l[0] < g.s) { var tt = (g.s - 0.5 - l[0]) / vs; want = l[1] + vt * tt; } else want = g.t + (l[1] - g.t) * 0.25;
    want = Math.max(g.t - g.hw + 0.3, Math.min(g.t + g.hw - 0.3, want)); var dv = want - KB.t, sp = 2.9; KB.t += Math.max(-sp * dt, Math.min(sp * dt, dv)); KB.dive = Math.max(0, KB.dive - dt * 2);
    // the save: the ball reaching the keeper's line within reach of the keeper
    var ks = g.s - 0.5; if (vs > 0 && l[0] > ks - 0.35 && l[0] < ks + 0.25 && Math.abs(l[1] - KB.t) < 0.62 && b.y - 0.095 < 1.9 && !SH.saved) {
      SH.saved = T; var nvs = -Math.abs(vs) * 0.4, nvt = vt + (l[1] - KB.t) * 4; b.vx = SP_U[0] * nvs + SP_V[0] * nvt; b.vz = SP_U[1] * nvs + SP_V[1] * nvt; b.vy = Math.abs(b.vy) * 0.3 + 1; KB.dive = 1; KB.dir = Math.sign(l[1] - KB.t) || 1;
      SND.kick(0.6); SH.shot = 'saved'; toast('🧤 <b>Saved!</b><small>Keeper-Bot got a glove to it</small>', 1400); }
    if (SH.saved && T - SH.saved > 0.6) SH.saved = 0; }
  function shootTick(dt) { if (!SH) return; var b = BALLS[0], left = SH.end - T;
    if (me.fly || Math.hypot(me.x - b.x, me.z - b.z) > 40) { shootEnd(true); return; }
    keeperTick(dt);
    var done = SH.shot && SH.shot !== 'fly' && SH.shotT && T - SH.shotT > 1.3, still = SH.kicked && Math.hypot(b.vx, b.vz) < 0.4 && T - SH.shotT > 1.2, out = SH.kicked && T - SH.shotT > 3.5;
    if ((SH.shot === 'goal' && T - (b.scoredT || T) > 1.1) || (SH.shot !== 'goal' && (done || still || out))) { if (left <= 0) { shootEnd(false); return; } shootSpot(); }
    if (left <= 0 && !SH.kicked) { shootEnd(false); return; }
    var near = Math.hypot(b.x - me.x, b.z - me.z) < 1.6 && !SH.kicked;
    panel('⚽ Shooting practice · <b>' + SH.goals + '</b> goal' + (SH.goals === 1 ? '' : 's'), Math.max(0, Math.ceil(left)) + ' s left' + (SH.kicked ? '' : near ? ' · aim at the goal and shoot' : ' · walk onto the ball'), { v: Math.max(0, left) / 60, cls: 'sig' }, [['shoot', '⚽ Shoot', 'go', !near], ['stop', '✕ Stop', 'x']]); }

  // =================================================================================================================================
  // 🎣 FISHING on Lough Erne
  // =================================================================================================================================
  var FS = null, FI = null;
  var FISH = [
    { id: 'roach', nm: 'Roach', ic: '🐟', w: 30, kg: [0.1, 0.9], str: 0.35, t: 'Lough Erne is famous for its roach - match anglers come from all over Europe to fish for them.' },
    { id: 'rudd', nm: 'Rudd', ic: '🐟', w: 18, kg: [0.1, 0.8], str: 0.35, t: 'Look for the bright red fins. Rudd feed near the surface on warm days.' },
    { id: 'perch', nm: 'Perch', ic: '🐠', w: 20, kg: [0.1, 1.4], str: 0.45, t: 'Dark stripes and a spiky fin on its back - handle a perch with care.' },
    { id: 'bream', nm: 'Bream', ic: '🐟', w: 16, kg: [0.6, 4], str: 0.5, t: 'Big shoals of bream feed on the lough bed - when one bites there are usually more.' },
    { id: 'trout', nm: 'Brown trout', ic: '🐟', w: 7, kg: [0.3, 3.5], str: 0.7, t: 'A wild brown trout. The Erne\'s trout run up its rivers to spawn in the autumn.' },
    { id: 'pike', nm: 'Pike', ic: '🐊', w: 5, kg: [2, 12], str: 0.95, t: 'The lough\'s top predator, all teeth - Lough Erne\'s pike can grow to well over 10 kg.' },
    { id: 'eel', nm: 'European eel', ic: '🐍', w: 2, kg: [0.3, 1.8], str: 0.75, t: 'Eels from the Erne swim thousands of kilometres across the Atlantic to breed in the Sargasso Sea. They are endangered - back it goes, gently.' }];
  function fishSetup() { if (!W.waterDist) return null; var SKp = BC.Explore && BC.Explore.state && BC.Explore.state().skim, best = null, bd = 1e9, L = W.lough != null ? W.lough : -26.65;
    for (var x = 112; x <= 180; x += 1.5) for (var z = -20; z <= 110; z += 1.5) { var wd = W.waterDist(x, z); if (!(wd > 0.6 && wd < 2.4)) continue; if (W.inFoot && W.inFoot(x, z)) continue;
      if (SKp && Math.hypot(x - SKp.x, z - SKp.z) < 14) continue; var g = gy(x, z); if (g - L > 2.4 || g - L < 0.15) continue; if (qGap(x, g, z) < 6) continue;
      if (Math.abs(gy(x + 0.8, z) - g) > 0.4 || Math.abs(gy(x, z + 0.8) - g) > 0.4 || Math.abs(gy(x - 0.8, z) - g) > 0.4 || Math.abs(gy(x, z - 0.8) - g) > 0.4) continue;
      var gx = W.waterDist(x + 1, z) - W.waterDist(x - 1, z), gz = W.waterDist(x, z + 1) - W.waterDist(x, z - 1), gl = Math.hypot(gx, gz); if (gl < 0.3) continue; var nx = -gx / gl, nz = -gz / gl, ok = true;
      for (var s = 4; s <= 30 && ok; s += 2) if (W.waterDist(x + nx * s, z + nz * s) > -2) ok = false; if (!ok) continue;
      if (RP.nearAll(x, z, 1.2).some(function (c) { if (c.kind === 3 || c.kind === 4) return false; var l = W.cols.local(c, x, z); return c.y1 > g + 0.2 && c.y0 < g + 2 && Math.abs(l[0]) < c.hw + 0.7 && Math.abs(l[1]) < c.hd + 0.7; })) continue;
      var d = Math.hypot(x - 138, z - 62); if (d < bd) { bd = d; best = { x: x, z: z, y: g, nx: nx, nz: nz, L: L }; } }
    return best; }
  function fishLabel() { var F = FL(), n = Object.keys(F.ptf || {}).length; return '🎣 Go fishing on the lough' + (n ? ' · ' + n + ' of ' + FISH.length + ' kinds caught' : ''); }
  function fishStart() { if (ACT || CAM) return; if (CARRY) { handsFull(); return; } ACT = 'fish'; FS = { ph: 'idle' }; var f = fwd(); if (f[0] * FI.nx + f[1] * FI.nz < 0.5) faceTo(me.x + FI.nx, me.z + FI.nz); fishPanel(); }
  function fishStop(why) { if (!FS) return; FS = null; ACT = null; panel(null); meter(null); if (why) toast(why, 2400); }
  function fishCast() { if (!FS) return; FS.ph = 'aim'; panel(null); meter('🎣 <b>Cast</b> - stop it in the green for a long cast', 0.38, 0.5, 0.62, function (p) {
    var q = Math.max(0, 1 - Math.abs(p - 0.5) / 0.5), D = 5 + 14 * q, f = fwd(); if (f[0] * FI.nx + f[1] * FI.nz < 0.45) f = [FI.nx, FI.nz];
    var x = me.x + f[0] * D, z = me.z + f[1] * D; while (D > 3 && !(W.waterDist(x, z) < -0.8)) { D -= 1; x = me.x + f[0] * D; z = me.z + f[1] * D; }
    FS = { ph: 'fly', t0: T, D: D, a: [me.x + f[0] * 0.8, me.y + 2.6, me.z + f[1] * 0.8], b: [x, FI.L, z], dir: f, bite: 0 }; SND.cast(); }, 3.4); }
  function fishPos() { if (!FS || !FS.b) return null; if (FS.ph === 'fly') { var u = Math.min(1, (T - FS.t0) / 0.9), a = FS.a, b = FS.b; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 3 * u * (1 - u), a[2] + (b[2] - a[2]) * u]; }
    var d = FS.ph === 'fight' ? FS.fd : FS.D, y = FI.L + 0.02 + (FS.ph === 'bite' ? -0.06 : FS.nib > T ? -0.025 * Math.sin((FS.nib - T) * 30) : 0.008 * Math.sin(T * 2.2)), sx = FS.ph === 'fight' ? Math.sin(T * 1.7 + FS.ph2) * 1.6 * Math.min(1, d / 6) : 0;
    return [me.x + FS.dir[0] * d - FS.dir[1] * sx, y, me.z + FS.dir[1] * d + FS.dir[0] * sx]; }
  function fishTick(dt) { if (!FS) return; if (me.fly || Math.hypot(me.x - FI.x, me.z - FI.z) > 5) { fishStop('🎣 You reeled in and packed up.'); return; }
    if (FS.ph === 'fly' && T - FS.t0 > 0.9) { FS.ph = 'wait'; FS.t0 = T; FS.biteAt = T + rnd(3, 9.5); FS.nib = 0; SND.plop(); ripple(FS.b[0], FS.b[2], 0.7); }
    else if (FS.ph === 'wait') { if (Math.random() < dt * 0.35) { FS.nib = T + 0.35; } if (T > FS.biteAt) { FS.ph = 'bite'; FS.t0 = T; SND.plop(); ripple(FS.b[0], FS.b[2], 0.5); } }
    else if (FS.ph === 'bite' && T - FS.t0 > 1.05) { FS.ph = 'miss'; FS.t0 = T; SND.bad(); }
    else if (FS.ph === 'fight') fightTick(dt);
    fishPanel(); }
  function fishStrike() { if (FS.ph === 'bite') { var sp = pickW(FISH), kg = sp.kg[0] + Math.pow(Math.random(), 1.8) * (sp.kg[1] - sp.kg[0]);
      FS = { ph: 'fight', sp: sp, kg: kg, dir: FS.dir, b: FS.b, D: FS.D, fd: FS.D, ten: 0.25, slack: 0, surge: 0, ph2: Math.random() * 6, t0: T, str: Math.min(1.25, sp.str + kg / (sp.kg[1] * 3)) }; SND.splash(); ripple(FS.b[0], FS.b[2], 1.1); }
    else if (FS.ph === 'wait') { FS.ph = 'miss'; FS.t0 = T; toast('🎣 Too soon - nothing there yet. Wait for the float to go right under.', 2400); } }
  function fightTick(dt) { var F = FS, pull = F.str * (0.45 + 0.35 * Math.sin((T - F.t0) * 2.3 + F.ph2) + (F.surge > T ? 0.7 : 0)); if (F.surge < T - 1.5 && Math.random() < dt * 0.45) F.surge = T + rnd(0.6, 1.4);
    if (HOLD) { F.fd -= dt * (2.8 - 1.4 * Math.min(1, pull)); F.ten += dt * (0.15 + pull * 0.6); F.slack = 0; if (Math.random() < dt * 14) SND.reel(); }
    else { F.ten -= dt * 0.7; F.fd += dt * pull * 0.8; if (F.ten < 0.08) F.slack += dt; }
    F.ten = Math.max(0, F.ten); F.fd = Math.min(F.D + 6, F.fd);
    if (F.ten >= 1) { SND.snap(); fishEnd('snap'); return; } if (F.slack > 3.2) { fishEnd('slack'); return; } if (F.fd <= 1.2) fishEnd('land'); }
  function fishEnd(how) { var F = FS; if (how === 'land') { SND.splash(); SND.win(); var G0 = FL(); G0.ptf = G0.ptf || {}; var first = !G0.ptf[F.sp.id]; G0.ptf[F.sp.id] = (G0.ptf[F.sp.id] || 0) + 1; G0.ptfN = (G0.ptfN || 0) + 1;
      var kg = Math.round(F.kg * 100) / 100, bk = 'f_' + F.sp.id, pb = BEST[bk] == null || kg > BEST[bk]; if (pb) { BEST[bk] = kg; bestSave(); }
      reward(first ? 12 : 4, first ? 3 : 1, Object.keys(G0.ptf).length >= 5 ? 'angler' : null); if (F.sp.id === 'pike') achieve('pike'); save(); ev('fish'); if (kg > 1) ev('fishkg');
      FS = { ph: 'caught', t0: T, sp: F.sp, kg: kg, pb: pb, first: first };
      toast(F.sp.ic + ' <b>' + esc(F.sp.nm) + ' · ' + kg.toFixed(2) + ' kg</b><small>' + esc(F.sp.t) + (first ? ' · new to your catch log!' : pb ? ' · your biggest yet!' : '') + ' · gently back it goes</small>', 6500); }
    else { FS = { ph: 'lost', t0: T, how: how }; SND.bad(); } }
  function fishAct(a) { if (!FS) return; if (a === 'stop') { fishStop(); return; }
    if (a === 'cast') fishCast(); else if (a === 'strike') fishStrike(); }
  function fishPanel() { if (!FS || busy()) return; var F = FS;
    if (F.ph === 'idle') panel('🎣 Fishing on Lough Erne', 'Face the water and cast.', null, [['cast', '🎣 Cast', 'go'], ['stop', '✕ Pack up', 'x']]);
    else if (F.ph === 'aim') panel(null);
    else if (F.ph === 'fly' || F.ph === 'wait') panel('🎣 Fishing', F.ph === 'fly' ? 'Casting...' : 'Watch the float - strike when it goes right under.', null, [['strike', '⚡ Strike', 'go'], ['stop', '✕ Reel in', 'x']]);
    else if (F.ph === 'bite') panel('🎣 <b>It’s under - STRIKE!</b>', 'Quick!', null, [['strike', '⚡ STRIKE!', 'go'], ['stop', '✕ Reel in', 'x']]);
    else if (F.ph === 'miss') panel('🎣 Missed it', 'Reel in and cast again.', null, [['cast', '🎣 Cast again', 'go'], ['stop', '✕ Pack up', 'x']]);
    else if (F.ph === 'fight') { var t = F.ten; panel('🎣 <b>Fish on!</b> · ' + Math.max(0, F.fd).toFixed(1) + ' m out', HOLD ? (t > 0.8 ? '<b style="color:#ff5d5d">Line’s at breaking point - let it run!</b>' : 'Reeling in...') : F.slack > 1.2 ? '<b>Slack line - reel or it will shake the hook!</b>' : 'Hold Reel to bring it in - let go when the line goes red.', { v: t, t: 'line' }, [['hold', '🌀 Reel (hold)', 'go'], ['stop', '✕ Cut the line', 'x']]); }
    else if (F.ph === 'caught') panel(F.sp.ic + ' ' + esc(F.sp.nm) + ' · <b>' + F.kg.toFixed(2) + ' kg</b>', F.first ? 'New to your catch log!' : F.pb ? 'Your biggest yet!' : 'Carefully back into the lough.', null, [['cast', '🎣 Cast again', 'go'], ['stop', '✕ Pack up', 'x']]);
    else if (F.ph === 'lost') panel('🎣 ' + (F.how === 'snap' ? 'Snap! The line broke.' : 'It shook the hook.'), F.how === 'snap' ? 'Ease off when the line goes red.' : 'Keep a bit of tension on - don’t leave it slack.', null, [['cast', '🎣 Cast again', 'go'], ['stop', '✕ Pack up', 'x']]); }
  var RIPS = [];
  function ripple(x, z, r, delay) { RIPS.push({ x: x, z: z, r: r, t0: T + (delay || 0) }); if (RIPS.length > 20) RIPS.shift(); }

  // =================================================================================================================================
  // 🪙 METAL DETECTING round Portora Castle
  // =================================================================================================================================
  var DS = null, DT = null, HOLES = [];
  var FINDS = [
    { id: 'musket', nm: 'Musket ball', ic: '⚫', t: 'A lead musket ball. Portora Castle was an outpost of Enniskillen in the wars of 1641 and 1689.' },
    { id: 'pipe', nm: 'Clay pipe bowl', ic: '🏺', t: 'A white clay tobacco pipe, the kind smoked from the 1600s to the 1800s - their broken stems turn up in fields all over Ireland.' },
    { id: 'halfp', nm: 'Georgian halfpenny', ic: '🪙', t: 'A copper halfpenny of George III - coins like it were in people\'s pockets when the school came up Portora Hill in 1778.' },
    { id: 'button', nm: 'Brass button', ic: '🔘', t: 'A Victorian brass button from a jacket - perhaps a boarder\'s, lost on a walk down to the castle.' },
    { id: 'cricket', nm: 'Old cricket ball', ic: '🔴', t: 'A split old cricket ball. Samuel Beckett played cricket at Portora - the only Nobel literature laureate with first-class cricket to his name.' },
    { id: 'shoe', nm: 'Horseshoe', ic: '🧲', t: 'A worn iron horseshoe - the lane down to the castle was travelled by horse and cart for centuries.' },
    { id: 'medal', nm: 'Rowing medal', ic: '🏅', t: 'A tarnished rowing medal. Rowing at Portora goes back to 1858.' }];
  var JUNK = [['Ring pull', '🥫', 'Another ring pull. Every detectorist digs hundreds.'], ['Bottle top', '🍾', 'A rusty bottle top.'], ['Rusty nail', '📌', 'A bent, rusty nail.'], ['Sweet wrapper', '🍬', 'A bit of foil from a sweet wrapper - it still beeps.'], ['Tent peg', '⛺', 'An aluminium tent peg someone lost.']];
  function detSetup() { var c = BC.ESTATE_SITES && BC.ESTATE_SITES.castle; if (!c) return null; var st = null;
    for (var r = 22; r <= 36 && !st; r += 3) for (var k = 0; k < 16 && !st; k++) { var a = Math.PI * 1.1 + k * 0.39, x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r, g = standable(x, z, null, 0.9); if (g !== false && qGap(x, g, z) >= 6) st = { x: x, z: z, y: g }; }
    return st ? { c: c, st: st } : null; }
  function detSpot() { var c = DT.c; for (var k = 0; k < 80; k++) { var a = Math.random() * 6.283, r = rnd(14, 55), x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r, g = standable(x, z, null, 0.6);
      if (g === false) continue; if (DS && DS.finds.some(function (f) { return Math.hypot(f.x - x, f.z - z) < 8; })) continue; return { x: x, z: z, y: g }; } return null; }
  function detLabel() { var F = FL(), n = Object.keys(F.ptd || {}).length; return '🔍 Pick up the metal detector' + (n ? ' · ' + n + ' of ' + FINDS.length + ' finds' : ''); }
  function detStart() { if (ACT || CAM) return; if (CARRY) { handsFull(); return; } ACT = 'detect'; DS = DS || { finds: [] }; DS.on = true; DS.dig = 0; DS.beepT = 0; DS.res = null;
    while (DS.finds.length < 5) { var p = detSpot(); if (!p) break; DS.finds.push(p); }
    toast('🔍 <b>Metal detector</b><small>Sweep the ground round the castle. The faster the beeps, the closer you are - dig where it’s loudest.</small>', 4200); }
  function detStop(why) { if (!DS || !DS.on) return; DS.on = false; ACT = null; panel(null); if (why) toast(why, 2600); }
  function detNear() { var best = null, bd = 1e9; DS.finds.forEach(function (f) { var d = Math.hypot(f.x - me.x, f.z - me.z); if (d < bd) { bd = d; best = f; } }); return { f: best, d: bd }; }
  function detTick(dt) { if (!DS || !DS.on) return; if (me.fly || Math.hypot(me.x - DT.c.x, me.z - DT.c.z) > 95) { detStop('🔍 You left the detector back at its stand.'); return; }
    var n = detNear(), s = n.f ? Math.max(0, 1 - n.d / 11) : 0; DS.sig = s;
    if (DS.dig) { if (T - DS.dig > 1.1) detFound(n); else { if (Math.random() < dt * 8) SND.dig(); } }
    else if (s > 0.02) { DS.beepT -= dt; if (DS.beepT <= 0) { SND.beep(s); DS.beepT = 1.15 - s * 1.05; } }
    if (!busy()) { var can = n.f && n.d < 1.3; panel('🔍 Metal detector', DS.dig ? 'Digging...' : DS.res ? DS.res : can ? '<b>It’s right here - dig!</b>' : s > 0.5 ? 'Getting warm...' : s > 0.02 ? 'A faint signal...' : 'Nothing - keep sweeping round the castle.',
      { v: s, cls: 'sig', t: 'signal' }, [['dig', '⛏️ Dig', 'go', !can || !!DS.dig], ['stop', '✕ Put it back', 'x']]); } }
  function detAct(a) { if (a === 'stop') { detStop(); return; } if (a === 'dig' && !DS.dig) { var n = detNear(); if (n.f && n.d < 1.3) { DS.dig = T; DS.res = null; faceTo(n.f.x, n.f.z); } } }
  function detFound(n) { DS.dig = 0; var f = n.f; DS.finds.splice(DS.finds.indexOf(f), 1); HOLES.push({ x: f.x, z: f.z, y: f.y, t0: T }); if (HOLES.length > 8) HOLES.shift();
    var F = FL(); F.ptd = F.ptd || {}; var left = FINDS.filter(function (q) { return !F.ptd[q.id]; }), it, junk = false;
    if (left.length && Math.random() < 0.62) it = left[Math.floor(Math.random() * left.length)]; else if (Math.random() < 0.3) it = FINDS[Math.floor(Math.random() * FINDS.length)]; else { var j = JUNK[Math.floor(Math.random() * JUNK.length)]; it = { nm: j[0], ic: j[1], t: j[2] }; junk = true; }
    if (junk) { SND.dig(); reward(1, 0); DS.res = it.ic + ' ' + esc(it.nm) + '. Keep looking.'; toast(it.ic + ' <b>' + esc(it.nm) + '</b><small>' + esc(it.t) + '</small>', 2600); }
    else { var first = !F.ptd[it.id]; F.ptd[it.id] = (F.ptd[it.id] || 0) + 1; SND.ding(); if (first) { SND.win(); reward(15, 4, Object.keys(F.ptd).length >= FINDS.length ? 'timeteam' : null); } else reward(3, 1);
      DS.res = it.ic + ' <b>' + esc(it.nm) + '</b>' + (first ? ' - new for your collection!' : ''); toast(it.ic + ' <b>Found: ' + esc(it.nm) + '</b><small>' + esc(it.t) + ' · ' + Object.keys(F.ptd).length + ' of ' + FINDS.length + ' finds · Journal › Explore</small>', 6500); save(); }
    ev('dig'); var p = detSpot(); if (p) DS.finds.push(p); }

  // =================================================================================================================================
  // ♻️ LITTER AND THE RECYCLING POINTS
  // =================================================================================================================================
  var BINS = { paper: { nm: 'Paper & card', ic: '🔵', col: [0.16, 0.38, 0.78] }, cans: { nm: 'Cans & plastic bottles', ic: '🟢', col: [0.18, 0.6, 0.3] }, waste: { nm: 'General waste', ic: '⚫', col: [0.16, 0.17, 0.19] } };
  var LITTER = [
    { k: 'can', nm: 'drinks can', ic: '🥫', bin: 'cans', why: 'Aluminium cans can be recycled again and again - it saves most of the energy of making new ones.' },
    { k: 'bottle', nm: 'plastic bottle', ic: '🧴', bin: 'cans', why: 'Plastic bottles go in with the cans - squash it and put the lid back on.' },
    { k: 'paper', nm: 'scrunched-up worksheet', ic: '📄', bin: 'paper', why: 'Paper can be recycled into new paper five to seven times.' },
    { k: 'card', nm: 'flattened cereal box', ic: '📦', bin: 'paper', why: 'Card goes in with the paper - keep it dry.' },
    { k: 'crisps', nm: 'crisp packet', ic: '🥔', bin: 'waste', why: 'Crisp packets are layers of plastic and foil stuck together - most schemes can\'t recycle them.' },
    { k: 'cup', nm: 'paper coffee cup', ic: '☕', bin: 'waste', why: 'Paper cups are lined with plastic, so they can\'t go in with the paper.' },
    { k: 'wrap', nm: 'sweet wrapper', ic: '🍬', bin: 'waste', why: 'Sweet wrappers are mixed plastics - general waste.' }];
  var LAREAS = [[-7, 12, null, 20], [-14, -62, null, 13], [-6, -104, -4.15, 11], [-44, 60, null, 18]], LIT = [], STATIONS = [], CARRY = null, CARRYO = null, litT = 0;
  function litterSetup() {
    [[-2, 17, null], [-21, -58, null], [-13, -99, -4.15]].forEach(function (q, i) { var p = clearSpot(q[0], q[1], q[2], 12, 1.3, 6); if (!p) return; var ry = Math.atan2(-(p.x - q[0] + 0.001), -(p.z - q[1])) + Math.PI / 2;
      var st = { x: p.x, y: p.y, z: p.z, ry: i * 1.1, bins: [] }; ['paper', 'cans', 'waste'].forEach(function (k, j) { var o = (j - 1) * 0.72; st.bins.push({ k: k, x: p.x + Math.cos(st.ry) * o, z: p.z - Math.sin(st.ry) * o }); });
      if (W.cols && W.cols.add) W.cols.add(p.x, p.z, 1.12, 0.34, st.ry, p.y - 0.2, p.y + 1.05, 1); STATIONS.push(st); });
    for (var i = 0; i < 9; i++) litterSpawn(); }
  function litterSpawn() { for (var k = 0; k < 30; k++) { var A = LAREAS[Math.floor(Math.random() * LAREAS.length)], a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * A[3], x = A[0] + Math.sin(a) * r, z = A[1] + Math.cos(a) * r, g = standable(x, z, A[2], 0.35);
      if (g === false) continue; if (LIT.some(function (o) { return !o.got && Math.hypot(o.x - x, o.z - z) < 4; })) continue;
      var L = LITTER[Math.floor(Math.random() * LITTER.length)], o = LIT.filter(function (q) { return q.got && q.free; })[0];
      if (o) { o.got = false; o.free = false; o.L = L; o.y = g; o.ry = Math.random() * 6.283; BC.IX.move(o.ix, x, g, z); o.x = x; o.z = z; } else { o = { x: x, y: g, z: z, L: L, ry: Math.random() * 6.283, got: false }; LIT.push(o); if (IXD) litterIX(o); }
      return; } }
  function litterIX(o) { o.ix = BC.IX.add({ id: 'ptlit' + LIT.indexOf(o), x: o.x, y: o.y, z: o.z, r: 1.6, label: function () { return CARRY ? '✋ Your hands are full - bin the ' + CARRY.nm + ' first' : '🧹 Pick up the ' + o.L.nm; }, act: function () { pickLitter(o); }, cond: function () { return !o.got && !ACT && !CAM; } }); }
  function pickLitter(o) { if (CARRY) { toast('✋ <b>Hands full</b><small>Put the ' + CARRY.nm + ' in the right bin at a recycling point first.</small>', 2600); return; } if (o.got) return;
    o.got = true; o.free = false; CARRY = o.L; CARRYO = o; SND.bin(); var nb = nearestStation(); toast(o.L.ic + ' <b>Picked up a ' + esc(o.L.nm) + '</b><small>Which bin? Take it to a recycling point' + (nb ? ' - the nearest is ' + Math.round(nb.d) + ' m away (♻️ on the mini map)' : '') + '.</small>', 3800); }
  function nearestStation() { var b = null, bd = 1e9; STATIONS.forEach(function (s) { var d = Math.hypot(s.x - me.x, s.z - me.z) + Math.abs(s.y - me.y) * 3; if (d < bd) { bd = d; b = s; } }); return b ? { s: b, d: bd } : null; }
  function binIt(k) { if (!CARRY) { toast(BINS[k].ic + ' <b>' + BINS[k].nm + '</b><small>Pick up litter about the grounds and bring it here.</small>', 2600); return; }
    var L = CARRY, F = FL(); if (L.bin === k) { CARRY = null; if (CARRYO) CARRYO.free = true; CARRYO = null; SND.bin(); SND.good(); F.ptl = (F.ptl || 0) + 1; reward(4, 1, F.ptl >= 25 ? 'eco' : null); save();
      ev('bin'); toast('♻️ <b>Right bin!</b><small>' + esc(L.why) + ' · ' + F.ptl + ' binned' + (F.ptl < 25 ? ' · 25 for Eco-Schools' : '') + '</small>', 4200); }
    else { SND.bad(); toast('🤔 <b>Not that one</b><small>The ' + esc(L.nm) + ' doesn’t go in ' + BINS[k].nm.toLowerCase() + '. Try another bin.</small>', 3200); } }
  function dropLitter() { if (!CARRY) return; toast('🫳 You put the ' + esc(CARRY.nm) + ' down - pick it up again when you’re ready.', 2400); var o = CARRYO;
    if (o) { o.got = false; var x = me.x + fwd()[0] * 0.6, z = me.z + fwd()[1] * 0.6, y = RP.floorUnder(x, z, me.y + 0.5, 0.2); if (o.ix) BC.IX.move(o.ix, x, y, z); o.x = x; o.z = z; o.y = y; } CARRY = null; CARRYO = null; }
  function handsFull() { if (CARRY) toast('✋ <b>Hands full</b><small>Bin the ' + esc(CARRY.nm) + ' at a recycling point first (or drop it).</small>', 2800); else if (ACT) toast('✋ Finish what you’re doing first.', 2000); }
  function litterTick(dt) { litT += dt; if (litT > 40) { litT = 0; if (LIT.filter(function (o) { return !o.got; }).length < 9) litterSpawn(); }
    if (CARRY && !ACT && !busy()) panel(CARRY.ic + ' ' + esc(CARRY.nm) + ' → ♻️', '', null, [['drop', '🫳 Drop', 'x']], true);
    else if (!ACT && !CARRY && PN && !PN.hidden && !CAM) panel(null); }

  // =================================================================================================================================
  // 🔐 THE CIPHER TRAIL
  // =================================================================================================================================
  var CT = null, WORDS = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'];
  function cState() { var F = FL(); if (!F.ptc || !F.ptc.code) { var d1 = 1 + Math.floor(Math.random() * 9), d2 = Math.floor(Math.random() * 10), d34 = 10 + Math.floor(Math.random() * 90); F.ptc = { code: '' + d1 + d2 + d34, k: 3 + Math.floor(Math.random() * 7), got: {}, open: 0 }; } return F.ptc; }
  function caesar(s, k) { return s.replace(/[A-Z]/g, function (c) { return String.fromCharCode((c.charCodeAt(0) - 65 + k + 26) % 26 + 65); }); }
  // (v484) the notes and the box each well clear of any quest (BC.game.questPts) and of the things about them you can use - three
  //  different kinds of place round the ground floors, far apart
  function cipherSetup() { var L = BC.IX && BC.IX.list ? BC.IX.list() : [], Q = BC.game && BC.game.questPts ? BC.game.questPts() : [];
    function gapQ(x, y, z) { var m = 1e9; Q.forEach(function (q) { if (Math.abs(q.y - y) < 2.5) m = Math.min(m, Math.hypot(q.x - x, q.z - z)); }); return m; }
    function gapIX(x, y, z) { var m = 1e9; L.forEach(function (o) { if (/^(pt|x)/.test(String(o.id)) || /^cseat|^seat/.test(String(o.id)) || Math.abs(o.y - y) > 2) return; m = Math.min(m, Math.hypot(o.x - x, o.z - z)); }); return m; }
    var lib = null; L.forEach(function (o) { if (!lib && /^lib\d/.test(String(o.id))) lib = o; }); if (!lib) return null;
    var WH = { tro: 'beside the trophy cabinet', vm: 'by a vending machine', nb: 'next to a notice board', heritage: 'beside a history board' }, cand = [];
    L.forEach(function (o) { var m = /^(tro|vm|nb|heritage)\d/.exec(String(o.id)); if (!m || !o.n || Math.abs(o.y) > 0.6) return; if (BC.roomAt && /Office|Staff|Prep|Resource|Store|Technician/i.test(BC.roomAt(o.x, o.y + 0.3, o.z) || '')) return;
      [1.4, -1.4, 2.0, -2.0, 2.6, -2.6].some(function (off) { var n = o.n, tx = -n[1], tz = n[0], at = { x: o.x + tx * off + n[0] * 0.08, y: o.y, z: o.z + tz * off + n[1] * 0.08, n: n }, rx = at.x + n[0] * 0.6, rz = at.z + n[1] * 0.6;
        if (RP.floorUnder(rx, rz, o.y + 0.5, 0.05) < o.y - 0.3) return false; var g = gapQ(rx, o.y, rz), gi = gapIX(rx, o.y, rz); if (g < 5 || gi < 2.2) return false;
        cand.push({ kind: m[1], at: at, sc: Math.min(g, 9) + gi * 0.3 }); return true; }); });
    var pick = [], ids = ['a', 'b', 'c']; cand.sort(function (p, q) { return q.sc - p.sc; });
    [true, false].forEach(function (strict) { cand.forEach(function (c) { if (pick.length >= 3 || pick.indexOf(c) >= 0) return; if (strict && pick.some(function (p) { return p.kind === c.kind; })) return;
      if (pick.some(function (p) { return Math.hypot(p.at.x - c.at.x, p.at.z - c.at.z) < 15; })) return; pick.push(c); }); });
    if (pick.length < 3) return null;
    var box = null; for (var k = 0; k < 160 && !box; k++) { var a = k * 2.399, d = 0.8 + Math.sqrt(k / 160) * 4.5, x = lib.x + Math.sin(a) * d, z = lib.z + Math.cos(a) * d, g = standable(x, z, lib.y, 0.5);
      if (g !== false && gapQ(x, lib.y, z) >= 5 && gapIX(x, lib.y, z) >= 2) box = { x: x, y: g, z: z }; }
    if (!box) box = spotNear(lib.x, lib.z, lib.y, 3.5, 0.5) || { x: lib.x + 1, y: lib.y, z: lib.z };
    return { box: box, clues: pick.map(function (c, i) { return { id: ids[i], at: c.at, where: WH[c.kind] }; }) }; }
  function clueLabel(c) { var S = cState(); return S.got[c.id] ? '📝 Read the Cadet Squad’s note again' : '📝 A note, stuck to the wall...'; }
  function clueOpen(c) { var S = cState(), d = S.code, first = !S.got[c.id]; if (first) { S.got[c.id] = 1; SND.ding(); reward(6, 1); save(); }
    var n = Object.keys(S.got).length, head = '<h3><span class="big">📝</span>Note ' + ({ a: 'A', b: 'B', c: 'C' })[c.id] + ' of 3 · the Cipher Trail</h3>', foot = '<p><small>' + n + ' of 3 notes found. The strongbox is in Portora House’s library.</small></p><div class="row"><button class="x" data-x>Close</button></div>';
    if (c.id === 'a') { var pt = 'THE FIRST DIGIT IS ' + WORDS[+d[0]], ct = caesar(pt, S.k);
      BC.IX.modal(head + '<p>“Caesar shifted every letter <b>' + S.k + '</b> places along the alphabet. Shift them back.” - the Cadet Squad</p><div class="ptCipher">' + ct + '</div><p><small>Decoder: slide the shift until it reads as English.</small></p>' +
        '<input type="range" min="0" max="25" value="0" id="ptSh" style="width:100%"><div style="display:flex;justify-content:space-between"><small>shift back: <b id="ptShN">0</b></small></div><div class="ptPlain" id="ptPl">' + ct + '</div>' + foot,
        function (el) { var r = el.querySelector('#ptSh'), o = el.querySelector('#ptPl'), nn = el.querySelector('#ptShN'); r.oninput = function () { nn.textContent = r.value; o.textContent = caesar(ct, -(+r.value)); }; }); }
    else if (c.id === 'b') { var bin = ('00000000' + (+d[1]).toString(2)).slice(-8);
      BC.IX.modal(head + '<p>“The second digit, in binary.” - the Cadet Squad</p><div class="ptCipher">' + bin.slice(0, 4) + ' ' + bin.slice(4) + '</div><p><small>Decoder: tap the bits to match, and add up the place values of the ones that are on.</small></p><div class="ptBits">' +
        [128, 64, 32, 16, 8, 4, 2, 1].map(function (v) { return '<button data-v="' + v + '">0<small>' + v + '</small></button>'; }).join('') + '</div><p style="text-align:center">= <b id="ptBt">0</b> in denary</p>' + foot,
        function (el) { var tot = 0, out = el.querySelector('#ptBt'); Array.prototype.forEach.call(el.querySelectorAll('.ptBits button'), function (b) { b.onclick = function () { var on = b.classList.toggle('on'), v = +b.getAttribute('data-v'); tot += on ? v : -v; b.firstChild.textContent = on ? '1' : '0'; out.textContent = tot; SND.key(); }; }); }); }
    else { var hx = (+d.slice(2)).toString(16).toUpperCase();
      BC.IX.modal(head + '<p>“The last two digits, as one number in hexadecimal.” - the Cadet Squad</p><div class="ptCipher">' + hx + '</div><p><small>Decoder: in hex each place is worth 16 times the one to its right, and A-F stand for 10-15. Left digit × 16 + right digit.</small></p><div class="ptHex">' +
        '0123456789ABCDEF'.split('').map(function (h, i) { return '<span>' + h + '=' + i + '</span>'; }).join('') + '</div>' +
        '<p style="text-align:center"><input id="ptHx" maxlength="2" style="width:64px;font:700 18px ui-monospace,monospace;text-align:center;text-transform:uppercase" value="' + hx + '"> = <b id="ptHd">' + parseInt(hx, 16) + '</b></p>' + foot,
        function (el) { var i = el.querySelector('#ptHx'), o = el.querySelector('#ptHd'); i.oninput = function () { var v = parseInt(i.value, 16); o.textContent = isNaN(v) ? '?' : v; }; }); } }
  function boxLabel() { var S = cState(); return S.open ? '🔐 The strongbox (open) · set a new puzzle' : '🔐 A locked strongbox · enter the code'; }
  function boxOpen() { var S = cState();
    if (S.open) { BC.IX.modal('<h3><span class="big">🔓</span>The strongbox</h3><p>Empty now - you cracked it' + (BEST.cph ? ' (' + BEST.cph + ' time' + (BEST.cph === 1 ? '' : 's') + ')' : '') + '. Want the Cadet Squad to set you a new code, with new notes?</p><div class="row"><button class="go" data-n>New puzzle</button><button class="x" data-x>Close</button></div>',
      function (el) { el.querySelector('[data-n]').onclick = function () { var F = FL(); F.ptc = null; cState(); BC.IX.close(); toast('🔐 <b>New puzzle set</b><small>Three new notes, in the same places - find them and crack the new code.</small>', 3600); save(); }; }); return; }
    var n = Object.keys(S.got).length, entry = '';
    function draw(el) { var sp = el.querySelectorAll('.ptCode span'); for (var i = 0; i < 4; i++) sp[i].textContent = entry[i] || ''; }
    BC.IX.modal('<h3><span class="big">🔐</span>A locked strongbox</h3><p>A steel box with a keypad, a sticker on its lid: <b>“CADET SQUAD - CRACK ME”</b>. ' + (n < 3 ? 'The code is in three notes the squad left round the main school’s ground floors (' + n + ' of 3 found - one ' + CT.clues.map(function (c) { return c.where; }).join(', one ') + ').' : 'You have all three notes - put the digits together.') + '</p>' +
      '<div class="ptCode"><span></span><span></span><span></span><span></span></div><div class="ptKey">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '✓'].map(function (k) { return '<button data-k="' + k + '"' + (k === '✓' ? ' class="go"' : '') + '>' + k + '</button>'; }).join('') + '</div><div class="row"><button class="x" data-x>Close</button></div>',
      function (el) { Array.prototype.forEach.call(el.querySelectorAll('.ptKey button'), function (b) { b.onclick = function () { var k = b.getAttribute('data-k'); SND.key();
        if (k === '⌫') entry = entry.slice(0, -1); else if (k === '✓') { if (entry === S.code) { S.open = T || 1; BEST.cph = (BEST.cph || 0) + 1; bestSave(); SND.open(); SND.win(); BC.IX.close(); var firstEver = !FL().ptcDone; FL().ptcDone = 1; reward(firstEver ? 60 : 15, firstEver ? 20 : 4, 'codebreak'); save();
            toast('🔓 <b>Cracked it!</b><small>Inside: a CTF flag, a Cadet Squad badge and ' + (firstEver ? 20 : 4) + ' bits. Caesar, binary and hex - all GCSE Digital Technology.</small>', 6500); return; }
          SND.buzz(); entry = ''; el.querySelector('.ptCode').animate && el.querySelector('.ptCode').animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 240 }); }
        else if (entry.length < 4) entry += k; draw(el); }; }); },
      function (e) { if (/^Digit\d$/.test(e.code) && entry.length < 4) { entry += e.code.slice(5); SND.key(); } else if (e.code === 'Backspace') entry = entry.slice(0, -1); else if (e.code === 'Enter') { var ok = document.querySelector('.ptKey button.go'); if (ok) ok.onclick(); return; } else return; e.preventDefault(); var el = document.querySelector('#ixBox'); if (el) draw(el); }); }

  // =================================================================================================================================
  // 📸 THE PHOTO HUNT
  // =================================================================================================================================
  var CAM = null, CAMTP = null;
  var SUBJ = [
    { id: 'castle', nm: 'Portora Castle', d: 260, a: 0.34, at: function () { var c = BC.ESTATE_SITES && BC.ESTATE_SITES.castle; return c ? [c.x, gy(c.x, c.z) + 6, c.z] : null; } },
    { id: 'boat', nm: 'Portora Boathouse', d: 180, a: 0.3, at: function () { return [140, gy(140, 40.1) + 3.5, 40.1]; } },
    { id: 'gates', nm: 'Portora Gates', d: 120, a: 0.3, at: function () { var c = BC.ESTATE_SITES && BC.ESTATE_SITES.gates; return c ? [c.x, gy(c.x, c.z) + 3, c.z] : null; } },
    { id: 'steele', nm: 'Steele Hall', d: 140, a: 0.34, at: function () { return [-58.3, 7, -22.1]; } },
    { id: 'ph', nm: 'Portora House', d: 140, a: 0.34, at: function () { return [-14, 7.5, -12]; } },
    { id: 'sign', nm: 'The ERGS sign at the entrance', d: 45, a: 0.24, at: function () { return [-38.8, 5.9, -29.6]; } },
    { id: 'glitch', nm: 'THE GLITCH', d: 320, a: 0.3, at: function () { var g = BC.game && BC.game.glitch && BC.game.glitch(); return g && !g.gone ? [g.x, g.y, g.z] : null; } },
    { id: 'butler', nm: 'Mr Butler', d: 22, a: 0.22, at: function () { var L = BC.game && BC.game.npcList ? BC.game.npcList() : []; for (var i = 0; i < L.length; i++) if (L[i].id === 'mrb' && L[i].x != null) return [L[i].x, (L[i].y || 0) + 1.3, L[i].z]; return null; } },
    { id: 'swan', nm: 'A swan on the lough', d: 50, a: 0.2, at: function () { var LV = BC.__living && BC.__living.live, L = W.lough != null ? W.lough : -26.65; if (!LV || !LV.swans) return null; var b = null, bd = 1e9; LV.swans.forEach(function (o) { var d = Math.hypot(o.x - me.x, o.z - me.z); if (d < bd) { bd = d; b = [o.x, L + 0.35, o.z]; } }); return b; } }];
  function camOn() { if (CAM || ACT || !BC.gameOn || !G()) return; if (CARRY) { handsFull(); return; } css(); CAM = { t0: T, last: null }; CAMTP = RP.view(); if (CAMTP) RP.setView(false);
    if (!CAMEL) { CAMEL = document.createElement('div'); CAMEL.id = 'ptCam'; CAMEL.innerHTML = '<div class="fr"></div><div class="ctr"></div><div class="lab"></div><div class="ct"></div><button class="cx">✕ Put the camera away</button><button class="sh">📸</button>'; document.body.appendChild(CAMEL);
      CAMEL.querySelector('.sh').addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); snap(); }); CAMEL.querySelector('.cx').addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); camOff(); }); }
    CAMEL.hidden = false; document.body.classList.add('pt-cam'); camTick(0); }
  function camOff() { if (!CAM) return; CAM = null; if (CAMEL) CAMEL.hidden = true; document.body.classList.remove('pt-cam'); if (CAMTP) RP.setView(true); CAMTP = null; }
  function framed() { var cp = Math.cos(me.pitch), f = [-Math.sin(me.yaw) * cp, -Math.sin(me.pitch), -Math.cos(me.yaw) * cp], e = [me.x, me.y + 1.6, me.z], best = null, bc = 0;
    SUBJ.forEach(function (s) { var p = null; try { p = s.at(); } catch (er) { } if (!p) return; var dx = p[0] - e[0], dy = p[1] - e[1], dz = p[2] - e[2], d = Math.hypot(dx, dy, dz); if (d > s.d || d < 1.5) return;
      var c = (dx * f[0] + dy * f[1] + dz * f[2]) / d, lim = Math.cos(Math.max(s.a * Math.min(1, 14 / Math.max(6, d)) , 0.07)); if (c > lim && c > bc) { bc = c; best = s; } }); return best; }
  function camTick() { if (!CAM || !CAMEL) return; if (me.fly || !BC.gameOn) { camOff(); return; } var s = framed(), F = FL(), got = F.ptp || {}, n = SUBJ.filter(function (q) { return got[q.id]; }).length;
    CAMEL.querySelector('.ctr').classList.toggle('hit', !!s); CAMEL.querySelector('.lab').textContent = s ? (got[s.id] ? '✓ ' : '') + s.nm : '';
    CAMEL.querySelector('.ct').textContent = '📸 Photo hunt · ' + n + ' of ' + SUBJ.length; CAMEL.style.visibility = busy() ? 'hidden' : ''; }
  function snap() { if (!CAM || T - (CAM.st || -9) < 0.5) return; CAM.st = T; SND.shutter(); if (FLASH) { FLASH.style.transition = 'none'; FLASH.style.opacity = '0.85'; requestAnimationFrame(function () { FLASH.style.transition = 'opacity .45s'; FLASH.style.opacity = '0'; }); }
    var s = framed(); if (!s) { toast('📸 Nice shot - but nothing on the list is in the middle of it.', 2200); return; }
    var F = FL(); F.ptp = F.ptp || {}; ev('snap'); if (F.ptp[s.id]) { toast('📸 <b>' + esc(s.nm) + '</b> again<small>Already in your photo hunt.</small>', 2000); return; }
    F.ptp[s.id] = 1; var n = Object.keys(F.ptp).length; SND.good(); reward(8, 2, n >= SUBJ.length ? 'photo' : null); save();
    toast('📸 <b>Snapped: ' + esc(s.nm) + '</b><small>' + n + ' of ' + SUBJ.length + ' on the photographer’s list' + (n >= SUBJ.length ? ' - all done!' : '') + '</small>', 3800); }

  // =================================================================================================================================
  // 📅 TODAY'S CHALLENGES - three a day from the pastimes, the same for everyone on the same date
  // =================================================================================================================================
  var DPOOL = [
    { id: 'goal3', ic: '⚽', t: 'Score 3 goals on the games area', n: 3, ev: 'goal' },
    { id: 'keep4', ic: '🧤', t: 'Put 4 past Keeper-Bot in one shooting practice', n: 4, ev: 'keeper', max: true },
    { id: 'fish2', ic: '🎣', t: 'Catch 2 fish in Lough Erne', n: 2, ev: 'fish' },
    { id: 'fishkg', ic: '⚖️', t: 'Land a fish over 1 kg', n: 1, ev: 'fishkg' },
    { id: 'dig3', ic: '⛏️', t: 'Dig up 3 things round Portora Castle', n: 3, ev: 'dig' },
    { id: 'lit5', ic: '♻️', t: 'Put 5 pieces of litter in the right bins', n: 5, ev: 'bin' },
    { id: 'snap2', ic: '📸', t: 'Photograph 2 things on the photo hunt list', n: 2, ev: 'snap' }];
  var DAYNOTE = false;
  function dayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function today() { var F = FL(), k = dayKey(); if (!F.ptday || F.ptday.d !== k) { var h = 0; for (var i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0; var pool = DPOOL.slice(), pick = [];
      while (pick.length < 3 && pool.length) { h = (h * 1103515245 + 12345) >>> 0; pick.push(pool.splice(h % pool.length, 1)[0].id); } F.ptday = { d: k, ids: pick, p: {}, done: {}, all: 0 }; } return F.ptday; }
  function ev(name, v) { if (!G()) return; var D = today(), changed = false;
    D.ids.forEach(function (id) { var q = DPOOL.filter(function (x) { return x.id === id; })[0]; if (!q || q.ev !== name || D.done[id]) return;
      D.p[id] = q.max ? Math.max(D.p[id] || 0, v || 0) : (D.p[id] || 0) + (v || 1); changed = true;
      if (D.p[id] >= q.n) { D.done[id] = 1; SND.win(); reward(20, 5); toast('📅 <b>Challenge done: ' + esc(q.t) + '</b><small>+20 XP · ' + Object.keys(D.done).length + ' of 3 of today’s challenges</small>', 4200);
        if (Object.keys(D.done).length >= 3 && !D.all) { D.all = 1; reward(30, 10, 'daily'); toast('📅 <b>All three of today’s challenges!</b><small>+30 XP bonus · three new ones tomorrow</small>', 5000); } } });
    if (changed) save(); }
  function dayTick() { if (DAYNOTE || !BC.gameOn || busy()) return; var D = today(); if (D.all) { DAYNOTE = true; return; } DAYNOTE = true;
    toast('📅 <b>Today’s challenges</b><small>' + D.ids.map(function (id) { var q = DPOOL.filter(function (x) { return x.id === id; })[0]; return q.ic + ' ' + q.t; }).join(' · ') + ' · Journal › Explore</small>', 6500); }

  // =================================================================================================================================
  // SET UP, EACH FRAME
  // =================================================================================================================================
  function setup() { if (!W || !W.groundAt || !RP.nearAll || !W.cols || !BC.IX || !BC.IX.list || !BC.IX.list().length || !BC.IX.move) return; if (BC.Explore && BC.Explore.state && !BC.Explore.state().set) return;
    ballSetup(); FI = fishSetup(); DT = detSetup(); litterSetup(); CT = cipherSetup(); SET = true; }
  function ixAdd() { IXD = true;
    BALLS.forEach(function (b) { b.ix = BC.IX.add({ id: 'ptball_' + b.id, x: b.x, y: b.y - BR, z: b.z, r: 1.5, label: function () { return '⚽ Shoot'; }, act: function () { if (ACT === 'shoot') shootAct('shoot'); else shootBall(b); }, cond: function () { return !me.fly && !CAM && (!ACT || ACT === 'shoot'); } }); });
    var mg = spP(SP_W / 2 - 6, T0M + MLM / 2), my = 0.095; BC.IX.add({ id: 'ptshoot', x: mg[0], y: my, z: mg[1], r: 2.4, label: function () { return '⚽ Shooting practice vs Keeper-Bot · 60 s' + (BEST.shoot != null ? ' · best ' + BEST.shoot : ''); }, act: function () { shootStart(); }, cond: function () { return !ACT && !CAM; } });
    if (FI) BC.IX.add({ id: 'ptfish', x: FI.x, y: FI.y, z: FI.z, r: 2.6, label: fishLabel, act: function () { fishStart(); }, cond: function () { return !ACT && !CAM; } });
    if (DT) BC.IX.add({ id: 'ptdet', x: DT.st.x, y: DT.st.y, z: DT.st.z, r: 2.2, label: detLabel, act: function () { detStart(); }, cond: function () { return !ACT && !CAM; } });
    LIT.forEach(litterIX);
    STATIONS.forEach(function (s, si) { s.bins.forEach(function (b, bi) { var n = [Math.sin(s.ry), Math.cos(s.ry)]; BC.IX.add({ id: 'ptbin' + si + '_' + bi, x: b.x + n[0] * 0.55, y: s.y, z: b.z + n[1] * 0.55, r: 1.0, label: function () { return BINS[b.k].ic + ' ' + BINS[b.k].nm + (CARRY ? ' · put the ' + CARRY.nm + ' in' : ' bin'); }, act: function () { binIt(b.k); }, cond: function () { return !ACT && !CAM; } }); }); });
    if (CT) { BC.IX.add({ id: 'ptbox', x: CT.box.x, y: CT.box.y, z: CT.box.z, r: 1.8, label: boxLabel, act: function () { boxOpen(); }, cond: function () { return !ACT && !CAM; } });
      CT.clues.forEach(function (c) { BC.IX.add({ id: 'ptclue_' + c.id, x: c.at.x + c.at.n[0] * 0.6, y: c.at.y, z: c.at.z + c.at.n[1] * 0.6, r: 1.5, label: function () { return clueLabel(c); }, act: function () { clueOpen(c); }, cond: function () { return !ACT && !CAM; } }); }); } }
  function stopAll() { if (FS) fishStop(); if (DS && DS.on) detStop(); if (SH) shootEnd(true); if (CAM) camOff(); meter(null); panel(null); }
  function update(m, dt, t) { T = t; if (!RP && BC.replica && BC.replica.W) { RP = BC.replica; W = RP.W; R = RP.R; me = RP.me; } if (!RP || !me) return;
    if (!BC.gameOn || !G()) { if (ACT || CAM) stopAll(); return; }
    if (!SET) { dT += dt; if (dT > 1) { dT = 0; setup(); } if (!SET) return; } if (!IXD) ixAdd();
    if (LX != null && dt > 0) { var vx = (me.x - LX) / dt, vz = (me.z - LZ) / dt; if (Math.hypot(vx, vz) < 20) { PV[0] += (vx - PV[0]) * Math.min(1, dt * 14); PV[1] += (vz - PV[1]) * Math.min(1, dt * 14); } } LX = me.x; LZ = me.z;
    if (MTR && !MTR.hidden) { MTR.style.visibility = busy() ? 'hidden' : ''; var mk = MTR.querySelector('.mk'); if (mk && MW) mk.style.left = 'calc(' + (mval() * 100) + '% - 3px)'; }
    if (PN && !PN.hidden) PN.style.visibility = busy() ? 'hidden' : '';
    if (FS && FS.ph === 'aim' && (me.fly || Math.hypot(me.x - FI.x, me.z - FI.z) > 5)) { meter(null); fishStop(); }
    ballsTick(dt); shootTick(dt); fishTick(dt); detTick(dt); litterTick(dt); camTick(dt); PLT += dt; if (PLT > 25) dayTick(); }

  // =================================================================================================================================
  // DRAWING
  // =================================================================================================================================
  function prims() { if (MESH) return; var P = BC.P; MESH = { box: R.prim('pt_box', P.box()), sph: R.prim('pt_sph', P.sphere(14)), cyl: R.prim('pt_cyl', P.cyl(10)), cone: R.prim('pt_cone', P.cone(10)), ring: R.prim('pt_ring', P.torus(28, 0.035)), disc: R.prim('pt_disc', P.cyl(16)) }; }
  function seg(a, b, w, col, glow) { var dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz); if (L < 1e-4) return; R.draw(MESH.box, M4.trs((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, Math.atan2(dx, dz), w, w, L, -Math.asin(dy / L), 0), col, glow || 0); }
  function football(b) { var s = BR * 2; R.draw(MESH.sph, M4.trs(b.x, b.y, b.z, b.ry, s, s, s, b.rx, 0), [0.97, 0.97, 0.95], 0);
    for (var i = 0; i < 5; i++) { var a = i * 1.2566; R.draw(MESH.sph, M4.trs(b.x, b.y, b.z, b.ry + a, s * 0.34, s * 1.015, s * 0.34, b.rx + i * 0.7, 0), [0.08, 0.09, 0.11], 0); } }
  function hand() {   // where the held thing goes: the hand (third person), or low and to the right of the view (first person)
    var f = fwd(), r = [-f[1], f[0]]; if (RP.view() && me.handW) return { p: me.handW, f: f, r: r };
    var e = R.camEye || [me.x, me.y + 1.6, me.z]; return { p: [e[0] + f[0] * 0.45 - r[0] * -0.24, e[1] - 0.38, e[2] + f[1] * 0.45 - r[1] * -0.24], f: f, r: r, fp: true }; }
  function keeper() { var g = GOALS[1], p = spP(g.s - 0.5, KB.t), y = 0.095, fx = -SP_U[0], fz = -SP_U[1], ry = Math.atan2(fx, fz), d = KB.dive, lean = d * (KB.dir || 1) * 0.9, NAVY = [0.08, 0.14, 0.32], CY = [0.2, 0.95, 0.85], LIM = [0.95, 0.55, 0.1];
    var tx = SP_V[0], tz = SP_V[1], sh = d * (KB.dir || 1) * 0.35;
    R.draw(MESH.box, M4.trs(p[0] + tx * sh, y + 0.95 - d * 0.25, p[1] + tz * sh, ry, 0.5, 0.62, 0.3, 0, lean), LIM, 0.05);
    R.draw(MESH.sph, M4.trs(p[0] + tx * (sh + lean * 0.35), y + 1.42 - d * 0.35, p[1] + tz * (sh + lean * 0.35), ry, 0.34, 0.3, 0.32), NAVY, 0); R.draw(MESH.box, M4.trs(p[0] + tx * (sh + lean * 0.35) + fx * 0.15, y + 1.43 - d * 0.35, p[1] + tz * (sh + lean * 0.35) + fz * 0.15, ry, 0.24, 0.07, 0.04), CY, 0.9);
    [-1, 1].forEach(function (s) { var ax = tx * s * 0.5, az = tz * s * 0.5, up = 0.35 + d * 0.5; seg([p[0] + tx * sh + ax * 0.5, y + 1.15 - d * 0.25, p[1] + tz * sh + az * 0.5], [p[0] + tx * sh + ax * (1.3 + d * 0.6), y + 1.15 + up - d * 0.4, p[1] + tz * sh + az * (1.3 + d * 0.6)], 0.09, NAVY);
      R.draw(MESH.sph, M4.trs(p[0] + tx * sh + ax * (1.35 + d * 0.6), y + 1.18 + up - d * 0.4, p[1] + tz * sh + az * (1.35 + d * 0.6), 0, 0.15, 0.15, 0.15), [0.95, 0.95, 0.9], 0);
      seg([p[0] + ax * 0.3, y + 0.66, p[1] + az * 0.3], [p[0] + ax * 0.45, y + 0.02, p[1] + az * 0.45], 0.11, NAVY); }); }
  function rodDraw() { var H = hand(), p = H.p, f = H.f, tipL = 2.6, up = FS && FS.ph === 'fight' ? 0.95 : 0.7, c = Math.cos(up), s = Math.sin(up), tip = [p[0] + f[0] * tipL * c, p[1] + tipL * s, p[2] + f[1] * tipL * c];
    if (FS && FS.ph === 'fight') { var bend = Math.min(1, FS.ten) * 0.5; tip[1] -= bend; }
    seg([p[0] - f[0] * 0.25, p[1] - 0.15, p[2] - f[1] * 0.25], p, 0.035, [0.15, 0.12, 0.1]); seg(p, tip, 0.018, [0.1, 0.12, 0.14]);
    var fp = fishPos(); if (fp && FS.ph !== 'aim') { var dl = Math.hypot(fp[0] - me.x, fp[2] - me.z), fs = Math.max(1, dl / 7); seg(tip, fp, 0.007, [0.92, 0.95, 0.97], 0.45);
      R.draw(MESH.sph, M4.trs(fp[0], fp[1] + 0.03 * fs, fp[2], 0, 0.08 * fs, 0.11 * fs, 0.08 * fs), [1, 0.22, 0.12], 0.7); R.draw(MESH.sph, M4.trs(fp[0], fp[1] - 0.01 * fs, fp[2], 0, 0.075 * fs, 0.06 * fs, 0.075 * fs), [0.97, 0.97, 0.97], 0.3); }
    if (FS && FS.ph === 'caught') { var u = Math.min(1, (T - FS.t0) / 0.6), fx = me.x + f[0] * 1.1, fz = me.z + f[1] * 1.1, fy = me.y + 1.1 + Math.sin(T * 8) * 0.03 * (1 - u), sz = Math.min(0.9, 0.18 + FS.kg * 0.07);
      R.draw(MESH.sph, M4.trs(fx, fy, fz, Math.atan2(f[0], f[1]) + Math.PI / 2, sz * 0.35, sz * 0.32, sz, 0, Math.sin(T * 9) * 0.3), FS.sp.id === 'pike' ? [0.35, 0.45, 0.25] : FS.sp.id === 'perch' ? [0.45, 0.5, 0.25] : [0.7, 0.72, 0.66], 0.05); } }
  function detDraw() { var H = hand(), p = H.p, f = H.f, r = H.r, sw = Math.sin(T * 2.2) * 0.35, gx = me.x + f[0] * 0.9 + r[0] * sw, gz = me.z + f[1] * 0.9 + r[1] * sw, g = RP.floorUnder(gx, gz, me.y + 0.5, 0.05) + 0.07, coil = [gx, g, gz];
    seg(p, coil, 0.025, [0.2, 0.2, 0.22]); R.draw(MESH.disc, M4.trs(coil[0], coil[1], coil[2], 0, 0.32, 0.03, 0.26), [0.1, 0.1, 0.12], 0); R.draw(MESH.box, M4.trs(p[0], p[1] - 0.05, p[2], Math.atan2(f[0], f[1]), 0.08, 0.06, 0.14), [0.95, 0.6, 0.1], (DS.sig || 0) * 0.8); }
  function litterMesh(o) { var x = o.x, y = o.y, z = o.z, k = o.L.k;
    if (k === 'can') R.draw(MESH.cyl, M4.trs(x, y + 0.033, z, o.ry, 0.066, 0.12, 0.066, 0, Math.PI / 2), [0.8, 0.12, 0.12], 0);
    else if (k === 'bottle') { R.draw(MESH.cyl, M4.trs(x, y + 0.035, z, o.ry, 0.07, 0.2, 0.07, 0, Math.PI / 2), [0.55, 0.8, 0.95, 0.85], 0.05); }
    else if (k === 'paper') R.draw(MESH.sph, M4.trs(x, y + 0.04, z, o.ry, 0.11, 0.08, 0.1, 0.4, 0.3), [0.95, 0.95, 0.92], 0);
    else if (k === 'card') R.draw(MESH.box, M4.trs(x, y + 0.01, z, o.ry, 0.26, 0.015, 0.19), [0.9, 0.6, 0.2], 0);
    else if (k === 'crisps') R.draw(MESH.box, M4.trs(x, y + 0.012, z, o.ry, 0.14, 0.02, 0.2, 0.1, 0.05), [0.15, 0.45, 0.9], 0.05);
    else if (k === 'cup') R.draw(MESH.cone, M4.trs(x, y + 0.04, z, o.ry, 0.08, 0.12, 0.08, 0, Math.PI / 2), [0.92, 0.9, 0.85], 0);
    else R.draw(MESH.box, M4.trs(x, y + 0.006, z, o.ry, 0.07, 0.01, 0.04), [0.95, 0.3, 0.7], 0.1); }
  function station(s) { var ry = s.ry; s.bins.forEach(function (b) { var c = BINS[b.k].col; R.draw(MESH.box, M4.trs(b.x, s.y + 0.48, b.z, ry, 0.62, 0.96, 0.6), c, 0); R.draw(MESH.box, M4.trs(b.x, s.y + 0.985, b.z, ry, 0.64, 0.05, 0.62), [c[0] * 0.8, c[1] * 0.8, c[2] * 0.8], 0);
      var n = [Math.sin(ry), Math.cos(ry)]; R.draw(MESH.box, M4.trs(b.x + n[0] * 0.305, s.y + 0.72, b.z + n[1] * 0.305, ry, 0.34, 0.2, 0.01), [0.97, 0.97, 0.97], 0.15);
      R.draw(MESH.box, M4.trs(b.x + n[0] * 0.12, s.y + 1.013, b.z + n[1] * 0.12, ry, 0.36, 0.012, 0.09), [0.03, 0.03, 0.04], 0);   // (the slot in the lid)
      R.draw(MESH.box, M4.trs(b.x + n[0] * 0.306, s.y + 0.38, b.z + n[1] * 0.306, ry, 0.5, 0.05, 0.01), [c[0] * 0.6, c[1] * 0.6, c[2] * 0.6], 0); }); }
  function noteAt(c) { var a = c.at, n = a.n, ry = Math.atan2(n[0], n[1]), got = cState().got[c.id]; R.draw(MESH.box, M4.trs(a.x, a.y + 1.45, a.z, ry, 0.2, 0.2, 0.008), got ? [0.9, 0.85, 0.5] : [1, 0.92, 0.25], got ? 0.05 : 0.35 + 0.2 * Math.sin(T * 3)); }
  function strongbox() { var b = CT.box, S = cState(), ry = 0.4, o = S.open ? 1.1 : 0; R.draw(MESH.box, M4.trs(b.x, b.y + 0.2, b.z, ry, 0.56, 0.4, 0.4), [0.2, 0.23, 0.27], 0);
    R.draw(MESH.box, M4.trs(b.x - Math.sin(ry) * 0.2 * Math.sin(o) * 0, b.y + 0.42 + Math.sin(o) * 0.18, b.z - Math.cos(ry) * 0.18 * Math.sin(o), ry, 0.58, 0.05, 0.42, -o, 0), [0.24, 0.27, 0.32], 0);
    R.draw(MESH.box, M4.trs(b.x + Math.sin(ry) * 0.205, b.y + 0.24, b.z + Math.cos(ry) * 0.205, ry, 0.16, 0.12, 0.01), S.open ? [0.2, 1, 0.5] : [1, 0.3, 0.25], 0.8); }
  function draw() { if (!SET || !BC.gameOn || !R) return; prims(); var near = function (x, z, r) { return Math.hypot(x - me.x, z - me.z) < r; };
    BALLS.forEach(function (b) { if (near(b.x, b.z, 90)) football(b); }); if (SH) keeper();
    if (FI && near(FI.x, FI.z, 80) && !FS) { seg([FI.x + 0.4, FI.y, FI.z], [FI.x + 0.4 + FI.nx * 2, FI.y + 1.3, FI.z + FI.nz * 2], 0.02, [0.1, 0.12, 0.14]); R.draw(MESH.box, M4.trs(FI.x - 0.3, FI.y + 0.13, FI.z, 0.3, 0.42, 0.26, 0.26), [0.18, 0.4, 0.28], 0); }
    if (FS) rodDraw();
    if (DT && near(DT.st.x, DT.st.z, 80)) { var st = DT.st; R.draw(MESH.box, M4.trs(st.x, st.y + 0.55, st.z, 0, 0.08, 1.1, 0.08), [0.35, 0.25, 0.15], 0); R.draw(MESH.box, M4.trs(st.x, st.y + 1.12, st.z, 0.5, 0.5, 0.3, 0.03), [0.96, 0.92, 0.8], 0.1);
      if (!(DS && DS.on)) { seg([st.x + 0.1, st.y + 0.9, st.z], [st.x + 0.5, st.y + 0.05, st.z + 0.2], 0.025, [0.2, 0.2, 0.22]); R.draw(MESH.disc, M4.trs(st.x + 0.55, st.y + 0.04, st.z + 0.22, 0, 0.32, 0.03, 0.26), [0.1, 0.1, 0.12], 0); } }
    if (DS && DS.on) detDraw();
    HOLES.forEach(function (h) { if (near(h.x, h.z, 60) && T - h.t0 < 120) { R.draw(MESH.disc, M4.trs(h.x, h.y + 0.012, h.z, 0, 0.5, 0.02, 0.5), [0.22, 0.15, 0.09], 0); R.draw(MESH.sph, M4.trs(h.x + 0.38, h.y + 0.02, h.z + 0.1, 0, 0.3, 0.12, 0.24), [0.3, 0.21, 0.13], 0); } });
    LIT.forEach(function (o) { if (!o.got && near(o.x, o.z, 50)) litterMesh(o); });
    STATIONS.forEach(function (s) { if (near(s.x, s.z, 90)) station(s); });
    if (CARRY && RP.view() && me.handW) { var hp = me.handW; litterMesh({ x: hp[0], y: hp[1] - 0.05, z: hp[2], L: CARRY, ry: me.yaw }); }
    if (CT) { if (near(CT.box.x, CT.box.z, 40)) strongbox(); CT.clues.forEach(function (c) { if (near(c.at.x, c.at.z, 30)) noteAt(c); }); } }
  function alpha() { if (!SET || !BC.gameOn || !MESH || !RIPS.length) return; var L = W.lough != null ? W.lough : -26.65;
    for (var i = RIPS.length - 1; i >= 0; i--) { var q = RIPS[i], k = (T - q.t0) / 1.4; if (k < 0) continue; if (k > 1) { RIPS.splice(i, 1); continue; } var r = q.r * (0.3 + k * 1.6);
      R.draw(MESH.ring, M4.trs(q.x, L + 0.03, q.z, 0, r * 2, 0.04, r * 2), [0.92, 0.95, 1, 0.55 * (1 - k)], 0.2); } }
  BC.hooks = BC.hooks || [];
  BC.hooks.push({ update: function (m, dt, t) { try { update(m, dt, t); } catch (e) { if (window.console) console.error('pastimes', e); } },
    draw: function () { try { draw(); } catch (e) { if (window.console) console.error('pastimes', e); } },
    alpha: function () { try { alpha(); } catch (e) { if (window.console) console.error('pastimes', e); } } });

  // =================================================================================================================================
  // FOR THE JOURNAL (Explore tab), THE MAP AND THE MINI MAP; THE HOLSTER; THE PLAYER'S POSE
  // =================================================================================================================================
  var JT = [], JTD = false;
  function follow(k) { var it = JT[k]; if (!it || !BC.game || !BC.game.zoneTrack) return; BC.game.zoneTrack({ k: 'xp', id: it.id, x: it.x, y: it.y, z: it.z, name: it.name }); }
  function jr(mark, title, sub, right) { return '<div class="jr"><span class="mk">' + mark + '</span><div class="jt"><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>' + (right ? '<div class="jx-r">' + right + '</div>' : '') + '</div>'; }
  function go(it) { JT.push(it); return '<button class="jb go" data-pg="' + (JT.length - 1) + '">Show me</button>'; }
  function ic(s) { return '<span style="font-size:18px">' + s + '</span>'; }
  BC.Pastimes = {
    // (today's three challenges, for the top of the journal's Explore tab)
    day: function () { JT = []; JTD = true; if (!SET || !G()) return ''; var D = today(), h = '<h4>Today’s challenges · ' + Object.keys(D.done).length + ' of 3</h4><p class="jp">Three a day - 20 XP each, 30 more for all three. New ones tomorrow.</p><div class="jl">';
      D.ids.forEach(function (id) { var q = DPOOL.filter(function (x) { return x.id === id; })[0]; if (!q) return; var v = Math.min(q.n, D.p[id] || 0); h += jr(D.done[id] ? '<i class="m ok">✓</i>' : ic(q.ic), esc(q.t), D.done[id] ? 'Done!' : v + ' of ' + q.n, ''); });
      return h + '</div>'; },
    html: function () { if (!JTD) JT = []; JTD = false; if (!SET) return ''; var F = FL(), h = '<h4>More to do</h4><div class="jl">', mc = spP(SP_W / 2 - 6, T0M + MLM / 2);
      h += jr(ic('⚽'), 'Football on the games area', 'A ball on the multi-use games area below the 3G pitch (and one in the lower courtyard). Run into it to dribble, Shoot when you’re on it. Shooting practice: 60 s against Keeper-Bot.' + (BEST.shoot != null ? ' Best: <b>' + BEST.shoot + '</b>.' : '') + (F.ptg ? ' Goals: <b>' + F.ptg + '</b>.' : ''), go({ id: 'ptshoot', x: mc[0], y: 0.1, z: mc[1], name: 'Football' }));
      if (FI) { var cl = F.ptf || {}, kinds = FISH.filter(function (f) { return cl[f.id]; }); h += jr(ic('🎣'), 'Fishing on the lough', 'Along the shore from the boathouse. Cast, strike when the float goes under, play the fish. Catch log: ' + (kinds.length ? kinds.map(function (f) { return f.ic + ' ' + f.nm + (BEST['f_' + f.id] ? ' ' + BEST['f_' + f.id].toFixed(2) + ' kg' : ''); }).join(', ') : 'nothing yet') + ' (' + kinds.length + ' of ' + FISH.length + ').', go({ id: 'ptfish', x: FI.x, y: FI.y, z: FI.z, name: 'Fishing' })); }
      if (DT) { var dd = F.ptd || {}; h += jr(ic('🪙'), 'Metal detecting', 'Round Portora Castle - the detector is by the castle. Finds: ' + FINDS.map(function (q) { return dd[q.id] ? q.ic + ' ' + q.nm : '?'; }).join(', ') + '.', go({ id: 'ptdet', x: DT.st.x, y: DT.st.y, z: DT.st.z, name: 'Metal detector' })); }
      if (STATIONS.length) { var ns = nearestStation(); h += jr(ic('♻️'), 'Litter picking', 'Pick up litter about the grounds and put it in the right bin at a recycling point: paper and card, cans and plastic bottles, or general waste.' + (F.ptl ? ' Binned: <b>' + F.ptl + '</b>.' : ''), ns ? go({ id: 'ptrec', x: ns.s.x, y: ns.s.y, z: ns.s.z, name: 'Recycling point' }) : ''); }
      if (CT) { var S = cState(), gn = Object.keys(S.got).length; h += jr(ic('🔐'), 'The Cipher Trail', 'A strongbox in Portora House’s library, and three notes from the Cadet Squad round the main school - a Caesar cipher, binary and hex. ' + (S.open ? '<b>Cracked!</b>' : gn + ' of 3 notes found.') + (gn === 3 && !S.open ? ' Code so far: work it out from your notes.' : ''), go({ id: 'ptbox', x: CT.box.x, y: CT.box.y, z: CT.box.z, name: 'The strongbox' })); }
      var pg = F.ptp || {}; h += jr(ic('📸'), 'The Photo Hunt', 'The school photographer’s list: ' + SUBJ.map(function (s) { return (pg[s.id] ? '✓ ' : '') + s.nm; }).join(', ') + '. Frame it in the middle and snap.', '<button class="jb go" data-pcam>Camera</button>');
      return h + '</div>'; },
    bind: function (pane, close) { if (!pane) return;
      pane.querySelectorAll('button[data-pg]').forEach(function (b) { b.onclick = function () { var k = +b.getAttribute('data-pg'); if (close) close(); follow(k); }; });
      pane.querySelectorAll('button[data-pcam]').forEach(function (b) { b.onclick = function () { if (close) close(); setTimeout(camOn, 80); }; }); },
    mapPlaces: function () { if (!SET) return []; var out = [], mc = spP(SP_W / 2 - 6, T0M + MLM / 2); out.push({ name: 'Football', x: mc[0], z: mc[1], y: 0.1, icon: '⚽', outside: true });
      if (FI) out.push({ name: 'Fishing', x: FI.x, z: FI.z, y: FI.y, icon: '🎣', outside: true }); if (DT) out.push({ name: 'Metal detector', x: DT.st.x, z: DT.st.z, y: DT.st.y, icon: '🪙', outside: true });
      STATIONS.forEach(function (s) { out.push({ name: 'Recycling point', x: s.x, z: s.z, y: s.y, icon: '♻️', outside: true }); }); return out; },
    mini: function (g, P, reach, yaw) { if (!SET || !me) return;
      function mark(x, z, txt, fill, ring, r0) { if (Math.hypot(x - me.x, z - me.z) > reach) return; var c = P(x, z); g.save(); g.translate(c[0], c[1]); g.rotate(-yaw); g.beginPath(); g.arc(0, 0, r0 || 7, 0, 6.283); g.fillStyle = fill; g.fill(); g.lineWidth = 1.5; g.strokeStyle = ring; g.stroke();
        g.fillStyle = '#fff'; g.font = '800 9px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 0.5); g.restore(); }
      var O = 'rgba(15,22,34,.8)', OR = '#ff9f1c';
      BALLS.forEach(function (b) { mark(b.x, b.z, '⚽', O, '#fff', 6); }); if (FI) mark(FI.x, FI.z, '🎣', O, OR); if (DT) mark(DT.st.x, DT.st.z, '🪙', O, OR);
      STATIONS.forEach(function (s) { mark(s.x, s.z, '♻️', CARRY ? 'rgba(43,191,126,.9)' : O, CARRY ? '#fff' : '#2bbf7e'); });
      if (CARRY) return; LIT.forEach(function (o) { if (!o.got && Math.hypot(o.x - me.x, o.z - me.z) < 30) { var c = P(o.x, o.z); g.beginPath(); g.arc(c[0], c[1], 2.2, 0, 6.283); g.fillStyle = '#9be7b8'; g.fill(); } }); },
    // (v486: the Cipher Trail's notes you have found, for the phone's Notes)
    notes: function () { if (!SET || !CT || !G()) return []; var S = cState(), d = S.code, out = [];
      CT.clues.forEach(function (c) { if (!S.got[c.id]) return; var t = c.id === 'a' ? 'Caesar, shift ' + S.k + ': ' + caesar('THE FIRST DIGIT IS ' + WORDS[+d[0]], S.k) : c.id === 'b' ? 'The second digit, in binary: ' + ('00000000' + (+d[1]).toString(2)).slice(-8) : 'The last two digits, in hex: ' + (+d.slice(2)).toString(16).toUpperCase();
        out.push({ ic: '🔐', title: 'Cipher Trail · note ' + c.id.toUpperCase(), where: c.where, text: t + (S.open ? '\n(Strongbox cracked!)' : '\nThe strongbox is in Portora House’s library.'), t: 0 }); }); return out; },
    hands: function () { return !!(ACT === 'fish' || ACT === 'detect' || CAM || CARRY); },
    holdPose: function () { if (ACT === 'fish') return FS && FS.ph === 'fight' ? [-1.2, 0.1, -0.9] : [-0.85, 0.12, -0.75]; if (ACT === 'detect') return [-0.55, 0.15, -0.35]; if (CARRY) return [-0.7, 0.2, -0.9]; return null; },
    state: function () { return { set: SET, balls: BALLS.map(function (b) { return { id: b.id, x: b.x, y: b.y, z: b.z, v: Math.hypot(b.vx, b.vz), home: b.home }; }), goals: GOALS.map(function (g) { var a = spP(g.s, g.t); return { x: a[0], z: a[1] }; }), fish: FI, det: DT && { st: DT.st, finds: DS ? DS.finds.length : 0 }, lit: LIT.filter(function (o) { return !o.got; }).length, stations: STATIONS.map(function (s) { return [s.x, s.y, s.z]; }), cipher: CT && { box: CT.box, clues: CT.clues.map(function (c) { return c.at; }), code: cState().code }, act: ACT, cam: !!CAM, carry: CARRY && CARRY.k, fs: FS && FS.ph, sh: SH && { goals: SH.goals, shot: SH.shot } }; },
    test: { shoot: function () { shootStart(); }, shootAct: shootAct, kick: function (i) { shootBall(BALLS[i || 0]); }, fish: function () { fishStart(); }, cast: function (p) { fishCast(); if (WAIT) { var f = WAIT; WAIT = null; MW = null; MTR.hidden = true; f(p == null ? 0.5 : p); } }, strike: function () { fishStrike(); }, hold: function (v) { HOLD = !!v; }, biteNow: function () { if (FS && FS.ph === 'wait') FS.biteAt = T; },
      det: function () { detStart(); }, digNearest: function () { var n = detNear(); if (n.f) { me.x = n.f.x + 0.3; me.z = n.f.z; me.y = n.f.y; detAct('dig'); } return n.d; }, litter: function () { var o = LIT.filter(function (q) { return !q.got; })[0]; if (o) pickLitter(o); return CARRY && CARRY.bin; }, bin: binIt,
      clue: function (id) { clueOpen(CT.clues.filter(function (c) { return c.id === id; })[0]); }, box: function () { boxOpen(); }, cam: function () { camOn(); }, snap: snap, camOff: camOff, framed: function () { var s = framed(); return s && s.id; }, stop: stopAll, panelHTML: function () { return PN && !PN.hidden ? PN.innerText : ''; }, drop: function () { CARRY = null; if (CARRYO) { CARRYO.free = true; CARRYO = null; } panel(null); } }
  };
})(window.BC = window.BC || {});
