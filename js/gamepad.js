/* Byte City - game controllers (v418): an Xbox, PlayStation or any standard USB / Bluetooth pad plays the game as the keyboard does.
     Left stick      walk (pressed in: run)            Right stick   look (pressed in: first / third person)
     A / Cross       jump                              B / Circle    back - close a menu, the phone, the map
     X / Square      talk / use                        Y / Triangle  phone
     RT / R2         attack                            LT / L2       map
     LB / RB         previous / next weapon            View / Share  journal
     Menu / Options  settings                          D-pad         up / down: the lift; left: the armoury; right: infected areas
   In a menu or a question the D-pad and the left stick move through it (arrow keys), A chooses (Enter), B goes back (Escape).
   It works by pressing the game's own keys for it - every screen that answers the keyboard answers the pad - and by turning the view
   and walking through BC.pad (js/app.js reads it each frame). Nothing happens until a pad is pressed. */
(function (BC) {
  'use strict';
  if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
  var pad = BC.pad = { mx: 0, my: 0, run: false, on: false }, held = {}, raf = 0, lastT = 0, rep = {}, toastShown = false;
  // button -> [key code, key] when playing; in a menu the D-pad and A / B become arrows, Enter and Escape
  var PLAY = { 0: ['Space', ' '], 1: ['Escape', 'Escape'], 2: ['KeyE', 'e'], 3: ['KeyN', 'n'], 4: ['Tab', 'Tab', true], 5: ['Tab', 'Tab'], 6: ['KeyM', 'm'], 7: ['KeyK', 'k'],
    8: ['KeyJ', 'j'], 9: ['KeyO', 'o'], 11: ['KeyV', 'v'], 12: ['PageUp', 'PageUp'], 13: ['PageDown', 'PageDown'], 14: ['KeyB', 'b'], 15: ['KeyI', 'i'] };
  var MENU = { 0: ['Enter', 'Enter'], 1: ['Escape', 'Escape'], 12: ['ArrowUp', 'ArrowUp'], 13: ['ArrowDown', 'ArrowDown'], 14: ['ArrowLeft', 'ArrowLeft'], 15: ['ArrowRight', 'ArrowRight'], 9: ['KeyO', 'o'] };
  function target() { var a = document.activeElement; return a && a !== document.body && a.tagName !== 'IFRAME' ? a : document.body; }
  function key(type, k) { try { var e = new KeyboardEvent(type, { code: k[0], key: k[1], shiftKey: !!k[2], bubbles: true, cancelable: true }); target().dispatchEvent(e); } catch (er) { } }
  function busy() { try { return !!(BC.uiBusy && BC.uiBusy()) || !BC.gameOn; } catch (e) { return false; } }
  // (a menu's focused button pressed with A when the menu answers clicks, not keys)
  function clickFocused() { var a = document.activeElement; if (a && a !== document.body && /^(BUTTON|A|INPUT|SELECT)$/.test(a.tagName)) { a.click(); return true; } return false; }
  // (in a menu: the D-pad and the stick also move the focus to the nearest button that way - the title screen, the settings, the phone)
  function moveFocus(dir) {
    var els = [].slice.call(document.querySelectorAll('button, [role=button], a[href], input, select, [tabindex]:not([tabindex="-1"])')).filter(function (e) {
      if (e.disabled || e.hidden) return false; var r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) return false;
      var st = getComputedStyle(e); if (st.visibility === 'hidden' || st.pointerEvents === 'none' || +st.opacity < 0.05) return false;
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2, top = document.elementFromPoint(cx, cy); return !top || e === top || e.contains(top) || top.contains(e); });
    if (!els.length) return; var cur = document.activeElement, c = cur && els.indexOf(cur) >= 0 ? cur.getBoundingClientRect() : null;
    var ox = c ? c.left + c.width / 2 : innerWidth / 2, oy = c ? c.top + c.height / 2 : innerHeight / 2, dx = dir === 15 ? 1 : dir === 14 ? -1 : 0, dy = dir === 13 ? 1 : dir === 12 ? -1 : 0, best = null, bs = 1e9;
    els.forEach(function (e) { if (e === cur) return; var r = e.getBoundingClientRect(), vx = r.left + r.width / 2 - ox, vy = r.top + r.height / 2 - oy, along = vx * dx + vy * dy;
      if (c && along <= 2) return; var across = Math.abs(vx * dy) + Math.abs(vy * dx), sc = (c ? along : Math.hypot(vx, vy)) + across * 2.2; if (sc < bs) { bs = sc; best = e; } });
    if (best) { try { best.focus({ preventScroll: false }); } catch (e) { best.focus(); } } }
  function dz(v) { var d = 0.18; return Math.abs(v) < d ? 0 : (v - Math.sign(v) * d) / (1 - d); }
  function frame(t) {
    raf = requestAnimationFrame(frame); var dt = Math.min(0.05, lastT ? (t - lastT) / 1000 : 0.016); lastT = t;
    var P = navigator.getGamepads ? navigator.getGamepads() : [], g = null; for (var i = 0; i < P.length; i++) if (P[i] && P[i].connected && P[i].mapping === 'standard') { g = P[i]; break; }
    if (!g) for (var j = 0; j < P.length; j++) if (P[j] && P[j].connected) { g = P[j]; break; }
    if (!g) { pad.mx = pad.my = 0; pad.on = false; return; }
    var ax = g.axes, bt = g.buttons, inMenu = busy(), me = BC.replica && BC.replica.me;
    var lx = dz(ax[0] || 0), ly = dz(ax[1] || 0), rx = dz(ax[2] || 0), ry = dz(ax[3] || 0), any = lx || ly || rx || ry;
    for (var b = 0; b < bt.length; b++) if (bt[b] && bt[b].pressed) any = true;
    if (any && !pad.on) { pad.on = true; document.body.classList.add('padon'); if (!toastShown && BC.game && BC.game.toast) { toastShown = true; try { BC.game.toast('🎮 <b>Controller connected</b><small>A jump · X use · RT attack · Y phone · B back</small>', 3200); } catch (e) { } } }
    // walking and looking: only while playing, never through a menu
    if (!inMenu && me) {
      pad.mx = lx; pad.my = -ly; pad.run = !!(bt[10] && bt[10].pressed) || Math.hypot(lx, ly) > 0.97;
      var sens = (BC.padSens || 1) * 2.6; me.yaw -= rx * Math.abs(rx) * sens * dt; me.pitch = Math.max(-1.45, Math.min(1.45, me.pitch + ry * Math.abs(ry) * sens * 0.75 * dt));
    } else { pad.mx = pad.my = 0; pad.run = false; }
    // buttons -> the game's keys (pressed and released with the button; the triggers count once past half-way)
    var map = inMenu ? MENU : PLAY;
    for (var k = 0; k < bt.length && k < 17; k++) {
      var down = !!(bt[k] && (bt[k].pressed || bt[k].value > 0.5)), was = !!held[k];
      if (down && !was) { var kk = map[k]; held[k] = kk || true;
        if (kk) { if (inMenu && k === 0 && clickFocused()) held[k] = true; else key('keydown', kk); if (inMenu && k >= 12 && k <= 15) moveFocus(k); }
        rep[k] = t + 420; }
      else if (down && was && inMenu && k >= 12 && k <= 15 && t > (rep[k] || 0)) { key('keydown', held[k]); moveFocus(k); rep[k] = t + 130; }   // (held on the D-pad in a menu: repeats)
      else if (!down && was) { if (held[k] !== true) key('keyup', held[k]); held[k] = false; }
    }
    // in a menu the left stick flicks through it as the D-pad does
    if (inMenu) { var dir = Math.abs(ly) > 0.6 ? (ly > 0 ? 13 : 12) : Math.abs(lx) > 0.6 ? (lx > 0 ? 15 : 14) : -1;
      if (dir >= 0 && (pad.flick !== dir || t > (pad.flickT || 0))) { key('keydown', MENU[dir]); key('keyup', MENU[dir]); moveFocus(dir); pad.flickT = t + (pad.flick === dir ? 160 : 380); }
      pad.flick = dir; }
  }
  (function () { var st = document.createElement('style'); st.textContent = 'body.padon :focus{outline:3px solid #5eeaff!important;outline-offset:2px;box-shadow:0 0 0 6px rgba(94,234,255,.25)!important}'; (document.head || document.documentElement).appendChild(st); })();
  window.addEventListener('gamepadconnected', function () { if (!raf) raf = requestAnimationFrame(frame); });
  window.addEventListener('gamepaddisconnected', function () { var P = navigator.getGamepads(), n = 0; for (var i = 0; i < P.length; i++) if (P[i]) n++;
    if (!n) { pad.mx = pad.my = 0; pad.on = false; document.body.classList.remove('padon'); for (var k in held) if (held[k] && held[k] !== true) key('keyup', held[k]); held = {}; } });
  // (some browsers only report a pad already plugged in once it is pressed: look once in a while)
  setInterval(function () { if (raf) return; var P = navigator.getGamepads ? navigator.getGamepads() : []; for (var i = 0; i < P.length; i++) if (P[i] && P[i].connected) { raf = requestAnimationFrame(frame); return; } }, 1500);
})(window.BC = window.BC || {});
