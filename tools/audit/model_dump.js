(function(){ var W=BC.replica.W, C=W.cols, out={cols:[], doors:[]};
  C.list.forEach(function(c){ if (c.dead || (c.kind!==1 && c.kind!==2) || c.game) return; if (c.y1 - c.y0 > 60) return;   // (the invisible boundary)
    out.cols.push([c.kind, +c.cx.toFixed(3), +c.cz.toFixed(3), +c.hw.toFixed(3), +c.hd.toFixed(3), +Math.atan2(c.sa, c.ca).toFixed(4), +c.y0.toFixed(2), +c.y1.toFixed(2)]); });
  W.doors.list.forEach(function(d){ out.doors.push([+d.x.toFixed(3), +d.z.toFixed(3), +d.y.toFixed(2), +d.a.toFixed(4), +d.len.toFixed(3), d.pair?1:0, d.glass?1:0, d.store?1:0, d.slide?1:0]); });
  return JSON.stringify(out); })()
