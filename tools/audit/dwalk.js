async () => { var R = BC.replica, me = R.me, W = R.W, out = [], t0 = Date.now();
  var NR = BC.__noRender; BC.__noRender = false; BC.__physOnly = true; var UB = BC.uiBusy; BC.uiBusy = function () { return false; }; BC.stepMode = true; await new Promise(r => setTimeout(r, 200));
  var Q = window.__Q || null, steps = 0;
  function walk(ax, az, ay, bx, bz, n) { me.fly = false; me.x = ax; me.z = az; me.y = ay + 0.05; me.vy = 0; me.onGround = true; me.pitch = 0;
    for (var i = 0; i < 2; i++) BC.step(0.05);
    var best = Math.hypot(me.x - bx, me.z - bz), still = 0;
    for (var i = 0; i < n; i++) { R.keys().KeyW = true; me.yaw = Math.atan2(-(bx - me.x), -(bz - me.z)); BC.step(0.05); steps++; var dd = Math.hypot(me.x - bx, me.z - bz);
      if (dd < 0.3) { R.keys().KeyW = false; return 'OK' + (Math.abs(me.y - ay) > 1.2 ? ' DROP' + me.y.toFixed(1) : ''); }
      if (dd < best - 0.02) { best = dd; still = 0; } else if (++still > 8) break; }
    R.keys().KeyW = false; return 'STUCK@' + me.x.toFixed(2) + ',' + me.z.toFixed(2) + ',' + me.y.toFixed(2); }
  var L = (W.doors.list || []).filter(function (d) { return !(d.store || d.slide || d.locked); });
  var i0 = window.__I0 || 0, i1 = Math.min(L.length, window.__I1 || L.length);
  for (var i = i0; i < i1; i++) { var d = L[i]; var nx = Math.sin(d.a), nz = Math.cos(d.a), D = 1.3;
    var ax = d.x + nx * D, az = d.z + nz * D, bx = d.x - nx * D, bz = d.z - nz * D;
    var ya = R.floorUnder(ax, az, d.y + 0.9, 0.05), yb = R.floorUnder(bx, bz, d.y + 0.9, 0.05);
    var r1 = walk(ax, az, ya, bx, bz, 60), r2 = walk(bx, bz, yb, ax, az, 60);
    if (r1 !== 'OK' || r2 !== 'OK') { var row = [i, +d.x.toFixed(2), +d.z.toFixed(2), d.y, +ya.toFixed(2), +yb.toFixed(2), r1, r2, d.ph ? 'ph' : '', d.exit ? 'exit' : '', BC.roomAt ? (BC.roomAt(ax, d.y + 0.3, az) || '') + '|' + (BC.roomAt(bx, d.y + 0.3, bz) || '') : ''];
      out.push(row); console.log('T3 ' + JSON.stringify(row)); }
    if (i % 25 === 0) console.log('T3 progress ' + i + ' ' + (Date.now() - t0) + 'ms steps ' + steps); }
  BC.__physOnly = false; BC.__noRender = NR; BC.uiBusy = UB; BC.stepMode = false; BC.stepOff();
  return JSON.stringify({ n: i1 - i0, ms: Date.now() - t0, bad: out }); }
