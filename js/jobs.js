/* Teachers' jobs (v383): every teacher has a small job for you round the school, in their own subject - THE GLITCH has wiped
   something off the walls near their room, and you put it back. Take the job on (the ❗ over their head, or by phone for the ones
   in offices you can't go into), follow the arrow to the glitching wall, answer their quick question there, and the thing is
   back for good: a painting hung, a poster up, a banner, bunting, a clock going again, a shelf filled, a screen rebooted.
   Each one's place is a solid stretch of corridor wall near its teacher, found once and checked by eye (tools: the jobs probe),
   clear of doors, windows, boards, signs, lockers and the rest. The things are built here from the school's own pieces - the
   prints atlas's posters, pupils' work and cut-out letters (js/classroom.js), boxes, cylinders and spheres - and the paintings
   are painted on a canvas and laid on a fine grid, colour at every corner. */
(function (BC) {
  'use strict';

  // ---- what each kind of thing takes up on its wall: [width, bottom, top, depth] (metres; heights above the floor) ----
  var SIZE = { poster: [0.66, 1.25, 2.15, 0.03], posters: [1.46, 1.25, 2.15, 0.03], painting: [1.16, 1.28, 2.24, 0.14], gallery: [2.22, 1.24, 1.94, 0.05],
    bunting: [2.6, 1.72, 2.3, 0.04], festoon: [2.6, 1.82, 2.34, 0.08], clock: [0.44, 1.84, 2.3, 0.07], board: [1.3, 1.25, 2.19, 0.04],
    shelf: [1.26, 1.3, 1.94, 0.26], masks: [0.9, 1.34, 2.02, 0.1], guitars: [1.0, 0.9, 2.12, 0.13], screen: [1.0, 1.26, 1.98, 0.08],
    honours: [1.06, 1.16, 2.33, 0.05], crest: [0.84, 1.28, 2.3, 0.07],
    // (not everything goes on a wall: these stand on the floor - their place is the middle of their footprint, facing the open side)
    stage: [2.3, 0, 1.9, 1.3], drill: [3.3, 0, 0.4, 1.6], weather: [1.7, 0, 2.95, 1.4], planters: [2.4, 0, 0.9, 0.56] };
  var FLOOR = { stage: 'in', drill: 'in', weather: 'out', planters: 'out' };
  var LH = 0.2;   // (a banner's letters: height)
  function bannerW(t) { var w = 0, ga = BC.CLS && BC.CLS.uv ? BC.CLS.uv.gadv : function () { return 0.85; };
    t.split('').forEach(function (ch) { w += ch === ' ' ? LH * 0.45 : LH * 0.8 * ga(ch) + LH * 0.05; }); return w; }

  // ---- the jobs: [teacher, kind, what, title, the action, asking, thanks, [question, right answer, three wrong, why]] ----
  var D = [
    ['mrb', 'screen', { m: 'code' }, 'Reboot the Corridor Screen', '🖥️ Reboot the screen', 'THE GLITCH has scrambled the screen in the corridor - it’s showing nothing but noise. Could you reboot it for me?', 'The screen’s back - Python challenge of the week, right where it belongs. Nice work, Cadet!',
      ['Boot check: which of these is a valid Python if statement?', 'if x == 5:', ['if x = 5', 'if (x == 5) then', 'if x == 5 {'], 'Python compares with == and starts the block with a colon.']],
    ['cipher', 'screen', { m: 'net' }, 'Restore the Network Map', '🖥️ Restore the network map', 'The live network map on the corridor screen has gone dark - THE GLITCH ate it. Can you bring it back up?', 'Every node’s lit up again. That map tells me the moment something odd joins the network.',
      ['Which device forwards packets between different networks?', 'A router', ['A switch', 'A hub', 'A keyboard'], 'A switch joins devices on one network; a router passes packets between networks.']],
    ['sampla', 'guitars', {}, 'Hang the Guitars', '🎸 Hang the guitars', 'Our guitar and ukulele came off their wall hangers when THE GLITCH shook the place. Would you hang them back up?', 'Lovely - they look great up there. Someone will be borrowing that ukulele by lunchtime.',
      ['In 4/4 time, how many beats is a minim worth?', '2', ['1', '4', 'Half a beat'], 'A minim is two crotchet beats.']],
    ['hue', 'gallery', { s: ['lough', 'pixel', 'flowers'], seed: 3 }, 'The Year 10 Exhibition', '🖼️ Hang the exhibition', 'The Year 10 paintings were meant to go up in the corridor - THE GLITCH scattered them. Will you hang the exhibition?', 'Doesn’t the corridor look alive now? Year 10 will be thrilled to see their work up.',
      ['Which colour is complementary to blue?', 'Orange', ['Green', 'Purple', 'Red'], 'Complementary colours sit opposite each other on the colour wheel: blue and orange.']],
    ['ohm', 'shelf', { i: 'models' }, 'Display the Mechanisms', '⚙️ Set out the models', 'The gear models and the bridge from the Year 9 project should be on the shelf outside. Can you put them back?', 'Now that’s a display. A gear train on show teaches more than any worksheet.',
      ['A driver gear has 10 teeth and the driven gear has 40. What is the gear ratio?', '4:1', ['1:4', '1:1', '2:1'], 'Ratio = driven teeth ÷ driver teeth = 40 ÷ 10 = 4:1.']],
    ['zip', 'board', { t: 'ENTERPRISE', p: 'fourps', c: '#264653' }, 'Enterprise Week Board', '📌 Pin up the board', 'Enterprise Week starts Monday and the board outside is bare - THE GLITCH wiped it. Could you pin it back up?', 'Spot on. That board will have Year 11 queuing to pitch their business ideas.',
      ['Fixed costs are £200 and each item sold makes £5 over its variable cost. How many items to break even?', '40', ['20', '200', '1,000'], 'Break-even = fixed costs ÷ contribution per item = 200 ÷ 5 = 40.']],
    ['chip', 'poster', { p: 'emspec' }, 'The Electromagnetic Spectrum', '🖼️ Put the poster up', 'My electromagnetic spectrum poster has vanished off the corridor wall. Would you put it back up for me?', 'Radio to gamma, all in order again. Thank you!',
      ['Which of these has the shortest wavelength?', 'Gamma rays', ['Radio waves', 'Visible light', 'Microwaves'], 'Gamma rays sit at the short-wavelength, high-energy end of the spectrum.']],
    ['mag', 'poster', { p: 'periodic' }, 'The Periodic Table', '🖼️ Put the poster up', 'THE GLITCH has deleted the periodic table from the corridor wall. A chemistry corridor without one? Unthinkable. Would you fix it?', 'Every element back in its place. Thank you, Cadet.',
      ['Which group holds the noble gases?', 'Group 0', ['Group 1', 'Group 2', 'Group 7'], 'The noble gases are Group 0 (also called Group 18): full outer shells, very unreactive.']],
    ['hogg', 'poster', { p: 'heart' }, 'The Heart Diagram', '🖼️ Put the poster up', 'The heart diagram outside the labs has been wiped. My Year 10s need it for Thursday - can you put it back?', 'Perfect - all four chambers present and correct.',
      ['Which chamber of the heart pumps blood out to the whole body?', 'The left ventricle', ['The right ventricle', 'The left atrium', 'The right atrium'], 'The left ventricle has the thickest wall: it pumps blood round the whole body.']],
    ['patch', 'poster', { p: 'plantcell' }, 'The Plant Cell', '🖼️ Put the poster up', 'My plant cell poster has gone from the corridor - only a fuzz of glitch left. Could you replace it?', 'There it is again. Chloroplasts and all!',
      ['Which part of a plant cell carries out photosynthesis?', 'The chloroplast', ['The mitochondrion', 'The nucleus', 'The ribosome'], 'Chloroplasts hold chlorophyll, which absorbs light for photosynthesis.']],
    ['tcp', 'banner', { t: 'KEEP READING', c: '#6a3d9a' }, 'The Reading Banner', '🔤 Put the banner up', 'THE GLITCH pulled the letters off our KEEP READING banner. Would you put it back together in the corridor?', 'Every letter back where it belongs. Now go and read something!',
      ['“The classroom was a zoo.” Which technique is that?', 'A metaphor', ['A simile', 'Alliteration', 'Onomatopoeia'], 'It says the room IS a zoo - a metaphor. A simile would say it was LIKE a zoo.']],
    ['penny', 'poster', { p: 'shakes' }, 'The Shakespeare Poster', '🖼️ Put the poster up', 'Our Shakespeare poster is missing from the English corridor. Could you hang it back up?', 'All’s well that ends well. Thank you!',
      ['Which play has the line “To be, or not to be”?', 'Hamlet', ['Macbeth', 'Romeo and Juliet', 'The Tempest'], 'Hamlet says it in his most famous soliloquy.']],
    ['dot', 'clock', {}, 'Start the Corridor Clock', '🕒 Get the clock going', 'The corridor clock stopped dead when THE GLITCH came through - and nobody knows when break is. Can you get it going?', 'Ticking again. Now nobody has an excuse for being late!',
      ['What is three-quarters of an hour, in minutes?', '45', ['30', '40', '75'], '¾ × 60 = 45 minutes.']],
    ['hexer', 'poster', { p: 'pythag' }, 'Pythagoras on the Wall', '🖼️ Put the poster up', 'My Pythagoras poster has been glitched off the wall. Would you put it back for me?', 'a² + b² = c², back on display. Lovely.',
      ['A right-angled triangle has shorter sides of 3 cm and 4 cm. How long is the hypotenuse?', '5 cm', ['7 cm', '6 cm', '12 cm'], '3² + 4² = 9 + 16 = 25, and √25 = 5.']],
    ['loop', 'poster', { p: 'area' }, 'The Area Formulas', '🖼️ Put the poster up', 'THE GLITCH has taken the area formulas poster outside the maths rooms. Could you replace it?', 'Thank you - that poster saves a hundred questions a week.',
      ['What is the area of a triangle with a base of 10 cm and a height of 6 cm?', '30 cm²', ['60 cm²', '16 cm²', '36 cm²'], 'Half × base × height = ½ × 10 × 6 = 30 cm².']],
    ['rhea', 'painting', { s: 'map', f: 'black', seed: 2 }, 'The World Map', '🗺️ Put the map up', 'The world map has vanished from the geography corridor. Can you put it back up?', 'The whole world, back on the wall. Thanks!',
      ['Which is the largest ocean?', 'The Pacific', ['The Atlantic', 'The Indian', 'The Arctic'], 'The Pacific covers about a third of the Earth’s surface.']],
    ['nimbus', 'poster', { p: 'watercycle' }, 'The Water Cycle', '🖼️ Put the poster up', 'My water cycle poster has evaporated - well, THE GLITCH took it. Could you replace it?', 'The cycle is complete again. Thank you!',
      ['What is it called when water vapour cools to form clouds?', 'Condensation', ['Evaporation', 'Precipitation', 'Infiltration'], 'Cooling vapour condenses into tiny droplets, which form clouds.']],
    ['morse', 'bunting', {}, 'The Languages Bunting', '🎏 String up the bunting', 'Our flags bunting came down in the glitch. Could you string it back up in the corridor?', 'Magnifique! The corridor looks ready for a festival.',
      ['How do you say “thank you” in Spanish?', 'Gracias', ['Merci', 'Danke', 'Grazie'], 'Gracias is Spanish; merci is French, danke German and grazie Italian.']],
    ['judge', 'poster', { p: 'timeline' }, 'The History Timeline', '🖼️ Put the timeline up', 'THE GLITCH has erased the history timeline from the wall - rather fitting, for a virus. Will you restore it?', 'History restored. Order in the court!',
      ['In which year did the First World War begin?', '1914', ['1918', '1939', '1912'], 'War broke out in 1914 and ended in 1918.']],
    ['dpo', 'screen', { m: 'lock' }, 'Lock Your Screen', '🖥️ Restore the screen', 'The data protection reminder on the corridor screen has been glitched. Could you restore it?', 'Thank you. Lock your screen - every time you walk away!',
      ['Under data protection law, personal data should be kept…', 'Only as long as it’s needed', ['Forever, just in case', 'On a USB stick', 'Wherever is handy'], 'Personal data should be kept no longer than is needed for its purpose.']],
    ['dojo', 'shelf', { i: 'trophies' }, 'The Trophy Shelf', '🏆 Fill the trophy shelf', 'Our trophies have disappeared off the shelf outside - THE GLITCH has them hidden. Can you put them back?', 'Champions again! That shelf took years to fill.',
      ['Which body system carries oxygen to working muscles?', 'The cardiovascular system', ['The skeletal system', 'The digestive system', 'The nervous system'], 'The heart and blood vessels carry oxygen to the muscles.']],
    ['val', 'poster', { p: 'circsym' }, 'The Circuit Symbols', '🖼️ Put the poster up', 'My circuit symbols poster has been shorted out by THE GLITCH. Will you put it back up?', 'Back on the wall. Current restored!',
      ['Using V = I × R, what is the voltage when I = 2 A and R = 6 Ω?', '12 V', ['3 V', '8 V', '4 V'], 'V = 2 × 6 = 12 volts.']],
    ['trace', 'shelf', { i: 'books' }, 'Restock the Book Display', '📚 Restock the books', 'The book display shelf is empty - THE GLITCH swept every book off it. Would you restock it?', 'Wonderful. A full shelf is the best advert reading ever had.',
      ['What do we call the list of a book’s key words and their meanings?', 'The glossary', ['The index', 'The contents', 'The blurb'], 'A glossary explains words; an index tells you which page they are on.']],
    ['reed', 'weather', {}, 'Rebuild the Weather Station', '🌦️ Rebuild the weather station', 'The school weather station has been glitched to bits - no readings since Tuesday. Could you put it back together outside?', 'Readings coming in again - the anemometer is spinning. Perfect data for my Year 10s!',
      ['What does an anemometer measure?', 'Wind speed', ['Rainfall', 'Air pressure', 'Temperature'], 'Its cups spin faster as the wind gets stronger; a rain gauge measures rainfall.']],
    ['kernel', 'poster', { p: 'workshop' }, 'Workshop Safety', '🖼️ Put the poster up', 'The workshop safety poster has gone. Nobody touches a machine until it’s back - can you put it up?', 'Safety first, back on the wall. Thank you!',
      ['What must you wear when using the pillar drill?', 'Safety goggles', ['A tie', 'Loose gloves', 'Headphones'], 'Goggles protect your eyes; anything loose can catch in the drill.']],
    ['bolt', 'board', { t: 'CAREERS', p: 'ucas', c: '#3d405b' }, 'The Careers Board', '📌 Pin up the board', 'THE GLITCH has scrambled the careers board - the job adverts and open days are gone. Would you pin them back?', 'Excellent. Somebody’s future is on that board.',
      ['What is a CV?', 'A summary of your skills, education and experience', ['A college application fee', 'A kind of interview', 'A job contract'], 'A CV (curriculum vitae) sums up your education, skills and experience for an employer.']],
    ['carm', 'poster', { p: 'eatwell' }, 'The Eatwell Guide', '🖼️ Put the poster up', 'The Eatwell Guide has gone from the corridor. Could you put it back up for me?', 'Balanced again. Thank you!',
      ['Which nutrient is the body’s main source of energy?', 'Carbohydrate', ['Vitamin C', 'Calcium', 'Water'], 'Carbohydrates - starch and sugars - are the body’s main energy source.']],
    ['princ', 'honours', {}, 'Restore the Honours Board', '🏅 Hang the honours board', 'THE GLITCH has taken the honours board down - generations of ERGS pupils’ achievements. Would you restore it?', 'Thank you. That board matters more than you might think.',
      ['Which word means doing the right thing even when nobody is watching?', 'Integrity', ['Gravity', 'Velocity', 'Majority'], 'Integrity means honesty and doing what is right, seen or unseen.']],
    ['earm', 'shelf', { i: 'globe' }, 'The Globe Shelf', '🌍 Set out the globe', 'The globe and the rock samples have gone from the shelf outside. Can you put them back?', 'The world is turning again. Thanks!',
      ['Which line of latitude is at 0°?', 'The Equator', ['The Prime Meridian', 'The Tropic of Cancer', 'The Arctic Circle'], 'The Equator is 0° latitude; the Prime Meridian is 0° longitude.']],
    ['bedd', 'crest', {}, 'The School Crest', '🛡️ Put the crest back', 'The school crest has been glitched off the wall. Would you put it back where it belongs?', 'Back in its proper place. Well done.',
      ['Which county is Enniskillen in?', 'Fermanagh', ['Tyrone', 'Antrim', 'Down'], 'Enniskillen is the county town of Fermanagh.']],
    ['bers', 'banner', { t: 'BIENVENUE', c: '#1f4fa0' }, 'The Bienvenue Banner', '🔤 Put the banner up', 'Our BIENVENUE banner has lost its letters. Would you put it back together for me?', 'Merci beaucoup! It looks magnifique.',
      ['What is “the library” in French?', 'La bibliothèque', ['La librairie', 'Le livre', 'La cantine'], 'Careful - la librairie is a bookshop. A library is la bibliothèque.']],
    ['colv', 'drill', {}, 'Set Out the Training Drill', '🏃 Set out the drill', 'THE GLITCH has scattered the cones, the agility ladder and the hurdles for my next class. Could you set the drill out on the floor?', 'Perfect - a proper drill. Ladder, hurdles, then weave the cones!',
      ['Which component of fitness does an agility ladder train?', 'Agility', ['Flexibility', 'Muscular strength', 'Body composition'], 'Quick feet through the ladder train agility - changing direction fast with control.']],
    ['craw', 'banner', { t: 'BIENVENIDOS', c: '#c8202f' }, 'The Bienvenidos Banner', '🔤 Put the banner up', 'THE GLITCH has stolen the letters off our BIENVENIDOS banner. Can you put them back?', '¡Muchas gracias! It looks fantástico.',
      ['What does “el fin de semana” mean?', 'The weekend', ['The end of term', 'Next week', 'The holidays'], 'Fin = end, semana = week: the weekend.']],
    ['dane', 'banner', { t: 'DESIGN & MAKE', c: '#e76f51' }, 'The Design & Make Banner', '🔤 Put the banner up', 'Our DESIGN & MAKE banner has come apart. Could you put the letters back up?', 'Design, make - and fix. Thank you!',
      ['What does CAD stand for?', 'Computer-Aided Design', ['Creative Art Drawing', 'Cut And Drill', 'Computer And Diagrams'], 'CAD is Computer-Aided Design - designing on screen.']],
    ['denp', 'poster', { p: 'hazards' }, 'The Hazard Symbols', '🖼️ Put the poster up', 'The hazard symbols poster is gone - and that’s one we really need. Can you put it back up?', 'Thank you. Safe labs start with knowing the symbols.',
      ['What does the flame hazard symbol mean?', 'Flammable', ['Corrosive', 'Toxic', 'Harmful to the environment'], 'A flame means it catches fire easily.']],
    ['dola', 'posters', { p: ['notevalues', 'elements'] }, 'The Music Posters', '🖼️ Put the posters up', 'My two music posters have been glitched off the wall. Would you hang them again?', 'Music to my ears. Thank you!',
      ['Which word describes how loud or quiet music is?', 'Dynamics', ['Tempo', 'Timbre', 'Texture'], 'Dynamics is loudness; tempo is speed.']],
    ['ferr', 'poster', { p: 'hygiene' }, 'Food Hygiene', '🖼️ Put the poster up', 'The food hygiene poster has gone from outside the kitchens. Could you replace it?', 'Thank you - clean hands, safe food.',
      ['What is the “danger zone” where bacteria multiply fastest?', '5 °C to 63 °C', ['0 °C to 4 °C', '70 °C to 100 °C', '-18 °C to 0 °C'], 'Keep food out of 5-63 °C: chill it below 5 °C or cook it above 63 °C.']],
    ['finl', 'shelf', { i: 'flasks' }, 'The Glassware Display', '⚗️ Set out the flasks', 'The display of coloured flasks has gone from the shelf outside. Could you set it out again?', 'Beautiful - like a rainbow in glass. Thanks!',
      ['What is the pH of a neutral solution?', '7', ['1', '14', '0'], 'pH 7 is neutral; below is acid, above is alkali.']],
    ['mgal', 'shelf', { i: 'cradle' }, 'Newton’s Cradle', '🔵 Set up the cradle', 'My Newton’s cradle and the rest of the physics display have vanished from the shelf. Can you set it up again?', 'Click, click, click. Momentum conserved, and so is my display. Thanks!',
      ['What is the unit of force?', 'The newton', ['The joule', 'The watt', 'The pascal'], 'Force is measured in newtons (N); energy in joules.']],
    ['hick', 'painting', { s: 'lough', f: 'gilt', light: 1, seed: 11 }, 'The Lough Erne Painting', '🖼️ Hang the painting', 'My painting of Lough Erne at sunset was hanging in the corridor - until THE GLITCH. Would you hang it again?', 'Ah, that’s better. The light on that water - I never get tired of it.',
      ['What do we call the part of a painting your eye goes to first?', 'The focal point', ['The horizon', 'The palette', 'The easel'], 'Artists use colour, contrast and lines to lead the eye to a focal point.']],
    ['hudd', 'stage', {}, 'Set the Stage', '🎭 Set the stage', 'THE GLITCH has cleared every prop off the stage - and the Year 9 play is on Friday! Could you set it again?', 'Bravo! The trunk, the chair, the hat stand, the lights - it’s a stage again.',
      ['What is a monologue?', 'A long speech by one character', ['A conversation between two characters', 'A play with no words', 'The stage directions'], 'A monologue is one character speaking at length, often their thoughts.']],
    ['njoh', 'planters', {}, 'Plant the Planters', '🌷 Plant the planters', 'The planters outside should be full of flowers for the bees - THE GLITCH has left them as a fuzz. Would you plant them up?', 'Lovely - colour, and something for the pollinators too.',
      ['Which part of a flower makes pollen?', 'The anther', ['The stigma', 'The sepal', 'The ovary'], 'The anther, on top of the filament, makes pollen; the stigma receives it.']],
    ['ekjo', 'poster', { p: 'numeracy' }, 'The Numeracy Poster', '🖼️ Put the poster up', 'THE GLITCH has taken my numeracy poster. Would you put it back up?', 'Thank you - that adds up nicely.',
      ['What is 15% of 80?', '12', ['15', '8', '20'], '10% of 80 is 8 and 5% is 4: 8 + 4 = 12.']],
    ['sjoh', 'painting', { s: 'tessellate', f: 'black', seed: 7 }, 'The Tessellation Picture', '🖼️ Hang the picture', 'My class made a tessellation picture for the corridor and THE GLITCH has scrambled it. Will you hang it again?', 'Isn’t it lovely? Maths can be beautiful.',
      ['Which regular shape does NOT tessellate on its own?', 'The pentagon', ['The square', 'The hexagon', 'The equilateral triangle'], 'A regular pentagon’s 108° angles can’t meet to make 360°.']],
    ['jcob', 'painting', { s: 'castle', f: 'oak', light: 1, seed: 5 }, 'The Castle Painting', '🖼️ Hang the painting', 'The painting of the castle by the water has been glitched off the wall. Could you hang it back up?', 'Back where it belongs. It brightens up the whole corridor.',
      ['Which of these is a warm colour?', 'Orange', ['Blue', 'Green', 'Violet'], 'Reds, oranges and yellows are warm; blues, greens and violets are cool.']],
    ['jone', 'board', { t: 'EXAMS', p: 'studysmart', c: '#1f4fa0' }, 'The Exams Board', '📌 Pin up the board', 'The exams board has been wiped - timetables and revision tips gone. Could you pin it back up?', 'Thank you. That board saves a lot of worried questions.',
      ['Which is the best way to revise?', 'Test yourself with questions', ['Re-read your notes only', 'Highlight everything', 'Cram the night before'], 'Testing yourself - recall - beats re-reading every time.']],
    ['kett', 'board', { t: 'WELLBEING', p: 'mindset2', c: '#13a89e' }, 'The Wellbeing Board', '📌 Pin up the board', 'The wellbeing board has been wiped clean by THE GLITCH. Could you pin it back up?', 'Thank you. Everyone should know where to find help.',
      ['What helps you most the night before an exam?', 'A good night’s sleep', ['Staying up gaming', 'Skipping dinner', 'Energy drinks'], 'Sleep is when your brain stores what you learned.']],
    ['livi', 'banner', { t: 'BE KIND', c: '#e75480' }, 'The Be Kind Banner', '🔤 Put the banner up', 'Our BE KIND banner has lost its letters. Would you put it back together in the corridor?', 'Thank you. Two little words, a big difference.',
      ['A word that means the opposite of another word is…', 'An antonym', ['A synonym', 'A homophone', 'An adjective'], 'Antonyms are opposites (hot and cold); synonyms mean the same.']],
    ['mage', 'painting', { s: 'flowers', f: 'gilt', light: 1, seed: 9 }, 'The Flower Painting', '🖼️ Hang the painting', 'The still life of flowers has disappeared from the corridor wall. Could you hang it again?', 'Lovely. It’s good to have it back.',
      ['A painting of objects like flowers and fruit on a table is called…', 'A still life', ['A landscape', 'A portrait', 'An abstract'], 'A still life shows objects that don’t move.']],
    ['magu', 'banner', { t: 'WILLKOMMEN', c: '#1d1f24' }, 'The Willkommen Banner', '🔤 Put the banner up', 'Our WILLKOMMEN banner has come apart. Could you put the letters back up?', 'Danke schön! Sehr gut.',
      ['What is “the cat” in German?', 'die Katze', ['der Hund', 'das Haus', 'die Maus'], 'die Katze is the cat; der Hund is the dog.']],
    ['mcca', 'poster', { p: 'mindset' }, 'The Growth Mindset Poster', '🖼️ Put the poster up', 'THE GLITCH has taken my growth mindset poster. Could you put it back up?', 'Thank you. Not there YET - but getting there!',
      ['Which of these shows a growth mindset?', 'I can’t do it yet', ['I’m just not clever enough', 'I give up', 'Mistakes mean I’ve failed'], '“Yet” says you’re still learning - that’s a growth mindset.']],
    ['mcai', 'banner', { t: 'TEAMWORK', c: '#c1121f' }, 'The Teamwork Banner', '🔤 Put the banner up', 'Our TEAMWORK banner has been glitched apart. Would you put it back up?', 'Back up and looking sharp. That’s teamwork!',
      ['In rugby union, how many players does each team have on the pitch?', '15', ['11', '13', '7'], 'Rugby union is fifteen a side; rugby sevens is seven.']],
    ['mcco', 'poster', { p: 'faiths' }, 'The World Faiths Poster', '🖼️ Put the poster up', 'The world faiths poster has gone from the wall. Could you replace it?', 'Thank you. It’s good to see it back.',
      ['What is the holy book of Islam?', 'The Qur’an', ['The Torah', 'The Guru Granth Sahib', 'The Vedas'], 'Muslims believe the Qur’an was revealed to the Prophet Muhammad.']],
    ['mcdo', 'banner', { t: 'DRAMA', c: '#7b3fa0' }, 'The Drama Banner', '🔤 Put the banner up', 'Our DRAMA banner has lost its letters - very dramatic, THE GLITCH. Could you put it back?', 'And... scene! Thank you!',
      ['On a stage, what does “upstage” mean?', 'The back of the stage', ['The front of the stage', 'The wings', 'Above the stage'], 'Upstage is the back, away from the audience; downstage is the front.']],
    ['mcin', 'poster', { p: 'tiempo' }, 'The Weather Poster', '🖼️ Put the poster up', 'My Spanish weather poster has gone. ¿Me ayudas? Could you put it back up?', '¡Gracias! Hace sol again.',
      ['“Hace sol” means…', 'It’s sunny', ['It’s raining', 'It’s cold', 'It’s windy'], 'Hace sol - it’s sunny. Llueve - it’s raining.']],
    ['mcke', 'shelf', { i: 'microscopes' }, 'The Microscope Shelf', '🔬 Set out the microscopes', 'The old microscopes on display have vanished from the shelf. Could you set them out again?', 'Thank you. Those microscopes have taught generations.',
      ['Which part of a microscope do you look through?', 'The eyepiece', ['The stage', 'The mirror', 'The base'], 'You look through the eyepiece; the slide sits on the stage.']],
    ['mcma', 'poster', { p: 'ww1' }, 'The First World War Poster', '🖼️ Put the poster up', 'The First World War poster is missing from the corridor. Could you put it back up?', 'Thank you. Lest we forget.',
      ['Which of these was a trigger of the First World War?', 'The assassination of Archduke Franz Ferdinand', ['The Battle of Hastings', 'The Great Famine', 'The Wall Street Crash'], 'Franz Ferdinand was assassinated in Sarajevo in June 1914.']],
    ['mela', 'festoon', {}, 'Light Up the Corridor', '💡 Hang the festoon lights', 'The festoon lights outside the drama studio went dark in the glitch. Would you hang them up again?', 'Now THAT’S a stage entrance. Thank you, darling!',
      ['What do we call the sides of the stage, hidden from the audience?', 'The wings', ['The apron', 'The pit', 'The flies'], 'The wings are at the sides; the flies are above the stage.']],
    ['morr', 'poster', { p: 'labsafety' }, 'The Lab Safety Poster', '🖼️ Put the poster up', 'The lab safety poster has disappeared. Nobody’s doing a practical until it’s back - could you replace it?', 'Thank you. Safety goggles on, everyone!',
      ['What should you do first if a chemical splashes in your eye?', 'Rinse it with plenty of water', ['Rub it', 'Carry on', 'Cover it with a plaster'], 'Rinse at the eyewash for several minutes and tell a teacher.']],
    ['odon', 'painting', { s: 'abstract', f: 'black', seed: 13 }, 'The Abstract Painting', '🖼️ Hang the painting', 'The abstract painting in the corridor has been glitched into... well, a different abstract. Would you hang the real one again?', 'Much better. Lines, blocks, colour - perfect.',
      ['In film, what is a close-up?', 'A shot that fills the frame with a face or detail', ['A shot of the whole scene', 'The last scene of a film', 'A shot from above'], 'A close-up fills the frame so we see emotion or detail.']],
    ['onei', 'poster', { p: 'couleurs' }, 'The Colours Poster', '🖼️ Put the poster up', 'My French colours poster has gone. Could you put it back up for me?', 'Merci! The corridor is colourful again.',
      ['What is “rouge” in English?', 'Red', ['Rough', 'Orange', 'Pink'], 'Rouge is red; rose is pink.']],
    ['scot', 'poster', { p: 'persuade' }, 'The Persuasive Writing Poster', '🖼️ Put the poster up', 'THE GLITCH has deleted my persuasive writing poster. Could I persuade you to put it back up?', 'Very persuasive. Thank you!',
      ['Which of these is a persuasive technique?', 'A rhetorical question', ['A footnote', 'A full stop', 'A page number'], 'A rhetorical question makes the reader think - and agree.']],
    ['wynn', 'shelf', { i: 'herbs' }, 'The Herb Shelf', '🌿 Set out the herbs', 'Our herb pots for the cookery classes have vanished from the shelf. Could you set them out again?', 'Lovely - basil, mint, parsley and thyme. Thank you!',
      ['Why should you wash your hands before cooking?', 'To stop bacteria getting into the food', ['To make the food taste better', 'To warm your hands', 'It doesn’t matter'], 'Hands carry bacteria that can cause food poisoning.']]
  ];
  // (where each one goes: found by the jobs probe - [x, z, floor, nx, nz] on the wall's face, its normal out into the corridor)
  var SPOTS = {"mrb":[-36.169,-41.94,0,1,0],"cipher":[28.41,-126.872,0,0.309,-0.9511],"sampla":[-62.741,-64.06,0,-1,0],"hue":[7.521,-122.497,4.15,0.309,-0.9511],"ohm":[58.162,-109.408,0,0.309,-0.9511],"zip":[12.685,-113.18,4.15,0.9511,0.309],"chip":[-24.362,-126.414,0,-0.9511,-0.309],"mag":[-29.849,-109.689,0,-0.9511,-0.309],"hogg":[1.217,-124.543,0,0.309,-0.9511],"patch":[7.862,-121.282,0,0.9511,0.309],"tcp":[21.01,-76.916,0,0,-1],"penny":[16.209,-73.175,0,1,0],"dot":[18.134,-86.475,0,-1,0],"hexer":[18.134,-96.556,0,-1,0],"loop":[14.205,-117.845,0,0.9511,0.309],"rhea":[20.823,-33.834,4.15,0,-1],"nimbus":[16.209,-91.233,4.15,1,0],"morse":[-14.063,-24.029,0,1,0],"judge":[16.209,-73.043,4.15,1,0],"dpo":[7.981,-54.03,4.15,1,0],"dojo":[-50.312,-121.104,-4.15,0,1],"val":[-29.198,-117.748,0,0.9511,0.309],"trace":[36.626,-94.347,0,0.309,-0.9511],"reed":[30.716,-59.704,-0.057,0,1],"kernel":[40.495,-107.224,0,-0.9511,-0.309],"bolt":[-13.266,-12.14,2.81,-1,0],"carm":[-9.27,-125.92,4.15,0.309,-0.9511],"princ":[-13.266,-8.55,2.81,-1,0],"earm":[16.965,-33.887,4.15,0,-1],"bedd":[-11.46,-15.654,7.58,0,1],"bers":[24.764,-33.734,0,0,-1],"colv":[-50.169,-101.781,-4.15,0,1],"craw":[-5.903,-26.485,0,-1,0],"dane":[61.758,-105.235,0,0.9511,0.309],"denp":[-32.727,-101.001,0,-0.9511,-0.309],"dola":[-62.741,-50.34,0,-1,0],"ferr":[-22.293,-132.234,4.15,0.309,-0.9511],"finl":[-34.004,-91.646,0,-0.309,0.9511],"mgal":[-23.355,-129.51,0,-0.9511,-0.309],"hick":[36.197,-115.2,4.15,-0.309,0.9511],"hudd":[-58.426,-54.388,0.8,0,1],"njoh":[-9.412,-139.834,0,0.309,-0.9511],"ekjo":[13.073,-114.362,0,0.9511,0.309],"sjoh":[38.94,-103.53,0,0.309,-0.9511],"jcob":[40.129,-113.922,4.15,-0.309,0.9511],"jone":[-19.909,-18.23,7.58,1,0],"kett":[-34.906,-55.082,0,-1,0],"livi":[51.168,-92.93,0,-0.309,0.9511],"mage":[-4.681,-17.21,7.58,-1,0],"magu":[16.211,-35.29,0,1,0],"mcca":[18.133,-96.295,4.15,-1,0],"mcai":[-68.55,-113.079,-4.15,0,1],"mcco":[24.87,-107.512,4.15,0,-1],"mcdo":[-53.32,-47.046,0.003,0,-1],"mcin":[17.784,-26.117,0,0,1],"mcke":[-9.533,-130.062,0,-0.309,0.9511],"mcma":[18.131,-47.714,4.15,-1,0],"mela":[-56.436,-50.905,0.003,1,0],"morr":[4.505,-125.445,0,-0.309,0.9511],"odon":[25.856,-116.592,4.15,0.309,-0.9511],"onei":[14.954,-59.948,0,0,-1],"scot":[18.704,-114.085,0,1,0],"wynn":[-28.681,-134.368,4.15,0.309,-0.9511]};

  var JOBS = {}, LIST = [];
  function sizeOf(J) { var k = J.kind, a = J.a; return k === 'banner' ? [bannerW(a.t) + 0.3, 1.92, 2.3, 0.03] : k === 'painting' && !a.light ? [SIZE.painting[0], SIZE.painting[1], 2.15, 0.06] : SIZE[k]; }   // (a painting without its picture light stands lower)
  D.forEach(function (r) { var J = { id: r[0], kind: r[1], a: r[2], title: r[3], verb: r[4], ask: r[5], thanks: r[6], q: r[7], qid: 'job_' + r[0] };
    J.size = sizeOf(J); J.floor = FLOOR[r[1]] || null; JOBS[r[0]] = J; LIST.push(J); });
  function frameOf(J) { var s = J.spot; if (!s) return null; var o = J.floor ? 0 : 0.014; return { x: s[0] + s[3] * o, z: s[1] + s[4] * o, y: s[2], nx: s[3], nz: s[4], ux: s[4], uz: -s[3], ry: Math.atan2(s[3], s[4]) }; }   // (a wall piece stands 14 mm off the wall's measured face: some walls' plaster stands proud of it)
  function setSpots(o) { Object.keys(o).forEach(function (k) { if (JOBS[k]) { JOBS[k].spot = o[k]; JOBS[k].mesh = null; JOBS[k].size = sizeOf(JOBS[k]); } }); }
  setSpots(SPOTS);

  // ---------------- building a thing (in its wall's own frame: x along the wall, y up from the floor, z out from the wall) ----------------
  var M4 = BC.M4, IDM = null;
  function MT() { return BC.MAT; }
  function hx(c, e) { return BC.hex(c, e); }
  function RNG(s) { s = (s >>> 0) || 1; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function bx(B, x0, y0, d0, x1, y1, d1, col, mat) { B.add(BC.P.box(), M4.trs((x0 + x1) / 2, (y0 + y1) / 2, (d0 + d1) / 2, 0, Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(d1 - d0)), col, mat); }
  function bxc(B, cx, cy, cd, sx, sy, sd, col, mat, rz) { B.add(BC.P.box(), M4.trs(cx, cy, cd, 0, sx, sy, sd, 0, rz || 0), col, mat); }
  function cylN(B, cx, cy, d0, d1, r, col, mat, seg) { B.add(BC.P.cyl(seg || 20), M4.trs(cx, cy, (d0 + d1) / 2, 0, 2 * r, Math.abs(d1 - d0), 2 * r, Math.PI / 2, 0), col, mat); }   // (a disc or a drum along the wall's normal)
  function cylV(B, cx, y0, cd, r, h, col, mat, rt, rb, seg) { B.add(BC.P.cyl(seg || 16, rt === undefined ? 1 : rt, rb === undefined ? 1 : rb, true), M4.trs(cx, y0 + h / 2, cd, 0, 2 * r, h, 2 * r), col, mat); }
  function sph(B, cx, cy, cd, sx, sy, sd, col, mat, rz) { B.add(BC.P.sphere(14), M4.trs(cx, cy, cd, 0, sx, sy, sd, 0, rz || 0), col, mat); }
  function face(B, cx, cy, d, w, h, uv, mat, rot, extra) {   // a flat piece of an atlas picture facing out of the wall (uv: u0, v0 top, u1, v1)
    if (!IDM) { IDM = M4.ident(); IDM._n3 = M4.normal3(IDM); }
    var c = Math.cos(rot || 0), s = Math.sin(rot || 0), P = [], N = [], UV = [];
    function pt(a, b) { var lx = (a - 0.5) * w, ly = (b - 0.5) * h; return { p: [cx + lx * c - ly * s, cy + lx * s + ly * c, d], uv: [uv[0] + (uv[2] - uv[0]) * a, uv[1] + (uv[3] - uv[1]) * (1 - b)] }; }
    var q = [pt(0, 0), pt(1, 0), pt(1, 1), pt(0, 1)]; [0, 1, 2, 0, 2, 3].forEach(function (k) { P.push(q[k].p); N.push([0, 0, 1]); UV.push(q[k].uv); });
    B.addUV({ p: P, n: N }, IDM, UV, extra || 0, mat); }
  function UV() { return BC.CLS && BC.CLS.uv; }
  function letters(B, text, cx, cy, d, lh, R) {   // cut-out letters (white card on a black mount, from the prints atlas), centred
    var U = UV(); if (!U) return; var tw = 0; text.split('').forEach(function (ch) { tw += ch === ' ' ? lh * 0.45 : lh * 0.8 * U.gadv(ch) + lh * 0.05; });
    var x = cx - tw / 2; text.split('').forEach(function (ch) { if (ch === ' ') { x += lh * 0.45; return; } var adv = lh * 0.8 * U.gadv(ch), u = U.glyph(ch);
      if (u) face(B, x + adv / 2, cy, d, lh * 0.8, lh, u, MT().print, R ? (R() - 0.5) * 0.07 : 0); x += adv + lh * 0.05; }); }

  // ---- paintings: painted on a little canvas, then laid on a grid of the canvas's colours ----
  function painter(style, seed, W, H) {
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var g = cv.getContext('2d'), R = RNG(seed * 977 + 31), i;
    function grad(y0, y1, cols) { var gr = g.createLinearGradient(0, y0, 0, y1); cols.forEach(function (c, k) { gr.addColorStop(k / (cols.length - 1), c); }); return gr; }
    function blob(x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    if (style === 'lough') {   // sunset over the lough: the sky, a low sun, the far shore, islands and their reflections
      g.fillStyle = grad(0, H * 0.58, ['#28305e', '#7a4f8f', '#e0776a', '#ffb35c', '#ffd98a']); g.fillRect(0, 0, W, H * 0.6);
      blob(W * 0.62, H * 0.5, H * 0.075, '#fff2c4'); g.globalAlpha = 0.35; blob(W * 0.62, H * 0.5, H * 0.13, '#ffe08a'); g.globalAlpha = 1;
      for (i = 0; i < 5; i++) { g.fillStyle = 'rgba(255,214,170,0.35)'; g.fillRect(W * (0.1 + R() * 0.6), H * (0.12 + R() * 0.25), W * (0.15 + R() * 0.2), H * 0.025); }
      g.fillStyle = '#3c2d4a'; g.beginPath(); g.moveTo(0, H * 0.56); for (i = 0; i <= 10; i++) g.lineTo(W * i / 10, H * (0.53 - Math.sin(i * 1.3 + seed) * 0.025 - (i > 6 ? 0.03 : 0))); g.lineTo(W, H * 0.6); g.lineTo(0, H * 0.6); g.fill();
      g.fillStyle = grad(H * 0.58, H, ['#e7906e', '#8a5a7a', '#2c3157', '#1d2140']); g.fillRect(0, H * 0.58, W, H * 0.42);
      for (i = 0; i < 9; i++) { g.fillStyle = 'rgba(255,226,160,' + (0.5 - i * 0.04) + ')'; g.fillRect(W * 0.62 - W * (0.03 + i * 0.012), H * (0.62 + i * 0.04), W * (0.06 + i * 0.024), H * 0.012); }
      g.fillStyle = '#1f2a24'; g.beginPath(); g.ellipse(W * 0.22, H * 0.62, W * 0.13, H * 0.035, 0, 0, 7); g.fill(); for (i = 0; i < 7; i++) blob(W * (0.13 + i * 0.03), H * (0.6 - R() * 0.03), H * (0.03 + R() * 0.02), '#24331f');
      g.fillStyle = '#141a22'; g.fillRect(W * 0.8, H * 0.7, W * 0.07, H * 0.012); g.fillRect(W * 0.835, H * 0.655, W * 0.004, H * 0.05);
    } else if (style === 'castle') {   // a stone castle by the water under a bright sky
      g.fillStyle = grad(0, H * 0.62, ['#5b8fd0', '#9cc3ea', '#e5eef5']); g.fillRect(0, 0, W, H * 0.64);
      for (i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,255,255,0.75)'; var cx = W * R(), cy = H * (0.1 + R() * 0.25); blob(cx, cy, H * 0.05, '#ffffff'); blob(cx + W * 0.04, cy + 2, H * 0.04, '#f2f6fa'); blob(cx - W * 0.04, cy + 3, H * 0.035, '#eef3f8'); }
      g.fillStyle = '#5f8f4c'; g.fillRect(0, H * 0.58, W, H * 0.1); g.fillStyle = '#4b7a3b'; for (i = 0; i < 12; i++) blob(W * i / 11, H * 0.58, H * 0.04, '#4b7a3b');
      var X = W * 0.42, Y = H * 0.6; g.fillStyle = '#9a9488'; g.fillRect(X - W * 0.2, Y - H * 0.22, W * 0.4, H * 0.22); g.fillStyle = '#b3ad9f'; g.fillRect(X - W * 0.07, Y - H * 0.42, W * 0.14, H * 0.42);
      g.fillStyle = '#a59f91'; g.fillRect(X - W * 0.22, Y - H * 0.3, W * 0.09, H * 0.3); g.fillRect(X + W * 0.13, Y - H * 0.3, W * 0.09, H * 0.3);
      g.fillStyle = '#5a564f'; [[-0.07, 0.42, 0.14], [-0.22, 0.3, 0.09], [0.13, 0.3, 0.09], [-0.2, 0.22, 0.4]].forEach(function (t) { for (var k = 0; k < 7; k++) if (k % 2 === 0) g.fillRect(X + W * (t[0] + t[2] * k / 7), Y - H * t[1] - H * 0.025, W * t[2] / 7, H * 0.025); });
      g.fillStyle = '#3d3a35'; [[-0.02, 0.33], [0.02, 0.33], [-0.18, 0.18], [0.17, 0.18], [-0.06, 0.14], [0.06, 0.14]].forEach(function (t) { g.fillRect(X + W * t[0] - 1, Y - H * t[1], 2, H * 0.05); });
      g.fillStyle = grad(H * 0.66, H, ['#7fa6c9', '#45708f', '#2d4a60']); g.fillRect(0, H * 0.66, W, H * 0.34);
      g.globalAlpha = 0.45; g.fillStyle = '#a49d90'; g.fillRect(X - W * 0.2, H * 0.68, W * 0.4, H * 0.12); g.fillRect(X - W * 0.06, H * 0.68, W * 0.12, H * 0.26); g.globalAlpha = 1;
      for (i = 0; i < 14; i++) { g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(W * R(), H * (0.7 + R() * 0.28), W * (0.04 + R() * 0.08), 1); }
    } else if (style === 'map') {   // a world map: the oceans, the continents, a grid of latitude and longitude, and a star where we are
      g.fillStyle = grad(0, H, ['#3b7fc0', '#2f6fa8', '#2a5f93']); g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 1;
      for (i = 1; i < 6; i++) { g.beginPath(); g.moveTo(W * i / 6, 0); g.lineTo(W * i / 6, H); g.stroke(); } for (i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, H * i / 4); g.lineTo(W, H * i / 4); g.stroke(); }
      [[[.05, .2], [.12, .12], [.25, .1], [.32, .18], [.28, .3], [.22, .38], [.2, .45], [.16, .42], [.12, .3], [.06, .27]], [[.24, .48], [.3, .5], [.34, .58], [.31, .7], [.27, .84], [.25, .72], [.22, .58]],
        [[.45, .18], [.52, .13], [.57, .2], [.53, .28], [.47, .3], [.44, .25]], [[.45, .36], [.54, .33], [.61, .42], [.58, .55], [.54, .7], [.5, .68], [.47, .52], [.43, .44]],
        [[.55, .13], [.7, .09], [.88, .13], [.93, .22], [.85, .32], [.78, .43], [.7, .4], [.64, .36], [.58, .3]], [[.8, .6], [.88, .58], [.93, .66], [.86, .73], [.8, .68]], [[.33, .05], [.41, .04], [.4, .12], [.34, .13]],
        [[.0, .93], [1, .93], [1, 1], [0, 1]], [[.435, .19], [.445, .17], [.45, .21], [.44, .22]]].forEach(function (pg) {
        g.fillStyle = '#86b36a'; g.strokeStyle = '#4f7a3a'; g.lineWidth = 1; g.beginPath(); pg.forEach(function (q, k) { if (k) g.lineTo(W * q[0], H * q[1]); else g.moveTo(W * q[0], H * q[1]); }); g.closePath(); g.fill(); g.stroke(); });
      g.fillStyle = '#e7dfa8'; [[.5, .34, .1, .06], [.62, .34, .1, .05], [.82, .64, .05, .04]].forEach(function (d2) { g.beginPath(); g.ellipse(W * d2[0], H * d2[1], W * d2[2] / 2, H * d2[3] / 2, 0, 0, 7); g.fill(); });
      g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(W * 0.437, H * 0.196, Math.max(1.5, W * 0.012), 0, 7); g.fill(); g.strokeStyle = '#d62828'; g.lineWidth = 1; g.stroke();
    } else if (style === 'abstract') {   // blocks of primary colour between black lines
      g.fillStyle = '#f3efe4'; g.fillRect(0, 0, W, H); var xs = [0, 0.18 + R() * 0.1, 0.55 + R() * 0.1, 0.82, 1], ys = [0, 0.3 + R() * 0.1, 0.7, 1];
      var C = ['#d62828', '#1d4fa0', '#f2c12e', '#f3efe4', '#f3efe4', '#f3efe4', '#111'];
      for (var a = 0; a < 4; a++) for (var b = 0; b < 3; b++) { var col = (a === 0 && b === 0) ? '#d62828' : (a === 2 && b === 2) ? '#1d4fa0' : (a === 3 && b === 0) ? '#f2c12e' : C[Math.floor(R() * C.length)]; g.fillStyle = col; g.fillRect(W * xs[a], H * ys[b], W * (xs[a + 1] - xs[a]), H * (ys[b + 1] - ys[b])); }
      g.fillStyle = '#111'; xs.forEach(function (x) { g.fillRect(W * x - 1.5, 0, 3, H); }); ys.forEach(function (y) { g.fillRect(0, H * y - 1.5, W, 3); });
    } else if (style === 'flowers') {   // a still life: a vase of flowers on a table, a dark background
      g.fillStyle = grad(0, H, ['#2b2622', '#3e352b', '#2a241e']); g.fillRect(0, 0, W, H); g.fillStyle = '#6b4a2b'; g.fillRect(0, H * 0.78, W, H * 0.22); g.fillStyle = '#7d5834'; g.fillRect(0, H * 0.78, W, H * 0.03);
      g.fillStyle = '#3d6f8f'; g.beginPath(); g.ellipse(W * 0.5, H * 0.68, W * 0.09, H * 0.13, 0, 0, 7); g.fill(); g.fillRect(W * 0.46, H * 0.5, W * 0.08, H * 0.1); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(W * 0.455, H * 0.6, W * 0.015, H * 0.15);
      for (i = 0; i < 16; i++) { var fx = W * (0.5 + (R() - 0.5) * 0.42), fy = H * (0.18 + R() * 0.3); g.strokeStyle = '#3f6b2f'; g.lineWidth = 1; g.beginPath(); g.moveTo(W * 0.5, H * 0.52); g.lineTo(fx, fy); g.stroke(); }
      for (i = 0; i < 16; i++) { var px = W * (0.5 + (R() - 0.5) * 0.44), py = H * (0.16 + R() * 0.32), pc = ['#e8505b', '#f9d56e', '#f3ecc2', '#e86ba0', '#ffffff', '#ff8c42'][Math.floor(R() * 6)]; blob(px, py, H * (0.035 + R() * 0.03), pc); blob(px, py, H * 0.012, '#5a3d1e'); }
      for (i = 0; i < 6; i++) blob(W * (0.5 + (R() - 0.5) * 0.4), H * (0.3 + R() * 0.2), H * 0.03, '#46803a');
      blob(W * 0.78, H * 0.8, H * 0.05, '#d9452b'); blob(W * 0.71, H * 0.82, H * 0.045, '#e8b93a');
    } else if (style === 'tessellate') {   // a field of triangles shading from one colour to another
      var n = 6, m = 4, tw2 = W / n, th = H / m;
      for (var ty = 0; ty < m; ty++) for (var tx = 0; tx < n; tx++) for (var up = 0; up < 2; up++) {
        var k2 = (tx + ty * 0.7 + up * 0.5) / (n + m * 0.7), r = Math.round(30 + 200 * k2 + R() * 25), gg = Math.round(120 + 80 * Math.sin(k2 * 3 + seed) + R() * 20), bb = Math.round(220 - 160 * k2);
        g.fillStyle = 'rgb(' + r + ',' + gg + ',' + bb + ')'; g.beginPath(); var x0 = tx * tw2, y0 = ty * th;
        if (up) { g.moveTo(x0, y0); g.lineTo(x0 + tw2, y0); g.lineTo(x0, y0 + th); } else { g.moveTo(x0 + tw2, y0); g.lineTo(x0 + tw2, y0 + th); g.lineTo(x0, y0 + th); } g.fill(); }
      g.strokeStyle = 'rgba(20,20,30,0.6)'; g.lineWidth = 1; for (i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * tw2, 0); g.lineTo(i * tw2, H); g.stroke(); } for (i = 0; i <= m; i++) { g.beginPath(); g.moveTo(0, i * th); g.lineTo(W, i * th); g.stroke(); }
    } else if (style === 'pixel') {   // pixel art: a robot under a night city
      g.fillStyle = grad(0, H, ['#14123a', '#3a1f6b', '#6a2c7a']); g.fillRect(0, 0, W, H); var p = Math.max(2, Math.round(W / 24));
      for (i = 0; i < 9; i++) { var bw = p * (2 + Math.floor(R() * 3)), bh = H * (0.25 + R() * 0.35), bxp = Math.floor(R() * W / p) * p; g.fillStyle = '#1d1b45'; g.fillRect(bxp, H - bh, bw, bh); g.fillStyle = '#ffd23f'; for (var w2 = 0; w2 < 4; w2++) g.fillRect(bxp + p * 0.5, H - bh + p * (1 + w2 * 2), p * 0.6, p * 0.6); }
      g.fillStyle = '#39e6ff'; g.fillRect(W * 0.38, H * 0.4, p * 5, p * 4); g.fillStyle = '#0b1220'; g.fillRect(W * 0.38 + p, H * 0.4 + p, p, p); g.fillRect(W * 0.38 + p * 3, H * 0.4 + p, p, p);
      g.fillStyle = '#ff2d95'; g.fillRect(W * 0.38 + p * 2, H * 0.4 - p * 2, p, p * 2); g.fillStyle = '#39ff9e'; g.fillRect(W * 0.38 - p, H * 0.4 + p * 4, p * 7, p * 4); for (i = 0; i < 14; i++) { g.fillStyle = '#ffffff'; g.fillRect(Math.floor(R() * W), Math.floor(R() * H * 0.4), 1, 1); }
    } else {   // a botanical study
      g.fillStyle = '#efe7d3'; g.fillRect(0, 0, W, H); g.strokeStyle = '#4f7a3a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(W * 0.5, H * 0.9); g.quadraticCurveTo(W * 0.45, H * 0.5, W * 0.55, H * 0.1); g.stroke();
      for (i = 0; i < 10; i++) { var ly = H * (0.15 + i * 0.075), lx = W * (0.5 + Math.sin(i) * 0.02); g.fillStyle = i % 2 ? '#5e8f45' : '#4b7a38'; g.beginPath(); g.ellipse(lx + (i % 2 ? W * 0.1 : -W * 0.1), ly, W * 0.1, H * 0.03, i % 2 ? -0.4 : 0.4, 0, 7); g.fill(); }
    }
    return g.getImageData(0, 0, W, H).data;
  }
  function canvasGrid(B, cx, cy, d, w, h, style, seed) {   // the painting itself: a grid of quads, the canvas's colour at each corner
    var GW = 80, GH = Math.max(8, Math.round(GW * h / w)), PW = GW + 1, PH = GH + 1, px = painter(style, seed, PW, PH), vs = BC.MAT.paint, k = 1 / 255;
    function col(i, j) { var o = ((PH - 1 - j) * PW + i) * 4; return [Math.pow(px[o] * k, 1), Math.pow(px[o + 1] * k, 1), Math.pow(px[o + 2] * k, 1)]; }
    for (var j = 0; j < GH; j++) for (var i = 0; i < GW; i++) {
      var x0 = cx - w / 2 + w * i / GW, x1 = cx - w / 2 + w * (i + 1) / GW, y0 = cy - h / 2 + h * j / GH, y1 = cy - h / 2 + h * (j + 1) / GH;
      var c00 = col(i, j), c10 = col(i + 1, j), c11 = col(i + 1, j + 1), c01 = col(i, j + 1);
      [[x0, y0, c00], [x1, y0, c10], [x1, y1, c11], [x0, y0, c00], [x1, y1, c11], [x0, y1, c01]].forEach(function (v) { B.v(v[0], v[1], d, 0, 0, 1, v[2][0], v[2][1], v[2][2], 0, vs); }); } }
  function frame(B, cx, cy, w, h, fw, d0, d1, col, mat, lip) {   // a picture frame round w x h (its moulding fw wide)
    bx(B, cx - w / 2 - fw, cy + h / 2, d0, cx + w / 2 + fw, cy + h / 2 + fw, d1, col, mat); bx(B, cx - w / 2 - fw, cy - h / 2 - fw, d0, cx + w / 2 + fw, cy - h / 2, d1, col, mat);
    bx(B, cx - w / 2 - fw, cy - h / 2, d0, cx - w / 2, cy + h / 2, d1, col, mat); bx(B, cx + w / 2, cy - h / 2, d0, cx + w / 2 + fw, cy + h / 2, d1, col, mat);
    if (lip) { var lw = 0.012; bx(B, cx - w / 2, cy + h / 2 - lw, d0, cx + w / 2, cy + h / 2, d1 - 0.012, lip, mat); bx(B, cx - w / 2, cy - h / 2, d0, cx + w / 2, cy - h / 2 + lw, d1 - 0.012, lip, mat);
      bx(B, cx - w / 2, cy - h / 2, d0, cx - w / 2 + lw, cy + h / 2, d1 - 0.012, lip, mat); bx(B, cx + w / 2 - lw, cy - h / 2, d0, cx + w / 2, cy + h / 2, d1 - 0.012, lip, mat); } }
  var FR = { gilt: ['#b8913a', '#7a5a1e'], black: ['#1a1b1d', '#3a3c40'], oak: ['#8a6238', '#5e3f22'] };
  function painting(B, cx, cy, w, h, style, fr, seed, fw) {
    var F = FR[fr] || FR.gilt; fw = fw || 0.065; bx(B, cx - w / 2, cy - h / 2, 0, cx + w / 2, cy + h / 2, 0.022, hx('#2a2520'), MT().paint);
    canvasGrid(B, cx, cy, 0.024, w, h, style, seed); frame(B, cx, cy, w, h, fw, 0, 0.05, hx(F[0]), fr === 'oak' ? MT().wood : MT().metal, hx(F[1])); }

  var BUILD = {
    poster: function (B, J, cx) { var U = UV(), cy = 1.7, W = 0.6, H = 0.84; cx = cx || 0;
      bx(B, cx - W / 2, cy - H / 2, 0, cx + W / 2, cy + H / 2, 0.012, hx('#f5f5f1'), MT().paint);
      var u = U && U.poster(J.p || J.a.p); if (u) face(B, cx, cy, 0.014, 0.56, 0.795, u, MT().print);
      frame(B, cx, cy, W, H, 0.022, 0, 0.026, hx('#2b2f35'), MT().metal); },
    posters: function (B, J) { var p = J.a.p; BUILD.poster(B, { p: p[0], a: {} }, -0.37); BUILD.poster(B, { p: p[1], a: {} }, 0.37); },
    painting: function (B, J) { var w = 1.0, h = 0.72, cy = 1.7; painting(B, 0, cy, w, h, J.a.s, J.a.f, J.a.seed || 1);
      if (J.a.light) { var BR = hx('#b8913a'); bx(B, -0.025, 2.15, 0, 0.025, 2.21, 0.02, BR, MT().metal); bxc(B, 0, 2.18, 0.07, 0.022, 0.022, 0.14, BR, MT().metal);   // (a picture light: its plate, its arm, its brass hood)
        cylN(B, 0, 2.165, 0.11, 0.15, 0.03, BR, MT().metal); B.add(BC.P.cyl(12), M4.trs(0, 2.165, 0.13, 0, 0.36, 0.05, 0.05, 0, Math.PI / 2), BR, MT().metal); bx(B, -0.16, 2.138, 0.112, 0.16, 2.142, 0.148, hx('#fff1c9', 1.6), MT().paint); } },
    gallery: function (B, J) { var s = J.a.s, R = RNG(J.a.seed || 3); [-0.74, 0, 0.74].forEach(function (x, i) { painting(B, x, 1.6, 0.52, 0.4, s[i], ['black', 'oak', 'black'][i], (J.a.seed || 1) * 7 + i, 0.04);
      bx(B, x - 0.06, 1.3, 0, x + 0.06, 1.35, 0.006, hx('#f7f7f2'), MT().paint); bx(B, x - 0.045, 1.33, 0.006, x + 0.03, 1.336, 0.008, hx('#555'), MT().paint); bx(B, x - 0.045, 1.315, 0.006, x + 0.04, 1.319, 0.008, hx('#999'), MT().paint); }); },
    banner: function (B, J) { var w = J.size[0] - 0.12, cy = 2.11, h = 0.32, C = hx(J.a.c || '#1f4fa0'), G = hx('#e9c46a');
      bx(B, -w / 2, cy - h / 2, 0, w / 2, cy + h / 2, 0.01, C, MT().fabric); bx(B, -w / 2, cy + h / 2 - 0.018, 0.01, w / 2, cy + h / 2, 0.013, G, MT().paint); bx(B, -w / 2, cy - h / 2, 0.01, w / 2, cy - h / 2 + 0.018, 0.013, G, MT().paint);
      letters(B, J.a.t, 0, cy, 0.014, LH, RNG(J.id.length * 31)); },
    bunting: function (B, J) { var L = 1.25, R = RNG(17), F = [['v', '#0055a4', '#ffffff', '#ef4135'], ['h', '#aa151b', '#f1bf00', '#aa151b'], ['h', '#111111', '#dd0000', '#ffce00']];
      function cy(x) { return 2.24 - 0.16 * (1 - (x / L) * (x / L)); }
      cylN(B, -L, 2.24, 0, 0.04, 0.012, hx('#8d939a'), MT().metal); cylN(B, L, 2.24, 0, 0.04, 0.012, hx('#8d939a'), MT().metal);
      for (var i = 0; i < 24; i++) { var xa = -L + 2 * L * i / 24, xb = -L + 2 * L * (i + 1) / 24, ya = cy(xa), yb = cy(xb); B.add(BC.P.box(), M4.trs((xa + xb) / 2, (ya + yb) / 2, 0.04, 0, Math.hypot(xb - xa, yb - ya), 0.005, 0.005, 0, Math.atan2(yb - ya, xb - xa)), hx('#efe9dc'), MT().fabric); }
      for (var k = 0; k < 10; k++) { var x = -L + 0.17 + k * (2 * L - 0.34) / 9, top = cy(x) - 0.004, f = F[k % 3], fw = 0.19, fh = 0.13, dz = 0.04 + (k % 2) * 0.004, rz = (x / L) * 0.12 + (R() - 0.5) * 0.05;
        for (var s = 0; s < 3; s++) { var c = hx(f[1 + s]); if (f[0] === 'v') B.add(BC.P.box(), M4.trs(x + (s - 1) * fw / 3 + Math.sin(rz) * fh / 2, top - fh / 2, dz, 0, fw / 3, fh, 0.003, 0, rz), c, MT().fabric);
          else { var hs = f[1] === '#aa151b' ? [0.25, 0.5, 0.25][s] : 1 / 3, yo = f[1] === '#aa151b' ? [0.375, 0, -0.375][s] : (1 - s) / 3; B.add(BC.P.box(), M4.trs(x + Math.sin(rz) * fh * (0.5 - yo), top - fh / 2 + yo * fh, dz, 0, fw, fh * hs, 0.003, 0, rz), c, MT().fabric); } } } },
    festoon: function (B, J) { var L = 1.25; function cy(x) { return 2.28 - 0.18 * (1 - (x / L) * (x / L)); }
      cylN(B, -L, 2.28, 0, 0.05, 0.012, hx('#3a3c40'), MT().metal); cylN(B, L, 2.28, 0, 0.05, 0.012, hx('#3a3c40'), MT().metal);
      for (var i = 0; i < 24; i++) { var xa = -L + 2 * L * i / 24, xb = -L + 2 * L * (i + 1) / 24, ya = cy(xa), yb = cy(xb); B.add(BC.P.box(), M4.trs((xa + xb) / 2, (ya + yb) / 2, 0.05, 0, Math.hypot(xb - xa, yb - ya), 0.006, 0.006, 0, Math.atan2(yb - ya, xb - xa)), hx('#1b1c1e'), MT().plastic); }
      for (var k = 0; k < 11; k++) { var x = -L + 0.13 + k * (2 * L - 0.26) / 10, y = cy(x); cylV(B, x, y - 0.035, 0.05, 0.012, 0.035, hx('#1b1c1e'), MT().plastic); sph(B, x, y - 0.07, 0.05, 0.065, 0.08, 0.065, hx('#ffe2a0', 1), MT().paint); } },
    clock: function (B, J) { var U = UV(), cy = 2.07; cylN(B, 0, cy, 0, 0.05, 0.2, hx('#1b1c1e'), MT().plastic, 28); cylN(B, 0, cy, 0.05, 0.054, 0.185, hx('#f4f4f2'), MT().paint, 28);
      var u = U && U.shape('clock'); if (u) face(B, 0, cy, 0.056, 0.36, 0.36, u, MT().print, 0, 50); },
    board: function (B, J) { var U = UV(), cy = 1.72, w = 1.24, h = 0.88, R = RNG(J.id.length * 13 + 5);
      bx(B, -w / 2, cy - h / 2, 0, w / 2, cy + h / 2, 0.014, hx('#b4875a'), MT().fabric); frame(B, 0, cy, w, h, 0.025, 0, 0.026, hx('#c9ccd0'), MT().metal);
      var tb = cy + h / 2 - 0.1; bx(B, -w / 2 + 0.03, tb - 0.07, 0.014, w / 2 - 0.03, tb + 0.07, 0.017, hx(J.a.c || '#1f4fa0'), MT().paint); letters(B, J.a.t, 0, tb, 0.019, Math.min(0.11, 1.05 / (J.a.t.length * 0.8)), R);
      var u = U && U.poster(J.a.p); if (u) { bx(B, -0.55, cy - 0.38, 0.014, -0.17, cy + 0.17, 0.016, hx('#ffffff'), MT().paint); face(B, -0.36, cy - 0.105, 0.0175, 0.35, 0.5, u, MT().print, (R() - 0.5) * 0.04); sph(B, -0.36, cy + 0.15, 0.022, 0.014, 0.014, 0.012, hx('#d62828'), MT().plastic); }
      [[-0.02, cy + 0.06], [0.33, cy + 0.05], [0.1, cy - 0.24], [0.42, cy - 0.25]].forEach(function (p, i) {
        if (i % 2 === 0 && U) { var wi = Math.floor(R() * U.nwork); bx(B, p[0] - 0.1, p[1] - 0.14, 0.014, p[0] + 0.1, p[1] + 0.14, 0.016, hx(['#1f4fa0', '#f2c12e', '#2f8f46', '#c8202f'][i]), MT().paint); face(B, p[0], p[1], 0.0175, 0.17, 0.24, U.work(wi), MT().print, (R() - 0.5) * 0.05); }
        else { var cc = ['#fff6b0', '#ffd6e0', '#d4f1ff', '#e2ffd4'][i]; bx(B, p[0] - 0.12, p[1] - 0.09, 0.014, p[0] + 0.12, p[1] + 0.09, 0.0165, hx(cc), MT().paint);
          for (var l = 0; l < 5; l++) bx(B, p[0] - 0.1, p[1] + 0.055 - l * 0.03, 0.0166, p[0] - 0.1 + 0.12 + R() * 0.07, p[1] + 0.061 - l * 0.03, 0.017, hx(l ? '#555' : '#222'), MT().paint); }
        sph(B, p[0], p[1] + 0.12, 0.022, 0.014, 0.014, 0.012, hx(['#1b5fbf', '#d62828', '#2e9e44', '#f2c12e'][i]), MT().plastic); }); },
    shelf: function (B, J) { var y = 1.45, w = 1.2, dp = 0.24, OAK = hx('#9a6a3c'), ST = hx('#3a3c40'), R = RNG(J.id.length * 17 + 3), it = J.a.i;
      bx(B, -w / 2, y - 0.03, 0, w / 2, y, dp, OAK, MT().wood);
      [-0.42, 0.42].forEach(function (x) { bx(B, x - 0.012, y - 0.2, 0, x + 0.012, y - 0.03, 0.02, ST, MT().metal); B.add(BC.P.box(), M4.trs(x, y - 0.12, 0.1, 0, 0.018, 0.018, 0.24, -0.62, 0), ST, MT().metal); });
      var Y = y, Dc = dp / 2;
      if (it === 'books') { var x = -0.5; bx(B, x - 0.03, Y, 0.04, x - 0.024, Y + 0.17, 0.2, ST, MT().metal); var BC2 = ['#7a1f2b', '#1f4f7a', '#2f5d3a', '#c9a227', '#3d3d42', '#8a4b2a', '#5a2d6e', '#d6d0c4', '#1b6f6a', '#b23a48'];
        while (x < 0.36) { var bw = 0.026 + R() * 0.028, bh = 0.17 + R() * 0.09, bd = 0.15 + R() * 0.05, c = hx(BC2[Math.floor(R() * BC2.length)]); bx(B, x, Y, 0.03, x + bw, Y + bh, 0.03 + bd, c, MT().fabric);
          bx(B, x + 0.004, Y + bh * 0.7, 0.03 + bd, x + bw - 0.004, Y + bh * 0.74, 0.031 + bd, hx('#e9c46a'), MT().paint); x += bw + 0.002; }
        bx(B, x + 0.004, Y, 0.04, x + 0.01, Y + 0.17, 0.2, ST, MT().metal); for (var f = 0; f < 3; f++) bx(B, 0.4, Y + f * 0.04, 0.04, 0.58, Y + f * 0.04 + 0.038, 0.2 - f * 0.01, hx(BC2[(f * 3 + 1) % BC2.length]), MT().fabric); }
      else if (it === 'trophies') { [[-0.38, 0.3], [0, 0.38], [0.36, 0.26]].forEach(function (t, i) { var x = t[0], h = t[1], G = hx(i === 1 ? '#d4af37' : i === 0 ? '#c0c4c9' : '#b87333');
          bx(B, x - 0.06, Y, Dc - 0.06, x + 0.06, Y + 0.06, Dc + 0.06, hx('#2b1d14'), MT().wood); cylV(B, x, Y + 0.06, Dc, 0.018, h * 0.32, G, MT().metal); cylV(B, x, Y + 0.06 + h * 0.32, Dc, 0.075, h * 0.45, G, MT().metal, 1, 0.45, 20);
          B.add(BC.P.torus ? BC.P.torus(14, 0.22) : BC.P.sphere(8), M4.trs(x - 0.075, Y + 0.06 + h * 0.6, Dc, 0, 0.07, 0.07, 0.07, Math.PI / 2, 0), G, MT().metal); B.add(BC.P.torus ? BC.P.torus(14, 0.22) : BC.P.sphere(8), M4.trs(x + 0.075, Y + 0.06 + h * 0.6, Dc, 0, 0.07, 0.07, 0.07, Math.PI / 2, 0), G, MT().metal); });
        [-0.19, 0.19].forEach(function (x) { bx(B, x - 0.06, Y, 0.02, x + 0.06, Y + 0.16, 0.04, hx('#4a2f1c'), MT().wood); cylN(B, x, Y + 0.09, 0.04, 0.046, 0.04, hx('#c0c4c9'), MT().metal); }); }
      else if (it === 'plants' || it === 'herbs') { var n = it === 'herbs' ? 4 : 3; for (var p = 0; p < n; p++) { var px = -0.45 + p * 0.9 / (n - 1), pr = it === 'herbs' ? 0.055 : 0.075, ph = it === 'herbs' ? 0.1 : 0.14, pc = it === 'herbs' ? '#b8613c' : ['#ece8e0', '#2f3236', '#b8613c'][p];
          cylV(B, px, Y, Dc, pr, ph, hx(pc), MT().ceramic, 1, 0.78, 18); cylV(B, px, Y + ph - 0.01, Dc, pr * 0.92, 0.012, hx('#3b2a1e'), MT().paint);
          var lc = ['#2f6b2a', '#3f8a35', '#4f9a3e', '#5aa548']; for (var l = 0; l < (it === 'herbs' ? 9 : 14); l++) { var a = R() * 6.28, rr2 = R() * pr * 1.1, ly = Y + ph + R() * (it === 'herbs' ? 0.1 : 0.2);
            sph(B, px + Math.cos(a) * rr2, ly, Dc + Math.sin(a) * rr2 * 0.6, 0.045 + R() * 0.03, 0.03 + R() * 0.03, 0.045, hx(lc[Math.floor(R() * 4)]), MT().paint); }
          if (it === 'herbs') { bx(B, px - 0.03, Y + 0.03, Dc + pr * 0.8, px + 0.03, Y + 0.06, Dc + pr * 0.8 + 0.004, hx('#f7f7f2'), MT().paint); bx(B, px - 0.02, Y + 0.044, Dc + pr * 0.8 + 0.004, px + 0.018, Y + 0.048, Dc + pr * 0.8 + 0.005, hx('#444'), MT().paint); }
          if (it === 'plants' && p === 2) for (var tr = 0; tr < 7; tr++) sph(B, px + 0.05 + tr * 0.005, Y - 0.02 - tr * 0.05, Dc + pr, 0.045, 0.04, 0.03, hx(lc[tr % 4]), MT().paint); } }
      else if (it === 'models') { [[-0.36, 0.1, 16], [-0.18, 0.065, 10]].forEach(function (g) { var cx = g[0], r = g[1], yc = Y + 0.03 + 0.14, GC = hx(g[2] > 12 ? '#c9a227' : '#8d939a');   // (two meshing gears on a stand)
          cylN(B, cx, yc, Dc - 0.01, Dc + 0.01, r, GC, MT().metal, 24); for (var t = 0; t < g[2]; t++) { var a = t / g[2] * 6.283; B.add(BC.P.box(), M4.trs(cx + Math.cos(a) * (r + 0.008), yc + Math.sin(a) * (r + 0.008), Dc, 0, 0.018, 0.014, 0.02, 0, a), GC, MT().metal); }
          cylN(B, cx, yc, Dc - 0.03, Dc + 0.02, 0.01, ST, MT().metal); });
        bx(B, -0.48, Y, Dc - 0.05, -0.08, Y + 0.03, Dc + 0.05, hx('#5e3f22'), MT().wood); bx(B, -0.37, Y + 0.03, Dc - 0.03, -0.35, Y + 0.17, Dc - 0.02, ST, MT().metal); bx(B, -0.19, Y + 0.03, Dc - 0.03, -0.17, Y + 0.17, Dc - 0.02, ST, MT().metal);
        var bx0 = 0.02, bx1 = 0.55, by = Y + 0.02; bx(B, bx0, Y, Dc - 0.05, bx1, Y + 0.02, Dc + 0.05, hx('#c9b28a'), MT().wood); for (var t2 = 0; t2 <= 6; t2++) { var xx = bx0 + (bx1 - bx0) * t2 / 6; bx(B, xx - 0.004, by, Dc - 0.04, xx + 0.004, by + 0.1, Dc - 0.032, hx('#e0c890'), MT().wood); bx(B, xx - 0.004, by, Dc + 0.032, xx + 0.004, by + 0.1, Dc + 0.04, hx('#e0c890'), MT().wood);
          if (t2 < 6) { var xm = xx + (bx1 - bx0) / 12; B.add(BC.P.box(), M4.trs(xm, by + 0.05, Dc - 0.036, 0, 0.11, 0.006, 0.006, 0, t2 % 2 ? 1.0 : -1.0), hx('#e0c890'), MT().wood); B.add(BC.P.box(), M4.trs(xm, by + 0.05, Dc + 0.036, 0, 0.11, 0.006, 0.006, 0, t2 % 2 ? 1.0 : -1.0), hx('#e0c890'), MT().wood); } }
        bx(B, bx0, by + 0.1, Dc - 0.04, bx1, by + 0.108, Dc + 0.04, hx('#e0c890'), MT().wood); }
      else if (it === 'flasks') { var LQ = ['#ff4f8b', '#39e6ff', '#7ee787', '#ffd23f', '#a78bfa'], GL = hx('#dbeef4'); [-0.42, -0.16, 0.12].forEach(function (x, i) { var r = 0.07;
          cylV(B, x, Y, Dc, r, 0.13, GL, MT().glass, 0.28, 1, 20); cylV(B, x, Y, Dc, r * 0.9, 0.07, hx(LQ[i], 0.6), MT().glass, 0.55, 1, 20); cylV(B, x, Y + 0.13, Dc, r * 0.28, 0.07, GL, MT().glass); });
        bx(B, 0.28, Y, Dc - 0.05, 0.56, Y + 0.012, Dc + 0.05, hx('#8a6238'), MT().wood); bx(B, 0.28, Y + 0.08, Dc - 0.05, 0.56, Y + 0.092, Dc + 0.05, hx('#8a6238'), MT().wood);
        for (var tt = 0; tt < 4; tt++) { var tx2 = 0.32 + tt * 0.065; cylV(B, tx2, Y + 0.012, Dc, 0.012, 0.15, GL, MT().glass); cylV(B, tx2, Y + 0.014, Dc, 0.011, 0.06 + tt * 0.015, hx(LQ[(tt + 1) % 5], 0.6), MT().glass); } }
      else if (it === 'globe') { var gx = -0.2, gy = Y + 0.3; cylV(B, gx, Y, Dc, 0.08, 0.02, hx('#3a2c1e'), MT().wood); cylV(B, gx, Y + 0.02, Dc, 0.012, 0.1, hx('#b8913a'), MT().metal);
        sph(B, gx, gy, Dc, 0.3, 0.3, 0.3, hx('#2d6cdf'), MT().gloss); [[0.6, 0.4, 0.5], [-0.8, 0.1, 0.4], [0.2, -0.5, 0.35], [-0.2, 0.7, 0.3], [0.9, -0.3, 0.25]].forEach(function (c) { var nx = c[0], ny = c[1], nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); sph(B, gx + nx * 0.125, gy + ny * 0.125, Dc + nz * 0.125, 0.1 * c[2] * 2, 0.08 * c[2] * 2, 0.05, hx('#4e9a43'), MT().paint); });
        B.add(BC.P.torus ? BC.P.torus(28, 0.04) : BC.P.sphere(8), M4.trs(gx, gy, Dc, 0, 0.34, 0.34, 0.34, Math.PI / 2, 0.41), hx('#b8913a'), MT().metal);
        sph(B, 0.12, Y + 0.04, Dc, 0.11, 0.08, 0.09, hx('#8d8a84'), MT().stone); sph(B, 0.28, Y + 0.035, Dc + 0.02, 0.09, 0.07, 0.08, hx('#b5653a'), MT().stone); sph(B, 0.42, Y + 0.03, Dc - 0.02, 0.08, 0.06, 0.07, hx('#e8e2d0'), MT().stone);
        cylV(B, 0.5, Y, Dc + 0.04, 0.045, 0.02, hx('#b8913a'), MT().metal); cylV(B, 0.5, Y + 0.02, Dc + 0.04, 0.04, 0.003, hx('#f5f1e6'), MT().paint); }
      else if (it === 'cradle') { var cx2 = -0.18, cw = 0.32; bx(B, cx2 - cw / 2, Y, Dc - 0.08, cx2 + cw / 2, Y + 0.02, Dc + 0.08, hx('#1b1c1e'), MT().gloss);
        [-1, 1].forEach(function (s) { [-1, 1].forEach(function (e) { bx(B, cx2 + s * (cw / 2 - 0.01) - 0.005, Y + 0.02, Dc + e * 0.07 - 0.005, cx2 + s * (cw / 2 - 0.01) + 0.005, Y + 0.24, Dc + e * 0.07 + 0.005, hx('#c0c4c9'), MT().chrome); });
          bx(B, cx2 - cw / 2 + 0.005, Y + 0.235, Dc + s * 0.07 - 0.004, cx2 + cw / 2 - 0.005, Y + 0.243, Dc + s * 0.07 + 0.004, hx('#c0c4c9'), MT().chrome); });
        for (var bI = 0; bI < 5; bI++) { var bxx = cx2 + (bI - 2) * 0.042; sph(B, bxx, Y + 0.085, Dc, 0.042, 0.042, 0.042, hx('#d8dce2'), MT().chrome); [-1, 1].forEach(function (s) { B.add(BC.P.box(), M4.trs(bxx, Y + 0.165, Dc + s * 0.035, 0, 0.0015, 0.16, 0.0015, s * 0.42, 0), hx('#eeeeee'), MT().paint); }); }
        B.add(BC.P.torus ? BC.P.torus(16, 0.3) : BC.P.sphere(8), M4.trs(0.2, Y + 0.07, Dc, 0, 0.14, 0.14, 0.14, Math.PI / 2, 0), hx('#d62828'), MT().paint); bx(B, 0.13, Y, Dc - 0.03, 0.17, Y + 0.04, Dc + 0.03, hx('#e8e8e8'), MT().metal); bx(B, 0.23, Y, Dc - 0.03, 0.27, Y + 0.04, Dc + 0.03, hx('#e8e8e8'), MT().metal);
        B.add(BC.P.box(), M4.trs(0.45, Y + 0.05, Dc, 0.5, 0.1, 0.1, 0.1, 0, 0.785), hx('#dff4ff'), MT().glass); }
      else if (it === 'microscopes') { [-0.3, 0.25].forEach(function (x, i) { var W2 = hx(i ? '#f2f2ee' : '#1b1c1e'), K = hx('#2b2f35');
          bx(B, x - 0.07, Y, Dc - 0.08, x + 0.07, Y + 0.025, Dc + 0.06, W2, MT().plastic); bx(B, x - 0.02, Y + 0.025, Dc - 0.075, x + 0.02, Y + 0.25, Dc - 0.035, W2, MT().plastic);
          bx(B, x - 0.06, Y + 0.1, Dc - 0.04, x + 0.06, Y + 0.11, Dc + 0.06, K, MT().metal); B.add(BC.P.cyl(14), M4.trs(x, Y + 0.24, Dc - 0.01, 0, 0.04, 0.15, 0.04, 0.45, 0), K, MT().metal);
          B.add(BC.P.cyl(14), M4.trs(x, Y + 0.31, Dc - 0.045, 0, 0.03, 0.05, 0.03, 0.45, 0), K, MT().metal); cylV(B, x, Y + 0.13, Dc + 0.01, 0.015, 0.05, hx('#c0c4c9'), MT().chrome); });
        bx(B, -0.05, Y, Dc - 0.05, 0.08, Y + 0.035, Dc + 0.05, hx('#3b5f8a'), MT().plastic); }
    },
    masks: function (B, J) { var G = hx('#e0b84a'), S = hx('#c9ccd2'), K = hx('#141414');
      [[-0.19, 1.72, 0.2, G, 1], [0.19, 1.62, -0.2, S, -1]].forEach(function (m) { var x = m[0], y = m[1], r = m[2], c = Math.cos(r), s = Math.sin(r);
        function at(lx, ly) { return [x + lx * c - ly * s, y + lx * s + ly * c]; }
        sph(B, x, y, 0.045, 0.3, 0.38, 0.09, m[3], MT().metal, r); [[-0.065, 0.05], [0.065, 0.05]].forEach(function (e) { var p = at(e[0], e[1]); sph(B, p[0], p[1], 0.087, 0.075, m[4] > 0 ? 0.04 : 0.05, 0.012, K, MT().paint, r + (m[4] > 0 ? 0 : e[0] > 0 ? 0.3 : -0.3)); });
        for (var k = 0; k < 7; k++) { var t = (k - 3) / 3, p2 = at(t * 0.085, -0.09 + m[4] * -0.035 * (1 - t * t) + m[4] * 0.0); sph(B, p2[0], p2[1], 0.084, 0.03, 0.03, 0.012, K, MT().paint); }
        var pr = at(m[4] * 0.13, 0.1); B.add(BC.P.box(), M4.trs(pr[0] + m[4] * 0.04, pr[1] - 0.12, 0.03, 0, 0.022, 0.3, 0.004, 0, -m[4] * 0.35), hx(m[4] > 0 ? '#c8202f' : '#5e3a91'), MT().fabric); }); },
    guitars: function (B, J) { var WD = hx('#c8833a'), DK = hx('#3b2414'), K = hx('#141414'), STR = hx('#d8d8d8');
      function guitar(x, y0, k, body) { var bc = hx(body); bx(B, x - 0.03 * k, y0 + 0.95 * k, 0, x + 0.03 * k, y0 + 0.99 * k, 0.03, K, MT().metal);   // (its wall hanger)
        cylN(B, x, y0 + 0.2 * k, 0.03, 0.12 * k + 0.03, 0.19 * k, bc, MT().gloss, 28); cylN(B, x, y0 + 0.44 * k, 0.03, 0.12 * k + 0.03, 0.15 * k, bc, MT().gloss, 28); bx(B, x - 0.13 * k, y0 + 0.24 * k, 0.03, x + 0.13 * k, y0 + 0.4 * k, 0.12 * k + 0.03, bc, MT().gloss);
        cylN(B, x, y0 + 0.36 * k, 0.12 * k + 0.03, 0.12 * k + 0.034, 0.045 * k, K, MT().paint); bx(B, x - 0.06 * k, y0 + 0.12 * k, 0.12 * k + 0.03, x + 0.06 * k, y0 + 0.14 * k, 0.12 * k + 0.042, DK, MT().wood);
        bx(B, x - 0.024 * k, y0 + 0.55 * k, 0.09 * k, x + 0.024 * k, y0 + 0.96 * k, 0.12 * k + 0.04, DK, MT().wood); bx(B, x - 0.036 * k, y0 + 0.96 * k, 0.09 * k, x + 0.036 * k, y0 + 1.1 * k, 0.11 * k + 0.035, DK, MT().wood);
        for (var p = 0; p < 3; p++) [-1, 1].forEach(function (s) { cylV(B, x + s * 0.05 * k, y0 + (0.99 + p * 0.035) * k, 0.1 * k + 0.02, 0.006, 0.02 * k, hx('#c0c4c9'), MT().chrome); });
        for (var st = 0; st < 6; st++) { var sx = x + (st - 2.5) * 0.007 * k; bx(B, sx - 0.0008, y0 + 0.13 * k, 0.12 * k + 0.044, sx + 0.0008, y0 + 0.96 * k, 0.12 * k + 0.046, STR, MT().metal); } }
      guitar(-0.22, 0.95, 1, '#c8833a'); guitar(0.3, 1.2, 0.62, '#1b6f6a'); },
    screen: function (B, J) { var cy = 1.62, w = 0.96, h = 0.6, K = hx('#0d0e10'), md = J.a.m, R = RNG(J.id.length * 7 + 1);
      bx(B, -0.2, cy - 0.12, 0, 0.2, cy + 0.12, 0.02, hx('#2b2f35'), MT().metal); bx(B, -w / 2, cy - h / 2, 0.02, w / 2, cy + h / 2, 0.065, K, MT().gloss);
      var sw = w - 0.04, sh = h - 0.04, d = 0.0665; bx(B, -sw / 2, cy - sh / 2, 0.065, sw / 2, cy + sh / 2, d, hx(md === 'lock' ? '#0d2a1f' : '#0b1730', 0.35), MT().paint);
      function el(x0, y0, x1, y1, c, e) { bx(B, x0, y0, d, x1, y1, d + 0.0015, hx(c, e === undefined ? 1.3 : e), MT().paint); }
      var top = cy + sh / 2, L = -sw / 2;
      if (md === 'code') { el(L, top - 0.05, -L, top, '#1f6feb'); el(L + 0.02, top - 0.035, L + 0.2, top - 0.015, '#ffffff'); var CC = ['#ff7b72', '#79c0ff', '#a5d6ff', '#d2a8ff', '#7ee787', '#ffa657'];
        for (var l = 0; l < 10; l++) { var ly = top - 0.09 - l * 0.045, ind = [0, 1, 1, 2, 2, 1, 0, 1, 1, 0][l] * 0.05, x = L + 0.05 + ind; el(L + 0.012, ly - 0.012, L + 0.03, ly + 0.004, '#6e7681', 0.8);
          var nn = 1 + Math.floor(R() * 4); for (var t = 0; t < nn; t++) { var tw = 0.05 + R() * 0.14; el(x, ly - 0.012, x + tw, ly + 0.006, CC[Math.floor(R() * CC.length)]); x += tw + 0.02; if (x > -L - 0.1) break; } }
        el(L + 0.05, top - 0.09 - 10 * 0.045 - 0.012, L + 0.065, top - 0.09 - 10 * 0.045 + 0.016, '#ffffff', 1.8); }
      else if (md === 'net') { el(L, top - 0.05, -L, top, '#13a89e'); var N = [[-0.33, 0.06], [-0.1, 0.16], [0.14, 0.12], [0.36, 0.02], [-0.22, -0.16], [0.06, -0.12], [0.3, -0.18]], E = [[0, 1], [1, 2], [2, 3], [0, 4], [1, 5], [4, 5], [5, 6], [2, 6], [3, 6]];
        E.forEach(function (e) { var a = N[e[0]], b = N[e[1]], mx = (a[0] + b[0]) / 2, my = cy - 0.02 + (a[1] + b[1]) / 2; B.add(BC.P.box(), M4.trs(mx, my, d + 0.0008, 0, Math.hypot(b[0] - a[0], b[1] - a[1]), 0.006, 0.001, 0, Math.atan2(b[1] - a[1], b[0] - a[0])), hx('#39e6ff', 0.9), MT().paint); });
        N.forEach(function (n, i) { cylN(B, n[0], cy - 0.02 + n[1], d, d + 0.003, i === 1 ? 0.035 : 0.024, hx(['#39ff9e', '#ffd23f', '#39ff9e', '#39ff9e', '#ff7b72', '#39ff9e', '#79c0ff'][i], 1.6), MT().paint, 16); }); }
      else { el(L, top - 0.05, -L, top, '#2e9e44'); var px = -0.22, py = cy - 0.04; el(px - 0.09, py - 0.1, px + 0.09, py + 0.04, '#f2c94c', 1.2); el(px - 0.012, py - 0.06, px + 0.012, py - 0.01, '#0d2a1f', 0.3);
        B.add(BC.P.torus ? BC.P.torus(20, 0.16) : BC.P.sphere(8), M4.trs(px, py + 0.06, d + 0.002, 0, 0.13, 0.13, 0.13, Math.PI / 2, 0), hx('#d8dce2', 1.0), MT().paint); el(px - 0.09, py + 0.03, px + 0.09, py + 0.06, '#0d2a1f', 0.35);
        for (var l2 = 0; l2 < 5; l2++) el(0.02, cy + 0.12 - l2 * 0.06, 0.02 + [0.38, 0.3, 0.34, 0.24, 0.32][l2], cy + 0.135 - l2 * 0.06, l2 ? '#c8f5d8' : '#ffffff', l2 ? 0.9 : 1.4); }
      cylN(B, w / 2 - 0.03, cy - h / 2 + 0.012, 0.065, 0.067, 0.004, hx('#39ff9e', 2), MT().paint, 8); },
    honours: function (B, J) { var cy = 1.745, w = 1.0, h = 1.13, OAK = hx('#5b3a1e'), G = hx('#d8b75a', 0.08), R = RNG(29);
      bx(B, -w / 2, cy - h / 2, 0, w / 2, cy + h / 2, 0.03, OAK, MT().wood); frame(B, 0, cy, w - 0.06, h - 0.06, 0.012, 0.03, 0.036, G, MT().metal);
      bx(B, -0.42, cy + h / 2 - 0.2, 0.03, 0.42, cy + h / 2 - 0.06, 0.034, hx('#1b3a2a'), MT().paint); letters(B, 'HONOURS', 0, cy + h / 2 - 0.13, 0.036, 0.1, null);
      for (var r = 0; r < 9; r++) { var ry = cy + h / 2 - 0.26 - r * 0.088; bx(B, -0.4, ry - 0.012, 0.03, -0.29, ry + 0.012, 0.033, G, MT().metal); var nw = 0.3 + R() * 0.28; bx(B, -0.24, ry - 0.012, 0.03, -0.24 + nw, ry + 0.012, 0.033, G, MT().metal); } },
    crest: function (B, J) { var cy = 1.92, G = hx('#d8b75a'), NV = hx('#1b2f6b'), WH = hx('#f4f1e8');
      bx(B, -0.31, cy - 0.04, 0, 0.31, cy + 0.32, 0.04, G, MT().metal); B.add(BC.P.box(), M4.trs(0, cy - 0.04, 0.02, 0, 0.44, 0.44, 0.04, 0, Math.PI / 4), G, MT().metal);
      bx(B, -0.28, cy - 0.04, 0.04, 0.28, cy + 0.29, 0.06, NV, MT().paint); B.add(BC.P.box(), M4.trs(0, cy - 0.04, 0.05, 0, 0.395, 0.395, 0.02, 0, Math.PI / 4), NV, MT().paint);
      [[-0.12, 0.22], [0, 0.29], [0.12, 0.22]].forEach(function (t) { bx(B, t[0] - 0.045, cy - 0.06, 0.06, t[0] + 0.045, cy - 0.06 + t[1], 0.066, WH, MT().paint); for (var k = 0; k < 3; k++) if (k !== 1) bx(B, t[0] - 0.045 + k * 0.03, cy - 0.06 + t[1], 0.06, t[0] - 0.045 + k * 0.03 + 0.03, cy - 0.06 + t[1] + 0.025, 0.066, WH, MT().paint); });
      bx(B, -0.02, cy - 0.06, 0.066, 0.02, cy + 0.0, 0.068, NV, MT().paint); bx(B, -0.14, cy - 0.2, 0.06, 0.14, cy - 0.14, 0.066, G, MT().metal);
      bx(B, -0.4, 1.4, 0, 0.4, 1.52, 0.03, hx('#efe6cf'), MT().paint); bx(B, -0.46, 1.37, 0.0, -0.38, 1.49, 0.025, hx('#d9ccae'), MT().paint); bx(B, 0.38, 1.37, 0.0, 0.46, 1.49, 0.025, hx('#d9ccae'), MT().paint); letters(B, 'ERGS', 0, 1.46, 0.032, 0.09, null); }
  };
  // ---- the things that stand on the floor (local: x across, z out of the front, y up; the footprint centred on the place) ----
  function legs(B, x, z, y0, h, col, mat) { [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { bx(B, x + q[0] * 0.2 - 0.02, y0, z + q[1] * 0.17 - 0.02, x + q[0] * 0.2 + 0.02, y0 + h, z + q[1] * 0.17 + 0.02, col, mat); }); }
  BUILD.stage = function (B, J) { var W1 = hx('#5e3f22'), W2 = hx('#4a2f1c'), LE = hx('#2b1d14'), BR = hx('#c9a24a'), K = hx('#141414');
    bx(B, -1.05, 0, -0.6, 0.45, 0.012, 0.3, hx('#7a1f2b'), MT().fabric); bx(B, -1.0, 0.012, -0.55, 0.4, 0.016, 0.25, hx('#a8323f'), MT().fabric);   // (a rug)
    bx(B, -1.05, 0.016, -0.42, -0.25, 0.43, 0.02, W1, MT().wood); bx(B, -1.07, 0.43, -0.44, -0.23, 0.5, 0.04, W2, MT().wood);   // (a travelling trunk, its lid, straps and brass corners)
    [-0.85, -0.45].forEach(function (x) { bx(B, x - 0.03, 0.016, 0.02, x + 0.03, 0.5, 0.045, LE, MT().fabric); }); [[-1.07, -0.44], [-0.23, -0.44], [-1.07, 0.04], [-0.23, 0.04]].forEach(function (c) { bx(B, c[0] - 0.02, 0.4, c[1] - 0.02, c[0] + 0.02, 0.51, c[1] + 0.02, BR, MT().metal); });
    bx(B, -0.68, 0.3, 0.04, -0.62, 0.36, 0.05, BR, MT().metal);
    var cx = 0.2, cz = 0.05, CW = hx('#8a5a2b');   // (a bentwood chair)
    bx(B, cx - 0.21, 0.44, cz - 0.2, cx + 0.21, 0.48, cz + 0.2, CW, MT().wood); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { cylV(B, cx + q[0] * 0.17, 0, cz + q[1] * 0.16, 0.018, 0.44, CW, MT().wood); });
    [-1, 1].forEach(function (e) { cylV(B, cx + e * 0.17, 0.48, cz - 0.17, 0.018, 0.5, CW, MT().wood); }); bx(B, cx - 0.19, 0.9, cz - 0.19, cx + 0.19, 0.98, cz - 0.15, CW, MT().wood); [-0.08, 0, 0.08].forEach(function (x) { bx(B, cx + x - 0.01, 0.48, cz - 0.18, cx + x + 0.01, 0.9, cz - 0.16, CW, MT().wood); });
    var hx2 = 0.82, hz = -0.38;   // (a hat stand, a bowler hat and a scarf on it)
    cylV(B, hx2, 0, hz, 0.024, 1.78, W2, MT().wood); for (var f = 0; f < 3; f++) { var a = f * 2.094; B.add(BC.P.box(), M4.trs(hx2 + Math.sin(a) * 0.16, 0.04, hz + Math.cos(a) * 0.16, a, 0.04, 0.05, 0.34, 0.25, 0), W2, MT().wood); }
    for (var h = 0; h < 4; h++) { var a2 = h * 1.571 + 0.4; B.add(BC.P.box(), M4.trs(hx2 + Math.sin(a2) * 0.08, 1.66, hz + Math.cos(a2) * 0.08, a2, 0.02, 0.02, 0.16, -0.5, 0), BR, MT().metal); }
    cylV(B, hx2 + 0.12, 1.7, hz + 0.05, 0.14, 0.012, K, MT().fabric); sph(B, hx2 + 0.12, 1.75, hz + 0.05, 0.17, 0.14, 0.17, K, MT().fabric); B.add(BC.P.box(), M4.trs(hx2 - 0.06, 1.38, hz + 0.08, 0, 0.12, 0.5, 0.02, 0.1, 0.12), hx('#c8202f'), MT().fabric);
    [[-0.95, 0.42, 1], [0.95, 0.4, -1]].forEach(function (L) { var x = L[0], z = L[1], s2 = L[2];   // (two stage lights on their stands, aimed in)
      for (var t = 0; t < 3; t++) { var a3 = t * 2.094 + 0.5; B.add(BC.P.box(), M4.trs(x + Math.sin(a3) * 0.17, 0.32, z + Math.cos(a3) * 0.17, a3, 0.02, 0.68, 0.02, 0.45, 0), K, MT().metal); }
      cylV(B, x, 0.6, z, 0.018, 0.85, K, MT().metal); var rz = s2 * 1.05; B.add(BC.P.cyl(18), M4.trs(x, 1.5, z, 0, 0.2, 0.3, 0.2, 0, rz), K, MT().metal);
      var ax = -Math.sin(rz), ay = Math.cos(rz); B.add(BC.P.cyl(18), M4.trs(x + ax * 0.155, 1.5 + ay * 0.155, z, 0, 0.17, 0.012, 0.17, 0, rz), hx('#fff1c9', 2.2), MT().glass); bx(B, x - 0.12, 1.35, z - 0.012, x + 0.12, 1.37, z + 0.012, K, MT().metal); }); };
  BUILD.drill = function (B, J) { var Y = hx('#ffd23f'), O = hx('#ff7a1a'), WH = hx('#f7f7f2');
    var x0 = -1.55, x1 = 0.25, zc = 0.42; [-0.22, 0.22].forEach(function (e) { bx(B, x0, 0, zc + e - 0.015, x1, 0.008, zc + e + 0.015, Y, MT().fabric); });   // (an agility ladder)
    for (var r = 0; r <= 5; r++) { var x = x0 + (x1 - x0) * r / 5; bx(B, x - 0.02, 0, zc - 0.23, x + 0.02, 0.014, zc + 0.23, Y, MT().plastic); }
    [0.65, 1.05, 1.45].forEach(function (x, i) { [-0.24, 0.24].forEach(function (e) { bx(B, x - 0.015, 0, zc + e - 0.015, x + 0.015, 0.3, zc + e + 0.015, WH, MT().plastic); });   // (mini hurdles)
      bx(B, x - 0.015, 0.27, zc - 0.26, x + 0.015, 0.3, zc + 0.26, hx(i % 2 ? '#1b5fbf' : '#d62828'), MT().plastic); });
    for (var c = 0; c < 6; c++) { var cxp = -1.4 + c * 0.56, czp = c % 2 ? -0.5 : -0.15; cylV(B, cxp, 0, czp, 0.11, 0.24, O, MT().plastic, 0.14, 1, 16); cylV(B, cxp, 0.12, czp + 0.0, 0.071, 0.04, WH, MT().plastic, 0.82, 1, 16); bx(B, cxp - 0.1, 0, czp - 0.1, cxp + 0.1, 0.012, czp + 0.1, O, MT().plastic); } };
  BUILD.weather = function (B, J) { var WH = hx('#f2f2ee'), G = hx('#9aa1a8'), K = hx('#2b2f35');
    bx(B, -0.85, 0, -0.7, 0.85, 0.035, 0.7, hx('#a7a39a'), MT().paving);   // (a paved base)
    var sx = -0.38, sz = 0.05; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { bx(B, sx + q[0] * 0.24 - 0.025, 0.035, sz + q[1] * 0.2 - 0.025, sx + q[0] * 0.24 + 0.025, 1.05, sz + q[1] * 0.2 + 0.025, WH, MT().wood); });   // (a Stevenson screen)
    bx(B, sx - 0.29, 1.0, sz - 0.25, sx + 0.29, 1.52, sz + 0.25, WH, MT().wood); for (var l = 0; l < 9; l++) bx(B, sx - 0.27, 1.05 + l * 0.05, sz + 0.25, sx + 0.27, 1.06 + l * 0.05, sz + 0.262, hx('#d5d6d2'), MT().wood);
    B.add(BC.P.box(), M4.trs(sx, 1.58, sz - 0.14, 0, 0.66, 0.025, 0.34, 0.35, 0), WH, MT().wood); B.add(BC.P.box(), M4.trs(sx, 1.58, sz + 0.14, 0, 0.66, 0.025, 0.34, -0.35, 0), WH, MT().wood);
    var mx = 0.45, mz = -0.25; cylV(B, mx, 0.035, mz, 0.035, 2.5, G, MT().metal); cylV(B, mx, 0.035, mz, 0.09, 0.05, K, MT().metal);   // (the mast, its crossarm, a solar panel and the logger)
    bx(B, mx - 0.42, 2.44, mz - 0.018, mx + 0.42, 2.476, mz + 0.018, G, MT().metal); B.add(BC.P.box(), M4.trs(mx, 1.75, mz + 0.16, 0, 0.42, 0.3, 0.025, -0.7, 0), hx('#14244a'), MT().glass);
    bx(B, mx - 0.11, 1.12, mz + 0.03, mx + 0.11, 1.4, mz + 0.13, hx('#c9ccd0'), MT().plastic); bx(B, mx - 0.03, 1.15, mz + 0.13, mx + 0.03, 1.19, mz + 0.135, hx('#39ff9e', 2), MT().paint);
    cylV(B, mx + 0.42, 2.44, mz, 0.015, 0.1, G, MT().metal); cylV(B, mx - 0.42, 2.44, mz, 0.015, 0.06, G, MT().metal);
    cylV(B, 0.5, 0.035, 0.42, 0.075, 0.32, hx('#2e9e44'), MT().plastic); cylV(B, 0.5, 0.355, 0.42, 0.078, 0.02, WH, MT().plastic); };   // (a rain gauge)
  BUILD.planters = function (B, J) { var WD = hx('#8a6238'), DK = hx('#5e3f22'), R = RNG(J.id.length * 41 + 7), FL = ['#f9d56e', '#e8505b', '#ffffff', '#b18cff', '#ff8c42', '#ff6fb5'], LG = ['#2f6b2a', '#3f8a35', '#4f9a3e'];
    [-0.6, 0.6].forEach(function (x) { bx(B, x - 0.52, 0, -0.25, x + 0.52, 0.46, 0.25, WD, MT().wood); for (var k = 0; k < 3; k++) bx(B, x - 0.53, 0.14 + k * 0.15, 0.25, x + 0.53, 0.152 + k * 0.15, 0.258, DK, MT().wood);
      bx(B, x - 0.55, 0.46, -0.27, x + 0.55, 0.49, 0.27, DK, MT().wood); bx(B, x - 0.48, 0.47, -0.21, x + 0.48, 0.485, 0.21, hx('#3b2a1e'), MT().paint);
      for (var p = 0; p < 18; p++) { var px = x + (R() - 0.5) * 0.88, pz = (R() - 0.5) * 0.36, ph = 0.52 + R() * 0.22; sph(B, px, ph - 0.04, pz, 0.12, 0.1, 0.12, hx(LG[p % 3]), MT().paint);
        if (p % 2 === 0) { var fc = hx(FL[Math.floor(R() * FL.length)]); sph(B, px + 0.02, ph + 0.05, pz, 0.06, 0.04, 0.06, fc, MT().paint); sph(B, px + 0.02, ph + 0.065, pz, 0.02, 0.02, 0.02, hx('#f2b705'), MT().paint); } } }); };
  // (what stops you walking through them: [x, z, half-width, half-depth, height] in their own frame)
  var COLS = { stage: [[-0.65, -0.2, 0.44, 0.26, 0.55], [0.2, 0.05, 0.23, 0.22, 1.0], [0.82, -0.38, 0.2, 0.2, 1.8], [-0.95, 0.42, 0.2, 0.2, 1.6], [0.95, 0.4, 0.2, 0.2, 1.6]],
    weather: [[-0.38, 0.05, 0.3, 0.26, 1.65], [0.45, -0.25, 0.1, 0.1, 2.5], [0.5, 0.42, 0.09, 0.09, 0.36]], planters: [[-0.6, 0, 0.55, 0.27, 0.5], [0.6, 0, 0.55, 0.27, 0.5]] };
  function addCols(J) { var C = COLS[J.kind], F = frameOf(J), W = BC.replica && BC.replica.W; if (!C || !F || !W || !W.cols) return; J.colsOn = true;
    C.forEach(function (c) { var x = F.x + F.ux * c[0] + F.nx * c[1], z = F.z + F.uz * c[0] + F.nz * c[1], q = W.cols.add(x, z, c[2], c[3], F.ry, F.y, F.y + c[4], 7); if (q) q.game = true; }); }
  // (the weather station's anemometer spins and its vane swings: drawn apart, each turning about its own post)
  var SPIN = { weather: [[0.87, 2.54, -0.25, function (B) { cylV(B, 0, -0.04, 0, 0.02, 0.06, hx('#9aa1a8'), MT().metal); for (var k = 0; k < 3; k++) { var a = k * 2.094; B.add(BC.P.box(), M4.trs(Math.sin(a) * 0.08, 0.0, Math.cos(a) * 0.08, a, 0.008, 0.008, 0.16), hx('#9aa1a8'), MT().metal);
        sph(B, Math.sin(a) * 0.17 + Math.cos(a) * 0.02, 0, Math.cos(a) * 0.17 - Math.sin(a) * 0.02, 0.09, 0.08, 0.09, hx('#2b2f35'), MT().plastic); } }, 7],
      [0.03, 2.53, -0.25, function (B) { cylV(B, 0, -0.03, 0, 0.012, 0.05, hx('#9aa1a8'), MT().metal); bx(B, -0.02, 0, -0.18, 0.02, 0.012, 0.2, hx('#9aa1a8'), MT().metal); B.add(BC.P.box(), M4.trs(0, 0.006, 0.22, Math.PI / 4, 0.05, 0.012, 0.05), hx('#d62828'), MT().metal); bx(B, -0.004, -0.05, -0.26, 0.004, 0.07, -0.14, hx('#2b2f35'), MT().metal); }, 0]] };
  function build(J, R) {   // its mesh, made once, in its wall's frame
    if (J.mesh || !J.spot || !BUILD[J.kind] || !R || !R.upload) return J.mesh || null;
    var B = new BC.Builder(); B._unf = true; try { BUILD[J.kind](B, J); } catch (e) { if (window.console) console.warn('job', J.id, e); }   // (no pulling apart of faces that meet: its thin layers - a print on its mount, a screen's picture - are meant)
    J.mesh = R.upload(B); return J.mesh; }

  // ---- drawing: the things put back, and (while a job is on) its wall glitching where the thing should be ----
  var GBOX = null, T = 0;
  function gbox(R) { if (!GBOX) { var B = new BC.Builder(); B._unf = true; B.add(BC.P.box(), M4.ident(), [1, 1, 1, 0], BC.MAT.paint); GBOX = R.upload(B); } return GBOX; }
  var GC = [[1, 0.18, 0.58], [0.22, 0.9, 1], [0.22, 1, 0.62], [1, 1, 1], [0.05, 0.07, 0.13]];
  function draw(R, me, st) {   // st(J) -> 0 nothing, 1 on (glitching), 2 done, 3 just done (its arrival)
    T = performance.now() / 1000;
    for (var i = 0; i < LIST.length; i++) { var J = LIST[i], s = J.spot; if (!s) continue; var k = st(J); if (!k) continue;
      if (k >= 2 && COLS[J.kind] && !J.colsOn) addCols(J);   // (a thing on the floor, once it's there, is solid)
      var dx = s[0] - me.x, dz = s[1] - me.z, dd = dx * dx + dz * dz, dy = me.y - s[2]; if (dd > 34 * 34 || dy < -3.2 || dy > 3.4) continue;
      var Z = J.size, cy = s[2] + (Z[1] + Z[2]) / 2; if (!R.inView(s[0], cy, s[1], Z[0] / 2 + 0.4)) continue;
      var F = frameOf(J), M = M4.trs(F.x, F.y, F.z, F.ry, 1, 1, 1);
      if (k >= 2) { var age = J.t0 ? T - J.t0 : 9; if (age > 1.1 || (age > 0.25 && Math.floor(age * 18) % 3)) { var m = build(J, R); if (m) R.draw(m, M, [1, 1, 1, 1], 0);
          (SPIN[J.kind] || []).forEach(function (sp, si) { J.spinM = J.spinM || []; if (!J.spinM[si]) { var B2 = new BC.Builder(); B2._unf = true; sp[3](B2); J.spinM[si] = R.upload(B2); }
            var wx = F.x + F.ux * sp[0] + F.nx * sp[2], wz = F.z + F.uz * sp[0] + F.nz * sp[2]; J.sa = J.sa || []; if (sp[4]) { var gst = (R.env && R.env.gust) || 0, dT = Math.min(0.2, Math.max(0, T - (J.sa['t' + si] || T))); J.sa['t' + si] = T; J.sa[si] = (J.sa[si] || 0) + dT * sp[4] * (1 + 2.2 * gst); }   // (v414: the cups spin faster in a wind)
            R.draw(J.spinM[si], M4.trs(wx, F.y + sp[1], wz, F.ry + (sp[4] ? J.sa[si] : 0.7 * Math.sin(T * 0.37) + 0.3 * Math.sin(T * 1.3)), 1, 1, 1), [1, 1, 1, 1], 0); }); } }
      if (k === 1 || (k >= 2 && J.t0 && T - J.t0 < 1.1)) glitch(R, J, F, k >= 2 ? Math.max(0, 1 - (T - J.t0) / 1.1) : 1); }
  }
  function glitch(R, J, F, amt) {   // the glitch: a fizz of coloured blocks where the thing should be, inside a flickering outline
    var G = gbox(R), Z = J.size, w = Z[0], y0 = Z[1], y1 = Z[2], fr = Math.floor(T * 11), Rn = RNG(fr * 131 + J.id.length * 17 + J.id.charCodeAt(0));
    function at(lx, ly, ld) { return [F.x + F.ux * lx + F.nx * ld, F.y + ly, F.z + F.uz * lx + F.nz * ld]; }
    var fl = !!J.floor, dp = Z[3], n = Math.round((fl ? 30 : 16) * amt) + 2;
    for (var i = 0; i < n; i++) { var bw = (0.04 + Rn() * 0.22) * Math.min(1, w), bh = 0.02 + Rn() * 0.12, lx = (Rn() - 0.5) * (w - bw), ly = y0 + bh / 2 + Rn() * (y1 - y0 - bh), p = at(lx, ly, fl ? (Rn() - 0.5) * dp : 0.02 + Rn() * 0.02), c = GC[Math.floor(Rn() * GC.length)];
      R.draw(G, M4.trs(p[0], p[1], p[2], F.ry, bw, bh, 0.008), [c[0], c[1], c[2], 1], c[0] + c[1] + c[2] > 0.6 ? 1.6 : 0); }
    if (amt < 1) return; var on = (fr % 7) !== 0, cc = on ? [0.22, 0.9, 1] : [1, 0.18, 0.58], t = 0.012, m = (y0 + y1) / 2;
    if (fl) { [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { var p = at(q[0] * w / 2, y1 / 2, q[1] * dp / 2); R.draw(G, M4.trs(p[0], p[1], p[2], F.ry, 0.02, y1, 0.02), [cc[0], cc[1], cc[2], 1], 1.4); });
      [-1, 1].forEach(function (q) { var p = at(0, 0.01, q * dp / 2); R.draw(G, M4.trs(p[0], p[1], p[2], F.ry, w, 0.015, 0.02), [cc[0], cc[1], cc[2], 1], 1.4); p = at(q * w / 2, 0.01, 0); R.draw(G, M4.trs(p[0], p[1], p[2], F.ry, 0.02, 0.015, dp), [cc[0], cc[1], cc[2], 1], 1.4); }); return; }
    [[0, y1, w, t], [0, y0, w, t], [-w / 2, m, t, y1 - y0], [w / 2, m, t, y1 - y0]].forEach(function (b) { var p = at(b[0], b[1], 0.03); R.draw(G, M4.trs(p[0], p[1], p[2], F.ry, b[2], b[3], 0.006), [cc[0], cc[1], cc[2], 1], 1.4); });
  }

  BC.JOBS = { list: function () { return LIST; }, get: function (id) { return JOBS[id] || null; }, has: function (id) { return !!JOBS[id]; }, size: function (id) { return JOBS[id] ? JOBS[id].size : null; },
    setSpots: setSpots, frame: frameOf, draw: draw, build: build, BUILD: BUILD, SIZE: SIZE };
})(window.BC = window.BC || {});
