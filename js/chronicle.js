/* The story, deeper (v272). Loaded after js/saga.js, before js/play.js.
   - The Cadet Squad: the pupils named from Mr Butler's CTF are the squad he trained, posted round the school when THE GLITCH struck.
     Each has a CTF speciality (from their name, so it never changes), a challenge for you, things to say as the story goes on, and
     a green 🚩 name tag; they text you (js/messages.js), and they are at the castle for the finale. In any story text {c0}, {c1} ...
     is one of them by name (BC.cadet) - the same ones all through a saved game.
   - "The Insider": Kai R., a Year 13 rower, was the way in for the worm. A text from "K" after the network chapter starts it; you
     choose whether to tell Mr Butler, and what to tell Kai to do - the story goes one of three ways, and what you chose comes back:
     the next morning's announcement, NullSec's texts, and help in the final battle.
   - Messages (js/messages.js plays them): Mr Butler, the School Office (every morning, at lunch, at home time), ADA's broken
     broadcasts at night, NullSec's taunts, PIXEL, "K", the Cadet Squad - set off by the story, the time of day and your choices.
   - The staff at night (they stay late since THE GLITCH). */
(function (BC) {
  'use strict';
  var S = BC.Story; if (!S || !S.Q) return;
  function hsh(s) { s = String(s); var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  // ---------------- the Cadet Squad ----------------
  var ROLES = [
    { r: 'Cryptography', ic: '🔐', tip: 'A Caesar cipher shifts every letter the same amount. ROT13 is a shift of 13 - do it twice and you are back where you started.',
      q: ['Squad challenge · cryptography: decode this Caesar cipher (shift back 3) - FBEHU', ['CYBER', 'BYTES', 'DATAS', 'GLITCH'], 'F→C, B→Y, E→B, H→E, U→R: CYBER.'] },
    { r: 'Web', ic: '🌐', tip: 'Right-click, View Page Source. You would not believe what people leave in HTML comments.',
      q: ['Squad challenge · web: where might a careless web developer leave a password by accident?', ['In an HTML comment in the page source', 'In the screen brightness setting', 'In the router’s lights', 'In the mouse driver'], 'Comments in the source never show on the page - but anyone can read them.'] },
    { r: 'Forensics', ic: '🔎', tip: 'Every photo carries metadata - the date, the camera, sometimes the GPS. Check it before you post.',
      q: ['Squad challenge · forensics: a photo’s metadata (EXIF) can give away…', ['Where it was taken (GPS)', 'The photographer’s password', 'The server’s battery level', 'Nothing - photos have no metadata'], 'EXIF data can hold the exact GPS position. Strip it before you share.'] },
    { r: 'OSINT', ic: '🛰️', tip: 'OSINT is open-source intelligence: finding things out from what people make public. Which is why your bus stop is nobody’s business.',
      q: ['Squad challenge · OSINT: which is the riskiest thing to post publicly?', ['Your pet’s name - when it is also your password', 'Your favourite colour', 'That you like pizza', 'A photo of the sky'], 'Answers to security questions and passwords are exactly what OSINT digs for.'] },
    { r: 'Networking', ic: '📡', tip: 'An IP address finds the network; a MAC address is built into the device itself. Router logs keep both.',
      q: ['Squad challenge · networking: which address is built into a network card’s hardware?', ['The MAC address', 'The IP address', 'The URL', 'The email address'], 'The MAC address is set at the factory; the IP address is given out by the network.'] },
    { r: 'Reverse engineering', ic: '⚙️', tip: 'Reverse engineering is working backwards from a finished program to how it works - like a trace table, but braver.',
      q: ['Squad challenge · reversing: x = 3, then three times: x = x × 2. What is x at the end?', ['24', '12', '18', '9'], '3 → 6 → 12 → 24.'] },
    { r: 'Steganography', ic: '🖼️', tip: 'Steganography hides a message in something ordinary - the last bit of each pixel’s colour, say. Nobody can see the difference.',
      q: ['Squad challenge · stego: change the least significant bit of an 8-bit colour value, and it changes by at most…', ['1', '8', '128', '255'], 'The last bit is worth 1 - far too little for an eye to see.'] },
    { r: 'Passwords', ic: '🔑', tip: 'Length beats complexity. Three random words beat P@ssw0rd! every time.',
      q: ['Squad challenge · passwords: which is the strongest?', ['correct-horse-battery-lough', 'P@ssw0rd1', 'Enniskillen1', 'qwerty123'], 'Long and random: four unrelated words take far longer to guess than a short “clever” one.'] },
    { r: 'Binary & hex', ic: '🔢', tip: 'Each hex digit is exactly four bits - which is why a byte is always two hex digits.',
      q: ['Squad challenge · hex: what is FF in denary?', ['255', '256', '15', '99'], 'F is 15: 15 × 16 + 15 = 255.'] },
    { r: 'Social engineering', ic: '🎭', tip: 'Social engineering hacks the person, not the computer. Urgency plus authority: be suspicious.',
      q: ['Squad challenge · social engineering: “URGENT from the Principal - reply with your login now.” The giveaway?', ['The urgency and the request for your login', 'It mentions the Principal', 'It came on a weekday', 'It has a subject line'], 'Nobody genuine asks for your password - and pressure is the oldest trick there is.'] }];
  var FALLBACK = ['Aoife M.', 'Callum D.', 'Erin T.', 'Josh W.', 'Niamh G.', 'Ryan K.', 'Grace H.', 'Adam S.'];
  function gs() { return BC.game && BC.game.state && BC.game.state(); }
  BC.cadet = function (i) {   // the i-th of the squad, by name - the same ones all through a saved game
    var N = (BC.PUPIL_NAMES || []).filter(Boolean).slice().sort(); if (!N.length) return FALLBACK[i % FALLBACK.length];
    var g = gs(), sd = 0; if (g && g.flags) sd = g.flags.cadSeed || (g.flags.cadSeed = 1 + Math.floor(Math.random() * 997));
    return N[(sd + i) % N.length]; };
  BC.cadetRole = function (name) { return ROLES[hsh('cadet:' + name) % ROLES.length]; };
  BC.cadetText = function (t) { return String(t).replace(/\{c(\d+)\}/g, function (m, i) { return BC.cadet(+i); }); };
  BC.isCadet = function (name) { return !!(BC.PUPIL_NAMES && BC.PUPIL_NAMES.indexOf(name) >= 0); };
  // what the squad say as the story goes on (by chapter: the highest chapter you have finished a main job in)
  S.CADET_LINES = [
    ['Mr Butler put me on guard here when THE GLITCH hit. {role} is my thing - if it is scrambled, I will have a go at it.', 'We trained on Mr Butler’s CTF all year. Turns out it was for this.'],
    ['Binary, ASCII, images, sound - THE GLITCH scrambled the lot. You are getting good at unscrambling.', 'Mrs Downey’s containers? Legendary. The whole corridor heard the biscuits were found.'],
    ['The hardware is acting up all over the building. Mr Hutchings says a CPU was running its cycle backwards. Fetch, decode, execute - not the other way round!', 'If you find a spare stick of RAM, it is mine. Joking. Mostly.'],
    ['The network is THE GLITCH’s motorway. Every switch you fix closes a lane.', 'Hub-Bot keeps calling me NODE 7. I have decided it is a compliment.'],
    ['Phishing, malware, firewalls - this is the stuff we trained for on the CTF.', 'If an email makes you panic, that is the moment to slow down.'],
    ['Turns out the law matters too: the Computer Misuse Act, data protection, copyright. Dr McCallum’s court is busy.', 'I read the Data Protection Act for fun. Do not tell anyone.'],
    ['Algorithms! Trace tables! My favourite chapter. Do not tell anyone that either.', 'Bubble sort is slow, merge sort is fast, and THE GLITCH is about to be sorted.'],
    ['The whole squad is ready for the castle. Say the word.', 'Whatever happens up there - we have got your back.'],
    ['We did it. The whole Cadet Squad. Mr Butler says next year it is the real competition.', 'ADA said thank you to me by name this morning. I might frame it.']];
  S.CADET_ROLES = ROLES;

  // ---------------- new characters ----------------
  var kaiLook = { body: 'mech', eyes: 'visor', hat: 'beanie', back: 'pack', pattern: 'uniform', c1: '#3d4a5c', c2: '#ffffff', c3: '#2d3436', iris: '#9fd7ff', scale: 0.93 };
  S.NPCS.push({ id: 'kai', name: 'Kai R.', role: 'Year 13 · Boat Club', look: kaiLook,
    idle: ['Early start on the lough tomorrow. Six o’clock. In December. Why do I do this?', 'Cox-9 says my catch timing is “statistically disappointing”.'],
    vis: function (a) { var st = a.G && a.G.q && a.G.q.x_insider; if (!st || !st.started) return false; if (st.done || st.s > 0) return true; return !!(a.day && a.day.dark()); } });
  S.PLACES = (S.PLACES || []).concat([['kai', 121, 41, 10, 'behind the Boat Club']]);
  S.NIGHT_QUIPS = ['Since THE GLITCH none of us has been home before ten. Marking by the light of a corrupted monitor.', 'The building is eerie at night. The vending machine hums in B minor.',
    'Go home, Cadet! …Actually, no. The school needs you. Carry on.', 'If you see the caretaker, tell him I locked up. I did not lock up.', 'The servers run hot at night. So does the staffroom kettle.',
    'NullSec’s malware comes out after dark. Stay in the lit areas.'];

  // ---------------- the squad in the prologue ----------------
  var arr = S.Q.p_arrive && S.Q.p_arrive.steps[1] && S.Q.p_arrive.steps[1].say;
  if (arr && !arr._squad) { arr._squad = true;
    arr.splice(Math.max(0, arr.length - 1), 0, ['mrb', 'And you are not on your own. The Cadet Squad - {c0}, {c1}, {c2} and the rest who trained on my CTF - are guarding the departments. Look for the green 🚩 names: each has a speciality, and a challenge for you.']); }

  // ---------------- The Insider: Kai R. ----------------
  S.Q.x_insider = { id: 'x_insider', side: true, grounds: true, msgOnly: true, title: 'The Insider', ch: 3, giver: 'kai', after: 'n_packets', spec: 'Side quest · networks, passwords & the Computer Misuse Act',
    steps: [
      { kind: 'talk', npc: 'kai', hintOwn: true, hint: 'Meet “K” behind the Boat Club after dark (7.30pm to 6.30am). 📱 Messages can wait till evening.', say: [
        ['kai', 'You came. I - sorry. I did not think you actually would.'],
        ['kai', 'You told Mr Butler, didn’t you. …No. Fair enough. I would have.', { f: 'insider_told', v: 1 }],
        ['kai', 'I’m Kai. Year 13. I row for the school. And I think I’m the reason THE GLITCH got into ADA.'],
        ['me', 'Go on.'],
        ['kai', 'In September someone called ROOT messaged me. Said they had the real A-level papers. All I had to do was send the staff Wi-Fi password, “for a speed test”.'],
        ['kai', 'It was on a Post-it on a classroom monitor. I took a photo. I sent it. Two days later the worm was everywhere.'],
        ['pix', 'So the Byte Bandit’s USB stick put the worm on one PC… and the Wi-Fi key let it walk to every other one.'],
        ['kai', 'I never got any papers. Obviously. What do I do?']],
        choices: ['🗣️ Tell Mr Butler. I’ll come with you.', '🤐 Your secret’s safe with me.', '🛠️ Help me lock it down first - then decide.'], flag: 'insider_c',
        reply: [[['kai', '…Yeah. Okay. Before I lose my nerve.'], ['pix', 'Mr Butler, then. He will want to hear it from you both.']],
          [['kai', 'Thank you. Seriously. I owe you one.'], ['pix', 'Noted. Also noted: secrets have a way of not staying secret. Especially from NullSec.']],
          [['kai', 'The router logs would show exactly what ROOT did with the key. Hub-Bot keeps them in the ICT Hub.'], ['pix', 'Then we read the logs first. Evidence before decisions.']]] },
      { kind: 'talk', npc: 'mrb', when: { f: 'insider_c', v: 0 }, set: { insider_f: 0 }, say: [
        ['mrb', 'Kai has told me everything. That took more courage than anything NullSec has ever done.'],
        ['mrb', 'Sharing a password breaks our acceptable use policy - there will be a conversation with his Head of Year, and he will help me change every key in the building.'],
        ['mrb', 'But ROOT logging in with a password it was never given permission to use? That is a crime. Which one, Cadet?']],
        choices: ['Unauthorised access - the Computer Misuse Act 1990', 'Copyright infringement', 'A data protection breach by the school'], quiz: 0,
        wrong: [['mrb', 'Not that one. Think: getting into a computer without permission. Which law?']],
        right: [['mrb', 'Section 1 of the Computer Misuse Act: unauthorised access to computer material. Up to two years for that alone.'], ['mrb', 'Kai is not the criminal here. ROOT is. And now we know exactly how it got in.']] },
      { kind: 'talk', npc: 'kai', when: { f: 'insider_c', v: 1 }, set: { insider_f: 0 }, say: [
        ['kai', 'It has happened. NullSec texted me: “We know about the Wi-Fi. Send us the new password or we tell the school.”'],
        ['pix', 'Blackmail. Pressure and fear, so you act before you think. Classic social engineering.'],
        ['kai', 'If I don’t send it they’ll tell everyone. What do I do?']],
        choices: ['Don’t reply. Screenshot it and report it.', 'Send them an old password to stall them', 'Send them the new one - just this once'], quiz: 0,
        wrong: [['pix', 'Any reply tells them they have a hold on you - and sending a password, any password, is exactly what they want. Think again.']],
        right: [['kai', 'Screenshot. Report. Don’t engage. …That is what Mr Glass says in every assembly, isn’t it.'], ['kai', 'I think I need to tell Mr Butler myself. Not because they made me. Because it’s right.'], ['pix', 'That, Cadet, is how you beat blackmail: take away the secret.']] },
      { kind: 'talk', npc: 'hubbot', when: { f: 'insider_c', v: 2 }, say: [
        ['hubbot', 'LOGS. REQUESTED. RETRIEVING.'],
        ['hubbot', '14 SEPTEMBER, 21:14. NEW DEVICE JOINS STAFF WI-FI. NAME: “ROOT-PC”. MAC ADDRESS: NOT A SCHOOL DEVICE.'],
        ['hubbot', '21:16. ROOT-PC SCANS THE NETWORK. 21:19. ROOT-PC CONNECTS TO ADA.'],
        ['pix', 'Cadet - even with the right password, what would have stopped an unknown device joining?']],
        choices: ['An allow-list of the school’s own MAC addresses', 'A brighter Wi-Fi router', 'Turning the firewall off'], quiz: 0,
        wrong: [['hubbot', 'INCORRECT. QUERY AGAIN.']],
        right: [['hubbot', 'CORRECT. ALLOW-LIST ENABLED. KEYS CHANGED. ROOT-PC: BLOCKED.'], ['pix', 'Now go and tell Kai what we found.']] },
      { kind: 'talk', npc: 'kai', when: { f: 'insider_c', v: 2 }, say: [
        ['kai', 'Hub-Bot sent me the log. 21:14. ROOT-PC. That is the night I sent the photo.'],
        ['kai', 'The hole is closed now, thanks to you. So… do I still have to tell anyone?']],
        choices: ['🗣️ Yes - come forward. I’ll stand with you.', '🤐 It’s fixed. Keep it between us.'], flag: 'insider_f',
        reply: [[['kai', 'Okay. Tomorrow. First thing, before registration.'], ['pix', 'For the record: that was the hard thing and the right thing.']],
          [['kai', '…Thanks. I just want it to be over.'], ['pix', 'Keeping a secret isn’t the same as solving a problem. But it is your call. Both of you.']]] }],
    reward: { bits: 160, xp: 180, codex: [] } };

  // ---------------- the messages ----------------
  // contacts: [name, icon] - c0, c1 ... are the Cadet Squad by name (js/messages.js)
  S.CONTACTS = { mrb: ['Mr Butler', '🧙'], office: ['ERGS School Office', '🏫'], ada: ['ADA', '🤖'], k: ['Unknown number', '❔'], kai: ['Kai R.', '🚣'], nullsec: ['NullSec', '☠️'], pix: ['PIXEL', '🛸'], squad: ['🚩 Cadet Squad', '🚩'] };
  var MORNING = ['Good morning, everyone. A reminder that the Wi-Fi password is NOT on a Post-it anywhere in this building. If you see one, take it to Mr Glass.',
    'Good morning. Year 12: Digital Technology coursework is due on Friday. Save it. Back it up. Then back up the back-up.',
    'Good morning. The library is open until five. Miss Mulligan says overdue books from 2019 may be returned with no questions asked.',
    'Good morning. Boat Club: the eight are on the lough after school. Please do not feed the robot duck.',
    'Good morning. Lost property: one blazer, two PE bags and a USB stick. Do NOT plug in the USB stick. Ask Mr Butler why.',
    'Good morning. THE GLITCH update: systems are still unstable. Report anything strange to Mr Butler (look for the hat).',
    'Good morning. Rugby: 1st XV v Portora XV this afternoon on the top pitch. Come and support!',
    'Good morning. The canteen is serving soda farls at break. That is all. That is the announcement.'];
  var LUNCH = ['Lunch today: chicken curry, a jacket potato bar, and the legendary traybakes. Queue in the dining hall.', 'Lunch today: Ulster fry rolls (a lunch special - do not ask how), soup and wheaten.', 'Lunch today: pasta bake, salad bar, and Mr Hall’s Byte Bank says card payments only.'];
  var HOME = ['Buses leave the front of school at 3.20. Clubs tonight: coding club (ICT suite), choir (music), hockey (Eisenhower Fields).', 'Home time! Fixtures this afternoon: football on the MUGA, rugby on the pitches. Robotics club in the T&D block.', 'Buses at the front. Duke of Edinburgh group: kit check in the sports hall at 3.30.'];
  function rot(a) { return function (c) { return a[(c.day + c.ch * 3) % a.length]; }; }
  S.MSGS = [
    // the school day
    { id: 'am', from: 'office', at: [526, 600], daily: true, x: rot(MORNING) },
    { id: 'lunch', from: 'office', at: [766, 800], daily: true, x: rot(LUNCH), after: 'p_arrive' },
    { id: 'home', from: 'office', at: [911, 960], daily: true, x: rot(HOME), after: 'p_arrive' },
    { id: 'firstdark', from: 'pix', dark: true, after: 'p_arrive', x: 'It’s getting dark. The pupils have gone home; the staff are staying late since THE GLITCH. And NullSec’s malware likes the dark - watch yourself out there.' },
    { id: 'firstbell', from: 'pix', at: [540, 1050], after: 'p_arrive', x: 'Hear that? The bell. Byte City runs on the school day now: lessons, break, lunch, home time. Check the 🕘 at the top left.' },
    // (v412) the weather - sent from js/weather.js as it turns, once a day each
    { id: 'wx_snow', from: 'squad', x: '{c0}: IT’S SNOWING ❄️❄️\n{c2}: snowman on the front lawn at lunch?\n{c1}: I’ll bring a scarf 🧣' },
    { id: 'wx_rain', from: 'office', x: 'Heavy rain: please use the covered walkways between lessons. Umbrellas are not for sword-fighting. Thank you.' },
    { id: 'wx_frost', from: 'office', x: 'A hard frost this morning - the paths and the courtyard steps are slippy. Walk, don’t run.' },
    { id: 'wx_fog', from: 'pix', x: 'Fog’s in. I can see about forty metres. So can the malware. Stay sharp, Cadet.' },
    { id: 'wx_bow', from: 'pix', x: '🌈 A rainbow over the grounds - turn your back to the sun. I worked out where the pot of gold is. There is no gold.' },
    // the Cadet Squad
    { id: 'sq0', from: 'c0', q: 'p_arrive', delay: 20, x: 'Hey! Mr Butler said you’re the new Cadet. I’m on the squad - {role0}. If you get stuck, find any of us: green 🚩 names. 👋' },
    { id: 'sq1', from: 'c1', q: 'd_ascii', x: 'You decoded the bell tower?? I had it as ASCII but couldn’t work out the offset 😅 Nice one.' },
    { id: 'sq2', from: 'c2', q: 'w_cpu', x: 'Fetch, decode, execute - Mr Hutchings did a little dance when you fixed the CPU. I have it on video. I will be using it.' },
    { id: 'sq3', from: 'c3', q: 'n_topology', x: 'Saw you fix the star topology. If one cable goes, only one device drops - that’s the whole point 🌟' },
    { id: 'sq4', from: 'c0', q: 'c_password', x: 'Put your new password through the strength checker. Estimated time to crack: longer than the universe has existed 😎' },
    { id: 'sq5', from: 'c4', after: 'n_packets', before: 'x_insider', dark: true, notStarted: 'x_insider', x: 'Weird one. Someone in a hoodie hanging round the Boat Club after dark. Rowers don’t train at 11pm… 🤔' },
    { id: 'sq6', from: 'squad', qs: 'f_climb', x: '{c0}: we’re all at the castle gate 🏰\n{c1}: firewall’s holding on our side.\n{c2}: go and get it, Cadet. We’ve got your back. 🚩' },
    { id: 'sq7', from: 'squad', q: 'f_boss', x: '{c0}: WE DID IT 🎉🎉\n{c3}: ADA just said “thank you” on every screen in the school\n{c1}: best CTF ever. Same time next year?' },
    { id: 'sqr', from: 'c1', q: 'c_malware', at: [766, 1050], x: 'Help! A Year 8 laptop in the library: every file renamed .LOCKED and a note saying pay 0.05 bitcoin. What do we do first?',
      opts: [{ t: 'Unplug it from the network - stop it spreading', right: true, xp: 30, then: ['sqr2'] }, { t: 'Pay the ransom, it’s quicker', then: ['sqrw'] }, { t: 'Restart it and hope', then: ['sqrw'] }] },
    { id: 'sqrw', from: 'c1', x: 'Mr Glass says NEVER pay (no guarantee you get anything back, and it funds criminals) - and restarting won’t help. I’ve unplugged it from the Wi-Fi. What next?', then: ['sqr2'], delay: 3 },
    { id: 'sqr2', from: 'c1', delay: 4, x: 'Unplugged ✅ Now - how do we get the Year 8’s work back?',
      opts: [{ t: 'Restore from the backup (OneDrive version history)', right: true, xp: 40, then: ['sqr3'] }, { t: 'Email NullSec and ask nicely', then: ['sqr4'] }] },
    { id: 'sqr4', from: 'c1', delay: 3, x: 'Ha. No. They are criminals. There must be a copy somewhere…', then: ['sqr3'] },
    { id: 'sqr3', from: 'c1', delay: 4, x: 'OneDrive version history! Everything back from Tuesday. The Year 8 is crying (happy). Backups for the win 💾' },
    { id: 'sqp', from: 'c2', q: 'c_phish', at: [545, 940], x: 'Got an email from “ERGS lT Support” (with a lower-case L instead of an I 👀) saying my password expires today and to click here. Legit?',
      opts: [{ t: 'Phishing - look at the sender. Don’t click; report it.', right: true, xp: 30, then: ['sqp2'] }, { t: 'Click it quick before it expires', then: ['sqp3'] }] },
    { id: 'sqp2', from: 'c2', delay: 3, x: 'Reported to Mr Glass. He says 14 other people got it. 3 clicked. Not me 😌' },
    { id: 'sqp3', from: 'c2', delay: 3, x: 'Are you trying to get me hacked 😂 Fake address, fake urgency. Reported it.' },
    // The Insider
    { id: 'k1', from: 'k', after: 'n_packets', dark: true, ifNot: 'insider_ign', x: 'You’re fixing the network. Ever wonder how NullSec got ONTO it in the first place? The Boat Club. After dark. Come alone. - K',
      opts: [{ t: '🧙 Forward it to Mr Butler', set: { insider_told: 1 }, start: 'x_insider', then: ['k1b'] }, { t: '🌙 I’ll be there', set: { insider_told: 0 }, start: 'x_insider', then: ['k1p'] }, { t: '🚫 Ignore it', set: { insider_ign: 1 } }] },
    { id: 'k1b', from: 'mrb', delay: 4, x: 'Thank you for telling me. Go - hear them out. PIXEL will be with you and I am a teleport away. People who come forward deserve to be listened to.' },
    { id: 'k1p', from: 'pix', delay: 3, x: 'Going alone? Fine. I am recording everything. For safety. Not because I am nosy.' },
    { id: 'k2', from: 'k', flag: { f: 'insider_ign', v: 1 }, notStarted: 'x_insider', dark: true, nextDay: 'k1', x: 'Please. I didn’t mean for any of it to happen. I just need someone to tell me what to do. Boat Club, tonight. - K',
      opts: [{ t: '🌙 OK. I’ll come.', set: { insider_told: 0 }, start: 'x_insider', then: ['k1p'] }, { t: '🧙 Forward it to Mr Butler', set: { insider_told: 1 }, start: 'x_insider', then: ['k1b'] }] },
    { id: 'k3a', from: 'office', q: 'x_insider', flag: { f: 'insider_f', v: 0 }, at: [526, 640], x: 'Good morning. Thanks to a Year 13 pupil who came forward, every Wi-Fi key in the school has been changed. Please, please do not write passwords on Post-its.' },
    { id: 'k3b', from: 'kai', q: 'x_insider', flag: { f: 'insider_f', v: 0 }, delay: 90, x: 'Head of Year was actually decent about it. And Mr Glass asked me to join the Cyber Squad 😳 Thanks. For real.' },
    { id: 'k3c', from: 'kai', q: 'x_insider', flag: { f: 'insider_f', v: 1 }, delay: 60, x: 'Thanks for not saying anything. Still feel weird about it though.' },
    { id: 'k3d', from: 'nullsec', q: 'x_insider', flag: { f: 'insider_f', v: 1 }, dark: true, x: 'We know what you are hiding, Cadet. A secret is just data nobody has stolen YET. ☠️' },
    { id: 'kboss', from: 'kai', boss: true, flag: { f: 'insider_f', v: 0 }, fx: 'boss:0.85', x: 'Cyber Squad found a back door in THE GLITCH’s firewall - the one ROOT used. Opening it NOW. Its shield just dropped 15%. Go! 🚣' },
    { id: 'kboss2', from: 'kai', boss: true, flag: { f: 'insider_f', v: 1 }, fx: 'boss:0.92', x: 'I owe you. I’ve jammed NullSec’s relay with the old router logs - its shield is down 8%. Good luck.' },
    // ADA's broken broadcasts, at night, as the story goes on
    { id: 'ada1', from: 'ada', q: 'd_compress', dark: true, x: 'C▓det… the b▓ll tower… it was never just a bell. It’s a b▓ckup s▓gnal. K▓ep it ringing.' },
    { id: 'ada2', from: 'ada', q: 'w_software', dark: true, x: 'They c▓me in through th▓ air. The W▓-Fi. Somebody g▓ve them the k▓y. Not on purpose. N▓t on purpose.' },
    { id: 'ada3', from: 'ada', q: 'c_firewall', dark: true, x: 'R▓OT is not a p▓rson. R▓OT is a scr▓pt that tells people what they w▓nt to hear. D▓n’t believe it.' },
    { id: 'ada4', from: 'ada', q: 'j_green', dark: true, x: 'My c▓re is in the castl▓. Bring the squ▓d. Bring ev▓ryone. I am still h▓re.' },
    { id: 'ada5', from: 'ada', q: 'f_boss', delay: 30, x: 'Cadet. This is ADA - all of me. Thank you. Every bell, every screen, every door in this school is mine again. And yours.' },
    // NullSec, at night
    { id: 'ns1', from: 'nullsec', q: 'd_binary', dark: true, x: 'Cute. You fixed some labels. We own 1,024 more systems than you have fixed. ☠️' },
    { id: 'ns2', from: 'nullsec', q: 'n_cloud', dark: true, x: 'The cloud is just someone else’s computer, Cadet. Ours, mostly. ☠️' },
    { id: 'ns3', from: 'nullsec', q: 'j_cma', dark: true, x: 'Laws are for people who get caught. ☠️' },
    { id: 'ns4', from: 'nullsec', q: 'k_sort', dark: true, x: 'Sorting algorithms won’t sort THIS. Come to the castle, Cadet. If you dare. ☠️' },
    // Mr Butler
    { id: 'mb1', from: 'mrb', q: 'p_arrive', delay: 45, x: 'Welcome aboard, Cadet. The squad - {c0}, {c1}, {c2} and the rest - are posted round the school. Every one of them has a challenge for you. Find the green 🚩 names.' },
    { id: 'mb2', from: 'mrb', q: 'k_test', x: 'Every chapter done. All that is left is the castle. Rest up, Cadet - and bring the squad.' }];
})(window.BC = window.BC || {});
