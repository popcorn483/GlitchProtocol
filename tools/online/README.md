# Byte City online (js/online.js)

Everyone playing at the same time shares one school: each copy writes its player's position and look to a Firebase Realtime
Database and listens to everyone else's (the database's plain web API: PUT / DELETE and a Server-Sent Events stream - no library).

Setting it up (once, in the Firebase console):
1. Project **ergs-ctf** > Build > Realtime Database > Create database. Location: **Belgium (europe-west1)**. Start in locked mode.
2. Rules tab: paste `rules.json` from this folder and Publish.

The game looks for `https://ergs-ctf-default-rtdb.europe-west1.firebasedatabase.app` (DEF at the top of js/online.js).
`?online=0` keeps a copy offline; `?online=<url>` points it at another database (`mockdb.py` here stands in for one locally).

Each record: `x y z` position, `r` facing, `w` walking speed (0-1.3), `l` the look (one string of the game's own parts), `t` the
server's time, and `f` flags (v443) - bit 0 flying, bits 1-4 an emote (1 wave, 2 thumbs up, 3 cheer, 4 dance), the bits above a
count that goes up with each emote so the others know it is a new one. The rules already allow any number in `f`, so emotes needed
no change to them. In the game, Settings > Look > Online turns playing online and the names over players on and off.
