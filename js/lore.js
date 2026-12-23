/* The school's story (v262): who everyone is, what they talk about, and the history on the walls.
   - Every pupil about the school has a name (first name and initial), a year group and form class, a home town in Fermanagh (or just over
     the border in Tyrone) and a club; their name tag says their year and form.
   - Pupils talk to each other as you pass - at the dining tables, in the corridors, out in the grounds, in lessons with their teacher -
     and you hear it as subtitles, with the speaker's name: homework, tests, teachers, clubs, the bus, lunch, the two old schools and the
     new one, and THE GLITCH as the story goes on.
   - The history is on the walls: a timeline in the visitor foyer, the Old Portorans' honours board, the two schools becoming one, the
     Collegiate, the Royal Schools of 1608, Portora Castle, rowing on the Erne, the new building - each one to read in full - and
     Dr McCallum's side quest, "The School on the Hill", sends you round four of them. The classroom whiteboards have homework on them.
   The history, as published (checked v262):
     Portora Royal School - one of the Royal Schools of Ulster set up by King James I's charter of 1608 (with Armagh, Cavan, Dungannon,
       Raphoe); the Enniskillen school began about 1618 at Ballybalfour near Lisnaskea, moved into the town in 1661 and up to Portora
       Hill in 1778; motto Omnes Honorate. Oscar Wilde a pupil 1864-71 (his name taken off the honours board in 1895, put back in the
       1930s); Samuel Beckett 1920-23 (rugby and cricket; Nobel Prize 1969); Henry Francis Lyte, who wrote "Abide with Me".
     Enniskillen Collegiate - a girls' school founded in 1916, taken over by the county's education committee in 1925 and renamed; at
       Cooper Crescent from October 1931.
     Enniskillen Royal Grammar School - the two schools amalgamated on 1 September 2016 (proposals 2014, approved by the Education
       Minister; a court challenge did not succeed), on two sites at first; the Portora site chosen for the new building in 2017. Its
       crest shows Enniskillen Castle with laurel and a crown. Rowing and rugby are its biggest sports.
     Portora Castle - built about 1613 for Sir William Cole in the Plantation, a three-storey house in a walled bawn with four round
       towers, at the old crossing where the River Erne runs into Lower Lough Erne; ruined partly by Portora boys blowing a piece of it
       up with home-made gunpowder in the 1800s, and by a storm in 1894. A State Care monument. */
