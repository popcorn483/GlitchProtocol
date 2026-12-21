# Byte City online (js/online.js)

Everyone playing at the same time shares one school: each copy writes its player's position and look to a Firebase Realtime
Database and listens to everyone else's (the database's plain web API: PUT / DELETE and a Server-Sent Events stream - no library).

Setting it up (once, in the Firebase console):
1. Project **ergs-ctf** > Build > Realtime Database > Create database. Location: **Belgium (europe-west1)**. Start in locked mode.
2. Rules tab: paste `rules.json` from this folder and Publish.

The game looks for `https://ergs-ctf-default-rtdb.europe-west1.firebasedatabase.app` (DEF at the top of js/online.js).
`?online=0` keeps a copy offline; `?online=<url>` points it at another database (`mockdb.py` here stands in for one locally).
