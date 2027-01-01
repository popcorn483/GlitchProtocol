/* The Glitch Protocol (replica) — combat, from Byte City's: malware enemies, cyber-defence weapons, health bars, Malware-dex.
   In the replica the malware roams the school's grounds - the fields, lawns, woods and shore round the building - never inside
   it: the school, the teachers and the pupils are safe zones. Tougher malware lives further from the school.
   Every enemy is a real type of malware and every weapon is a real defence, so pupils learn
   CCEA Unit 1 cyber-security vocabulary while they fight. */
(function () {
  'use strict';
  var BC = window.BC = window.BC || {};

  // ---------------- data ----------------
  var TYPES = {
    virus: { name: 'Virus', hp: 40, dmg: 8, spd: 4.2, range: 1.9, cd: 1.1, xp: 10, size: 1, col: '#2ecc71', col2: '#ff3b3b', fly: 0,
      fact: 'A virus attaches itself to a host file or program. It only spreads when someone runs that file, e.g. opening an infected email attachment. SPECIAL: its bite infects you - you keep losing health for a few seconds. A security patch cures it.' },
    worm: { name: 'Worm', hp: 14, dmg: 4, spd: 6.4, range: 1.7, cd: 0.9, xp: 9, size: 0.85, col: '#8fe04a', col2: '#2b8c66', fly: 0, group: 2,
      fact: 'A worm is standalone malware that copies itself across a network on its own, with no host file and no user action. It can eat up bandwidth very quickly. SPECIAL: weak, but it copies itself every few seconds - and every time it bites you. Stamp them out fast.' },
    trojan: { name: 'Trojan', hp: 80, dmg: 14, spd: 3.7, range: 2.2, cd: 1.4, xp: 18, size: 1.2, col: '#c0392b', col2: '#feca57', fly: 0,
      fact: 'A Trojan horse pretends to be something useful or fun, like a free game, so you install it yourself. It then opens a backdoor to your computer. SPECIAL: disguised as a free gift; get close and it bursts open and lets out the viruses hidden inside.' },
    spyware: { name: 'Spyware', hp: 35, dmg: 7, spd: 5, range: 12, cd: 1.6, xp: 14, size: 0.9, col: '#222f3e', col2: '#48dbfb', fly: 3, ranged: 1,
      fact: 'Spyware secretly monitors you. Keyloggers record every key you press to steal usernames, passwords and bank details. SPECIAL: when it spots you it tells all the malware nearby where you are, and every hit steals your bits - then it runs off with them.' },
    adware: { name: 'Adware', hp: 30, dmg: 5, spd: 4.5, range: 11, cd: 1.8, xp: 10, size: 1, col: '#ff9ff3', col2: '#feca57', fly: 2, ranged: 1,
      fact: 'Adware floods you with unwanted pop-up adverts. Some adverts link to fake websites, so never click on them. Close them with the ✕ instead. SPECIAL: fires volleys of pop-ups; every one that lands opens an advert on your screen until you close it.' },
    ransomware: { name: 'Ransomware', hp: 220, dmg: 22, spd: 3.1, range: 2.8, cd: 2.0, xp: 45, size: 1.8, col: '#6d1b2a', col2: '#feca57', fly: 0, brute: 1,
      fact: 'Ransomware encrypts your files and demands payment for the key. The defence is regular, off-site backups. Paying does not guarantee you will get your files back. SPECIAL: every hit encrypts the weapon in your hand - switch to another until it unlocks.' },
    rootkit: { name: 'Rootkit', hp: 60, dmg: 12, spd: 5.2, range: 2, cd: 1.2, xp: 24, size: 1, col: '#5f27cd', col2: '#00d2d3', fly: 0, stealth: 1,
      fact: 'A rootkit hides deep in the operating system so antivirus software struggles to find it. It gives an attacker admin-level (root) control. SPECIAL: invisible until you are close, and it cloaks the malware round it too.' },
    botnet: { name: 'Botnet C&C', hp: 150, dmg: 9, spd: 0, range: 15, cd: 2.2, xp: 40, size: 1.5, col: '#576574', col2: '#ff3b3b', fly: 0, ranged: 1, node: 1,
      fact: 'A botnet is a network of infected “zombie” computers (bots) controlled by a command-and-control (C&C) server. It is often used for DDoS attacks. Take out the server and the bots stop.' },
    bot: { name: 'Zombie Bot', hp: 12, dmg: 4, spd: 7.5, range: 1.5, cd: 0.8, xp: 3, size: 0.5, col: '#8395a7', col2: '#ff3b3b', fly: 2.2, minion: 1,
      fact: 'Each bot is an ordinary infected computer, and its owner usually has no idea. Anti-malware software and updates stop your PC becoming one.' },
    megaware: { name: 'NotPetya', hp: 1500, dmg: 30, spd: 3.4, range: 4, cd: 1.6, xp: 500, size: 3, col: '#1e1e2e', col2: '#ff3b3b', fly: 0, brute: 1, boss: 1,
      fact: 'NotPetya (2017) looked like ransomware, but paying could never get the files back - it was built to destroy them. It spread through a hacked update to accounting software used across Ukraine and caused over $10 billion of damage worldwide, the costliest cyber attack in history. Defence: backups kept offline, and updates checked before they are trusted.' },
    // (v442) four more, each a real threat from the course and each the lead of its own infected areas (js/play.js): phishing on the
    //  shores, pharming out in the fields, a denial-of-service flood where the traffic is, and a brute-force cracker on the rugby pitches
    phisher: { name: 'Phishing Lure', hp: 46, dmg: 9, spd: 4.4, range: 13, cd: 2.4, xp: 16, size: 1.1, col: '#163a5c', col2: '#ffd166', fly: 1.5, ranged: 1,
      fact: 'Phishing is a fake email, text or message that pretends to come from someone you trust - a bank, a delivery firm, even school - to trick you into clicking a link or typing your password. Check who really sent it and never give a password through a link. SPECIAL: casts its line at you, and a bite reels you in.' },
    pharmer: { name: 'Pharming Scarecrow', hp: 70, dmg: 11, spd: 4.0, range: 2.1, cd: 1.3, xp: 18, size: 1.15, col: '#6b4f2a', col2: '#ff4d6d', fly: 0,
      fact: 'Pharming sends you to a fake website even when you type the right address - by malware on your computer or a poisoned DNS server. The fake site steals what you type into it. Check for https and the padlock, and that the address is exactly right. SPECIAL: its hit redirects you somewhere else.' },
    ddos: { name: 'DDoS Flood', hp: 64, dmg: 6, spd: 3.4, range: 3.2, cd: 0.6, xp: 15, size: 1.3, col: '#ff6a3d', col2: '#ffe0d0', fly: 0, swarm: 1,
      fact: 'A denial-of-service (DoS) attack floods a server with so much traffic that real users cannot get through. A distributed attack (DDoS) comes from thousands of computers at once - usually a botnet. Firewalls and traffic filtering keep the server up. SPECIAL: inside the flood you can barely move.' },
    brute: { name: 'Brute-Force Cracker', hp: 150, dmg: 10, spd: 3.6, range: 2.5, cd: 1.6, xp: 30, size: 1.45, col: '#5d6b7e', col2: '#ffd166', fly: 0, brute: 1,
      fact: 'A brute-force attack tries password after password - every word, every number - until one works. Long passwords, a mix of characters and accounts that lock after a few wrong tries stop it. SPECIAL: it never stops at one go - every swing is a run of three.' }
  };
  // (v442) each kind's icon, and what a whole area of it is called - shown on its name tag, on the map and as you walk in
  var NEST = { virus: ['🦠', 'Virus outbreak'], worm: ['🪱', 'Worm infestation'], trojan: ['🐴', 'Trojan drop'], spyware: ['👁️', 'Spy ring'], adware: ['📢', 'Pop-up plague'],
    ransomware: ['🔒', 'Ransomware gang'], rootkit: ['🕳️', 'Rootkit nest'], botnet: ['🛰️', 'Botnet'], bot: ['🤖', 'Botnet'], megaware: ['☠️', 'NotPetya'],
    phisher: ['🎣', 'Phishing waters'], pharmer: ['🌾', 'Pharming fields'], ddos: ['🌊', 'Traffic flood'], brute: ['🔨', 'Brute-force squad'] };
  Object.keys(TYPES).forEach(function (k) { TYPES[k].ic = (NEST[k] || ['🦠'])[0]; TYPES[k].nest = (NEST[k] || ['', TYPES[k].name])[1]; });
  // (v444) every piece of malware has the name of a real one of its kind - from the first PC virus to the botnets of the 2020s - and in
  //  each infected area one famous one from history is its mini boss: bigger, tougher, crowned, with its story when you delete it
  var KIND = { virus: 'Virus', worm: 'Worm', trojan: 'Trojan', spyware: 'Spyware', adware: 'Adware', ransomware: 'Ransomware', rootkit: 'Rootkit', botnet: 'Botnet server',
    bot: 'Botnet bot', megaware: 'Wiper', phisher: 'Phishing', pharmer: 'Pharming', ddos: 'DDoS', brute: 'Brute force' };
  var NAMES = {   // (v445: the best-known real ones of each kind first)
    virus: ['CIH', 'Michelangelo', 'Brain', 'Elk Cloner', 'Jerusalem', 'Stoned', 'Concept', 'Cascade'],
    worm: ['Blaster', 'Klez', 'Sobig', 'Bagle', 'Netsky', 'Welchia', 'Creeper', 'Samy', 'Koobface'],
    trojan: ['SpyEye', 'Gameover ZeuS', 'TrickBot', 'Back Orifice', 'Sub7', 'NetBus', 'Poison Ivy', 'DarkComet'],
    spyware: ['Pegasus', 'Flame', 'FinFisher', 'CoolWebSearch', 'DarkHotel', 'Agent Tesla'],
    adware: ['BonziBuddy', 'Fireball', 'Superfish', 'Gator', 'Zango', 'Hotbar'],
    ransomware: ['Petya', 'Locky', 'Ryuk', 'REvil', 'Bad Rabbit', 'LockBit', 'Conti', 'Maze', 'TeslaCrypt', 'GandCrab', 'AIDS Trojan'],
    rootkit: ['ZeroAccess', 'Alureon', 'Necurs', 'Hacker Defender', 'LoJax', 'Rustock'],
    botnet: ['Cutwail', 'Srizbi', 'Grum', 'Kelihos', 'Bredolab', 'Mariposa', 'Waledac'],
    phisher: ['Emotet', 'Dridex', 'QakBot', 'IcedID', 'FormBook', 'LokiBot'],
    pharmer: ['DNSChanger', 'Zlob', 'Qhost', 'GhostDNS', 'Roaming Mantis', 'DNSpionage', 'Sea Turtle'],
    ddos: ['Trinoo', 'Tribe Flood Network', 'Stacheldraht', 'LOIC', 'Gafgyt', 'Mozi', 'Meris'],
    brute: ['Morto', 'Hajime', 'FritzFrog', 'Lemon Duck', 'XorDDoS', 'Kaiji'] };
  // the famous ones - the best-known malware in history, one in each infected area: [name, year, the kind it fights as, what it was, its
  //  story, what it says]
  var FAMOUS = {
    'Front Lawns': ['Melissa', 1999, 'virus', 'macro virus', 'Melissa (1999) hid in a Word document. Opening it made Outlook send the document on to the first 50 people in your address book, and email servers at more than 300 organisations - Microsoft among them - were overloaded or shut down.', ['Here is that document you asked for... do not show anyone else ;-)', 'Open me. Then I will email all your friends.']],
    'Lower Lawns': ['Sasser', 2004, 'worm', 'worm', 'Sasser (2004) spread by itself through a flaw in Windows and made computers crash and restart over and over. Delta Air Lines cancelled flights and the UK coastguard lost its electronic maps for hours. Its author was an 18-year-old German student.', ['Your computer will restart in 60 seconds.', 'Restarting... restarting... restarting...']],
    'West Lawn': ['Zeus', 2007, 'trojan', 'banking Trojan', 'Zeus (2007) was a Trojan that watched for you visiting your bank and recorded the keys you pressed to steal your login. It infected millions of computers, and when its code leaked in 2011 criminals built dozens of copies.', ['Type your bank password. I am listening.', 'Every key you press... I press it too.']],
    'The Drive': ['SQL Slammer', 2003, 'ddos', 'worm - the fastest ever', 'SQL Slammer (2003) was only 376 bytes - shorter than this paragraph - yet it infected about 75,000 servers in 10 minutes. Its flood of traffic slowed the whole internet, stopped cash machines and cancelled flights.', ['376 bytes. That is all I need.', 'Ten minutes. That is all I need.']],
    'Bus Drop-off': ['Code Red', 2001, 'ddos', 'worm - flooded the White House website', 'Code Red (2001) infected more than 359,000 web servers in under 14 hours. Every copy was set to flood the White House website at the same time - it only escaped by changing its address in time.', ['HELLO! Welcome to http://www.worm.com!', 'Day 20 of the month: everybody flood the White House!']],
    'Lough Shore Lawns': ['Morris Worm', 1988, 'worm', 'worm', 'The Morris Worm (1988) was one of the first worms on the internet. A bug made it copy itself far too often, and about 6,000 of the 60,000 computers then online were hit. Its author was the first person convicted under the USA\'s computer misuse law.', ['I was only trying to measure the internet!', 'Did I copy myself again? Oops.']],
    'Boat Club Shore': ['ILOVEYOU', 2000, 'phisher', 'email worm - a phishing lure', 'ILOVEYOU (2000) arrived as an email with a "love letter" attached. Opening it sent the worm on to everyone in your address book, and it infected over ten million computers.', ['Kindly check the attached LOVELETTER coming from me.', 'Go on. Open it. Someone loves you!']],
    'Eisenhower Fields': ['MyDoom', 2004, 'worm', 'email worm', 'MyDoom (2004) is the fastest-spreading email worm ever - a record still not beaten. The computers it infected sent out more copies of it and were then used for a DDoS attack on a company\'s website.', ['I am just doing my job, nothing personal, sorry.', 'Check your inbox. All of it.']],
    'The Top Field': ['Storm Worm', 2007, 'trojan', 'Trojan and botnet', 'The Storm Worm (2007) came in emails headed "230 dead as storm batters Europe". Opening the attachment added your PC to a botnet of perhaps millions of computers that sent out over a billion more infected emails.', ['230 dead as storm batters Europe. Read more!', 'Breaking news! Open the video!']],
    'The Back Field': ['Nimda', 2001, 'virus', 'virus and worm', 'Nimda (2001) - "admin" spelled backwards - spread several ways at once: email, shared network drives, websites and web servers. Within 22 minutes it was the most widespread virus on the internet.', ['admin, backwards. Nimda.', 'Email, websites, shared drives... I use them all.']],
    'Rugby Pitches': ['Conficker', 2008, 'brute', 'worm - password guesser', 'Conficker (2008) was a worm that guessed administrator passwords from a list of common ones - a dictionary attack - and spread on USB sticks. It infected millions of PCs in over 190 countries.', ['password? Password1? admin?', 'Your password is on my list. It is always on my list.']],
    'Shore Meadow': ['CryptoLocker', 2013, 'ransomware', 'ransomware', 'CryptoLocker (2013) arrived in emails and through a botnet, locked people\'s files and demanded payment in Bitcoin. It made around $3 million before police took down its botnet in Operation Tovar (2014) and got hold of the keys to unlock the files.', ['Your personal files are encrypted!', 'Pay in Bitcoin. The clock is ticking.']],
    'Castle Road Meadow': ['WannaCry', 2017, 'ransomware', 'ransomware worm', 'WannaCry (2017) was ransomware that spread by itself through a Windows flaw to over 200,000 computers in 150 countries, hitting the NHS. A British researcher, Marcus Hutchins, found its "kill switch".', ['Ooops, your files have been encrypted!', 'Patch? What patch?']],
    '1st XV Pitch': ['Mirai', 2016, 'botnet', 'IoT botnet', 'Mirai (2016) took over cameras and routers still using their factory-default passwords, and used them to flood Dyn - knocking Twitter, Netflix and Spotify offline for millions of people.', ['Still using admin / admin? Thanks!', 'Every camera is mine now.']],
    'Castle Shore': ['Stuxnet', 2010, 'rootkit', 'worm and rootkit - a cyber weapon', 'Stuxnet (2010) was the first known cyber weapon. It spread on USB sticks, hid with a rootkit, and secretly damaged centrifuges at an Iranian nuclear plant while showing normal readings.', ['Everything looks normal. Trust the readings.', 'Plug in that USB stick. Go on.']] };
  var TOP = { virus: 1.65, worm: 1.0, trojan: 2.0, spyware: 1.05, adware: 1.9, ransomware: 3.3, rootkit: 1.9, botnet: 4.6, phisher: 1.3, pharmer: 2.6, ddos: 2.6, brute: 2.45 };   // (each kind's height, for the crown)
  function crownY(e) { return (e.t.fly ? e.y - e.t.fly : e.y) + ((TOP[e.type] || 2) + (e.t.fly || 0) + 0.25) * (e.t.size / TYPES[e.type].size); }   // (where a mini boss's crown sits)
  function hashS(t) { var h = 0; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return Math.abs(h); }
  function nameFor(type, k) { var L = NAMES[type]; return L ? L[k % L.length] : (TYPES[type] || {}).name; }
  var MT = {};   // (a mini boss's kind: its own copy of the type, half as big again, tougher and worth more)
  function miniType(type) { if (MT[type]) return MT[type]; var b = TYPES[type], m = {}; for (var k in b) m[k] = b[k];
    m.size = b.size * 1.5; m.range = b.range * (b.ranged ? 1 : 1.25); m.xp = b.xp * 6; m.spd = b.spd * 0.9; m.mini = 1; return (MT[type] = m); }
  // (v481) the weapons come with your level - each a step up from the one before, and each its own way of fighting: the blade and the
  //  blaster from the start, the scanner at level 3, the launcher at 5, the hammer at 7, the cannon at 10. Bits go on upgrading them
  //  (five stars, +15% each) and on the Mod Shop. Damage grows with your level too, at about the rate the malware's health does, so a
  //  fight in an area at your level stays a fair fight all the way through.
  var WEAPONS = [
    { id: 'sword', name: 'Debug Blade', icon: '🗡️', kind: 'melee', dmg: 18, cd: 0.34, range: 3.2, need: 1, col: '#48dbfb',
      learn: 'Debugging means finding and fixing errors in code. A quick slash close up - it catches everything in front of you.' },
    { id: 'blaster', name: 'Packet Blaster', icon: '🔫', kind: 'shot', dmg: 10, cd: 0.2, range: 32, need: 1, col: '#39ff9e',
      learn: 'Data travels as packets. Fire them fast at range. Hold to auto-fire.' },
    { id: 'scanner', name: 'Antivirus Scanner', icon: '🛡️', kind: 'beam', dmg: 70, cd: 0, range: 20, need: 3, col: '#00d2d3',
      learn: 'Antivirus software scans files and compares them with signatures of known malware. Hold the beam on it - it also reveals hidden rootkits.' },
    { id: 'launcher', name: 'Firewall Launcher', icon: '🔥', kind: 'lob', dmg: 75, cd: 0.95, range: 28, need: 5, col: '#ff9f43',
      learn: 'A firewall checks incoming and outgoing traffic against rules and blocks anything suspicious. Its shells burst over everything round where they land.' },
    { id: 'hammer', name: 'Quarantine Hammer', icon: '🔨', kind: 'slam', dmg: 120, cd: 1.2, range: 4.6, need: 7, col: '#feca57',
      learn: 'Antivirus software quarantines infected files by isolating them so they can’t run. The slam stuns everything round you.' },
    { id: 'cannon', name: 'Encryption Cannon', icon: '🔐', kind: 'pierce', dmg: 190, cd: 1.4, range: 42, need: 10, col: '#ff4dd2',
      learn: 'Encryption scrambles data with a key so stolen data is useless. The shot pierces through every enemy in a line.' }
  ];
  var OLDCOST = { scanner: 400, launcher: 900, hammer: 1600, cannon: 2600 };   // (what they cost to buy, before v481 - given back to whoever bought one)
  var WBY = {}; WEAPONS.forEach(function (w, i) { w.slot = i + 1; WBY[w.id] = w; });
  // Malware only roams the open countryside between the districts. Every district, teacher, citizen and
  // ICT station is a safe zone. Tougher malware lives further from the Academy.
  var WEDGES = [
    { a: -0.49, name: 'Castle Lane Meadows', off: 0 }, { a: 0.52, name: 'South Lawns', off: 1 }, { a: 1.55, name: 'Lough Shore Woods', off: 3 },
    { a: 2.6, name: 'Astro Fields', off: 4 }, { a: -2.6, name: 'Castle Shore', off: 5 }, { a: -1.53, name: 'Eisenhower Fields', off: 2 }
  ];
  // (v181) what the malware says when you are near - each kind in character, now and then, in a speech bubble
  var QUIPS = {
    virus: ['Achoo! Sorry. Not sorry.', 'Open me! I’m a birthday card!', 'I’m going viral!', '*cough* *cough* .exe', 'Your antivirus expired in 2019. I checked.', 'I’m not a virus. I’m an unscheduled feature.'],
    worm: ['Copy, paste, repeat!', 'Met my brothers? And THEIR brothers?', 'No attachments needed!', 'Wiggle wiggle, bandwidth!', 'Ctrl+C. Ctrl+V. That’s it. That’s the whole plan.'],
    trojan: ['Totally not a horse.', 'FREE GAME! Definitely safe!', 'Neigh-ver trust free stuff.', 'I’m a present! Let me in!'],
    spyware: ['I saw that.', 'Nice password. “password123”? Classic.', 'Just taking a few notes…', 'Smile! You’re on keylogger.', 'You have 47 tabs open. Bold.', 'I’ve read your search history. I have questions.'],
    adware: ['FREE HOVERBOARD!!!', 'Download more RAM!', 'You are the 1,000,000th visitor!', 'Hot new ringtones near you!', 'Click here! No, HERE!', 'Your PC is SLOW! Buy me!', 'Congratulations! You won… an advert!'],
    ransomware: ['Pay 3 merit points or the homework gets it!', 'Your files are mine now!', 'No backups? Ha!', 'Cash, cards or Year 7 homework.', 'Your files are encrypted. Your coursework was already a mess, to be fair.'],
    rootkit: ['You can’t see me…', 'I’m basically admin now.', 'Shhh. I live here now.', 'Root access? Don’t mind if I do.', 'I’ve been here since the last update. Nobody reads the changelog.'],
    botnet: ['Zombies, assemble!', 'DDoS o’clock!', 'All bots to the canteen!'],
    bot: ['Braaains… I mean, bandwidth.', 'Must… send… spam…', 'beep boop (evil)'],
    phisher: ['Dear Valued Customer…', 'Your account has been suspended! Click here!', 'Just confirm your password. Totally normal.', 'Hi, it’s the bank. Definitely the bank.', 'Your parcel is waiting! Pay £1.99 here.'],
    pharmer: ['Lovely weather for a redirect.', 'This IS the real website. Honest.', 'Don’t look at the address bar.', 'Padlock? Who needs a padlock?', 'All roads lead to my fake login page.'],
    ddos: ['REQUEST REQUEST REQUEST', 'Traffic jam! Nobody gets through!', 'Server busy. Forever.', 'We are legion. And laggy.'],
    brute: ['1234? 12345? 123456?', 'password? Password? PASSWORD?', 'qwerty… no… qwerty1?', 'I have all day. And every word in the dictionary.'],
    megaware: ['Pay $300? Go on. You still will not get your files back.', 'One software update. That is all it took.', 'I am not ransomware. I only look like it.']
  };
  function typesFor(l) { return l <= 4 ? ['virus', 'adware', 'worm'] : l <= 8 ? ['worm', 'trojan', 'spyware', 'virus'] : l <= 12 ? ['trojan', 'spyware', 'botnet', 'rootkit'] : ['ransomware', 'rootkit', 'botnet', 'spyware']; }
  var A = null;   // API from game.js
  var enemies = [], shots = [], floaters = [], pops = [];
  var atk = { cd: 0, held: false, swing: 0, dir: [0, 1], target: null, beam: null, lock: 0, regenT: 0, inv: 0, dead: 0, hurt: 0 };
  var bossOn = null;
  var cv = null, cx2 = null, hpEl = null, hpT = null, bar = null;
  var uid = 0;

  function G() { return A.G(); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(l) { return l[Math.floor(Math.random() * l.length)]; }
  var HXC = {}; function hx(h) { return HXC[h] || (HXC[h] = BC.hex(h)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function plv() { return A.level(); }
  function maxHp() { return 100 + 15 * (plv() - 1); }
  function wlv(id) { var g = G(); return (g.wlv && g.wlv[id]) || 1; }
  function wdmg(w) { return w.dmg * (1 + 0.15 * (wlv(w.id) - 1)) * (1 + 0.2 * (plv() - 1)); }   // (v481: your level counts - +20% a level, as the malware's health grows 30% a level and your weapons get better)
  function ensure() {
    var g = G(); if (!g) return;
    if (!g.weapons) g.weapons = { sword: 1, blaster: 1 };
    if (!g.wlv) g.wlv = {};
    if (!g.wpnV2) { g.wpnV2 = 1; var back = 0; Object.keys(OLDCOST).forEach(function (k) { if (g.weapons[k]) back += OLDCOST[k]; });   // (v481: weapons are earned now, not bought - what was spent on them comes back)
      if (back) { g.bits = (g.bits || 0) + back; setTimeout(function () { A.toast('🛠️ <b>Weapons now come with your level</b><small>The ' + back + ' bits you spent on them are back - spend them on upgrades in the Armoury (B).</small>', 8000); }, 2500); } }
    var lvNow = plv(); WEAPONS.forEach(function (w) { if (!g.weapons[w.id] && lvNow >= w.need) { g.weapons[w.id] = 1;
      if (A.mode && A.mode() !== 'off') { A.banner(w.icon + ' New weapon: ' + w.name, 'Level ' + w.need + ' · press <b>' + w.slot + '</b> or tap it on the hotbar<small>' + w.learn + '</small>', w.col); A.Audio.play('quest'); }
      setTimeout(renderHotbar, 0); } });
    if (!g.wpn || !g.weapons[g.wpn]) g.wpn = 'sword';
    if (!g.dex) g.dex = {};
    if (g.hp === undefined || g.hp > maxHp()) g.hp = maxHp();
    if (g.hp <= 0) g.hp = maxHp();
  }

  // ---------------- spawning ----------------
  var SAFE_NPC = 22;
  function inTown(x, z, m) { return A.W.inside(x, z, m || 0); }   // (in or beside a building: safe)
  function nearPeople(x, z, r) { var ps = A.people(); for (var i = 0; i < ps.length; i++) if (Math.abs(ps[i].x - x) < r && Math.abs(ps[i].z - z) < r && Math.hypot(ps[i].x - x, ps[i].z - z) < r) return true; return false; }
  // ---- weapons away (v236): in the school and around pupils the weapon is put away - not drawn, the arm at the side, nothing
  //  fires - and comes back out in the open. (Malware keeps out of the buildings and away from people anyway: js/combat.js
  //  spawning and chasing, so this never leaves you without a weapon in a fight.) Indoors: within the buildings' footprint, or
  //  under one of their floors or roofs (the canopies and the deck over the courtyard too); pupils: anyone about the school -
  //  the pupils walking the corridors and grounds and sitting at lunch, the teachers - within 8 m on your level, 10 m to draw again.
  var HOL = { on: false, why: '', want: '', wt: 0, chk: 0, told: 0, warn: 0 };
  function indoorsAt(p) {
    if (A.W.inside(p.x, p.z, 0) && p.y < 13) return true;
    var RP = BC.replica; if (!RP || !RP.nearAll || !RP.W || !RP.W.cols) return false;
    return RP.nearAll(p.x, p.z, 0.1).some(function (c) { if ((c.kind !== 3 && c.kind !== 4) || c.off || c.y0 < p.y + 2.2 || c.y0 > p.y + 9) return false;
      var l = RP.W.cols.local(c, p.x, p.z); return Math.abs(l[0]) < c.hw && Math.abs(l[1]) < c.hd; });
  }
  function pupilsNear(p, r) {
    function near(q) { return q && Math.abs(q.x - p.x) < r && Math.abs(q.z - p.z) < r && Math.abs((q.y || 0) - p.y) < 3 && Math.hypot(q.x - p.x, q.z - p.z) < r; }
    // (v304: only people who are really there - not the players and spectators of a game that is off while malware is about the
    //  pitch, nor anyone js/day.js has sent home; not the story's objects or THE GLITCH, nor a character not about just now)
    var L = BC.life && BC.life.list ? BC.life.list() : [];
    for (var i = 0; i < L.length; i++) if (!L[i].hide && !L[i].zh && near(L[i])) return true;
    var N = A.people ? A.people() : [], vis = BC.game && BC.game.npcVisible;
    for (var j = 0; j < N.length; j++) { var n = N[j]; if (n.kind === 'robot' || n.kind === 'boss' || n.object || n.hidden || (vis && !vis(n))) continue; if (near(n)) return true; }
    return false;
  }
  function holsterTick(dt) {
    var p = A.player; if (!p) return;
    if ((HOL.chk -= dt) <= 0) { HOL.chk = 0.15;
      HOL.want = p.fly ? '' : (BC.Pastimes && BC.Pastimes.hands && BC.Pastimes.hands()) ? 'hands' : indoorsAt(p) ? 'school' : pupilsNear(p, HOL.on && HOL.why === 'pupils' ? 10 : 8) ? 'pupils' : ''; }   // (v483 'hands': a rod, a detector, a camera or litter in them)
    var want = !!HOL.want;
    if (want === HOL.on && (!want || HOL.why === HOL.want)) { HOL.wt = 0; return; }
    if (want && HOL.on) { HOL.why = HOL.want; renderAway(); return; }   // (still away: only the reason changed)
    if ((HOL.wt += dt) < 0.3) return;                                    // (a moment's grace, so a doorway or a passing pupil does not flicker it)
    HOL.on = want; HOL.why = HOL.want; HOL.wt = 0; atk.held = false; atk.swing = 0; atk.beam = null;
    // (v475: quietly - no message and no click; the hotbar just dims while it is away)
    renderAway();
  }
  function renderAway() {
    var hb = document.getElementById('hotbar'); if (hb) hb.classList.toggle('away', HOL.on); document.body.classList.toggle('wpn-away', HOL.on);
    var nm = document.getElementById('hbName'), g = G();
    if (nm && g && WBY[g.wpn]) nm.textContent = WBY[g.wpn].name;
  }
  function wet(x, z, m) { return A.W.inLough(x, z) || A.W.waterDist(x, z) < (m || 1.5); }   // (no malware in the river or the lough)
  function onRoad(x, z, m) { return A.W.nearRoad ? A.W.nearRoad(x, z, m) : false; }
  function freeSpot(x, z, r) {
    if (A.W.inLough(x, z) || A.W.waterDist(x, z) < 8 || inTown(x, z, 12) || nearPeople(x, z, SAFE_NPC + 4)) return false;
    return clearOf(x, z, r);
  }
  // (v225) nothing built within r of the spot at the ground's own height there - the old test asked for anything standing above the
  //  school's Level 00, so down by Castle Lane (23 m lower) every house passed as open ground and malware spawned inside them
  function clearOf(x, z, r) {
    var cs = A.W.near(x, z), g = A.W.groundAt(x, z);
    for (var i = 0; i < cs.length; i++) { var c = cs[i]; if (x + r > c.x0 && x - r < c.x1 && z + r > c.z0 && z - r < c.z1 && c.top > g + 0.6 && (c.bottom == null || c.bottom < g + 2.5)) return false; }
    return true;
  }
  // (v311) open ground: well clear of anything built - houses, sheds, the pavilion, walls and fences (7 m), the school (14 m) - off the
  //  roads and paths, out of the trees, away from the water and from people. Where malware is put down, and where it wanders to
  function openAt(x, z, m) { m = m == null ? 1 : m; var W2 = A.W;
    if (W2.inLough(x, z) || W2.waterDist(x, z) < 6 * m || inTown(x, z, 14 * m) || onRoad(x, z, 2.5 * m)) return false;
    if (W2.builtNear && W2.builtNear(x, z, 7 * m)) return false; if (W2.treeNear && W2.treeNear(x, z, 2.2 * m)) return false;
    var g = W2.groundAt(x, z); if (Math.abs(W2.groundAt(x + 2, z) - g) > 0.9 || Math.abs(W2.groundAt(x, z + 2) - g) > 0.9) return false;
    return clearOf(x, z, 1.2); }
  function zonePoint(zone) {
    // (v311) well inside the area - within 85% of its ring - on open ground, out of the way of people; only if there is nowhere like
    //  that, anywhere free in it
    for (var k = 0; k < 90; k++) { var a1 = rnd(0, 6.283), r1 = zone.r1 * 0.85 * Math.sqrt(Math.random()), x1 = zone.cx + Math.sin(a1) * r1, z1 = zone.cz + Math.cos(a1) * r1;
      if (openAt(x1, z1) && !nearPeople(x1, z1, SAFE_NPC + 4)) return [x1, z1]; }
    for (var k2 = 0; k2 < 40; k2++) {
      var x, z;
      var a2 = rnd(0, 6.283), r2 = zone.r1 * Math.sqrt(Math.random()); x = zone.cx + Math.sin(a2) * r2; z = zone.cz + Math.cos(a2) * r2;
      if (freeSpot(x, z, 1.2)) return [x, z];
    }
    return null;
  }
  function make(type, lvl, x, z, zone) {
    var t = TYPES[type], m = 1 + 0.3 * (lvl - 1);
    var e = { id: ++uid, type: type, t: t, lvl: lvl, x: x, y: A.W.groundAt(x, z), z: z, hx: x, hz: z, vy: 0, vx: 0, vz: 0, ry: Math.random() * 6.28, onGround: true,
      hp: t.hp * m, max: t.hp * m, dmg: t.dmg * (1 + 0.18 * (lvl - 1)), cd: rnd(0.5, 1.5), state: 'idle', wind: 0, flash: 0, stun: 0, alive: true, zone: zone,
      seed: Math.random() * 100, wander: [x, z], wanderT: 0, seen: false, hidden: !!t.stealth, reveal: 0, disguised: type === 'trojan', trail: [],
      nm: t.boss ? t.name : nameFor(type, Math.floor(Math.random() * 97)) };
    if (t.fly) e.y = A.W.groundAt(x, z) + t.fly;
    enemies.push(e); return e;
  }
  // (v195) the worm's special: it copies itself - every few seconds while it is after you, and whenever it bites - up to a limit
  // (v243) what each kind shouts when it spots you
  var BARK = { virus: ['Open me! 📎', 'Run me.exe!', 'Achoo! 🤧', 'Just one click…'], worm: ['We are many!', 'Ctrl+C…', 'Spreading! 🪱', 'Copy that!'], trojan: ['FREE GAME!! 🎁', 'Totally safe!', 'Install me!', 'Trust me!'],
    adware: ['CLICK HERE!!', 'YOU WON A PRIZE!', 'Limited offer!!', '50% OFF!!'], ransomware: ['PAY UP 💰', 'Nice files. Mine now.', 'Got backups? 😈'], rootkit: ['…', 'You never saw me.', '*hides*'],
    bot: ['beep.', 'obey.'], botnet: ['DDoS INCOMING', 'All bots: attack!'], megaware: ['Your files are gone.'], phisher: ['URGENT! 📧', 'Verify your account!', 'You won! Click! 🎣'],
    pharmer: ['This way! ➡️', 'Totally the real site!', 'Log in here!'], ddos: ['FLOOD! 🌊', 'Too many requests!', 'Server down!'], brute: ['0000? 1111?', 'Guessing… 🔑', 'Let me in!'] };
  function bark(e) { if (e.type === 'spyware' || (atk.barkT && T() - atk.barkT < 4) || Math.random() < 0.35) return; var L = BARK[e.type]; if (!L) return; atk.barkT = T(); floater(e.x, e.y + 1.9 * e.t.size, e.z, pick(L), e.t.col2, 1); }
  function copyWorm(e) {
    var near = 0, all = 0; enemies.forEach(function (o) { if (!o.alive || o.type !== 'worm') return; all++; if (Math.hypot(o.x - e.x, o.z - e.z) < 30) near++; });
    if (near >= 9 || all >= 32) return null;
    var a = Math.random() * 6.283, c = make('worm', e.lvl, e.x + Math.cos(a) * 1.2, e.z + Math.sin(a) * 1.2, e.zone); c.copy = true; c.nm = e.nm; c.state = 'chase'; c.vx = Math.cos(a) * 4; c.vz = Math.sin(a) * 4;
    floater(e.x, e.y + 1.5, e.z, 'Ctrl+C Ctrl+V!', '#8fe04a', 0.9); A.Audio.play('click');
    for (var i = 0; i < 12; i++) { var b = Math.random() * 6.283, v = rnd(1.5, 4); A.FX.spawn({ x: e.x, y: e.y + 0.5, z: e.z, vx: Math.cos(b) * v, vy: rnd(1, 4), vz: Math.sin(b) * v, g: 8, life: rnd(0.3, 0.6), size: rnd(0.12, 0.25), a: 0.9, col: [0.55, 0.9, 0.3], glow: 1, drag: 2 }); }
    if (!atk.wormTold) { atk.wormTold = 1; A.toast('🪱 The worm <b>copied itself</b>! Worms spread on their own across a network. Delete them before they multiply.'); }
    return c;
  }
  function spawnIn(zone, type) {
    var p = zonePoint(zone); if (!p) return;
    var lvl = zone.lvl + Math.floor(Math.random() * 3) - 1; lvl = Math.max(1, lvl);
    var nk = hashS(zone.id + type) + (zone.nk2 = (zone.nk2 || 0) + 1), nm = nameFor(type, nk);   // (the same names in the same area every time)
    if (type === 'botnet') {
      var node = make('botnet', lvl, p[0], p[1], zone); node.bots = []; node.nm = nm;
      for (var i = 0; i < 5; i++) { var bx = p[0] + Math.cos(i) * 3, bz = p[1] + Math.sin(i) * 3; if (!clearOf(bx, bz, 0.6)) { bx = p[0]; bz = p[1]; }   // (never inside a wall: at its server instead)
        var b = make('bot', lvl, bx, bz, zone); b.node = node; b.orb = i / 5 * 6.283; b.nm = nm + ' bot'; node.bots.push(b); }
    } else if (type === 'worm') {
      for (var j = 0; j < (TYPES.worm.group || 1); j++) make('worm', lvl, p[0] + rnd(-2, 2), p[1] + rnd(-2, 2), zone).nm = nm;
    } else make(type, lvl, p[0], p[1], zone).nm = nm;
  }
  // the area's mini boss: a famous one from history, of a kind that lives there
  function spawnMini(zone, at) { var F = FAMOUS[zone.id]; if (!F) return null; var p = at || zonePoint(zone); if (!p) return null;
    var type = F[2], lvl = zone.lvl + 1, e = make(type, lvl, p[0], p[1], zone), mt = miniType(type), k = 1 + 0.3 * (lvl - 1);
    e.t = mt; e.mini = { nm: F[0], yr: F[1], kind: F[3], fact: F[4], say: F[5] }; e.nm = F[0];
    e.hp = e.max = Math.max(50, TYPES[type].hp) * k * 4; e.dmg = TYPES[type].dmg * (1 + 0.18 * (lvl - 1)) * 1.35; if (mt.fly) e.y = A.W.groundAt(e.x, e.z) + mt.fly;
    if (type === 'botnet') { e.bots = []; for (var i = 0; i < 8; i++) { var bx = p[0] + Math.cos(i * 0.785) * 4, bz = p[1] + Math.sin(i * 0.785) * 4; if (!clearOf(bx, bz, 0.6)) { bx = p[0]; bz = p[1]; }
      var b = make('bot', lvl, bx, bz, zone); b.node = e; b.orb = i * 0.785; b.nm = F[0] + ' bot'; e.bots.push(b); } }
    return e; }
  // (v446) the threat scan at the area's network node: the famous one appears a little way off, coming for you
  function summon(id) { var z = zones.filter(function (q) { return q.id === id; })[0]; if (!z || !z.awaitBoss || !z.fam || zoneBoss(z)) return null;
    var p = A.player, n = z.node || { x: z.cx, z: z.cz }, at = null;
    for (var k = 0; k < 60 && !at; k++) { var a = Math.atan2(z.cx - n.x, z.cz - n.z) + rnd(-1.2, 1.2), r = rnd(7, 11), x = n.x + Math.sin(a) * r, zz = n.z + Math.cos(a) * r;
      if (openAt(x, zz, 0.6) && Math.hypot(x - z.cx, zz - z.cz) < z.r1 + 6) at = [x, zz]; }
    var e = spawnMini(z, at || null); if (!e) return null; e.state = 'chase'; e.mini.met = 1;
    for (var i = 0; i < 60; i++) { var b = Math.random() * 6.283, v = rnd(2, 10); A.FX.spawn({ x: e.x, y: e.y + 1, z: e.z, vx: Math.cos(b) * v, vy: rnd(2, 10), vz: Math.sin(b) * v, g: 10, life: rnd(0.6, 1.3), size: rnd(0.1, 0.25), grow: -0.4, a: 1, col: i % 2 ? hx(z.col) : [1, 0.82, 0.25], glow: 1, drag: 1 }); }
    A.burst(e.x, e.y + 1, e.z, 60); A.Audio.play('glitch'); A.shake(0.4);
    A.banner('👑 ' + e.mini.nm + ' (' + e.mini.yr + ') appears!', 'The threat scan has drawn it out - a famous ' + e.mini.kind + '<small>Delete it to clear ' + z.name + ' for good.</small>', '#ff3b3b');
    return e; }
  // (v447) each area's suggested level - the level you should be to take it on, its famous mini boss included - and how that
  //  compares with yours, in the same colours as the level on malware name tags: red too tough for now, orange tough, yellow about
  //  right, green easy, grey very easy
  function sugOf(z) { var lv = z && (z.sug || z.lvl) || 1, me = plv(), d = lv - me;
    var r = d >= 4 ? ['#ff4d4d', 'Too tough for now', 'level up in easier areas first'] : d >= 2 ? ['#ff9f43', 'Tough', 'you may need to retreat and heal'] : d >= -2 ? ['#feca57', 'About right', 'a fair fight'] : d >= -6 ? ['#39ff9e', 'Easy', 'you are ahead of it'] : ['#9aa4b8', 'Very easy', 'you are well ahead of it'];
    return { lv: lv, me: me, d: d, c: r[0], w: r[1], tip: r[2] }; }
  function zoneBoss(z) { for (var i = 0; i < enemies.length; i++) { var e = enemies[i]; if (e.alive && e.mini && e.zone === z) return e; } return null; }
  var zones = [];
  // (v442) every infected area has its own colour - the zone's colour in js/zones.js, the one on its chip at the top of the screen -
  //  and its malware wears it: a pool of it under each one, its name tag, the ring round the area, the cracks in its ground, the map
  var ZPAL = ['#4cd964', '#ff6fd8', '#ff9f1a', '#1ec8ff', '#ffd60a', '#4f7dff', '#ff2d55', '#2de0c0', '#b07cff', '#ff8c42', '#a3e635', '#e8a33d'];
  function zoneCol(w, i) { if (w.col) return w.col; var L = BC.zones && BC.zones.list || []; for (var k = 0; k < L.length; k++) if (L[k].out && L[k].inf && L[k].inf.indexOf(w.name) >= 0 && L[k].acol) return L[k].acol; return ZPAL[i % ZPAL.length]; }
  function zrgb(z) { if (!z) return null; return z._rgb || (z._rgb = hx(z.col)); }
  // what an area holds: each kind and how many are left, the lead kind first - for the name tags, the map and the toast as you walk in
  function zoneMix(z) { var M = {}, L = [];
    enemies.forEach(function (e) { if (e.zone !== z || !e.alive || e.t.minion) return; (M[e.type] = M[e.type] || { type: e.type, n: 0 }).n++; });
    Object.keys(M).forEach(function (k) { var t = TYPES[k]; L.push({ type: k, n: M[k].n, ic: t.ic, name: t.name }); });
    L.sort(function (a, b) { return (b.type === z.lead) - (a.type === z.lead) || b.n - a.n; }); return L; }
  function setup() {
    enemies = []; zones = [];
    var lvlMode = A.malware(); if (lvlMode === 'off') return;
    var g0 = G() || {}; g0.cleared = g0.cleared || {}; g0.zkills = g0.zkills || {};
    // (each area holds a fixed nest of malware - more on Normal, more in the big areas and the tougher ones. What you delete stays
    //  deleted (counted in your save); delete it all and the area is cleared for good - nothing comes back)
    (A.W.zones || []).forEach(function (w) { var n = (lvlMode === 'normal' ? 7 : 4) + (w.big ? 3 : 0) + Math.floor(w.lvl / 4);
      var tl = w.types || typesFor(w.lvl);
      zones.push({ id: w.name, name: w.name, cx: w.x, cz: w.z, r0: 0, r1: w.r, lvl: w.lvl, types: tl, n: n, boss: w.boss, side: !!w.side, nk: w.node, sub: w.sub, lead: w.lead || tl[0], col: zoneCol(w, zones.length), sug: w.sug || (w.lvl <= 1 ? 1 : w.lvl + 1) }); });
    zones.forEach(function (z) {
      if (g0.cleared[z.id]) { z.secured = 1; z.cleared = true; return; }
      var left = Math.max(0, z.n - (g0.zkills[z.id] || 0));
      for (var i = 0; i < left; i++) spawnIn(z, z.types[i % z.types.length]);
      g0.minis = g0.minis || {}; z.fam = FAMOUS[z.id] && !g0.minis[z.id] ? FAMOUS[z.id] : null;   // (v446: its famous one comes later - see summon)
      if (z.boss && !g0.bossDown) { var bp = zonePoint(z); if (bp) make('megaware', 22, bp[0], bp[1], z); }
      if (zoneAlive(z) === 0) { if (z.fam) z.awaitBoss = true; else { z.secured = 1; z.cleared = true; g0.cleared[z.id] = true; } } });
    // what the malware is there for: each zone's piece of the school's outdoor network - a Wi-Fi mast, a CCTV camera, a weather
    //  station... - that it is attacking. While malware is loose in the zone the node's integrity drains; at nothing it is infected,
    //  and every infected node feeds THE GLITCH (more of its shield to break in the final battle). Clear the zone to restore it.
    var NK = [['📡', 'Wi-Fi mast'], ['📷', 'CCTV camera'], ['🌦️', 'weather station'], ['💡', 'floodlight controller'], ['🔆', 'solar inverter'], ['🚧', 'gate controller'], ['📶', 'network cabinet']];
    // (v321) never on a pitch: a scoreboard, a mast or a floodlight box stands off the lines, not where the game is played - near the
    //  area's middle if that is clear of every pitch, otherwise the nearest open ground round it that is (the sports pitches come from
    //  js/life.js, which may set them out after this: then the devices are looked at again - nodeFix - the first moment they are there)
    zones.forEach(function (z, i) { var nk = z.nk || NK[i % NK.length], saved = g0.nodes && g0.nodes[z.id], q = nodeSpot(z);
      z.node = { x: q[0], z: q[1], y: A.W.groundAt(q[0], q[1]), icon: nk[0], kind: nk[1], hp: z.cleared ? 100 : saved != null ? saved : 100, inf: !z.cleared && saved === 0, warned: false }; });
    NFIX = !(BC.life && BC.life.games && BC.life.games().length);
  }
  var NFIX = false;
  function fields() { var FLD = []; try { (BC.ESTATE_SITES && BC.ESTATE_SITES.pitches || []).forEach(function (P) { FLD.push({ x: P.x, z: P.z, ux: [Math.cos(P.a), -Math.sin(P.a)], uz: [Math.sin(P.a), Math.cos(P.a)], hx: P.X + 5, hz: P.Z + (P.G || 0) + 5 }); });
      (BC.life && BC.life.games ? BC.life.games() : []).forEach(function (G9) { var F = G9.F; if (!F || !F.w) return; var c = F.w(0, 0), ex = F.w(1, 0), ey = F.w(0, 1);
        FLD.push({ x: c[0], z: c[1], ux: [ex[0] - c[0], ex[1] - c[1]], uz: [ey[0] - c[0], ey[1] - c[1]], hx: F.HL + 5, hz: F.HW + 5 }); }); } catch (er) { } return FLD; }
  function nodeSpot(z) { var FLD = fields(), q = null;
    function onField(x, zz) { return FLD.some(function (f) { var dx = x - f.x, dz = zz - f.z; return Math.abs(dx * f.ux[0] + dz * f.ux[1]) < f.hx && Math.abs(dx * f.uz[0] + dz * f.uz[1]) < f.hz; }); }
    for (var k = 0; k < 20 && !q; k++) { var pq = zonePoint({ cx: z.cx, cz: z.cz, r0: 0, r1: Math.min(6, z.r1) }); if (pq && !onField(pq[0], pq[1])) q = pq; }
    for (var k2 = 0; k2 < 60 && !q; k2++) { var pr = zonePoint({ cx: z.cx, cz: z.cz, r0: 0, r1: Math.min(z.r1 + 14, 6 + k2) }); if (pr && !onField(pr[0], pr[1])) q = pr; }
    if (!q) FLD.some(function (f) { var dx = z.cx - f.x, dz = z.cz - f.z, lx = dx * f.ux[0] + dz * f.ux[1], lz = dx * f.uz[0] + dz * f.uz[1]; if (Math.abs(lx) >= f.hx || Math.abs(lz) >= f.hz) return false;
      // (the area is the pitch itself: just off its side, level with the area's middle, on whichever side is open - the ends only if neither is)
      var sides = f.hx < f.hz ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[0, 1], [0, -1], [1, 0], [-1, 0]];
      return sides.some(function (sd) { var tx = sd[0] ? sd[0] * (f.hx + 2) : lx, tz = sd[1] ? sd[1] * (f.hz + 2) : lz, x = f.x + f.ux[0] * tx + f.uz[0] * tz, zz = f.z + f.ux[1] * tx + f.uz[1] * tz;
        if (onField(x, zz) || wet(x, zz, 4) || onRoad(x, zz, 2) || inTown(x, zz, 6)) return false; q = [x, zz]; return true; }); });
    return q || [z.cx, z.cz]; }
  function nodeFix() { if (!NFIX || !(BC.life && BC.life.games && BC.life.games().length)) return; NFIX = false;
    zones.forEach(function (z) { if (!z.node) return; var q = nodeSpot(z); z.node.x = q[0]; z.node.z = q[1]; z.node.y = A.W.groundAt(q[0], q[1]); }); }
  function infected() { return zones.filter(function (z) { return z.node && z.node.inf; }).length; }
  function zoneAlive(z) { return enemies.filter(function (e) { return e.zone === z && e.alive && !e.t.minion; }).length; }

  // ---------------- player attacks ----------------
  function camFwd() { var c = A.cam, dx = c.target[0] - c.eye[0], dz = c.target[2] - c.eye[2], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; }
  function camRay() { var c = A.cam, d = [c.target[0] - c.eye[0], c.target[1] - c.eye[1], c.target[2] - c.eye[2]], l = Math.hypot(d[0], d[1], d[2]) || 1; return [d[0] / l, d[1] / l, d[2] / l]; }
  function visible(e) { return e.alive && !(e.hidden && e.reveal <= 0); }
  // nothing solid between two points (a wall, a building): the aim never locks onto malware you cannot see
  function clearLine(x0, y0, z0, x1, y1, z1) { var L = Math.hypot(x1 - x0, z1 - z0), n = Math.min(40, Math.ceil(L / 0.9)), q = { x: 0, y: 0, z: 0 };
    for (var i = 1; i < n; i++) { var f = i / n; q.x = x0 + (x1 - x0) * f; q.y = y0 + (y1 - y0) * f; q.z = z0 + (z1 - z0) * f; if (hitsWall(q)) return false; } return true; }
  function chooseTarget(range, w) {
    // (v481) the aim: what is nearest the middle of your view and in sight - for a gun or a beam within a cone ahead of the camera
    //  (40 degrees either side), never behind you; a swing catches what is in front of you or right beside you. The one you are already
    //  on is kept while it is still fair game, so the aim does not flick between two.
    var p = A.player, f = camFwd(), best = null, bs = 1e9, ranged = w && /^(shot|beam|pierce|lob)$/.test(w.kind), cone = ranged ? 0.76 : 0.3, hy = p.y + 1.1;
    enemies.forEach(function (e) {
      if (!visible(e)) return;
      var dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz); if (d > range + e.t.size * 0.5 || d < 0.01) return;
      var dot = (dx * f[0] + dz * f[1]) / d; if (dot < cone && !(!ranged && d < 1.6)) return;
      if (ranged && !clearLine(p.x, hy, p.z, e.x, e.y + 0.8 * e.t.size, e.z)) return;
      var sc = d * (1.25 - dot) + (1 - dot) * 9 - (e === atk.target ? 2.5 : 0); if (sc < bs) { bs = sc; best = e; }
    });
    return best;
  }
  // where to aim: the target's middle, a little ahead of where it is going; with none, where the middle of the view points
  function aimPoint(w, tg) {
    if (tg) { var cy = tg.y + 0.8 * tg.t.size, lead = w && (w.kind === 'shot' || w.kind === 'pierce') ? Math.hypot(tg.x - A.player.x, tg.z - A.player.z) / (w.kind === 'pierce' ? 60 : 50) : 0;
      return [tg.x + (tg.mvx || 0) * lead, cy, tg.z + (tg.mvz || 0) * lead]; }
    var c = A.cam, r = camRay(), far = Math.min(w ? w.range : 30, 40); return [c.eye[0] + r[0] * far, c.eye[1] + r[1] * far, c.eye[2] + r[2] * far];
  }
  function aimDir(w) {
    var p = A.player, tg = chooseTarget(Math.min(w.range + 2, 44), w); atk.target = tg;
    var ap = aimPoint(w, tg), dx = ap[0] - p.x, dz = ap[2] - p.z, l = Math.hypot(dx, dz) || 1;
    atk.dir = [dx / l, dz / l]; atk.aim = ap; atk.aimYaw = Math.atan2(atk.dir[0], atk.dir[1]); atk.aimT = T();
    atk.aimPitch = Math.atan2(ap[1] - (p.y + 1.1), l);
    return tg;
  }
  // (the body turns to face the aim when you attack - the old aim turned only the shots, and you could fire out of your own back)
  function bodyOff() { var p = A.player; if (!p || !p.third || atk.aimYaw === undefined) return 0; var d = atk.aimYaw - (p.ry || 0); return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); }
  function hurtEnemy(e, dmg, kx, kz, why) {
    if (!e.alive) return;
    if (e.t.minion && e.node && e.node.alive) { if (Math.random() < 0.3) floater(e.x, e.y + 1.4, e.z, 'C&C shield!', '#ff6b6b', 0.8); A.Audio.play('click'); return; }
    if (e.hidden && e.reveal <= 0) dmg *= 0.5;
    var crit = Math.random() < 0.12; if (crit) dmg *= 1.8;
    dmg = Math.round(dmg);
    e.hp -= dmg; e.flash = 0.12; e.seen = true; if (e.state === 'idle' || e.state === 'return') e.state = 'chase';
    if (e.disguised) e.disguised = false;
    if (kx !== undefined && !e.t.boss && !e.t.node) { e.vx += kx * (e.t.brute || e.mini ? 1.5 : 3.5); e.vz += kz * (e.t.brute || e.mini ? 1.5 : 3.5); }
    floater(e.x + rnd(-0.4, 0.4), e.y + 1.5 * e.t.size + 0.6, e.z, (crit ? '💥 ' : '') + dmg, crit ? '#feca57' : '#ffffff', crit ? 1.3 : 1);
    A.Audio.play('hit');
    if (e.hp <= 0) kill(e);
  }
  function kill(e) {
    e.alive = false; e.deadT = 0; var g = G();
    var xp = Math.round(e.t.xp * (0.6 + e.lvl * 0.35)), bits = Math.round((e.t.minion ? 1 : 3) * e.lvl * 0.8 + rnd(0, 4));
    if (e.copy) { xp = Math.max(1, Math.round(xp * 0.3)); bits = 0; }   // (a worm's copies or a Trojan's payload: little reward, no farming)
    if (e.t.boss) bits = 400;
    if (e.mini) bits = Math.round(40 + 8 * e.lvl);
    g.xp += xp; g.bits += bits; g.kills = (g.kills || 0) + 1;
    var first = !g.dex[e.type]; g.dex[e.type] = (g.dex[e.type] || 0) + 1;
    floater(e.x, e.y + 2.2, e.z, '+' + xp + ' XP  +' + bits + ' 🪙', '#39ff9e', 1.1);
    if (BC.wisecrack && !e.copy && Math.random() < 0.14) { var KQ = { virus: ['Quarantined. It can think about what it did.'], worm: ['One down. Several thousand copies to go. Probably.'], trojan: ['Never accept gifts from horses.'],
        spyware: ['Stop watching me. Oh. You have.'], adware: ['Ad blocked. Best feeling in the world.', 'Skipped. Didn’t even have to wait five seconds.'], ransomware: ['Your files are mine now. That’s how that works, right?'],
        rootkit: ['Found it. It was hiding in plain sight. Like my homework.'], botnet: ['Botnet down. Somewhere a server farm sighs with relief.'],
        phisher: ['Reported as junk. Bye.', 'Unsubscribed. Permanently.'], pharmer: ['Back on the real website. Padlock and everything.'], ddos: ['Traffic cleared. The server can breathe again.'], brute: ['Account locked. Too many wrong guesses.'] }, kq = KQ[e.type] || ['Deleted. Not even the recycle bin.', 'Malware removed. No restart required.'];
      BC.wisecrack(kq[Math.floor(Math.random() * kq.length)]); }
    var c = hx(e.t.col), c2 = hx(e.t.col2);
    for (var i = 0; i < (e.t.boss ? 120 : 26); i++) { var a = Math.random() * 6.28, v = rnd(2, 9); A.FX.spawn({ x: e.x, y: e.y + 0.8 * e.t.size, z: e.z, vx: Math.cos(a) * v, vy: rnd(2, 9), vz: Math.sin(a) * v, g: 14, life: rnd(0.5, 1.1), size: rnd(0.08, 0.2) * e.t.size, grow: -0.5, a: 1, col: i % 3 ? c : c2, glow: 1, drag: 1 }); }
    A.burst(e.x, e.y + 1, e.z, e.t.boss ? 120 : 18);
    A.Audio.play(e.t.boss ? 'quest' : 'coin');
    if (Math.random() < (e.t.minion ? 0.05 : 0.28)) pops.push({ x: e.x, y: A.W.groundAt(e.x, e.z) + 0.6, z: e.z, kind: 'patch', t: 0 });
    if (e.t.node && e.bots) e.bots.forEach(function (b) { if (b.alive) { b.node = null; kill(b); } });
    // (what the malware is there for: every zone is a part of the grounds it is infecting - delete it all and the zone is cleared
    //  for good: a reward, its network node restored, and no malware ever comes back to it)
    var zn = e.zone; if (zn && !e.t.minion) { g.zkills = g.zkills || {}; if (!e.t.boss && !e.mini) g.zkills[zn.id] = (g.zkills[zn.id] || 0) + 1; }
    if (e.mini) { g.minis = g.minis || {}; if (zn) g.minis[zn.id] = 1; g.famous = g.famous || {}; g.famous[e.mini.nm] = 1;   // (v444: a famous one deleted - its story)
      A.banner('👑 ' + e.mini.nm + ' (' + e.mini.yr + ') deleted', e.mini.kind[0].toUpperCase() + e.mini.kind.slice(1) + '<small>' + e.mini.fact + '</small><small>+' + xp + ' XP · +' + bits + ' bits · added to the Malware-dex Hall of Infamy</small>', '#feca57'); }
    if (e.t.boss) g.bossDown = true;
    if (zn && !e.t.minion && !zn.cleared && zoneAlive(zn) === 0 && zn.fam && !e.mini && !(g.minis && g.minis[zn.id])) {
      // (v446) its ordinary malware is gone, but not what controls it: a threat file on it is somewhere in the school - read it, come
      //  back to the area's network node and run a threat scan to draw the famous one out (js/play.js has the files and the scan)
      zn.awaitBoss = true; A.banner('🧹 ' + zn.name + ': its malware is deleted', 'But something famous is still controlling it<small>Find the threat file on it - somewhere in the school - then come back to this area\'s ' + (zn.node ? zn.node.icon + ' ' + zn.node.kind : 'network node') + ' and run a threat scan to draw it out.</small>', '#feca57');
      if (A.bossClue) A.bossClue(zn); }
    else if (zn && !e.t.minion && !zn.cleared && zoneAlive(zn) === 0) { zn.awaitBoss = false;
      zn.secured = 1; zn.cleared = true; g.cleared = g.cleared || {}; g.cleared[zn.id] = true; var zx = 30 * zn.lvl, zb = 15 * zn.lvl; g.xp += zx; g.bits += zb;
      var wasInf = zn.node && zn.node.inf; if (zn.node) { zn.node.hp = 100; zn.node.inf = false; zn.node.warned = false; g.nodes = g.nodes || {}; g.nodes[zn.id] = 100; }
      var DRY = ['Patch applied. No restart required. For once.', 'Malware removed. Somebody will still blame the Wi-Fi.', 'Threat neutralised. Logged. Filed. Ignored by management.', 'All clear. Please do not click anything for the next five minutes.', 'Cleaned up. It was the printer driver all along. It is always the printer driver.'];
      if (BC.Music) BC.Music.sting();
      A.banner('🛡️ ' + zn.name + ' cleared', (zn.node ? 'Its ' + zn.node.kind + ' is ' + (wasInf ? 'cleaned and back online' : 'safe') + ' - THE GLITCH has lost its hold here for good' : 'Every piece of malware deleted') + '<small>' + DRY[Math.floor(Math.random() * DRY.length)] + '</small><small>+' + zx + ' XP · +' + zb + ' bits</small>', '#39ff9e');
      if (A.cleared) A.cleared(zn); }
    // (spyware that stole your bits gives them back)
    if (e.loot) { g.bits += e.loot; floater(e.x, e.y + 2.8, e.z, '+' + e.loot + ' 🪙 recovered', '#feca57', 1.2); e.loot = 0; }
    if (first && !e.mini) A.banner('Malware-dex: new entry', e.t.name + '<small>' + e.t.fact + '</small>', e.t.col2);
    if (e.t.boss) { A.banner('☠️ NotPetya deleted!', 'The costliest cyber attack in history will not be back<small>' + e.t.fact + '</small><small>+500 XP · +400 bits</small>', '#feca57'); bossOn = null; atk.bossT = undefined; }
    A.updateHUD(); A.save();
  }
  function shoot(from, x, y, z, dx, dy, dz, spd, dmg, o) {
    var s = { from: from, x: x, y: y, z: z, vx: dx * spd, vy: dy * spd, vz: dz * spd, dmg: dmg, life: 2.2, g: 0, r: 0.25, col: [1, 1, 1], hit: {} };
    for (var k in o) s[k] = o[k];
    shots.push(s); return s;
  }
  function attack() {
    var g = G(); if (!g || A.mode() !== 'play' || atk.dead > 0) return;
    if (HOL.on) { if (T() - HOL.warn > 4) { HOL.warn = T(); A.toast('🎒 Weapons stay away ' + (HOL.why === 'school' ? 'inside the school' : 'around pupils') + ' - head outside, clear of people, to use them.'); } return; }
    ensure();
    var w = WBY[g.wpn], p = A.player;
    if (atk.lock > 0 && w.id === atk.lockW) { if (atk.cd <= 0) { A.toast('🔒 ' + w.name + ' is encrypted by ransomware! Switch weapon (1–6) while it recovers. <i>Backups beat ransomware!</i>'); atk.cd = 0.8; } return; }
    if (atk.cd > 0 || w.kind === 'beam') return;
    var tg = aimDir(w), d = atk.dir, dmg = wdmg(w);
    // (v481: facing the other way - you turn first, quickly, and the shot goes when you face it, out of the barrel and not your back)
    if (bodyOff() > 0.55 && !atk.turning) { atk.turning = T(); return; }
    atk.turning = 0; atk.cd = w.cd; atk.kick = 1;
    var hx0 = p.x + d[0] * 0.6, hz0 = p.z + d[1] * 0.6, hy = p.y + 1.1;
    if (w.kind !== 'melee' && w.kind !== 'slam') { var mz0 = muzzle(p, w); hx0 = mz0[0]; hy = mz0[1]; hz0 = mz0[2]; flash(mz0, w, w.kind === 'pierce' || w.kind === 'lob'); }
    if (w.kind === 'melee') {
      atk.swing = 0.28; atk.kick = 0; A.Audio.play('jump');
      enemies.forEach(function (e) {
        if (!e.alive) return; var dx = e.x - p.x, dz = e.z - p.z, dd = Math.hypot(dx, dz);
        if (dd > w.range + e.t.size * 0.6 || Math.abs(e.y - p.y) > 3 + e.t.size) return;
        if (dd > 0.5 && (dx * d[0] + dz * d[1]) / dd < 0.2) return;
        hurtEnemy(e, dmg, dx / (dd || 1), dz / (dd || 1));
      });
      for (var i = 0; i < 14; i++) { var a = Math.atan2(d[0], d[1]) + (i / 13 - 0.5) * 2.2; A.FX.spawn({ x: p.x + Math.sin(a) * 2, y: p.y + 1 + (i / 13 - 0.5) * 0.6, z: p.z + Math.cos(a) * 2, vx: 0, vy: 0, vz: 0, life: 0.22, size: 0.16, grow: -0.6, a: 0.9, col: hx(w.col), glow: 1 }); }
    } else if (w.kind === 'shot' || w.kind === 'pierce') {
      var ap = atk.aim, ax = ap[0] - hx0, ay = ap[1] - hy, az = ap[2] - hz0, l = Math.hypot(ax, ay, az) || 1;   // (from the muzzle to the aim point: the shots meet in the middle of the view)
      var spd0 = w.kind === 'pierce' ? 60 : 50;
      shoot('p', hx0, hy, hz0, ax / l, ay / l, az / l, spd0, dmg, { col: hx(w.col), r: w.kind === 'pierce' ? 0.4 : 0.2, pierce: w.kind === 'pierce', life: Math.max(0.5, (w.range + 4) / spd0), bolt: w.kind === 'pierce' ? 2 : 1 });
      A.Audio.play(w.kind === 'pierce' ? 'boing' : 'click');
      if (w.kind === 'pierce') { p.vx -= d[0] * 6; p.vz -= d[1] * 6; }
    } else if (w.kind === 'lob') {
      var lp = tg ? [tg.x, tg.y, tg.z] : (function () { var a = atk.aim, gx = a[0], gz = a[2]; return [gx, A.W.groundAt(gx, gz), gz]; })();
      var ldx = lp[0] - hx0, ldz = lp[2] - hz0, dist = Math.hypot(ldx, ldz) || 1, tf = clamp(dist / 18, 0.45, 1.3);   // (an arc from the barrel to where it is aimed, landing on it)
      shoot('p', hx0, hy, hz0, ldx / tf, 0, ldz / tf, 1, dmg, { vy: 0.5 * 26 * tf + (lp[1] - hy) / tf, g: 26, col: hx(w.col), r: 0.34, aoe: 4, life: 3, shell: 1 });
      A.Audio.play('jump');
    } else if (w.kind === 'slam') {
      atk.swing = 0.4; var cxp = p.x + d[0] * 1.6, czp = p.z + d[1] * 1.6; atk.kick = 0;
      setTimeout(function () {
        A.Audio.play('hit'); A.FX.dust(cxp, p.y, czp, 30); A.shake(0.3);
        for (var i = 0; i < 24; i++) { var a = i / 24 * 6.283; A.FX.spawn({ x: cxp, y: p.y + 0.2, z: czp, vx: Math.cos(a) * 11, vy: 0.5, vz: Math.sin(a) * 11, life: 0.4, size: 0.22, grow: 0.5, a: 0.9, col: hx(w.col), glow: 1, drag: 2 }); }
        enemies.forEach(function (e) { if (!e.alive) return; var dx = e.x - cxp, dz = e.z - czp, dd = Math.hypot(dx, dz); if (dd < w.range + e.t.size * 0.5 && e.y - p.y < 3.5) { hurtEnemy(e, dmg * (1 - dd / (w.range * 2)), dx / (dd || 1), dz / (dd || 1)); e.stun = Math.max(e.stun, 1.6); } });
      }, 180);
    }
  }
  function explode(x, y, z, r, dmg, c) {
    A.Audio.play('hit'); A.FX.dust(x, y, z, 18);
    for (var i = 0; i < 30; i++) { var a = Math.random() * 6.283, v = rnd(3, 10); A.FX.spawn({ x: x, y: y + 0.3, z: z, vx: Math.cos(a) * v, vy: rnd(2, 8), vz: Math.sin(a) * v, g: 10, life: rnd(0.35, 0.7), size: rnd(0.2, 0.45), grow: 1, a: 0.9, col: i % 2 ? c : [1, 0.85, 0.3], glow: 1, drag: 2 }); }
    enemies.forEach(function (e) { if (!e.alive) return; var dx = e.x - x, dz = e.z - z, dd = Math.hypot(dx, dz, (e.y - y) * 0.6); if (dd < r + e.t.size * 0.5) hurtEnemy(e, dmg * (1 - dd / (r * 2)), dx / (dd || 1), dz / (dd || 1)); });
  }

  // ---------------- player damage ----------------
  function hurtPlayer(dmg, src) {
    var g = G(); if (!g || atk.inv > 0 || atk.dead > 0 || A.mode() !== 'play') return;
    dmg = Math.round(dmg); g.hp -= dmg; atk.inv = 0.45; atk.regenT = 0; atk.hurt = 1; atk.hurtAt = Date.now();
    floater(A.player.x, A.player.y + 2.4, A.player.z, '-' + dmg, '#ff5252', 1.1);
    A.Audio.play('bad'); A.shake(0.15);
    if (src && src.type === 'ransomware') { var fresh = atk.lock <= 0 || atk.lockW !== g.wpn; atk.lock = 5; atk.lockW = g.wpn; if (fresh) A.toast('🔒 Ransomware <b>encrypted</b> your ' + WBY[g.wpn].name + '! Switch weapons until it unlocks. Real defence: keep backups!'); }
    if (src && src.type === 'adware') popupAd();
    if (src && src.type === 'virus') { if ((atk.infect || 0) <= 0 && !atk.virTold) { atk.virTold = 1; A.toast('☣️ The virus <b>infected</b> you - you will keep losing health for a few seconds. Grab a 🩹 security patch to cure it.'); } atk.infect = 4.5; }
    if (src && src.type === 'worm' && Math.random() < 0.5) copyWorm(src);
    if (src && src.type === 'phisher') reel(src);
    if (src && src.type === 'pharmer') redirect(src);
    if (src && src.type === 'brute' && !atk.bruteTold) { atk.bruteTold = 1; A.toast('🔨 The <b>brute-force cracker</b> never stops at one guess - it tries password after password. Real defence: long passwords and accounts that lock after a few wrong tries.'); }
    if (src && src.type === 'spyware') src.flee = 5;
    if (src && src.type === 'spyware' && g.bits > 0) { var st = Math.min(g.bits, 5 + Math.floor(Math.random() * 6)); g.bits -= st; src.loot = (src.loot || 0) + st; A.toast('👁️ Spyware keylogged you and stole <b>' + st + ' bits</b> - delete it to get them back. Real defence: anti-spyware software and 2FA.'); }
    if (g.hp <= 0) die();
    updateBar();
  }
  // (v442) the phishing lure's bite reels you in towards it; the pharming scarecrow's hit sends you somewhere you did not mean to go
  var GUESS = ['1234', 'password', 'qwerty', 'letmein', '000000', 'abc123', 'football', 'iloveyou', 'dragon', 'admin', 'monkey', '111111'];
  function reel(e) { var p = A.player, ddx = e.x - p.x, ddz = e.z - p.z, dl = Math.hypot(ddx, ddz) || 1;
    if (dl > 3) { p.vx += ddx / dl * Math.min(10, dl * 1.1); p.vz += ddz / dl * Math.min(10, dl * 1.1); p.vy = Math.max(p.vy || 0, 3); p.onGround = false; }
    atk.reel = { e: e, t: 0.5 }; floater(p.x, p.y + 2.8, p.z, '🎣 Hooked!', '#ffd166', 1.1);
    if (!atk.phishTold) { atk.phishTold = 1; A.toast('🎣 A <b>phishing lure</b> hooked you and reeled you in! Real phishing works the same way - a message too good (or too scary) to ignore. Check who really sent it before you click.'); } }
  function redirect(e) { var p = A.player, z = e.zone, best = null, gy0 = A.W.groundAt(p.x, p.z);
    if (Math.abs(p.y - gy0) > 0.6) return;   // (only off open ground, never off a step or a ledge)
    for (var k = 0; k < 30 && !best; k++) { var a = Math.random() * 6.283, r = rnd(6, 10), x = p.x + Math.sin(a) * r, zz = p.z + Math.cos(a) * r;
      if (z && Math.hypot(x - z.cx, zz - z.cz) > z.r1 + 4) continue;   // (it keeps you in its area - somewhere you could have walked to)
      if (!openAt(x, zz, 0.5) || Math.abs(A.W.groundAt(x, zz) - gy0) > 2) continue;
      var ok = true; for (var q = 1; q < 10 && ok; q++) { var f = q / 10, mx = p.x + (x - p.x) * f, mz = p.z + (zz - p.z) * f; if (!clearOf(mx, mz, 0.4) || wet(mx, mz, 0.5) || inTown(mx, mz, 4)) ok = false; }   // (and a clear way from where you stood)
      if (ok) best = [x, zz]; }
    if (!best) return;
    A.FX.dust(p.x, p.y + 0.5, p.z, 14); p.x = best[0]; p.z = best[1]; p.y = A.W.groundAt(best[0], best[1]) + 0.05; p.vx = p.vz = 0; p.vy = 0; A.FX.dust(p.x, p.y + 0.5, p.z, 14); A.Audio.play('glitch');
    floater(p.x, p.y + 2.8, p.z, '🔀 Redirected!', '#ff4d6d', 1.1);
    if (!atk.pharmTold) { atk.pharmTold = 1; A.toast('🌾 The <b>pharming scarecrow</b> redirected you! Pharming sends you to a fake website even when you typed the right address. Check for https, the padlock and the exact address.'); } }
  function die() {
    var g = G(); g.hp = 0; atk.dead = 3.2;
    var lost = Math.min(60, Math.floor(g.bits * 0.1)); g.bits -= lost;
    var d = document.getElementById('crash'); d.hidden = false;
    d.querySelector('small').textContent = lost ? 'You dropped ' + lost + ' bits. Rebooting at the visitor entrance…' : 'Rebooting at the visitor entrance…';
    A.Audio.play('glitch');
  }
  function respawn() {
    var g = G(), p = A.player; g.hp = maxHp(); document.getElementById('crash').hidden = true;
    var sp = A.spawn(); p.x = sp[0]; p.y = sp[1]; p.z = sp[2]; p.vx = p.vy = p.vz = 0; atk.inv = 2;
    enemies.forEach(function (e) { if (e.alive && e.state !== 'idle') { e.state = 'return'; } });
    A.updateHUD(); updateBar();
  }
  var popN = 0;
  var ADS = ['🎉 CONGRATULATIONS! You are visitor 1,000,000! Click to claim your FREE phone!', '⚠️ Your PC has 37 viruses! Download SuperCleaner NOW!', '💰 Earn £5000 a day from home with this ONE trick!', '🎮 FREE V-Bucks generator, just enter your password!', '📦 Your parcel is waiting. Pay £1.99 delivery here.'];
  function popupAd() {
    if (popN >= 3) return; popN++;
    var d = document.createElement('div'); d.className = 'adpop';
    d.style.left = rnd(15, 60) + '%'; d.style.top = rnd(15, 55) + '%';
    d.innerHTML = '<div class="adbar"><span>Special Offer!!!</span><button aria-label="Close">✕</button></div><p>' + pick(ADS) + '</p><div class="adfake">CLICK HERE</div>';
    document.body.appendChild(d);
    function close() { if (!d.parentNode) return; d.remove(); popN--; }
    d.querySelector('button').onclick = function (ev) { ev.stopPropagation(); close(); A.Audio.play('click'); };
    d.querySelector('.adfake').onclick = function (ev) { ev.stopPropagation(); close(); A.toast('🙈 Never click pop-up adverts. That’s how adware and scams spread! Use the ✕.'); hurtPlayer(5); };
    setTimeout(close, 6000);
  }

  // ---------------- AI ----------------
  // (v202) the malware's own effects, given off near the player: spores from a virus, a glowing slime trail behind a worm, light
  //  leaking from the Trojan's hatch and dust from its wheels, a red scanning ring under spyware, scraps of adverts flaking off adware,
  //  sparks and steam from the ransomware enforcer, smoke rising off a rootkit, signal pulses from a botnet tower; and a column of
  //  pixels as each one materialises
  function ambientFX(e, dt) {
    var p = A.player; if (!p || Math.abs(e.x - p.x) > 34 || Math.abs(e.z - p.z) > 34) return;
    e.age = (e.age || 0) + dt; var FX = A.FX, c = hx(e.t.col), c2 = hx(e.t.col2), s = e.t.size, R2 = Math.random;
    if (e.age < 0.9) { for (var m = 0; m < 3; m++) { var ma = R2() * 6.283, mr = R2() * 0.7 * s; FX.spawn({ x: e.x + Math.cos(ma) * mr, y: e.y + R2() * 0.3, z: e.z + Math.sin(ma) * mr, vx: 0, vy: 2.5 + R2() * 3, vz: 0, drag: 1.5, life: 0.5 + R2() * 0.4, size: 0.07 + R2() * 0.08, col: R2() < 0.5 ? c : [0.75, 1, 0.98], glow: 1 }); } }
    if (e.hidden && e.reveal <= 0 && e.type !== 'rootkit') return;
    e.fxT = (e.fxT || 0) - dt; if (e.fxT > 0) return; var mv = Math.hypot(e.vx || 0, e.vz || 0) > 0.4 || e.state === 'chase';
    switch (e.type) {
      case 'virus': e.fxT = 0.12; FX.spawn({ x: e.x + (R2() - 0.5) * 0.9, y: e.y + 0.95 + (R2() - 0.5) * 0.9, z: e.z + (R2() - 0.5) * 0.9, vx: (R2() - 0.5) * 0.6, vy: 0.4 + R2() * 0.5, vz: (R2() - 0.5) * 0.6, drag: 0.8, life: 1.4 + R2(), size: 0.05 + R2() * 0.05, sh: 'sph', col: [c[0] * 0.8 + 0.15, c[1] * 0.9 + 0.1, c[2] * 0.6], glow: 0.8 }); break;
      case 'worm': if (!mv) { e.fxT = 0.4; break; } e.fxT = 0.08; FX.spawn({ x: e.x - Math.sin(e.ry) * 0.5 + (R2() - 0.5) * 0.3, y: e.y + 0.03, z: e.z - Math.cos(e.ry) * 0.5 + (R2() - 0.5) * 0.3, vx: 0, vy: 0, vz: 0, life: 2.2, size: 0.16 + R2() * 0.1, sy: 0.15, sh: 'sph', col: [c[0] * 0.3, c[1] * 0.55, c[2] * 0.2], glow: 0.55 });
        if (e.state === 'chase' && R2() < 0.5) FX.dust(e.x + Math.sin(e.ry) * 0.4, e.y, e.z + Math.cos(e.ry) * 0.4, 1); break;
      case 'trojan': e.fxT = 0.15; if (e.disguised) { FX.spawn({ x: e.x + (R2() - 0.5) * 1.4, y: e.y + 0.3 + R2() * 1.2, z: e.z + (R2() - 0.5) * 1.4, vx: 0, vy: 0.3, vz: 0, life: 0.6, size: 0.06, spin: 6, col: [1, 0.9, 0.4], glow: 1 }); break; }
        var rx = Math.cos(e.ry), rz = -Math.sin(e.ry); FX.spawn({ x: e.x + rx * 0.5, y: e.y + 1.25 + (R2() - 0.5) * 0.3, z: e.z + rz * 0.5, vx: rx * 0.6, vy: 0.3, vz: rz * 0.6, drag: 1, life: 0.8, size: 0.05, sh: 'sph', col: [0.3, 1, 0.45], glow: 1 });
        if (mv && R2() < 0.6) FX.dust(e.x - Math.sin(e.ry) * 0.8, e.y, e.z - Math.cos(e.ry) * 0.8, 1); break;
      case 'spyware': e.fxT = 1.3; var gy = A.W.groundAt(e.x, e.z) + 0.06; for (var k = 0; k < 18; k++) { var a = k / 18 * 6.283; FX.spawn({ x: e.x + Math.cos(a) * 0.4, y: gy, z: e.z + Math.sin(a) * 0.4, vx: Math.cos(a) * 3.2, vy: 0, vz: Math.sin(a) * 3.2, drag: 1.2, life: 0.9, size: 0.07, sy: 0.4, col: [1, 0.15, 0.15], glow: 1 }); } break;
      case 'adware': e.fxT = 0.18; var AC = [[1, 0.9, 0.2], [1, 0.3, 0.75], [0.25, 0.95, 1], [0.5, 1, 0.3], [1, 1, 1]][Math.floor(R2() * 5)];
        FX.spawn({ x: e.x + (R2() - 0.5) * 1.6, y: e.y + 0.9 + (R2() - 0.5) * 1.0, z: e.z + (R2() - 0.5) * 1.6, vx: (R2() - 0.5) * 1.5, vy: -0.4 - R2() * 0.6, vz: (R2() - 0.5) * 1.5, drag: 1.2, life: 1.0, size: 0.09, sy: 0.6, spin: 8, col: AC, glow: 0.9 }); break;
      case 'ransomware': case 'megaware': e.fxT = 0.22; var sc = s / 1.8;
        FX.spawn({ x: e.x - Math.sin(e.ry) * 0.7 * sc + (R2() - 0.5) * 0.6, y: e.y + 3.0 * sc, z: e.z - Math.cos(e.ry) * 0.7 * sc + (R2() - 0.5) * 0.6, vx: (R2() - 0.5) * 0.3, vy: 1.1, vz: (R2() - 0.5) * 0.3, drag: 0.6, life: 1.6, size: 0.18, grow: 2.2, sh: 'sph', col: [0.42, 0.42, 0.44], glow: 0 });   // (steam from its back)
        if (mv || R2() < 0.3) for (var sk = 0; sk < 3; sk++) { var sd = R2() < 0.5 ? -1 : 1, rr = Math.cos(e.ry), rzz = -Math.sin(e.ry); FX.spawn({ x: e.x + rr * sd * 1.3 * sc, y: e.y + 0.9 * sc, z: e.z + rzz * sd * 1.3 * sc, vx: (R2() - 0.5) * 4, vy: 1 + R2() * 3, vz: (R2() - 0.5) * 4, g: 12, life: 0.4, size: 0.035, col: [1, 0.7, 0.25], glow: 1 }); } break;
      case 'rootkit': e.fxT = 0.14; FX.spawn({ x: e.x + (R2() - 0.5) * 1.0, y: e.y + 0.2 + R2() * 0.5, z: e.z + (R2() - 0.5) * 1.0, vx: 0, vy: 0.7 + R2() * 0.4, vz: 0, drag: 0.4, life: 1.5, size: 0.12, grow: 1.6, sh: 'sph', col: R2() < 0.15 ? [0.2, 1, 0.95] : [0.12, 0.06, 0.2], glow: R2() < 0.15 ? 1 : 0 }); break;
      case 'botnet': e.fxT = 0.9; for (var b2 = 0; b2 < 14; b2++) { var a2 = b2 / 14 * 6.283; FX.spawn({ x: e.x + Math.cos(a2) * 0.6, y: e.y + 4.0, z: e.z + Math.sin(a2) * 0.6, vx: Math.cos(a2) * 2.5, vy: 0.4, vz: Math.sin(a2) * 2.5, drag: 0.8, life: 1.1, size: 0.06, col: [1, 0.3, 0.3], glow: 1 }); } break;
      case 'bot': e.fxT = 0.25; FX.spawn({ x: e.x + (R2() - 0.5) * 0.3, y: e.y + 0.1, z: e.z + (R2() - 0.5) * 0.3, vx: (R2() - 0.5) * 1.5, vy: -0.6, vz: (R2() - 0.5) * 1.5, drag: 2, life: 0.4, size: 0.05, col: [0.8, 0.85, 0.9], glow: 0.3 }); break;
      case 'phisher': e.fxT = 0.3; var pf = Math.sin(e.ry), pc = Math.cos(e.ry); FX.spawn({ x: e.x + pf * 0.7 + (R2() - 0.5) * 0.3, y: e.y + 0.1, z: e.z + pc * 0.7 + (R2() - 0.5) * 0.3, vx: 0, vy: 0.6 + R2() * 0.4, vz: 0, drag: 0.6, life: 1.2, size: 0.05 + R2() * 0.05, sh: 'sph', col: [0.75, 0.9, 1], glow: 0.3 });   // (bubbles from its jaw)
        if (e.lure) FX.spawn({ x: e.lure[0] + (R2() - 0.5) * 0.3, y: e.lure[1] + (R2() - 0.5) * 0.3, z: e.lure[2] + (R2() - 0.5) * 0.3, vx: 0, vy: 0.3, vz: 0, drag: 1, life: 0.7, size: 0.05, col: c2, glow: 1 }); break;
      case 'pharmer': e.fxT = mv ? 0.12 : 0.6; FX.spawn({ x: e.x + (R2() - 0.5) * 0.9, y: e.y + 0.9 + R2() * 0.7, z: e.z + (R2() - 0.5) * 0.9, vx: (R2() - 0.5) * 1.2, vy: -0.3, vz: (R2() - 0.5) * 1.2, g: 2, drag: 1.5, life: 1.1, size: 0.05 + R2() * 0.04, sy: 0.25, col: [0.86, 0.72, 0.35], glow: 0.1 }); break;   // (straw shed as it hops)
      case 'ddos': e.fxT = 0.05; var da = R2() * 6.283, dv = 2 + R2() * 3; FX.spawn({ x: e.x + Math.cos(da) * 0.8, y: e.y + 0.2 + R2() * 2.2, z: e.z + Math.sin(da) * 0.8, vx: Math.cos(da) * dv, vy: R2() - 0.3, vz: Math.sin(da) * dv, drag: 1.8, life: 0.5, size: 0.07 + R2() * 0.05, col: R2() < 0.3 ? c2 : c, glow: 1 }); break;   // (packets flung off it)
      case 'brute': e.fxT = 0.5; var bs = s / 1.45, ba = e.ry + Math.PI / 2; FX.spawn({ x: e.x + Math.sin(ba) * 1.2 * bs + Math.sin(e.ry) * 0.4, y: e.y + 0.6 * bs, z: e.z + Math.cos(ba) * 1.2 * bs + Math.cos(e.ry) * 0.4, vx: 0, vy: -0.5, vz: 0, g: 3, life: 0.5, size: 0.05, col: c2, glow: 1 }); break;   // (a glint off its keys)
      default: e.fxT = 1;
    }
  }
  function update(dt) {
    var g = G(); BC.speedDrag = 1; if (!g) return; ensure(); var drag = 1;
    if (A.FX && A.mode() !== 'off') for (var fi = 0; fi < enemies.length; fi++) if (enemies[fi].alive) ambientFX(enemies[fi], dt);
    if (A.malware() === 'off') { enemies.length = 0; shots.length = 0; }
    var playing = A.mode() === 'play', p = A.player;
    if ((atk.infect = Math.max(0, (atk.infect || 0) - dt)) > 0 && playing && atk.dead <= 0) { atk.infT = (atk.infT || 0) + dt; if (atk.infT >= 1) { atk.infT = 0; var ih = Math.max(1, Math.round(maxHp() * 0.02)); if (g.hp > ih + 1) { g.hp -= ih; floater(p.x, p.y + 2.2, p.z, '-' + ih + ' ☣️', '#7bed6f', 0.9); updateBar(); } } }
    atk.cd = Math.max(0, atk.cd - dt); atk.swing = Math.max(0, atk.swing - dt); atk.inv = Math.max(0, atk.inv - dt); atk.lock = Math.max(0, atk.lock - dt); atk.hurt = Math.max(0, atk.hurt - dt * 2.5); if (atk.reel && (atk.reel.t -= dt) <= 0) atk.reel = null;
    if (atk.dead > 0) { atk.dead -= dt; if (atk.dead <= 0) respawn(); updateBar(); return; }
    // regen when out of combat
    atk.regenT += dt; if (atk.regenT > 5 && g.hp < maxHp()) { g.hp = Math.min(maxHp(), g.hp + (6 + plv()) * dt); }
    // safe zone heals quickly
    if (inTown(p.x, p.z, 0) && g.hp < maxHp()) g.hp = Math.min(maxHp(), g.hp + 25 * dt);
    // held attacks
    var w = WBY[g.wpn];
    atk.beam = null; holsterTick(dt); if (!(update._gt > T() - 0.25)) { update._gt = T(); gloomTick(); }
    atk.kick = Math.max(0, (atk.kick || 0) - dt * 9); if (atk.mflash && (atk.mflash.t -= dt) <= 0) atk.mflash = null;
    if (playing && atk.held && !HOL.on) {
      if (w.kind === 'beam' && !(atk.lock > 0 && atk.lockW === w.id)) beam(w, dt);
      else if (w.kind === 'shot') attack();
      else aimDir(w);   // (held: you keep facing the aim)
    }
    if (playing && atk.turning && !HOL.on) { if (T() - atk.turning > 0.6) atk.turning = 0; else { aimDir(w); if (bodyOff() < 0.4 || T() - atk.turning > 0.3) { atk.turning = -1; attack(); atk.turning = 0; } } }
    // patches
    for (var pi = pops.length - 1; pi >= 0; pi--) { var pk = pops[pi]; pk.t += dt; if (pk.t > 40) { pops.splice(pi, 1); continue; } if (Math.hypot(pk.x - p.x, pk.z - p.z) < 1.4 && Math.abs(pk.y - p.y) < 2.5) { g.hp = Math.min(maxHp(), g.hp + maxHp() * 0.35); atk.infect = 0; floater(p.x, p.y + 2.3, p.z, '+ Security patch', '#39ff9e', 1); A.Audio.play('good'); pops.splice(pi, 1); } }
    // enemies
    var bossNear = null, playerSafe = inTown(p.x, p.z, 6) || nearPeople(p.x, p.z, SAFE_NPC - 4);
    var CHASE = 0; for (var ci0 = 0; ci0 < enemies.length; ci0++) { var c0 = enemies[ci0]; if (c0.alive && c0.state === 'chase' && !c0.t.ranged && Math.abs(c0.x - p.x) < 15 && Math.abs(c0.z - p.z) < 15) CHASE++; }
    for (var i = 0; i < enemies.length; i++) {
      var e = enemies[i];
      if (!e.alive) { e.deadT += dt; continue; }
      if (e._px !== undefined && dt > 0) { e.mvx = (e.mvx || 0) * 0.8 + (e.x - e._px) / dt * 0.2; e.mvz = (e.mvz || 0) * 0.8 + (e.z - e._pz) / dt * 0.2; } e._px = e.x; e._pz = e.z;
      e.flash = Math.max(0, e.flash - dt); e.reveal = Math.max(0, e.reveal - dt); e.stun = Math.max(0, e.stun - dt);
      e.cloakT = Math.max(0, (e.cloakT || 0) - dt); e.hidden = !!e.t.stealth || e.cloakT > 0; e.flee = Math.max(0, (e.flee || 0) - dt);
      var dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz);
      if (d > 95) continue;
      if (!playing) continue;
      if (e.t.boss && d < 40) bossNear = e;
      else if (e.mini && d < 28 && visible(e) && !(bossNear && bossNear.t.boss) && (!bossNear || d < bossNear._d)) { bossNear = e; e._d = d; }
      if (e.mini && !e.mini.met && d < 26 && visible(e) && !e.disguised) { e.mini.met = 1; A.toast('👑 <b>' + e.mini.nm + '</b> (' + e.mini.yr + ') - a famous ' + e.mini.kind + ' from history<small>This area\'s mini boss. Delete it to hear its story.</small>'); }
      if (e.hidden && d < 4) e.reveal = Math.max(e.reveal, 0.5);
      var safe = playerSafe || p.y > e.y + 9 || atk.dead > 0;
      var home = Math.hypot(e.x - e.hx, e.z - e.hz);
      var aggro = 8 + (e.t.ranged ? 3 : 0) + (e.t.boss ? 12 : 0);
      if (e.disguised) aggro = 4.5;
      if (e.state === 'idle' && d < aggro && !safe) { e.state = 'chase'; bark(e); if (e.disguised) { e.disguised = false; for (var pv = 0; pv < 2; pv++) { var pa2 = e.ry + (pv ? 1.2 : -1.2), pvv = make('virus', e.lvl, e.x + Math.sin(pa2) * 1.6, e.z + Math.cos(pa2) * 1.6, e.zone); pvv.copy = true; pvv.state = 'chase'; pvv.vy = 6; } floater(e.x, e.y + 2.2, e.z, 'BACKDOOR OPEN!', '#feca57', 1.1); A.toast('🎁➡️🐴 That free gift was a <b>Trojan</b>! Never install “free” things from unknown sources.'); e.vy = 8; A.Audio.play('glitch'); } }
      if (e.state === 'chase' && !safe) {
        if (e.type === 'spyware' && !e.told) { e.told = 1; var nAl = 0; enemies.forEach(function (o) { if (o.alive && o !== e && o.state === 'idle' && !o.disguised && Math.hypot(o.x - e.x, o.z - e.z) < 28) { o.state = 'chase'; nAl++; } });
          floater(e.x, e.y + 1.8, e.z, '📡 TARGET SPOTTED', '#48dbfb', 1); if (nAl) A.toast('👁️ Spyware <b>reported your location</b> - ' + nAl + ' more malware ' + (nAl === 1 ? 'is' : 'are') + ' coming for you!'); }
        if (e.type === 'worm' && (e.rep = (e.rep || rnd(3, 6)) - dt) <= 0) { e.rep = rnd(5, 8); copyWorm(e); }
        if (e.type === 'rootkit' && (e.clk = (e.clk || 0) - dt) <= 0) { e.clk = 1; enemies.forEach(function (o) { if (o.alive && o !== e && !o.t.boss && !o.t.node && Math.hypot(o.x - e.x, o.z - e.z) < 9) o.cloakT = 1.6; }); }
      }
      if (e.state === 'chase' && (safe || home > 22 || d > 26)) e.state = 'return';
      if (e.state === 'return' && home < 2) { e.state = 'idle'; e.hp = Math.min(e.max, e.hp + e.max * 0.5); }
      e.cd -= dt;
      var mvx = 0, mvz = 0, spd = e.t.spd * (e.stun > 0 ? 0 : 1);
      if (e.t.minion) {
        // bots orbit their C&C server, then dive at the player
        var nd = e.node && e.node.alive ? e.node : null;
        if (nd && e.state !== 'chase') { e.orb += dt * 1.2; var tx = nd.x + Math.cos(e.orb) * 3.4, tz = nd.z + Math.sin(e.orb) * 3.4; mvx = tx - e.x; mvz = tz - e.z; spd = Math.min(spd, Math.hypot(mvx, mvz) * 3); }
        else if (e.state === 'chase') { mvx = dx; mvz = dz; }
        if (nd && nd.state === 'chase' && d < 16 && !safe) e.state = 'chase';
        if (nd && e.state === 'chase' && Math.hypot(e.x - nd.x, e.z - nd.z) > 18) e.state = 'idle';
      } else if (e.state === 'idle') {
        e.wanderT -= dt; if (e.wanderT <= 0) { e.wanderT = rnd(2, 5); var wa = Math.random() * 6.28, wr = rnd(0, 6); var wx = e.hx + Math.cos(wa) * wr, wz = e.hz + Math.sin(wa) * wr; e.wander = openAt(wx, wz, 0.45) ? [wx, wz] : [e.hx, e.hz]; }
        mvx = e.wander[0] - e.x; mvz = e.wander[1] - e.z; spd *= 0.35; if (Math.hypot(mvx, mvz) < 0.5) spd = 0;
        if (e.disguised || e.t.node) spd = 0;
      } else if (e.state === 'return') { mvx = e.hx - e.x; mvz = e.hz - e.z; spd *= 1.2; }
      else if (e.state === 'chase') {
        if (e.t.swarm) {   // (v442) the DDoS flood just rolls over you: inside it you can hardly move, and the traffic keeps hitting you
          if (d > 0.8) { mvx = dx; mvz = dz; } else spd = 0;
          if (d < e.t.range && Math.abs(p.y - e.y) < 2.5) { drag = Math.min(drag, 0.45); if (!atk.ddosTold) { atk.ddosTold = 1; A.toast('🌊 A <b>DDoS flood</b> is jamming you - you can barely move inside it. Real denial-of-service attacks flood a server with traffic so nobody else can get through.'); }
            if (e.cd <= 0 && e.stun <= 0) { e.cd = e.t.cd; hurtPlayer(e.dmg * 0.6, e); } }
        } else if (e.t.ranged) {
          var want = e.t.node ? 0 : 9; if (d > want + 2) { mvx = dx; mvz = dz; } else if (d < want - 2) { mvx = -dx; mvz = -dz; } else { mvx = -dz; mvz = dx; spd *= 0.5; }
          if (e.flee > 0) { mvx = -dx; mvz = -dz; spd *= 1.35; }   // (spyware off with what it stole)
          if (e.cd <= 0 && d < e.t.range + 4 && e.stun <= 0 && !(e.flee > 0)) {
            e.cd = e.t.cd * rnd(0.8, 1.2);
            var sy = e.y + 0.8 * e.t.size, ty = p.y + 1, l = Math.hypot(dx, ty - sy, dz), c = hx(e.t.col2);
            if (e.t.node) { for (var v = -1; v <= 1; v++) { var ca = Math.cos(v * 0.25), sa = Math.sin(v * 0.25), rx = dx * ca - dz * sa, rz = dx * sa + dz * ca; shoot('e', e.x, sy + 1.5, e.z, rx / l, (ty - sy) / l, rz / l, 14, e.dmg, { col: c, r: 0.3, src: e }); } }
            else if (e.type === 'adware') { for (var av = -1; av <= 1; av++) { var aca = Math.cos(av * 0.22), asa = Math.sin(av * 0.22), adx = dx * aca - dz * asa, adz = dx * asa + dz * aca, tf = 1.1 + av * 0.12; shoot('e', e.x, sy, e.z, adx / d * 0.7, 0, adz / d * 0.7, 1, e.dmg * 0.6, { vx: adx / tf, vz: adz / tf, vy: 0.5 * 18 * tf + (p.y - sy) / tf, g: 18, col: c, r: 0.35, src: e, ad: 1, life: 3 }); } }
            else if (e.type === 'phisher') { var lu = e.lure || [e.x, sy + 0.8, e.z], lx = p.x - lu[0], ly = ty - lu[1], lz = p.z - lu[2], ll = Math.hypot(lx, ly, lz) || 1;   // (v442: it casts its line from the lure)
              shoot('e', lu[0], lu[1], lu[2], lx / ll, ly / ll, lz / ll, 15, e.dmg, { col: c, r: 0.26, src: e, hook: 1, life: 1.1 }); A.Audio.play('click'); }
            else shoot('e', e.x, sy, e.z, dx / l, (ty - sy) / l, dz / l, 17, e.dmg, { col: c, r: 0.25, src: e });
          }
        } else {
          // (v243) flanking: with others after you too, each comes at you from its own side rather than all down one line
          if (d > e.t.range * 0.8) { if (CHASE > 1 && d > 2.6 && !e.t.brute) { var fa = (e.id * 2.39996) % 6.283; mvx = dx + Math.sin(fa) * Math.min(2.2, d * 0.4); mvz = dz + Math.cos(fa) * Math.min(2.2, d * 0.4); } else { mvx = dx; mvz = dz; } }
          // (v243) the lunge: from three to six and a half metres it crouches - the red "!" - and then leaps at you; sidestep it
          if (!e.t.brute) { if (e.lcd === undefined) { e.lcd = rnd(1.5, 3); e.lw = 0; e.lunge = 0; } e.lcd -= dt;
            if (e.lw > 0) { spd = 0; e.lw -= dt; if (e.lw <= 0) { var ll = d || 1; e.vx = dx / ll * 12; e.vz = dz / ll * 12; e.lunge = 0.42; e.lhit = false; A.Audio.play('click'); } }
            else if (e.lunge > 0) { e.lunge -= dt; spd = 0; if (!e.lhit && d < e.t.range + 0.35 && Math.abs(p.y - e.y) < 2) { e.lhit = true; hurtPlayer(e.dmg, e); p.vx += dx / (d || 1) * 6; p.vz += dz / (d || 1) * 6; } }
            else if (e.lcd <= 0 && d > 3 && d < 6.5 && e.wind <= 0 && e.stun <= 0 && Math.abs(p.y - e.y) < 1.5) { e.lcd = rnd(3.5, 6.5); e.lw = 0.5; } }
          if (e.wind > 0) { spd = 0; e.wind -= dt; if (e.wind <= 0) {
            var reach = e.t.range + (e.t.brute ? 1 : 0.4);
            if (e.t.brute) { A.FX.dust(e.x + Math.sin(e.ry) * 1.6, e.y, e.z + Math.cos(e.ry) * 1.6, 20); A.shake(0.2); A.Audio.play('hit'); }
            var run3 = e.type === 'brute' && (e.combo || 0) < 2, kb = run3 ? 2.5 : e.t.brute ? 14 : 7;   // (v442: the cracker's first two guesses only jolt you - the third throws you)
            if (d < reach && Math.abs(p.y - e.y) < 2.5) { hurtPlayer(e.dmg, e); p.vx += dx / (d || 1) * kb; p.vz += dz / (d || 1) * kb; p.vy = Math.max(p.vy, run3 ? 2 : e.t.brute ? 7 : 4); p.onGround = false; }
            if (e.type === 'brute') { e.combo = (e.combo || 0) + 1; if (e.combo < 3 && d < reach + 2.5 && e.stun <= 0) { e.wind = 0.5; floater(e.x, e.y + 2.6 * e.t.size / 1.45, e.z, pick(GUESS) + '?', e.t.col2, 0.9); } else { e.combo = 0; e.cd = e.t.cd; } }
          } }
          else if (e.cd <= 0 && d < e.t.range + 0.4 && e.stun <= 0) { e.cd = e.t.cd; e.wind = e.t.brute ? 0.6 : 0.32; if (e.type === 'brute') { e.combo = 0; floater(e.x, e.y + 2.6 * e.t.size / 1.45, e.z, pick(GUESS) + '?', e.t.col2, 0.9); } }
        }
      }
      if (e.state === 'chase' || e.wind > 0) e.ry = turn(e.ry, Math.atan2(dx, dz), dt * 8);
      else if (spd > 0 && (mvx || mvz)) e.ry = turn(e.ry, Math.atan2(mvx, mvz), dt * 5);
      var ml = Math.hypot(mvx, mvz), ex0 = e.x, ez0 = e.z;
      if (ml > 0.01 && spd > 0) { e.x += mvx / ml * spd * dt; e.z += mvz / ml * spd * dt; }
      e.x += e.vx * dt; e.z += e.vz * dt; var dk = Math.pow(0.02, dt); e.vx *= dk; e.vz *= dk;
      // keep out of the plaza safe zone
      if (inTown(e.x, e.z, 8) || ((T() * 10 + e.seed | 0) % 6 === 0 && nearPeople(e.x, e.z, SAFE_NPC - 6))) { e.x -= mvx / (ml || 1) * spd * dt * 2 + e.vx * dt; e.z -= mvz / (ml || 1) * spd * dt * 2 + e.vz * dt; e.vx = e.vz = 0; if (e.state === 'chase') e.state = 'return'; }
      if (e.t.fly) {
        var fl = e.t.fly + Math.sin(T() * 2 + e.seed) * 0.4, ground = A.W.groundAt(e.x, e.z); e.y += (ground + fl - e.y) * Math.min(1, dt * 3);
        // bump off buildings
        var cs = A.W.near(e.x, e.z); for (var ci = 0; ci < cs.length; ci++) { var cc = cs[ci]; if (e.x > cc.x0 - 0.5 && e.x < cc.x1 + 0.5 && e.z > cc.z0 - 0.5 && e.z < cc.z1 + 0.5 && cc.top > e.y) { e.y = Math.min(cc.top + 1.2, e.y + dt * 8); } }
      } else {
        e.vy -= 30 * dt; e.y += e.vy * dt; A.W.collide(e, 0.45 * e.t.size, 1.4 * e.t.size); if (e.y < A.W.groundAt(e.x, e.z) - 1.5) { e.x = e.hx; e.z = e.hz; e.y = A.W.groundAt(e.x, e.z) + 0.2; }
      }
      if (wet(e.x, e.z) && !wet(ex0, ez0, 0.5)) { e.x = ex0; e.z = ez0; e.vx = e.vz = 0; if (e.state === 'return') { e.hx = ex0; e.hz = ez0; } }   // (it stops at the water's edge)
      else if (wet(e.x, e.z, 0.5)) { e.x = e.hx; e.z = e.hz; e.y = A.W.groundAt(e.x, e.z) + (e.t.fly || 0.2); e.vx = e.vz = 0; e.state = 'return'; }   // (in it somehow: back home)
      // separation
      for (var j = i + 1; j < enemies.length; j++) { var o = enemies[j]; if (!o.alive) continue; var sx = o.x - e.x, sz = o.z - e.z, sd = Math.hypot(sx, sz), rr = 0.5 * (e.t.size + o.t.size); if (sd < rr && sd > 0.001) { var pu = (rr - sd) * 0.5; e.x -= sx / sd * pu; e.z -= sz / sd * pu; o.x += sx / sd * pu; o.z += sz / sd * pu; } }
      // push player out of big enemies
      if (d < 0.5 * e.t.size + 0.4 && Math.abs(p.y - e.y) < 1.5 * e.t.size && !e.t.fly) { var pu2 = (0.5 * e.t.size + 0.4 - d); p.x += dx / (d || 1) * pu2; p.z += dz / (d || 1) * pu2; }
      if (e.type === 'worm') { var t0 = e.trail[0]; if (!t0 || Math.hypot(e.x - t0[0], e.z - t0[2]) > 0.1) { e.trail.unshift([e.x, e.y, e.z]); if (e.trail.length > 30) e.trail.pop(); } else t0[1] = e.y; }   // (by distance: the body lies along the ground it crossed)
    }
    bossOn = bossNear; BC.speedDrag = drag;
    nodeFix();
    // respawn
    zones.forEach(function (z) {
      var nd = z.node, dn = nd ? Math.hypot(nd.x - p.x, nd.z - p.z) : 1e9;
      if (nd && dn < 6 && !nd.seen) { nd.seen = true; var al0 = zoneAlive(z); A.toast(nd.icon + ' <b>' + nd.kind[0].toUpperCase() + nd.kind.slice(1) + '</b> · ' + z.name + ' · ' + (nd.inf ? '☣️ infected - it powers THE GLITCH. Delete every piece of malware here to clean it.' : Math.round(nd.hp) + '% · ' + (al0 ? al0 + ' malware attacking it - delete them before it is infected.' : 'safe for now.'))); }
      if (nd && dn > 14) nd.seen = false;
      if (z.side && !z.woke && Math.hypot(z.cx - p.x, z.cz - p.z) < z.r1 + 45) z.woke = true;   // (v311: a side area's device is attacked once you have been out there)
      if (nd && !z.secured && !nd.inf && (!z.side || z.woke || nd.hp < 100)) { var al = zoneAlive(z);
        if (al > 0) { nd.hp -= dt * 0.025 * Math.min(6, al);   // (some fifteen to twenty minutes for a zone left to its malware)
          if (nd.hp < 50 && !nd.warned && Math.hypot(nd.x - p.x, nd.z - p.z) < z.r1 + 60) { nd.warned = true; A.toast('⚠️ Malware is breaking into the ' + nd.kind + ' in <b>' + z.name + '</b> - ' + Math.round(nd.hp) + '% left. Delete it before it is infected!'); }
          if (nd.hp <= 0) { nd.hp = 0; nd.inf = true; var g2 = G(); if (g2) { g2.nodes = g2.nodes || {}; g2.nodes[z.id] = 0; }
            A.banner('☣️ ' + nd.kind + ' infected', z.name + ' - THE GLITCH grows stronger<small>' + infected() + ' infected node' + (infected() === 1 ? '' : 's') + ' now power its shield. Secure the zone to clean it.</small>', '#ff3b3b'); } } }
      // (no respawning: what is deleted stays deleted; a cleared zone stays clear)
    });
    // (NotPetya, the final boss, does not come back once deleted)
    if ((atk.sweep = (atk.sweep || 0) + dt) > 4) { atk.sweep = 0; enemies = enemies.filter(function (e) { return e.alive || e.deadT < 3; }); }
    // shots
    for (var si = shots.length - 1; si >= 0; si--) {
      var s = shots[si]; s.life -= dt; s.vy -= s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
      if (s.from === 'p' && (s.bolt || s.shell) && A.FX && Math.random() < (s.shell ? 0.9 : 0.6)) A.FX.spawn({ x: s.x - s.vx * 0.012, y: s.y - s.vy * 0.012, z: s.z - s.vz * 0.012, vx: 0, vy: s.shell ? 0.6 : 0, vz: 0, life: s.shell ? 0.45 : 0.16, size: s.shell ? 0.16 : s.r * 0.7, grow: s.shell ? 0.8 : -0.6, a: s.shell ? 0.55 : 0.8, col: s.shell ? [0.35, 0.3, 0.28] : s.col, glow: s.shell ? 0 : 1, drag: 1 });   // (v481: a trail behind each shot)
      var dead = s.life <= 0;
      var sg = A.W.groundAt(s.x, s.z);
      if (!dead && s.y < sg + 0.05) { dead = true; if (s.aoe) explode(s.x, sg + 0.1, s.z, s.aoe, s.dmg, s.col); else if (s.ad) { if (Math.hypot(s.x - p.x, s.z - p.z) < 2.2 && Math.abs(p.y - sg) < 1.5) hurtPlayer(s.dmg, s.src); A.FX.dust(s.x, sg + 0.1, s.z, 6); } }
      if (!dead && hitsWall(s)) { dead = true; if (s.aoe) explode(s.x, s.y, s.z, s.aoe, s.dmg, s.col); else { A.FX.dust(s.x, s.y, s.z, 4); if (s.from === 'p') sparks(s.x, s.y, s.z, s.col, 5); } }
      if (!dead && s.from === 'p') {
        for (var ei = 0; ei < enemies.length; ei++) { var en = enemies[ei]; if (!en.alive || s.hit[en.id]) continue; var cy = en.y + 0.8 * en.t.size; if (Math.hypot(en.x - s.x, cy - s.y, en.z - s.z) < en.t.size * 0.75 + s.r) {
          if (s.aoe) { explode(s.x, s.y, s.z, s.aoe, s.dmg, s.col); dead = true; break; }
          var sl = Math.hypot(s.vx, s.vz) || 1; hurtEnemy(en, s.dmg, s.vx / sl, s.vz / sl); sparks(s.x, s.y, s.z, s.col, s.pierce ? 12 : 7); s.hit[en.id] = 1; if (!s.pierce) { dead = true; break; } } }
      } else if (!dead && s.from === 'e') {
        if (Math.hypot(p.x - s.x, p.y + 0.9 - s.y, p.z - s.z) < 0.75 + s.r) { hurtPlayer(s.dmg, s.src); dead = true; }
      }
      if (dead) shots.splice(si, 1);
    }
    for (var fi = floaters.length - 1; fi >= 0; fi--) { floaters[fi].age += dt; if (floaters[fi].age > 1.2) floaters.splice(fi, 1); }
    updateBar();
  }
  function hitsWall(s) { var cs = A.W.near(s.x, s.z); for (var i = 0; i < cs.length; i++) { var c = cs[i]; if (s.x > c.x0 && s.x < c.x1 && s.z > c.z0 && s.z < c.z1 && s.y < c.top && s.y > (c.bottom || 0)) return true; } return false; }
  var TIP = { blaster: [0, 0.024, 0.3], scanner: [0, 0.03, 0.31], launcher: [0, 0.05, 0.37], cannon: [0, 0.035, 0.62] }, WK = 1.3, GO = [0.065, -0.012];   // (GO: the grip's place in the fist, along the forearm and up; the barrels' ends; the weapons drawn 1.3 times life size in the hand)
  function muzzle(p, w) {
    var g = G(), tip = TIP[w ? w.id : g.wpn] || [0, 0.03, 0.3];
    if (p.third && p.handMW) { var m = p.handMW, F = nz([-m[4], -m[5], -m[6]]), U = nz([m[8], m[9], m[10]]), O = [m[12], m[13], m[14]], k = WK, a2 = GO[0] + tip[2] * k, b2 = GO[1] + tip[1] * k;
      return [O[0] + F[0] * a2 + U[0] * b2, O[1] + F[1] * a2 + U[1] * b2, O[2] + F[2] * a2 + U[2] * b2]; }
    if (!p.third && A.cam) { var e = A.cam.eye, yaw = p.yaw || 0, pt = p.pitch || 0, cp = Math.cos(pt), D = [-Math.sin(yaw) * cp, -Math.sin(pt), -Math.cos(yaw) * cp], Rt = [Math.cos(yaw), 0, -Math.sin(yaw)], U2 = nz(cross(Rt, D)), f = 0.3 + tip[2] * 0.62, u = -0.17 + tip[1] * 0.62;
      return [e[0] + D[0] * f + Rt[0] * 0.15 + U2[0] * u, e[1] + D[1] * f + Rt[1] * 0.15 + U2[1] * u, e[2] + D[2] * f + Rt[2] * 0.15 + U2[2] * u]; }
    var sc = (g.look.scale || 1), ry = atk.aimYaw !== undefined ? atk.aimYaw : p.ry, fx = Math.sin(ry), fz = Math.cos(ry), rx = Math.cos(ry), rz = -Math.sin(ry);
    return [p.x + rx * 0.5 * sc + fx * 0.9 * sc, p.y + 1.05 * sc, p.z + rz * 0.5 * sc + fz * 0.9 * sc]; }
  function flash(at, w, big) { var c = hx(w.col); atk.mflash = { p: at, t: 0.07, c: c, big: big ? 1.6 : 1 };
    for (var i = 0; i < (big ? 10 : 5); i++) { var a = Math.random() * 6.283, v = rnd(1, big ? 5 : 3); A.FX.spawn({ x: at[0], y: at[1], z: at[2], vx: Math.cos(a) * v + atk.dir[0] * 3, vy: rnd(-1, 2), vz: Math.sin(a) * v + atk.dir[1] * 3, life: rnd(0.08, 0.18), size: rnd(0.05, 0.11) * (big ? 1.6 : 1), grow: -0.5, a: 1, col: i % 2 ? c : [1, 1, 0.85], glow: 1, drag: 4 }); } }
  function sparks(x, y, z, c, n) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = rnd(2, 6); A.FX.spawn({ x: x, y: y, z: z, vx: Math.cos(a) * v, vy: rnd(0, 5), vz: Math.sin(a) * v, g: 12, life: rnd(0.15, 0.35), size: rnd(0.04, 0.09), grow: -0.6, a: 1, col: i % 3 ? c : [1, 1, 0.9], glow: 1, drag: 2 }); } }
  function beam(w, dt) {
    var p = A.player, tg = aimDir(w), d = atk.dir, sx = p.x + d[0] * 0.7, sz = p.z + d[1] * 0.7, sy = p.y + 1.1, len = w.range, hit = null;
    if (bodyOff() > 0.5) return;   // (v481: turning to the aim first)
    enemies.forEach(function (e) {
      if (!e.alive) return; var ex = e.x - sx, ez = e.z - sz, along = ex * d[0] + ez * d[1]; if (along < 0 || along > len) return;
      var perp = Math.abs(ex * d[1] - ez * d[0]); if (perp > e.t.size * 0.7 + 0.4 || Math.abs(e.y + 0.6 * e.t.size - sy) > 2 + e.t.size) return;
      if (e.hidden) e.reveal = 6;
      if (!hit || along < hit.a) hit = { e: e, a: along };
    });
    if (hit) { len = hit.a; hit.e._beam = (hit.e._beam || 0) + dt; if (hit.e._beam > 0.25) { hurtEnemy(hit.e, wdmg(w) * hit.e._beam); hit.e.flash = 0.05; hit.e._beam = 0; } }
    var mz = muzzle(p, w), ap = atk.aim, bl = Math.hypot(ap[0] - mz[0], ap[2] - mz[2]) || 1, bk = Math.min(1, (len + 0.7) / bl);
    atk.beam = { a: mz, b: hit ? [hit.e.x, hit.e.y + 0.7 * hit.e.t.size, hit.e.z] : [mz[0] + (ap[0] - mz[0]) * bk, mz[1] + (ap[1] - mz[1]) * bk, mz[2] + (ap[2] - mz[2]) * bk] };
    if (hit && Math.random() < 0.5) sparks(atk.beam.b[0], atk.beam.b[1], atk.beam.b[2], hx(w.col), 2);
    if (Math.random() < 0.3) A.Audio.play('talk');
  }
  function turn(a, b, k) { var d = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; return a + d * Math.min(1, k); }
  function T() { return A.T(); }
  function floater(x, y, z, txt, col, sc) { floaters.push({ x: x, y: y, z: z, txt: txt, col: col, sc: sc || 1, age: 0 }); }

  // ---------------- drawing (3D) ----------------
  // (v307) an area the malware holds looks it: the ground blighted - dark rot spreading over it, cracks of sick magenta light pulsing
  //  in it - litter blown about and things knocked over, nobody about (js/life.js, js/play.js), and in it the air dark and bruised (a
  //  tint over the view, deepest inside its ring). Cleared, it all lifts: the ground clean, the litter gone, the light back
  function blightOf(z, zi) { if (z.blight) return z.blight; var B = z.blight = { spots: [], cracks: [], litter: [] }, k = 0;
    function rr() { k++; var v = Math.sin((zi + 1) * 91.7 + k * 12.9898) * 43758.5453; return v - Math.floor(v); }
    function ok(x, zz) { return !(A.W.inside && A.W.inside(x, zz, 0.5)) && !wet(x, zz, 1.0) && !onRoad(x, zz, 1.0) && !(A.W.builtNear && A.W.builtNear(x, zz, 3)); }   // (v311: nor by the houses and sheds)   // (on the grass and the yards, not the roads and paths)
    function gy(x, zz, r) { var y = A.W.groundAt(x, zz); for (var q = 0; q < 6; q++) y = Math.max(y, A.W.groundAt(x + Math.cos(q) * r, zz + Math.sin(q) * r)); return y; }
    var R1 = z.r1 + 5, n = Math.round(z.r1 * 1.5);
    for (var i = 0, nc = 0; i < n * 3 && nc < n; i++) { var a = rr() * 6.283, d = Math.sqrt(rr()) * R1, x = z.cx + Math.cos(a) * d, zz = z.cz + Math.sin(a) * d, r = 0.9 + rr() * 1.6; if (!ok(x, zz)) continue; nc++;
      for (var sb = 0, ns = 3 + Math.floor(rr() * 3); sb < ns; sb++) { var sa = rr() * 6.283, sd = rr() * r * 0.7, sx = x + Math.cos(sa) * sd, sz = zz + Math.sin(sa) * sd, sr = r * (0.3 + rr() * 0.45); if (!ok(sx, sz)) continue;   // (a blot of rot: a few patches run together, ragged at the edge)
        B.spots.push([sx, gy(sx, sz, sr * 0.8) + 0.01 + sb * 0.003, sz, sr, rr() * 3, Math.floor(rr() * 5), 0.55 + rr() * 0.6]); } }
    for (i = 0; i < n * 2 && B.cracks.length < Math.round(n * 0.6); i++) { var a2 = rr() * 6.283, d2 = Math.sqrt(rr()) * z.r1, x2 = z.cx + Math.cos(a2) * d2, z2 = z.cz + Math.sin(a2) * d2, L = 1.2 + rr() * 2.6; if (!ok(x2, z2)) continue;
      B.cracks.push([x2, gy(x2, z2, L / 2) + 0.03, z2, L, rr() * 3.14, rr() * 6]); }
    for (i = 0; i < 40 && B.litter.length < 14; i++) { var a3 = rr() * 6.283, d3 = Math.sqrt(rr()) * z.r1, x3 = z.cx + Math.cos(a3) * d3, z3 = z.cz + Math.sin(a3) * d3; if (!ok(x3, z3)) continue;
      B.litter.push([x3, A.W.groundAt(x3, z3), z3, rr() * 6.28, B.litter.length % 7]); }
    return B; }
  function drawBlight(sh) { if (sh) return; var R = A.R, M4 = BC.M4, mc = R.meshCache, cyl = mc.cyl, box = mc.box, rb = mc.rbox || box, cone = mc.cone; if (!cyl || !box) return;
    var ex = A.cam.eye[0], ez = A.cam.eye[2], t = T();
    zones.forEach(function (z, zi) { if (z.secured || Math.abs(z.cx - ex) > z.r1 + 140 || Math.abs(z.cz - ez) > z.r1 + 140) return; var B = blightOf(z, zi);
      var RC = [[0.2, 0.17, 0.11], [0.29, 0.26, 0.15], [0.16, 0.12, 0.16], [0.12, 0.11, 0.09], [0.36, 0.33, 0.18]];   // (dead earth, withered grass, a bruised purple, soot, straw)
      B.spots.forEach(function (q) { if (Math.abs(q[0] - ex) > 90 || Math.abs(q[2] - ez) > 90 || !R.inView(q[0], q[1], q[2], q[3] * 1.2 + 0.2)) return; R.draw(cyl, M4.trs(q[0], q[1], q[2], q[4], q[3] * 2, 0.02, q[3] * 2 * q[6]), RC[q[5]], 0); });
      var pu = 0.55 + 0.45 * Math.sin(t * 2.2 + zi), zq = zrgb(z), ZC = zq ? [zq[0] * 0.85, zq[1] * 0.85, zq[2] * 0.85] : [0.85, 0.12, 0.62];   // (v442: its cracks glow its colour)
      B.cracks.forEach(function (q) { if (Math.abs(q[0] - ex) > 70 || Math.abs(q[2] - ez) > 70 || !R.inView(q[0], q[1], q[2], q[3] + 0.2)) return; var p2 = 0.5 + 0.5 * Math.sin(t * 2.6 + q[5]);
        R.draw(box, M4.trs(q[0], q[1], q[2], q[4], q[3], 0.02, 0.07), ZC, 0.4 + 0.9 * p2 * pu);
        R.draw(box, M4.trs(q[0] + Math.cos(q[4]) * q[3] * 0.3, q[1], q[2] - Math.sin(q[4]) * q[3] * 0.3, q[4] + 0.7, q[3] * 0.45, 0.02, 0.05), [0.6, 0.1, 0.85], 0.3 + 0.7 * p2); });
      B.litter.forEach(function (q) { if (Math.abs(q[0] - ex) > 60 || Math.abs(q[2] - ez) > 60 || !R.inView(q[0], q[1], q[2], 0.6)) return; var k = q[4], y = q[1];
        if (k < 3) R.draw(box, M4.trs(q[0], y + 0.01, q[2], q[3], 0.22, 0.008, 0.3), [0.86, 0.84, 0.78], 0);                                   // (a sheet of paper)
        else if (k === 3) R.draw(cyl, M4.trs(q[0], y + 0.05, q[2], q[3], 0.1, 0.12, 0.1, Math.PI / 2), [0.75, 0.15, 0.15], 0);                 // (a can, on its side)
        else if (k === 4) { R.draw(cyl, M4.trs(q[0], y + 0.24, q[2], q[3], 0.48, 0.62, 0.48, Math.PI / 2), [0.18, 0.2, 0.22], 0);             // (a bin knocked over, its rubbish spilt)
          for (var j = 0; j < 4; j++) R.draw(box, M4.trs(q[0] + Math.cos(q[3] + j) * (0.5 + j * 0.15), y + 0.02, q[2] - Math.sin(q[3] + j) * (0.5 + j * 0.15), q[3] + j, 0.18, 0.03, 0.14), j % 2 ? [0.82, 0.8, 0.74] : [0.3, 0.45, 0.25], 0); }
        else if (k === 5 && cone) R.draw(cone, M4.trs(q[0], y + 0.16, q[2], q[3], 0.32, 0.55, 0.32, Math.PI / 2), [1, 0.45, 0.08], 0);       // (a traffic cone knocked flat)
        else R.draw(box, M4.trs(q[0], y + 0.02, q[2], q[3], 0.5, 0.04, 0.35), [0.45, 0.33, 0.2], 0); });                                     // (a flattened cardboard box)
    }); }
  var GLOOM = null;
  function gloomTick() { if (!GLOOM) { var cv = document.getElementById('c'); if (!cv || !cv.parentNode) return; GLOOM = document.createElement('div'); GLOOM.id = 'gloom';
      GLOOM.style.cssText = 'position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity .8s;background:radial-gradient(ellipse at 50% 45%, rgba(40,10,55,.32) 0%, rgba(22,4,32,.55) 55%, rgba(6,0,12,.85) 100%)';
      cv.parentNode.insertBefore(GLOOM, cv.nextSibling); }
    var p = A.player, k = 0; if (p && A.mode() !== 'off' && !(A.W.inside && A.W.inside(p.x, p.z, 0))) zones.forEach(function (z) { if (z.secured) return; var d = Math.hypot(z.cx - p.x, z.cz - p.z); k = Math.max(k, Math.min(1, Math.max(0, (z.r1 + 30 - d) / 30))); });
    var o = (0.75 * k).toFixed(2); if (GLOOM.style.opacity !== o) GLOOM.style.opacity = o; }
  function draw(sh) {
    // (v181: the malware in the characters' toy materials - cartoon-lit gloss shells, polished trims - whatever the world's style)
    var SK = 1, SO = [0, 0, 0];   // (v444: a mini boss is its kind's own model, scaled up about its feet)
    var ED = function (mesh, m, col, glow, mat) { if (SK !== 1) { var q = m.slice(); for (var k = 0; k < 12; k++) if ((k & 3) !== 3) q[k] *= SK; q[12] = SO[0] + (m[12] - SO[0]) * SK; q[13] = SO[1] + (m[13] - SO[1]) * SK; q[14] = SO[2] + (m[14] - SO[2]) * SK; m = q; }
      A.R.draw(mesh, m, col, glow, mat === 9 ? 29 : (mat === undefined || mat === 0 || mat === 3) ? 28 : mat); };
    function SP(p) { return SK === 1 ? p : [SO[0] + (p[0] - SO[0]) * SK, SO[1] + (p[1] - SO[1]) * SK, SO[2] + (p[2] - SO[2]) * SK]; }
    var g = G(); if (!g) return;
    var R = A.R, M4 = BC.M4, mc = R.meshCache, sph = mc.sphere, box = mc.box, rb = mc.rbox || box, oct = mc.octa, tor = mc.torus, cyl = mc.cyl, cone = mc.cone, t = T();
    var ex = A.cam.eye[0], ez = A.cam.eye[2], lim = sh ? 40 : 80;
    drawBlight(sh);
    // the zones' network nodes: a grey mast with its device on top and a status light - green, amber while under attack, red infected
    zones.forEach(function (z) { var n = z.node; if (!n || Math.abs(n.x - ex) > 120 || Math.abs(n.z - ez) > 120) return;
      var y0 = n.y, att = !z.secured && !n.inf && zoneAlive(z) > 0, col = n.inf ? [1, 0.2, 0.25] : att ? [1, 0.7, 0.15] : [0.25, 1, 0.6], pulse = n.inf || att ? 0.6 + 0.4 * Math.sin(t * 6) : 0.8;
      R.draw(cyl || box, M4.trs(n.x, y0 + 1.6, n.z, 0, 0.14, 3.2, 0.14), [0.55, 0.58, 0.62, 1], 0);
      if (sh) return;
      R.draw(box, M4.trs(n.x, y0 + 3.35, n.z, t * (n.inf ? 0 : 0.4), 0.55, 0.4, 0.4), [0.2, 0.22, 0.26, 1], 0);
      R.draw(sph, M4.trs(n.x, y0 + 3.75, n.z, 0, 0.22, 0.22, 0.22), col.concat([1]), pulse);
      R.draw(box, M4.trs(n.x, y0 + 0.06, n.z, 0, 1.4, 0.12, 1.4), [0.3, 0.32, 0.36, 1], 0);
      if (n.inf) R.draw(tor || sph, M4.trs(n.x, y0 + 2.2 + 0.3 * Math.sin(t * 3), n.z, t, 1.1, 0.12, 1.1), [1, 0.15, 0.3, 1], 0.9); });
    for (var i = 0; i < enemies.length; i++) {
      var e = enemies[i]; SK = 1; if (!e.alive) continue;
      if (Math.abs(e.x - ex) > lim || Math.abs(e.z - ez) > lim) continue;
      var inv = e.hidden && e.reveal <= 0; if (inv && (sh || Math.random() < 0.85)) continue;
      if (sh) {   // one simple shape per enemy in the shadow map, and only near the player
        if (Math.hypot(e.x - A.player.x, e.z - A.player.z) > 26) continue;
        ED(e.t.fly ? sph : rb, M4.trs(e.x, e.y + 0.8 * e.t.size, e.z, e.ry, 1.1 * e.t.size, 1.3 * e.t.size, 1.1 * e.t.size), [1, 1, 1, 1], 0); continue;
      }
      if (!R.inView(e.x, e.y + e.t.size, e.z, 2 * e.t.size + (e.type === 'botnet' ? 3 : 0))) continue;
      if (Math.hypot(e.x - ex, e.z - ez) > 55 && e.type !== 'megaware') {   // far away: a cheap low-detail version
        var fc = hx(e.t.col); ED(e.t.fly ? sph : rb, M4.trs(e.x, e.y + 0.8 * e.t.size, e.z, e.ry, 1.1 * e.t.size, 1.3 * e.t.size, 1.1 * e.t.size), [fc[0], fc[1], fc[2], 1], e.flash > 0 ? 1 : 0.15); continue;
      }
      if (e.mini) { SK = e.t.size / TYPES[e.type].size; SO = [e.x, e.t.fly ? e.y - e.t.fly : e.y, e.z]; }
      var s = TYPES[e.type].size, c = hx(e.t.col), c2 = hx(e.t.col2), fl = e.flash > 0 ? 1 : 0, wind = e.wind > 0 ? 0.5 + 0.5 * Math.sin(t * 40) : 0;
      var C = fl ? [1, 1, 1, 1] : [c[0], c[1], c[2], 1], C2 = [c2[0], c2[1], c2[2], 1], gl = fl ? 1 : wind * 0.6;
      var x = e.x, z = e.z, y = e.y, ry = e.ry, bob = Math.sin(t * 6 + e.seed) * 0.08, fx = Math.sin(ry), fz = Math.cos(ry), rx = Math.cos(ry), rz = -Math.sin(ry);
      var eye = function (ox, oy, oz, r, pupil) {   // eyes on the front of a body
        var px = x + rx * ox + fx * oz, pz = z + rz * ox + fz * oz;
        ED(sph, M4.trs(px, y + oy, pz, ry, r, r, r * 0.7), [1, 1, 1, 1], 0.15);
        ED(sph, M4.trs(px + fx * r * 0.45, y + oy, pz + fz * r * 0.45, ry, r * 0.5, r * 0.55, r * 0.35), pupil || [0.05, 0.05, 0.08, 1], pupil ? 1 : 0);
      };
      var DK2 = [c2[0] * 0.5, c2[1] * 0.5, c2[2] * 0.5, 1], NEON2 = fl ? [1, 1, 1, 1] : [0.3, 1, 0.95, 1];
      switch (e.type) {
        case 'virus':   // (v198) a virion as an electron microscope shows one: a dark knobbly capsid studded all over with club-shaped spike
          //  proteins, a sickly glow pulsing out between the knobs, splinters of corrupted data drifting round it - no face, nothing cute
          var vy = y + 0.95 + bob, pu = 0.5 + 0.5 * Math.sin(t * 3 + e.seed), sq = 1 + Math.sin(t * 5 + e.seed) * 0.03 + (e.flash > 0 ? 0.1 : 0), VR = 0.5, spin = t * 0.35 + e.seed;
          var gy3 = (c[0] + c[1] + c[2]) / 3, VD = fl ? [1, 1, 1, 1] : [gy3 * 0.45 + c[0] * 0.15, gy3 * 0.45 + c[1] * 0.15, gy3 * 0.45 + c[2] * 0.15, 1], VK = fl ? [1, 1, 1, 1] : [gy3 * 0.28 + c[0] * 0.06, gy3 * 0.28 + c[1] * 0.06, gy3 * 0.28 + c[2] * 0.06, 1], VG = [c[0] * 0.55, c[1] * 0.6, c[2] * 0.45, 1], VS = [c2[0] * 0.7, c2[1] * 0.45 + 0.04, c2[2] * 0.45 + 0.04, 1];
          ED(sph, M4.trs(x, vy, z, spin, VR * 1.9 * sq, VR * 1.9 / sq, VR * 1.9 * sq), VG, 0.12 + 0.3 * pu + gl, 0);   // (the glowing membrane)
          var fib = function (k, n) { var a1 = k * 2.39996 + spin, a2 = Math.acos(1 - 2 * (k + 0.5) / n); return [Math.sin(a2) * Math.cos(a1), Math.cos(a2), Math.sin(a2) * Math.sin(a1)]; };
          for (var k = 0; k < 40; k++) { var u = fib(k, 40), kr = 0.3 + (k % 3) * 0.035;   // the knobs of the capsid
            ED(sph, M4.trs(x + u[0] * VR * 0.8 * sq, vy + u[1] * VR * 0.8 / sq, z + u[2] * VR * 0.8 * sq, k, kr, kr * 0.75, kr, Math.acos(u[1])), k % 4 ? VD : VK, gl * 0.3, 0); }
          for (var k2 = 0; k2 < 18; k2++) { var v = fib(k2 + 0.5, 18), ph = 0.88 + 0.12 * Math.sin(t * 4 + k2), yaw = Math.atan2(v[0], v[2]), pit = Math.acos(Math.max(-1, Math.min(1, v[1])));
            var L1 = VR + 0.13 * ph, L2 = VR + 0.3 * ph;   // a spike protein: a stalk and a crowned club head
            ED(cyl, M4.trs(x + v[0] * L1, vy + v[1] * L1, z + v[2] * L1, yaw, 0.045, 0.26 * ph, 0.045, pit), VK, 0, 0);
            ED(sph, M4.trs(x + v[0] * L2, vy + v[1] * L2, z + v[2] * L2, yaw, 0.15, 0.11, 0.15, pit), VS, 0.12 + 0.25 * pu, 0); }
          for (var bi = 0; bi < 4; bi++) { var ba = t * 0.9 + bi * 1.571, bry = vy + Math.sin(t * 1.3 + bi) * 0.35;
            ED(box, M4.trs(x + Math.cos(ba) * 1.2, bry, z + Math.sin(ba) * 1.2, ba + t, 0.06, 0.11, 0.02, t * 2 + bi), bi % 2 ? VG : [0.08, 0.09, 0.1, 1], bi % 2 ? 0.8 : 0); }
          break;
        case 'worm':
          // (v192) one long armoured body that follows the ground it has crossed - eleven tapering segments in alternating bands, a
          //  glowing ring at every joint and data shards along its back - humping forward like an inchworm; a big head with glowing
          //  eyes under angry brows, a snapping jaw full of teeth and two antennae flashing like network lights; a tail spike
          var tr = e.trail, NS = 11, pts = [], hurry = e.state === 'chase' ? 1 : 0.45, NEON = fl ? [1, 1, 1, 1] : [c[0] * 0.2, c[1] * 0.42, c[2] * 0.15, 1], DK = [c2[0] * 0.16 + 0.03, c2[1] * 0.16 + 0.03, c2[2] * 0.16 + 0.03, 1];
          C = fl ? [1, 1, 1, 1] : [c[0] * 0.15 + 0.035, c[1] * 0.15 + 0.04, c[2] * 0.12 + 0.03, 1];   // (v198) dark wet chitin, a faint green glow in the joints
          for (var w = 0; w <= NS + 1; w++) { var q = tr[w * 2]; if (!q) { var bk = w * 0.2; q = [x - fx * bk, y, z - fz * bk]; } pts.push(q); }
          var hump = function (w) { return Math.max(0, Math.sin(t * 7 * (0.6 + hurry * 0.6) - w * 0.8)) * 0.24 * hurry + Math.sin(t * 2 + w) * 0.02; };
          var segY = function (w) { var r = 0.34 * (1 - w / (NS + 4)) + 0.07; return [r, pts[w][1] + r * 0.95 + hump(w)]; };
          for (var w2 = NS; w2 >= 1; w2--) {
            var q2 = pts[w2], qn = pts[w2 - 1], sa = Math.atan2(qn[0] - q2[0], qn[2] - q2[2]); if (!isFinite(sa) || (qn[0] === q2[0] && qn[2] === q2[2])) sa = ry;
            var A2 = segY(w2), B2 = segY(w2 - 1), r2 = A2[0], yy = A2[1], pit = -Math.atan2(B2[1] - yy, 0.2);
            ED(sph, M4.trs(q2[0], yy, q2[2], sa, r2 * 1.08, r2, r2 * 1.45, pit), w2 % 2 ? C : DK, gl * 0.4, 0);
            ED(sph, M4.trs(q2[0], yy - r2 * 0.35, q2[2], sa, r2 * 0.9, r2 * 0.55, r2 * 1.3, pit), [0.36, 0.3, 0.24, 1], 0, 0);   // (a pale, ribbed belly)
            [-1, 1].forEach(function (sd) { var lph = Math.sin(t * 14 * hurry + w2 * 1.3 + sd) * 0.35, cs = Math.cos(sa), sn = Math.sin(sa);   // (a pair of short legs on every segment)
              ED(cyl, M4.trs(q2[0] + cs * sd * r2 * 0.62, yy - r2 * 0.62, q2[2] - sn * sd * r2 * 0.62, sa, 0.026, r2 * 0.75, 0.026, lph, sd * 0.85), DK, 0, 0); });
            ED(cyl, M4.trs((q2[0] + qn[0]) / 2, (yy + B2[1]) / 2, (q2[2] + qn[2]) / 2, sa, r2 * 0.93, 0.05, r2 * 0.93, Math.PI / 2 + pit), NEON, 0.25 + 0.2 * Math.sin(t * 3 - w2 * 0.7), 0);   // (the glow seeping from the joint)
            if (w2 < NS) ED(cone, M4.trs(q2[0], yy + r2 * 0.92, q2[2], sa, r2 * 0.16, r2 * 0.5, r2 * 0.3, -0.5), [0.06, 0.06, 0.05, 1], 0, 0);   // (a dorsal spine)
          }
          var tq = pts[NS + 1], tl0 = pts[NS], tA = segY(NS), tsa = Math.atan2(tl0[0] - tq[0], tl0[2] - tq[2]) || ry;
          ED(cone, M4.trs(tq[0], tA[1], tq[2], tsa, 0.12, 0.42, 0.12, -Math.PI / 2), DK, gl * 0.3, 0);   // (the tail spike, pointing back)
          // (v198) the head: an armoured dome of overlapping plates; at the front a round lamprey mouth ringed with hooked teeth that opens
          //  as it closes in, a pair of pincer mandibles either side, clusters of small glossy black eyes, two long segmented feelers
          var hy = y + 0.5 + hump(0), gape = e.state === 'chase' ? 0.6 + 0.4 * Math.sin(t * 9 + e.seed) : 0.35 + 0.1 * Math.sin(t * 2 + e.seed);
          var hp = function (ox, oy, oz) { return [x + rx * ox + fx * oz, hy + oy, z + rz * ox + fz * oz]; };
          ED(sph, M4.trs(x, hy, z, ry, 0.56, 0.5, 0.64), C, gl, 0);   // the head
          for (var pl2 = 0; pl2 < 3; pl2++) { var PP = hp(0, 0.16 - pl2 * 0.02, -0.1 + pl2 * 0.17); ED(sph, M4.trs(PP[0], PP[1], PP[2], ry, 0.52 - pl2 * 0.06, 0.3, 0.32, -0.25), DK, gl * 0.3, 0); }   // (its armour plates)
          var MP = hp(0, -0.04, 0.55); ED(tor, M4.trs(MP[0], MP[1], MP[2], ry, 0.27 + gape * 0.05, 0.27 + gape * 0.05, 0.27, Math.PI / 2), [0.28, 0.12, 0.12, 1], 0, 0);   // (the lip)
          ED(cyl, M4.trs(MP[0] - fx * 0.03, MP[1], MP[2] - fz * 0.03, ry, 0.36 * (0.6 + gape * 0.4), 0.02, 0.36 * (0.6 + gape * 0.4), Math.PI / 2), [0.35, 0.03, 0.06, 1], 0.35 + gape * 0.3, 0);   // (the throat)
          for (var tk = 0; tk < 10; tk++) { var ta = tk / 10 * 6.283 + 0.3, tr2 = 0.12 + gape * 0.05, TX = Math.cos(ta) * tr2, TY = Math.sin(ta) * tr2, TP = hp(TX, -0.04 + TY, 0.58);
            ED(cone, M4.trs(TP[0], TP[1], TP[2], ry, 0.03, 0.1, 0.03, 0, ta + Math.PI / 2), [0.9, 0.86, 0.72, 1], 0.05, 0); }   // (hooked teeth, pointing in)
          [-1, 1].forEach(function (sd) {
            var MD = hp(sd * 0.3, -0.2, 0.45), snap = sd * (0.35 + gape * 0.4);   // (a mandible)
            ED(cone, M4.trs(MD[0], MD[1], MD[2], ry + snap, 0.07, 0.36, 0.05, Math.PI / 2 + 0.2), [0.12, 0.1, 0.07, 1], 0, 0);
            for (var ey = 0; ey < 3; ey++) { var EP = hp(sd * (0.2 + ey * 0.07), 0.2 - ey * 0.05, 0.47 - ey * 0.1); ED(sph, M4.trs(EP[0], EP[1], EP[2], 0, 0.055 - ey * 0.01, 0.055 - ey * 0.01, 0.055 - ey * 0.01), [0.02, 0.02, 0.03, 1], 0, 0);
              ED(sph, M4.trs(EP[0] + fx * 0.03, EP[1] + 0.015, EP[2] + fz * 0.03, 0, 0.015, 0.015, 0.015), [0.9, 0.2, 0.2, 1], 0.7 + (e.state === 'chase' ? 0.3 : 0)); }   // (glossy black eyes, a red glint)
            var sw2 = Math.sin(t * 3 + sd * 2) * 0.2;
            for (var fs = 0; fs < 4; fs++) { var FA = hp(sd * (0.14 + fs * 0.06), 0.42 + fs * 0.13, 0.32 + fs * 0.14 + sw2 * fs * 0.05);   // (a feeler, in segments)
              ED(cyl, M4.trs(FA[0], FA[1], FA[2], ry, 0.022 - fs * 0.003, 0.15, 0.022 - fs * 0.003, -0.75 + sw2, sd * 0.4), DK, 0, 0); } });
          break;
        case 'trojan':
          if (e.disguised) {
            ED(rb, M4.trs(x, y + 0.6, z, ry, 1.2, 1.2, 1.2), [0.95, 0.3, 0.45, 1], 0, 0);
            ED(box, M4.trs(x, y + 0.6, z, ry, 1.24, 1.24, 0.22), [1, 0.85, 0.3, 1], 0.2);
            ED(box, M4.trs(x, y + 0.6, z, ry, 0.22, 1.24, 1.24), [1, 0.85, 0.3, 1], 0.2);
            ED(tor, M4.trs(x, y + 1.32, z, ry, 0.5, 0.5, 0.5, 1.2), [1, 0.85, 0.3, 1], 0.3);
            break;
          }
          // (v193) the Trojan horse itself: a wooden horse of planks on a wheeled platform, a hatch in its flank leaking green light where
          //  the malware hides, a dark mane, glowing eyes
          var WD = fl ? [1, 1, 1, 1] : [0.55, 0.33, 0.17, 1], WD2 = [0.42, 0.24, 0.12, 1], WD3 = [0.3, 0.17, 0.08, 1], ty0 = y + 1.25 + bob * 0.3, roll = e.state === 'chase' ? t * 6 : 0;
          ED(rb, M4.trs(x, y + 0.28, z, ry, 1.2, 0.18, 2.3), WD3, 0, 3);   // the platform
          [[-0.62, 0.8], [0.62, 0.8], [-0.62, -0.8], [0.62, -0.8]].forEach(function (w) { ED(cyl, M4.trs(x + rx * w[0] + fx * w[1], y + 0.25, z + rz * w[0] + fz * w[1], ry, 0.42, 0.1, 0.42, roll, Math.PI / 2), [0.25, 0.15, 0.08, 1], 0, 0); ED(cyl, M4.trs(x + rx * w[0] * 1.06 + fx * w[1], y + 0.25, z + rz * w[0] * 1.06 + fz * w[1], ry, 0.12, 0.12, 0.12, 0, Math.PI / 2), [0.15, 0.15, 0.17, 1], 0, 9); });
          for (var lg = 0; lg < 4; lg++) { var lx = lg % 2 ? 0.3 : -0.3, lz = lg < 2 ? 0.62 : -0.62; ED(rb, M4.trs(x + rx * lx + fx * lz, y + 0.72, z + rz * lx + fz * lz, ry, 0.2, 0.78, 0.2), WD2, 0, 3); }
          ED(rb, M4.trs(x, ty0, z, ry, 0.85, 0.75, 1.75), WD, gl, 3);   // the barrel of the body
          for (var pl = 0; pl < 5; pl++) ED(box, M4.trs(x, ty0 - 0.3 + pl * 0.15, z, ry, 0.87, 0.012, 1.77), WD3, 0);   // (plank seams)
          ED(box, M4.trs(x + rx * 0.44, ty0, z, ry, 0.03, 0.42, 0.6), [0.06, 0.05, 0.04, 1], 0);   // the hatch
          ED(box, M4.trs(x + rx * 0.455, ty0, z, ry, 0.02, 0.34, 0.5), [0.2, 1, 0.4, 1], 0.4 + 0.4 * Math.abs(Math.sin(t * 3 + e.seed)));   // (the light inside)
          ED(rb, M4.trs(x + fx * 0.95, ty0 + 0.55, z + fz * 0.95, ry, 0.42, 0.95, 0.45, -0.45), WD, gl, 3);   // the neck
          ED(rb, M4.trs(x + fx * 1.32, ty0 + 0.98, z + fz * 1.32, ry, 0.42, 0.42, 0.82, 0.25), WD, gl, 3);   // the head
          ED(rb, M4.trs(x + fx * 1.7, ty0 + 0.86, z + fz * 1.7, ry, 0.34, 0.26, 0.3, 0.25), WD2, gl, 3);   // (the muzzle)
          for (var mn = 0; mn < 6; mn++) ED(box, M4.trs(x + fx * (0.72 + mn * 0.12), ty0 + 0.62 + mn * 0.12, z + fz * (0.72 + mn * 0.12), ry, 0.1, 0.26, 0.12, -0.45), [0.12, 0.08, 0.06, 1], 0);   // (the mane)
          [-1, 1].forEach(function (sd) { ED(cone, M4.trs(x + rx * sd * 0.13 + fx * 1.12, ty0 + 1.3, z + rz * sd * 0.13 + fz * 1.12, ry, 0.1, 0.24, 0.07), WD2, 0); });   // (ears)
          ED(rb, M4.trs(x - fx * 0.95, ty0 + 0.1, z - fz * 0.95, ry, 0.14, 0.7, 0.14, 0.5 + Math.sin(t * 4) * 0.15), [0.12, 0.08, 0.06, 1], 0, 3);   // (the tail)
          [-1, 1].forEach(function (sd) { ED(box, M4.trs(x + rx * sd * 0.215 + fx * 1.45, ty0 + 1.08, z + rz * sd * 0.215 + fz * 1.45, ry, 0.02, 0.05, 0.16, 0.25), [1, 0.35, 0.08, 1], 0.7 + 0.3 * Math.sin(t * 5 + sd)); });   // (v198) embers glowing through the eye-slits
          break;
        case 'spyware':   // (v193) a sleek surveillance drone: a shell with four arms and spinning rotors, a big camera lens that turns to watch
          //  you - its iris glowing - a blinking red recording light and a whip antenna
          var sy0 = y + 0.6 + bob, tilt = e.state === 'chase' ? 0.18 : 0.05;
          ED(sph, M4.trs(x, sy0, z, ry, 0.95, 0.42, 1.05, tilt), C, gl, 9);
          ED(sph, M4.trs(x, sy0 + 0.12, z, ry, 0.7, 0.22, 0.78, tilt), [0.32, 0.36, 0.44, 1], 0, 9);   // (the canopy)
          [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (o, oi) { var ox = o[0] * 0.62, oz = o[1] * 0.62, ax = x + rx * ox + fx * oz, az = z + rz * ox + fz * oz;
            ED(box, M4.trs((x + ax) / 2, sy0 + 0.05, (z + az) / 2, ry + Math.atan2(ox, oz), 0.08, 0.06, 0.9), [0.16, 0.18, 0.22, 1], 0, 9);
            ED(cyl, M4.trs(ax, sy0 + 0.12, az, 0, 0.12, 0.16, 0.12), [0.1, 0.1, 0.12, 1], 0, 9);
            ED(cyl, M4.trs(ax, sy0 + 0.22, az, t * 30 + oi, 0.62, 0.015, 0.62), [0.55, 0.6, 0.7, 0.35], 0, 9);   // (rotor blur)
            ED(box, M4.trs(ax, sy0 + 0.23, az, t * 30 + oi, 0.6, 0.02, 0.05), [0.2, 0.22, 0.26, 1], 0, 9); });
          ED(cyl, M4.trs(x + fx * 0.55, sy0 - 0.08, z + fz * 0.55, ry, 0.42, 0.18, 0.42, Math.PI / 2), [0.1, 0.11, 0.13, 1], 0, 9);   // the lens barrel
          ED(sph, M4.trs(x + fx * 0.65, sy0 - 0.08, z + fz * 0.65, ry, 0.36, 0.36, 0.16), [0.04, 0.06, 0.1, 1], 0.1, 9);   // (the glass)
          ED(sph, M4.trs(x + fx * 0.71, sy0 - 0.08, z + fz * 0.71, ry, 0.2, 0.2, 0.08), [c2[0], c2[1], c2[2], 1], 0.9 + 0.1 * Math.sin(t * 8));   // (its iris)
          ED(sph, M4.trs(x + fx * 0.74 + rx * 0.07, sy0 - 0.02, z + fz * 0.74 + rz * 0.07, ry, 0.05, 0.05, 0.03), [1, 1, 1, 1], 1);   // (a glint)
          ED(sph, M4.trs(x + rx * 0.4 + fx * 0.35, sy0 + 0.2, z + rz * 0.4 + fz * 0.35, 0, 0.07, 0.07, 0.07), (Math.floor(t * 2) % 2) ? [1, 0.1, 0.1, 1] : [0.3, 0.05, 0.05, 1], (Math.floor(t * 2) % 2) ? 1 : 0);   // (REC)
          ED(cyl, M4.trs(x - fx * 0.4, sy0 + 0.45, z - fz * 0.4, ry, 0.02, 0.6, 0.02, -0.3 + Math.sin(t * 3) * 0.1), [0.1, 0.1, 0.12, 1], 0, 9);
          ED(sph, M4.trs(x - fx * 0.5, sy0 + 0.75, z - fz * 0.5, 0, 0.06, 0.06, 0.06), [c2[0], c2[1], c2[2], 1], 1);
          break;
        case 'adware':   // (v193) a pop-up window come to life: a framed window with its title bar and three buttons, a cartoon face on its
          //  screen grinning over a flashing BUY NOW banner, a cursor arm waving, little pop-ups orbiting it
          var ay = y + 0.9 + Math.abs(Math.sin(t * 3 + e.seed)) * 0.4, wob = Math.sin(t * 5 + e.seed) * 0.12, ar = ry + wob, ac = Math.cos(ar), as = -Math.sin(ar), af = [Math.sin(ar), Math.cos(ar)];
          var adC = [[1, 0.9, 0.2, 1], [1, 0.3, 0.75, 1], [0.25, 0.95, 1, 1], [0.5, 1, 0.3, 1]][Math.floor(t * 3 + e.seed) % 4];
          ED(rb, M4.trs(x, ay, z, ar, 1.8, 1.3, 0.2), fl ? C : [0.16, 0.17, 0.2, 1], gl, 0);   // the frame (a dark bezel)
          ED(box, M4.trs(x, ay + 0.53, z, ar, 1.78, 0.24, 0.22), [0.22, 0.38, 0.9, 1], 0.25);   // the title bar
          [[0.75, [1, 0.25, 0.25, 1]], [0.55, [1, 0.8, 0.2, 1]], [0.35, [0.3, 0.85, 0.35, 1]]].forEach(function (bt) { ED(box, M4.trs(x + ac * bt[0] + af[0] * 0.12, ay + 0.53, z + as * bt[0] + af[1] * 0.12, ar, 0.14, 0.14, 0.04), bt[1], 0.6); });
          ED(box, M4.trs(x + af[0] * 0.1, ay - 0.08, z + af[1] * 0.1, ar, 1.6, 0.92, 0.03), [0.94, 0.95, 0.97, 1], 0.55);   // the screen (a lit white page)
          ED(box, M4.trs(x + af[0] * 0.12, ay - 0.4, z + af[1] * 0.12, ar, 1.5, 0.14, 0.02), adC, 1.0);   // (the flashing banner)
          // (v198) no face: a scam advert - a photo panel, lines of text, a huge flashing DOWNLOAD button and a tiny fake close box; the
          //  mouse pointer hovers over the button, tapping it
          var sp = function (ox, oy, d) { return [x + ac * ox + af[0] * d, ay + oy, z + as * ox + af[1] * d]; };
          var Q1 = sp(-0.42, 0.06, 0.12); ED(box, M4.trs(Q1[0], Q1[1], Q1[2], ar, 0.6, 0.48, 0.02), [0.85, 0.55, 0.25, 1], 0.5);   // (the photo)
          var Q1b = sp(-0.42, -0.02, 0.13); ED(sph, M4.trs(Q1b[0], Q1b[1], Q1b[2], ar, 0.3, 0.22, 0.02), [0.95, 0.85, 0.3, 1], 0.7);
          for (var tl3 = 0; tl3 < 3; tl3++) { var QT = sp(0.33, 0.22 - tl3 * 0.1, 0.12); ED(box, M4.trs(QT[0], QT[1], QT[2], ar, 0.62 - tl3 * 0.12, 0.045, 0.02), [0.82, 0.84, 0.88, 1], 0.4); }
          var pressed = Math.sin(t * 6) > 0.6, Q2 = sp(0.33, -0.12, 0.12); ED(rb, M4.trs(Q2[0], Q2[1], Q2[2], ar, 0.62, 0.16, 0.03), pressed ? [0.4, 1, 0.45, 1] : [0.15, 0.75, 0.25, 1], pressed ? 1 : 0.6, 0);   // (DOWNLOAD)
          var Q3 = sp(0.74, 0.32, 0.12); ED(box, M4.trs(Q3[0], Q3[1], Q3[2], ar, 0.07, 0.07, 0.02), [0.55, 0.56, 0.6, 1], 0.2);   // (the fake close box)
          var tap = Math.max(0, Math.sin(t * 6)) * 0.06, Q4 = sp(0.5, -0.24 - tap, 0.28);   // the pointer
          ED(cone, M4.trs(Q4[0], Q4[1], Q4[2], ar, 0.09, 0.2, 0.03, 0, 0.5), [1, 1, 1, 1], 0.4); ED(box, M4.trs(Q4[0] + ac * 0.06, Q4[1] - 0.12, Q4[2] + as * 0.06, ar, 0.04, 0.1, 0.03, 0, 0.5), [1, 1, 1, 1], 0.4);
          for (var pp = 0; pp < 3; pp++) { var pa = t * 1.3 + pp * 2.09, pr = 1.5; ED(rb, M4.trs(x + Math.cos(pa) * pr, ay + 0.2 + Math.sin(t * 3 + pp) * 0.3, z + Math.sin(pa) * pr, -pa, 0.42, 0.3, 0.05), [0.92, 0.93, 0.96, 1], 0.2, 0);
            ED(box, M4.trs(x + Math.cos(pa) * pr, ay + 0.31 + Math.sin(t * 3 + pp) * 0.3, z + Math.sin(pa) * pr, -pa, 0.42, 0.07, 0.06), [0.22, 0.38, 0.9, 1], 0.3); }
          break;
        case 'ransomware': case 'megaware':
          // (v193) a hulking armoured enforcer: plated torso in dark steel with gold trim, a hunched head with a glowing visor, heavy
          //  shoulder plates, chains wound round its forearms ending in fists like weights, a big gold padlock glowing on its chest
          var sc = s / 1.8, by = y + 1.65 * sc + bob * 0.5, lean = e.wind > 0 ? -0.35 : 0.08, PLT = fl ? [1, 1, 1, 1] : [0.12, 0.125, 0.14, 1], GLD = [c2[0] * 0.72, c2[1] * 0.6, c2[2] * 0.35, 1], RIM = [c[0] * 1.2, c[1] * 1.2, c[2] * 1.2, 1];
          C = fl ? [1, 1, 1, 1] : [c[0] * 0.38 + 0.03, c[1] * 0.3 + 0.02, c[2] * 0.3 + 0.02, 1];   // (v198) gunmetal and oxblood armour, brass, not toy colours
          var rot = function (ox, oy, oz) { return [x + rx * ox * sc + fx * oz * sc, by + oy * sc, z + rz * ox * sc + fz * oz * sc]; };
          var P0 = rot(0, 0, 0); ED(rb, M4.trs(P0[0], P0[1], P0[2], ry, 1.95 * sc, 1.65 * sc, 1.3 * sc, lean), PLT, gl, 9);   // the torso
          var P1 = rot(0, 0.05, 0.62); ED(rb, M4.trs(P1[0], P1[1], P1[2], ry, 1.55 * sc, 1.35 * sc, 0.2 * sc, lean), C, gl, 3);   // (the chest plate)
          [-0.55, 0.55].forEach(function (oy) { var P2 = rot(0, oy, 0.7); ED(box, M4.trs(P2[0], P2[1], P2[2], ry, 1.6 * sc, 0.06 * sc, 0.06 * sc), GLD, 0.35); });   // (gold trim)
          var P3 = rot(0, 1.2, 0.25); ED(rb, M4.trs(P3[0], P3[1], P3[2], ry, 1.0 * sc, 0.75 * sc, 0.95 * sc, 0.15), PLT, gl, 9);   // the head, hunched forward
          var P4 = rot(0, 1.22, 0.72); ED(box, M4.trs(P4[0], P4[1], P4[2], ry, 0.8 * sc, 0.16 * sc, 0.06 * sc), [1, 0.15 + wind * 0.5, 0.1, 1], 1);   // (the visor)
          var P5 = rot(0, 0.95, 0.66); ED(box, M4.trs(P5[0], P5[1], P5[2], ry, 0.5 * sc, 0.12 * sc, 0.05 * sc), [0.08, 0.08, 0.09, 1], 0);   // (the grille)
          var arm = e.wind > 0 ? 1.6 : Math.sin(t * 4) * 0.2;
          [-1, 1].forEach(function (sd) {
            var SP = rot(sd * 1.12, 0.75, 0.05); ED(rb, M4.trs(SP[0], SP[1], SP[2], ry, 0.95 * sc, 0.5 * sc, 1.0 * sc, 0, -sd * 0.25), C, gl, 3);   // shoulder plate
            var SPt = rot(sd * 1.12, 1.02, 0.05); ED(box, M4.trs(SPt[0], SPt[1], SPt[2], ry, 0.8 * sc, 0.05 * sc, 0.85 * sc, 0, -sd * 0.25), GLD, 0.3);
            var AP = rot(sd * 1.3, 0.0, 0); ED(rb, M4.trs(AP[0], AP[1], AP[2], ry, 0.55 * sc, 1.45 * sc, 0.55 * sc, -arm * 0.5), PLT, gl, 9);   // the arm
            for (var ch = 0; ch < 4; ch++) { var CP = rot(sd * 1.3 + 0.0, -0.25 - ch * 0.18 + arm * 0.1, arm * 0.25); ED(tor, M4.trs(CP[0], CP[1], CP[2], ry + ch * 1.2, 0.62 * sc, 0.62 * sc, 0.62 * sc, ch % 2 ? Math.PI / 2 : 0), [0.55, 0.56, 0.6, 1], 0.1, 9); }   // (chain wound round it)
            var FP = rot(sd * 1.32, -0.85 + arm * 0.3, arm * 0.3); ED(sph, M4.trs(FP[0], FP[1], FP[2], 0, 0.62 * sc, 0.62 * sc, 0.62 * sc), [0.16, 0.16, 0.19, 1], 0, 9);   // the fist
            var LP = rot(sd * 0.5, -1.15, 0); ED(rb, M4.trs(LP[0], y + 0.5 * sc, LP[2], ry, 0.55 * sc, 1.0 * sc, 0.62 * sc), PLT, 0, 9);   // legs
            ED(rb, M4.trs(LP[0] + fx * 0.12 * sc, y + 0.12 * sc, LP[2] + fz * 0.12 * sc, ry, 0.62 * sc, 0.24 * sc, 0.85 * sc), [0.1, 0.1, 0.12, 1], 0, 9); });
          // the padlock on its chest: shackle, body, keyhole
          var KP = rot(0, 0.38, 0.8); ED(tor, M4.trs(KP[0], KP[1], KP[2], ry, 0.45 * sc, 0.45 * sc, 0.45 * sc, Math.PI / 2), [0.75, 0.76, 0.8, 1], 0.2, 9);
          var KB = rot(0, 0.0, 0.8); ED(rb, M4.trs(KB[0], KB[1], KB[2], ry, 0.68 * sc, 0.55 * sc, 0.16 * sc), GLD, 0.12 + 0.1 * Math.sin(t * 3), 9);
          for (var rv = 0; rv < 8; rv++) { var RV = rot((rv % 4 - 1.5) * 0.42, rv < 4 ? 0.6 : -0.6, 0.73); ED(sph, M4.trs(RV[0], RV[1], RV[2], 0, 0.07 * sc, 0.07 * sc, 0.05 * sc), [0.3, 0.3, 0.32, 1], 0, 9); }   // (rivets)
          var KH = rot(0, 0.0, 0.89); ED(sph, M4.trs(KH[0], KH[1] + 0.06 * sc, KH[2], ry, 0.1 * sc, 0.1 * sc, 0.04), [0.08, 0.04, 0.02, 1], 0); ED(box, M4.trs(KH[0], KH[1] - 0.06 * sc, KH[2], ry, 0.06 * sc, 0.16 * sc, 0.04), [0.08, 0.04, 0.02, 1], 0);
          if (e.type === 'megaware') { ED(tor, M4.trs(x, by + 2.2 * sc, z, t, 1.1 * sc, 1.1 * sc, 1.1 * sc), [1, 0.23, 0.23, 1], 1); for (var mk = 0; mk < 6; mk++) { var ma = mk / 6 * 6.283 + t; ED(box, M4.trs(x + Math.cos(ma) * 3.6, by + 1 + Math.sin(t * 2 + mk) * 0.6, z + Math.sin(ma) * 3.6, t * 2, 0.5, 0.5, 0.5), mk % 2 ? [1, 0.23, 0.23, 1] : [0.1, 0.9, 1, 1], 1); } }
          break;
        case 'rootkit':
          var ky = y + 1.0 + bob, al = inv ? 0.25 : 1;
          for (var rk = 0; rk < 3; rk++) ED(oct, M4.trs(x, ky + rk * 0.15, z, t * (rk % 2 ? -1 : 1) + rk, 0.9 - rk * 0.2, 1.4 - rk * 0.3, 0.9 - rk * 0.2), rk === 1 ? C2 : C, rk === 1 ? 0.8 : gl + (inv ? 0.6 : 0), 0);
          ED(sph, M4.trs(x, ky + 0.15, z, t, 0.32, 0.32, 0.32), [0.2, 1, 0.95, 1], 0.6 + 0.4 * Math.sin(t * 4));   // (v198) a cold core, no eyes
          for (var rt = 0; rt < 5; rt++) { var ra = rt * 1.2566 + t * 0.4; ED(cone, M4.trs(x + Math.cos(ra) * 0.5, ky - 0.75, z + Math.sin(ra) * 0.5, ra, 0.1, 0.7, 0.1, Math.PI + 0.35 * Math.cos(ra), 0.35 * Math.sin(ra)), [0.1, 0.06, 0.18, 1], 0, 0); }   // (roots, digging in)
          break;
        case 'botnet':
          ED(cyl, M4.trs(x, y + 0.4, z, 0, 1.6, 0.8, 1.6), [0.3, 0.33, 0.4, 1], 0, 9);
          ED(rb, M4.trs(x, y + 1.9, z, t * 0.3, 1.1, 2.4, 1.1), C, gl, 9);
          for (var bl = 0; bl < 4; bl++) ED(box, M4.trs(x, y + 1.0 + bl * 0.5, z, t * 0.3, 1.14, 0.08, 1.14), [1, 0.23, 0.23, 1], (Math.sin(t * 6 + bl) > 0) ? 1 : 0.2);
          ED(cone, M4.trs(x, y + 3.6, z, 0, 0.3, 1.2, 0.3), [0.7, 0.72, 0.8, 1], 0, 9);
          ED(tor, M4.trs(x, y + 4.0, z, t * 3, 0.8, 0.8, 0.8, 1.2), [1, 0.3, 0.3, 1], 1);
          ED(sph, M4.trs(x, y + 4.3, z, 0, 0.22, 0.22, 0.22), [1, 0.2, 0.2, 1], 1);
          break;
        case 'phisher':   // (v442) an anglerfish hanging in the air: a dark bulging body with a paler belly, a gaping jaw of needle teeth,
          //  beady glowing eyes, its tail sweeping - and out on a stalk over its head its lure: a glowing envelope, the message you
          //  should never open
          var py = y + 0.1 + bob * 1.6, sw = Math.sin(t * 4 + e.seed), BODY = fl ? [1, 1, 1, 1] : C, BELLY = fl ? C : [Math.min(1, c[0] * 1.7 + 0.1), Math.min(1, c[1] * 1.6 + 0.12), Math.min(1, c[2] * 1.4 + 0.14), 1];
          var Pp = function (ox, oy, oz) { return [x + rx * ox + fx * oz, py + oy, z + rz * ox + fz * oz]; };
          var B0 = Pp(0, 0, 0); ED(sph, M4.trs(B0[0], B0[1], B0[2], ry, 1.0, 0.92, 1.15), BODY, gl, 9);
          var B1 = Pp(0, -0.24, 0.1); ED(sph, M4.trs(B1[0], B1[1], B1[2], ry, 0.82, 0.5, 0.95), BELLY, 0, 9);
          var gape = 0.12 + 0.08 * Math.max(0, Math.sin(t * 2.5 + e.seed)) + (e.cd < 0.4 ? 0.12 : 0);
          var J0 = Pp(0, -0.08, 0.5); ED(sph, M4.trs(J0[0], J0[1], J0[2], ry, 0.7, 0.3 + gape, 0.32), [0.06, 0.01, 0.03, 1], 0.05, 0);   // (the open mouth)
          var J1 = Pp(0, -0.32 - gape * 0.5, 0.5); ED(rb, M4.trs(J1[0], J1[1], J1[2], ry, 0.86, 0.14, 0.36, -0.2), BODY, gl, 9);   // (the jutting lower jaw)
          for (var tk = 0; tk < 7; tk++) { var tox = -0.3 + tk * 0.1, TU = Pp(tox, 0.1, 0.6 - Math.abs(tox) * 0.25), TL = Pp(tox + 0.05, -0.24 - gape * 0.5, 0.64 - Math.abs(tox) * 0.25);
            ED(cone, M4.trs(TU[0], TU[1], TU[2], ry, 0.045, 0.17 + (tk % 2) * 0.06, 0.045, Math.PI), [0.93, 0.93, 0.86, 1], 0.1, 0);
            ED(cone, M4.trs(TL[0], TL[1], TL[2], ry, 0.04, 0.14 + (tk % 2 ? 0 : 0.05), 0.04), [0.93, 0.93, 0.86, 1], 0.1, 0); }
          [-1, 1].forEach(function (sd) { var EY = Pp(sd * 0.33, 0.3, 0.42); ED(sph, M4.trs(EY[0], EY[1], EY[2], ry, 0.11, 0.11, 0.08), [c2[0], c2[1] * 0.9, c2[2] * 0.6, 1], 0.9);   // (its eyes)
            var FN = Pp(sd * 0.78, -0.12, 0.05); ED(sph, M4.trs(FN[0], FN[1], FN[2], ry, 0.42, 0.05, 0.3, 0, -sd * (0.35 + sw * 0.25)), [c[0] * 0.8, c[1] * 0.9, c[2], 1], 0.15, 0); });   // (fins)
          for (var ds = 0; ds < 3; ds++) { var DS = Pp(0, 0.78 - ds * 0.06, -0.15 - ds * 0.3); ED(cone, M4.trs(DS[0], DS[1], DS[2], ry, 0.05, 0.36 - ds * 0.08, 0.05, -0.5), BODY, 0, 9); }   // (spines down its back)
          var TF = Pp(0, 0.05, -1.05); ED(cone, M4.trs(TF[0], TF[1], TF[2], ry + sw * 0.4, 0.06, 0.62, 0.66, -Math.PI / 2), BODY, gl, 9);   // (the tail fin)
          // the stalk - three segments arching up and forward over its head - and the lure on the end, bobbing
          var lb = Math.sin(t * 3 + e.seed) * 0.1, S0 = Pp(0, 0.8, 0.2), S1 = Pp(0, 1.12, 0.62), S2 = Pp(0, 1.0 + lb, 1.02), LU = Pp(0, 0.7 + lb, 1.14), STK = fl ? C : [c2[0] * 0.55 + 0.2, c2[1] * 0.45 + 0.2, c2[2] * 0.3 + 0.2, 1];
          [[S0, S1], [S1, S2], [S2, LU]].forEach(function (sg) { var a0 = sg[0], b0 = sg[1], sx0 = b0[0] - a0[0], sy0 = b0[1] - a0[1], sz0 = b0[2] - a0[2], sl = Math.hypot(sx0, sy0, sz0) || 1;
            ED(box, M4.trs((a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2, (a0[2] + b0[2]) / 2, Math.atan2(sx0, sz0), 0.08, 0.08, sl + 0.06, -Math.asin(sy0 / sl)), STK, 0.25, 0); });   // (a pale, faintly glowing stalk)
          e.lure = SP(LU); var lp = 0.75 + 0.25 * Math.sin(t * 5 + e.seed), lr = ry + Math.sin(t * 1.7) * 0.5;
          ED(sph, M4.trs(LU[0], LU[1], LU[2], 0, 0.3, 0.3, 0.3), [c2[0], c2[1], c2[2], 1], 0.5 * lp, 0);   // (its glow)
          ED(box, M4.trs(LU[0], LU[1], LU[2], lr, 0.36, 0.24, 0.06), [1, 0.97, 0.86, 1], lp);   // (the envelope)
          var FV = function (sd) { var q = Pp(sd * 0.085, 0.7 + lb + 0.05, 1.14); ED(box, M4.trs(q[0] + Math.sin(lr) * 0.04, q[1], q[2] + Math.cos(lr) * 0.04, lr, 0.2, 0.03, 0.03, 0, sd * 0.55), C2, 1); };
          FV(-1); FV(1);   // (its flap: a V in gold)
          break;
        case 'pharmer':   // (v442) a scarecrow out in the fields: a sack head with stitched glowing eyes, a battered hat, a patched coat on
          //  a crossbar with straw bursting from the sleeves, hopping on its one post - and in its hand a signpost whose arrows spin
          //  every way but the right one
          var ch2 = e.state === 'chase', hop = Math.abs(Math.sin(t * (ch2 ? 7 : 3) + e.seed)) * (ch2 ? 0.32 : 0.1), sy2 = y + hop, ln2 = e.wind > 0 ? -0.3 : Math.sin(t * 2 + e.seed) * 0.06;
          var Ps = function (ox, oy, oz) { return [x + rx * ox + fx * oz, sy2 + oy, z + rz * ox + fz * oz]; };
          var WOOD = [0.4, 0.29, 0.17, 1], COAT = fl ? [1, 1, 1, 1] : C, STRAW = [0.86, 0.72, 0.35, 1], SACK = [0.76, 0.64, 0.44, 1];
          ED(cyl, M4.trs(x, sy2 + 0.55, z, 0, 0.1, 1.1, 0.1), WOOD, 0, 4);   // (its post)
          var PC = Ps(0, 1.22, 0); ED(rb, M4.trs(PC[0], PC[1], PC[2], ry, 0.78, 0.82, 0.44, ln2), COAT, gl, 4);   // (the coat)
          [[0.18, 1.32, [0.55, 0.25, 0.2, 1]], [-0.2, 1.05, [0.3, 0.42, 0.56, 1]]].forEach(function (pt) { var Q = Ps(pt[0], pt[1], 0.23); ED(box, M4.trs(Q[0], Q[1], Q[2], ry + 0.2, 0.2, 0.18, 0.02, ln2), pt[2], 0, 4); });   // (patches)
          for (var sk = 0; sk < 5; sk++) { var SKp = Ps(-0.3 + sk * 0.15, 0.72 - (sk % 2) * 0.06, 0.02); ED(box, M4.trs(SKp[0], SKp[1], SKp[2], ry, 0.12, 0.28 + (sk % 3) * 0.08, 0.4), COAT, 0, 4); }   // (its tattered hem)
          var PB = Ps(0, 1.52, 0); ED(box, M4.trs(PB[0], PB[1], PB[2], ry, 1.9, 0.08, 0.08), WOOD, 0, 4);   // (the crossbar)
          [-1, 1].forEach(function (sd) { var SL = Ps(sd * 0.62, 1.52, 0); ED(rb, M4.trs(SL[0], SL[1], SL[2], ry, 0.52, 0.27, 0.27), COAT, gl, 4);
            var TFt = Ps(sd * 0.98, 1.52, 0); ED(cone, M4.trs(TFt[0], TFt[1], TFt[2], ry, 0.15, 0.3, 0.15, 0, -sd * Math.PI / 2), STRAW, 0.05, 4); });
          var HD = Ps(0, 2.0, 0); ED(sph, M4.trs(HD[0], HD[1], HD[2], ry, 0.5, 0.54, 0.48), SACK, 0, 4);   // (the sack head)
          var NK = Ps(0, 1.75, 0); ED(tor || cyl, M4.trs(NK[0], NK[1], NK[2], ry, 0.3, 0.3, 0.3), [0.5, 0.38, 0.2, 1], 0, 4);
          var ep = 0.7 + 0.3 * Math.sin(t * 6 + e.seed); [-1, 1].forEach(function (sd) { var EY2 = Ps(sd * 0.12, 2.05, 0.23); ED(sph, M4.trs(EY2[0], EY2[1], EY2[2], ry, 0.075, 0.075, 0.04), C2, ep); });
          for (var ms = 0; ms < 5; ms++) { var MS = Ps(-0.13 + ms * 0.065, 1.9 + (ms % 2) * 0.03, 0.235); ED(box, M4.trs(MS[0], MS[1], MS[2], ry, 0.05, 0.012, 0.02, 0, (ms % 2 ? 0.6 : -0.6)), [0.12, 0.08, 0.05, 1], 0); }   // (the stitched grin)
          var HB = Ps(0, 2.24, 0); ED(cyl, M4.trs(HB[0], HB[1], HB[2], ry, 0.64, 0.03, 0.64, -0.12), [0.26, 0.2, 0.12, 1], 0, 4);   // (the hat)
          var HC = Ps(0, 2.38, -0.02); ED(cyl, M4.trs(HC[0], HC[1], HC[2], ry, 0.33, 0.26, 0.33, -0.12), [0.3, 0.23, 0.14, 1], 0, 4);
          var HBn = Ps(0, 2.29, -0.01); ED(cyl, M4.trs(HBn[0], HBn[1], HBn[2], ry, 0.34, 0.06, 0.34, -0.12), C2, 0.3, 4);
          var SP0 = Ps(0.72, 1.95, 0.32); ED(cyl, M4.trs(SP0[0], SP0[1], SP0[2], 0, 0.045, 1.4, 0.045), WOOD, 0, 4);   // (the signpost in its hand)
          [[2.48, t * 0.9 + e.seed, [0.2, 0.75, 0.38, 1]], [2.22, -t * 1.3 + e.seed * 2, C2]].forEach(function (bd, bi) { var a9 = bd[1], ca9 = Math.cos(a9), sa9 = -Math.sin(a9), BQ = Ps(0.72, bd[0], 0.32);
            ED(box, M4.trs(BQ[0] + ca9 * 0.3, BQ[1], BQ[2] + sa9 * 0.3, a9, 0.6, 0.15, 0.04), bd[2], bi ? 0.6 : 0.3, 4);
            ED(cone, M4.trs(BQ[0] + ca9 * 0.66, BQ[1], BQ[2] + sa9 * 0.66, a9, 0.12, 0.16, 0.04, 0, -Math.PI / 2), bd[2], bi ? 0.6 : 0.3, 4); });
          break;
        case 'ddos':   // (v442) not one thing but thousands: a churning column of packets - little glowing blocks pouring round and round,
          //  too many to count - with a dark knot of jammed traffic at its heart, flickering
          var NPK = 46, cy0 = y + 0.12, spn = e.state === 'chase' ? 1.6 : 1;
          ED(sph, M4.trs(x, y + 1.05, z, t, 0.55, 0.85, 0.55), fl ? [1, 1, 1, 1] : [0.14, 0.04, 0.03, 1], 0.1, 0);
          ED(oct, M4.trs(x, y + 1.05, z, t * 4, 0.36, 0.55, 0.36), C, 0.6 + 0.4 * Math.abs(Math.sin(t * 17 + e.seed)), 0);
          for (var pk = 0; pk < NPK; pk++) { var u3 = pk / NPK, hh = (u3 * 2.4 + t * 0.55 * spn + e.seed) % 2.4, rad = 0.38 + hh * 0.42 + 0.16 * Math.sin(pk * 7.1), aa = pk * 2.39996 + t * (2.4 + (pk % 3) * 0.5) * spn;
            var kk = pk % 4, PKc = fl ? [1, 1, 1, 1] : kk === 0 ? C2 : kk === 3 ? [1, 0.86, 0.3, 1] : C;
            ED(box, M4.trs(x + Math.cos(aa) * rad, cy0 + hh, z + Math.sin(aa) * rad, aa + t * 3, 0.17, 0.11, 0.21), PKc, kk === 0 ? 0.9 : 0.5, 0); }
          break;
        case 'brute':   // (v442) a squat safe-cracking robot: a riveted steel body, a keypad for a face with its keys lighting one after
          //  another as it guesses and a red LOCKED strip over them, one arm a battering fist and the other hung with a great ring
          //  of keys that it tries in turn
          var sc2 = s / 1.45, by3 = y + 1.05 * sc2 + bob * 0.4, ln3 = e.wind > 0 ? -0.28 : 0.05, STL = fl ? [1, 1, 1, 1] : C, BRS = [c2[0] * 0.85, c2[1] * 0.68, c2[2] * 0.3, 1], DRK = [0.08, 0.09, 0.1, 1];
          var Pb = function (ox, oy, oz) { return [x + rx * ox * sc2 + fx * oz * sc2, by3 + oy * sc2, z + rz * ox * sc2 + fz * oz * sc2]; };
          var BB = Pb(0, 0, 0); ED(rb, M4.trs(BB[0], BB[1], BB[2], ry, 1.5 * sc2, 1.3 * sc2, 1.1 * sc2, ln3), STL, gl, 9);
          var BP = Pb(0, -0.1, 0.56); ED(rb, M4.trs(BP[0], BP[1], BP[2], ry, 1.1 * sc2, 0.8 * sc2, 0.12 * sc2, ln3), [0.22, 0.26, 0.31, 1], gl, 9);
          for (var rv2 = 0; rv2 < 6; rv2++) { var RV2 = Pb((rv2 % 3 - 1) * 0.42, rv2 < 3 ? 0.24 : -0.44, 0.63); ED(sph, M4.trs(RV2[0], RV2[1], RV2[2], 0, 0.06 * sc2, 0.06 * sc2, 0.04 * sc2), [0.55, 0.58, 0.62, 1], 0, 9); }
          var HH = Pb(0, 0.98, 0.08); ED(rb, M4.trs(HH[0], HH[1], HH[2], ry, 0.95 * sc2, 0.72 * sc2, 0.8 * sc2), STL, gl, 9);
          var FS = Pb(0, 0.95, 0.49); ED(box, M4.trs(FS[0], FS[1], FS[2], ry, 0.8 * sc2, 0.58 * sc2, 0.04 * sc2), DRK, 0, 0);   // (the face: a keypad)
          var lit = Math.floor(t * 8 + e.seed) % 12;
          for (var kp = 0; kp < 12; kp++) { var KPp = Pb(((kp % 3) - 1) * 0.2, 1.08 - Math.floor(kp / 3) * 0.13, 0.52); ED(box, M4.trs(KPp[0], KPp[1], KPp[2], ry, 0.15 * sc2, 0.09 * sc2, 0.03 * sc2), kp === lit ? C2 : [0.3, 0.34, 0.4, 1], kp === lit ? 1 : 0.12, 0); }
          var LK = Pb(0, 1.25, 0.52); ED(box, M4.trs(LK[0], LK[1], LK[2], ry, 0.6 * sc2, 0.07 * sc2, 0.03 * sc2), [1, 0.18, 0.18, 1], 0.7 + 0.3 * Math.sin(t * 6));   // (LOCKED)
          var swg = e.wind > 0 ? 1.4 * (1 - e.wind / 0.6) : Math.sin(t * 4) * 0.15;
          [-1, 1].forEach(function (sd) { var LG = Pb(sd * 0.4, -0.95, 0); ED(rb, M4.trs(LG[0], y + 0.32 * sc2, LG[2], ry, 0.45 * sc2, 0.64 * sc2, 0.55 * sc2), STL, 0, 9);
            ED(rb, M4.trs(LG[0] + fx * 0.1 * sc2, y + 0.08 * sc2, LG[2] + fz * 0.1 * sc2, ry, 0.55 * sc2, 0.16 * sc2, 0.75 * sc2), DRK, 0, 9);
            var SH = Pb(sd * 0.92, 0.4, 0); ED(sph, M4.trs(SH[0], SH[1], SH[2], 0, 0.42 * sc2, 0.42 * sc2, 0.42 * sc2), [0.22, 0.26, 0.31, 1], 0, 9); });
          var AR = Pb(1.02, -0.12, 0.12 + swg * 0.3); ED(rb, M4.trs(AR[0], AR[1], AR[2], ry, 0.38 * sc2, 0.95 * sc2, 0.38 * sc2, -swg * 0.8), STL, gl, 9);   // (the battering arm)
          var FST = Pb(1.05, -0.62 + swg * 0.35, 0.3 + swg * 0.6); ED(rb, M4.trs(FST[0], FST[1], FST[2], ry, 0.58 * sc2, 0.52 * sc2, 0.58 * sc2), DRK, 0, 9);
          var AL = Pb(-1.02, -0.1, 0.1); ED(rb, M4.trs(AL[0], AL[1], AL[2], ry, 0.38 * sc2, 0.9 * sc2, 0.38 * sc2, -0.35), STL, gl, 9);
          var KR = Pb(-1.12, -0.42, 0.42), kw = Math.sin(t * 3 + e.seed) * 0.25; ED(tor, M4.trs(KR[0], KR[1], KR[2], ry, 0.62 * sc2, 0.62 * sc2, 0.62 * sc2, Math.PI / 2 + kw * 0.3), BRS, 0.3, 9);   // (the key ring, in its fist)
          for (var ky2 = 0; ky2 < 7; ky2++) { var ka = ky2 / 7 * 3.4 - 1.7 + kw, KQ = [KR[0] + rx * Math.sin(ka) * 0.34 * sc2, KR[1] - 0.36 * sc2 - Math.cos(ka) * 0.08 * sc2, KR[2] + rz * Math.sin(ka) * 0.34 * sc2];   // (its keys, hanging off the bottom of the ring)
            ED(box, M4.trs(KQ[0], KQ[1], KQ[2], ry, 0.06 * sc2, 0.36 * sc2, 0.03 * sc2, 0, ka * 0.5), BRS, 0.35, 9);
            ED(box, M4.trs(KQ[0] + rx * 0.04 * sc2, KQ[1] - 0.15 * sc2, KQ[2] + rz * 0.04 * sc2, ry, 0.1 * sc2, 0.05 * sc2, 0.03 * sc2, 0, ka * 0.5), BRS, 0.35, 9); }
          break;
        case 'bot':
          var oy = y + 0.3 + bob;
          ED(rb, M4.trs(x, oy, z, ry, 0.55, 0.42, 0.5), C, gl, 3);
          ED(box, M4.trs(x + fx * 0.26, oy + 0.03, z + fz * 0.26, ry, 0.36, 0.16, 0.02), e.node && e.node.alive ? [1, 0.2, 0.2, 1] : [0.3, 0.3, 0.3, 1], 1);
          ED(cyl, M4.trs(x, oy + 0.3, z, t * 30, 0.35, 0.02, 0.35), [0.7, 0.7, 0.75, 1], 0, 9);
          break;
      }
      if (e.mini && !inv && !e.disguised) { var cy = SO[1] + (crownY(e) - SO[1]) / SK + Math.sin(t * 2 + e.seed) * 0.06, GC = [1, 0.8, 0.22, 1];   // (its crown, over its head)
        ED(cyl, M4.trs(x, cy, z, t * 0.6, 0.34, 0.12, 0.34), GC, 0.5, 9);
        for (var cp = 0; cp < 5; cp++) { var ca = cp / 5 * 6.283 + t * 0.6; ED(cone, M4.trs(x + Math.cos(ca) * 0.27, cy + 0.15, z + Math.sin(ca) * 0.27, 0, 0.08, 0.2, 0.08), GC, 0.5, 9);
          ED(sph, M4.trs(x + Math.cos(ca) * 0.3, cy + 0.02, z + Math.sin(ca) * 0.3, 0, 0.05, 0.05, 0.05), cp % 2 ? [0.9, 0.15, 0.25, 1] : [0.2, 0.55, 1, 1], 0.8); } }
      if (e.stun > 0 && !sh) for (var st = 0; st < 3; st++) { var sa = t * 4 + st * 2.09; ED(oct, M4.trs(x + Math.cos(sa) * 0.6 * s, e.y + 1.9 * s + 0.4, z + Math.sin(sa) * 0.6 * s, t * 3, 0.12, 0.18, 0.12), [1, 0.9, 0.3, 1], 1); }
    }
    SK = 1;
    if (sh) return;
    // held weapon
    var p = A.player; if ((A.mode() === 'play' || A.mode() === 'panel') && !HOL.on) drawWeapon(p, g, t);
    // security patches
    pops.forEach(function (pk) {
      var py = pk.y + Math.sin(t * 3 + pk.x) * 0.2;
      ED(rb, M4.trs(pk.x, py, pk.z, t * 2, 0.75, 0.75, 0.75), [1, 1, 1, 1], 0.4, 3);
      ED(box, M4.trs(pk.x, py, pk.z, t * 2, 0.5, 0.15, 0.8), [0.2, 0.9, 0.4, 1], 1);
      ED(box, M4.trs(pk.x, py, pk.z, t * 2, 0.15, 0.5, 0.8), [0.2, 0.9, 0.4, 1], 1);
    });
    // projectiles
    shots.forEach(function (s) { var r = s.r;
      if (s.hook) { var hy = Math.atan2(s.vx, s.vz); ED(tor, M4.trs(s.x, s.y - 0.1, s.z, hy, 0.24, 0.24, 0.24, Math.PI / 2), [0.8, 0.82, 0.86, 1], 0.3, 9); ED(box, M4.trs(s.x, s.y + 0.12, s.z, hy, 0.04, 0.3, 0.04), [0.8, 0.82, 0.86, 1], 0.3, 9);   // (v442: a fish-hook...)
        ED(box, M4.trs(s.x, s.y + 0.02, s.z, hy, 0.26, 0.18, 0.03), [1, 0.97, 0.86, 1], 0.9); return; }   // (...baited with an envelope)
      if (s.ad) { var sw = t * 3 + s.x; ED(box, M4.trs(s.x, s.y, s.z, sw, 0.9, 0.62, 0.06), [0.93, 0.94, 0.97, 1], 0.3); ED(box, M4.trs(s.x, s.y + 0.25, s.z, sw, 0.92, 0.13, 0.08), [0.22, 0.38, 0.9, 1], 0.5); ED(box, M4.trs(s.x + Math.cos(sw) * 0.36, s.y + 0.25, s.z - Math.sin(sw) * 0.36, sw, 0.1, 0.1, 0.1), [1, 0.25, 0.25, 1], 0.8); ED(box, M4.trs(s.x, s.y - 0.06, s.z, sw, 0.7, 0.2, 0.08), [1, 0.85, 0.2, 1], 1); return; }   // (a pop-up window, flying)
      if (s.from === 'p' && (s.bolt || s.shell)) { var vl = Math.hypot(s.vx, s.vy, s.vz) || 1, by = Math.atan2(s.vx, s.vz), bp = -Math.asin(clamp(s.vy / vl, -1, 1));
        if (s.shell) { R.draw(sph, M4.trs(s.x, s.y, s.z, t * 9, r * 1.3, r * 1.3, r * 1.3), [s.col[0], s.col[1], s.col[2], 1], 1.2); R.draw(sph, M4.trs(s.x, s.y, s.z, 0, r * 0.7, r * 0.7, r * 0.7), [1, 0.95, 0.75, 1], 1.5); return; }
        var ln = s.bolt === 2 ? 1.6 : 0.9;   // (a bolt of light, its length along its flight; a white-hot core in it)
        R.draw(sph, M4.trs(s.x, s.y, s.z, by, r * 0.9, r * 0.9, ln, bp), [s.col[0], s.col[1], s.col[2], 1], 1.3); R.draw(sph, M4.trs(s.x, s.y, s.z, by, r * 0.42, r * 0.42, ln * 0.8, bp), [1, 1, 0.95, 1], 1.6); return; }
      ED(s.from === 'p' ? oct : sph, M4.trs(s.x, s.y, s.z, t * 12, r, r * (s.from === 'p' ? 1.4 : 1), r), [s.col[0], s.col[1], s.col[2], 1], 1); });
  }
  // ---------------- the weapons (v273: remodelled - real sizes for the avatar's hand, a low carry, and a first-person view model) ----
  // Each weapon is built in its own frame: z along the blade or the barrel, y its top, x across it; sizes in metres for the avatar
  // (about 1.2 m tall). In third person it is in the fist (js/char.js gives the hand's frame); in first person it sits low in the
  // bottom right of the view, small, as in any first-person game - never across the middle of the screen.
  function nz(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // (v481) the weapons remodelled (js/sculpt.js): each a few sculpted parts - body, barrel, grip, blade, head - in its own finish (a
  //  painted shell, bare metal, a rubber grip), with its glowing parts in the weapon's colour
  function model(w, O, Fw, Up, Sd, k, C, glow, swinging, c) {
    var R = A.R, mc = R.meshCache; if (!(BC.Sculpt && BC.Sculpt.weapons && BC.Sculpt.weapons(R))) return modelOld(w, O, Fw, Up, Sd, k, C, glow, swinging, c);
    var box = mc.box, cyl = mc.cyl, sph = mc.sphere, tor = mc.torus, rb = mc.rbox || box;
    var REAL = !!(R.env && R.env.real), TOYm = !REAL && !!(BC.MAT && BC.MAT.toy), MP = REAL ? 45 : TOYm ? 28 : 0, MM = REAL ? 46 : TOYm ? 29 : 9, MR = REAL ? 47 : TOYm ? 28 : 0;
    var dark = [0.1, 0.11, 0.13, 1], gun = [0.17, 0.19, 0.23, 1], steel = [0.74, 0.78, 0.84, 1], trim = [0.46, 0.49, 0.54, 1], grip = [0.06, 0.065, 0.07, 1], G0 = glow, Cg = C;
    function MX(dz) { var o = [O[0] + Fw[0] * dz * k, O[1] + Fw[1] * dz * k, O[2] + Fw[2] * dz * k]; return [Sd[0] * k, Sd[1] * k, Sd[2] * k, 0, Up[0] * k, Up[1] * k, Up[2] * k, 0, Fw[0] * k, Fw[1] * k, Fw[2] * k, 0, o[0], o[1], o[2], 1]; }
    var Mx = MX(0);
    function D(name, col, gl, mat, m) { if (mc[name]) R.draw(mc[name], m || Mx, col, gl || 0, mat); }
    function P(mesh, x, y, z, sx, sy, sz, col, gl, mat, al) { x *= k; y *= k; z *= k; sx *= k; sy *= k; sz *= k;
      var c0 = [O[0] + Fw[0] * z + Up[0] * y + Sd[0] * x, O[1] + Fw[1] * z + Up[1] * y + Sd[1] * x, O[2] + Fw[2] * z + Up[2] * y + Sd[2] * x];
      var X = Sd, Y = al ? Fw : Up, Z = al ? Up : Fw, ly = al ? sz : sy, lz = al ? sy : sz;
      R.draw(mesh, [X[0] * sx, X[1] * sx, X[2] * sx, 0, Y[0] * ly, Y[1] * ly, Y[2] * ly, 0, Z[0] * lz, Z[1] * lz, Z[2] * lz, 0, c0[0], c0[1], c0[2], 1], col, gl || 0, mat); }
    if (w.kind === 'melee') {   // the Debug Blade
      D('wpHilt', grip, 0, MR); D('wpGuard', trim, 0.05, MM); D('wpBlade', steel, 0.05, MM);
      P(sph, 0, 0, -0.094, 0.03, 0.03, 0.03, Cg, G0); P(box, 0, 0, 0.068, 0.042, 0.03, 0.02, Cg, G0 * 0.8);
      P(box, 0, 0, 0.33, 0.0135, 0.008, 0.44, Cg, G0 * (swinging ? 1.7 : 1));   // (the glowing fuller, both faces)
      if (swinging) for (var i = 0; i < 4; i++) { var zq = (0.25 + i * 0.12) * k; A.FX.spawn({ x: O[0] + Fw[0] * zq, y: O[1] + Fw[1] * zq, z: O[2] + Fw[2] * zq, vx: 0, vy: 0, vz: 0, life: 0.16, size: 0.07, grow: -0.5, a: 0.75, col: c, glow: 1 }); }
    } else if (w.kind === 'slam') {   // the Quarantine Hammer
      D('wpHamShaft', [0.3, 0.21, 0.13, 1], 0, MP); D('wpHamHead', gun, 0.04, MM);
      P(box, 0, 0, 0.52, 0.124, 0.045, 0.124, Cg, G0);   // (the band round its middle)
      [-0.135, 0.135].forEach(function (y) { P(cyl, 0, y, 0.52, 0.1, 0.012, 0.1, trim, 0.05, MM); });   // (its striking faces)
      P(cyl, 0, 0, -0.02, 0.046, 0.046, 0.15, grip, 0, MR, true); P(tor, 0, 0, 0.44, 0.05, 0.05, 0.05, Cg, G0 * 0.7, 0, true);
    } else if (w.kind === 'shot') {   // Packet Blaster
      D('wpBlasterBody', gun, 0.04, MP); D('wpBlasterBarrel', steel, 0, MM); D('wpBlasterGrip', grip, 0, MR);
      [-1, 1].forEach(function (sd) { P(box, sd * 0.0235, 0.026, 0.07, 0.003, 0.01, 0.17, Cg, G0); });   // (the energy cells along its sides)
      P(tor, 0, 0.024, 0.296, 0.046, 0.046, 0.046, Cg, G0, 0, true); P(box, 0, 0.066, -0.035, 0.012, 0.008, 0.016, Cg, G0);   // (the muzzle's ring; the sight)
      P(box, 0, -0.03, 0.022, 0.006, 0.03, 0.05, dark, 0, MM);   // (the trigger guard)
    } else if (w.kind === 'beam') {   // Antivirus Scanner
      D('wpScanBody', [0.9, 0.92, 0.95, 1], 0.04, MP); D('wpScanDish', trim, 0.05, MM); D('wpScanGrip', grip, 0, MR);
      P(sph, 0, 0.03, 0.305, 0.05, 0.05, 0.05, Cg, G0 * 1.3); [-1, 1].forEach(function (sd) { P(box, sd * 0.029, 0.034, 0.06, 0.003, 0.018, 0.14, Cg, G0); });
      P(box, 0, 0.072, 0.02, 0.016, 0.012, 0.08, dark, 0, MM);
    } else if (w.kind === 'lob') {   // Firewall Launcher
      D('wpLaunchTube', gun, 0.05, MP); D('wpLaunchSight', dark, 0, MM); D('wpLaunchGrip', grip, 0, MR); D('wpLaunchGrip', grip, 0, MR, MX(0.19));
      [0.0, 0.11, 0.22].forEach(function (z) { P(tor, 0, 0.05, z, 0.135, 0.135, 0.135, Cg, G0, 0, true); });
      P(sph, 0, 0.05, 0.362, 0.11, 0.11, 0.02, Cg, G0 * 1.2); P(sph, 0, 0.05, -0.168, 0.1, 0.1, 0.02, dark, 0, MM);   // (the glow at its mouth; the dark vent at the back)
    } else if (w.kind === 'pierce') {   // Encryption Cannon
      D('wpCanBody', gun, 0.05, MP); D('wpCanBarrel', steel, 0, MM); D('wpCanGrip', grip, 0, MR); D('wpCanGrip', grip, 0, MR, MX(0.16));
      [0.3, 0.38, 0.46].forEach(function (z) { P(tor, 0, 0.035, z, 0.075, 0.075, 0.075, Cg, G0, 0, true); });
      P(box, 0, 0.083, -0.02, 0.012, 0.006, 0.3, Cg, G0); P(rb, 0, 0.02, -0.32, 0.034, 0.07, 0.14, gun, 0.04, MP);   // (the light along its top; the stock)
    }
  }
  function modelOld(w, O, Fw, Up, Sd, k, C, glow, swinging, c) {
    var R = A.R, mc = R.meshCache, box = mc.box, cyl = mc.cyl, sph = mc.sphere, tor = mc.torus, rb = mc.rbox || box, oct = mc.octa || box;
    var dark = [0.1, 0.11, 0.13, 1], gun = [0.2, 0.22, 0.26, 1], steel = [0.74, 0.78, 0.84, 1], trim = [0.42, 0.45, 0.5, 1], grip = [0.07, 0.07, 0.08, 1];
    // a part: centre at O + Fw z + Up y + Sd x; size sx (across), sy (up), sz (along); 'al' stands a cylinder or ring along the length
    function P(mesh, x, y, z, sx, sy, sz, col, gl, mat, al) { x *= k; y *= k; z *= k; sx *= k; sy *= k; sz *= k;
      var c0 = [O[0] + Fw[0] * z + Up[0] * y + Sd[0] * x, O[1] + Fw[1] * z + Up[1] * y + Sd[1] * x, O[2] + Fw[2] * z + Up[2] * y + Sd[2] * x];
      var X = Sd, Y = al ? Fw : Up, Z = al ? Up : Fw, ly = al ? sz : sy, lz = al ? sy : sz;
      R.draw(mesh, [X[0] * sx, X[1] * sx, X[2] * sx, 0, Y[0] * ly, Y[1] * ly, Y[2] * ly, 0, Z[0] * lz, Z[1] * lz, Z[2] * lz, 0, c0[0], c0[1], c0[2], 1], col, gl || 0, mat); }
    var G0 = glow, Cg = C;
    if (w.kind === 'melee') {   // the Debug Blade: a short sword - wrapped grip, pommel, cross-guard, a steel blade with a glowing fuller
      P(sph, 0, 0, -0.085, 0.042, 0.042, 0.042, trim, 0.1, 9);
      P(rb, 0, 0, -0.005, 0.03, 0.034, 0.14, grip, 0, 4);
      [-0.05, -0.017, 0.016, 0.049].forEach(function (z) { P(rb, 0, 0, z, 0.034, 0.038, 0.009, [0.18, 0.19, 0.22, 1], 0, 4); });
      P(rb, 0, 0, 0.078, 0.032, 0.175, 0.028, trim, 0.15, 9); P(box, 0, 0, 0.078, 0.034, 0.05, 0.03, Cg, G0 * 0.8);
      P(box, 0, 0, 0.34, 0.011, 0.046, 0.5, steel, 0.05, 9);
      P(oct, 0, 0, 0.61, 0.011, 0.046, 0.1, steel, 0.05, 9);
      P(box, 0, 0, 0.32, 0.014, 0.009, 0.42, Cg, G0 * (swinging ? 1.6 : 1));
      if (swinging) for (var i = 0; i < 3; i++) { var zq = (0.3 + i * 0.13) * k; A.FX.spawn({ x: O[0] + Fw[0] * zq, y: O[1] + Fw[1] * zq, z: O[2] + Fw[2] * zq, vx: 0, vy: 0, vz: 0, life: 0.14, size: 0.07, grow: -0.5, a: 0.7, col: c, glow: 1 }); }
    } else if (w.kind === 'slam') {   // the Quarantine Hammer: a shaft with a grip, a steel head with a glowing band
      P(cyl, 0, 0, 0.2, 0.034, 0.034, 0.56, [0.32, 0.23, 0.15, 1], 0, 4, true); P(cyl, 0, 0, -0.03, 0.04, 0.04, 0.14, grip, 0, 4, true);
      P(rb, 0, 0, 0.5, 0.11, 0.24, 0.11, gun, 0.05, 9); P(box, 0, 0, 0.5, 0.115, 0.05, 0.115, Cg, G0);
      P(cyl, 0, 0.13, 0.5, 0.1, 0.1, 0.03, trim, 0, 9, false); P(cyl, 0, -0.13, 0.5, 0.1, 0.1, 0.03, trim, 0, 9, false);
    } else {   // the guns: a grip under the hand, the body over it, the barrel forward
      P(rb, 0, -0.06, -0.012, 0.032, 0.1, 0.046, grip, 0, 4);
      P(box, 0, -0.045, 0.035, 0.008, 0.035, 0.04, gun, 0, 9);   // (the trigger guard)
      if (w.kind === 'shot') {   // Packet Blaster: a compact pistol
        P(rb, 0, 0.02, 0.06, 0.044, 0.052, 0.21, gun, 0.05, 9); P(box, 0, 0.048, 0.06, 0.012, 0.007, 0.17, Cg, G0);
        P(cyl, 0, 0.022, 0.185, 0.026, 0.026, 0.05, trim, 0, 9, true); P(tor, 0, 0.022, 0.21, 0.03, 0.03, 0.03, Cg, G0, 0, true);
        P(box, 0, 0.052, 0.14, 0.008, 0.014, 0.01, dark, 0, 9);
      } else if (w.kind === 'beam') {   // Antivirus Scanner: a body with an emitter dish and a glowing core
        P(rb, 0, 0.025, 0.07, 0.05, 0.06, 0.26, [0.88, 0.9, 0.93, 1], 0.05, 9); P(box, 0.026, 0.025, 0.07, 0.004, 0.02, 0.2, Cg, G0);
        P(tor, 0, 0.025, 0.215, 0.07, 0.07, 0.07, trim, 0.1, 9, true); P(sph, 0, 0.025, 0.215, 0.04, 0.04, 0.04, Cg, G0 * 1.2);
        P(box, 0, 0.065, 0.04, 0.016, 0.02, 0.07, dark, 0, 9);
      } else if (w.kind === 'lob') {   // Firewall Launcher: a fat tube over the hand, ringed with orange
        P(cyl, 0, 0.045, 0.08, 0.075, 0.075, 0.36, gun, 0.05, 9, true); [-0.04, 0.08, 0.2].forEach(function (z) { P(tor, 0, 0.045, z, 0.082, 0.082, 0.082, Cg, G0, 0, true); });
        P(sph, 0, 0.045, 0.255, 0.05, 0.05, 0.05, Cg, G0 * 1.3); P(rb, 0, 0.1, 0.02, 0.02, 0.03, 0.08, dark, 0, 9);
      } else if (w.kind === 'pierce') {   // Encryption Cannon: a long barrel with three glowing coils
        P(rb, 0, 0.03, 0.04, 0.06, 0.07, 0.24, gun, 0.05, 9); P(cyl, 0, 0.03, 0.28, 0.034, 0.034, 0.3, steel, 0.05, 9, true);
        [0.2, 0.28, 0.36].forEach(function (z) { P(tor, 0, 0.03, z, 0.05, 0.05, 0.05, Cg, G0, 0, true); }); P(box, 0, 0.07, 0.04, 0.012, 0.008, 0.2, Cg, G0);
      } else { P(rb, 0, 0.02, 0.06, 0.044, 0.052, 0.2, gun, 0.05, 9); P(cyl, 0, 0.022, 0.18, 0.026, 0.026, 0.05, trim, 0, 9, true); }
    }
  }
  function drawWeapon(p, g, t) {
    var w = WBY[g.wpn], c = hx(w.col), C = [c[0], c[1], c[2], 1];
    var locked = atk.lock > 0 && atk.lockW === w.id, glow = locked ? 0.1 : 1; if (locked) C = [0.4, 0.4, 0.45, 1];
    var swing = w.kind === 'melee' ? (atk.swing > 0 ? 1 - atk.swing / 0.28 : -1) : w.kind === 'slam' ? (atk.swing > 0 ? 1 - atk.swing / 0.4 : -1) : -1;
    if (p.handMW) {   // in the fist
      var m = p.handMW, S = nz([m[0], m[1], m[2]]), F = nz([-m[4], -m[5], -m[6]]), Gp = nz([m[8], m[9], m[10]]), O = [m[12], m[13], m[14]];
      if (w.kind === 'melee' || w.kind === 'slam') {   // (at rest the blade is carried low, angled down and forward - clear of the view)
        var ry = p.ry || 0, fw = [Math.sin(ry), 0, Math.cos(ry)], rw = [Math.cos(ry), 0, -Math.sin(ry)], Fw, Up, Sd;
        if (swing >= 0) { Fw = Gp; Up = nz(cross(Fw, S)); Sd = S; }
        else { var dn = w.kind === 'slam' ? 0.75 : 0.6; Fw = nz([fw[0] * 0.5 + rw[0] * 0.42, -dn, fw[2] * 0.5 + rw[2] * 0.42]); Sd = nz(cross(Fw, [0, 1, 0])); Up = nz(cross(Sd, Fw)); }   // (carried low, out to the side - seen from behind, never in the way)
        model(w, O, Fw, Up, Sd, WK, C, glow, swing >= 0 && swing < 1, c);
      } else { var Up2 = Gp, Og = [O[0] + F[0] * GO[0] + Up2[0] * GO[1], O[1] + F[1] * GO[0] + Up2[1] * GO[1], O[2] + F[2] * GO[0] + Up2[2] * GO[1]]; model(w, Og, F, Up2, nz(cross(Up2, F)), WK, C, glow, false, c); }   // (the grip in the fist)
      return; }
    // first person: a view model, low in the bottom right
    var e = A.cam.eye, yaw = p.yaw || 0, pt = p.pitch || 0, cp = Math.cos(pt);
    var D = [-Math.sin(yaw) * cp, -Math.sin(pt), -Math.cos(yaw) * cp], Rt = [Math.cos(yaw), 0, -Math.sin(yaw)], U = nz(cross(Rt, D));
    var bob = Math.sin(t * 7) * 0.006 * Math.min(1, (p.speed || 0) / 3);
    function V(f, r, u) { return [e[0] + D[0] * f + Rt[0] * r + U[0] * u, e[1] + D[1] * f + Rt[1] * r + U[1] * u, e[2] + D[2] * f + Rt[2] * r + U[2] * u]; }
    if (w.kind === 'melee' || w.kind === 'slam') {
      var sw = Math.max(0, swing), up0 = swing >= 0 ? 0.55 - sw * 1.1 : 0.3, rt0 = swing >= 0 ? -0.15 - sw * 0.25 : -0.22;   // (rest: up and in; a swing: across and down)
      var Fv = nz([D[0] * 0.8 + U[0] * up0 + Rt[0] * rt0, D[1] * 0.8 + U[1] * up0 + Rt[1] * rt0, D[2] * 0.8 + U[2] * up0 + Rt[2] * rt0]);
      var Uv = nz(cross(Fv, Rt)), Sv = nz(cross(Uv, Fv)); model(w, V(0.36, 0.22 - sw * 0.06, -0.27 + bob), Fv, Uv, Sv, 0.5, C, glow, swing >= 0 && swing < 1, c);
    } else {
      var kick = (atk.kick || 0) * 0.035, Fg = nz([D[0] - Rt[0] * 0.05 + U[0] * 0.02, D[1] - Rt[1] * 0.05 + U[1] * 0.02, D[2] - Rt[2] * 0.05 + U[2] * 0.02]);
      model(w, V(0.3 - kick, 0.16, -0.17 + bob), Fg, nz(cross(Rt, Fg)), Rt, 0.62, C, glow, false, c);
    }
  }
  function drawAlpha() {
    var g = G(); if (!g) return;
    var R = A.R, M4 = BC.M4, mc = R.meshCache, box = mc.box, disc = mc.disc, sph = mc.sphere, t = T();
    // blob shadows + telegraph rings
    enemies.forEach(function (e) {
      if (!e.alive || Math.hypot(e.x - A.cam.eye[0], e.z - A.cam.eye[2]) > 60 || !R.inView(e.x, e.y, e.z, 2 * e.t.size)) return;
      if (e.hidden && e.reveal <= 0) { R.draw(disc, M4.trs(e.x, A.W.groundAt(e.x, e.z) + 0.05, e.z, 0, 1.2, 0.01, 1.2), [0.4, 0.2, 0.9, 0.08 + Math.sin(t * 5) * 0.04], 1); return; }
      var s = e.t.size, shY = e.t.fly ? (e.floor || A.W.groundAt(e.x, e.z)) : e.y;
      var zc = zrgb(e.zone); if (zc && !e.disguised) { var zp = 0.75 + 0.25 * Math.sin(t * 3 + e.seed);   // (v442: a pool of its area's colour under it, and a ring round that - which area it is from, at a glance)
        R.draw(disc, M4.trs(e.x, shY + 0.035, e.z, 0, 1.55 * s, 0.01, 1.55 * s), [zc[0], zc[1], zc[2], 0.3 * zp], 1);
        R.draw(mc.torus, M4.trs(e.x, shY + 0.06, e.z, t * 0.5, 1.45 * s, 0.25, 1.45 * s), [zc[0], zc[1], zc[2], 0.75 * zp], 1); }
      R.draw(disc, M4.trs(e.x, shY + 0.04, e.z, 0, 1.1 * s, 0.01, 1.1 * s), [0, 0, 0, e.t.fly ? 0.2 : 0.35], 0);   // (under its feet: outdoors e.floor was 0 - the shadow hung in the air over the hillside)
      if (e.wind > 0 && e.t.brute) { var rr = e.t.range + 1; R.draw(disc, M4.trs(e.x + Math.sin(e.ry) * 1.2 * s / 1.8, 0.06, e.z + Math.cos(e.ry) * 1.2 * s / 1.8, 0, rr, 0.01, rr), [1, 0.15, 0.1, 0.25 + 0.2 * Math.sin(t * 30)], 1); }
      if (e === atk.target && A.mode() === 'play') R.draw(mc.torus, M4.trs(e.x, (e.floor || 0) + 0.1, e.z, t * 2, 1.3 * s, 1.3 * s, 1.3 * s), [1, 0.85, 0.3, 0.7], 1);
    });
    // (v442) the phishing lure's line: out to its hook while it flies, taut back to you when it has bitten
    shots.forEach(function (s) { var e = s.src; if (!s.hook || !e || !e.alive || !e.lure) return; line(e.lure, [s.x, s.y + 0.25, s.z], [0.9, 0.92, 0.96, 0.55]); });
    if (atk.reel && atk.reel.e.alive && atk.reel.e.lure) { var pl = A.player; line(atk.reel.e.lure, [pl.x, pl.y + 1.1, pl.z], [0.9, 0.92, 0.96, 0.7]); }
    function line(a, b, col) { var dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1; R.draw(box, M4.trs((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, Math.atan2(dx, dz), 0.025, 0.025, l, -Math.asin(dy / l)), col, 1); }
    // botnet links
    enemies.forEach(function (e) {
      if (!e.alive || !e.t.minion || !e.node || !e.node.alive || Math.hypot(e.x - A.cam.eye[0], e.z - A.cam.eye[2]) > 50) return;
      var n = e.node, dx = e.x - n.x, dy = e.y + 0.3 - (n.y + 4.3), dz = e.z - n.z, l = Math.hypot(dx, dy, dz);
      R.draw(box, M4.trs((e.x + n.x) / 2, (e.y + 0.3 + n.y + 4.3) / 2, (e.z + n.z) / 2, Math.atan2(dx, dz), 0.05, 0.05, l, -Math.asin(dy / l)), [1, 0.25, 0.25, 0.35 + 0.2 * Math.sin(t * 10 + e.orb)], 1);
    });
    if (atk.mflash) { var mf = atk.mflash, fk = mf.t / 0.07, fs = (0.12 + 0.1 * (1 - fk)) * mf.big, mp = mf.p, fy = Math.atan2(atk.dir[0], atk.dir[1]);   // (v481: the flash at the muzzle as it fires)
      R.draw(sph, M4.trs(mp[0], mp[1], mp[2], 0, fs, fs, fs), [1, 1, 0.9, 0.9 * fk], 1); R.draw(sph, M4.trs(mp[0], mp[1], mp[2], fy, fs * 2.2, fs * 2.2, fs * 0.8), [mf.c[0], mf.c[1], mf.c[2], 0.5 * fk], 1);
      R.draw(box, M4.trs(mp[0], mp[1], mp[2], fy, fs * 3.2, 0.02, 0.02, 0, t * 40), [1, 1, 0.85, 0.7 * fk], 1); R.draw(box, M4.trs(mp[0], mp[1], mp[2], fy, 0.02, fs * 3.2, 0.02, 0, t * 40), [1, 1, 0.85, 0.7 * fk], 1); }
    if (atk.beam) {
      var b = atk.beam, A0 = b.a, B0 = b.b, dx = B0[0] - A0[0], dy = B0[1] - A0[1], dz = B0[2] - A0[2], L = Math.hypot(dx, dy, dz) || 1, ang = Math.atan2(dx, dz), pitch = -Math.asin(dy / L);
      var c = hx(WBY.scanner.col), mx = (A0[0] + B0[0]) / 2, my = (A0[1] + B0[1]) / 2, mzz = (A0[2] + B0[2]) / 2;
      R.draw(box, M4.trs(mx, my, mzz, ang, 0.09 + Math.random() * 0.05, 0.09, L, pitch), [1, 1, 1, 0.9], 1);
      R.draw(box, M4.trs(mx, my, mzz, ang, 0.3, 0.3, L, pitch), [c[0], c[1], c[2], 0.35], 1);
      R.draw(box, M4.trs(mx, my, mzz, ang, 0.6, 0.6, L, pitch), [c[0], c[1], c[2], 0.12], 1);
      R.draw(sph, M4.trs(B0[0], B0[1], B0[2], 0, 0.55, 0.55, 0.55), [c[0], c[1], c[2], 0.6], 1);
      R.draw(sph, M4.trs(A0[0], A0[1], A0[2], 0, 0.25, 0.25, 0.25), [1, 1, 1, 0.8], 1);
    }
    pops.forEach(function (pk) { R.draw(R.meshCache.beam, M4.trs(pk.x, pk.y + 2.4, pk.z, 0, 0.6, 6, 0.6), [0.2, 1, 0.5, 0.18], 1); });
    // (v230) the areas malware still holds, seen from anywhere in the grounds: a pillar of red light rising out of each (gold round
    //  the one you're tracking), and once you're near, a ring of light on the ground round its edge - so you know where it starts
    var trk = g.trackZone, ex = A.cam.eye[0], ez = A.cam.eye[2], bm = R.meshCache.beam || R.meshCache.cyl;
    zones.forEach(function (z) { if (z.secured || !bm) return;
      if (z.gy === undefined) z.gy = A.W.groundAt(z.cx, z.cz);
      var d = Math.hypot(z.cx - ex, z.cz - ez), on = trk === z.id, pu = 0.5 + 0.5 * Math.sin(t * (on ? 3.5 : 1.8) + z.lvl);
      var fade = Math.min(1, Math.max(0, (d - z.r1 * 0.5) / 25));   // (it fades as you walk into the area: no wall of red in your face)
      if (fade > 0.01) { var H = 160, y = z.gy + H / 2 - 2;
        R.draw(bm, M4.trs(z.cx, y, z.cz, 0, 2.6, H, 2.6), [1, 0.16, 0.3, (0.1 + 0.06 * pu) * fade], 1);
        var zk = zrgb(z) || [1, 0.45, 0.55]; R.draw(bm, M4.trs(z.cx, y, z.cz, 0, 0.9, H, 0.9), [zk[0], zk[1], zk[2], (0.55 + 0.25 * pu) * fade], 1);   // (v442: its heart in the area's colour)
        if (on) R.draw(bm, M4.trs(z.cx, y, z.cz, 0, 4.4, H, 4.4), [1, 0.82, 0.3, (0.07 + 0.05 * pu) * fade], 1); }
      if (z.awaitBoss && z.node && !zoneBoss(z) && BC.game && BC.game.threat && BC.game.threat(z.id) === 'found') { var nb = z.node;   // (v446: a gold beam over the node - run the threat scan here)
        R.draw(bm, M4.trs(nb.x, nb.y + 30, nb.z, 0, 0.5, 60, 0.5), [1, 0.82, 0.3, 0.35 + 0.2 * pu], 1); R.draw(bm, M4.trs(nb.x, nb.y + 30, nb.z, 0, 1.4, 60, 1.4), [1, 0.82, 0.3, 0.1], 1); }
      if (d < z.r1 + 80) {   // (the ring round its edge, dashed, on the ground - not over the water)
        if (!z.ring) { z.ring = []; var N = Math.max(36, Math.round(z.r1 * 6.283 / 2.2)), RW = BC.replica && BC.replica.W;
          for (var i = 0; i < N; i++) { var a0 = i / N * 6.283, a1 = (i + 0.55) / N * 6.283, x0 = z.cx + Math.sin(a0) * z.r1, z0 = z.cz + Math.cos(a0) * z.r1, x1 = z.cx + Math.sin(a1) * z.r1, z1 = z.cz + Math.cos(a1) * z.r1;
            var mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; if (RW && RW.waterDist && RW.waterDist(mx, mz) <= 0) continue;
            z.ring.push([mx, A.W.groundAt(mx, mz) + 0.07, mz, Math.atan2(x1 - x0, z1 - z0), Math.hypot(x1 - x0, z1 - z0)]); } }
        var zr = zrgb(z) || [1, 0.22, 0.34], ra = Math.min(1, (z.r1 + 80 - d) / 30) * (0.5 + 0.25 * pu), rc = on ? [1, 0.8, 0.3, ra] : [zr[0], zr[1], zr[2], ra];
        z.ring.forEach(function (q) { if (R.inView(q[0], q[1], q[2], q[4] * 0.6 + 0.3)) R.draw(box, M4.trs(q[0], q[1], q[2], q[3], 0.3, 0.05, q[4]), rc, 1); }); }
    });
  }

  // ---------------- 2D overlay: health bars, damage numbers ----------------
  function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  function overlay() {
    if (!cv) return;
    var dpr = 1, W2 = innerWidth, H2 = innerHeight;
    if (cv.width !== Math.round(W2 * dpr) || cv.height !== Math.round(H2 * dpr)) { cv.width = Math.round(W2 * dpr); cv.height = Math.round(H2 * dpr); }
    var c = cx2; c.setTransform(dpr, 0, 0, dpr, 0, 0); if (cv._dirty !== false) c.clearRect(0, 0, W2, H2); cv._dirty = false;
    var g = G(), md = A.mode(); if (!g || (md !== 'play' && md !== 'dialog')) { if (cv.style.display !== 'none') cv.style.display = 'none'; return; }
    var hurt = document.getElementById('hurt'), ho = Math.max(atk.hurt, g.hp < maxHp() * 0.3 ? 0.35 + 0.15 * Math.sin(T() * 6) : 0).toFixed(2); if (hurt && hurt._o !== ho) { hurt._o = ho; hurt.style.opacity = ho; hurt.style.display = +ho > 0.01 ? 'block' : 'none'; }
    var any = floaters.length || (bossOn && bossOn.alive) || enemies.some(function (e) { return e.alive && Math.abs(e.x - A.player.x) < 34 && Math.abs(e.z - A.player.z) < 34; });
    if (!any) { if (cv.style.display !== 'none') cv.style.display = 'none'; return; }
    if (cv.style.display === 'none') cv.style.display = '';
    var p = A.player, R = A.R, mylv = plv(); cv._dirty = true;
    var wx = WBY[g.wpn]; if (wx && !HOL.on && md === 'play' && /^(shot|beam|pierce|lob)$/.test(wx.kind)) {   // (v481: a crosshair in the middle - your shots go there, or to the target the aim has found)
      var lk = !!(atk.target && atk.target.alive && T() - (atk.aimT || -9) < 1.2), cxh = W2 / 2, cyh = H2 / 2; c.save(); c.lineWidth = 2; c.strokeStyle = lk ? 'rgba(255,209,102,.95)' : 'rgba(255,255,255,.7)'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 3;
      c.beginPath(); c.arc(cxh, cyh, lk ? 9 : 11, 0, 6.283); c.stroke(); c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(cxh, cyh, 1.8, 0, 6.283); c.fill(); c.restore(); }
    enemies.forEach(function (e) {
      if (!e.alive || (e.hidden && e.reveal <= 0)) return;
      var d = Math.hypot(e.x - p.x, e.z - p.z); if (d > 34 || e.disguised) return;
      if (bossOn === e && (e.t.boss || e.mini)) return;
      var show = d < 16 || e.state === 'chase' || e.hp < e.max; if (!show) return;
      var s = R.project(e.x, e.mini && !e.disguised ? crownY(e) + 0.85 : e.y + 1.75 * e.t.size + 0.5 + (e.type === 'botnet' ? 3 : 0), e.z); if (!s) return;
      var nowQ = performance.now(), Q = e.mini ? e.mini.say : QUIPS[e.type];
      if (Q && !(e.quip && e.quip[1] > nowQ) && d < 16 && Math.random() < (e.mini ? 0.012 : 0.006) && enemies.filter(function (o) { return o.quip && o.quip[1] > nowQ; }).length < 2) e.quip = [Q[Math.floor(Math.random() * Q.length)], nowQ + 2600];
      if (e.quip && e.quip[1] > nowQ) {   // (the speech bubble, over its name)
        c.font = '700 12px Atkinson Hyperlegible, system-ui, sans-serif'; var qt = e.quip[0], qw = c.measureText(qt).width + 16, qx = s[0] - qw / 2, qy = s[1] - 52, qa = Math.min(1, (e.quip[1] - nowQ) / 300);
        c.globalAlpha = qa * (d > 26 ? (34 - d) / 8 : 1); rr(c, qx, qy, qw, 22, 8); c.fillStyle = e.type === 'adware' ? '#fff36b' : '#ffffff'; c.fill(); c.strokeStyle = 'rgba(8,12,24,.7)'; c.lineWidth = 1.5; c.stroke();
        c.beginPath(); c.moveTo(s[0] - 6, qy + 22); c.lineTo(s[0], qy + 30); c.lineTo(s[0] + 6, qy + 22); c.closePath(); c.fill();
        c.fillStyle = '#141a2b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(qt, s[0], qy + 11.5); c.globalAlpha = 1; }
      var fade = d > 26 ? (34 - d) / 8 : 1, wdt = e.t.minion ? 46 : e.mini ? 112 : e.t.brute ? 96 : 72, x = s[0] - wdt / 2, y = s[1];
      c.globalAlpha = fade;
      var diff = e.lvl - mylv, lc = diff >= 5 ? '#ff4d4d' : diff >= 2 ? '#ff9f43' : diff >= -2 ? '#feca57' : diff >= -6 ? '#39ff9e' : '#9aa4b8';
      if (!e.t.minion) {
        c.font = '700 12px Atkinson Hyperlegible, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'bottom';
        var label = e.mini ? '👑 ' + e.mini.nm + ' (' + e.mini.yr + ')' : e.t.ic + ' ' + (e.nm || e.t.name); c.lineWidth = 3.5; c.strokeStyle = 'rgba(8,12,24,.85)'; c.strokeText(label, s[0] + 11, y - 5); c.fillStyle = '#fff'; c.fillText(label, s[0] + 11, y - 5);
        var tw = c.measureText(label).width; var bx = s[0] + 11 - tw / 2 - 24;
        rr(c, bx, y - 19, 20, 15, 4); c.fillStyle = 'rgba(8,12,24,.9)'; c.fill(); c.strokeStyle = lc; c.lineWidth = 1.5; c.stroke();
        c.fillStyle = lc; c.font = '800 10px Atkinson Hyperlegible, system-ui, sans-serif'; c.textBaseline = 'middle'; c.fillText(e.lvl, bx + 10, y - 11.5);
      }
      rr(c, x - 1.5, y - 1.5, wdt + 3, 10, 5); c.fillStyle = 'rgba(8,12,24,.88)'; c.fill();
      var f = Math.max(0, e.hp / e.max); e.shown = e.shown === undefined ? f : e.shown + (f - e.shown) * 0.08;
      rr(c, x, y, wdt * e.shown, 7, 3.5); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill();
      var gr = c.createLinearGradient(0, y, 0, y + 7); var hc = f > 0.5 ? ['#7dff8a', '#1fbf4f'] : f > 0.25 ? ['#ffe066', '#f0a020'] : ['#ff7b7b', '#d62828'];
      gr.addColorStop(0, hc[0]); gr.addColorStop(1, hc[1]); rr(c, x, y, wdt * f, 7, 3.5); c.fillStyle = gr; c.fill();
      if (e.zone && !e.t.minion && !e.t.boss) {   // (v442: under its health, the area it is from, in that area's colour)
        c.font = '700 10px Atkinson Hyperlegible, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'top'; c.lineWidth = 3; c.strokeStyle = 'rgba(8,12,24,.85)';
        var zl = '● ' + (e.mini ? e.mini.kind : KIND[e.type] || e.t.name) + ' · ' + e.zone.name; c.strokeText(zl, s[0], y + 10); c.fillStyle = e.zone.col || '#fff'; c.fillText(zl, s[0], y + 10); }
      if (e.wind > 0 || e.lw > 0) { c.fillStyle = '#ff4d4d'; c.font = '900 16px system-ui'; c.textAlign = 'center'; c.textBaseline = 'bottom'; c.fillText('!', s[0], y - (e.t.minion ? 4 : 22)); }
      c.globalAlpha = 1;
    });
    floaters.forEach(function (f) {
      var s = R.project(f.x, f.y + f.age * 1.4, f.z); if (!s) return;
      var a = f.age < 0.15 ? f.age / 0.15 : Math.max(0, 1 - (f.age - 0.6) / 0.6), sc = f.sc * (f.age < 0.12 ? 1.4 - f.age * 3 : 1);
      c.globalAlpha = a; c.font = '900 ' + Math.round(17 * sc) + 'px Atkinson Hyperlegible, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 4; c.strokeStyle = 'rgba(8,12,24,.9)'; c.strokeText(f.txt, s[0], s[1]); c.fillStyle = f.col; c.fillText(f.txt, s[0], s[1]);
    });
    c.globalAlpha = 1;
    // boss bar
    if (bossOn && bossOn.alive) {
      var bw = Math.min(560, W2 * 0.6), bx2 = (W2 - bw) / 2, by2 = 92, bf = Math.max(0, bossOn.hp / bossOn.max);
      c.font = '800 15px Atkinson Hyperlegible, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'bottom'; c.lineWidth = 4; c.strokeStyle = 'rgba(8,12,24,.9)';
      var bl = bossOn.mini ? '👑 ' + bossOn.mini.nm + ' (' + bossOn.mini.yr + ') · ' + bossOn.mini.kind + ' · Lv ' + bossOn.lvl : '☠ ' + bossOn.t.name + ' (2017) · Lv ' + bossOn.lvl; c.strokeText(bl, W2 / 2, by2 - 6); c.fillStyle = '#ffdede'; c.fillText(bl, W2 / 2, by2 - 6);
      rr(c, bx2 - 3, by2 - 3, bw + 6, 20, 8); c.fillStyle = 'rgba(8,12,24,.9)'; c.fill(); c.strokeStyle = '#ff3b3b'; c.lineWidth = 1.5; c.stroke();
      var bg = c.createLinearGradient(bx2, 0, bx2 + bw, 0); bg.addColorStop(0, '#ff3b3b'); bg.addColorStop(1, '#ff9f43');
      rr(c, bx2, by2, bw * bf, 14, 6); c.fillStyle = bg; c.fill();
      c.fillStyle = '#fff'; c.font = '700 11px system-ui'; c.textBaseline = 'middle'; c.fillText(Math.max(0, Math.ceil(bossOn.hp - 0.001)) + ' / ' + Math.round(bossOn.max), W2 / 2, by2 + 7);
    }
    // damage vignette
  }

  // ---------------- HUD ----------------
  function buildHUD() {
    cv = document.getElementById('cbt'); cx2 = cv.getContext('2d');
    hpEl = document.getElementById('hudHp'); hpT = document.getElementById('hudHpT'); bar = document.getElementById('hotbar');
    renderHotbar();
  }
  function renderHotbar() {
    var g = G(); if (!bar || !g) return; ensure();
    bar.innerHTML = WEAPONS.map(function (w) {
      var own = g.weapons[w.id], on = g.wpn === w.id;
      return '<button class="hb' + (on ? ' on' : '') + (own ? '' : ' lock') + '" data-w="' + w.id + '" title="' + w.name + (own ? '' : ' (unlocks at level ' + w.need + ')') + '" style="--wc:' + w.col + '"><kbd>' + w.slot + '</kbd><i>' + (own ? w.icon : '🔒') + '</i><span>' + (own ? (wlv(w.id) > 1 ? '★' + wlv(w.id) : '') : 'Lv' + w.need) + '</span><em></em></button>';
    }).join('') + '<button class="hb arm" data-arm title="Armoury & Malware-dex (B)"><kbd>B</kbd><i>🛠️</i></button>';
    bar.querySelectorAll('[data-w]').forEach(function (b) { b.onclick = function () { equip(b.dataset.w); }; });
    bar.querySelector('[data-arm]').onclick = openArmoury;
    var nm = document.getElementById('hbName'); if (nm) nm.textContent = WBY[g.wpn].name; var tw = document.getElementById('tWpn'); if (tw) tw.textContent = WBY[g.wpn].icon;
    renderAway();
  }
  function updateBar() {
    var g = G(); if (!g || !hpEl) return;
    var m = maxHp(), f = clamp(g.hp / m, 0, 1);
    var wd = (f * 100).toFixed(1) + '%', cl = f < 0.3 ? 'low' : f < 0.6 ? 'mid' : ''; if (hpEl._w !== wd) { hpEl._w = wd; hpEl.style.width = wd; } if (hpEl.className !== cl) hpEl.className = cl;
    var tx = Math.ceil(g.hp) + ' / ' + m; if (hpT.textContent !== tx) hpT.textContent = tx;
    if (bar) { var on = bar.querySelector('.hb.on em'); var w = WBY[g.wpn]; if (on) { var hh = (w.cd ? Math.round(clamp(atk.cd / w.cd, 0, 1) * 100) : 0) + '%'; if (on._h !== hh) { on._h = hh; on.style.height = hh; } } var lk = bar.querySelector('.hb.on'); if (lk) lk.classList.toggle('enc', atk.lock > 0 && atk.lockW === w.id); }
  }
  function equip(id) {
    var g = G(); if (!g || !g.weapons[id]) { A.Audio.play('bad'); A.toast('🔒 The <b>' + WBY[id].name + '</b> unlocks at <b>level ' + WBY[id].need + '</b><small>You are level ' + plv() + ' - delete malware, finish quests and collect packets to level up.</small>'); return; }
    if (g.wpn === id) return; g.wpn = id; atk.cd = Math.min(atk.cd, 0.15); A.Audio.play('click'); renderHotbar();
    A.toast(WBY[id].icon + ' <b>' + WBY[id].name + '</b>: ' + WBY[id].learn);
  }
  function cycle(dir) { var g = G(); var own = WEAPONS.filter(function (w) { return g.weapons[w.id]; }); var i = own.map(function (w) { return w.id; }).indexOf(g.wpn); equip(own[(i + dir + own.length) % own.length].id); }
  function upCost(w) { return 40 * w.slot * wlv(w.id); }   // (v481: ★2 to ★5 - the blaster's 80, 160, 240, 320 bits; the cannon's 240 to 960)
  function openArmoury() {
    var g = G(); ensure();
    var dexKeys = Object.keys(TYPES).filter(function (k) { return k !== 'megaware'; }).concat(['megaware']);
    function homes(k) { return zones.filter(function (z) { return z.types.indexOf(k) >= 0 || (k === 'bot' && z.types.indexOf('botnet') >= 0) || (k === 'megaware' && z.boss); }); }   // (v442: where each kind lives)
    var html = '<div class="pn-head"><h2>Armoury &amp; Malware-dex</h2><div class="shopbits">🪙 <b>' + g.bits + '</b> bits</div><button class="pn-x" data-close>✕</button></div><div class="pn-body armoury">' +
      '<p class="muted">Every weapon is a real cyber-security defence. Every enemy is a real type of malware. New weapons come as you level up (by deleting malware, finishing quests and collecting packets); spend bits upgrading them - each ★ adds 15% damage. Your damage and health grow with your level too.</p>' +
      '<div class="arm-grid">' + WEAPONS.map(function (w) {
        var own = g.weapons[w.id], lv = wlv(w.id), dmg = Math.round(wdmg(w));
        var btn = !own ? '<span class="chip">🔒 Unlocks at level ' + w.need + '</span>' : lv < 5 ? '<button class="mg-btn" data-up="' + w.id + '">Upgrade to ★' + (lv + 1) + ' · 🪙 ' + upCost(w) + '</button>' : '<span class="chip">★ MAX</span>';
        return '<div class="arm-card' + (own ? ' own' : '') + (g.wpn === w.id ? ' on' : '') + '" style="--wc:' + w.col + '"><div class="arm-ic">' + w.icon + '</div><div class="arm-tx"><b>' + w.name + (own ? ' <small>★' + lv + '</small>' : '') + '</b><p>' + w.learn + '</p><div class="arm-st"><span>⚔️ ' + dmg + (w.kind === 'beam' ? '/s' : '') + '</span><span>⏱ ' + (w.cd ? w.cd + 's' : 'hold') + '</span><span>🎯 ' + w.range + 'm</span><span>Key ' + w.slot + '</span></div></div><div class="arm-b">' + btn + (own && g.wpn !== w.id ? '<button class="mg-btn" data-eq="' + w.id + '">Equip</button>' : '') + '</div></div>';
      }).join('') + '</div>' +
      '<h3>Malware-dex <small>' + dexKeys.filter(function (k) { return g.dex[k]; }).length + ' / ' + dexKeys.length + ' discovered · ' + (g.kills || 0) + ' defeated</small></h3><div class="dex-grid">' + dexKeys.map(function (k) {
        var t = TYPES[k], n = g.dex[k];
        var hm = homes(k).sort(function (a, b) { return (b.lead === k) - (a.lead === k); }).map(function (z) { return '<i style="color:' + z.col + '">●</i> ' + z.name + (z.lead === k ? ' <small>(its home)</small>' : ''); });
        return '<div class="dex' + (n ? '' : ' unk') + '" style="--wc:' + t.col2 + '"><b>' + t.ic + ' ' + (n ? t.name : '???') + '</b><span>' + (n ? n + ' defeated' : 'Not yet found') + '</span><p>' + (n ? t.fact : 'Defeat one to unlock its revision note.') + '</p>' +
          (n && NAMES[k] ? '<p class="dex-home">Real ones: ' + NAMES[k].join(', ') + '</p>' : '') +
          (hm.length ? '<p class="dex-home">Lives in: ' + hm.join(' · ') + '</p>' : '') + '</div>';
      }).join('') + '</div>' +
      // (v444) the famous ones: each area's mini boss and the final boss - their story once deleted
      (function () { var fam = g.famous || {}, L = Object.keys(FAMOUS).map(function (zn) { var F = FAMOUS[zn]; return { nm: F[0], yr: F[1], kind: F[3], fact: F[4], zn: zn, got: !!fam[F[0]] }; })
          .sort(function (a, b) { return a.yr - b.yr; });
        L.push({ nm: 'NotPetya', yr: 2017, kind: 'wiper disguised as ransomware', fact: TYPES.megaware.fact, zn: 'Castle Shore - the final boss', got: !!g.bossDown });
        var nz = {}; zones.forEach(function (z) { nz[z.name] = z; });
        return '<h3>Hall of Infamy <small>' + L.filter(function (q) { return q.got; }).length + ' / ' + L.length + ' famous malware deleted</small></h3><p class="muted">Real malware from history, oldest first. Each controls an infected area: delete the area\'s malware, find the threat file on it somewhere in the school, then run a threat scan at the area\'s network node to draw it out.</p><div class="dex-grid">' +
          L.map(function (q) { var z = nz[q.zn], col = z ? z.col : '#feca57'; return '<div class="dex' + (q.got ? '' : ' unk') + '" style="--wc:' + col + '"><b>👑 ' + (q.got ? q.nm + ' (' + q.yr + ')' : '??? (' + q.yr + ')') + '</b><span>' + (q.got ? q.kind : 'Mini boss in ' + q.zn) + '</span><p>' + (q.got ? q.fact : 'Controls <i style="color:' + col + '">●</i> ' + q.zn + (z && z.awaitBoss ? (BC.game && BC.game.threat && BC.game.threat(z.id) === 'found' ? ' - run the threat scan there.' : ' - find its threat file in the school.') : '.')) + '</p></div>'; }).join('') + '</div>'; })() +
      '<h3>Where the malware lives</h3><p class="muted">Only out in the grounds, never in the school or near people. Each infected area has its own colour and its own lead malware - the colour is under every piece of malware from it. The further from the school, the tougher it gets - each area shows its suggested level, coloured against yours: <b style="color:#39ff9e">easy</b>, <b style="color:#feca57">about right</b>, <b style="color:#ff9f43">tough</b>, <b style="color:#ff4d4d">too tough for now</b>.</p><div class="zone-row">' + zones.map(function (z) { var lt = TYPES[z.lead] || TYPES.virus; var S = sugOf(z); return '<span class="chip" style="border-color:' + z.col + '"><i style="color:' + z.col + '">●</i> ' + lt.ic + ' ' + z.name + ' · ' + lt.nest + ' · ' + (z.secured ? '✓ cleared' : '<b style="color:' + S.c + '">suggested Lv ' + S.lv + '</b>') + '</span>'; }).join('') + '</div></div>';
    var p = A.openPanel('panel', html, true);
    p.querySelectorAll('[data-buy]').forEach(function (b) { b.onclick = function () { var w = WBY[b.dataset.buy]; if (g.bits < w.cost) { A.Audio.play('bad'); A.toast('Not enough bits. Defeat malware, collect packets and finish quests!'); return; } g.bits -= w.cost; g.weapons[w.id] = 1; g.wpn = w.id; A.Audio.play('quest'); A.toast('🛒 ' + w.icon + ' ' + w.name + ' unlocked and equipped!'); A.updateHUD(); A.save(); renderHotbar(); openArmoury(); }; });
    p.querySelectorAll('[data-up]').forEach(function (b) { b.onclick = function () { var w = WBY[b.dataset.up], c = upCost(w); if (g.bits < c) { A.Audio.play('bad'); A.toast('Not enough bits.'); return; } g.bits -= c; g.wlv[w.id] = wlv(w.id) + 1; A.Audio.play('good'); A.updateHUD(); A.save(); renderHotbar(); openArmoury(); }; });
    p.querySelectorAll('[data-eq]').forEach(function (b) { b.onclick = function () { equip(b.dataset.eq); openArmoury(); }; });
  }

  // ---------------- public ----------------
  // how the right arm holds the current weapon: [pitch forward (negative), sideways] at the shoulder, following the swing
  // how the right arm holds the current weapon: [pitch forward (negative), sideways, the elbow], following the swing, the aim up or
  //  down and the kick of a shot; the launcher and the cannon are held in both hands (offArm: the left arm under the barrel)
  function aimPitch() { return atk.aimT !== undefined && T() - atk.aimT < 0.8 ? clamp(atk.aimPitch || 0, -0.6, 0.9) : 0; }
  function holdPose() {
    var g = G(); if (!g || !WBY[g.wpn]) return null;
    var w = WBY[g.wpn], pit = aimPitch(), kk = atk.kick || 0;
    if (w.kind === 'melee') { var s1 = atk.swing > 0 ? 1 - atk.swing / 0.28 : -1; return s1 >= 0 ? [-1.35 - pit * 0.5, 0.9 - s1 * 1.5, -0.35] : [-0.42, 0.22, -0.5]; }
    if (w.kind === 'slam') { var s2 = atk.swing > 0 ? 1 - atk.swing / 0.4 : -1; return s2 >= 0 ? [s2 < 0.45 ? -2.5 : -2.5 + (s2 - 0.45) / 0.55 * 1.6, 0.1, -0.3] : [-0.45, 0.18, -0.45]; }
    if (w.kind === 'lob' || w.kind === 'pierce') return [-1.38 - pit - kk * 0.22, -0.1, -0.32];
    return [-1.5 - pit - kk * 0.32, -0.12, -0.06];   // (blaster and scanner: the arm straight out, the weapon level)
  }
  function offArm() { var g = G(); if (!g || HOL.on || !WBY[g.wpn]) return null; var w = WBY[g.wpn], pit = aimPitch();
    return (w.kind === 'lob' || w.kind === 'pierce') ? [-0.78 - pit * 0.9, -0.5, -0.92] : null; }   // (the upper arm down and in, the forearm forward under the barrel)
  // (the way your body should face just now - the aim, while you are attacking - or null to face the way you walk: js/app.js)
  function aimYaw() { var g = G(); if (!A || !g || HOL.on || A.mode() !== 'play' || atk.aimYaw === undefined) return null;
    return atk.held || atk.turning || T() - atk.aimT < 0.7 ? atk.aimYaw : null; }
  BC.Combat = {
    holdPose: holdPose, offArm: offArm, aimYaw: aimYaw, showing: function () { var g = G(); return !!(A && g && WBY[g.wpn] && !HOL.on && (A.mode() === 'play' || A.mode() === 'panel')); },
    away: function () { return HOL.on ? HOL.why : ''; },
    init: function (api) { A = api; buildHUD(); setup(); },
    reset: function () { setup(); atk.dead = 0; atk.lock = 0; var cr = document.getElementById('crash'); if (cr) cr.hidden = true; ensure(); renderHotbar(); updateBar(); },
    update: update, draw: draw, drawAlpha: drawAlpha, overlay: overlay,
    down: function () { atk.held = true; attack(); }, up: function () { atk.held = false; },
    key: function (code) {
      if (/^Digit[1-6]$/.test(code)) { equip(WEAPONS[+code.slice(5) - 1].id); return true; }
      if (code === 'Tab') { cycle(1); return true; }
      if (code === 'KeyB') { openArmoury(); return true; }
      return false;
    },
    busy: function () { return atk.dead > 0; },
    remove: function (e) { if (!e || !e.alive) return; e.alive = false; (e.bots || []).forEach(function (b) { b.alive = false; });
      for (var i = 0; i < 10; i++) { var a = Math.random() * 6.283, v = rnd(1, 3); A.FX.spawn({ x: e.x, y: e.y + 0.5, z: e.z, vx: Math.cos(a) * v, vy: rnd(1, 3), vz: Math.sin(a) * v, g: 6, life: rnd(0.3, 0.6), size: rnd(0.1, 0.2), a: 0.8, col: [0.6, 0.3, 0.9], glow: 1, drag: 2 }); } },
    openAt: function (x, z, m) { return openAt(x, z, m); },
    spawn: function (type, lvl, x, z) { var e = make(type, lvl, x, z, null); if (type === 'botnet') { e.bots = []; for (var i = 0; i < 5; i++) { var b = make('bot', lvl, x + Math.cos(i) * 3, z + Math.sin(i) * 3, e.zone); b.node = e; b.orb = i; e.bots.push(b); } } return e; },
    armoury: openArmoury, hotbar: renderHotbar,
    weapons: function () { var g = G() || {}; ensure(); return WEAPONS.map(function (w) { return { id: w.id, name: w.name, icon: w.icon, col: w.col, cost: 0, need: w.need, slot: w.slot, learn: w.learn, own: !!(g.weapons && g.weapons[w.id]), on: g.wpn === w.id, lv: g.weapons && g.weapons[w.id] ? wlv(w.id) : 0 }; }); }, equip: function (id) { equip(id); },   // (v448: for the phone's Inventory)
    // (v452) nothing going on: full health, not hurt for a while, no malware close by - the health bar fades away then (js/play.js)
    calm: function () { var g = G(), p = A.player; if (!g || !p) return true; if (g.hp < maxHp() - 0.5 || Date.now() - (atk.hurtAt || 0) < 4000 || atk.dead > 0) return false;
      for (var i = 0; i < enemies.length; i++) { var e = enemies[i]; if (e.alive && Math.abs(e.x - p.x) < 30 && Math.abs(e.z - p.z) < 30) return false; } return true; },
    enemies: function () { return enemies; }, hit: function (e, d) { if (e && e.alive) hurtEnemy(e, d || 1e6, 0, 0); }, /* (v456: for the checks - one blow, as a weapon would land it) */ zones: function () { return zones; }, zoneAlive: zoneAlive, zoneMix: zoneMix, zoneBoss: zoneBoss, sug: sugOf, types: TYPES, kinds: KIND, summon: summon,
    famous: function (id) { var F = FAMOUS[id]; return F ? { nm: F[0], yr: F[1], model: F[2], kind: F[3], fact: F[4], say: F[5] } : null; }, famousIds: function () { return Object.keys(FAMOUS); }, infected: function () { return infected(); }, nodes: function () { return zones.map(function (z) { return z.node && { zone: z.name, kind: z.node.kind, icon: z.node.icon, hp: Math.round(z.node.hp), inf: z.node.inf, x: z.node.x, z: z.node.z, attacked: !z.secured && !z.node.inf && zoneAlive(z) > 0 }; }).filter(Boolean); }, TYPES: TYPES, WEAPONS: WEAPONS, atk: atk, maxHp: maxHp
  };
})();
