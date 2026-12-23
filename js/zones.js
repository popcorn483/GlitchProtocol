/* Zones (v385): the whole school and its grounds cut into named zones, so you can see what is still to do in each - its infected
   area, its scaffold climb, its data packets, Easter eggs, teachers' jobs, ICT stations, side quests and data relays. Out in the
   grounds every zone is the land round one scaffold climb (each has exactly one) and its infected area: a place belongs to the zone
   whose climb or infected area it is nearest. Round the buildings - the car parks and the courtyards - is the School Grounds; inside,
   the buildings are cut into their wings by the rooms in them. The game (js/play.js) lists what there is to do and where; this file
   says which zone anywhere is in, and draws the zone chip at the top of the screen. */
(function (BC) {
  'use strict';
  // ---- the zones: out in the grounds (each with its scaffold climb's id and its infected areas' names), then indoors ----
  // (v442) each zone out in the grounds has its own colour, and so does the malware of its infected area (js/combat.js): the colour on the
  //  zone's chip is the colour under its malware, round its area and on the map
  var ACOL = { lawns: '#4cd964', drive: '#ff9f1a', westlawn: '#b07cff', lower: '#ff6fd8', shore: '#1ec8ff', loughlawn: '#a3e635', fields: '#ffd60a', busway: '#ff5f5f', backfield: '#f0f0f0', topfield: '#4f7dff', shoremeadow: '#2de0c0', rugby: '#ff2d55', meadow: '#e8a33d', castle: '#bf5af2', firstxv: '#ff8c42' };
  var OUT = [
    ['lawns', 'Front Lawns', '🌳', 'lawns', ['Front Lawns']], ['drive', 'The Drive', '🛣️', 'drive', ['The Drive']], ['westlawn', 'West Lawn', '🌲', 'westlawn', ['West Lawn']],
    ['lower', 'Lower Lawns', '⛲', 'lower', ['Lower Lawns']], ['shore', 'Boat Club Shore', '🚣', 'shore', ['Boat Club Shore']], ['loughlawn', 'Lough Shore Lawns', '🌊', 'loughlawn', ['Lough Shore Lawns']],
['fields', 'Eisenhower Fields', '⚽', 'fields', ['Eisenhower Fields']], ['busway', 'Bus Drop-off', '🚌', 'busway', ['Bus Drop-off']],
    ['backfield', 'The Back Field', '🌾', 'backfield', ['The Back Field']], ['topfield', 'The Top Field', '🚁', 'topfield', ['The Top Field']], ['shoremeadow', 'Shore Meadow', '🌼', 'shoremeadow', ['Shore Meadow']],
    ['rugby', 'Rugby Pitches', '🏉', 'rugby', ['Rugby Pitches']], ['meadow', 'Castle Road Meadow', '🔋', 'meadow', ['Castle Road Meadow']], ['castle', 'Castle Hill & Shore', '🏰', 'castlehill', ['Castle Shore']],
    ['firstxv', '1st XV & West Field', '🏟️', 'westfield', ['1st XV Pitch']]
  ].map(function (z) { return { id: z[0], name: z[1], emo: z[2], scaf: z[3], inf: z[4], out: true, col: ACOL[z[0]] || '#2f8f46', acol: ACOL[z[0]] }; });
  var GROUNDS = { id: 'grounds', name: 'School Grounds', emo: '🚗', out: true, col: '#5b6b7c' };
  var IN = [['ph', 'Portora House', '🏛️', '#8a5a3b'], ['front', 'Reception & Library', '🏫', '#a8770f'], ['east', 'East Wing', '📚', '#7b3fb0'],
    ['south', 'Science & Arts Block', '🧪', '#1f9d55'], ['sports', 'Sports Block', '🏅', '#3546a8'], ['hall', 'Hall, Music & Dining', '🎭', '#b3202f']]
    .map(function (z) { return { id: z[0], name: z[1], emo: z[2], col: z[3], out: false }; });
  var ALL = IN.concat([GROUNDS]).concat(OUT), BY = {}; ALL.forEach(function (z) { BY[z.id] = z; });
  // (indoors: which wing a room is in, by its name)
  var WING = [['hall', /music|ensemble|recording|keyboard|instrument|dining|kitchen|multi-purpose hall|^stage$|chair store/i], ['sports', /sports hall|gymnas|fitness|\bpe\b|changing|gym equip|shower/i],
    ['south', /biology|chemistry|physics|science|technician|manufacture|systems and design|special materials|2d classroom|3d|ceramic|kiln|clay|darkroom|art\b|home economics|business|sixth|careers|computer graphics/i],
    ['east', /maths|english|drama|language|french|spanish|german|irish|history|geograph|^re |religio|learning support|ict classroom|ict resource|economics/i],
    ['front', /general office|reception|foyer|library|boardroom|interview|medical|sick room|reprograph|staff room|principal|seale/i]];
  var RP = null, PTS = null, ANCH = null;
  function rooms() { if (PTS) return PTS; PTS = []; var S = BC.SCHOOL && BC.SCHOOL.rooms || [];
    S.forEach(function (r) { for (var i = 0; i < WING.length; i++) if (WING[i][1].test(r[3] || '')) { PTS.push([r[0], r[1], r[2], WING[i][0]]); break; } }); return PTS; }
  function inPH(x, z) { return x > -29.2 && x < 20.2 && z > -31.8 && z < -5.4; }   // (Portora House itself - the old house's walls)
  function anchors() {   // (each outdoor zone: where its climb actually stands, and the middle of its infected area - both of them its)
    if (ANCH && ANCH.n === ((BC.SCAFS || []).length + 100 * ((BC.Combat && BC.Combat.zones && BC.Combat.zones().length) || 0))) return ANCH;
    var A = [], SC = BC.SCAFS || [], CZ = (BC.Combat && BC.Combat.zones && BC.Combat.zones()) || [];
    OUT.forEach(function (z) { SC.forEach(function (s) { if (s.id === z.scaf) A.push([s.x, s.z, z.id]); }); CZ.forEach(function (c) { if (z.inf.indexOf(c.name) >= 0) A.push([c.cx, c.cz, z.id]); }); });
    if (BC.ESTATE_SITES && BC.ESTATE_SITES.castle) A.push([BC.ESTATE_SITES.castle.x, BC.ESTATE_SITES.castle.z, 'castle']);
    ANCH = A; ANCH.n = SC.length + 100 * CZ.length; return A; }
  function indoor(x, y, z) { var W = RP && RP.W; return !!(W && W.inFoot && W.inFoot(x, z)) || (W && y > W.groundAt(x, z) + 2.6 && inPH(x, z)); }
  function zoneOf(x, y, z) {
    if (indoor(x, y, z)) {
      if (inPH(x, z)) return BY.ph;
      var P = rooms(), b = null, bd = 1e9; for (var i = 0; i < P.length; i++) { var p = P[i], dy = Math.abs(p[2] - y); if (dy > 2.2) continue; var d = Math.hypot(p[0] - x, p[1] - z) + dy * 4; if (d < bd) { bd = d; b = p; } }
      return BY[b ? b[3] : 'east'];
    }
    if (x > -112 && x < 72 && z > -166 && z < 16) return GROUNDS;   // (the car parks, the courtyards and the paths round the buildings)
    var A = anchors(), best = null, bd2 = 1e9; for (var k = 0; k < A.length; k++) { var dd = Math.hypot(A[k][0] - x, A[k][1] - z); if (dd < bd2) { bd2 = dd; best = A[k][2]; } }
    return BY[best] || GROUNDS;
  }
  // ---- what there is to do in a zone: the game's list (BC.game.zoneItems), each thing put in its zone ----
  var CACHE = { t: -9, list: null };
  function items(force) { var now = performance.now() / 1000; if (!force && CACHE.list && now - CACHE.t < 1) return CACHE.list;
    var L = (BC.game && BC.game.zoneItems && BC.game.zoneItems()) || [];
    L.forEach(function (it) { var key = it.x.toFixed(1) + ',' + it.y.toFixed(1) + ',' + it.z.toFixed(1); if (it._k !== key) { it._k = key; } it.zone = it.zid ? BY[it.zid] : zoneOf(it.x, it.y, it.z); });
    CACHE.t = now; CACHE.list = L; return L; }
  function summary(force) {   // every zone: its things, how many done, by kind
    var L = items(force), S = {}; ALL.forEach(function (z) { S[z.id] = { z: z, n: 0, d: 0, kinds: {}, list: [] }; });
    L.forEach(function (it) { var s = it.zone && S[it.zone.id]; if (!s) return; s.list.push(it); if (it.info) return; var k = s.kinds[it.k] || (s.kinds[it.k] = { n: 0, d: 0 }); k.n++; s.n++; if (it.done) { k.d++; s.d++; } });
    return S; }
  function centers() { var A = anchors(), C = {}; A.forEach(function (a) { var c = C[a[2]] || (C[a[2]] = [0, 0, 0]); c[0] += a[0]; c[1] += a[1]; c[2]++; });
    return OUT.filter(function (z) { return C[z.id]; }).map(function (z) { var c = C[z.id]; return { z: z, x: c[0] / c[2], cz: c[1] / c[2] }; }); }
  BC.zones = { list: ALL, byId: BY, zoneOf: zoneOf, items: items, summary: summary, centers: centers,
    ready: function (rp) { RP = rp; }, reset: function () { ANCH = null; CACHE.list = null; } };
  BC.hooks = BC.hooks || []; BC.hooks.push({ ready: function (rp) { RP = rp; } });
})(window.BC = window.BC || {});
