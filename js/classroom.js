/* Classrooms made real (v330): the front wall's touch screen - a big interactive panel on a wall lift, its slides changing through the
   lesson, ink drawn on them, a timer running down, a quiz lighting its answers - and the walls' display boards as a real school's are:
   an aluminium frame round a felt pinboard in bright backing paper, a scalloped corrugated border, a title in cut-out letters mounted
   on black, laminated posters, pupils' work double-mounted on coloured card and pinned up (a corner lifting here and there), keyword
   cards, a speech bubble or a star, a clock over the back board.
   The pictures are drawn once into two atlases (canvas, 2048 square - half that on a phone or tablet): A the screens' slides, B the
   displays' prints. The pieces that show them carry their place in the picture in their corners' colour (engine.js: materials print,
   laminate and screen). Pieces are built in world space straight into the furniture builder. */
(function (BC) {
  'use strict';
  var M4 = BC.M4, MAT = BC.MAT, hex = BC.hex, IDM = M4.ident(); IDM._n3 = M4.normal3(IDM);
  function RNG(s) { s = (s >>> 0) || 1; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }   // (mulberry32: neighbouring seeds give unrelated numbers)

  // ---- the subjects: what a room teaches decides its slides, posters, keywords and colours ----
  // [match, title, colour, keywords, lesson topic, learning intention, four bullets, slide diagram, two posters]
  var SUBJ = [
    [/maths/i, 'MATHEMATICS', '#1f5fa8', ['GRADIENT', 'EQUATION', 'INTEGER', 'PERIMETER'], 'Straight-line graphs', 'Find the gradient and the intercept', ['Gradient = rise / run', 'y = mx + c', 'c is the y-intercept', 'Plot three points'], 'graph', ['pythag', 'area']],
    [/english/i, 'ENGLISH', '#6a3d9a', ['METAPHOR', 'SIMILE', 'THEME', 'CONTEXT'], 'Poetic devices', 'Explain the effect of language', ['Metaphor', 'Simile', 'Alliteration', 'Personification'], 'poem', ['shakes', 'persuade']],
    [/history/i, 'HISTORY', '#8c2d19', ['SOURCE', 'CAUSE', 'EVIDENCE', 'BIAS'], 'The Plantation of Ulster', 'Explain the causes and consequences', ['1609 onwards', 'Settlers from Scotland', 'Enniskillen Castle', 'Change and continuity'], 'timeline', ['timeline', 'ww1']],
    [/geograph/i, 'GEOGRAPHY', '#1b7f79', ['EROSION', 'MEANDER', 'CLIMATE', 'TECTONIC'], 'Rivers: the long profile', 'Describe a river from source to mouth', ['Source to mouth', 'Erosion and deposition', 'Meanders and ox-bows', 'Case study: the Erne'], 'river', ['worldmap', 'watercycle']],
    [/language/i, 'MODERN LANGUAGES', '#d9822b', ['VOCABULAIRE', 'VERBE', 'ADJECTIF', 'GRAMMAIRE'], 'Les matieres', 'Give opinions with reasons', ["J'aime les maths", "Je n'aime pas...", "parce que c'est...", 'Vocab test Friday'], 'vocab', ['couleurs', 'tiempo']],
    [/\bre\b|religio/i, 'RELIGIOUS STUDIES', '#b08d1a', ['ETHICS', 'BELIEF', 'JUSTICE', 'MORALITY'], 'What is justice?', 'Evaluate different viewpoints', ['Fairness for all', 'Points of view', 'Sacred texts', 'Your own view'], 'bigq', ['faiths', 'bigq']],
    [/biology/i, 'BIOLOGY', '#2e8b3e', ['CELL', 'ENZYME', 'ORGANISM', 'OSMOSIS'], 'Cells and organelles', 'Label a plant and an animal cell', ['Nucleus', 'Cell membrane', 'Mitochondria', 'Chloroplast'], 'cell', ['heart', 'plantcell']],
    [/chemistry/i, 'CHEMISTRY', '#2e8b3e', ['ELEMENT', 'COMPOUND', 'MOLECULE', 'REACTION'], 'The periodic table', 'Describe groups and periods', ['Groups and periods', 'Metals and non-metals', 'Group 1: alkali metals', 'Noble gases'], 'ptable', ['periodic', 'hazards']],
    [/physics/i, 'PHYSICS', '#2e8b3e', ['CURRENT', 'VOLTAGE', 'ENERGY', 'FORCE'], 'Electric circuits', 'Use V = I x R', ['V = I x R', 'Series and parallel', 'Current in amps', 'Resistance in ohms'], 'circuit', ['emspec', 'circsym']],
    [/science/i, 'SCIENCE', '#2e8b3e', ['HYPOTHESIS', 'VARIABLE', 'PARTICLE', 'ENERGY'], 'States of matter', 'Explain changes of state', ['Solids', 'Liquids', 'Gases', 'Melting and boiling'], 'particles', ['labsafety', 'periodic']],
    [/business/i, 'BUSINESS STUDIES', '#264653', ['PROFIT', 'REVENUE', 'MARKET', 'BRAND'], 'Break-even analysis', 'Calculate the break-even point', ['Fixed costs', 'Variable costs', 'Total revenue', 'Break-even point'], 'breakeven', ['swot', 'fourps']],
    [/ict|computer|digital/i, 'DIGITAL TECHNOLOGY', '#1d3557', ['ALGORITHM', 'VARIABLE', 'ITERATION', 'SELECTION'], 'Python: selection', 'Write an if ... elif ... else', ['Conditions are True/False', 'if / elif / else', 'Indent the block', 'Test every path'], 'code', ['binary', 'pycheat']],
    [/music|keyboard|ensemble|record/i, 'MUSIC', '#a4161a', ['TEMPO', 'DYNAMICS', 'MELODY', 'TIMBRE'], 'Rhythm and metre', 'Read and clap a rhythm', ['Crotchet = 1 beat', 'Minim = 2 beats', 'Time signature 4/4', 'Clap it back'], 'stave', ['notevalues', 'elements']],
    [/2d|3d|art|ceramic/i, 'ART AND DESIGN', '#c2185b', ['TONE', 'TEXTURE', 'COMPOSITION', 'PALETTE'], 'Colour theory', 'Mix complementary colours', ['Primary colours', 'Secondary colours', 'Complementary pairs', 'Warm and cool'], 'wheel', ['colourwheel', 'artelements']],
    [/home economics|food/i, 'FOOD AND NUTRITION', '#5b8c19', ['NUTRIENT', 'HYGIENE', 'FIBRE', 'PROTEIN'], 'The Eatwell Guide', 'Plan a balanced meal', ['Fruit and veg', 'Starchy carbs', 'Protein', 'Dairy'], 'plate', ['eatwell', 'hygiene']],
    [/manufacture|systems|design|technician/i, 'TECHNOLOGY AND DESIGN', '#e76f51', ['MECHANISM', 'TOLERANCE', 'PROTOTYPE', 'CAD'], 'Mechanisms: gears', 'Work out a gear ratio', ['Driver and driven', 'Gear ratio', 'Idler gears', 'Speed and torque'], 'gears', ['workshop', 'gearsp']],
    [/pe classroom|fitness|sport/i, 'PHYSICAL EDUCATION', '#c1121f', ['STAMINA', 'AGILITY', 'POWER', 'BALANCE'], 'The heart in exercise', 'Explain heart rate changes', ['Resting heart rate', 'Warm-up', 'Training zone', 'Recovery'], 'hr', ['fitness', 'muscles']],
    [/learning support/i, 'LEARNING SUPPORT', '#3a86ff', ['PLAN', 'FOCUS', 'REVIEW', 'PRACTISE'], 'Study skills', 'Make a revision plan', ['Little and often', 'Mind maps', 'Flash cards', 'Test yourself'], 'mindmap', ['mindset', 'reading']],
    [/sixth|annex/i, 'SIXTH FORM', '#3d405b', ['UCAS', 'DEADLINE', 'REFERENCE', 'OFFER'], 'Your personal statement', 'Draft your opening paragraph', ['Why this course?', 'What you have done', 'Skills and interests', 'Proof-read it'], 'checklist', ['ucas', 'studysmart']],
    [null, 'OUR CLASSROOM', '#3d5a80', ['RESPECT', 'EFFORT', 'KINDNESS', 'FOCUS'], "Today's lesson", 'Know what you are learning', ['Starter', 'Main task', 'Plenary', 'Homework'], 'checklist', ['welcome', 'rules']]];
  var GENERIC = SUBJ.length - 1;
  function subj(name) { name = name || ''; for (var i = 0; i < GENERIC; i++) if (SUBJ[i][0].test(name)) return i; return GENERIC; }

  // ---- the atlases' layout (fixed, so the pieces can be built before the pictures are drawn) ----
  var AW = 2048, CELLW = 512, CELLH = 288;   // atlas A: slides 512 x 288, four across - cells 0 home, 1 do-now, 2 quiz, 3 clip, 5 + subject
  var POSTERS = [], PKIND = {}; SUBJ.forEach(function (s, i) { s[8].forEach(function (k) { if (PKIND[k] == null) { PKIND[k] = POSTERS.length; POSTERS.push([k, i]); } }); });
  ['command', 'mindset2', 'fireaction', 'ready', 'connectives', 'numeracy'].forEach(function (k) { PKIND[k] = POSTERS.length; POSTERS.push([k, GENERIC]); });
  function posterUV(i) { var c = i % 12, r = Math.floor(i / 12), x = c * 162 + 2, y = r * 228 + 1; return [x / AW, y / AW, (x + 158) / AW, (y + 224) / AW]; }
  function workUV(i) { var c = i % 16, r = Math.floor(i / 16), x = c * 122 + 2, y = 912 + r * 172 + 1; return [x / AW, y / AW, (x + 118) / AW, (y + 168) / AW]; }
  var NWORK = 48;
  var SHAPES = ['star', 'starg', 'why', 'how', 'think', 'bulb', 'heart', 'cloud', 'tick', 'wow', 'clock', 'ten', 'sun', 'rocket', 'key', 'well'];
  function shapeUV(i) { var x = i * 98 + 2, y = 1430; return [x / AW, y / AW, (x + 94) / AW, (y + 94) / AW]; }
  var GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&!?'-.", GADV = {};
  function glyphUV(ch) { var i = GLYPHS.indexOf(ch); if (i < 0) return null; var c = i % 27, r = Math.floor(i / 27), x = 256 + c * 66 + 1, y = 1536 + r * 82 + 1; return [x / AW, y / AW, (x + 64) / AW, (y + 80) / AW]; }
  var WORDS = []; SUBJ.forEach(function (s, i) { s[3].forEach(function (w) { WORDS.push([w, i]); }); });
  ['EXPLAIN', 'DESCRIBE', 'EVALUATE', 'COMPARE', 'ANALYSE', 'JUSTIFY', 'DEFINE', 'OUTLINE'].forEach(function (w) { WORDS.push([w, -1]); });
  function wordUV(i) { var c = i % 11, r = Math.floor(i / 11), x = 256 + c * 162 + 1, y = 1700 + r * 42 + 1; return [x / AW, y / AW, (x + 160) / AW, (y + 40) / AW]; }
  // the border strips (rows 1536.., 256 x 32 each, repeated along a board's edge every 0.4 m): 0-11 scalloped, 12-15 straight
  var BORD = ['#d7263d', '#1b5fbf', '#f4c430', '#2e9e44', '#7b3fa0', '#1b1b1b', 'gold', 'silver', '#f5f5f2', '#f08a24', '#e75480', '#13a89e', '#d7263d', '#1b5fbf', '#1b1b1b', 'gold'];
  // (backing paper and the border that goes with it - always a strong contrast, as a teacher would pick them)
  var PAIRS = [['#1d1f24', 6], ['#1f4fa0', 2], ['#c8202f', 5], ['#f2c12e', 1], ['#2f8f46', 2], ['#5e3a91', 7], ['#3ba3d9', 0], ['#efe6cf', 0], ['#0f6b63', 9], ['#ea6f2d', 5], ['#1d1f24', 10], ['#1f4fa0', 8], ['#c8202f', 6], ['#2f8f46', 8], ['#f2c12e', 4], ['#3ba3d9', 11]];

  // ---- drawing helpers (canvas) ----
  var FONT = '"Segoe UI", "Helvetica Neue", Arial, sans-serif', HAND = '"Segoe Print", "Bradley Hand", "Comic Sans MS", "Chalkboard SE", cursive';
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function txt(g, s, x, y, px, col, wt, al, maxw, font) { g.font = (wt || 'bold') + ' ' + px + 'px ' + (font || FONT); g.fillStyle = col || '#222'; g.textAlign = al || 'left'; g.textBaseline = 'alphabetic';
    if (maxw) { var w = g.measureText(s).width; if (w > maxw) { g.save(); g.translate(x, y); g.scale(maxw / w, 1); g.fillText(s, 0, 0); g.restore(); return; } } g.fillText(s, x, y); }
  function scribble(g, x, y, w, col, R, px) {   // a line of handwriting: words as loops and strokes
    g.strokeStyle = col; g.lineWidth = px || 1; g.beginPath(); var cx = x;
    while (cx < x + w - 4) { var ww = 6 + R() * 18; if (cx + ww > x + w) ww = x + w - cx; g.moveTo(cx, y);
      for (var t = 0; t <= ww; t += 1.2) g.lineTo(cx + t, y - 1.2 - Math.abs(Math.sin(t * 1.7 + R() * 0.6)) * 2.6 * (0.6 + R() * 0.5) + (R() < 0.08 ? -2.5 : 0));
      cx += ww + 3 + R() * 3; }
    g.stroke(); }
  function header(g, x, y, w, h, title, col, sub2) { g.fillStyle = col; g.fillRect(x, y, w, h); txt(g, title, x + w / 2, y + h * 0.72, Math.round(h * 0.6), '#fff', 'bold', 'center', w - 8); if (sub2) txt(g, sub2, x + w / 2, y + h + 12, 9, '#333', 'bold', 'center', w - 8); }

  // ---- atlas A: the slides ----
  function drawSlides(g) {
    g.fillStyle = '#000'; g.fillRect(0, 0, AW, AW);
    function cell(i, fn) { var x = (i % 4) * CELLW, y = Math.floor(i / 4) * CELLH; g.save(); g.beginPath(); g.rect(x, y, CELLW, CELLH); g.clip(); g.translate(x, y); fn(g, CELLW, CELLH); g.restore(); }
    // 0: the home screen - a wallpaper, the time, a dock of apps
    cell(0, function (g, W, H) { var gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#0b2a5b'); gr.addColorStop(0.55, '#145c8a'); gr.addColorStop(1, '#1d9a9a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      var R = RNG(7); for (var i = 0; i < 22; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.03 + R() * 0.07) + ')'; g.beginPath(); g.arc(R() * W, R() * H * 0.8, 8 + R() * 40, 0, 7); g.fill(); }
      txt(g, '09:41', 28, 78, 52, '#fff', '300'); txt(g, 'Wednesday', 30, 104, 16, 'rgba(255,255,255,0.85)', 'normal');
      g.fillStyle = 'rgba(255,255,255,0.18)'; rr(g, 60, H - 70, W - 120, 54, 14); g.fill();
      var AP = ['#ff5a5f', '#ffb400', '#00a699', '#7b61ff', '#2ec4b6', '#e71d36', '#3a86ff', '#8ac926'];
      for (var a = 0; a < 8; a++) { var ax = 80 + a * ((W - 160 - 40) / 7); g.fillStyle = AP[a]; rr(g, ax, H - 62, 38, 38, 9); g.fill(); g.fillStyle = 'rgba(255,255,255,0.9)';
        if (a % 4 === 0) g.fillRect(ax + 11, H - 52, 16, 18); else if (a % 4 === 1) { g.beginPath(); g.arc(ax + 19, H - 43, 10, 0, 7); g.fill(); } else if (a % 4 === 2) { g.beginPath(); g.moveTo(ax + 10, H - 33); g.lineTo(ax + 28, H - 52); g.lineTo(ax + 28, H - 33); g.fill(); } else g.fillRect(ax + 9, H - 47, 20, 8); }
      g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(W - 60, 14, 22, 10); g.fillRect(W - 38, 17, 2, 4); });
    // 1: Do Now
    cell(1, function (g, W, H) { g.fillStyle = '#f7f8fa'; g.fillRect(0, 0, W, H); header(g, 0, 0, W, 46, 'DO NOW', '#13a89e');
      ['1.  Write the date and title', '2.  Answer the three recap questions', '3.  Swap and peer-mark in green pen'].forEach(function (s, i) { txt(g, s, 26, 92 + i * 38, 19, '#1d2733', 'normal', 'left', W - 52); });
      g.strokeStyle = '#13a89e'; g.lineWidth = 3; g.beginPath(); g.arc(W - 52, 210, 22, 0, 7); g.stroke(); g.beginPath(); g.moveTo(W - 52, 210); g.lineTo(W - 52, 195); g.moveTo(W - 52, 210); g.lineTo(W - 41, 214); g.stroke();
      txt(g, '5 minutes', W - 52, 248, 12, '#13a89e', 'bold', 'center'); });
    // 2: a quick quiz
    cell(2, function (g, W, H) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); header(g, 0, 0, W, 42, 'QUICK QUIZ', '#7b3fa0');
      txt(g, 'Which of these is the correct answer?', W / 2, 78, 18, '#222', 'bold', 'center', W - 40);
      ['A', 'B', 'C', 'D'].forEach(function (L, i) { var y0 = (0.36 + i * 0.135) * H; g.fillStyle = '#eef0f6'; rr(g, 0.08 * W, y0, 0.84 * W, 0.11 * H, 7); g.fill(); g.fillStyle = ['#e63946', '#1d6fd1', '#f4a300', '#2e9e44'][i]; rr(g, 0.08 * W, y0, 34, 0.11 * H, 7); g.fill();
        txt(g, L, 0.08 * W + 17, y0 + 0.11 * H * 0.74, 17, '#fff', 'bold', 'center'); txt(g, ['A plausible answer', 'Another option', 'The right one', 'A tempting wrong one'][i], 0.08 * W + 50, y0 + 0.11 * H * 0.72, 15, '#333', 'normal'); }); });
    // 3: a clip
    cell(3, function (g, W, H) { var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#87b7e0'); gr.addColorStop(0.55, '#d6e7f2'); gr.addColorStop(0.56, '#3f6d4e'); gr.addColorStop(1, '#2c4f39'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.fillStyle = '#5b7f8f'; g.beginPath(); g.moveTo(0, 0.56 * H); for (var x = 0; x <= W; x += 16) g.lineTo(x, 0.56 * H - 30 - 40 * Math.abs(Math.sin(x * 0.011 + 1)) - 18 * Math.sin(x * 0.05)); g.lineTo(W, 0.56 * H); g.fill();
      g.fillStyle = '#4b88b5'; g.fillRect(0, 0.64 * H, W, 0.1 * H); g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(0, 0.86 * H, W, 0.14 * H);
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(W / 2 - 18, H * 0.4 - 22); g.lineTo(W / 2 + 22, H * 0.4); g.lineTo(W / 2 - 18, H * 0.4 + 22); g.fill(); });
    // 5 + s: each subject's lesson slide - the title bar, the learning intention, four points (the first ringed in ink, the third
    //  underlined, the fourth ticked: engine.js), and a diagram
    SUBJ.forEach(function (S, si) { cell(5 + si, function (g, W, H) { var C = S[2];
      g.fillStyle = '#fbfbfd'; g.fillRect(0, 0, W, H); g.fillStyle = C; g.fillRect(0, 0, W, 52); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, 52, W, 3);
      txt(g, 'Lesson 6: ' + S[4], 18, 34, 22, '#fff', 'bold', 'left', W - 36); txt(g, 'LI: ' + S[5], 18, 76, 13, '#55606e', 'italic', 'left', W - 36);
      S[6].forEach(function (b, i) { var y = (0.335 + i * 0.133) * H + 6; g.fillStyle = C; g.beginPath(); g.arc(22, y - 6, 4.5, 0, 7); g.fill(); txt(g, b, 34, y, 17, '#1d2733', 'normal', 'left', 0.47 * W - 34); });
      g.save(); g.translate(0.55 * W, 0.25 * H); diagram(g, S[7], 0.41 * W, 0.66 * H, C); g.restore();
      g.fillStyle = '#e3e6ec'; g.fillRect(0, H - 14, W, 14); txt(g, 'Enniskillen Royal Grammar School', 10, H - 3, 9, '#7a8494', 'normal'); }); });
  }
  // a slide's diagram (in a w x h box)
  function diagram(g, k, w, h, C) {
    g.fillStyle = '#ffffff'; g.strokeStyle = '#d8dce3'; g.lineWidth = 1; g.fillRect(0, 0, w, h); g.strokeRect(0.5, 0.5, w - 1, h - 1);
    var R = RNG(k.length * 31 + 5), i, x, y;
    switch (k) {
      case 'graph': g.strokeStyle = '#e4e8ee'; for (i = 0; i <= 10; i++) { g.beginPath(); g.moveTo(10 + i * (w - 20) / 10, 8); g.lineTo(10 + i * (w - 20) / 10, h - 8); g.moveTo(10, 8 + i * (h - 16) / 10); g.lineTo(w - 10, 8 + i * (h - 16) / 10); g.stroke(); }
        g.strokeStyle = '#333'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(w / 2, 8); g.lineTo(w / 2, h - 8); g.moveTo(10, h / 2); g.lineTo(w - 10, h / 2); g.stroke();
        g.strokeStyle = C; g.lineWidth = 3; g.beginPath(); g.moveTo(14, h - 20); g.lineTo(w - 14, 22); g.stroke(); g.fillStyle = '#e63946'; [0.3, 0.5, 0.7].forEach(function (t) { g.beginPath(); g.arc(14 + t * (w - 28), h - 20 - t * (h - 42), 4, 0, 7); g.fill(); }); break;
      case 'poem': for (i = 0; i < 8; i++) { g.fillStyle = '#9aa3ad'; g.fillRect(14 + (i % 2) * 14, 16 + i * 17, w - 40 - (i * 13) % 50, 5); if (i % 3 === 1) { g.fillStyle = 'rgba(255,214,0,0.6)'; g.fillRect(30 + (i * 23) % 60, 13 + i * 17, 44, 10); } } break;
      case 'timeline': g.fillStyle = '#333'; g.fillRect(10, h / 2 - 2, w - 20, 4); ['1594', '1609', '1641', '1689'].forEach(function (d, j) { var xx = 22 + j * (w - 44) / 3; g.fillStyle = C; g.beginPath(); g.arc(xx, h / 2, 7, 0, 7); g.fill(); txt(g, d, xx, j % 2 ? h / 2 + 26 : h / 2 - 14, 13, '#333', 'bold', 'center'); }); break;
      case 'river': g.strokeStyle = '#2f7fd0'; g.lineWidth = 6; g.beginPath(); g.moveTo(10, 12); g.bezierCurveTo(w * 0.6, h * 0.2, w * 0.1, h * 0.6, w * 0.5, h * 0.62); g.bezierCurveTo(w * 0.9, h * 0.66, w * 0.4, h * 0.95, w - 10, h - 12); g.stroke();
        g.fillStyle = '#5aa15f'; for (i = 0; i < 9; i++) { g.beginPath(); g.arc(R() * w, R() * h, 4 + R() * 6, 0, 7); g.fill(); } break;
      case 'vocab': for (i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#f6f1ea' : '#ffffff'; g.fillRect(6, 8 + i * (h - 16) / 5, w - 12, (h - 16) / 5); g.fillStyle = '#9aa3ad'; g.fillRect(14, 14 + i * (h - 16) / 5, w * 0.35, 5); g.fillStyle = C; g.fillRect(w * 0.55, 14 + i * (h - 16) / 5, w * 0.32, 5); } break;
      case 'bigq': txt(g, '?', w / 2, h * 0.78, Math.round(h * 0.8), C, 'bold', 'center'); break;
      case 'cell': g.fillStyle = '#bfe3a5'; g.strokeStyle = '#4e8d3a'; g.lineWidth = 3; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.4, h * 0.38, 0, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#7b4bb0'; g.beginPath(); g.arc(w * 0.45, h * 0.48, h * 0.12, 0, 7); g.fill(); g.fillStyle = '#f08a24'; for (i = 0; i < 4; i++) { g.beginPath(); g.ellipse(w * (0.25 + R() * 0.5), h * (0.28 + R() * 0.45), 8, 4, R() * 3, 0, 7); g.fill(); } break;
      case 'ptable': var PC = ['#f4a261', '#e9c46a', '#8ecae6', '#90be6d', '#f28482', '#cdb4db']; for (var pr = 0; pr < 6; pr++) for (var pc = 0; pc < 12; pc++) { if (pr < 2 && pc > 1 && pc < 10) continue; g.fillStyle = PC[pc < 2 ? 0 : pc > 9 ? 3 : pr % 2 + 1]; g.fillRect(6 + pc * (w - 12) / 12, 8 + pr * (h - 16) / 6, (w - 12) / 12 - 2, (h - 16) / 6 - 2); } break;
      case 'circuit': g.strokeStyle = '#222'; g.lineWidth = 3; g.strokeRect(w * 0.15, h * 0.2, w * 0.7, h * 0.6); g.fillStyle = '#fff'; g.fillRect(w * 0.42, h * 0.2 - 8, w * 0.16, 16); g.strokeRect(w * 0.42, h * 0.2 - 8, w * 0.16, 16);
        g.beginPath(); g.arc(w * 0.85, h / 2, 13, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(w * 0.85 - 9, h / 2 - 9); g.lineTo(w * 0.85 + 9, h / 2 + 9); g.moveTo(w * 0.85 + 9, h / 2 - 9); g.lineTo(w * 0.85 - 9, h / 2 + 9); g.stroke();
        g.fillStyle = '#fff'; g.fillRect(w * 0.15 - 6, h * 0.42, 12, h * 0.16); g.fillStyle = '#222'; g.fillRect(w * 0.15 - 10, h * 0.46, 20, 3); g.fillRect(w * 0.15 - 6, h * 0.53, 12, 3); break;
      case 'particles': ['Solid', 'Liquid', 'Gas'].forEach(function (L, j) { var bx = 6 + j * (w - 12) / 3, bw = (w - 12) / 3 - 6; g.strokeStyle = '#333'; g.strokeRect(bx, 10, bw, h - 40); g.fillStyle = C;
        for (var q = 0; q < 12; q++) { var px2 = j === 0 ? bx + 8 + (q % 4) * (bw - 16) / 3 : bx + 6 + R() * (bw - 12), py2 = j === 0 ? h - 38 - Math.floor(q / 4) * 12 : j === 1 ? h - 36 - R() * 30 : 14 + R() * (h - 56); g.beginPath(); g.arc(px2, py2, 5, 0, 7); g.fill(); }
        txt(g, L, bx + bw / 2, h - 12, 12, '#333', 'bold', 'center'); }); break;
      case 'breakeven': g.strokeStyle = '#333'; g.lineWidth = 2; g.beginPath(); g.moveTo(12, 8); g.lineTo(12, h - 12); g.lineTo(w - 8, h - 12); g.stroke(); g.lineWidth = 3;
        g.strokeStyle = '#2a9d8f'; g.beginPath(); g.moveTo(12, h - 12); g.lineTo(w - 10, 14); g.stroke(); g.strokeStyle = '#e76f51'; g.beginPath(); g.moveTo(12, h * 0.6); g.lineTo(w - 10, h * 0.25); g.stroke(); g.fillStyle = '#222'; g.beginPath(); g.arc(w * 0.47, h * 0.47, 5, 0, 7); g.fill(); break;
      case 'code': g.fillStyle = '#1e1e2e'; g.fillRect(0, 0, w, h); var LN = [['if ', '#c678dd', 'score >= 70:', '#e5e5e5'], ['    print(', '#61afef', '"A"', '#98c379'], ['elif ', '#c678dd', 'score >= 50:', '#e5e5e5'], ['    print(', '#61afef', '"C"', '#98c379'], ['else:', '#c678dd', '', ''], ['    print(', '#61afef', '"Try again"', '#98c379']];
        LN.forEach(function (l, j) { g.font = '13px Consolas, "Courier New", monospace'; g.textAlign = 'left'; g.fillStyle = l[1]; g.fillText(l[0], 10, 22 + j * 22); var ww = g.measureText(l[0]).width; g.fillStyle = l[3]; g.fillText(l[2], 10 + ww, 22 + j * 22); }); break;
      case 'stave': for (i = 0; i < 5; i++) { g.fillStyle = '#222'; g.fillRect(8, h * 0.3 + i * 9, w - 16, 1.5); } for (i = 0; i < 6; i++) { x = 30 + i * (w - 50) / 6; y = h * 0.3 + 36 - (i * 7 % 30); g.beginPath(); g.ellipse(x, y, 6, 4.5, -0.4, 0, 7); g.fill(); g.fillRect(x + 4.5, y - 30, 1.5, 30); } break;
      case 'wheel': var WC = ['#e63946', '#f77f00', '#fcbf49', '#90be6d', '#277da1', '#7b4bb0']; for (i = 0; i < 6; i++) { g.fillStyle = WC[i]; g.beginPath(); g.moveTo(w / 2, h / 2); g.arc(w / 2, h / 2, h * 0.42, i * 1.047, (i + 1) * 1.047); g.fill(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h / 2, h * 0.14, 0, 7); g.fill(); break;
      case 'plate': var EW = [['#5dab4b', 0, 2.1], ['#f6c046', 2.1, 3.9], ['#e8668a', 3.9, 4.8], ['#5aa4d8', 4.8, 5.5], ['#9d6bb8', 5.5, 6.283]]; EW.forEach(function (e) { g.fillStyle = e[0]; g.beginPath(); g.moveTo(w / 2, h / 2); g.arc(w / 2, h / 2, h * 0.42, e[1], e[2]); g.fill(); }); break;
      case 'gears': [[0.36, 0.5, 0.26, 12], [0.7, 0.42, 0.17, 8]].forEach(function (q2) { var gx = q2[0] * w, gy = q2[1] * h, r0 = q2[2] * h; g.fillStyle = '#7d8590'; g.beginPath();
        for (var t = 0; t <= q2[3] * 2; t++) { var a2 = t / (q2[3] * 2) * 6.283, rr2 = t % 2 ? r0 : r0 * 1.22; g.lineTo(gx + Math.cos(a2) * rr2, gy + Math.sin(a2) * rr2); } g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(gx, gy, r0 * 0.25, 0, 7); g.fill(); }); break;
      case 'hr': g.strokeStyle = '#c1121f'; g.lineWidth = 2.5; g.beginPath(); for (x = 8; x < w - 8; x++) { var ph = (x % 46) / 46; y = h / 2 + (ph > 0.4 && ph < 0.45 ? -h * 0.35 : ph > 0.45 && ph < 0.5 ? h * 0.2 : 0); if (x === 8) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); break;
      case 'mindmap': g.fillStyle = C; g.beginPath(); g.ellipse(w / 2, h / 2, 34, 18, 0, 0, 7); g.fill(); for (i = 0; i < 6; i++) { var a3 = i * 1.047 + 0.3; g.strokeStyle = C; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, h / 2); x = w / 2 + Math.cos(a3) * w * 0.36; y = h / 2 + Math.sin(a3) * h * 0.36; g.lineTo(x, y); g.stroke(); g.fillStyle = '#eef3ff'; g.beginPath(); g.ellipse(x, y, 22, 11, 0, 0, 7); g.fill(); g.stroke(); } break;
      default: for (i = 0; i < 5; i++) { g.strokeStyle = C; g.lineWidth = 2; g.strokeRect(14, 14 + i * (h - 20) / 5, 12, 12); g.fillStyle = '#9aa3ad'; g.fillRect(36, 18 + i * (h - 20) / 5, w * 0.6, 5); if (i < 3) { g.strokeStyle = '#2e9e44'; g.beginPath(); g.moveTo(16, 20 + i * (h - 20) / 5); g.lineTo(20, 24 + i * (h - 20) / 5); g.lineTo(26, 14 + i * (h - 20) / 5); g.stroke(); } }
    }
  }

  // ---- atlas B: posters, pupils' work, shapes, borders, letters, keyword cards ----
  function drawPrints(g) {
    g.clearRect(0, 0, AW, AW);
    POSTERS.forEach(function (P, i) { var r = posterUV(i), x = Math.round(r[0] * AW), y = Math.round(r[1] * AW); g.save(); g.translate(x, y); poster(g, P[0], 158, 224, SUBJ[P[1]]); g.restore(); });
    for (var i = 0; i < NWORK; i++) { var r = workUV(i), x = Math.round(r[0] * AW), y = Math.round(r[1] * AW); g.save(); g.translate(x, y); work(g, i, 118, 168); g.restore(); }
    SHAPES.forEach(function (k, i) { var r = shapeUV(i), x = Math.round(r[0] * AW), y = Math.round(r[1] * AW); g.save(); g.translate(x, y); shape(g, k, 94); g.restore(); });
    BORD.forEach(function (c, k) { g.save(); g.translate(0, 1536 + k * 32); border(g, c, k < 12); g.restore(); });
    for (var gi = 0; gi < GLYPHS.length; gi++) { var gr = glyphUV(GLYPHS[gi]); g.save(); g.translate(Math.round(gr[0] * AW), Math.round(gr[1] * AW)); GADV[GLYPHS[gi]] = glyph(g, GLYPHS[gi]); g.restore(); }
    WORDS.forEach(function (W2, i) { var r = wordUV(i); g.save(); g.translate(Math.round(r[0] * AW), Math.round(r[1] * AW)); word(g, W2[0], W2[1] >= 0 ? SUBJ[W2[1]][2] : '#13a89e'); g.restore(); });
  }
  function border(g, c, scal) {   // 256 x 32: the outer edge at the top, scallops along the bottom; corrugated ribs across
    var base = c === 'gold' ? null : c === 'silver' ? null : c;
    var gr = g.createLinearGradient(0, 0, 256, 0); if (c === 'gold') { gr.addColorStop(0, '#b8860b'); gr.addColorStop(0.3, '#ffe27a'); gr.addColorStop(0.6, '#c9a227'); gr.addColorStop(1, '#fff1a8'); }
    else if (c === 'silver') { gr.addColorStop(0, '#8f969c'); gr.addColorStop(0.35, '#f1f3f5'); gr.addColorStop(0.7, '#a7aeb4'); gr.addColorStop(1, '#e3e6e9'); }
    g.fillStyle = base || gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 0);
    if (scal) { g.lineTo(256, 15); for (var i = 7; i >= 0; i--) g.arc(i * 32 + 16, 15, 16, 0, Math.PI, false); } else { g.lineTo(256, 30); g.lineTo(0, 30); }
    g.closePath(); g.fill(); g.save(); g.clip();
    for (var x = 0; x < 256; x += 4) { g.fillStyle = 'rgba(255,255,255,0.2)'; g.fillRect(x, 0, 1.5, 32); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x + 2.5, 0, 1.5, 32); }
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 0, 256, 2); g.restore(); }
  function glyph(g, ch) {   // 64 x 80: a cut-out letter, white card on a black mount
    g.font = '900 62px "Arial Black", "Helvetica Neue", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    var w = g.measureText(ch).width, k = Math.min(1, 50 / Math.max(1, w)); g.lineJoin = 'round'; g.save(); g.translate(32, 0); g.scale(k, 1);   // (squeezed to fit its cell where the face runs wide)
    g.lineWidth = 9; g.strokeStyle = '#111'; g.strokeText(ch, 2, 70); g.fillStyle = '#111'; g.fillText(ch, 2, 70);
    g.fillStyle = '#fbfbf8'; g.fillText(ch, -1, 67); g.lineWidth = 1; g.strokeStyle = 'rgba(0,0,0,0.12)'; g.strokeText(ch, -1, 67); g.restore();
    return Math.min(1, (w * k + 12) / 64); }
  function word(g, s, c) { g.fillStyle = '#fdfdfb'; g.fillRect(0, 0, 160, 40); g.fillStyle = c; g.fillRect(0, 0, 10, 40); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.strokeRect(0.5, 0.5, 159, 39); txt(g, s, 86, 27, 17, '#1d2733', 'bold', 'center', 138); }
  function shape(g, k, s) {
    var h = s / 2; g.lineJoin = 'round';
    function star(c) { g.fillStyle = c; g.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? h * 0.42 : h * 0.95; g.lineTo(h + Math.cos(a) * r, h + Math.sin(a) * r); } g.closePath(); g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,0.3)'; g.stroke(); }
    function bubble(c, t, think) { g.fillStyle = c; g.strokeStyle = '#222'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(h, h * 0.8, h * 0.9, h * 0.62, 0, 0, 7); g.fill(); g.stroke();
      if (think) { [[0.35, 1.6, 0.12], [0.2, 1.82, 0.07]].forEach(function (q) { g.beginPath(); g.arc(h * q[0] + h * 0.2, h * q[1], h * q[2], 0, 7); g.fill(); g.stroke(); }); }
      else { g.beginPath(); g.moveTo(h * 0.55, h * 1.3); g.lineTo(h * 0.3, h * 1.9); g.lineTo(h * 0.95, h * 1.36); g.fill(); g.stroke(); g.fillStyle = c; g.fillRect(h * 0.5, h * 1.2, h * 0.5, h * 0.12); }
      txt(g, t, h, h * 0.95, Math.round(s * 0.2), '#222', 'bold', 'center', s * 0.75); }
    switch (k) {
      case 'star': star('#ffd400'); break; case 'starg': star('#e8b923'); txt(g, 'STAR', h, h + 6, 14, '#7a4b00', 'bold', 'center'); break;
      case 'why': bubble('#ffffff', 'WHY?'); break; case 'how': bubble('#fff7c2', 'HOW?'); break; case 'think': bubble('#e3f2ff', 'THINK!', true); break;
      case 'bulb': g.fillStyle = '#ffe14d'; g.beginPath(); g.arc(h, h * 0.8, h * 0.62, 0, 7); g.fill(); g.fillStyle = '#9aa0a6'; g.fillRect(h * 0.68, h * 1.38, h * 0.64, h * 0.42); g.strokeStyle = '#555'; g.lineWidth = 2; for (var i = 0; i < 3; i++) { g.beginPath(); g.moveTo(h * 0.68, h * (1.48 + i * 0.12)); g.lineTo(h * 1.32, h * (1.48 + i * 0.12)); g.stroke(); } break;
      case 'heart': g.fillStyle = '#e63946'; g.beginPath(); g.moveTo(h, h * 1.75); g.bezierCurveTo(-h * 0.2, h * 0.9, h * 0.35, -h * 0.1, h, h * 0.55); g.bezierCurveTo(h * 1.65, -h * 0.1, h * 2.2, h * 0.9, h, h * 1.75); g.fill(); break;
      case 'cloud': g.fillStyle = '#ffffff'; g.strokeStyle = '#7aa7d6'; g.lineWidth = 3; g.beginPath(); [[0.6, 1.1, 0.4], [1.0, 0.8, 0.5], [1.45, 1.1, 0.4], [1.0, 1.25, 0.4]].forEach(function (q) { g.moveTo(h * q[0] + h * q[2], h * q[1]); g.arc(h * q[0], h * q[1], h * q[2], 0, 7); }); g.fill(); break;
      case 'tick': g.strokeStyle = '#2e9e44'; g.lineWidth = s * 0.16; g.lineCap = 'round'; g.beginPath(); g.moveTo(s * 0.18, s * 0.55); g.lineTo(s * 0.42, s * 0.78); g.lineTo(s * 0.84, s * 0.22); g.stroke(); break;
      case 'wow': g.fillStyle = '#ff5a1f'; g.beginPath(); for (var j = 0; j < 24; j++) { var a = j * Math.PI / 12, r = j % 2 ? h * 0.7 : h * 0.98; g.lineTo(h + Math.cos(a) * r, h + Math.sin(a) * r); } g.fill(); txt(g, 'WOW!', h, h + 7, 20, '#fff', 'bold', 'center'); break;
      case 'clock': g.fillStyle = '#ffffff'; g.beginPath(); g.arc(h, h, h * 0.97, 0, 7); g.fill(); g.strokeStyle = '#222'; for (var t = 0; t < 60; t++) { var a2 = t * Math.PI / 30, r0 = t % 5 ? h * 0.86 : h * 0.78; g.lineWidth = t % 5 ? 1 : 2.5; g.beginPath(); g.moveTo(h + Math.cos(a2) * r0, h + Math.sin(a2) * r0); g.lineTo(h + Math.cos(a2) * h * 0.92, h + Math.sin(a2) * h * 0.92); g.stroke(); }
        for (var n = 1; n <= 12; n++) { var a3 = n * Math.PI / 6 - Math.PI / 2; txt(g, String(n), h + Math.cos(a3) * h * 0.64, h + Math.sin(a3) * h * 0.64 + 4.5, 12, '#222', 'bold', 'center'); } break;
      case 'ten': g.fillStyle = '#ffd400'; g.beginPath(); g.arc(h, h, h * 0.9, 0, 7); g.fill(); g.strokeStyle = '#c99700'; g.lineWidth = 4; g.stroke(); txt(g, '10/10', h, h + 8, 22, '#7a4b00', 'bold', 'center'); break;
      case 'sun': g.fillStyle = '#ffb703'; for (var q = 0; q < 12; q++) { g.save(); g.translate(h, h); g.rotate(q * Math.PI / 6); g.beginPath(); g.moveTo(-6, -h * 0.55); g.lineTo(0, -h * 0.95); g.lineTo(6, -h * 0.55); g.fill(); g.restore(); } g.beginPath(); g.arc(h, h, h * 0.5, 0, 7); g.fill(); break;
      case 'rocket': g.fillStyle = '#e9ecef'; g.beginPath(); g.ellipse(h, h * 0.9, h * 0.3, h * 0.75, 0, 0, 7); g.fill(); g.fillStyle = '#e63946'; g.beginPath(); g.moveTo(h * 0.72, h * 1.2); g.lineTo(h * 0.45, h * 1.7); g.lineTo(h * 0.8, h * 1.55); g.fill(); g.beginPath(); g.moveTo(h * 1.28, h * 1.2); g.lineTo(h * 1.55, h * 1.7); g.lineTo(h * 1.2, h * 1.55); g.fill(); g.fillStyle = '#3a86ff'; g.beginPath(); g.arc(h, h * 0.75, h * 0.14, 0, 7); g.fill(); break;
      case 'key': g.fillStyle = '#13a89e'; g.beginPath(); for (var e = 0; e < 6; e++) { var a4 = e * Math.PI / 3; g.lineTo(h + Math.cos(a4) * h * 0.95, h + Math.sin(a4) * h * 0.95); } g.fill(); txt(g, 'KEY', h, h - 2, 16, '#fff', 'bold', 'center'); txt(g, 'WORDS', h, h + 16, 13, '#fff', 'bold', 'center'); break;
      default: g.fillStyle = '#8338ec'; g.beginPath(); g.arc(h, h, h * 0.9, 0, 7); g.fill(); txt(g, 'WELL', h, h - 1, 15, '#fff', 'bold', 'center'); txt(g, 'DONE!', h, h + 17, 15, '#fff', 'bold', 'center');
    }
  }
  // a laminated poster, 158 x 224
  function poster(g, k, W, H, S) {
    var C = S[2], R = RNG(k.length * 977 + k.charCodeAt(0) * 13), i, x, y;
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.fillStyle = '#fbfaf6'; g.fillRect(4, 4, W - 8, H - 8);
    function head(t, c) { g.fillStyle = c || C; g.fillRect(4, 4, W - 8, 30); txt(g, t, W / 2, 26, 15, '#fff', 'bold', 'center', W - 16); }
    function rows(list, y0, dy, px, col) { list.forEach(function (s, j) { txt(g, s, 12, y0 + j * dy, px || 10, col || '#222', 'bold', 'left', W - 24); }); }
    function lines(y0, n, dy) { for (var j = 0; j < n; j++) { g.fillStyle = '#b3b8bf'; g.fillRect(12, y0 + j * dy, W - 24 - (j * 17) % 40, 3); } }
    switch (k) {
      case 'pythag': head("PYTHAGORAS"); g.fillStyle = '#dbe8f7'; g.beginPath(); g.moveTo(30, 150); g.lineTo(130, 150); g.lineTo(30, 60); g.closePath(); g.fill(); g.strokeStyle = C; g.lineWidth = 3; g.stroke(); g.strokeRect(30, 136, 14, 14);
        txt(g, 'a', 20, 108, 16, '#c8323a'); txt(g, 'b', 78, 168, 16, '#c8323a'); txt(g, 'c', 86, 98, 16, '#c8323a'); txt(g, 'a\u00b2 + b\u00b2 = c\u00b2', W / 2, 200, 18, C, 'bold', 'center'); break;
      case 'area': head('AREA'); g.fillStyle = '#ffd6a5'; g.fillRect(14, 46, 54, 38); g.fillStyle = '#caffbf'; g.beginPath(); g.moveTo(84, 84); g.lineTo(144, 84); g.lineTo(114, 46); g.fill(); g.fillStyle = '#a0c4ff'; g.beginPath(); g.arc(41, 128, 24, 0, 7); g.fill(); g.fillStyle = '#ffadad'; g.beginPath(); g.moveTo(84, 150); g.lineTo(144, 150); g.lineTo(134, 110); g.lineTo(94, 110); g.fill();
        rows(['A = l x w', 'A = \u00bd b h', 'A = \u03c0 r\u00b2', 'A = \u00bd(a+b)h'], 176, 12, 10); break;
      case 'shakes': head('SHAKESPEARE', '#3c1f5c'); g.fillStyle = '#e9dcc5'; g.beginPath(); g.ellipse(W / 2, 92, 34, 44, 0, 0, 7); g.fill(); g.fillStyle = '#5b3a29'; g.beginPath(); g.ellipse(W / 2, 70, 30, 20, 0, Math.PI, 7); g.fill(); g.fillStyle = '#f2e8d5'; g.fillRect(W / 2 - 34, 132, 68, 12);
        txt(g, '"All the world\'s', W / 2, 168, 12, '#3c1f5c', 'italic', 'center', W - 20); txt(g, 'a stage"', W / 2, 184, 12, '#3c1f5c', 'italic', 'center'); txt(g, '1564 - 1616', W / 2, 208, 10, '#555', 'bold', 'center'); break;
      case 'persuade': head('PERSUADE!'); rows(['A  lliteration', 'F  acts', 'O  pinions', 'R  hetorical Qs', 'E  motive words', 'S  tatistics', 'T  hree (rule of)'], 56, 22, 12, '#2a2a2a'); g.fillStyle = C; for (i = 0; i < 7; i++) g.fillRect(8, 46 + i * 22, 3, 14); break;
      case 'timeline': head('IRISH HISTORY', '#8c2d19'); g.fillStyle = '#333'; g.fillRect(W / 2 - 2, 44, 4, H - 56); ['1169', '1594', '1609', '1690', '1801', '1921', '1998'].forEach(function (d, j) { y = 56 + j * 24; g.fillStyle = C; g.beginPath(); g.arc(W / 2, y, 5, 0, 7); g.fill(); txt(g, d, j % 2 ? W / 2 + 10 : W / 2 - 10, y + 4, 11, '#222', 'bold', j % 2 ? 'left' : 'right'); g.fillStyle = '#b3b8bf'; g.fillRect(j % 2 ? 12 : W / 2 + 10, y - 2, 52, 3); }); break;
      case 'ww1': head('1914 - 1918', '#4a4a3a'); g.fillStyle = '#7d8b5b'; g.fillRect(10, 40, W - 20, 90); g.fillStyle = '#c8102e'; for (i = 0; i < 5; i++) { x = 30 + R() * 100; y = 140 + R() * 50; g.beginPath(); for (var pp = 0; pp < 4; pp++) { g.moveTo(x, y); g.arc(x + Math.cos(pp * 1.57) * 6, y + Math.sin(pp * 1.57) * 6, 7, 0, 7); } g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); g.fillStyle = '#c8102e'; }
        txt(g, 'WE WILL REMEMBER THEM', W / 2, 212, 9, '#222', 'bold', 'center', W - 16); break;
      case 'worldmap': head('OUR WORLD', '#1b7f79'); g.fillStyle = '#a9d6e5'; g.fillRect(8, 40, W - 16, 120); g.fillStyle = '#6aa84f';
        [[0.18, 0.28, 0.14, 0.12], [0.26, 0.62, 0.07, 0.16], [0.5, 0.25, 0.07, 0.07], [0.52, 0.52, 0.09, 0.17], [0.7, 0.3, 0.2, 0.13], [0.82, 0.72, 0.07, 0.06]].forEach(function (q) { g.beginPath(); g.ellipse(8 + q[0] * (W - 16), 40 + q[1] * 120, q[2] * (W - 16), q[3] * 120, R() - 0.5, 0, 7); g.fill(); });
        g.fillStyle = '#c8323a'; g.beginPath(); g.arc(8 + 0.48 * (W - 16), 40 + 0.2 * 120, 3, 0, 7); g.fill(); rows(['7 continents', '5 oceans', 'You are here: Enniskillen'], 178, 14, 10); break;
      case 'watercycle': head('THE WATER CYCLE', '#2f6fb3'); g.fillStyle = '#4b88b5'; g.fillRect(8, 150, W - 16, 30); g.fillStyle = '#6aa84f'; g.beginPath(); g.moveTo(80, 150); g.lineTo(150, 80); g.lineTo(150, 150); g.fill(); g.fillStyle = '#ffffff'; g.strokeStyle = '#7aa7d6'; g.lineWidth = 2; g.beginPath(); g.ellipse(60, 64, 30, 14, 0, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#ffb703'; g.beginPath(); g.arc(130, 54, 12, 0, 7); g.fill(); g.strokeStyle = '#2f6fb3'; g.lineWidth = 2; g.beginPath(); g.moveTo(40, 140); g.lineTo(40, 86); g.moveTo(90, 76); g.lineTo(120, 110); g.stroke(); rows(['Evaporation', 'Condensation', 'Precipitation'], 196, 10, 9); break;
      case 'couleurs': head('LES COULEURS', '#d9822b'); [['rouge', '#e63946'], ['bleu', '#1d6fd1'], ['vert', '#2e9e44'], ['jaune', '#f4c430'], ['noir', '#222'], ['blanc', '#fff'], ['rose', '#ff8fab'], ['gris', '#8d99ae']].forEach(function (q, j) { y = 44 + j * 22; g.fillStyle = q[1]; g.fillRect(14, y, 28, 16); g.strokeStyle = '#999'; g.strokeRect(14, y, 28, 16); txt(g, q[0], 52, y + 13, 13, '#222', 'bold'); }); break;
      case 'tiempo': head('\u00bfQUE TIEMPO HACE?', '#aa151b'); [['Hace sol', '#ffb703'], ['Llueve', '#2f6fb3'], ['Hace viento', '#8ecae6'], ['Nieva', '#dfe7ec'], ['Hace frio', '#a0c4ff']].forEach(function (q, j) { y = 50 + j * 34; g.fillStyle = q[1]; g.beginPath(); g.arc(28, y + 8, 12, 0, 7); g.fill(); txt(g, q[0], 50, y + 13, 13, '#222', 'bold'); }); break;
      case 'faiths': head('WORLD FAITHS', '#b08d1a'); ['Christianity', 'Islam', 'Judaism', 'Hinduism', 'Buddhism', 'Sikhism'].forEach(function (s, j) { y = 48 + j * 28; g.fillStyle = ['#c8102e', '#2e9e44', '#1d6fd1', '#f08a24', '#e8b923', '#13a89e'][j]; g.beginPath(); g.arc(24, y + 8, 10, 0, 7); g.fill(); txt(g, s, 42, y + 13, 12, '#222', 'bold'); }); break;
      case 'bigq': head('BIG QUESTIONS', C); ['Is there a God?', 'What makes us human?', 'Why is there suffering?', 'What happens after death?', 'How should we live?'].forEach(function (s, j) { g.fillStyle = j % 2 ? '#fff3c4' : '#e7f0ff'; rr(g, 10, 44 + j * 34, W - 20, 28, 8); g.fill(); txt(g, s, W / 2, 62 + j * 34, 11, '#222', 'bold', 'center', W - 30); }); break;
      case 'heart': head('THE HEART', '#c1121f'); g.fillStyle = '#c1121f'; g.beginPath(); g.moveTo(W / 2, 170); g.bezierCurveTo(10, 110, 40, 40, W / 2, 80); g.bezierCurveTo(118, 40, 148, 110, W / 2, 170); g.fill(); g.fillStyle = '#2f6fb3'; g.fillRect(52, 50, 12, 40); g.fillStyle = '#e63946'; g.fillRect(84, 44, 14, 40); rows(['Atria  Ventricles  Valves'], 196, 12, 9); break;
      case 'plantcell': head('PLANT CELL', '#2e8b3e'); g.fillStyle = '#d8f3c4'; g.strokeStyle = '#2e8b3e'; g.lineWidth = 4; g.fillRect(24, 46, W - 48, 130); g.strokeRect(24, 46, W - 48, 130); g.fillStyle = '#a7c4e8'; g.fillRect(50, 80, 60, 60); g.fillStyle = '#7b4bb0'; g.beginPath(); g.arc(46, 64, 12, 0, 7); g.fill(); g.fillStyle = '#3c9a4e'; for (i = 0; i < 6; i++) { g.beginPath(); g.ellipse(36 + R() * 86, 60 + R() * 100, 7, 4, R() * 3, 0, 7); g.fill(); } rows(['Cell wall, vacuole, chloroplasts'], 196, 12, 9); break;
      case 'periodic': head('PERIODIC TABLE', '#2e8b3e'); var EL = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca'.split(' '); var PC2 = ['#f4a261', '#e9c46a', '#8ecae6', '#90be6d', '#f28482'];
        for (var pr = 0; pr < 7; pr++) for (var pc = 0; pc < 9; pc++) { if (pr === 0 && pc > 0 && pc < 8) continue; if (pr < 3 && pc > 1 && pc < 6 && pr > 0) continue; x = 8 + pc * 16; y = 44 + pr * 20; g.fillStyle = PC2[(pc < 2 ? 0 : pc > 7 ? 3 : 1 + (pr + pc) % 2)]; g.fillRect(x, y, 15, 19); var ei = pr * 9 + pc; if (ei < EL.length) txt(g, EL[ei], x + 7.5, y + 13, 8, '#222', 'bold', 'center'); }
        rows(['118 elements'], 200, 12, 10); break;
      case 'hazards': head('HAZARD SYMBOLS', '#c8102e'); for (i = 0; i < 6; i++) { x = 30 + (i % 3) * 48; y = 66 + Math.floor(i / 3) * 70; g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillStyle = '#fff'; g.strokeStyle = '#c8102e'; g.lineWidth = 4; g.fillRect(-16, -16, 32, 32); g.strokeRect(-16, -16, 32, 32); g.restore(); g.fillStyle = '#111'; txt(g, '!', x, y + 7, 20, '#111', 'bold', 'center'); } rows(['Know them. Respect them.'], 208, 12, 9); break;
      case 'emspec': head('EM SPECTRUM', '#2e8b3e'); ['#7b2cbf', '#3a0ca3', '#4361ee', '#2e9e44', '#f4c430', '#f77f00', '#d00000'].forEach(function (c2, j) { g.fillStyle = c2; g.fillRect(10 + j * ((W - 20) / 7), 50, (W - 20) / 7 + 1, 40); });
        g.strokeStyle = '#222'; g.lineWidth = 2; g.beginPath(); for (x = 10; x < W - 10; x++) g.lineTo(x, 120 + Math.sin((x - 10) * (0.04 + (x - 10) * 0.0012)) * 14); g.stroke(); rows(['Radio  Micro  IR  Visible', 'UV  X-ray  Gamma'], 170, 16, 10); break;
      case 'circsym': head('CIRCUIT SYMBOLS', '#2e8b3e'); for (i = 0; i < 6; i++) { x = 20 + (i % 2) * 70; y = 58 + Math.floor(i / 2) * 50; g.strokeStyle = '#222'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 50, y); g.stroke(); g.fillStyle = '#fff';
        if (i === 0) { g.fillRect(x + 15, y - 6, 20, 12); g.strokeRect(x + 15, y - 6, 20, 12); } else if (i === 1) { g.beginPath(); g.arc(x + 25, y, 9, 0, 7); g.fill(); g.stroke(); } else if (i === 2) { g.fillRect(x + 20, y - 10, 10, 20); g.fillStyle = '#222'; g.fillRect(x + 20, y - 10, 2, 20); g.fillRect(x + 28, y - 6, 2, 12); } else { g.beginPath(); g.arc(x + 25, y, 8, 0, 7); g.stroke(); }
        txt(g, ['resistor', 'lamp', 'cell', 'motor', 'ammeter', 'voltmeter'][i], x + 25, y + 22, 9, '#333', 'bold', 'center'); } break;
      case 'labsafety': head('LAB SAFETY', '#f4c430'); g.fillStyle = '#222'; txt(g, 'LAB SAFETY', W / 2, 26, 15, '#222', 'bold', 'center'); rows(['1. Goggles on', '2. Bags under benches', '3. Hair tied back', '4. No eating or drinking', '5. Report spills', '6. Walk, never run'], 56, 24, 11); break;
      case 'swot': head('SWOT'); [['S', '#90be6d'], ['W', '#f94144'], ['O', '#277da1'], ['T', '#f9c74f']].forEach(function (q, j) { x = 10 + (j % 2) * 70; y = 44 + Math.floor(j / 2) * 84; g.fillStyle = q[1]; g.fillRect(x, y, 68, 82); txt(g, q[0], x + 34, y + 54, 40, '#fff', 'bold', 'center'); }); break;
      case 'fourps': head('THE 4 Ps'); ['PRODUCT', 'PRICE', 'PLACE', 'PROMOTION'].forEach(function (s, j) { g.fillStyle = ['#264653', '#2a9d8f', '#e9c46a', '#e76f51'][j]; rr(g, 12, 46 + j * 42, W - 24, 34, 8); g.fill(); txt(g, s, W / 2, 69 + j * 42, 14, '#fff', 'bold', 'center'); }); break;
      case 'binary': head('BINARY', '#1d3557'); [128, 64, 32, 16, 8, 4, 2, 1].forEach(function (v, j) { x = 8 + j * 18.2; g.fillStyle = '#e8f0ff'; g.fillRect(x, 52, 17, 24); txt(g, String(v), x + 8.5, 68, v > 99 ? 7 : 9, '#1d3557', 'bold', 'center'); g.fillStyle = j % 3 ? '#1d3557' : '#e63946'; g.fillRect(x, 80, 17, 24); txt(g, j % 3 ? '0' : '1', x + 8.5, 97, 12, '#fff', 'bold', 'center'); });
        rows(['8 bits = 1 byte', '1024 bytes = 1 KB', '10010010 = 146'], 136, 22, 11); break;
      case 'pycheat': head('PYTHON', '#1e3a5f'); g.fillStyle = '#1e1e2e'; g.fillRect(8, 40, W - 16, H - 52); [['print("Hi")', '#98c379'], ['x = input()', '#61afef'], ['if x == 3:', '#c678dd'], ['for i in range(5):', '#c678dd'], ['while True:', '#c678dd'], ['def go():', '#e5c07b'], ['return x', '#e06c75'], ['# comment', '#7f848e']].forEach(function (q, j) { g.font = '11px Consolas, monospace'; g.fillStyle = q[1]; g.textAlign = 'left'; g.fillText(q[0], 14, 60 + j * 20); }); break;
      case 'notevalues': head('NOTE VALUES', '#a4161a'); ['Semibreve 4', 'Minim 2', 'Crotchet 1', 'Quaver \u00bd', 'Semiquaver \u00bc'].forEach(function (s, j) { y = 56 + j * 32; g.fillStyle = '#111'; g.beginPath(); g.ellipse(26, y + 6, 8, 5.5, -0.35, 0, 7); if (j < 2) { g.lineWidth = 2; g.strokeStyle = '#111'; g.stroke(); } else g.fill(); if (j > 0) g.fillRect(32, y - 22, 2, 28); txt(g, s, 46, y + 10, 12, '#222', 'bold'); }); break;
      case 'elements': head('MAD T SHIRT', '#a4161a'); rows(['M elody', 'A rticulation', 'D ynamics', 'T exture', 'S tructure', 'H armony', 'I nstrumentation', 'R hythm', 'T empo'], 54, 18, 11); break;
      case 'colourwheel': head('COLOUR WHEEL', '#c2185b'); var CW2 = ['#e63946', '#f3722c', '#f8961e', '#f9c74f', '#90be6d', '#43aa8b', '#277da1', '#577590', '#7b4bb0', '#b5179e', '#f72585', '#d00000']; for (i = 0; i < 12; i++) { g.fillStyle = CW2[i]; g.beginPath(); g.moveTo(W / 2, 120); g.arc(W / 2, 120, 62, i * 0.5236, (i + 1) * 0.5236); g.fill(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(W / 2, 120, 20, 0, 7); g.fill(); break;
      case 'artelements': head('ELEMENTS OF ART', '#c2185b'); ['LINE', 'SHAPE', 'COLOUR', 'TONE', 'TEXTURE', 'FORM', 'SPACE'].forEach(function (s, j) { g.fillStyle = ['#e63946', '#f77f00', '#fcbf49', '#90be6d', '#277da1', '#7b4bb0', '#c2185b'][j]; g.fillRect(10, 44 + j * 25, 20, 20); txt(g, s, 40, 60 + j * 25, 13, '#222', 'bold'); }); break;
      case 'eatwell': head('EATWELL GUIDE', '#5b8c19'); [['#5dab4b', 0, 2.3], ['#f6c046', 2.3, 4.2], ['#e8668a', 4.2, 5.0], ['#5aa4d8', 5.0, 5.7], ['#9d6bb8', 5.7, 6.283]].forEach(function (e) { g.fillStyle = e[0]; g.beginPath(); g.moveTo(W / 2, 118); g.arc(W / 2, 118, 64, e[1], e[2]); g.fill(); }); rows(['5 A DAY  -  6-8 drinks'], 204, 12, 10); break;
      case 'hygiene': head('THE 4 Cs', '#5b8c19'); ['CLEANING', 'COOKING', 'CHILLING', 'CROSS-CONTAMINATION'].forEach(function (s, j) { g.fillStyle = ['#2a9d8f', '#e76f51', '#277da1', '#c8102e'][j]; rr(g, 10, 46 + j * 42, W - 20, 34, 8); g.fill(); txt(g, s, W / 2, 69 + j * 42, 12, '#fff', 'bold', 'center', W - 30); }); break;
      case 'workshop': head('WORKSHOP RULES', '#e76f51'); rows(['Apron and goggles on', 'Long hair tied back', 'Ask before using machines', 'Keep your bench tidy', 'Report any damage', 'Walk, never run'], 56, 24, 11); g.fillStyle = '#f4c430'; g.fillRect(8, 196, W - 16, 18); txt(g, 'SAFETY FIRST', W / 2, 210, 11, '#222', 'bold', 'center'); break;
      case 'gearsp': head('GEARS', '#e76f51'); g.save(); g.translate(8, 40); diagram(g, 'gears', W - 16, H - 52, '#e76f51'); g.restore(); break;
      case 'fitness': head('COMPONENTS OF FITNESS', '#c1121f'); rows(['Stamina', 'Strength', 'Speed', 'Flexibility', 'Agility', 'Balance', 'Power', 'Coordination'], 56, 20, 12); break;
      case 'muscles': head('MUSCLES', '#c1121f'); g.fillStyle = '#e8b4a0'; g.beginPath(); g.arc(W / 2, 54, 12, 0, 7); g.fill(); g.fillRect(W / 2 - 16, 66, 32, 64); g.fillRect(W / 2 - 30, 68, 12, 56); g.fillRect(W / 2 + 18, 68, 12, 56); g.fillRect(W / 2 - 16, 130, 13, 62); g.fillRect(W / 2 + 3, 130, 13, 62); g.fillStyle = '#c1121f'; g.fillRect(W / 2 - 14, 72, 28, 20); g.fillRect(W / 2 - 14, 140, 10, 30); g.fillRect(W / 2 + 4, 140, 10, 30); break;
      case 'mindset': case 'mindset2': head('GROWTH MINDSET', k === 'mindset' ? C : '#8338ec'); ['"I can\'t do it... YET"', 'Mistakes help me learn', 'I like a challenge', 'Effort makes me better', 'Feedback helps me grow'].forEach(function (s, j) { g.fillStyle = j % 2 ? '#f1e6ff' : '#e6fff4'; rr(g, 10, 44 + j * 34, W - 20, 28, 8); g.fill(); txt(g, s, W / 2, 62 + j * 34, 11, '#222', 'bold', 'center', W - 28); }); break;
      case 'reading': head('READING', '#3a86ff'); rows(['Predict', 'Question', 'Clarify', 'Summarise', 'Visualise'], 60, 26, 14); break;
      case 'ucas': head('UCAS', '#3d405b'); rows(['Sep - research', 'Oct - draft statement', 'Dec - reference', 'Jan - deadline', 'Spring - offers', 'Aug - results'], 56, 24, 11); break;
      case 'studysmart': head('STUDY SMART', '#3d405b'); rows(['Retrieval practice', 'Spaced revision', 'Interleaving', 'Dual coding', 'Sleep well'], 60, 28, 12); break;
      case 'welcome': head('WELCOME!', '#3d5a80'); txt(g, 'Ready', W / 2, 90, 20, '#3d5a80', 'bold', 'center'); txt(g, 'Respectful', W / 2, 130, 20, '#2e9e44', 'bold', 'center'); txt(g, 'Safe', W / 2, 170, 20, '#c8102e', 'bold', 'center'); break;
      case 'rules': case 'ready': head('IN THIS ROOM', '#3d5a80'); rows(['We listen', 'We try our best', 'We are kind', 'We ask for help', 'We are on time'], 58, 28, 13); break;
      case 'command': head('COMMAND WORDS', '#13a89e'); rows(['Describe - say what', 'Explain - say why', 'Evaluate - judge', 'Compare - same/different', 'Analyse - break down', 'Justify - give reasons'], 56, 24, 10); break;
      case 'fireaction': g.fillStyle = '#1d4e9e'; g.fillRect(4, 4, W - 8, H - 8); txt(g, 'FIRE ACTION', W / 2, 30, 16, '#fff', 'bold', 'center'); g.fillStyle = '#fff'; g.fillRect(10, 40, W - 20, H - 52); lines(56, 9, 16); g.fillStyle = '#c8102e'; g.fillRect(14, 46, 26, 6); break;
      case 'connectives': head('CONNECTIVES', '#f08a24'); rows(['However', 'Furthermore', 'Therefore', 'In contrast', 'For example', 'Consequently'], 58, 24, 12); break;
      case 'numeracy': head('NUMERACY', '#1f5fa8'); for (i = 0; i < 10; i++) for (var j2 = 0; j2 < 10; j2++) { g.fillStyle = (i + j2) % 2 ? '#e6efff' : '#ffffff'; g.fillRect(12 + j2 * 13.4, 42 + i * 14, 13, 13); txt(g, String((i + 1) * (j2 + 1)), 18.5 + j2 * 13.4, 52 + i * 14, 6, '#1f5fa8', 'bold', 'center'); } rows(['BIDMAS', '% = out of 100'], 196, 14, 10); break;
      default: head(k.toUpperCase()); lines(50, 9, 16);
    }
    g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 1; g.strokeRect(4.5, 4.5, W - 9, H - 9);
  }
  // a pupil's work, 118 x 168 (A4): essays, posters, worksheets, mind maps, drawings, poems - handwriting, a teacher's green pen
  function work(g, i, W, H) {
    var R = RNG(i * 7919 + 17), kind = i % 6, S = SUBJ[(i * 5) % GENERIC], C = S[2], pen = R() < 0.6 ? '#1e3a8a' : '#202020', y, j;
    g.fillStyle = '#fdfdfa'; g.fillRect(0, 0, W, H);
    if (kind === 0) {   // a written piece on lined paper
      g.fillStyle = '#c94a4a'; g.fillRect(14, 0, 1, H); for (y = 22; y < H - 6; y += 8) { g.fillStyle = '#bcd0e8'; g.fillRect(0, y, W, 0.8); }
      txt(g, S[4].split(':')[0].slice(0, 18), 18, 15, 9, pen, 'bold', 'left', W - 22, HAND); for (y = 29; y < H - 10; y += 8) scribble(g, 18, y, W - 24 - (R() < 0.15 ? 30 : 0), pen, R, 0.9);
      g.strokeStyle = '#18a34a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(W - 34, H - 16); g.lineTo(W - 30, H - 12); g.lineTo(W - 22, H - 22); g.stroke(); txt(g, ['A', 'B+', 'A*', '7/10', '18/20'][i % 5], W - 18, H - 12, 9, '#18a34a', 'bold', 'center', 30, HAND);
    } else if (kind === 1) {   // a project poster: a bubble-lettered title, a picture, boxes of writing
      var T = S[3][i % 4]; g.lineJoin = 'round'; g.font = 'bold 15px ' + HAND; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#222'; g.strokeText(T, W / 2, 22); g.fillStyle = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'][i % 5]; g.fillText(T, W / 2, 22);
      g.fillStyle = ['#ffd6a5', '#caffbf', '#9bf6ff', '#bdb2ff', '#ffc6ff'][i % 5]; rr(g, 12, 32, W - 24, 58, 6); g.fill(); g.fillStyle = C; g.beginPath(); g.arc(W / 2, 61, 18, 0, 7); g.fill(); g.fillStyle = '#ffd400'; g.beginPath(); g.arc(W / 2 + 18, 46, 7, 0, 7); g.fill();
      for (j = 0; j < 2; j++) { g.strokeStyle = '#888'; g.lineWidth = 1; g.strokeRect(10 + j * 52, 98, 46, 60); for (y = 108; y < 154; y += 7) scribble(g, 13 + j * 52, y, 40, pen, R, 0.8); }
    } else if (kind === 2) {   // a worksheet: a printed head, a hand-drawn graph
      g.fillStyle = '#e8e8e8'; g.fillRect(6, 6, W - 12, 16); txt(g, 'Name: ............  Class: 10' + 'ABC'[i % 3], 10, 17, 7, '#444', 'normal', 'left', W - 20);
      g.strokeStyle = '#ccd'; g.lineWidth = 0.5; for (j = 0; j <= 10; j++) { g.beginPath(); g.moveTo(14 + j * 9, 32); g.lineTo(14 + j * 9, 122); g.moveTo(14, 32 + j * 9); g.lineTo(104, 32 + j * 9); g.stroke(); }
      g.strokeStyle = pen; g.lineWidth = 1.4; g.beginPath(); g.moveTo(14, 122); g.lineTo(14, 32); g.moveTo(14, 122); g.lineTo(104, 122); g.stroke(); g.strokeStyle = '#d62828'; g.beginPath(); for (j = 0; j <= 90; j += 3) g.lineTo(14 + j, 120 - Math.pow(j / 90, 1.6) * 80 + Math.sin(j * 0.3) * 1.5); g.stroke();
      for (y = 134; y < H - 6; y += 8) scribble(g, 10, y, W - 20, pen, R, 0.8);
    } else if (kind === 3) {   // a mind map in felt tips
      var cols2 = ['#e63946', '#f77f00', '#2a9d8f', '#3a86ff', '#8338ec', '#2e9e44']; g.fillStyle = '#fff3b0'; g.beginPath(); g.ellipse(W / 2, H / 2, 28, 16, 0, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 1.2; g.stroke(); txt(g, S[3][i % 4].slice(0, 9), W / 2, H / 2 + 3, 8, '#222', 'bold', 'center', 50, HAND);
      for (j = 0; j < 6; j++) { var a = j * 1.047 + 0.4, x2 = W / 2 + Math.cos(a) * 40, y2 = H / 2 + Math.sin(a) * 58; g.strokeStyle = cols2[j]; g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * 26, H / 2 + Math.sin(a) * 15); g.quadraticCurveTo(W / 2 + Math.cos(a + 0.3) * 30, H / 2 + Math.sin(a + 0.3) * 40, x2, y2); g.stroke(); scribble(g, x2 - 18, y2 + 2, 36, cols2[j], R, 1); scribble(g, x2 - 14, y2 + 9, 28, '#333', R, 0.7); }
    } else if (kind === 4) {   // a drawing in coloured pencil: a landscape or a still life
      g.fillStyle = '#f7f3ea'; g.fillRect(0, 0, W, H); var hz = 70 + R() * 30;
      for (j = 0; j < 260; j++) { var px = R() * W, py = R() * H, c2 = py < hz ? ['#9ecbe8', '#b9dbf0', '#ffffff'][j % 3] : py < hz + 20 ? ['#6a8e4e', '#87a96b', '#4f6f3a'][j % 3] : ['#7fae5b', '#5b8c3a', '#a3c585', '#c9b37e'][j % 4];
        g.strokeStyle = c2; g.globalAlpha = 0.55; g.lineWidth = 1.6; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 6, py - 4); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = '#6b4f3a'; g.fillRect(W * 0.66, hz - 26, 5, 30); g.fillStyle = '#3f6e35'; g.beginPath(); g.arc(W * 0.66 + 2, hz - 30, 15, 0, 7); g.fill(); txt(g, ['Lough Erne', 'The Castle', 'Portora', 'Autumn'][i % 4], W - 6, H - 6, 7, '#444', 'normal', 'right', 60, HAND);
    } else {   // a poem, centred, with doodles
      txt(g, ['The Lough', 'Rain', 'My Town', 'Winter'][i % 4], W / 2, 20, 11, pen, 'bold', 'center', W - 20, HAND);
      for (y = 34; y < H - 22; y += 9) { var lw = 40 + R() * 50; if ((y - 34) % 45 > 34) continue; scribble(g, (W - lw) / 2, y, lw, pen, R, 0.9); }
      for (j = 0; j < 5; j++) { g.fillStyle = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'][j]; g.beginPath(); g.arc(10 + j * 24, H - 10, 3.5, 0, 7); g.fill(); }
    }
    g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 1; g.strokeRect(0.5, 0.5, W - 1, H - 1);
  }

  // ---- geometry: pieces built in world space on a wall frame (o: a point on the wall's face, n: into the room, u: along it, left to
  //  right as you face the wall; y0: the frame's foot). Positions in the frame: x along, y up, d out from the wall ----
  function Fr(o, n, y0) { var l = Math.hypot(n[0], n[1]) || 1, nx = n[0] / l, nz = n[1] / l; return { o: o, nx: nx, nz: nz, ux: nz, uz: -nx, y0: y0 }; }
  function wp(F, x, y, d) { return [F.o[0] + F.ux * x + F.nx * d, F.y0 + y, F.o[1] + F.uz * x + F.nz * d]; }
  function prim(P, N) { return { p: P, n: N }; }
  // a flat piece showing part of an atlas: (cx, cy) its centre, w x h, turned rot in the wall's plane; uv = [u0, v0, u1, v1] (v0 its top);
  //  curl lifts its bottom right corner off the board; extra: the blue number (a strip's index + 1, or the screen's lesson)
  function face(B, F, cx, cy, w, h, d, uv, mat, rot, curl, extra, tile) {
    var c = Math.cos(rot || 0), s = Math.sin(rot || 0), N = [F.nx, 0, F.nz], P = [], NN = [], UV = [], G = curl ? 2 : 1;
    function pt(a, b) { var lx = (a - 0.5) * w, ly = (b - 0.5) * h, x = cx + lx * c - ly * s, y = cy + lx * s + ly * c, lift = curl ? curl * Math.max(0, a - 0.45) * Math.max(0, 0.55 - b) / (0.55 * 0.55) : 0;
      return { p: wp(F, x, y, d + lift), uv: tile ? [tile[0] + a * tile[1], 1 - b] : [uv[0] + (uv[2] - uv[0]) * a, uv[1] + (uv[3] - uv[1]) * (1 - b)] }; }
    for (var i = 0; i < G; i++) for (var j = 0; j < G; j++) { var a0 = i / G, a1 = (i + 1) / G, b0 = j / G, b1 = (j + 1) / G, q = [pt(a0, b0), pt(a1, b0), pt(a1, b1), pt(a0, b1)];
      [0, 1, 2, 0, 2, 3].forEach(function (k) { P.push(q[k].p); NN.push(N); UV.push(q[k].uv); }); }
    B.addUV(prim(P, NN), IDM, UV, extra || 0, mat); }
  // a box standing out from the wall: x0..x1, y0..y1, from depth d0 to d1 (no back)
  function slab(B, F, x0, y0, x1, y1, d0, d1, col, mat) {
    var a = wp(F, x0, y0, d1), b = wp(F, x1, y0, d1), c = wp(F, x1, y1, d1), e = wp(F, x0, y1, d1), a0 = wp(F, x0, y0, d0), b0 = wp(F, x1, y0, d0), c0 = wp(F, x1, y1, d0), e0 = wp(F, x0, y1, d0);
    var N = [F.nx, 0, F.nz], U = [F.ux, 0, F.uz], Ln = [-F.ux, 0, -F.uz], P = [], NN = [];
    function q(p1, p2, p3, p4, n) { [p1, p2, p3, p1, p3, p4].forEach(function (p) { P.push(p); NN.push(n); }); }
    q(a, b, c, e, N); q(e, c, c0, e0, [0, 1, 0]); q(a0, b0, b, a, [0, -1, 0]); q(b, b0, c0, c, U); q(a0, a, e, e0, Ln);
    B.add(prim(P, NN), IDM, typeof col === 'string' ? hex(col) : col, mat); }

  // ---- a display board ----
  // opt: { o, n, y0 (its foot), w, h, sj (subject), title, side (a side board), seed, clock }
  function board(B, opt) {
    // (the walls' plaster stands a little in front of where their colliders end: the board is set 35 mm out from that and its frame and
    //  felt run back into the wall, so it sits on the plaster whatever the lining's depth, with nothing of it inside the wall's face)
    // (v331: centred on the point it was given - the point displays.js checked - not starting from it)
    var nl = Math.hypot(opt.n[0], opt.n[1]) || 1, nnx = opt.n[0] / nl, nnz = opt.n[1] / nl, w = opt.w, h = opt.h;
    var F = Fr([opt.o[0] + nnx * 0.035 - nnz * w / 2, opt.o[1] + nnz * 0.035 + nnx * w / 2], opt.n, opt.y0), S = SUBJ[opt.sj], R = RNG((opt.seed || 1) * 2654435761 + opt.sj * 97), MT = MAT;
    var PR = PAIRS[Math.floor(R() * PAIRS.length)], back = PR[0], bi = PR[1]; (BC.__boards = BC.__boards || []).push([+opt.o[0].toFixed(3), +opt.o[1].toFixed(3), +nnx.toFixed(3), +nnz.toFixed(3), +opt.y0.toFixed(2), +w.toFixed(2), +h.toFixed(2), opt.clock ? 1 : 0]);
    // the aluminium frame and the felt inside it
    var FW = 0.026, FD = 0.024;
    slab(B, F, 0, h - FW, w, h, -0.05, FD, '#c2c6cb', MT.steel); slab(B, F, 0, 0, w, FW, -0.05, FD, '#c2c6cb', MT.steel);
    slab(B, F, 0, FW, FW, h - FW, -0.05, FD, '#c2c6cb', MT.steel); slab(B, F, w - FW, FW, w, h - FW, -0.05, FD, '#c2c6cb', MT.steel);
    slab(B, F, FW, FW, w - FW, h - FW, -0.05, 0.004, back, MT.fabric);
    // the border: scalloped corrugated strips round the inside edge (top and bottom full width, the sides between)
    var BW = 0.05, ins = FW, len = w - 2 * ins, rep = 0.4, D1 = 0.012;
    face(B, F, w / 2, h - ins - BW / 2, len, BW, D1, null, MT.print, 0, 0, bi + 1, [0, len / rep]);
    face(B, F, w / 2, ins + BW / 2, len, BW, D1, null, MT.print, Math.PI, 0, bi + 1, [0, len / rep]);
    var sl = h - 2 * ins - 2 * BW; face(B, F, ins + BW / 2, h / 2, sl, BW, D1, null, MT.print, Math.PI / 2, 0, bi + 1, [0, sl / rep]); face(B, F, w - ins - BW / 2, h / 2, sl, BW, D1, null, MT.print, -Math.PI / 2, 0, bi + 1, [0, sl / rep]);
    var X0 = ins + BW + 0.04, X1 = w - ins - BW - 0.04, Y0 = ins + BW + 0.04, Y1 = h - ins - BW - 0.03, D2 = 0.012, D3 = 0.021;
    // the title in cut-out letters, centred along the top
    var title = (opt.title || (opt.side ? ['OUR WORK', 'STAR WORK', 'WORK WE ARE PROUD OF', 'KEY WORDS', 'LOOK WHAT WE DID!'][Math.floor(R() * 5)] : S[1])).toUpperCase().replace(/[^A-Z0-9&!?'\-. ]/g, ''), LH = Math.min(0.13, (X1 - X0) / (title.length * 0.78 + 1));
    if (title.length * LH * 0.78 > X1 - X0) title = title.split(' ')[0];
    var tw = 0; title.split('').forEach(function (ch) { tw += ch === ' ' ? LH * 0.4 : LH * 0.8 * (GADV[ch] || 0.85) + LH * 0.04; });
    var tx = (X0 + X1) / 2 - tw / 2;
    title.split('').forEach(function (ch) { if (ch === ' ') { tx += LH * 0.4; return; } var adv = LH * 0.8 * (GADV[ch] || 0.85), u = glyphUV(ch); if (u) face(B, F, tx + adv / 2, Y1 - LH / 2, LH * 0.8, LH, D2, u, MT.print, (R() - 0.5) * 0.08); tx += adv + LH * 0.04; });
    var top = Y1 - LH - 0.05;
    // a laminated poster at one or both ends; pupils' work in between, mounted on coloured card, pinned; keyword cards along the foot
    var PW = Math.min(0.44, (top - Y0) * 0.7), PH = PW * 1.414, cards = !opt.side && w > 2.6, foot = cards ? Y0 + 0.08 : Y0, xa = X0, xb = X1;
    if (PH > top - foot) { PH = top - foot; PW = PH / 1.414; }
    var plist = S[8].concat(['command', 'mindset2', 'connectives', 'numeracy', 'ready']), pk = Math.floor(R() * 2);
    function postAt(x) { var kk = plist[pk++ % plist.length], u = posterUV(PKIND[kk] != null ? PKIND[kk] : 0); face(B, F, x, (top + foot) / 2, PW, PH, D2, u, MT.laminate, (R() - 0.5) * 0.02); pin(x - PW / 2 + 0.03, (top + foot) / 2 + PH / 2 - 0.03); pin(x + PW / 2 - 0.03, (top + foot) / 2 + PH / 2 - 0.03); }
    function pin(x, y) { var c = ['#e63946', '#1d6fd1', '#f4c430', '#2e9e44', '#f5f5f5', '#222'][Math.floor(R() * 6)]; slab(B, F, x - 0.006, y - 0.006, x + 0.006, y + 0.006, 0.004, D3 + 0.012, c, MT.plastic); }
    if (w > 1.5) { postAt(X0 + PW / 2); xa = X0 + PW + 0.06; }
    if (w > 3.0) { postAt(X1 - PW / 2); xb = X1 - PW - 0.06; }
    // a speech bubble or a star by the title, if there is room
    if (w > 2.2) { var sk = Math.floor(R() * SHAPES.length); if (SHAPES[sk] === 'clock') sk = 0; var ss = 0.2; face(B, F, Math.min(X1 - ss * 0.62, (X0 + X1) / 2 + tw / 2 + ss * 0.7), Y1 - ss * 0.62, ss, ss, D2, shapeUV(sk), MT.print, (R() - 0.5) * 0.3); }   // (v331: wholly inside the border, tilted or not)
    // the work: two rows of A4 (portrait), each on a card mount a little bigger, a pin at its top corners
    var SW = 0.21, SH = 0.297, MW = 0.24, MH = 0.33, rowsN = Math.max(1, Math.min(2, Math.floor((top - foot) / (MH + 0.03)))), colsN = Math.max(0, Math.floor((xb - xa) / (MW + 0.035)));
    if (colsN > 0) { var gx = (xb - xa - colsN * MW) / (colsN + 1), gy = (top - foot - rowsN * MH) / (rowsN + 1);
      for (var rI = 0; rI < rowsN; rI++) for (var cI = 0; cI < colsN; cI++) {
        var cx = xa + gx + MW / 2 + cI * (MW + gx), cy = top - gy - MH / 2 - rI * (MH + gy), rot = (R() - 0.5) * 0.06, mc = ['#1d1f24', '#ffffff', '#f2c12e', '#2f8f46', '#c8202f', '#1f4fa0', '#ea6f2d', '#e75480'][Math.floor(R() * 8)];
        if (mc === back) mc = '#ffffff';
        var mm = [MW / 2, MH / 2], cr = Math.cos(rot), sr = Math.sin(rot);
        // (the mount: a thin card turned with its sheet)
        var mP = [], mN = []; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { mP.push(wp(F, cx + q[0] * mm[0] * cr - q[1] * mm[1] * sr, cy + q[0] * mm[0] * sr + q[1] * mm[1] * cr, D2)); });
        [0, 1, 2, 0, 2, 3].forEach(function (k) { mN.push(mP[k]); }); B.add(prim(mN, [0, 1, 2, 3, 4, 5].map(function () { return [F.nx, 0, F.nz]; })), IDM, hex(mc), MT.paint);
        var wi = Math.floor(R() * NWORK); face(B, F, cx, cy, SW, SH, D3, workUV(wi), MT.print, rot, R() < 0.35 ? 0.012 + R() * 0.012 : 0);
        pin(cx - SW * 0.38 * cr, cy + SH * 0.44 + (-SW * 0.38) * sr); pin(cx + SW * 0.38 * cr, cy + SH * 0.44 + SW * 0.38 * sr);
      } }
    // keyword cards along the foot
    if (cards) { var kw = S[3].concat(['EXPLAIN', 'EVALUATE', 'DESCRIBE', 'COMPARE']), cw = 0.24, chh = 0.06, n = Math.min(kw.length, Math.floor((X1 - X0) / (cw + 0.04))), gx2 = (X1 - X0 - n * cw) / (n + 1);
      for (var k = 0; k < n; k++) { var wi2 = -1; for (var q = 0; q < WORDS.length; q++) if (WORDS[q][0] === kw[k]) { wi2 = q; break; } if (wi2 < 0) continue; face(B, F, X0 + gx2 + cw / 2 + k * (cw + gx2), Y0 + 0.04, cw, chh, D2, wordUV(wi2), MT.laminate, (R() - 0.5) * 0.03); } }
    // a wall clock above the back board
    if (opt.clock) { var cc = w / 2, cy2 = h + 0.32, rC = 0.15, segs = 20, P = [], NN = [], Ndir = [F.nx, 0, F.nz];
      for (var s2 = 0; s2 < segs; s2++) { var a0 = s2 / segs * 6.2832, a1 = (s2 + 1) / segs * 6.2832, o0 = wp(F, cc + Math.cos(a0) * rC, cy2 + Math.sin(a0) * rC, 0.045), o1 = wp(F, cc + Math.cos(a1) * rC, cy2 + Math.sin(a1) * rC, 0.045), i0 = wp(F, cc + Math.cos(a0) * rC, cy2 + Math.sin(a0) * rC, -0.04), i1 = wp(F, cc + Math.cos(a1) * rC, cy2 + Math.sin(a1) * rC, -0.04);
        var nr = [F.ux * Math.cos(a0 + 0.157), Math.sin(a0 + 0.157), F.uz * Math.cos(a0 + 0.157)]; [i0, i1, o1, i0, o1, o0, i0, o1, i1, i0, o0, o1].forEach(function (p) { P.push(p); NN.push(nr); }); }
      B.add(prim(P, NN), IDM, hex('#2b2d31'), MT.plastic);
      var ring = [], rn = []; for (s2 = 0; s2 < segs; s2++) { var b0 = s2 / segs * 6.2832, b1 = (s2 + 1) / segs * 6.2832; [[rC, b0], [rC, b1], [rC * 0.9, b1], [rC, b0], [rC * 0.9, b1], [rC * 0.9, b0]].forEach(function (q) { ring.push(wp(F, cc + Math.cos(q[1]) * q[0], cy2 + Math.sin(q[1]) * q[0], 0.046)); rn.push(Ndir); }); }
      B.add(prim(ring, rn), IDM, hex('#2b2d31'), MT.plastic);
      face(B, F, cc, cy2, rC * 1.84, rC * 1.84, 0.03, shapeUV(SHAPES.indexOf('clock')), MT.print, 0, 0, 50); }   // (v332: its hands drawn on the face at the game's time - engine.js)
  }

  // ---- will it fit? (v331) ----
  // A rectangle on a wall - centred at o (just in front of the wall's collider face), facing n, w wide, from ya to yb - fits if behind
  //  every part of it is solid wall (not glazing, not a doorway, not open air), nothing (a wall's end, a cupboard, glass) stands within
  //  10 cm in front of it, and no doorway or door is within 30 cm of its ends. Returns '' or why not.
  function kindAt(cols, x, z, yh) { var L = cols.near(x, z); for (var k = 0; k < L.length; k++) { var q = L[k]; if (q.off || q.y0 > yh || q.y1 < yh) continue; var l = cols.local(q, x, z);
      if (Math.abs(l[0]) <= q.hw && Math.abs(l[1]) <= q.hd) return q.kind; } return 0; }
  function fits(cols, dways, o, n, w, ya, yb, yF, opt) {
    opt = opt || {}; var nl = Math.hypot(n[0], n[1]) || 1, nx = n[0] / nl, nz = n[1] / nl, ux = nz, uz = -nx, ns = Math.max(2, Math.ceil(w / 0.08)), hs = Math.max(2, Math.ceil((yb - ya) / 0.1));
    var back = opt.back || 0.035, front = opt.front || [0.012, 0.04, 0.07, 0.1], TS = [];
    for (var i = 0; i <= ns; i++) TS.push(-w / 2 + w * i / ns); TS.push(-w / 2 + 0.025, w / 2 - 0.025);   // (and close in from each end, where a pier or a corner's wall would be)
    for (var ti = 0; ti < TS.length; ti++) { var t = TS[ti], px = o[0] + ux * t, pz = o[1] + uz * t;
      for (var j = 0; j <= hs + 2; j++) { var yh = j > hs ? (j === hs + 1 ? ya + 0.025 : yb - 0.025) : ya + (yb - ya) * j / hs, k = kindAt(cols, px - nx * back, pz - nz * back, yh);   // (and just in from its top and bottom edges)
        if (k !== 1) return k === 2 ? 'window' : k ? 'kind' + k : 'air';
        for (var f = 0; f < front.length; f++) { k = kindAt(cols, px + nx * front[f], pz + nz * front[f], yh); if (k && k !== 3) return k === 7 ? 'furniture' : k === 2 ? 'window' : 'wall'; } } }
    var ax = o[0] - ux * w / 2, az = o[1] - uz * w / 2;
    for (var d = 0; d < (dways || []).length; d++) { var D = dways[d]; if (Math.abs(D[2] - yF) > 0.6) continue;
      var vx = D[0] - ax, vz = D[1] - az, tt = Math.max(0, Math.min(w, vx * ux + vz * uz)), dist = Math.hypot(D[0] - (ax + ux * tt), D[1] - (az + uz * tt));
      if (dist < D[3] + (opt.dpad == null ? 0.3 : opt.dpad)) return 'door';
      if (D[4] != null) { var ca = Math.cos(D[4]), sa = Math.sin(D[4]);   // (a hung door: a leaf opened right back must not meet it - a hinge close to this wall, the leaf's length along it)
        for (var e = -1; e <= 1; e += 2) { var hx = D[0] + ca * e * D[3], hz = D[1] - sa * e * D[3], px2 = hx - ax, pz2 = hz - az, al = px2 * ux + pz2 * uz, pr = Math.abs(px2 * nx + pz2 * nz);
          if (pr < 0.25 && al > -(D[3] * 2 + 0.15) && al < w + D[3] * 2 + 0.15) return 'door'; } } }
    return ''; }

  // ---- the front wall's interactive touch screen, on its wall lift ----
  // opt: { o (on the wall's face), n (into the room), y (the floor), sj, seed }
  function panel(B, opt) {
    var F = Fr(opt.o, opt.n, opt.y), MT = MAT, W = opt.W || 1.96, H = opt.H || 1.16, Y = 0.94, D = 0.075, BZ = 0.035, BB = 0.06, x0 = -W / 2, x1 = W / 2, GR = W * 0.316;   // (86 inch; 75 or 65 where the wall is narrower)
    // the lift: two rails down the wall below the screen, and - where nothing stands against the wall under it - their foot plate, a
    //  cable cover to a floor box (v331: a teacher's wall unit under the screen had had the rails and the cover through its back)
    var low = opt.low !== false, rb = low ? 0.32 : Y - 0.12;
    [-W * 0.21, W * 0.21].forEach(function (x) { slab(B, F, x - 0.035, rb, x + 0.035, Y + 0.3, -0.02, 0.03, '#3a3d42', MT.metal); });
    if (low) { slab(B, F, -W * 0.255, 0.32, W * 0.255, 0.38, -0.02, 0.034, '#3a3d42', MT.metal);
      slab(B, F, W * 0.316, 0.06, W * 0.316 + 0.06, Y, -0.02, 0.022, '#e9e9e6', MT.plastic); slab(B, F, W * 0.316 - 0.06, 0.06, W * 0.316 + 0.12, 0.2, -0.02, 0.05, '#e9e9e6', MT.plastic); }
    (BC.__panels = BC.__panels || []).push([+opt.o[0].toFixed(3), +opt.o[1].toFixed(3), +F.nx.toFixed(3), +F.nz.toFixed(3), +opt.y.toFixed(2), low ? 1 : 0, W, H]);
    // the body, and the bezel round the glass
    slab(B, F, x0 + 0.01, Y + 0.01, x1 - 0.01, Y + H - 0.01, 0.03, 0.03 + D - 0.015, '#2a2c30', MT.plastic);
    var dF = 0.03 + D;
    slab(B, F, x0, Y + H - BZ, x1, Y + H, 0.03, dF, '#18191c', MT.plastic);
    slab(B, F, x0, Y + BB, x0 + BZ, Y + H - BZ, 0.03, dF, '#18191c', MT.plastic); slab(B, F, x1 - BZ, Y + BB, x1, Y + H - BZ, 0.03, dF, '#18191c', MT.plastic);
    // the bottom bezel: speaker grilles each side, the control strip in the middle with its buttons and a small badge
    slab(B, F, x0, Y, x0 + GR, Y + BB, 0.03, dF + 0.004, '#2c2f33', MT.fabric); slab(B, F, x1 - GR, Y, x1, Y + BB, 0.03, dF + 0.004, '#2c2f33', MT.fabric);
    slab(B, F, x0 + GR, Y, x1 - GR, Y + BB, 0.03, dF, '#18191c', MT.plastic);
    for (var b = 0; b < 5; b++) slab(B, F, -0.11 + b * 0.05, Y + 0.022, -0.095 + b * 0.05, Y + 0.037, dF - 0.004, dF + 0.005, '#8d939a', MT.plastic);
    slab(B, F, 0.17, Y + 0.024, 0.26, Y + 0.034, dF - 0.004, dF + 0.005, '#c9ccd0', MT.steel);
    slab(B, F, -0.2, Y + 0.026, -0.185, Y + 0.032, dF - 0.004, dF + 0.005, '#39d353', MT.plastic);   // (its power light)
    // two pens held on the right-hand bezel
    slab(B, F, x1 - 0.026, Y + 0.12, x1 - 0.012, Y + 0.27, dF, dF + 0.014, '#111316', MT.plastic); slab(B, F, x1 - 0.026, Y + 0.3, x1 - 0.012, Y + 0.45, dF, dF + 0.014, '#c1121f', MT.plastic);
    // the screen - its slides change on their own (engine.js: material screen); the lesson and a seed in the blue number
    var sw = W - 2 * BZ, sh = H - BZ - BB, q = (opt.sj * 16 + ((opt.seed || 0) % 16)) / 512;
    face(B, F, 0, Y + BB + sh / 2, sw, sh, dF - 0.012, [0, 0, 1, 1], MT.screen, 0, 0, q);
  }

  // ---- drawing and uploading the atlases (when the renderer is ready) ----
  var built = false;
  function upload(R) {
    if (built || typeof document === 'undefined') return; built = true; var t0 = performance.now();
    var small = window.matchMedia && matchMedia('(hover: none)').matches;
    function mk(fn) { var cv = document.createElement('canvas'); cv.width = cv.height = AW; var g = cv.getContext('2d'); fn(g);
      if (!small) return cv; var c2 = document.createElement('canvas'); c2.width = c2.height = AW / 2; var g2 = c2.getContext('2d'); g2.imageSmoothingQuality = 'high'; g2.drawImage(cv, 0, 0, AW / 2, AW / 2); cv.width = cv.height = 1; return c2; }
    var A = mk(drawSlides), Bc = mk(drawPrints);
    var ok = R.setAtlas(0, A) && R.setAtlas(1, Bc); A.width = A.height = 1; Bc.width = Bc.height = 1;
    var cu = shapeUV(SHAPES.indexOf('clock')); R.clkC = [(cu[0] + cu[2]) / 2, (cu[1] + cu[3]) / 2, (cu[2] - cu[0]) / 2 * 0.97];   // (the clock face's centre and radius in the atlas, for its hands)
    BC.__atlas = { ok: ok, ms: Math.round(performance.now() - t0), small: !!small };
  }
  // (the letters' widths are wanted before the atlas is drawn: measured once on a scratch canvas)
  (function () { if (typeof document === 'undefined') return; try { var g = document.createElement('canvas').getContext('2d'); g.font = '900 64px "Arial Black", "Helvetica Neue", Arial, sans-serif';
    for (var i = 0; i < GLYPHS.length; i++) { var w = g.measureText(GLYPHS[i]).width * 62 / 64; GADV[GLYPHS[i]] = Math.min(1, (Math.min(50, w) + 12) / 64); } } catch (e) { } })();

  BC.CLS = { ready: typeof document !== 'undefined', subj: subj, SUBJ: SUBJ, board: board, panel: panel, fits: fits, kindAt: kindAt, upload: upload, draw: [drawSlides, drawPrints], AW: AW,
    // (v383) the prints atlas's places, for the teachers' jobs (js/jobs.js): a poster by its name, a pupil's work, a cut-out letter and its width, a shape
    uv: { poster: function (k) { return PKIND[k] == null ? null : posterUV(PKIND[k]); }, work: workUV, nwork: NWORK, glyph: glyphUV, gadv: function (ch) { return GADV[ch] || 0.85; }, shape: function (k) { var i = SHAPES.indexOf(k); return i < 0 ? null : shapeUV(i); } } };
})(window.BC = window.BC || {});
