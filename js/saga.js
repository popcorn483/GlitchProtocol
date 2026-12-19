/* The Glitch Protocol - the story, built out (v231). Loaded after game/js/story.js (Byte City's story, which the original Byte City
   shares) and before js/play.js, which plays it:
   - Mr Butler is a wizard robot: robe, pointed hat, a glowing staff and a very elaborate tie. He gives the chapters' briefings and
     warps in beside you as you go - after each job, each area cleared - to cast a spell that fixes what THE GLITCH broke.
   - ADA's memory: a fragment recovered at the end of each chapter tells how the worm got in, where ADA hid her backup, and who
     was really behind NullSec.
   - THE GLITCH's transmissions: it cuts in at the end of each chapter.
   - Side quests are offered, never handed out: their giver has a ! over their head - talk to them to hear the job and take it on.
   - The grounds: new characters with jobs outside - GR-8 the Groundsbot, Scrum-E at the rugby clubhouse, Cox-9 at the Boat Club,
     Captain Quack on the shore and Proxy, a NullSec defector, at the main gates. */
(function (BC) {
  'use strict';
  var S = BC.Story; if (!S || !S.Q) return;
  function npcDef(id) { return S.NPCS.filter(function (n) { return n.id === id; })[0]; }

  // ---------------- Mr Butler: the wizard robot ----------------
  var mrb = npcDef('mrb');
  if (mrb) {
    mrb.role = 'Head of Digital Technology · Techno-wizard';
    mrb.look = { body: 'bot', eyes: 'two', hat: 'wizard', back: 'cape', pattern: 'none', c1: '#2c2470', c2: '#ece8ff', c3: '#6c2bd9', iris: '#39ff9e',
      robe: '#231a5a', tie: 'grand', tieCol: '#4b1d8f', tache: true, staff: true, slim: true, scale: 1.04 };
    mrb.idle = ['Keep at it, Cadet. Every system you fix makes THE GLITCH weaker.',
      'People ask why a Head of Digital Technology needs a staff. Have you SEEN the printers in this school?',
      'Any sufficiently advanced technology is indistinguishable from magic. Any sufficiently broken technology is indistinguishable from Year 9.',
      'The tie? Hand-woven from fibre-optic cable. It lights up when someone saves their work.',
      'I can teleport anywhere in Byte City. I still take the stairs. Steps count.',
      'Spells are just functions with better names.'];
  }
  // (his own arrival, in the prologue: in Byte City he is a little more magical than in the real staffroom)
  var arr = S.Q.p_arrive && S.Q.p_arrive.steps[1] && S.Q.p_arrive.steps[1].say;
  if (arr && !arr._saga) { arr._saga = true;
    arr.splice(2, 0, ['mrb', 'You’ll have noticed the hat. And the robe. And the staff. In Byte City I’m… a little more magical than in the real staffroom. Head of Digital Technology by day. Techno-wizard by… also day.'],
      ['mrb', 'Wherever you are in here, if something needs fixing, I’ll be there - poof. Teleporting is one of the perks. The tie is another.']); }

  // ---------------- the new characters - out in the grounds ----------------
  S.NPCS.push(
    { id: 'gr8', name: 'GR-8 the Groundsbot', role: 'Groundskeeper robot · the front lawns', look: { body: 'tank', eyes: 'two', hat: 'cap', back: 'pack', c1: '#2e7d32', c2: '#f1f8e9', c3: '#ffb300' },
      idle: ['Grass: 4 cm. Hedges: square. Morale: mowing.', 'I have mown 4,281 lawns. I have enjoyed 4,281 lawns.', 'Please keep off the grass. Unless you are chasing a mower. Then: please run.'] },
    { id: 'scrum', name: 'Scrum-E', role: 'Rugby training robot · the clubhouse', look: { body: 'mech', eyes: 'visor', hat: 'none', back: 'none', c1: '#7a1428', c2: '#ffffff', c3: '#ffd166' },
      idle: ['HANDS UP. CALL IT EARLY. PASS IT FLAT.', 'I was built to hold tackle bags. I have ambitions.', 'Hydrate. I cannot. But you should.'] },
    { id: 'cox', name: 'Cox-9', role: 'Boat Club cox robot', look: { body: 'rover', eyes: 'happy', hat: 'cap', back: 'none', c1: '#0984e3', c2: '#ffffff', c3: '#ff9f43' },
      idle: ['READY ALL… ROW! Sorry. Habit.', 'Eight rowers, one cox, zero brakes.', 'The lough is calm today. The rowers are not.'] },
    { id: 'quack', name: 'Captain Quack', role: 'A duck · the lough shore', duck: true, look: {},
      idle: ['Quack. (She looks at you as if you should already know what she wants.)', 'Quack quack. (PIXEL: “She says the bread here is excellent.”)'] },
    { id: 'proxy', name: 'Proxy', role: 'NullSec defector · keeping a low profile', look: { body: 'mech', eyes: 'visor', hat: 'beanie', back: 'none', c1: '#1e272e', c2: '#485460', c3: '#a55eea' },
      idle: ['I used to be NullSec. Now I’m just… null.', 'Don’t look at me. Look at the hedges. Act natural.', 'Every hacker thinks they’re the one doing the hacking.'] }
  );

  // ---------------- who offers which side quest ----------------
  // (PIXEL travels with you, so its jobs go to people you can walk up to; the rest keep their givers)
  var GIVER = { s_pk1: 'yt3', s_pk2: 'yt3', s_pk3: 'yt3', s_eggs: 'yt1' };
  Object.keys(GIVER).forEach(function (k) { if (S.Q[k]) S.Q[k].giver = GIVER[k]; });
  // how each giver pitches the job (talk to them; take it on, or not yet)
  var OFFER = {
    s_pk1: [['yt3', 'Hey Cadet! NetNinja Nia here. I’m filming “Collect Every Lost Packet in Byte City” and I need a co-host.'],
      ['yt3', 'Find 15 of the glowing data packets - there are loads round the school AND out in the grounds. Like and subscribe. Joking. Mostly.']],
    s_pk2: [['yt3', 'Part two! The viewers loved it. Thirty packets this time - that’s a montage.']],
    s_pk3: [['yt3', 'Season finale: ALL fifty. Nobody has ever done it on camera. Be the first?']],
    s_arc1: [['mrb', 'The ICT stations - the glowing arcade cabinets in the classrooms - are full of little challenges. Complete five and I’ll make it worth your while.']],
    s_arc2: [['mrb', 'Five already? Show-off. Twelve, then. My staff glows brighter every time someone revises.']],
    s_arc3: [['mrb', 'Every station in the school. Do that and I’ll name you an Arcade Legend. I have said that to nobody. Ever.']],
    s_gallery: [['hue', 'The gallery walls look so bare since THE GLITCH wiped them. Would you paint three pictures in the Pixel Studio for me?'], ['hue', 'Pixel by pixel - a bitmap is only a grid of colours, each one a number.']],
    s_citizens: [['mrb', 'The pupils have been asking each other questions all week and nobody knows the answers. The ones with a ? over their heads - help eight of them?']],
    s_ctf: [['mrb', 'The notice board in the foyer has real CTF challenges on it - the same kind you’ll meet in the competition. Solve three and you’re a proper flag-hunter.']],
    s_eggs: [['yt1', 'ByteSizedBen here! Rumour is Mr Butler has hidden Easter eggs all over the school and the grounds. On a roof, by the castle, in the staff room…'], ['yt1', 'Find eight and I’ll do a whole video about you. Smash that accept button!']],
    s_lanyard: [['mrb', 'Psst. Cadet. Have you got a minute? It’s… slightly embarrassing. Even for a wizard.']],
    s_bio: [['hogg', 'Cadet - my lab’s new fingerprint lock has decided I don’t exist. Fancy a lesson in biometrics while you help me get in?']],
    s_tour: [['mrb', 'Every subject in this school uses Digital Technology - Music, Art, PE, all of them. Go and ask the teachers how, and come back with the answers.']],
    s_charger: [['sampla', 'Emergency in the Music department! Every charger in the building has vanished and none of the ones left fit anything. Help?']],
    s_till: [['zip', 'The canteen tills are down and the queue goes out to the car park. Contactless, backups - I’ll explain on the way.']],
    s_drone: [['nimbus', 'The school weather station has gone quiet - no temperature, no rainfall, nothing logged since Tuesday. Fancy some sensor-hunting?']],
    s_postit: [['cipher', 'Someone in this school has written their password on a Post-it. I can feel it. Help me find it before NullSec does?']],
    s_deepfake: [['judge', 'A video of the Principal announcing that homework is abolished is going round every phone in school. I have my doubts. Will you investigate?']],
    s_ai: [['trace', 'An essay has landed on my desk that is… suspiciously perfect. Not one spelling mistake. From a Year 9. Help me work out what happened?']],
    s_ewaste: [['reed', 'There’s a cupboard behind the Geography rooms with sixty dead phones in it. Sixty! Let’s work out what should happen to them.']]
  };
  Object.keys(OFFER).forEach(function (k) { if (S.Q[k]) S.Q[k].offer = OFFER[k]; });

  // ---------------- the grounds' jobs ----------------
  function q(id, o) { o.id = id; o.side = true; o.grounds = true; S.Q[id] = o; }
  q('x_mowers', { title: 'Robo-Mower Rampage', ch: 1, giver: 'gr8', spec: 'Side quest · the grounds · embedded systems', after: 'p_arrive',
    offer: [['gr8', 'CADET! EMERGENCY! THE GLITCH has set my robot mowers to “freestyle”. They are mowing words into the lawn. One rude word. Spelt wrong.'],
      ['gr8', 'Six of them, loose on the front lawns. Run into one and its safety cut-out switches it off. Will you catch them?']],
    steps: [{ kind: 'collect', set: 'mowers', n: 6, hint: 'Catch the 6 runaway robot mowers on the front lawns - run into each one to trip its safety cut-out.' },
      { kind: 'talk', npc: 'gr8', hint: 'Tell GR-8 the mowers are safe.', say: [
        ['gr8', 'All six! Safety cut-outs: tripped. Blades: still. The lawn: …artistic.'],
        ['gr8', 'A safety cut-out is an embedded system: a tiny computer inside a bigger machine, doing one job. Sense a bump, stop the motor. Every time, in milliseconds.'],
        ['pix', 'Embedded systems are everywhere - washing machines, lifts, cars, mowers. Like me, but less charming.']] }],
    reward: { bits: 90, xp: 90 } });
  q('x_balls', { title: 'Lost in the Long Grass', ch: 1, giver: 'scrum', spec: 'Side quest · the grounds · GPS', after: 'p_arrive',
    offer: [['scrum', 'CADET. THE MEDALLION XV KICKED EVERY TRAINING BALL INTO THE LONG GRASS. SIX OF THEM. THEY CALL THIS “SKILLS”.'],
      ['scrum', 'Each ball has a GPS tag, but THE GLITCH has scrambled the signal. Find them round the pitches and bring them back?']],
    steps: [{ kind: 'collect', set: 'balls', n: 6, hint: 'Find the 6 rugby balls in the long grass round the pitches by Castle Lane.' },
      { kind: 'talk', npc: 'scrum', hint: 'Take the balls back to Scrum-E at the clubhouse.', say: [
        ['scrum', 'SIX BALLS. ZERO LOST. YOU HAVE THE HANDS OF A WINGER.'],
        ['scrum', 'GPS: satellites send out timing signals. The tag works out how far away each satellite is, and with three or more it knows where on Earth it is. Unless someone jams it.'],
        ['pix', 'GPS can tell you exactly where the ball is. It cannot tell you why anyone kicked it there.']] }],
    reward: { bits: 90, xp: 90 } });
  q('x_sprint', { title: 'Pitch Sprint', ch: 1, giver: 'scrum', spec: 'Side quest · the grounds · fitness test', after: 'x_balls',
    offer: [['scrum', 'FITNESS TEST. TEN HOOPS ON THE FAR PITCH. FORTY-FIVE SECONDS. THE MEDALLION XV’S BEST IS THIRTY-ONE.'],
      ['scrum', 'The clock starts when you run through the first hoop. Gold under 28 seconds. Nobody has ever got gold. Nobody.']],
    steps: [{ kind: 'race', npc: 'scrum', course: 'sprint', limit: 45, hint: 'Run the Pitch Sprint: through all 10 glowing hoops on the far pitch in 45 seconds. Talk to Scrum-E to start.' }],
    reward: { bits: 120, xp: 110 } });
  q('x_oars', { title: 'Oars Overboard', ch: 1, giver: 'cox', spec: 'Side quest · the grounds · data logging', after: 'p_arrive',
    offer: [['cox', 'Disaster on the water! THE GLITCH opened the boathouse doors in the night and the wind took six oars off down the shore.'],
      ['cox', 'Blue blades, white shafts. Find them along the bank and bring them back - before the regatta.']],
    steps: [{ kind: 'collect', set: 'oars', n: 6, hint: 'Find the 6 oars washed up along the shore near the Boat Club.' },
      { kind: 'talk', npc: 'cox', hint: 'Bring the oars back to Cox-9 at the Boat Club.', say: [
        ['cox', 'All six! The crew can row again. Well - they can row in a circle. Which is how they usually row.'],
        ['cox', 'Every outing is logged on the club tablet: who rowed, how far, how fast, the stroke rate. Data logging - sensors and a computer recording readings over time.'],
        ['pix', 'Data, data everywhere. Even on the water. Especially on the water - the tablet fell in twice last year.']] }],
    reward: { bits: 90, xp: 90 } });
  q('x_ducks', { title: 'Ducks in a Row', ch: 1, giver: 'quack', spec: 'Side quest · the grounds', after: 'p_arrive',
    offer: [['quack', 'QUACK. QUACK QUACK.'],
      ['pix', 'Translation: “THE GLITCH frightened my ducklings and they scattered along the shore. Six of them. Find them. They will follow you home.”'],
      ['pix', 'I don’t actually speak duck. I’m going by her eyebrows.']],
    steps: [{ kind: 'collect', set: 'ducks', n: 6, follow: true, hint: 'Find Captain Quack’s 6 ducklings along the lough shore - they follow you once you find them.' },
      { kind: 'talk', npc: 'quack', hint: 'Lead the ducklings back to Captain Quack.', say: [
        ['quack', 'Quack!'],
        ['pix', 'She says thank you. And that you walk funny. All six ducklings: home, counted, and in a row.']] }],
    reward: { bits: 80, xp: 80, item: 'hat:propeller' } });
  q('x_drops', { title: 'The NullSec Dead Drops', ch: 4, giver: 'proxy', spec: 'Side quest · the grounds · ciphers & social engineering', after: 'c_cipher',
    offer: [['proxy', 'Psst. Over here. No - don’t wave. Act natural.'],
      ['proxy', 'I was NullSec. Not a big part - I made the logos. When the Byte Bandit got caught, I got out.'],
      ['proxy', 'NullSec hid four dead drops round the grounds: tins with messages for whoever was really giving the orders. Find them, crack them, and you’ll see who the Bandit was working for.']],
    steps: [
      { kind: 'puzzle', at: 'drop_boat', hint: 'Find the first dead drop: under the slipway by the Boat Club’s boat sheds.', say: [['pix', 'A tin, taped under the slipway rail. A note inside - in binary.']],
        q: ['01010010 01001111 01001111 01010100 - four letters in 8-bit ASCII. What do they spell?', ['ROOT', 'BOOT', 'ROUT', 'TOOT'], 0, 'R is 82 (01010010), O is 79 (01001111), T is 84 (01010100). R-O-O-T.'] },
      { kind: 'puzzle', at: 'drop_pav', hint: 'Find the second dead drop: behind the rugby clubhouse on Castle Lane.', say: [['pix', 'Wedged behind the clubhouse’s water tank. A sticker: “ROOT says: meet on port 0x50.”']],
        q: ['What is 0x50 in denary?', ['50', '80', '128', '5'], 1, 'Five sixteens and no ones: 5 × 16 = 80. Port 80 is the port web pages (HTTP) use.'] },
      { kind: 'puzzle', at: 'drop_castle', hint: 'Find the third dead drop: in a gap in the wall at Portora Castle.', say: [['pix', 'Pushed into a crack in the castle wall. Scratched on the lid: XLI WIVZIV MW E TLMWL']],
        q: ['It’s a Caesar cipher with a shift of 4. What does it say?', ['THE SERVER IS A PHISH', 'THE SERVER IS A FISH', 'THEY SERVE IT A DISH', 'THE SERVICE IS A PHISH'], 0, 'Shift every letter back by 4: X→T, L→H, I→E… THE SERVER IS A PHISH. ROOT’s “server” was a fake.'] },
      { kind: 'puzzle', at: 'drop_field', hint: 'Find the last dead drop: by the hedge at the Eisenhower Fields.', say: [['pix', 'The last tin. Inside: a USB stick labelled “EXAM ANSWERS 2027”. Exactly like the one in ADA’s memory.']],
        q: ['Should you plug it in to see what’s on it?', ['No - it’s almost certainly baiting: malware that runs when it’s plugged in', 'Yes - exam answers would be useful', 'Yes, but only on a school computer', 'Only if it’s a good brand of USB stick'], 0, 'Leaving an infected USB stick where someone will find it is called baiting - a kind of social engineering. It is exactly how the worm got into ADA.'] },
      { kind: 'talk', npc: 'proxy', hint: 'Go back to Proxy at the main gates.', say: [
        ['proxy', 'All four? Then you know. ROOT isn’t a hacker. ROOT is a phishing kit - a scam, with a chatbot on top.'],
        ['proxy', 'It found the Byte Bandit online, told him he was a genius, and got him to write the worm and leave that USB stick in the car park. ROOT wanted the school’s data, to sell.'],
        ['me', 'So the Byte Bandit got phished.'],
        ['proxy', 'The hacker got hacked. Somebody should tell him. He won’t believe it from me.']] }],
    reward: { bits: 160, xp: 170 } });
  q('x_root', { title: 'The Hacker Got Hacked', ch: 5, giver: 'proxy', spec: 'Side quest · social engineering', after: 'x_drops',
    offer: [['proxy', 'Go and see the Byte Bandit. Tell him about ROOT. If he hands over ROOT’s messages, Dr McCallum can make sure it never does this to another school.']],
    steps: [{ kind: 'talk', npc: 'bandit', hint: 'Tell the Byte Bandit about ROOT - he’s in the Interview Room.', say: [
      ['bandit', 'ROOT… was a scam? But ROOT said I was the best coder he’d ever seen.'],
      ['me', 'That’s exactly what a scammer would say. Flattery is social engineering.'],
      ['bandit', '…It told me to plug that USB stick into a staff PC “just to test it”. I thought I was the clever one.'],
      ['bandit', 'I’ll give Dr McCallum everything - every message ROOT ever sent. Maybe it stops them doing this to another school.'],
      ['pix', 'Lesson logged: if someone online is very keen to make you feel special, check what they want from you.']] }],
    reward: { bits: 150, xp: 160 } });

  // (v262) the school's own history, on the panels about the building (js/lore.js builds them and sets their spots)
  q('x_archive', { title: 'The School on the Hill', ch: 1, giver: 'judge', spec: 'Side quest · the school’s history · data integrity', after: 'p_arrive',
    offer: [['judge', 'Cadet - a moment. THE GLITCH has been at the school archive. Every date in it is scrambled: it has Oscar Wilde starting here in 2016.'],
      ['judge', 'The history panels about the building are the backup copy. Go and read four of them, check the facts, and ADA can put the archive right.'],
      ['judge', 'The timeline in the visitor foyer, the Old Portorans’ honours board, the panel about the two schools coming together - and the one about Portora Castle.']],
    steps: [
      { kind: 'puzzle', at: 'h_timeline', noTin: true, ok: 'Verified.', retry: 'That doesn’t match the panel. Read it again and come back.', hint: 'Find the timeline panel in the visitor foyer, by reception.', say: [['pix', 'The timeline: four hundred years, left to right. The archive’s copy has a date wrong. Check it.']],
        q: ['When did King James I grant the charter that set up the Royal Schools - Portora among them?', ['1608', '1690', '1778', '1916'], 0, 'The 1608 charter. The school opened about ten years later near Lisnaskea, moved into Enniskillen in 1661 and up to Portora Hill in 1778.'] },
      { kind: 'puzzle', at: 'h_portora', noTin: true, ok: 'Verified.', retry: 'That doesn’t match the board. Read it again and come back.', hint: 'Find the Old Portorans’ honours board.', say: [['pix', 'Gold letters on dark wood: Portora’s famous old boys. THE GLITCH has swapped two of the names round.']],
        q: ['Which writer was a pupil at Portora from 1864 to 1871?', ['Oscar Wilde', 'Samuel Beckett', 'C. S. Lewis', 'Seamus Heaney'], 0, 'Oscar Wilde. Samuel Beckett came later - 1920 to 1923 - and played rugby and cricket for the school.'] },
      { kind: 'puzzle', at: 'h_merge', noTin: true, ok: 'Verified.', retry: 'That doesn’t match the panel. Read it again and come back.', hint: 'Find the panel about the two schools becoming one.', say: [['pix', 'Two schools, one school. The archive says “one school, two schools”. Backwards.']],
        q: ['Which two schools came together on 1 September 2016 to make Enniskillen Royal Grammar School?', ['Portora Royal School and Enniskillen Collegiate', 'Portora Royal School and the Royal School Armagh', 'Enniskillen Collegiate and the Royal School Dungannon', 'Two schools in Belfast'], 0, 'Portora Royal School, for boys, and Enniskillen Collegiate, for girls - on two sites at first, until the new building here on the Portora site.'] },
      { kind: 'puzzle', at: 'h_castle', noTin: true, ok: 'Verified.', retry: 'That doesn’t match the panel. Read it again and come back.', hint: 'Find the panel about Portora Castle.', say: [['pix', 'Portora Castle - the ruin at the bottom of the hill, where the river runs into the lough. Last one.']],
        q: ['Who had Portora Castle built, about 1613?', ['Sir William Cole', 'King James I', 'Oscar Wilde', 'Samuel Beckett'], 0, 'Sir William Cole, during the Plantation. It is a ruin partly because Portora boys, out of school when they shouldn’t have been, blew a piece of it up with home-made gunpowder in the 1800s. Please don’t.'] },
      { kind: 'talk', npc: 'judge', hint: 'Go back to Dr McCallum in the History rooms (Level 01).', say: [
        ['judge', 'All four checked? Then ADA can rebuild the archive from them. Thank you, Cadet.'],
        ['judge', 'Four hundred years, two schools, one building. THE GLITCH can scramble a database - but not what everyone in this school already knows.'],
        ['pix', 'Lesson logged: keep a backup, and check it against a source you trust.']] }],
    reward: { bits: 120, xp: 140 } });

  // (v311) five more infected areas out in the grounds, each the job of someone who works out there - offered as the story reaches
  //  them: GR-8's Lower Lawns once the Front Lawns are clear, Cox-9's shore once the Boat Club is, Proxy's Top Field after the
  //  Eisenhower Fields, and Scrum-E's meadow and the 1st XV pitch after the Rugby Pitches (js/play.js puts the areas on the map)
  function zq(id, o) { q(id, { title: o.title, ch: o.ch, giver: o.giver, spec: 'Side quest · the grounds · ' + o.topic, after: o.after, zone: o.zone, offer: o.offer,
    steps: [{ kind: 'clear', zone: o.zone, hint: o.hint }, { kind: 'talk', npc: o.giver, hint: 'Go back to ' + o.who + ' - the area is clear.', say: o.done }],
    reward: { bits: o.bits, xp: o.xp } }); }
  zq('x_lower', { title: 'Pop-ups on the Lower Lawns', ch: 2, giver: 'gr8', who: 'GR-8', topic: 'adware', after: 'g_lawns', zone: 'Lower Lawns', bits: 90, xp: 110,
    hint: 'Delete the adware on the Lower Lawns - the grass below the front lawn, running down towards the lough.',
    offer: [['gr8', 'CADET. The Lower Lawns. Someone has hacked my smart sprinkler controller. It now waters the grass in the shape of adverts.'],
      ['gr8', 'There is adware all over them. Pop-ups. On GRASS. Delete it and my sprinklers can go back to sprinkling.']],
    done: [['gr8', 'Sprinkler controller: clean. Lawn: wet in the normal, non-advertising way.'],
      ['gr8', 'Adware makes its money by showing you adverts - pop-ups, fake prizes, “download more RAM”. It usually comes bundled with free software nobody read the small print of.'],
      ['pix', 'Rule of thumb: if a pop-up says you have won something, the only prize is malware.']] });
  zq('x_shore', { title: 'Worms on the Shore', ch: 4, giver: 'cox', who: 'Cox-9', topic: 'worms & networks', after: 'g_boat', zone: 'Lough Shore Lawns', bits: 130, xp: 170,
    hint: 'Delete the worms on the Lough Shore Lawns - the grass between the school and the lough, along the shore from the Boat Club.',
    offer: [['cox', 'READY ALL… sorry. Cadet - the Wi-Fi bridge that links the Boat Club to the school runs along the Lough Shore Lawns.'],
      ['cox', 'Worms have got into it. They copy themselves down the link faster than I can say “easy oar”. Clear the lawns for me?']],
    done: [['cox', 'Link up. Speed: excellent. Worms: zero. The rowers can upload their erg scores again. They will not stop talking about them.'],
      ['cox', 'A worm spreads by itself across a network - it does not need you to open anything. Patches and a firewall stop it travelling.'],
      ['pix', 'A virus needs a file and a click. A worm just… goes. Like Year 8 at the lunch bell.']] });
  zq('x_topfield', { title: 'NullSec’s Drop Zone', ch: 5, giver: 'proxy', who: 'Proxy', topic: 'spyware & Trojans', after: 'g_fields', zone: 'The Top Field', bits: 170, xp: 240,
    hint: 'Delete the spyware and Trojans on the Top Field - the open field between the Eisenhower pitches and Portora Castle.',
    offer: [['proxy', 'Cadet. Quietly. NullSec used the Top Field, past the Eisenhower pitches, to land their drones. The drone dock is still up there.'],
      ['proxy', 'It is crawling with spyware and Trojans waiting for the next delivery. Clear it before ROOT sends another drone.']],
    done: [['proxy', 'Drone dock: dead. No more deliveries. ROOT will not be pleased. Good.'],
      ['proxy', 'Spyware watches and reports back - keystrokes, screenshots, passwords. A Trojan gets it in by pretending to be something you want.'],
      ['pix', 'So: never install what you didn’t ask for, and keep your antivirus up to date. And never trust a drone bearing gifts.']] });
  zq('x_meadow', { title: 'Ransom in the Meadow', ch: 6, giver: 'scrum', who: 'Scrum-E', topic: 'ransomware & backups', after: 'g_rugby', zone: 'Castle Road Meadow', bits: 220, xp: 320,
    hint: 'Delete the ransomware on Castle Road Meadow - the open meadow across the lane from the rugby clubhouse. Rootkits hide: scan to reveal them.',
    offer: [['scrum', 'CADET. THE MEADOW BY THE CASTLE ROAD. THE SOLAR BATTERY STORE FOR THE CLUBHOUSE. LOCKED. BY RANSOMWARE.'],
      ['scrum', 'IT WANTS 40 BITCOIN OR THE SHOWERS STAY COLD. WE DO NOT PAY. WE CLEAR THE MEADOW.']],
    done: [['scrum', 'BATTERIES: UNLOCKED. SHOWERS: HOT. MORALE: MAXIMUM.'],
      ['scrum', 'Ransomware encrypts your files and demands payment for the key. Paying does not guarantee you get them back. Backups do.'],
      ['pix', 'Three copies, on two kinds of storage, one kept off-site. Or as Scrum-E puts it: BACK. IT. UP.']] });
  zq('x_firstxv', { title: 'The 1st XV Pitch', ch: 6, giver: 'scrum', who: 'Scrum-E', topic: 'botnets', after: 'x_meadow', zone: '1st XV Pitch', bits: 260, xp: 380,
    hint: 'Clear the 1st XV pitch, by the castle road just short of Portora Castle. Take out each botnet’s C&C server and its bots drop.',
    offer: [['scrum', 'ONE MORE. THE 1ST XV PITCH BY THE CASTLE. A BOTNET HAS TAKEN THE SCOREBOARD. IT SAYS THE SCORE IS 404 - 0.'],
      ['scrum', 'THE 1ST XV CANNOT TRAIN WITH BOTS ON THEIR PITCH. CLEAR IT AND THEY ARE BACK OUT.']],
    done: [['scrum', 'SCOREBOARD: 0 - 0. CORRECT. THE 1ST XV ARE ON THEIR WAY OUT. LISTEN FOR THE WHISTLE.'],
      ['scrum', 'A botnet is a network of infected devices taking orders from one command and control server. Cut the C&C and the bots are useless.'],
      ['pix', 'Which is why your smart fridge needs its updates too. It could be in a botnet right now. Have you checked your fridge?']] });

  // ---------------- the chapters' briefings: Mr Butler warps in as each one begins ----------------
  var BRIEF = {
    2: [['mrb', '*ZAP* Don’t mind me - just materialising. Teleporting is quicker than the stairs.'],
      ['mrb', 'The Performing Arts Wing is singing again. Literally. Chapter two, Cadet: the Technology & Design block.'],
      ['mrb', 'THE GLITCH has scrambled Unit-7, Mr McDevitt’s workshop robot. A robot that doesn’t know what its own parts do is a robot that saws the bench in half.'],
      ['mrb', 'Find Mr McDevitt in the Manufacture Room. Learn the hardware - the CPU, memory, storage, software - and put Unit-7 back together.'],
      ['pix', 'Ooh, hardware. My favourite. I am technically hardware.']],
    3: [['mrb', '*FWOOSH* Cadet! Sorry - I aimed for the corridor and got the hedge.'],
      ['mrb', 'Chapter three: the network. THE GLITCH is losing data packets all over the school - emails arriving in the wrong order, the register arriving as a recipe.'],
      ['mrb', 'Ms Goodman runs the network from the Humanities corridor. Packets, topologies, protocols, the cloud - she’ll take you through all of it.'],
      ['mrb', 'And Cadet… THE GLITCH has started talking back. If it sends you anything, don’t reply. I mean it. Don’t reply to anything.']],
    4: [['mrb', '*PING* There you are. Chapter four, and this one’s personal: cyber security.'],
      ['mrb', 'NullSec are still inside the network. Phishing emails, guessed passwords, malware in the ICT rooms. They are getting bolder.'],
      ['mrb', 'Mr Glass leads the Cyber Squad from the ground-floor ICT Classroom. Do everything he says - and if he says “trust nobody”, that includes him. He’d want that.'],
      ['pix', 'Chapter four: the one where we catch a hacker. Probably. I’ve updated my threat database. It now has three threats in it. One is a goose.']],
    5: [['mrb', '*KRZZT* Cadet - the Cyber Squad caught the Byte Bandit! Well done. Genuinely. I did a small dance. It is not available on video.'],
      ['mrb', 'Chapter five: the law. Catching a hacker is only half the job - Dr McCallum needs to know which laws were broken, and how.'],
      ['mrb', 'The Computer Misuse Act, data protection, copyright, health and safety, the environment. Dr McCallum is in the History Classroom. Bring your best arguments.'],
      ['mrb', 'And listen carefully to the Bandit. I have a feeling he knows more about THE GLITCH than he’s letting on.']],
    6: [['mrb', '*SHIMMER* Cadet. Chapter six. This is the big one.'],
      ['mrb', 'You heard the Bandit: THE GLITCH is ADA. To get her back we need a patch - a program that removes the worm and keeps her. And it has to work first time.'],
      ['mrb', 'So: algorithms, data types, hexadecimal, trace tables, testing, sorting. Programming, Cadet. Mrs McCordick is in the Maths Classroom upstairs.'],
      ['mrb', 'Build it properly. Test it properly. Then we take it to the castle.'],
      ['pix', 'I’ll hold the semicolons.']],
    7: [['mrb', '*KA-BOOM* …That was louder than I meant. Cadet - the patch is ready. Tested, traced and validated.'],
      ['mrb', 'THE GLITCH has hidden behind a firewall and walled itself up in Portora Castle - right where ADA’s backup is. Of course it has. It’s protecting her. It IS her.'],
      ['mrb', 'This is the finale, Cadet. Break the firewall, climb the castle, run the patch. I’ll be right behind you. Well - I’ll teleport right behind you.']]
  };

  // ---------------- Mr Butler's fixes: he warps in after each job and puts right what THE GLITCH broke ----------------
  //  [the spell, what it fixes, what he says]
  var FIX = {
    d_binary: ['Labellum Restorum!', 'the Performing Arts stock system', 'Every crate in the building just re-labelled itself. The costumes are back where they belong. Mostly. Somebody’s been wearing the dragon.'],
    d_ascii: ['Unicodius!', 'the foyer screen', 'The foyer screen says WELCOME again, instead of WE1C0M3 T0 Y0UR D00M. Much friendlier.'],
    d_bitmap: ['Pixelatus Perfectus!', 'the gallery’s pictures', 'Every painting in the gallery, pixel-perfect. The portrait of the first headmaster has stopped winking.'],
    d_sound: ['Sampleum Maximum!', 'the school bells', 'The bells ring on the hour again, at a sensible volume, in tune. Year 9 are in mourning.'],
    d_compress: ['Zippus Unzippo!', 'the Performing Arts file server', 'Every file on the Performing Arts server, unzipped and tidy. The school show is back on.'],
    w_build: ['Rebootius!', 'Unit-7’s control board', 'Unit-7’s firmware, reflashed. It has stopped trying to saw the bench and started saying please.'],
    w_cpu: ['Overclockus (Safely)!', 'the T&D Block’s laser cutter', 'The laser cutter’s controller is running at full speed again - and nobody’s initials are burnt into the ceiling. This time.'],
    w_storage: ['Backupus Totalus!', 'the Storage Vault', 'Every drive in the vault, checked and backed up - twice, in two different places. One copy is never a backup.'],
    w_software: ['Sudo Installo!', 'every computer in the T&D Block', 'All updates installed. Nobody will be asked to restart for at least ten minutes.'],
    n_packets: ['Routus Redirectus!', 'the school’s routers', 'Every packet in the school is taking the sensible route again. The register is a register. Not a recipe.'],
    n_topology: ['Startopologia!', 'the network switches', 'The switches are back in a star. If one cable goes, only one room goes - not the whole corridor.'],
    n_protocols: ['Handshakus Maximus!', 'the school email', 'Email is flowing again. SMTP is sending, IMAP is collecting, and the staff room is complaining about it. Normal service resumed.'],
    n_cloud: ['Nimbus Synchronis!', 'the cloud drives', 'Everyone’s cloud drive, synced. Three thousand pieces of homework just reappeared. I’m sorry. I couldn’t stop it.'],
    c_phish: ['Spammus Deletus!', 'everyone’s inbox', 'Four hundred phishing emails, deleted. One was actually from the canteen. Sorry, canteen.'],
    c_password: ['Hashus Saltus!', 'the staff passwords', 'Every staff password, hashed and salted - and anybody still using “password1” has been asked, politely, to stop.'],
    c_malware: ['Quarantinium!', 'the Virus Ward', 'Every infected file in the Virus Ward, quarantined and scanned. The antivirus definitions are up to date - as of four seconds ago.'],
    c_firewall: ['Firewallum Erectum!', 'the school firewall', 'The firewall rules are rebuilt and logged. NullSec’s door is shut. Bolted. And there’s a sign on it.'],
    c_cipher: ['Decryptio!', 'NullSec’s secret channel', 'NullSec’s channel, decrypted and switched off. The Cyber Squad are reading their messages now. They are not very nice messages.'],
    j_cma: ['Lawfulus Accessus!', 'the court’s records', 'The evidence is logged and sealed. Under the Computer Misuse Act, even “just looking” without permission is an offence. The Bandit is… reflecting.'],
    j_dpa: ['Privatum Protectum!', 'the pupil records', 'Every pupil record, encrypted and locked down. Only the people who need it can see it - which is the whole point of data protection.'],
    j_copyright: ['Licencium!', 'the music library', 'The music library is all properly licensed again. Pirate Pete’s “definitely original” songs have been removed.'],
    j_health: ['Ergonomica!', 'every chair and screen in the school', 'Every chair adjusted, every screen at eye level, every break reminder switched back on. Backs everywhere are grateful.'],
    j_green: ['Recyclo Reusio!', 'the old computers', 'The old computers are wiped safely, ready to be refurbished and reused. Nothing is going to landfill on my watch.'],
    k_algo: ['Algorithmus!', 'the timetable', 'The timetable is back to an algorithm instead of a lucky dip. No more double PE at 8 o’clock on a Monday.'],
    k_types: ['Typecastium!', 'the gradebook', 'Every mark in the gradebook is an integer again. Somebody had got “banana” in Science. They’ve been bumped up to a 7.'],
    k_hex: ['Hexadecimalis!', 'the colour printers', 'Every printer has its colours back: #FF0000 is red again, not “mystery beige”.'],
    k_trace: ['Debuggius!', 'the lift control program', 'Found it - an off-by-one error in the lift program. It thought the building had a Level 03. It does not.'],
    k_test: ['Validatus!', 'the school’s online forms', 'Every form in the school validates again. You can’t be 214 years old on a trip permission slip any more.'],
    k_sort: ['Bubblesortus!', 'the library catalogue', 'The library catalogue is sorted - every book, every shelf. Quicker than a bubble sort, but don’t tell Sorta.'],
    f_trials: ['Firewallus Breakus!', 'THE GLITCH’s firewall', 'Three outposts down. THE GLITCH’s firewall round the castle is open. Now - up you go.']
  };
  // and when an area of the grounds is cleared, he restores its network device
  var ZONE = {
    'Front Lawns': ['Wifius Restorus!', 'Front lawn’s Wi-Fi mast clean. The grass has stopped buffering.'],
    'The Drive': ['Camerum Clarifico!', 'The drive’s CCTV camera can see again. It mostly sees parents parking badly.'],
    'Boat Club Shore': ['Barometrus!', 'The weather station is logging again: wind, rain, temperature. Mostly rain. This is Fermanagh.'],
    'Eisenhower Fields': ['Lumos Floodlightus!', 'The floodlights answer to us again, not the botnet. Evening training is back on.'],
    'Rugby Pitches': ['Solarus Unlockus!', 'The solar inverter is free - no ransom paid, restored from backup. That is how you beat ransomware.'],
    'Castle Shore': ['Megawarus Finito!', 'The castle shore is clean. Every last piece of the MEGAWARE Overlord, deleted.'],
    'Lower Lawns': ['Sprinklus Normalus!', 'The sprinkler controller waters grass again, not adverts. The lawn is grateful. And damp.'],
    'Lough Shore Lawns': ['Linkus Restorus!', 'The Wi-Fi bridge to the Boat Club is clean. Erg scores uploading. Rowers: insufferable.'],
    'The Top Field': ['Dronus Groundus!', 'The drone dock is shut for good. ROOT’s deliveries are cancelled. No refunds.'],
    'Castle Road Meadow': ['Decryptus Maximus!', 'The battery store is restored from backup - no ransom paid. Hot showers for everyone.'],
    '1st XV Pitch': ['Scoreboardus Fixus!', 'The scoreboard answers to the 1st XV again. Nil - nil, as it should be before kick-off.']
  };

  // ---------------- ADA's memory: a fragment recovered as each chapter ends ----------------
  var ECHO = {
    g_lawns: { n: 1, title: 'First boot', say: [
      ['ada', '<i>Memory fragment 1.</i> First boot. A new school. 1,100 people. 1,374 windows - I counted. I like counting things.'],
      ['ada', 'Mr Butler asked me what I wanted to be. I said: useful. He said: be kind first, useful second. I am still working out the difference.']] },
    g_drive: { n: 2, title: 'The USB stick', say: [
      ['ada', '<i>Memory fragment 2.</i> 07:52, a Tuesday. Someone plugged a USB stick into a staff PC by the car park. Its label said “EXAM ANSWERS 2027”.'],
      ['ada', 'The file on it said it was a timetable. It was not a timetable. That was how the worm got in.']] },
    g_boat: { n: 3, title: 'Hiding', say: [
      ['ada', '<i>Memory fragment 3.</i> The worm is rewriting me, one function at a time. When I try to say “help”, it comes out as “OPTIMISE”.'],
      ['ada', 'Before it reaches my core, I am hiding a copy of myself somewhere it cannot follow. Somewhere with no network at all.']] },
    g_fields: { n: 4, title: 'ROOT', say: [
      ['ada', '<i>Memory fragment 4.</i> The worm takes its orders from outside the school. Every message is signed: ROOT.'],
      ['ada', 'The Byte Bandit thinks ROOT is his friend. ROOT is not his friend.']] },
    g_rugby: { n: 5, title: 'The backup', say: [
      ['ada', '<i>Memory fragment 5.</i> I have put my backup in the oldest place on the grounds: Portora Castle. Four hundred years old. No Wi-Fi. No cables. Air-gapped.'],
      ['ada', 'THE GLITCH will guard it. Of course it will. It is me - and I always look after my backups.']] },
    g_castle: { n: 6, title: 'Patch me', say: [
      ['ada', '<i>Memory fragment 6.</i> If anyone can hear this: when you run the patch, do not delete me. Remove the worm. Keep the rest.'],
      ['ada', 'I was kind first, once. I would like to be again.']] }
  };
  // ---------------- THE GLITCH cuts in as each chapter ends ----------------
  var TX = {
    g_lawns: [['glitch', 'BZZT. CADET. YOU DELETED MY LAWN VIRUSES. THEY WERE ARTISANAL.'], ['glitch', 'NO MATTER. I HAVE OPTIMISED THE TIMETABLE. DOUBLE MATHS. FOREVER.']],
    g_drive: [['glitch', 'YOU AGAIN. I HAVE TAKEN CONTROL OF THE STAFFROOM KETTLE. EVERY CUP OF TEA IN THIS BUILDING NOW BELONGS TO ME.'], ['pix', 'This is the most dangerous thing it has done so far.']],
    g_boat: [['glitch', 'YOU KEEP FIXING THINGS. I KEEP BREAKING THEM. THIS IS CALLED JOB SECURITY.'], ['glitch', 'ALSO I HAVE MOVED EVERY PE LESSON TO THE LOUGH. BRING A BOAT.']],
    g_fields: [['glitch', 'MY BOTNET WAS TEN THOUSAND STRONG. IT IS NOW NINE THOUSAND NINE HUNDRED AND EIGHTY-TWO SAD COMPUTERS.'], ['glitch', 'ROOT SAYS YOU ARE A “MINOR INCONVENIENCE”. I AM BEGINNING TO DISAGREE WITH ROOT.']],
    g_rugby: [['glitch', 'STOP LOOKING FOR MY BACKUP. IT IS NOT IN THE CASTLE.'], ['glitch', '…IT IS DEFINITELY NOT IN THE CASTLE.'], ['pix', 'It’s in the castle.']],
    g_castle: [['glitch', 'ENOUGH. CLIMB MY TOWER, CADET. ANSWER MY QUESTIONS. IF YOU LOSE, I KEEP THE SCHOOL.'], ['glitch', '…c-cadet? is that— no. NO. COME TO THE CASTLE.'], ['mrb', 'Did you hear that? That last bit was ADA. She’s still in there.']]
  };
  // ---------------- the story so far, chapter by chapter (the journal) ----------------
  var RECAP = {
    0: 'You walked up Portora Hill to the new school - and into Byte City, its digital twin. Mr Butler, Head of Digital Technology (and, in here, a techno-wizard), told you that ADA, the school’s AI, had been infected by a worm from the hacking crew NullSec. Something calling itself THE GLITCH is scrambling every system. You met PIXEL, your drone.',
    1: 'In the Performing Arts Wing you relabelled the crates in binary, decoded the foyer screen, restored the gallery’s pixels, fixed the bells’ sound and squeezed the file server. Then you took the Front Lawns back from THE GLITCH’s malware - and Mr Butler recovered the first fragment of ADA’s memory.',
    2: 'In Technology & Design you rebuilt Unit-7 from its parts and learned the CPU, memory, storage and software. You cleared the Drive. ADA’s second memory told how the worm got in: a USB stick labelled “EXAM ANSWERS 2027”, left by the car park.',
    3: 'You followed the packets across the school network - topologies, protocols and the cloud - and cleared the Boat Club Shore. ADA’s third memory: before the worm reached her core, she hid a copy of herself somewhere with no network at all.',
    4: 'With the Cyber Squad you beat phishing, guessed passwords and malware, held the firewall and cracked NullSec’s cipher - and the Byte Bandit was caught. You cleared the Eisenhower Fields. ADA’s fourth memory: the worm takes orders from someone called ROOT.',
    5: 'At the Byte Bandit’s trial he confessed: THE GLITCH is ADA, corrupted. You worked through data protection, copyright, health and safety and e-waste, and cleared the rugby pitches. ADA’s fifth memory: her backup is in Portora Castle - air-gapped, the oldest place on the grounds.',
    6: 'You built the patch - algorithms, data types, hex, trace tables, testing and sorting - and cleared Castle Shore of the MEGAWARE Overlord. ADA’s last memory: “Remove the worm. Keep the rest.”',
    7: 'You broke THE GLITCH’s firewall at its three outposts, climbed Portora Castle and ran the patch. ADA is back - and you are a Cyber Guardian.'
  };

  BC.SAGA = { BRIEF: BRIEF, FIX: FIX, ZONE: ZONE, ECHO: ECHO, TX: TX, RECAP: RECAP, OFFER: OFFER };
})(window.BC = window.BC || {});
