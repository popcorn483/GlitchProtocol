"""tools/test/stairs.py - can every staircase be climbed? (v250)
Loads the replica headless (explorer mode, files served straight from this folder) and, for every chain of flights and landings in
BC.SCHOOL.stairs from one storey to the next, walks it the way the player moves: a 15 cm grid round the stair, starting from every
spot on the lower floor, stepping to a neighbour if the floor there is no more than 0.45 m higher (any drop is fine) and nothing
solid stands in the player's body there (0.28 m round, from 0.42 m up to 1.75 m - the game's own test). It passes if the upper
storey is reached; if not it prints the highest point got to, which is where to look (a wall across a landing, a door head over the
first step). Run: python3 tools/test/stairs.py   (needs playwright and Chrome)"""
import asyncio, json, os, sys, mimetypes
from playwright.async_api import async_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); BASE = 'http://game.local/'
async def attach(ctx):
    async def handle(route):
        u = route.request.url.split('?')[0].split('#')[0]; p = os.path.join(ROOT, u[len(BASE):] or 'index.html')
        if os.path.isdir(p): p = os.path.join(p, 'index.html')
        if not os.path.isfile(p): await route.fulfill(status=404, body='nf'); return
        await route.fulfill(status=200, body=open(p, 'rb').read(), headers={'Content-Type': mimetypes.guess_type(p)[0] or 'application/octet-stream'})
    await ctx.route(BASE + '**', handle)
async def main():
    js = open(os.path.join(os.path.dirname(__file__), 'stairs_walk.js')).read()
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        ctx = await b.new_context(viewport={'width': 300, 'height': 200}); await attach(ctx); pg = await ctx.new_page()
        await pg.goto(BASE + 'index.html?fly=1'); await pg.wait_for_function('window.__state', timeout=600000)
        pre = '''var RP=BC.replica, W=RP.W, C=W.cols, fu=function(x,z,y){return +RP.floorUnder(x,z,y,0.28).toFixed(3);};
          var blk=function(x,z,y){ var L=RP.nearAll(x,z,0.38),o=[]; for(var i=0;i<L.length;i++){ var c=L[i]; if(c.y1<=y+(c.kind===5?0.62:0.42)||c.y0>=y+1.75) continue;
            var l=C.local(c,x,z), qx=Math.max(-c.hw,Math.min(c.hw,l[0])), qz=Math.max(-c.hd,Math.min(c.hd,l[1])), d=Math.hypot(l[0]-qx,l[1]-qz); if(d<(c.kind===7?0.2:0.28)) o.push([c.kind,+c.cx.toFixed(2),+c.cz.toFixed(2),+c.hw.toFixed(2),+c.hd.toFixed(2),+c.y0.toFixed(2),+c.y1.toFixed(2)]); } return o; };'''
        r = json.loads(await pg.evaluate('()=>{' + pre + 'return (' + js + ');}')); bad = 0
        for s in r:
            ok = s['reached']; bad += not ok
            print(('PASS ' if ok else 'FAIL ') + '%-4s %5.2f -> %5.2f  %-28s' % (s['part'], s['from'], s['to'], s['types']) + ('' if ok else '  got to %s' % s['highest']))
        print('%d staircases, %d failing' % (len(r), bad)); await b.close(); sys.exit(1 if bad else 0)
asyncio.run(main())
