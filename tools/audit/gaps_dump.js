async () => { var W = BC.replica.W, L = W.cols.list, out = [];
  L.forEach(function (c) { if (c.dead) return; out.push([c.kind, +c.cx.toFixed(3), +c.cz.toFixed(3), +c.hw.toFixed(3), +c.hd.toFixed(3), +Math.atan2(c.sa, c.ca).toFixed(5), +c.y0.toFixed(3), +c.y1.toFixed(3)]); });
  var D = ((W.doors && W.doors.list) || []).map(function (d) { return { x: +d.x.toFixed(3), z: +d.z.toFixed(3), y: d.y, len: +(d.len || 0).toFixed(3), a: +(d.a || 0).toFixed(4), store: !!d.store, glass: !!d.glass, ext: !!d.ext, out: !!d.out }; });
  var F = [], x0 = -90, z0 = -185, st = 0.25, nx = 680, nz = 700;
  for (var j = 0; j < nz; j++) { var row = ''; for (var i = 0; i < nx; i++) row += W.inFoot(x0 + i * st, z0 + j * st) ? '1' : '0'; F.push(row); }
  var rooms = (W.rooms || []).map(function (r) { return [r.name, +r.x.toFixed(2), +r.z.toFixed(2), r.y]; });
  return JSON.stringify({ L: out, D: D, foot: { x0: x0, z0: z0, st: st, rows: F }, rooms: rooms, keys: Object.keys(W).slice(0, 80) }); }