(function (BC) {
  'use strict';
  var T = 0;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function hsh(s) { s = String(s); var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function pk(a, h) { return a[Math.abs(h) % a.length]; }
  function W() { return BC.replica && BC.replica.W; }

  // =====================================================================================================================================
  // 1. THE PUPILS: names, years, forms, towns, clubs
  // =====================================================================================================================================
  var GIRL = ['Aoife', 'Niamh', 'Erin', 'Orla', 'Sophie', 'Megan', 'Grace', 'Hannah', 'Ellie', 'Chloe', 'Caitlin', 'Emma', 'Lucy', 'Amy', 'Rachel', 'Sarah', 'Katie', 'Leah',
    'Zara', 'Ava', 'Isla', 'Ciara', 'Saoirse', 'Clodagh', 'Eimear', 'Róisín', 'Mia', 'Anna', 'Ruth', 'Jessica', 'Abbie', 'Holly', 'Rebecca', 'Bethany', 'Ella', 'Freya', 'Laura',
    'Molly', 'Olivia', 'Lily', 'Shannon', 'Kate', 'Emily', 'Faith', 'Naomi', 'Alice', 'Maeve', 'Tara', 'Jodie', 'Fionnuala', 'Aisling', 'Gráinne', 'Lauren', 'Amelia', 'Evie'];
  var BOY = ['Cian', 'Ruairí', 'Callum', 'Jack', 'Daniel', 'Conor', 'Oisín', 'Matthew', 'Adam', 'Ben', 'Charlie', 'Ryan', 'Aaron', 'Seán', 'Mark', 'Peter', 'Luke', 'James', 'Tom',
    'Harry', 'Josh', 'Ethan', 'Noah', 'Eoin', 'Darragh', 'Fionn', 'Odhrán', 'Tiernan', 'Kyle', 'Jamie', 'Rory', 'Andrew', 'David', 'Sam', 'Max', 'Lewis', 'Dylan', 'Patrick',
    'Owen', 'Cormac', 'Shea', 'Niall', 'Kieran', 'Ross', 'Alex', 'Jacob', 'Zach', 'Michael', 'Christopher', 'Reuben', 'Caolan', 'Ronan', 'Aidan', 'Gareth', 'Stephen'];
  var INIT = 'ABCDEFGHJKLMNOPRSTW'.split('');
  var TOWNS = [['Enniskillen', 12], ['Lisnaskea', 3], ['Irvinestown', 3], ['Ballinamallard', 2], ['Lisbellaw', 2], ['Kesh', 2], ['Belleek', 1], ['Derrygonnelly', 1],
    ['Tempo', 1], ['Brookeborough', 1], ['Maguiresbridge', 1], ['Newtownbutler', 1], ['Belcoo', 1], ['Garrison', 1], ['Derrylin', 1], ['Ederney', 1], ['Florencecourt', 1],
    ['Bellanaleck', 1], ['Killadeas', 1], ['Rosslea', 1], ['Letterbreen', 1], ['Fivemiletown', 1], ['Ballinamallard', 1], ['Monea', 1], ['Boho', 1]];
  var TOWNL = []; TOWNS.forEach(function (t) { for (var i = 0; i < t[1]; i++) TOWNL.push(t[0]); });
  var CLUBS = ['rowing', 'rugby', 'hockey', 'netball', 'cross country', 'chess club', 'coding club', 'the orchestra', 'the choir', 'drama club', 'debating', 'Young Enterprise',
    'the Duke of Edinburgh Award', 'Eco-Schools', 'badminton', 'athletics', 'the jazz band', 'the CTF team', 'art club', 'the school magazine', 'the Scripture Union', 'cycling club'];
  var USED = {}, seeded = false, baseName = null;
  function seedUsed() { if (seeded || !BC.game || !BC.game.npcList) return; seeded = true; BC.game.npcList().forEach(function (n) { if (n && n.name) USED[n.name] = n; }); }
  function hashOf(p) { return p._lh || (p._lh = hsh(Math.round((p.seed || 0) * 100003) + ':' + Math.round(p.x * 7) + ':' + Math.round(p.z * 7))); }
  function isFem(p) { return p.gym ? hashOf(p) % 2 === 0 : !!(p.look && p.look.skirt); }
  function ordinary(p) { var h = hashOf(p), L = isFem(p) ? GIRL : BOY;
    for (var i = 0; i < 600; i++) { var nm = L[(h + i * 7) % L.length] + ' ' + INIT[(Math.floor(h / 11) + i * 5) % INIT.length] + '.'; if (!USED[nm]) return nm; }
    return L[h % L.length] + ' ' + INIT[h % INIT.length] + '.'; }
  // (the name: the department's famous one where there is one left - v250's scheme - and otherwise an ordinary one, never the same twice)
  function wrapName() { if (baseName !== null || !BC.lifeName) return; baseName = BC.lifeName;
    BC.lifeName = function (p, k) { if (p._ln) return p.nm; seedUsed(); var nm = null; try { nm = baseName(p, k); } catch (e) { nm = null; }
      if (!nm || (USED[nm] && USED[nm] !== p)) nm = ordinary(p); USED[nm] = p; p.nm = nm; p.nmReal = true; p._ln = 1; return nm; }; }
  wrapName();
  function placeOf(p) { var z = BC.zoneAt ? BC.zoneAt(p.x, p.y, p.z) : null; if (z && z.dept) return z.dept.id; var w = W(); if (w && w.inFoot && !w.inFoot(p.x, p.z)) return 'outside'; return ''; }
  var SIXTH = { dpo: 1 };   // (Government & Politics is an A-level subject: the class in there is the sixth form)
  function classOf(id) { var h = hsh('class:' + id), yr = SIXTH[id] ? 13 + h % 2 : [8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 14][h % 12]; return { yr: yr, form: yr + 'ABCDEF'[(h >>> 4) % 6] }; }
  function yearName(yr) { return yr === 13 ? 'Lower Sixth' : yr === 14 ? 'Upper Sixth' : 'Year ' + yr; }
  BC.lifeInfo = function (p) {
    if (p._li) return p._li; var h = hashOf(p), yr, form;
    if (p.lesson) { var c = classOf(p.lesson); yr = c.yr; form = c.form; }
    else { var pl = placeOf(p), sc = p.look && p.look.scale ? p.look.scale / 0.69 : 0.88;
      yr = pl === 'sixth' ? 13 + h % 2 : Math.max(8, Math.min(14, 8 + Math.round((sc - 0.82) / 0.12 * 6))); form = yr + 'ABCDEF'[(h >>> 3) % 6]; }
    var town = TOWNL[(h >>> 5) % TOWNL.length], club = CLUBS[(h >>> 9) % CLUBS.length], club2 = CLUBS[(h >>> 14) % CLUBS.length];
    var first = (BC.lifeName ? BC.lifeName(p) : p.nm || '').split(' ')[0];
    p._li = { yr: yr, form: form, town: town, club: club, club2: club2 === club ? null : club2, first: first, fem: isFem(p),
      short: (yr >= 13 ? yearName(yr) : 'Year ' + yr) + ' · ' + form, long: yearName(yr) + ' · form ' + form + ' · from ' + town };
    return p._li; };

  // =====================================================================================================================================
  // 2. THE HISTORY PANELS (built with the wayfinding signs - js/signage.js calls BC.heritageSigns) and the whiteboards' homework
  // =====================================================================================================================================
  var VISITOR = [-45.0, -38.2, 0];   // (the visitors' foyer, west of the General Office: js/play.js placeStory)
  var PANELS = [
    { id: 'timeline', name: 'From 1608 to today', key: 'h_timeline', W: 3.4, at: VISITOR, style: 'navy', title: 'FROM 1608 TO TODAY', sub: 'Four hundred years of a school in Enniskillen',
      years: [['1608', 'ROYAL CHARTER'], ['c.1618', 'SCHOOL OPENS'], ['1661', 'INTO THE TOWN'], ['1778', 'PORTORA HILL'], ['1916', 'THE COLLEGIATE'], ['1931', 'COOPER CRESCENT'], ['2016', 'ONE SCHOOL'], ['2017', 'THE NEW BUILD']],
      read: '<p><b>1608</b> - King James I grants the charter for the Royal Schools of Ulster: Armagh, Cavan, Dungannon, Raphoe - and Enniskillen.</p>' +
        '<p><b>About 1618</b> - the Enniskillen school opens at Ballybalfour, near Lisnaskea.</p><p><b>1661</b> - it moves into Enniskillen itself.</p>' +
        '<p><b>1778</b> - up to Portora Hill, above the narrows where the River Erne runs into Lower Lough Erne. From now on it is Portora Royal School.</p>' +
        '<p><b>1916</b> - a girls’ school is founded in the town. In 1925 the county’s education committee takes it over, and it becomes Enniskillen Collegiate School.</p>' +
        '<p><b>1931</b> - the Collegiate moves into its building at Cooper Crescent, that October.</p>' +
        '<p><b>2016</b> - on 1 September Portora and the Collegiate become one school: Enniskillen Royal Grammar School, on both old sites at first.</p>' +
        '<p><b>2017</b> - the Portora site is chosen for the new building. The one you are standing in.</p>' },
    { id: 'merge', name: 'Two schools, one school', key: 'h_merge', W: 2.3, at: VISITOR, style: 'navy', title: 'TWO SCHOOLS · ONE SCHOOL', sub: '1 September 2016',
      lines: [['PORTORA ROYAL SCHOOL', 0.05, 'gold'], ['for boys · since 1608', 0.034, 'pale'], ['ENNISKILLEN COLLEGIATE', 0.05, 'gold'], ['for girls · since 1916', 0.034, 'pale'], ['ENNISKILLEN ROYAL GRAMMAR SCHOOL', 0.046, 'white']],
      read: '<p>Enniskillen Royal Grammar School began on <b>1 September 2016</b>, when two of the town’s grammar schools became one: <b>Portora Royal School</b>, for boys, and <b>Enniskillen Collegiate School</b>, for girls.</p>' +
        '<p>The plans were published in 2014 and approved by the Education Minister. Not everyone wanted the change - there was a challenge in the courts in 2016, which did not succeed - and the new school opened that September.</p>' +
        '<p>For its first years it worked from both old sites: Portora, on the hill, and the Collegiate’s building at Cooper Crescent. Then the Portora site was chosen for one new building for everyone.</p>' +
        '<p>The school’s crest shows Enniskillen Castle, with laurel leaves and a crown. Navy, red and gold are its colours.</p>' },
    { id: 'portora', name: 'Old Portorans', key: 'h_portora', W: 2.1, at: [-66.7, -60, 0], style: 'wood', title: 'OLD PORTORANS', sub: 'PORTORA ROYAL SCHOOL · 1608 - 2016',
      lines: [['OSCAR WILDE', 0.05, 'gold'], ['1864 - 1871', 0.032, 'gold'], ['SAMUEL BECKETT', 0.05, 'gold'], ['1920 - 1923', 0.032, 'gold'], ['HENRY FRANCIS LYTE', 0.05, 'gold'], ['OMNES HONORATE', 0.036, 'pale']],
      read: '<p><b>Oscar Wilde</b> was a pupil at Portora from 1864 to 1871, and won a scholarship from here to Trinity College Dublin. His name was taken off the school’s honours board in 1895, the year of his trial, and put back in the 1930s.</p>' +
        '<p><b>Samuel Beckett</b> came in 1920 and left in 1923. He played rugby and cricket for the school; in 1969 he won the Nobel Prize in Literature.</p>' +
        '<p><b>Henry Francis Lyte</b>, another old boy, wrote the hymn “Abide with Me”.</p>' +
        '<p>Portora’s motto was <i>Omnes Honorate</i> - “honour all”. For four hundred years its boys rowed on Lough Erne and played rugby on the fields above it.</p>' },
    { id: 'collegiate', name: 'Enniskillen Collegiate', key: 'h_coll', W: 2.0, at: [-66.7, -60, 0], style: 'cream', title: 'ENNISKILLEN COLLEGIATE', sub: '1916 - 2016',
      lines: [['COOPER CRESCENT', 0.046, 'navy'], ['from October 1931', 0.032, 'ink'], ['A HUNDRED YEARS', 0.046, 'navy'], ['of girls’ education in Enniskillen', 0.03, 'ink']],
      read: '<p>The Collegiate began in <b>1916</b> as a girls’ school in Enniskillen. In <b>1925</b> the county’s education committee took it over and it took the name Enniskillen Collegiate School.</p>' +
        '<p>In <b>October 1931</b> it moved into its own building at <b>Cooper Crescent</b>, and stayed there for eighty-five years.</p>' +
        '<p>By 2016 it had about five hundred pupils. That September its girls and Portora’s boys became one school - and for a while the Cooper Crescent building was one of its two sites.</p>' },
    { id: 'royal', name: 'The Royal Schools', key: 'h_royal', W: 2.0, at: [25.1, -74.4, 4.15], style: 'navy', title: 'THE ROYAL SCHOOLS', sub: 'King James I’s charter of 1608',
      lines: [['ARMAGH · CAVAN', 0.046, 'gold'], ['DUNGANNON · RAPHOE', 0.046, 'gold'], ['ENNISKILLEN', 0.056, 'white']],
      read: '<p>In <b>1608</b>, as the Plantation of Ulster began, King James I set up free schools by royal charter - the Royal Schools - in Armagh, Cavan, Dungannon, Raphoe and Enniskillen.</p>' +
        '<p>Enniskillen’s became Portora Royal School. In 2008 it marked four hundred years since the charter - its quatercentenary.</p>' +
        '<p>Several of the Royal Schools are still schools today. Enniskillen’s is part of this one.</p>' },
    { id: 'castle', name: 'Portora Castle', key: 'h_castle', W: 2.0, at: [25.1, -74.4, 4.15], style: 'stone', title: 'PORTORA CASTLE', sub: 'about 1613 · Sir William Cole',
      lines: [['A PLANTATION CASTLE', 0.044, 'navy'], ['on the narrows of the Erne', 0.03, 'ink'], ['a State Care monument', 0.03, 'ink']],
      read: '<p>The ruin at the foot of the hill is <b>Portora Castle</b>, built about <b>1613</b> for <b>Sir William Cole</b> during the Plantation: a three-storey house inside a walled bawn with four round towers.</p>' +
        '<p>It guards an old crossing, where the River Erne runs out into Lower Lough Erne. The Coles lived here before they moved to Florence Court.</p>' +
        '<p>Why is it a ruin? Partly because, in the 1800s, Portora boys who should have been in class blew a piece of it up with home-made gunpowder. A great storm in 1894 did the rest. (Please don’t.)</p>' +
        '<p>It is a State Care monument now - and, if the stories are true, THE GLITCH’s hiding place.</p>' },
    { id: 'erne', name: 'Rowing on the Erne', key: 'h_erne', W: 1.9, at: [-44, -120.1, -4.15], style: 'navy', title: 'ROWING ON THE ERNE', sub: 'and the Medallion XV',
      lines: [['THE BOAT CLUB', 0.046, 'gold'], ['on the shore of Lower Lough Erne', 0.03, 'pale'], ['RUGBY · ROWING', 0.046, 'white'], ['the school’s two biggest sports', 0.03, 'pale']],
      read: '<p>Rowing and rugby are the school’s biggest sports, as they were at Portora. The crews train from the boat club on the shore below the school, out on Lower Lough Erne - often before the sun is up.</p>' +
        '<p>The youngest rugby squads play for the Medallion Shield; the 1st XV for the Schools’ Cup. Samuel Beckett played for Portora in the 1920s.</p>' },
    { id: 'build', name: 'A new school on the hill', key: 'h_build', W: 2.0, at: VISITOR, style: 'cream', title: 'A NEW SCHOOL ON THE HILL', sub: 'the Portora site · chosen in 2017',
      lines: [['ONE BUILDING', 0.05, 'navy'], ['for everyone', 0.032, 'ink'], ['PORTORA HOUSE', 0.05, 'navy'], ['the old school, kept', 0.032, 'ink']],
      read: '<p>A new building for the new school was announced before the two schools had even joined. In January 2017 the <b>Portora site</b> was chosen for it - on the hill above the lough, where Portora had been since 1778.</p>' +
        '<p>The new building wraps round Portora House, the old school, which is kept and used. Classrooms, labs, the sports hall and the dining hall are all under one roof now, and everyone - who used to be at Portora or at Cooper Crescent - comes in through the same front door.</p>' }
  ];
  BC.HERITAGE = [];
  var STYLE = {
    navy: { bg: '#14213d', band: '#b3202a', frame: '#c9a227', title: '#ffffff', sub: '#d9c27a', gold: '#e5c35a', pale: '#b9c6d8', white: '#ffffff', ink: '#d0d8e4', navy: '#e5c35a' },
    wood: { bg: '#3b2414', band: '#2a1a0e', frame: '#c9a227', title: '#e5c35a', sub: '#d9c27a', gold: '#e5c35a', pale: '#cdb88a', white: '#f3e6c4', ink: '#e5c35a', navy: '#e5c35a' },
    cream: { bg: '#f1ead8', band: '#14213d', frame: '#14213d', title: '#ffffff', sub: '#e5c35a', gold: '#9b7a1d', pale: '#5a6470', white: '#14213d', ink: '#3a4350', navy: '#14213d' },
    stone: { bg: '#d8d4c8', band: '#4a5346', frame: '#4a5346', title: '#ffffff', sub: '#e9e4d2', gold: '#6d5a1c', pale: '#4d5560', white: '#1f2a33', ink: '#3a4350', navy: '#24323e' } };
  var SERIF = 'Georgia, "Times New Roman", "DejaVu Serif", serif';
  var HAND = '"Segoe Print", "Bradley Hand", "Comic Sans MS", "Chalkboard SE", "Comic Neue", cursive';

  BC.heritageSigns = function (H) {
    var hex = H.hex, MT = H.MT, P = H.P, M4 = H.M4, FB = H.FB, PM = MT.paint, LIST = [], made = 0, t0 = performance.now();
    // (v262: never on the visitor foyer's north wall - the notice boards, the wardrobe mirror and the kiosk stand there: js/play.js -
    //  and never on a wall face with another wall in front of it, a lining or a pier: the whole board clear for 60 cm out)
    function kept(f, p) { return Math.abs(f.y) < 0.3 && p[0] > -53.2 && p[0] < -41.8 && Math.abs(p[1] + 42.74) < 0.6; }
    function open(f, p, Wd) { for (var u = -Wd / 2 - 0.05; u <= Wd / 2 + 0.051; u += 0.2) for (var d = 0.03; d <= 0.62; d += 0.08) { var x = p[0] + f.n[0] * d + f.n[1] * u, z = p[1] + f.n[1] * d - f.n[0] * u;
        if (H.solidAt(x, z, f.y + 0.9, f.y + 2.3, 0, [1, 2, 6])) return false; } return true; }
    PANELS.forEach(function (sp) {
      var a = sp.at, got = [];
      [5, 9, 14, 20, 28].some(function (r) { H.wallSpots(sp.W, 1.6, 2.2, LIST, function (f, p) { return Math.abs(f.y - a[2]) < 0.3 && Math.hypot(p[0] - a[0], p[1] - a[1]) < r && !kept(f, p) && open(f, p, sp.W); }, 1);
        var q = LIST[LIST.length - 1]; if (q && !q.sp) { q.sp = sp; got.push(q); return true; } return false; });
      if (!got.length) { if (window.console) console.warn('heritage: no wall for', sp.id); return; }
      build(got[0], sp); made++; });
    function build(o, sp) {
      var S = STYLE[sp.style], n = o.n, p = [o.x, o.z], y = o.y, Wd = sp.W, ry = H.ryOf(o.u), y0 = y + 0.95, y1 = y + 2.25, mid = (y0 + y1) / 2, D = 0.03;
      var c = H.out(p, n, D / 2 + 0.004), face = H.out(p, n, D + 0.004);
      H.box(c[0], mid, c[1], ry, Wd, y1 - y0, D, hex(S.bg), PM, true);
      // (the frame, standing proud of the board)
      var fr = hex(S.frame, 0.05), fc = H.out(p, n, D / 2 + 0.012);
      H.box(fc[0], y1 + 0.02, fc[1], ry, Wd + 0.08, 0.04, D + 0.016, fr, MT.metal, true); H.box(fc[0], y0 - 0.02, fc[1], ry, Wd + 0.08, 0.04, D + 0.016, fr, MT.metal, true);
      [-1, 1].forEach(function (s) { var e = H.along(fc, n, s * (Wd / 2 + 0.02)); H.box(e[0], mid, e[1], ry, 0.04, y1 - y0, D + 0.016, fr, MT.metal, true); });
      // (the head: a band with the title)
      var hb = H.out(p, n, D + 0.008); H.quad(FB, hb, n[1], -n[0], Wd, 0.25, y1 - 0.25, hex(S.band), PM, n[0], n[1]);
      H.text(FB, sp.title, face, n, y1 - 0.17, 0.085, hex(S.title, 0.08), { res: 40, fam: SERIF, maxW: Wd - 0.2, dz: 0.018 });
      if (sp.sub) H.text(FB, sp.sub, face, n, y1 - 0.34, 0.038, hex(S.sub), { res: 30, fam: SERIF, wt: 'italic', maxW: Wd - 0.2, dz: 0.018 });
      if (sp.years) {   // the timeline: a gold rule with a dot at each date, the year over it, what happened under it
        var gl = hex('#e5c35a', 0.08), L = Wd - 0.5, ly = y0 + 0.5, nY = sp.years.length;
        H.quad(FB, H.out(p, n, D + 0.008), n[1], -n[0], L + 0.1, 0.022, ly, gl, MT.metal, n[0], n[1]);
        sp.years.forEach(function (yv, i) { var u = -L / 2 + i * L / (nY - 1), q = H.along(face, n, u), q2 = H.out(q, n, 0.01);
          FB.add(P.cyl(14, 1, 1, true), M4.trs(q2[0], ly + 0.011, q2[1], ry, 0.07, 0.016, 0.07, Math.PI / 2), gl, MT.metal);
          H.text(FB, yv[0], q, n, ly + 0.09, 0.06, hex(i >= 6 ? '#ffffff' : S.gold, 0.06), { res: 34, fam: SERIF, maxW: L / (nY - 1) - 0.02, dz: 0.012 });
          var w = yv[1].split(' '), l1 = w.length > 1 ? w.slice(0, Math.ceil(w.length / 2)).join(' ') : w[0], l2 = w.length > 1 ? w.slice(Math.ceil(w.length / 2)).join(' ') : '';
          H.text(FB, l1, q, n, ly - 0.09, 0.026, hex(S.pale), { res: 24, maxW: L / (nY - 1) - 0.03, dz: 0.012 }); if (l2) H.text(FB, l2, q, n, ly - 0.135, 0.026, hex(S.pale), { res: 24, maxW: L / (nY - 1) - 0.03, dz: 0.012 }); });
        H.text(FB, 'Enniskillen Royal Grammar School', face, n, y0 + 0.09, 0.03, hex(S.sub), { res: 26, fam: SERIF, wt: 'italic', dz: 0.012 }); }
      if (sp.lines) { var yy = y1 - 0.44; sp.lines.forEach(function (ln) { yy -= ln[1] * 1.35; H.text(FB, ln[0], face, n, yy, ln[1], hex(S[ln[2]] || S.ink, ln[2] === 'gold' ? 0.06 : 0), { res: ln[1] > 0.04 ? 34 : 26, fam: ln[1] > 0.04 ? SERIF : undefined, wt: ln[1] > 0.04 ? 'bold' : '600', maxW: Wd - 0.3, dz: 0.012 }); yy -= ln[1] * 0.75; });
        H.text(FB, '- read the full story -', face, n, y0 + 0.08, 0.026, hex(S.pale), { res: 24, wt: 'italic', dz: 0.012 }); }
      // (a little picture for some: the castle's outline, crossed oars, the two crests' colours)
      if (sp.id === 'castle') { var cc = H.along(face, n, Wd / 2 - 0.32), cy = y0 + 0.2, ccol = hex(S.navy);
        [[0, 0.32, 0.38, 0.22], [-0.17, 0.42, 0.08, 0.1], [0.17, 0.42, 0.08, 0.1]].forEach(function (b) { var q = H.out(H.along(cc, n, b[0]), n, 0.008); H.quad(FB, q, n[1], -n[0], b[2], b[3] + 0.18, cy + b[1] - 0.3, ccol, PM, n[0], n[1]); });
        for (var k = 0; k < 4; k++) { var q = H.out(H.along(cc, n, -0.15 + k * 0.1), n, 0.008); H.quad(FB, q, n[1], -n[0], 0.05, 0.05, cy + 0.24, ccol, PM, n[0], n[1]); } }
      if (sp.id === 'erne') { var oc = H.out(H.along(face, n, Wd / 2 - 0.32), n, 0.012), ocol = hex('#1f5fa8'), Ux = Math.cos(ry), Uz = -Math.sin(ry);   // (two crossed oars: blue blades, white shafts)
        [-0.6, 0.6].forEach(function (rz) { FB.add(P.box(), M4.trs(oc[0], y0 + 0.34, oc[1], ry, 0.5, 0.018, 0.012, 0, rz), hex('#f2f2ee'), PM);
          var e = 0.27, bx = oc[0] + Ux * Math.cos(rz) * e, bz = oc[1] + Uz * Math.cos(rz) * e, by = y0 + 0.34 + Math.sin(rz) * e;
          FB.add(P.box(), M4.trs(bx, by, bz, ry, 0.12, 0.05, 0.014, 0, rz), ocol, PM); }); }
      if (sp.id === 'merge') { [['#14213d', -0.55], ['#b3202a', 0], ['#e5c35a', 0.55]].forEach(function (cq) { var q = H.out(H.along(face, n, cq[1]), n, 0.008); H.quad(FB, q, n[1], -n[0], 0.5, 0.03, y0 + 0.14, hex(cq[0], 0.04), PM, n[0], n[1]); }); }
      var front = H.out(p, n, 1.15);
      BC.HERITAGE.push({ id: sp.id, name: sp.name, key: sp.key, x: o.x, z: o.z, y: y, n: [n[0], n[1]], fx: front[0], fz: front[1], title: sp.title, read: sp.read, W: Wd });
      H.stat.heritage = (H.stat.heritage || 0) + 1; }
    // ---- the whiteboards: homework on one, the date and the lesson's aim on the other ----
    var WB = BC.WBOARDS || [], byRoom = {}, nwb = 0, DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    var now = new Date(), dd = now.getDate(), th = (dd % 10 === 1 && dd !== 11) ? 'st' : (dd % 10 === 2 && dd !== 12) ? 'nd' : (dd % 10 === 3 && dd !== 13) ? 'rd' : 'th', DATE = DAYS[now.getDay()] + ' ' + dd + th + ' ' + MON[now.getMonth()];
    WB.forEach(function (b) { var k = b.room + '@' + Math.round(b.x / 6) + ',' + Math.round(b.z / 6) + ',' + Math.round(b.y); (byRoom[k] = byRoom[k] || []).push(b); });
    Object.keys(byRoom).forEach(function (k) { var L = byRoom[k], subj = subjectOf(L[0].room), h = hsh(k), hw = pk(HW[subj] || HW.gen, h), li = pk(LI[subj] || LI.gen, h >>> 3);
      L.forEach(function (b, i) { var n = b.n, c = [b.x, b.z], left = H.along(c, n, -0.57), BLUE = hex('#1f4fbf'), BLK = hex('#23262b'), RED = hex('#c0392b'), GRN = hex('#1e7d46'), o2 = { res: 30, fam: HAND, wt: 'bold', align: 'l', maxW: 1.14, dz: 0.012 };
        if (i % 2 === 0) { H.text(FB, 'Homework', left, n, b.y + 1.9, 0.075, BLUE, o2); H.quad(FB, H.out(H.along(left, n, 0.24), n, 0.012), n[1], -n[0], 0.48, 0.012, b.y + 1.875, BLUE, PM, n[0], n[1]);
          hw.forEach(function (ln, j) { if (ln) H.text(FB, ln, left, n, b.y + 1.72 - j * 0.15, 0.052, j === 2 ? RED : BLK, o2); }); }
        else { H.text(FB, DATE, left, n, b.y + 1.92, 0.058, BLK, o2); H.text(FB, li[0], left, n, b.y + 1.74, 0.05, GRN, o2); if (li[1]) H.text(FB, li[1], left, n, b.y + 1.6, 0.05, GRN, o2); if (li[2]) H.text(FB, li[2], left, n, b.y + 1.42, 0.044, BLUE, o2); }
        nwb++; }); });
    // ---- the corridor notice boards: what's on this week, on each of the pinned-up papers ----
    var nnb = 0, INKN = hex('#1b2633'), REDN = hex('#b3202a');
    (BC.DRESS || []).forEach(function (q, bi) { if (q.k !== 'board') return; var n = [q.nx, q.nz], A = [q.ux, q.uz], b0 = [q.wx + n[0] * 0.03, q.wz + n[1] * 0.03];
      for (var pq = 0; pq < 5; pq++) { var u2 = -q.len / 2 + 0.2 + (pq % 3) * (q.len - 0.4) / 2, v2 = pq < 3 ? 1.62 : 1.22, c = [b0[0] + A[0] * u2 + n[0] * 0.02, b0[1] + A[1] * u2 + n[1] * 0.02];
        var P2 = NOTICE[(bi * 5 + pq * 7 + (bi >> 2)) % NOTICE.length], o3 = { res: 26, maxW: 0.2, dz: 0.012 };
        H.text(FB, P2[0], c, n, q.y + v2 + 0.2, 0.028, pq % 2 ? REDN : INKN, o3); H.text(FB, P2[1], c, n, q.y + v2 + 0.14, 0.017, INKN, { res: 22, wt: '600', maxW: 0.2, dz: 0.012 });
        if (P2[2]) H.text(FB, P2[2], c, n, q.y + v2 + 0.1, 0.017, INKN, { res: 22, wt: '600', maxW: 0.2, dz: 0.012 }); nnb++; } });
    H.stat.whiteboards = nwb; H.stat.notices = nnb; BC.__heritage = { panels: made, of: PANELS.length, boards: nwb, notices: nnb, ms: Math.round(performance.now() - t0) };
    if (window.console) console.log('heritage', JSON.stringify(BC.__heritage));
  };
  var NOTICE = [['CODING CLUB', 'Wednesday lunch', 'ICT rooms'], ['ROWING', '6am · Boat Club', 'all welcome'], ['DRAMA', 'Auditions Thursday', 'Hall · 3.30'], ['CHESS CLUB', 'Tuesday lunch', 'Library'],
    ['ORCHESTRA', 'Friday 3.30', 'Music rooms'], ['MEDALLION XV', 'Training Tue + Thu', 'top pitch'], ['HOCKEY', 'Trials Monday', 'bring a gumshield'], ['NETBALL', 'Thursday', 'Sports Hall'],
    ['DEBATING', 'This House would', 'ban homework'], ['CTF TEAM', 'Hack the flags', 'ask Mr Butler'], ['ECO-SCHOOLS', 'Switch it off!', 'lights + screens'], ['DofE BRONZE', 'Expedition kit list', 'see Mr Hodgson'],
    ['WINTER CONCERT', 'Thursday 7pm', 'Hall'], ['CHRISTMAS FAIR', 'Young Enterprise', 'candles + cards'], ['LOST', 'one PE bag (blue)', 'General Office'], ['CHOIR', 'Monday lunch', 'all voices'],
    ['ART CLUB', 'Wednesday 3.30', 'Art rooms'], ['CROSS COUNTRY', 'Towpath run', 'Tuesday'], ['SCHOOL COUNCIL', 'Have your say', 'reps wanted'], ['BOOK CLUB', 'Friday lunch', 'Library'],
    ['OMNES HONORATE', 'honour all', ''], ['MOCK EXAMS', 'start in January', 'revise now!'], ['ROBOTICS', 'Thursday 3.30', 'T&D block'], ['CYBER SAFETY', 'Think before', 'you click'],
    ['BADMINTON', 'Friday 3.30', 'Sports Hall'], ['JAZZ BAND', 'Tuesday 3.30', 'Music rooms'], ['SCHOOL MAGAZINE', 'Writers wanted', 'Library'], ['FIRST AID', 'Learn CPR', 'Wednesday'],
    ['SCRIPTURE UNION', 'Friday lunch', 'all welcome'], ['HISTORY SOCIETY', 'Portora Castle walk', 'Saturday'], ['PHOTO COMP', 'Theme: the Erne', 'closes Friday'], ['STEM CLUB', 'Build a bridge', 'Thursday'],
    ['FRENCH CINEMA', 'Wednesday 3.30', 'popcorn provided'], ['BUSES', 'Late bus 4.30', 'Lisnaskea · Kesh'], ['READING WEEK', 'Drop everything', 'and read'], ['CHARITY NON-UNIFORM', 'Friday · £1', '']];
  function subjectOf(room) { room = room || '';
    var M = [[/math/i, 'maths'], [/english|drama|library/i, 'english'], [/physic/i, 'physics'], [/chem/i, 'chem'], [/bio/i, 'bio'], [/science|lab/i, 'sci'], [/hist/i, 'hist'], [/geog/i, 'geog'],
      [/lang|french|spanish|german|irish/i, 'lang'], [/ict|comput|digital|systems/i, 'dt'], [/business|econ/i, 'bus'], [/art|2d|3d|ceramic|photo/i, 'art'], [/music|keyboard/i, 'music'],
      [/manufact|design|tech|t&d|workshop/i, 'td'], [/food|home ec|nutrition|kitchen/i, 'he'], [/pe |sport|^pe/i, 'pe'], [/relig|re /i, 're']];
    for (var i = 0; i < M.length; i++) if (M[i][0].test(room)) return M[i][1]; return 'gen'; }
  var HW = {
    maths: [['Ex 7C  Q1 - 12', 'Due: Thursday', 'Show ALL working!'], ['p.84  Q3 - 9 (odd)', 'Due: next lesson', 'Calculators allowed'], ['Fractions sheet', 'Due: Monday', 'Test on Friday!'], ['Revise: angles', 'Test: Wednesday', 'Bring a protractor']],
    english: [['Read ch. 4 and 5', 'Due: Wednesday', 'Bring your novel!'], ['PEE paragraph: setting', 'Due: Friday', 'Use 2 quotes'], ['Spelling list 9', 'Test: Tuesday', ''], ['Poem: annotate it', 'Due: Monday', 'Imagery + tone']],
    physics: [['V = I x R questions', 'Due: Tuesday', 'Units!'], ['Revise: forces', 'Test: Friday', ''], ['p.56  Q1 - 8', 'Due: Thursday', 'Show the formula']],
    chem: [['Balance the equations', 'Due: Friday', 'Check the charges'], ['Write up: titration', 'Due: Monday', 'Goggles on in labs!'], ['Learn: first 20 elements', 'Test: Wednesday', '']],
    bio: [['Label the cell', 'Due: Thursday', 'Nucleus, membrane...'], ['Write up: osmosis', 'Due: Tuesday', 'Graph in pencil'], ['Revise: digestion', 'Test: Friday', '']],
    sci: [['Write up the practical', 'Due: Thursday', 'Graph in pencil'], ['p.112  Q1 - 6', 'Due: Friday', '']],
    hist: [['Plantation of Ulster:', 'sources Q1 - 4', 'Due: Wednesday'], ['Essay plan: 1608', 'Due: Friday', 'See the foyer timeline!'], ['Revise: the Normans', 'Test: Monday', '']],
    geog: [['Lough Erne case study', 'Due: Monday', 'Map + 3 facts'], ['Rivers: label the diagram', 'Due: Thursday', ''], ['Weather diary: 1 week', 'Due: next Friday', '']],
    lang: [['Vocab p.40 - learn it', 'Test: Thursday', 'Apprenez!'], ['80 words: mon week-end', 'Due: Monday', ''], ['Foclóir: an scoil', 'Due: Wednesday', 'Learn 15 words'], ['Verbs: ser / estar', 'Due: Friday', '']],
    dt: [['Python: finish the quiz', 'Due: Friday', 'Save to your drive!'], ['Binary worksheet', 'Due: Tuesday', 'Check with denary'], ['CTF practice: 3 flags', 'Due: next week', 'No sharing flags!'], ['Revise: CPU + memory', 'Test: Thursday', '']],
    bus: [['Case study: USP', 'Due: Wednesday', ''], ['Break-even questions', 'Due: Friday', 'Draw the graph']],
    art: [['Sketchbook: 3 studies', 'Due: Friday', 'Tone + texture'], ['Artist research page', 'Due: Monday', '']],
    music: [['Practise your part', 'Concert: Thursday', 'Bring your instrument'], ['Rhythm sheet 3', 'Due: Tuesday', '']],
    td: [['Design sheet: 4 ideas', 'Due: Monday', 'Annotate!'], ['Finish the clock face', 'Due: next lesson', 'Goggles!']],
    he: [['Bring ingredients:', 'scones (see list)', 'Thursday'], ['Food diary: 3 days', 'Due: Monday', '']],
    pe: [['Kit: Thursday', 'Bleep test next week', ''], ['Fitness log', 'Due: Friday', '']],
    re: [['Read: the Good Samaritan', 'Due: Wednesday', '']],
    gen: [['Revise for Friday', 'Test: Friday', ''], ['Finish the worksheet', 'Due: next lesson', '']] };
  var LI = {
    maths: [['L.I. to add fractions', 'with different denominators', 'Key word: common'], ['L.I. to find the area', 'of a triangle', '½ x b x h']],
    english: [['L.I. to analyse how a writer', 'creates a setting', 'Key words: imagery, tone']],
    physics: [['L.I. to use V = I x R', '', 'Key words: current, voltage']], chem: [['L.I. to balance an equation', '', 'Key word: conservation']],
    bio: [['L.I. to explain osmosis', '', 'Key words: membrane, water']], sci: [['L.I. to plan a fair test', '', 'Key word: variable']],
    hist: [['L.I. to explain why the', 'Royal Schools were set up', 'Key words: Plantation, charter']], geog: [['L.I. to describe the', 'course of a river', 'Key words: source, mouth']],
    lang: [['L.I. to talk about', 'my school', 'Vocab p.40']], dt: [['L.I. to convert binary', 'to denary', '128 64 32 16 8 4 2 1']],
    bus: [['L.I. to explain a USP', '', '']], art: [['L.I. to show tone', 'with pencil', '']], music: [['L.I. to read', 'and clap rhythms', '']],
    td: [['L.I. to use the coping saw', 'safely', 'Goggles ON']], he: [['L.I. to make scones', '', 'Wash your hands!']], pe: [['L.I. to warm up properly', '', '']],
    re: [['L.I. to explain a parable', '', '']], gen: [['L.I. to revise', 'for the test', '']] };

  // =====================================================================================================================================
  // 3. WHAT THEY TALK ABOUT. Lines: [who, text] - a and b are the two pupils, t the teacher (in a lesson), p and q pupils in the lesson.
  //    {a} {b} their first names, {aT} {bT} their towns, {aC} {bC} their clubs, {aY} {bY} their years, {T:id} a teacher, {t} the lesson's
  //    teacher, {p} {q} pupils in it, {day} a day later this week. at: where (any, corridor, dining, outside, gym, sixth, or a department);
  //    ch: [from, to] the story's chapter; yr: [from, to] the first speaker's year.
  // =====================================================================================================================================
  var C = [
    // ---- homework ----
    { at: ['any'], l: [['a', 'Did you get the maths homework done?'], ['b', 'Exercise 7C? I did half, then my brain left the building.'], ['a', '{T:dot} said it’s due tomorrow, not {day}.'], ['b', '…Library at lunch, then.']] },
    { at: ['any'], l: [['a', 'What was the French homework?'], ['b', 'Learn the vocab on page forty. Test on {day}.'], ['a', 'Is that the one with all the food words?'], ['b', 'Yep. I know “croissant”. That’s it.']] },
    { at: ['any'], l: [['a', 'I left my Digital Tech homework on the bus.'], ['b', '{a}, it was a Python program. It’s saved in your drive.'], ['a', '…Oh. So it’s not on the bus.'], ['b', 'It is not on the bus.']] },
    { at: ['any'], l: [['a', 'Have you started the History essay?'], ['b', 'The Plantation one? Yeah. Did you know Portora Castle was built back then? About 1613.'], ['a', 'You can see it from the top corridor.'], ['b', 'That’s my essay’s whole introduction.']] },
    { at: ['any'], l: [['a', 'Did your mum sign your homework diary?'], ['b', 'In the car. At the lights. In about two seconds.'], ['a', 'Mine just wrote “seen”.']] },
    { at: ['any', 'science'], l: [['a', 'I’ve to write up the titration.'], ['b', 'Mine went pink, then purple, then {T:mag} said “well, that’s not right”.'], ['a', 'At least yours changed colour.']] },
    { at: ['any'], l: [['a', 'English homework is two chapters of the novel.'], ['b', 'Two chapters? I haven’t finished the first two chapters.'], ['a', 'That was last week’s.'], ['b', 'I know.']] },
    { at: ['any'], yr: [11, 12], l: [['a', 'GCSEs are in May.'], ['b', 'I’ve made a revision timetable. Colour-coded.'], ['a', 'How much have you revised?'], ['b', 'I said I made a timetable.']] },
    { at: ['any', 'dt'], l: [['a', 'We’re doing binary in Digital Technology. I can count to thirty-one on one hand.'], ['b', 'Go on then.'], ['a', '…Not in public.']] },
    { at: ['any', 'dt'], l: [['a', '{T:mrb} says if we finish the coding task we can do the CTF practice.'], ['b', 'Capture the flag? With actual flags?'], ['a', 'With hidden passwords. You hack them. Legally.'], ['b', 'Class.']] },
    { at: ['any'], l: [['a', 'What’s due {day}?'], ['b', 'Geography, the Lough Erne case study. Map and three facts.'], ['a', 'Fact one: it’s wet.'], ['b', 'That’s not going to get you a level seven, {a}.']] },
    { at: ['any'], l: [['a', 'I did my Irish homework on the bus from {aT}.'], ['b', 'Is that why it looks like an earthquake wrote it?'], ['a', 'The road’s bumpy!']] },
    { at: ['any', 'maths'], l: [['a', 'How do you add fractions with different bottoms?'], ['b', 'Denominators.'], ['a', 'Denominators. How?'], ['b', 'Make them the same. Common denominator. It was on the board for the whole lesson, {a}.']] },
    { at: ['any'], l: [['a', 'Is there homework in Music?'], ['b', 'Practise your part for the concert.'], ['a', 'I play the triangle.'], ['b', 'Then practise your ding.']] },
    { at: ['any'], l: [['a', 'Science test {day}.'], ['b', 'Which bit?'], ['a', 'All of it, I think.'], ['b', 'Brilliant. Love that for us.']] },
    { at: ['any', 'hum'], l: [['a', 'Why did King James set up the Royal Schools?'], ['b', 'For the Plantation. 1608. Armagh, Cavan, Dungannon, Raphoe and here.'], ['a', 'How do you know that?'], ['b', 'It’s on the timeline in the foyer. I read it while I waited for my late slip.']] },
    { at: ['any'], l: [['a', 'Can I copy your Spanish?'], ['b', 'No. But I’ll explain it.'], ['a', 'That’s worse.']] },
    { at: ['any'], yr: [13, 14], l: [['a', 'My personal statement is due {day}.'], ['b', 'What have you got?'], ['a', '“I have always been passionate about…” and then nothing.'], ['b', 'Passionate about what?'], ['a', 'That’s the bit I’m stuck on.']] },
    { at: ['any'], yr: [8, 9], l: [['a', 'Is homework always this much?'], ['b', 'My brother’s in Year 12. He says this is the easy bit.'], ['a', 'Don’t tell me that.']] },
    // ---- tests and teachers ----
    { at: ['any'], l: [['a', '{T:hogg} brought a skeleton into Biology.'], ['b', 'A real one?'], ['a', 'Plastic. I think. It’s called Gerald.']] },
    { at: ['any'], l: [['a', '{T:mrb} turned up in a cloak again.'], ['b', 'And the staff. With the light on the top.'], ['a', 'He says it’s for “wireless networking”.']] },
    { at: ['any', 'pe'], l: [['a', 'Bleep test on {day}.'], ['b', '{T:dojo} says it builds character.'], ['a', 'I have enough character.']] },
    { at: ['any'], l: [['a', '{T:loop} gave us a surprise test.'], ['b', 'Was it a surprise?'], ['a', 'She told us on Monday.'], ['b', 'So… not a surprise.'], ['a', 'It was to me.']] },
    { at: ['any'], l: [['a', '{T:morse} only speaks French in her lessons now.'], ['b', 'All of it?'], ['a', 'Even “put your chewing gum in the bin”.']] },
    { at: ['any'], l: [['a', '{T:mag} said the fume cupboard isn’t a microwave.'], ['b', 'Who tried to heat their soup in it?'], ['a', 'I’m not saying.']] },
    { at: ['any'], l: [['a', '{T:tcp} read the poem out with all the voices.'], ['b', 'He did the seagull, didn’t he?'], ['a', 'He did the seagull.']] },
    { at: ['any'], l: [['a', 'What did you get in the maths test?'], ['b', 'Don’t want to talk about it.'], ['a', 'Same.'], ['b', 'Chips at lunch?'], ['a', 'Chips at lunch.']] },
    { at: ['any'], l: [['a', '{T:ohm} let us use the laser cutter.'], ['b', 'What did you make?'], ['a', 'A keyring with my name on it. Spelt wrong. Permanently.']] },
    { at: ['any'], l: [['a', 'Have you seen {T:hue}’s new display?'], ['b', 'The one outside the art rooms? It’s class.'], ['a', 'Mine’s the one with the purple cow.'], ['b', 'That’s a horse, {a}.'], ['a', 'It was a horse.']] },
    { at: ['any'], l: [['a', '{T:judge} says history is just data with feelings.'], ['b', 'Is that why she keeps making us check our sources?'], ['a', 'And why she hates Wikipedia without a citation.']] },
    // ---- clubs, sport, the week ----
    { at: ['any', 'outside'], l: [['a', 'Rowing at six tomorrow.'], ['b', 'Six in the MORNING?'], ['a', 'The lough’s like glass that early. And it’s freezing.'], ['b', 'You’re selling it badly.']] },
    { at: ['any', 'outside', 'pe'], l: [['a', 'Medallion match on {day}.'], ['b', 'Who are we playing?'], ['a', 'Doesn’t matter. Coach says we’re running till they stop.']] },
    { at: ['any'], l: [['a', 'Are you going to coding club?'], ['b', 'Is it the one with the robots?'], ['a', 'Robots, and a cyber security challenge.'], ['b', 'I’m in.']] },
    { at: ['any'], l: [['a', 'Drama auditions are on {day}.'], ['b', 'What’s the play?'], ['a', 'They won’t say. Something with a lot of shouting.'], ['b', 'I’m good at shouting.']] },
    { at: ['any'], l: [['a', 'I’m in {aC}, you know.'], ['b', 'Since when?'], ['a', 'Since Tuesday. It’s been a big week.']] },
    { at: ['any'], l: [['a', 'Are you doing Duke of Edinburgh?'], ['b', 'Bronze. The expedition’s in the rain.'], ['a', 'It’s Fermanagh. Everything’s in the rain.']] },
    { at: ['any'], l: [['a', 'Hockey was class today.'], ['b', 'Did you score?'], ['a', 'I touched the ball twice. Once on purpose.']] },
    { at: ['any'], l: [['a', 'Chess club’s got a tournament.'], ['b', 'Are you any good?'], ['a', 'I lost to the computer on “beginner”.'], ['b', 'So that’s a no.']] },
    { at: ['any'], l: [['a', 'Young Enterprise is selling candles at the Christmas fair.'], ['b', 'What do they smell of?'], ['a', '“School dinners”. As a joke. Nobody’s buying them.']] },
    { at: ['any'], l: [['a', 'Orchestra practice ran over.'], ['b', 'Again?'], ['a', 'The trumpets came in a bar early. Four times.']] },
    // ---- getting here ----
    { at: ['any'], l: [['a', 'The bus from {aT} was late again.'], ['b', 'How late?'], ['a', 'Late enough that I saw the whole sunrise. Over the lough. Twice.']] },
    { at: ['any'], l: [['a', 'Where do you live?'], ['b', '{bT}. You?'], ['a', '{aT}.'], ['b', 'So we both get up at stupid o’clock.']] },
    { at: ['any', 'outside'], l: [['a', 'My granny drives me from {aT}.'], ['b', 'Does she drive fast?'], ['a', 'She thinks forty is reckless.']] },
    // ---- lunch ----
    { at: ['dining'], l: [['a', 'Curry on Thursdays.'], ['b', 'Best day of the week.'], ['a', 'Is it Thursday?'], ['b', 'It is not Thursday.']] },
    { at: ['dining'], l: [['a', 'Are you eating that?'], ['b', 'Yes.'], ['a', 'All of it?'], ['b', 'Yes, {a}.']] },
    { at: ['dining'], l: [['a', 'The chip queue went round the hall.'], ['b', 'Worth it?'], ['a', 'Every minute.']] },
    { at: ['dining'], l: [['a', 'My granda says Portora had their dinners in a dining hall older than the whole of this building.'], ['b', 'Did it have chips?'], ['a', 'He says it had “character”.'], ['b', 'So no chips.']] },
    { at: ['dining'], l: [['a', 'Who took the last cookie?'], ['b', 'Not me.'], ['a', 'You’ve crumbs on your tie, {b}.']] },
    { at: ['dining'], l: [['a', 'Pasta bake today.'], ['b', 'Is it the good pasta bake or the other pasta bake?'], ['a', 'Only one way to find out.']] },
    { at: ['dining'], l: [['a', 'I’ve been saving these seats since period three.'], ['b', 'How?'], ['a', 'Coat on one, bag on the other, and a very stern look.']] },
    // ---- the two old schools, and the new one ----
    { at: ['any'], l: [['a', 'My mum went to the Collegiate.'], ['b', 'My granda went to Portora. He says it was all boys then.'], ['a', 'And now it’s all of us. Since 2016.']] },
    { at: ['any'], l: [['a', 'My cousin started when the school was still on two sites.'], ['b', 'Two?'], ['a', 'Portora up here, and the old Collegiate at Cooper Crescent. Everybody’s in the one building now.']] },
    { at: ['any'], l: [['a', 'Not everybody wanted the two schools to join, you know.'], ['b', 'Really?'], ['a', 'There was even a court case. My dad says people felt strongly about it, both ways.'], ['b', 'And it happened anyway?'], ['a', '1 September 2016.']] },
    { at: ['any', 'hum', 'library'], l: [['a', 'Portora’s one of the Royal Schools. King James started them in 1608.'], ['b', 'So the school’s over four hundred years old?'], ['a', 'Older than the castle at the bottom of the hill. Well - about the same.']] },
    { at: ['any'], l: [['a', 'Did you know Portora didn’t start here?'], ['b', 'Where then?'], ['a', 'Near Lisnaskea. Then into the town in 1661, and up the hill in 1778.'], ['b', 'I’m from {bT}. Close enough.']] },
    { at: ['any', 'english', 'library'], l: [['a', 'Oscar Wilde went to school here. Well, to Portora.'], ['b', 'The Importance of Being Earnest Oscar Wilde?'], ['a', 'That one. 1864 to 1871. His name was taken off the honours board once.'], ['b', 'Is it back on?'], ['a', 'They put it back in the 1930s.']] },
    { at: ['any', 'english', 'library'], l: [['a', 'Samuel Beckett went to Portora too.'], ['b', 'Waiting for Godot?'], ['a', 'Yep. He played rugby and cricket here, and won the Nobel Prize.'], ['b', 'Waiting for Godot. Like waiting for the {bT} bus.']] },
    { at: ['any', 'music'], l: [['a', 'Do you know “Abide with Me”?'], ['b', 'The one they sing before the FA Cup final?'], ['a', 'The man who wrote it went to Portora. Henry Francis Lyte.'], ['b', 'No way.']] },
    { at: ['any', 'outside', 'science'], l: [['a', 'Do you know why Portora Castle’s half fallen down?'], ['b', 'Old age?'], ['a', 'Portora boys skipped class and made gunpowder. And blew a bit of it up.'], ['b', 'That’s a terrible idea.'], ['a', '{T:mag} says if anyone tries it again she’ll make them write it up. In full.']] },
    { at: ['any', 'outside'], l: [['a', 'Who built Portora Castle?'], ['b', 'Sir William Cole. About 1613. The Coles ended up at Florence Court.'], ['a', 'How do you know all this?'], ['b', 'Dr McCallum’s quest. I’m checking the archive.']] },
    { at: ['any'], l: [['a', 'The castle on our crest isn’t Portora Castle, you know.'], ['b', 'What is it then?'], ['a', 'Enniskillen Castle. In the town. With the laurel and the crown round it.']] },
    { at: ['any'], l: [['a', 'Portora’s motto was Omnes Honorate.'], ['b', 'Which means?'], ['a', 'Honour all.'], ['b', 'Even people who take the last cookie?'], ['a', 'Especially them, apparently.']] },
    { at: ['any'], yr: [8, 9], l: [['a', 'I still get lost in this building.'], ['b', 'Follow the colours on the walls. Green’s science, blue’s maths.'], ['a', 'What colour’s the way out?'], ['b', 'That’s the green signs with the running man.']] },
    { at: ['any'], l: [['a', 'This building still smells new.'], ['b', 'My big sister says the old Collegiate smelled of floor polish and toast.'], ['a', 'That sounds nice, actually.']] },
    { at: ['any'], l: [['a', 'Have you been in Portora House?'], ['b', 'The old bit? The library’s up the top.'], ['a', 'It feels like Hogwarts up there.'], ['b', 'Older than Hogwarts. Hogwarts isn’t real.']] },
    { at: ['any', 'outside'], l: [['a', 'Enniskillen’s an island, you know.'], ['b', 'It is not.'], ['a', 'It is. The Erne goes round both sides of the town. Upper Lough, Lower Lough.'], ['b', '…I’ve lived here my whole life.']] },
    { at: ['outside'], l: [['a', 'You can see Devenish from the top pitch on a clear day.'], ['b', 'The round tower?'], ['a', 'Monks built it a thousand years ago. Still standing.'], ['b', 'Better than Portora Castle, then.']] },
    { at: ['outside'], l: [['a', 'It’s raining.'], ['b', 'It’s Fermanagh.'], ['a', 'Fair point.']] },
    { at: ['outside'], l: [['a', 'Look at the swans on the lough.'], ['b', 'Don’t go near them. One chased {T:dojo} round the boathouse.']] },
    { at: ['outside'], l: [['a', 'Bet I could beat you to the boathouse.'], ['b', 'Downhill or back up?'], ['a', 'Down.'], ['b', 'Then you’re on.']] },
    // ---- the sixth form ----
    { at: ['sixth', 'library'], yr: [13, 14], l: [['a', 'UCAS deadline’s coming.'], ['b', 'Queen’s or Ulster?'], ['a', 'Or Glasgow. Or I just live in the common room for ever.']] },
    { at: ['sixth'], yr: [13, 14], l: [['a', 'Who used my mug?'], ['b', 'Everybody uses your mug, {a}. It’s the only clean one.']] },
    { at: ['sixth'], yr: [13, 14], l: [['a', 'I passed my driving test!'], ['b', 'First time?'], ['a', 'Third. But who’s counting.']] },
    { at: ['sixth'], yr: [13, 14], l: [['a', 'Free period. Toast?'], ['b', 'Toast.']] },
    // ---- the gym ----
    { at: ['gym', 'pe'], l: [['a', 'How long have you been on that?'], ['b', 'Ten minutes. Or a hundred years. Hard to say.']] },
    { at: ['gym', 'pe'], l: [['a', 'The playlist in here hasn’t changed since September.'], ['b', 'I know every word to all three songs now.']] },
    { at: ['gym', 'pe'], l: [['a', 'Spot me?'], ['b', 'You’re lifting the bar. There’s no weights on it.'], ['a', 'Technique first.']] },
    // ---- THE GLITCH, as the story goes on ----
    { at: ['any'], ch: [0, 1], l: [['a', 'Did the screens in the Performing Arts Wing go weird for you too?'], ['b', 'The piano played the same three notes for an hour. {T:sampla} unplugged it.'], ['a', 'And?'], ['b', 'It kept playing.']] },
    { at: ['any'], ch: [0, 2], l: [['a', 'My calculator said HELLO WORLD this morning.'], ['b', 'Mine said FEED ME.'], ['a', 'That’s not funny, {b}.'], ['b', 'It’s a bit funny.']] },
    { at: ['any'], ch: [0, 3], l: [['a', 'That’s the new cadet. With the drone.'], ['b', 'From {T:mrb}’s Cyber Academy?'], ['a', 'They say the drone talks.'], ['b', 'Everything talks in this school now.']] },
    { at: ['any'], ch: [1, 2], l: [['a', '{T:ohm}’s robot tried to saw a bench in half.'], ['b', 'Unit-7? It used to be so polite.'], ['a', 'It’s THE GLITCH. It got into the T&D block.']] },
    { at: ['any'], ch: [2, 3], l: [['a', 'The fume cupboards in the labs keep switching themselves on.'], ['b', 'And the Bunsen burners are counting down.'], ['a', 'Counting down to what?'], ['b', 'Don’t know. Don’t want to know.']] },
    { at: ['any'], ch: [3, 4], l: [['a', 'My maths homework changed itself into French on the screen.'], ['b', 'Can you still do it?'], ['a', 'Better than the maths, honestly.']] },
    { at: ['any'], ch: [4, 5], l: [['a', 'The hall lights spelt out GLITCH in the middle of assembly.'], ['b', 'What did the Principal do?'], ['a', 'Carried on. Didn’t even blink.']] },
    { at: ['any', 'outside'], ch: [5, 7], l: [['a', 'Something’s glowing down at Portora Castle at night.'], ['b', 'Probably the Year 14s.'], ['a', 'It’s green. And it hums.'], ['b', '…Probably not the Year 14s.']] },
    { at: ['any', 'outside'], ch: [6, 7], l: [['a', 'They say THE GLITCH is hiding in the castle.'], ['b', 'The one the Portora boys blew up with gunpowder?'], ['a', 'Same castle. Four hundred years of trouble.']] },
    { at: ['any'], ch: [8, 8], l: [['a', 'Did you hear? Somebody beat THE GLITCH. At the castle.'], ['b', 'Who?'], ['a', 'The new cadet.'], ['b', 'The one with the drone? Respect.']] },
    { at: ['any'], ch: [8, 8], l: [['a', 'The screens are back to normal.'], ['b', 'My calculator’s just a calculator again.'], ['a', 'I kind of miss FEED ME.']] }
  ];
  // the lessons: the teacher and the class, by the teacher's subject
  var LES = {
    maths: [[['t', '{p}, what’s seven times eight?'], ['p', 'Fifty-six, {t}.'], ['t', 'Good. Homework is Exercise 4B. All of it, {q}.'], ['q', 'All of it?']],
      [['t', 'What do the angles in a triangle add up to?'], ['p', 'A hundred and eighty.'], ['t', 'And in a square?'], ['q', 'Three sixty!']], [['p', '{t}, is this right?'], ['t', 'Show me your working… nearly. Check the sign on that second line.'], ['p', 'Oh. Minus. Yes.']]],
    english: [[['t', 'Who can tell me what a metaphor is?'], ['p', 'The classroom is a zoo?'], ['t', 'Close enough. Homework: finish the paragraph on chapter two.']], [['t', '{p}, read from the top of page twelve, please.'], ['p', '“It was a dark and stormy night…”'], ['t', 'That is not the book we are reading, {p}.']]],
    physics: [[['t', 'If the voltage goes up and the resistance stays the same, what happens to the current?'], ['p', 'It goes up.'], ['t', 'Good. Homework: the V equals I R questions.']], [['t', 'Why do we not touch the Van de Graaff, {p}?'], ['p', 'Because my hair’s still standing up from last time.']]],
    chem: [[['t', 'Goggles on before anybody lights anything.'], ['p', '{t}, mine are all steamed up.'], ['t', 'Then wipe them. Don’t take them off.']], [['t', 'What colour does copper make in the flame test?'], ['p', 'Green!'], ['t', 'Correct. And lithium?'], ['q', 'Red!']]],
    bio: [[['t', 'Where in the cell is the DNA kept?'], ['p', 'In the nucleus.'], ['t', 'Excellent. Write that in your notes - it’s on Friday’s test.']], [['t', '{p}, why does the potato get heavier in the water?'], ['p', 'Osmosis?'], ['t', 'Osmosis. Good.']]],
    hist: [[['t', 'Why were the Royal Schools set up in 1608?'], ['p', 'As part of the Plantation of Ulster, {t}.'], ['t', 'Good. And which one became Portora?'], ['q', 'Enniskillen!']], [['t', 'Check your sources. Who wrote this, and why?'], ['p', 'A planter. To make the Plantation look good?'], ['t', 'Exactly. Always ask why.']]],
    pol: [[['t', 'How many MLAs sit in the Assembly at Stormont?'], ['p', 'Ninety.'], ['t', 'Good. Five for each constituency.']], [['t', 'What is a judicial review, {p}?'], ['p', 'When a court checks whether a public body made a decision lawfully?'], ['t', 'Perfect. There was one about this very school, in 2016.']]],
    geog: [[['t', 'Name the two loughs Enniskillen sits between.'], ['p', 'Upper and Lower Lough Erne.'], ['t', 'Good. Homework: your Lough Erne case study.']], [['t', 'What’s the start of a river called?'], ['p', 'The source.'], ['t', 'And the end?'], ['q', 'The sea?'], ['t', 'The mouth, {q}.']]],
    lang: [[['t', 'Comment t’appelles-tu?'], ['p', 'Je m’appelle {p}.'], ['t', 'Très bien!']], [['t', '¿Qué tal, {p}?'], ['p', 'Muy bien, gracias. ¿Y usted?'], ['t', '¡Excelente!']], [['t', 'Vocab test on {day}, everyone.'], ['p', 'Can we do it in English?'], ['t', 'Non.']]],
    dt: [[['t', 'What does CPU stand for?'], ['p', 'Central Processing Unit.'], ['t', 'And what does it do?'], ['q', 'Fetch, decode, execute!']], [['t', 'What’s 1010 in denary?'], ['p', 'Ten!'], ['t', 'Good. Homework is the binary sheet - and finish your Python quiz.']], [['t', 'Never use the same password twice. {p}, why?'], ['p', 'If one gets leaked, they can get into everything.'], ['t', 'Exactly.']]],
    bus: [[['t', 'What’s a USP?'], ['p', 'Unique Selling Point.'], ['t', 'Good. Homework: the case study.']]],
    art: [[['t', 'Sketchbooks in on Friday, please.'], ['p', '{t}, can it be a horse?'], ['t', 'It can be anything. As long as it’s finished.']]],
    music: [[['t', 'Who knows what forte means?'], ['p', 'Loud!'], ['t', 'And piano?'], ['q', 'The big thing with the keys?']]],
    td: [[['t', 'Goggles on before you go near the machines.'], ['p', 'Even the pillar drill?'], ['t', 'Especially the pillar drill.']]],
    pe: [[['t', 'Kit check on Thursday. No excuses.'], ['p', 'What if my dog ate it?'], ['t', 'Then bring the dog.']]] };
  function groupOf(n) { var r = (n && n.role) || ''; if (/^Digital|^Technology ·/.test(r)) return 'dt'; if (/^Technology & Design/.test(r)) return 'td'; if (/^Maths/.test(r)) return 'maths';
    if (/English/.test(r)) return 'english'; if (/Physics/.test(r)) return 'physics'; if (/Chemistry/.test(r)) return 'chem'; if (/Biology/.test(r)) return 'bio'; if (/^History/.test(r)) return 'hist';
    if (/Government/.test(r)) return 'pol'; if (/Geography/.test(r)) return 'geog'; if (/Languages/.test(r)) return 'lang'; if (/Business|Economics/.test(r)) return 'bus'; if (/^Art/.test(r)) return 'art';
    if (/^Music/.test(r)) return 'music'; if (/^PE/.test(r)) return 'pe'; return null; }
  // something a pupil says to you (js/interact.js, half the time): their club, their town, their homework, the school's history
  var SOLO = ['I’m in {C} - you should come along.', 'I get the bus in from {town} every morning. Forty minutes, if it comes.', 'Have you seen the timeline in the visitor foyer? Four hundred years, this school.',
    'My granda went to Portora. He still calls it “the Royal School”.', 'My mum was at the Collegiate - Cooper Crescent. She says the stairs were the worst.', 'I’m in {form}. Best form in the school. Obviously.',
    'Oscar Wilde and Samuel Beckett both went to Portora. No pressure on the rest of us, then.', 'The castle at the bottom of the hill is from about 1613. Older than America. Well - older than the USA.',
    'Homework diary’s full again. {day} is going to be rough.', 'Rowing at six, school at nine, homework at seven. Sleep is for the holidays.', 'If you’re lost, follow the colours. And if that fails, follow the smell of chips.',
    'Dr McCallum says THE GLITCH scrambled the school archive. Imagine scrambling four hundred years of history.'];
  BC.Lore = { pupilLine: function (p) { var inf = BC.lifeInfo(p), h = (hashOf(p) + Math.floor(T / 9)) >>> 0, s = pk(SOLO, h);
    return s.replace('{C}', inf.club).replace('{town}', inf.town).replace('{form}', inf.form).replace('{day}', dayAhead()); }, panels: function () { return BC.HERITAGE; } };
  function dayAhead() { var d = new Date().getDay(), D = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']; return D[(Math.max(0, d - 1) + 2) % 5]; }

  // =====================================================================================================================================
  // 4. OVERHEARING THEM: pick two pupils near you (or a teacher and the class), have them talk, show it as subtitles
  // =====================================================================================================================================
  var CV = null, NEXTC = 0, USEDC = {}, USEDL = {}, SUBS = null, chT = -1, chV = 0;
  function chapter() { if (T - chT < 5) return chV; chT = T; var G = BC.game && BC.game.state ? BC.game.state() : null, S = BC.Story; if (!G || !S || !G.q) return (chV = 0);
    var best = 99; Object.keys(S.Q).forEach(function (k) { var Q = S.Q[k]; if (Q.main && !(G.q[Q.id] && G.q[Q.id].done) && Q.ch < best) best = Q.ch; }); return (chV = best === 99 ? 8 : best); }
  function teacher(id) { var L = BC.game && BC.game.npcList ? BC.game.npcList() : []; for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
  function tname(id) { var n = teacher(id); if (n) return n.name; var S = BC.Story && BC.Story.NPCS; if (S) for (var i = 0; i < S.length; i++) if (S[i].id === id) return S[i].name; return 'the teacher'; }
  function fill(s, R) { return s.replace(/\{T:(\w+)\}/g, function (m, id) { return tname(id); }).replace(/\{(\w+)\}/g, function (m, k) { return R[k] !== undefined ? R[k] : m; }); }
  // (v448) what people say: a small bubble over the speaker's head, not a box across the screen - one line at a time, following them
  //  as they move and as you turn, smaller with distance, and gone while they are off screen or behind you
  function css() { if (SUBS) return; var st = document.createElement('style');
    st.textContent = '#gSubs{position:fixed;left:0;top:0;width:0;height:0;z-index:5;pointer-events:none}' +
      '#gSubs .say{position:fixed;left:0;top:0;transform-origin:50% 100%;width:max-content;max-width:min(230px,44vw);padding:5px 10px 6px;border-radius:12px;background:rgba(14,20,30,.8);color:#fff;font:500 13px/1.3 system-ui,sans-serif;text-align:left;box-shadow:0 2px 8px rgba(0,0,0,.28);transition:opacity .25s;will-change:transform}' +
      '#gSubs .say::after{content:"";position:absolute;left:50%;bottom:-6px;margin-left:-6px;border:6px solid transparent;border-bottom:0;border-top-color:rgba(14,20,30,.8)}' +
      '#gSubs .say b{display:block;font:700 10.5px/1.2 system-ui,sans-serif;margin-bottom:1px}#gSubs .say b i{font-style:normal;font-weight:500;opacity:.65;margin-left:5px;color:#fff}' +
      '#gSubs .say.off{opacity:0}' +
      '@media (max-width:540px),(max-height:540px){#gSubs .say{font-size:11.5px;max-width:min(180px,40vw);padding:4px 8px 5px;border-radius:10px}#gSubs .say b{font-size:9.5px}}';
    document.head.appendChild(st); SUBS = document.createElement('div'); SUBS.id = 'gSubs'; document.body.appendChild(SUBS); }
  var COLS = ['#7fd1ff', '#ffd36e', '#9dff9a', '#ff9fc2', '#c8a2ff', '#ffb37a'], SAY = null, SAYW = null;
  function showSub(who, text) { css(); if (!SAY) { SAY = document.createElement('div'); SAY.className = 'say off'; SUBS.appendChild(SAY); }
    SAY.innerHTML = '<b style="color:' + who.col + '">' + esc(who.name) + (who.tag ? '<i>' + esc(who.tag) + '</i>' : '') + '</b>' + esc(text); SAYW = who; SUBS.hidden = false; placeSay(); }
  function placeSay() { if (!SAY || !SAYW || !SUBS || SUBS.hidden) return; var w = SAYW, q = w.p || w.n, R = BC.replica && BC.replica.R, me = BC.replica && BC.replica.me;
    if (!q || !R || !R.project || !me) { SAY.classList.add('off'); return; }
    var hy = w.teacher ? 2.5 : q.sit ? 1.85 : 2.2, p = R.project(q.x, q.y + hy, q.z), d = Math.hypot(q.x - me.x, q.z - me.z);
    var fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw), ahead = (q.x - me.x) * fx + (q.z - me.z) * fz > -1.5;
    if (!p || !ahead || p[0] < 20 || p[0] > innerWidth - 20 || p[1] < 40 || p[1] > innerHeight) { SAY.classList.add('off'); return; }
    var k = Math.max(0.72, Math.min(1, 1.12 - d / 22)), x = Math.round(p[0]), y = Math.round(p[1]);
    SAY.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-100%) scale(' + k.toFixed(2) + ')'; SAY.classList.remove('off'); }
  function hideSub() { if (SUBS) { SUBS.hidden = true; } if (SAY) SAY.classList.add('off'); SAYW = null; }
  function busy() { return !BC.gameOn || (BC.uiBusy && BC.uiBusy()) || (BC.game && BC.game.busyNow && BC.game.busyNow()) || (BC.IX && BC.IX.isOpen && BC.IX.isOpen()) || (BC.cine && BC.cine.on); }
  function spk(p, k) { var inf = BC.lifeInfo(p); return { p: p, name: BC.lifeName(p), first: inf.first, tag: inf.short, col: COLS[(hashOf(p) + k) % COLS.length], fem: inf.fem }; }
  function pickConv(tags, yr) { var ch = chapter(), ok = C.filter(function (c) { if (c.ch && (ch < c.ch[0] || ch > c.ch[1])) return false; if (c.yr && (yr < c.yr[0] || yr > c.yr[1])) return false;
      return c.at.some(function (t) { return tags.indexOf(t) >= 0; }); });
    if (!ok.length) return null; var fresh = ok.filter(function (c) { return !USEDC[C.indexOf(c)]; }); if (!fresh.length) { ok.forEach(function (c) { USEDC[C.indexOf(c)] = 0; }); fresh = ok; }
    // (the place's own talk first when there is some: in the dining hall, the dining hall's)
    var own = fresh.filter(function (c) { return c.at.indexOf('any') < 0; }); var pool = own.length && Math.random() < 0.6 ? own : fresh; var c = pool[Math.floor(Math.random() * pool.length)]; USEDC[C.indexOf(c)] = 1; return c; }
  function tagsFor(p) { var t = ['any'], pl = placeOf(p); if (pl) t.push(pl); if (p.dine || p.tray || p.queue !== undefined || pl === 'dining') t.push('dining'); if (p.gym) t.push('gym'); if (pl === 'outside') t.push('outside');
    if (pl === 'sixth') t.push('sixth'); if (!p.sit && !p.gym && pl !== 'outside' && pl !== 'dining') t.push('corridor'); return t; }
  function start(kind, a, b, lines, tch) {
    var A = spk(a, 0), B = b ? spk(b, 2) : null, R = { a: A.first, b: B ? B.first : '', aT: BC.lifeInfo(a).town, bT: b ? BC.lifeInfo(b).town : '', aC: BC.lifeInfo(a).club, bC: b ? BC.lifeInfo(b).club : '',
      aY: yearName(BC.lifeInfo(a).yr), bY: b ? yearName(BC.lifeInfo(b).yr) : '', day: dayAhead(), p: A.first, q: B ? B.first : A.first, t: tch ? tch.name : '' };
    var who = { a: A, b: B || A, p: A, q: B || A, t: tch ? { n: tch, name: tch.name, tag: tch.role ? tch.role.split(' · ')[0] : '', col: '#ffffff', teacher: true } : A };
    CV = { kind: kind, a: a, b: b, tch: tch, who: who, lines: lines.map(function (l) { return [l[0], fill(l[1], R)]; }), i: -1, tNext: T + 0.2, on: true, prev: null };
    a.conv = CV; if (b) b.conv = CV; }
  function finish(gap) { if (!CV) return; if (CV.a) CV.a._cvT = T; if (CV.b) CV.b._cvT = T; if (CV.a && CV.a.conv === CV) CV.a.conv = null; if (CV.b && CV.b.conv === CV) CV.b.conv = null; CV = null; hideSub(); if (BC.Babble && BC.Babble.stop) BC.Babble.stop();
    NEXTC = T + (gap === undefined ? 14 + Math.random() * 14 : gap); }   // (v448: fewer conversations - a quiet spell between them)
  function centre() { var L = [CV.a]; if (CV.b) L.push(CV.b); if (CV.tch) L.push(CV.tch); var x = 0, y = 1e9, z = 0; L.forEach(function (q) { x += q.x; z += q.z; y = Math.min(y, q.y); }); return [x / L.length, y, z / L.length]; }
  function run(me) {
    var c = centre(), d = Math.hypot(c[0] - me.x, c[2] - me.z);
    if (busy() || d > 17 || Math.abs(c[1] - me.y) > 2.6) { finish(3); return; }
    if (CV.state === 'meet') { var dm = Math.hypot(CV.b.x - CV.a.x, CV.b.z - CV.a.z); if (dm < 1.25) { CV.b.conv = CV; CV.b.tgt = null; CV.state = null; CV.tNext = T + 0.5; } else if (T > CV.tMeet || !CV.b.tgt) { finish(2); } return; }
    placeSay(); if (T < CV.tNext) return; CV.i++; if (CV.i >= CV.lines.length) { finish(); return; }
    var L = CV.lines[CV.i], w = CV.who[L[0]] || CV.who.a, text = L[1], dur = Math.max(2.1, Math.min(7, 1.3 + text.length * 0.058)), lt = BC.life && BC.life.now ? BC.life.now() : T;
    if (w.p) w.p.say = lt + dur - 0.3; showSub(w, text); CV.prev = { name: w.name, col: w.col, text: text }; CV.tNext = T + dur + 0.25;
    if (BC.Babble && BC.Babble.speak) { var src = w.p || w.n, ds = src ? Math.hypot(src.x - me.x, src.z - me.z) : d;
      try { var est = BC.Babble.speak(text, w.teacher ? { id: w.n.id, name: w.n.name, role: w.n.role, gain: Math.max(0.2, Math.min(0.9, 1.05 - ds / 13)) } : { id: w.name, name: w.name, kind: 'pupil', fem: w.fem, gain: Math.max(0.15, Math.min(0.8, 1 - ds / 13)) });
        if (est > dur) { CV.tNext = T + est + 0.3; if (w.p) w.p.say = lt + est; } } catch (e) {} } }   // (v280: a line spoken out loud is let finish before the next)
  function look(me) {
    if (T < NEXTC || busy() || !BC.life || !BC.life.list) return; NEXTC = T + 0.6;
    // (someone who has just been talking has a rest - so it isn't the same two every time)
    var LF = BC.life.list(), lt = BC.life.now ? BC.life.now() : T, near = [];
    for (var i = 0; i < LF.length; i++) { var p = LF[i]; if (!(p._drT > lt - 0.5) || p.conv || p.chat > T || p._cvT > T - 40) continue; var d = Math.hypot(p.x - me.x, p.z - me.z); if (d > 11 || Math.abs(p.y - me.y) > 1.8) continue; near.push([d, p]); }
    if (!near.length) return; near.sort(function (a, b) { return a[0] - b[0]; });
    for (var s0 = Math.min(5, near.length - 1); s0 > 0; s0--) { var r0 = Math.floor(Math.random() * (s0 + 1)), tmp = near[s0]; near[s0] = near[r0]; near[r0] = tmp; }   // (any of the nearest few, not always the nearest)
    // a lesson: the teacher and one or two of the class
    for (var k = 0; k < near.length; k++) { var pl = near[k][1]; if (!pl.lesson || Math.random() < 0.35) continue; var tc = teacher(pl.lesson), g = groupOf(tc);
      if (!tc || !g || !LES[g] || Math.hypot(tc.x - pl.x, tc.z - pl.z) > 10 || Math.abs(tc.y - pl.y) > 1.2 || (tc.busy)) continue;
      var mates = LF.filter(function (q) { return q !== pl && q.lesson === pl.lesson && !q.conv; }), q2 = mates.length ? mates[Math.floor(Math.random() * mates.length)] : null;
      var key = 'L:' + pl.lesson, set = LES[g], idx = (USEDL[key] = ((USEDL[key] === undefined ? Math.floor(Math.random() * set.length) : USEDL[key]) + 1)) % set.length;
      start('lesson', pl, q2, set[idx], tc); return; }
    // two pupils side by side: at a table, in a queue, on the machines, standing together
    for (var k2 = 0; k2 < near.length; k2++) { var p2 = near[k2][1], best = null, bd = 2.7;
      for (var j = 0; j < LF.length; j++) { var q = LF[j]; if (q === p2 || q.conv || q.chat > T || !(q._drT > lt - 1.5) || q.lesson || q._cvT > T - 40) continue; var dq = Math.hypot(q.x - p2.x, q.z - p2.z); if (dq < bd && Math.abs(q.y - p2.y) < 0.5) { bd = dq; best = q; } }
      if (best && !p2.lesson) { var yr = BC.lifeInfo(p2).yr, cv = pickConv(tagsFor(p2), yr); if (cv) { if (Math.random() < 0.5) start('pair', p2, best, cv.l); else start('pair', best, p2, cv.l); } return; } }
    // or one walking over to a friend: they stop, the friend comes across, and they talk
    for (var k3 = 0; k3 < near.length; k3++) { var w = near[k3][1]; if (w.sit || w.gym || w.queue !== undefined || w.lesson || w.hx === undefined || near[k3][0] > 9) continue;
      var fr = null, fd = 7.5; for (var j2 = 0; j2 < LF.length; j2++) { var q3 = LF[j2]; if (q3 === w || q3.sit || q3.gym || q3.queue !== undefined || q3.lesson || q3.conv || q3.hx === undefined || q3.chat > T || q3._cvT > T - 40) continue;
        var dd = Math.hypot(q3.x - w.x, q3.z - w.z); if (dd < fd && dd > 1.3 && Math.abs(q3.y - w.y) < 0.3) { fd = dd; fr = q3; } }
      if (!fr) continue; var ux = (fr.x - w.x) / fd, uz = (fr.z - w.z) / fd, tx = w.x + ux * 0.95, tz = w.z + uz * 0.95;
      if (!BC.life.okLine || !BC.life.okLine(fr.x, fr.z, tx, tz, w.y)) continue;
      var cv2 = pickConv(tagsFor(w), BC.lifeInfo(w).yr); if (!cv2) return;
      start('pair', w, fr, cv2.l); fr.conv = null; CV.state = 'meet'; CV.tMeet = T + 9; fr.tgt = [tx, tz]; fr.t = 0; return; }
  }

  // (and one of these while the school is being built from the plans)
  var FACTS = ['Portora Royal School was one of the Royal Schools set up by King James I’s charter of 1608.', 'Oscar Wilde was a pupil at Portora from 1864 to 1871.',
    'Samuel Beckett played rugby and cricket for Portora in the 1920s - and won the Nobel Prize in 1969.', 'Enniskillen Collegiate moved into its building at Cooper Crescent in October 1931.',
    'Portora and the Collegiate became Enniskillen Royal Grammar School on 1 September 2016.', 'Portora Castle, at the foot of the hill, was built about 1613 for Sir William Cole.',
    'The school’s crest shows Enniskillen Castle, with laurel leaves and a crown.', 'Portora’s motto was Omnes Honorate - “honour all”.', 'Henry Francis Lyte, who wrote the hymn “Abide with Me”, was a Portora old boy.',
    'Portora moved up to Portora Hill in 1778, above the narrows where the Erne runs into Lower Lough Erne.', 'The Portora site was chosen for the new school building in 2017.'];
  BC.loreFacts = FACTS;   // (v441: the loading screen shows a new one every few seconds)
  try { var LF = document.getElementById('loadFact'); if (LF) LF.textContent = FACTS[Math.floor(Math.random() * FACTS.length)]; } catch (e) {}   // (v314: the loading screen's own line for it)
  if (!document.getElementById('loadFact')) try { var LD = document.getElementById('load'); if (LD && !LD._lore) { LD._lore = 1; LD.innerHTML = '<div style="text-align:center;max-width:min(560px,86vw)">' + esc(LD.textContent || 'Building the school from the plans…') +
    '<small style="display:block;margin-top:14px;font-size:13px;line-height:1.45;color:#9fb3c8">Did you know? ' + esc(FACTS[Math.floor(Math.random() * FACTS.length)]) + '</small></div>'; } } catch (e) {}

  // =====================================================================================================================================
  // 5. EACH FRAME: the quest's spots, the panels to read, and the talk
  // =====================================================================================================================================
  var spotsDone = false, ixDone = false;
  function setup() {
    if (!spotsDone && BC.game && BC.game.spots && BC.HERITAGE && W()) { var SP = typeof BC.game.spots === 'function' ? BC.game.spots() : BC.game.spots; if (SP && (SP.academy || BC.HERITAGE.length)) { spotsDone = true;
      PANELS.forEach(function (sp) { var h = BC.HERITAGE.filter(function (q) { return q.id === sp.id; })[0];
        if (h) SP[sp.key] = [h.fx, h.y, h.fz]; else if (SP.academy) SP[sp.key] = SP.academy.slice(); }); } }
    if (!ixDone && BC.IX && BC.IX.add && BC.HERITAGE) { ixDone = true;
      BC.HERITAGE.forEach(function (h, i) { var at = [h.x + h.n[0] * 0.35, h.z + h.n[1] * 0.35];
        BC.IX.add({ id: 'heritage' + i, x: at[0], z: at[1], y: h.y, r: 2.4, n: h.n, label: '📜 Read: ' + h.name,
          act: function () { BC.IX.modal('<h3><span class="big">📜</span>' + esc(h.title) + '</h3>' + h.read + '<div class="row"><button class="x" data-x>Close</button></div>'); } }); }); }
  }
  var errs = 0;
  function update(m, dt, t) {
    T = t; if (!m) return;
    try { wrapName(); setup(); if (!BC.gameOn) { if (CV) finish(1); return; } if (CV) run(m); else look(m); }
    catch (e) { if (CV) { try { finish(5); } catch (e2) { CV = null; } } if (errs++ < 3 && window.console) console.error('lore', e); }   // (never the frame's undoing)
  }
  BC.hooks = BC.hooks || []; BC.hooks.push({ update: update });
})(window.BC);
