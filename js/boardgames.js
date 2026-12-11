/* The interactive boards' minigames (v242): each department's board runs a 45-second quick-fire round about its own subject -
   mental maths in Maths, spelling and homophones in English, element symbols and the planets in Science, words in French, Spanish,
   German and Irish in Languages, dates and places in Humanities, profit and terms in Business, materials in Technology, colour
   mixing in Art, note values and a listening round (which note is higher?) in Music, food and kitchen safety in Home Economics,
   the body and the rules in PE. Four answers to each question (tap, click or 1-4); a right answer scores, a wrong one costs a
   second. The Digital Technology boards keep the course quiz (js/play.js). BC.BoardGames.play(subject, room) -> Promise(score). */
(function (BC) {
  'use strict';
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[rnd(a.length)]; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function q(text, right, wrongs, sound) { return { t: text, a: shuffle([right].concat(wrongs.slice(0, 3))), r: right, sound: sound }; }
  function others(list, right, n) { return shuffle(list.filter(function (x) { return x !== right; })).slice(0, n || 3); }
  function near(v, spread) { var s = {}; s[v] = 1; var out = []; while (out.length < 3) { var w = v + (rnd(2) ? 1 : -1) * (1 + rnd(spread || 5)); if (w >= 0 && !s[w]) { s[w] = 1; out.push(w); } } return out; }
  // ---------------- the question makers, by department ----------------
  var ELEMENTS = [['H', 'Hydrogen'], ['He', 'Helium'], ['C', 'Carbon'], ['N', 'Nitrogen'], ['O', 'Oxygen'], ['Na', 'Sodium'], ['Mg', 'Magnesium'], ['Al', 'Aluminium'], ['Cl', 'Chlorine'],
    ['K', 'Potassium'], ['Ca', 'Calcium'], ['Fe', 'Iron'], ['Cu', 'Copper'], ['Zn', 'Zinc'], ['Ag', 'Silver'], ['Au', 'Gold'], ['Pb', 'Lead'], ['S', 'Sulfur'], ['Li', 'Lithium'], ['Si', 'Silicon']];
  var PLANETS = ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
  var SPELL = [['necessary', ['neccessary', 'necesary', 'neccesary']], ['definitely', ['definately', 'definitly', 'defanitely']], ['separate', ['seperate', 'separete', 'seprate']],
    ['accommodate', ['accomodate', 'acommodate', 'accommadate']], ['rhythm', ['rythm', 'rhythem', 'rhytm']], ['beginning', ['begining', 'beggining', 'beginnig']],
    ['embarrass', ['embarass', 'embarras', 'emberrass']], ['occurred', ['occured', 'ocurred', 'occurrd']], ['believe', ['beleive', 'belive', 'beleve']], ['government', ['goverment', 'govenment', 'governmant']],
    ['tomorrow', ['tommorow', 'tomorow', 'tommorrow']], ['restaurant', ['resturant', 'restaraunt', 'restaurent']], ['Wednesday', ['Wensday', 'Wednsday', 'Wedensday']], ['conscience', ['concience', 'consience', 'conscence']]];
  var HOMO = [['___ going to the canteen.', 'They’re', ['Their', 'There', 'Theyre']], ['Put the books over ___.', 'there', ['their', 'they’re', 'thier']], ['The pupils packed ___ bags.', 'their', ['there', 'they’re', 'thier']],
    ['I’d like ___ chips, please.', 'two', ['to', 'too', 'tow']], ['That is ___ loud!', 'too', ['to', 'two', 'tooo']], ['___ coat is this?', 'Whose', ['Who’s', 'Whos', 'Hoose']], ['___ coming to rugby?', 'Who’s', ['Whose', 'Whos', 'Who’se']],
    ['The dog wagged ___ tail.', 'its', ['it’s', 'its’', 'it is']], ['___ raining again.', 'It’s', ['Its', 'Its’', 'It']], ['The weather will ___ the match.', 'affect', ['effect', 'afect', 'efect']], ['The new rule had a big ___.', 'effect', ['affect', 'efect', 'afect']]];
  var LANG = [['the dog', 'le chien', 'el perro', 'der Hund', 'an madra'], ['the cat', 'le chat', 'el gato', 'die Katze', 'an cat'], ['the school', 'l’école', 'la escuela', 'die Schule', 'an scoil'],
    ['hello', 'bonjour', 'hola', 'hallo', 'dia duit'], ['thank you', 'merci', 'gracias', 'danke', 'go raibh maith agat'], ['the book', 'le livre', 'el libro', 'das Buch', 'an leabhar'],
    ['water', 'l’eau', 'el agua', 'das Wasser', 'uisce'], ['the house', 'la maison', 'la casa', 'das Haus', 'an teach'], ['the friend', 'l’ami', 'el amigo', 'der Freund', 'an cara'],
    ['red', 'rouge', 'rojo', 'rot', 'dearg'], ['green', 'vert', 'verde', 'grün', 'glas'], ['the sea', 'la mer', 'el mar', 'das Meer', 'an fharraige'], ['today', 'aujourd’hui', 'hoy', 'heute', 'inniu']];
  var LNAME = ['French', 'Spanish', 'German', 'Irish'];
  var DATES = [['The Battle of Hastings', 1066], ['The Plantation of Ulster begins', 1609], ['Portora Royal School founded', 1608], ['Columbus reaches the Americas', 1492], ['The Great Fire of London', 1666],
    ['The Titanic sinks', 1912], ['The First World War ends', 1918], ['The Moon landing', 1969], ['The Battle of the Boyne', 1690], ['The World Wide Web is invented', 1989], ['The Act of Union (Ireland)', 1801], ['Magna Carta is sealed', 1215]];
  var CAPS = [['France', 'Paris'], ['Spain', 'Madrid'], ['Germany', 'Berlin'], ['Italy', 'Rome'], ['Ireland', 'Dublin'], ['Scotland', 'Edinburgh'], ['Wales', 'Cardiff'], ['Northern Ireland', 'Belfast'],
    ['Portugal', 'Lisbon'], ['Norway', 'Oslo'], ['Poland', 'Warsaw'], ['Greece', 'Athens'], ['Japan', 'Tokyo'], ['Canada', 'Ottawa'], ['Australia', 'Canberra'], ['Egypt', 'Cairo']];
  var GEO = [['Which lough is Enniskillen on?', 'Lough Erne', ['Lough Neagh', 'Lough Foyle', 'Strangford Lough']], ['The longest river in the UK and Ireland?', 'The Shannon', ['The Thames', 'The Erne', 'The Bann']],
    ['Fermanagh’s highest point?', 'Cuilcagh', ['Slieve Donard', 'Errigal', 'Carrauntoohil']], ['The biggest lake in the UK and Ireland?', 'Lough Neagh', ['Lough Erne', 'Loch Ness', 'Lough Corrib']],
    ['Which ocean lies west of Ireland?', 'The Atlantic', ['The Pacific', 'The Indian', 'The Arctic']], ['A river’s mouth is where it…', 'meets the sea or a lake', ['starts', 'is deepest', 'meets a tributary']]];
  var BUSW = [['Money coming in from sales', 'Revenue', ['Profit', 'Costs', 'Assets']], ['A business owned by one person', 'Sole trader', ['Partnership', 'PLC', 'Franchise']], ['USP stands for…', 'Unique Selling Point', ['Usual Sales Price', 'Universal Selling Plan', 'Unique Supply Point']],
    ['Costs that don’t change with how much you sell', 'Fixed costs', ['Variable costs', 'Revenue', 'Profit']], ['Market research you do yourself (surveys)', 'Primary research', ['Secondary research', 'Desk research', 'Tertiary research']]];
  var MATS = [['Oak', 'Hardwood', ['Softwood', 'Metal', 'Polymer']], ['Pine', 'Softwood', ['Hardwood', 'Metal', 'Polymer']], ['Acrylic', 'Polymer', ['Metal', 'Hardwood', 'Composite']], ['Aluminium', 'Metal', ['Polymer', 'Softwood', 'Ceramic']],
    ['MDF', 'Manufactured board', ['Hardwood', 'Metal', 'Polymer']], ['Steel', 'Metal', ['Polymer', 'Hardwood', 'Textile']], ['Plywood', 'Manufactured board', ['Softwood', 'Metal', 'Polymer']], ['Copper', 'Metal', ['Polymer', 'Ceramic', 'Softwood']],
    ['Cutting curves in thin acrylic', 'Laser cutter', ['Hammer', 'Sanding block', 'Try square']], ['Checking a right angle', 'Try square', ['Coping saw', 'Pillar drill', 'File']]];
  var MIX = [['Red + Yellow', 'Orange'], ['Blue + Yellow', 'Green'], ['Red + Blue', 'Purple'], ['Red + White', 'Pink'], ['Black + White', 'Grey'], ['Red + Green (light)', 'Yellow']];
  var COLS = ['Orange', 'Green', 'Purple', 'Pink', 'Grey', 'Yellow', 'Brown', 'Turquoise'];
  var NOTES = [['Semibreve', '4 beats'], ['Minim', '2 beats'], ['Crotchet', '1 beat'], ['Quaver', '½ beat'], ['Semiquaver', '¼ beat'], ['Dotted minim', '3 beats']];
  var INST = [['Violin', 'Strings'], ['Cello', 'Strings'], ['Trumpet', 'Brass'], ['Trombone', 'Brass'], ['Flute', 'Woodwind'], ['Clarinet', 'Woodwind'], ['Timpani', 'Percussion'], ['Xylophone', 'Percussion'], ['Bodhrán', 'Percussion'], ['Uilleann pipes', 'Woodwind']];
  var HE = [['A fridge should be below…', '5 °C', ['10 °C', '15 °C', '0 °C']], ['Cook chicken until its centre reaches…', '75 °C', ['40 °C', '55 °C', '100 °C']], ['Bread, pasta and rice are mostly…', 'Carbohydrate', ['Protein', 'Fat', 'Vitamin C']],
    ['Beans, eggs and fish give us…', 'Protein', ['Fibre', 'Sugar', 'Starch']], ['Oranges are rich in…', 'Vitamin C', ['Vitamin D', 'Iron', 'Protein']], ['Which board for raw meat?', 'Red', ['Green', 'Blue', 'White']],
    ['Before cooking, first…', 'Wash your hands', ['Turn on the oven', 'Taste the food', 'Lick the spoon']], ['Milk and cheese give us…', 'Calcium', ['Iron', 'Vitamin C', 'Fibre']]];
  var PE = [['The muscle on the front of the upper arm', 'Biceps', ['Triceps', 'Quadriceps', 'Hamstring']], ['The muscles on the front of the thigh', 'Quadriceps', ['Hamstrings', 'Gluteals', 'Biceps']],
    ['Players in a rugby union team', '15', ['11', '13', '7']], ['A try in rugby union is worth', '5 points', ['3 points', '4 points', '7 points']], ['The heart pumps blood round the body through…', 'Arteries and veins', ['Nerves', 'Tendons', 'Ligaments']],
    ['Before exercise, always…', 'Warm up', ['Cool down', 'Eat a big meal', 'Sit still']], ['Players on a netball court (one team)', '7', ['5', '9', '11']], ['A football match lasts…', '90 minutes', ['60 minutes', '80 minutes', '100 minutes']]];
  var GENERAL = [['How many sides has a hexagon?', '6', ['5', '7', '8']], ['The largest planet?', 'Jupiter', ['Saturn', 'Earth', 'Neptune']], ['Who wrote “The Importance of Being Earnest” (an Old Portoran)?', 'Oscar Wilde', ['Samuel Beckett', 'C. S. Lewis', 'W. B. Yeats']],
    ['How many minutes in two hours?', '120', ['100', '140', '200']], ['Which is a mammal?', 'Dolphin', ['Shark', 'Salmon', 'Octopus']], ['Which is a prime number?', '13', ['15', '21', '27']]];
  var MAKERS = {
    maths: function () { var k = rnd(5), a, b;
      if (k === 0) { a = 3 + rnd(10); b = 3 + rnd(10); return q(a + ' × ' + b, String(a * b), near(a * b, 6).map(String)); }
      if (k === 1) { a = 20 + rnd(80); b = 10 + rnd(60); return q(a + ' + ' + b, String(a + b), near(a + b, 10).map(String)); }
      if (k === 2) { a = 40 + rnd(60); b = 5 + rnd(35); return q(a + ' − ' + b, String(a - b), near(a - b, 10).map(String)); }
      if (k === 3) { b = 2 + rnd(9); a = b * (2 + rnd(10)); return q(a + ' ÷ ' + b, String(a / b), near(a / b, 3).map(String)); }
      var pc = pick([10, 20, 25, 50]), v = pick([40, 60, 80, 120, 200]); return q(pc + '% of ' + v, String(v * pc / 100), near(v * pc / 100, 8).map(String)); },
    english: function () { if (rnd(2)) { var s = pick(SPELL); return q('Which is spelled correctly?', s[0], s[1]); } var h = pick(HOMO); return q(h[0].replace('___', '_____'), h[1], h[2]); },
    science: function () { var k = rnd(3);
      if (k === 0) { var e = pick(ELEMENTS); return q('Which element has the symbol ' + e[0] + '?', e[1], others(ELEMENTS.map(function (x) { return x[1]; }), e[1])); }
      if (k === 1) { var e2 = pick(ELEMENTS); return q('The symbol for ' + e2[1] + '?', e2[0], others(ELEMENTS.map(function (x) { return x[0]; }), e2[0])); }
      var i = rnd(8); return q('Planet number ' + (i + 1) + ' from the Sun?', PLANETS[i], others(PLANETS, PLANETS[i])); },
    lang: function () { var w = pick(LANG), li = rnd(4), right = w[1 + li]; return q('“' + w[0] + '” in ' + LNAME[li] + '?', right, others(LANG.map(function (x) { return x[1 + li]; }), right)); },
    hum: function () { var k = rnd(3);
      if (k === 0) { var ds = shuffle(DATES.slice()).slice(0, 4), first = ds.slice().sort(function (a, b) { return a[1] - b[1]; })[0]; return q('Which came first?', first[0], ds.filter(function (d) { return d !== first; }).map(function (d) { return d[0]; })); }
      if (k === 1) { var c = pick(CAPS); return q('The capital of ' + c[0] + '?', c[1], others(CAPS.map(function (x) { return x[1]; }), c[1])); }
      var g = pick(GEO); return q(g[0], g[1], g[2]); },
    bus: function () { if (rnd(2)) { var r = 100 * (2 + rnd(9)), c = 50 * (1 + rnd(r / 50 - 1)); var pr = r - c, ws = [r + c]; near(pr / 50, 4).forEach(function (v) { v *= 50; if (ws.length < 3 && ws.indexOf(v) < 0 && v !== pr) ws.push(v); }); while (ws.length < 3) ws.push(pr + 50 * (ws.length + 6));
      return q('Revenue £' + r + ', costs £' + c + '. Profit?', '£' + pr, ws.map(function (v) { return '£' + v; })); }
      var b = pick(BUSW); return q(b[0], b[1], b[2]); },
    td: function () { var m = pick(MATS); return q(m[0].length > 14 ? m[0] + ' - which tool?' : 'What kind of material is ' + m[0] + '?', m[1], m[2]); },
    art: function () { if (rnd(3)) { var m = pick(MIX); return q(m[0] + ' makes…', m[1], others(COLS, m[1])); }
      return q(pick(['Red, yellow and blue are the…', 'The three colours you can’t mix from others are the…']), 'Primary colours', ['Secondary colours', 'Tertiary colours', 'Complementary colours']); },
    music: function () { var k = rnd(3);
      if (k === 0) { var n = pick(NOTES); return q('How long is a ' + n[0].toLowerCase() + '?', n[1], others(NOTES.map(function (x) { return x[1]; }), n[1])); }
      if (k === 1) { var ins = pick(INST); return q('Which family is the ' + ins[0].toLowerCase() + ' in?', ins[1], ['Strings', 'Brass', 'Woodwind', 'Percussion'].filter(function (f) { return f !== ins[1]; })); }
      var a = 57 + rnd(14), b = a + (rnd(2) ? 1 : -1) * (2 + rnd(5)); return q('🎧 Listen - which note is higher?', a > b ? 'The first' : 'The second', [a > b ? 'The second' : 'The first', 'They’re the same', 'Neither'], [a, b]); },
    he: function () { var h = pick(HE); return q(h[0], h[1], h[2]); },
    pe: function () { var p = pick(PE); return q(p[0], p[1], p[2]); },
    general: function () { var g = pick(GENERAL); return q(g[0], g[1], g[2]); }
  };
  var TITLE = { maths: '📐 Maths Quick-fire', english: '📚 Word Sprint', science: '🧪 Element Rush', lang: '🗣️ Word Swap', hum: '🌍 Time & Place', bus: '📈 Bottom Line', td: '⚙️ Workshop Wise',
    art: '🎨 Colour Lab', music: '🎵 Ear & Score', he: '🍳 Kitchen Smart', pe: '🏅 Sports Brain', general: '🧠 Brain Sprint' };
  // ---------------- a tone for the listening round ----------------
  var AC = null;
  function tone(n, t0) { try { AC = AC || (BC.Audio && BC.Audio.unlock && BC.Audio.unlock()) || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + t0; o.type = 'triangle'; o.frequency.value = 440 * Math.pow(2, (n - 69) / 12); o.connect(g); g.connect(AC.destination);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.25, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6); o.start(t); o.stop(t + 0.65); } catch (e) {} }
  // ---------------- the round ----------------
  var CSS = '#bgm{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(4,8,16,.55)}' +
    '#bgm .p{width:min(560px,94vw);background:linear-gradient(160deg,#0f1a2b,#13233d);border:2px solid #2c4d7a;border-radius:18px;box-shadow:0 18px 60px rgba(0,0,0,.5);padding:18px 18px 16px;color:#fff;font:600 15px system-ui}' +
    '#bgm h3{margin:0 0 4px;font-size:20px}#bgm .sub{color:#9fb3c8;font-weight:500;font-size:13px;margin-bottom:10px}#bgm .bar{height:8px;border-radius:5px;background:#22324d;overflow:hidden;margin:8px 0 12px}' +
    '#bgm .bar i{display:block;height:100%;background:linear-gradient(90deg,#3ee07d,#ffd23f,#ff5a5f);width:100%}#bgm .qq{font-size:21px;min-height:56px;margin:6px 0 12px}#bgm .row{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '#bgm button{font:600 16px system-ui;padding:13px 10px;border-radius:12px;border:2px solid #355a8c;background:#1a2e4d;color:#fff;cursor:pointer}#bgm button:hover{background:#24406a}' +
    '#bgm button.ok{background:#1d6b3e;border-color:#3ee07d}#bgm button.no{background:#6b1d2a;border-color:#ff5a5f}#bgm .sc{display:flex;justify-content:space-between;color:#cfe0f2;font-size:14px}' +
    '#bgm .end{font-size:16px;line-height:1.5}#bgm .end b{color:#ffd23f}#bgm .go{background:#2a6fdb;border-color:#5b9bff;margin-top:12px;width:100%}';
  function play(subject, room) {
    var mk = MAKERS[subject] || MAKERS.general, title = TITLE[subject] || TITLE.general;
    if (!document.getElementById('bgmCss')) { var st = document.createElement('style'); st.id = 'bgmCss'; st.textContent = CSS; document.head.appendChild(st); }
    return new Promise(function (res) {
      var D = document.createElement('div'); D.id = 'bgm'; document.body.appendChild(D);
      var LEN = 45, t0 = 0, left = LEN, score = 0, streak = 0, best = 0, cur = null, lock = false, timer = null, started = false;
      try { best = +(localStorage.getItem('bc.board.' + subject) || 0); } catch (e) {}
      function close() { clearInterval(timer); document.removeEventListener('keydown', kd, true); D.remove(); res(score); }
      function intro() { D.innerHTML = '<div class="p"><h3>' + title + '</h3><div class="sub">' + (room || 'The interactive board') + ' · 45 seconds · four answers each - tap, click or press 1-4</div>' +
        '<div class="end">Right answers score (and a streak of three scores double). A wrong one costs you a second.' + (best ? '<br>Your best on this board: <b>' + best + '</b>' : '') + '</div>' +
        '<button class="go" data-go>▶ Start</button> <button style="margin-top:8px;width:100%" data-x>Not now</button></div>';
        D.querySelector('[data-go]').onclick = start; D.querySelector('[data-x]').onclick = function () { score = 0; close(); }; }
      function start() { started = true; t0 = performance.now(); timer = setInterval(tick, 100); next(); }
      function tick() { left = LEN - (performance.now() - t0) / 1000; var b = D.querySelector('.bar i'); if (b) b.style.width = Math.max(0, left / LEN * 100) + '%'; if (left <= 0) end(); }
      function next() { cur = mk(); lock = false;
        D.innerHTML = '<div class="p"><div class="sc"><span>' + title + '</span><span>Score <b>' + score + '</b>' + (streak >= 3 ? ' · 🔥 ×2' : '') + '</span></div><div class="bar"><i style="width:' + Math.max(0, left / LEN * 100) + '%"></i></div>' +
          '<div class="qq">' + cur.t + '</div><div class="row">' + cur.a.map(function (a, i) { return '<button data-i="' + i + '">' + (i + 1) + '. ' + a + '</button>'; }).join('') + '</div></div>';
        D.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { answer(+b.getAttribute('data-i')); }; });
        if (cur.sound) { tone(cur.sound[0], 0.15); tone(cur.sound[1], 0.95); } }
      function answer(i) { if (lock || !cur || left <= 0) return; lock = true; var ok = cur.a[i] === cur.r, bs = D.querySelectorAll('[data-i]');
        bs.forEach(function (b, k) { if (cur.a[k] === cur.r) b.className = 'ok'; else if (k === i) b.className = 'no'; });
        if (ok) { streak++; score += streak >= 3 ? 2 : 1; } else { streak = 0; t0 -= 1000; }
        setTimeout(function () { if (left > 0) next(); }, ok ? 380 : 900); }
      function end() { clearInterval(timer); if (!started) return; started = false; var nb = score > best; if (nb) try { localStorage.setItem('bc.board.' + subject, String(score)); } catch (e) {}
        D.innerHTML = '<div class="p"><h3>' + title + ' · time!</h3><div class="end">You scored <b>' + score + '</b>.' + (nb ? ' 🏆 A new best on this board!' : best ? ' Your best: <b>' + best + '</b>.' : '') +
          '<br>' + (score >= 12 ? 'Top of the class.' : score >= 6 ? 'Good going - five or more earns the board.' : 'Five or more earns the board - have another go.') + '</div><button class="go" data-ok>OK</button></div>';
        D.querySelector('[data-ok]').onclick = close; }
      function kd(e) { if (D.querySelector('[data-go]') && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); start(); return; }
        if (D.querySelector('[data-ok]') && (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape')) { e.preventDefault(); close(); return; }
        if (e.code === 'Escape' && D.querySelector('[data-x]')) { e.preventDefault(); score = 0; close(); return; }
        if (/^Digit[1-4]$/.test(e.code) && cur && started) { e.preventDefault(); answer(+e.code.slice(5) - 1); } }
      document.addEventListener('keydown', kd, true); intro();
    });
  }
  BC.BoardGames = { play: play, subjects: Object.keys(MAKERS), title: function (s) { return TITLE[s] || TITLE.general; } };
})(window.BC = window.BC || {});
