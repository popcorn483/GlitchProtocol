import asyncio, sys, time, json
sys.path.insert(0, '/tmp/wa/v222')
from serve import attach
from playwright.async_api import async_playwright
JS = sys.argv[1] if len(sys.argv) > 1 else None
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        ctx = await b.new_context(viewport={'width': int(__import__('os').environ.get('VW','800')), 'height': int(__import__('os').environ.get('VH','500'))}); await attach(ctx)
        await ctx.add_init_script(open(__import__("os").path.join(__import__("os").path.dirname(__file__), "rec.js")).read()); await ctx.add_init_script("try{localStorage.setItem('mbctf-voices','0');localStorage.setItem('bc.introSeen','1');localStorage.setItem('bytecity-citizens-v1', JSON.stringify({n:['Test Alpha','Test Bravo','Test Charlie','Test Delta','Test Echo','Test Foxtrot','Test Golf','Test Hotel'], got: Date.now()}))}catch(e){}")
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PE ' + str(e)[:300] + ' | ' + (getattr(e,'stack','') or '')[:900]))
        pg.on('console', lambda m: (print('LOG', m.text[:1500], flush=True) if m.text.startswith('T3') else errs.append('C ' + m.type + ' ' + m.text[:300]) if (m.type in ('error',) and 'Failed to load' not in m.text) else None))
        await pg.goto('http://game.local/index.html', timeout=180000); await pg.wait_for_function('window.__state', timeout=900000); await pg.wait_for_timeout(1500)
        await pg.evaluate('()=>{ var b=[].slice.call(document.querySelectorAll("button")).filter(function(x){return /Play at/.test(x.textContent);})[0]; if(b) b.click(); }')
        await pg.wait_for_timeout(9000)
        if JS:
            r = await pg.evaluate(open(JS).read())
            if __import__('os').environ.get('OUTF'): open(__import__('os').environ['OUTF'],'w').write(r); print('written', len(r))
            else: print(r)
        print('\n'.join(errs[:12]))
        await b.close()
asyncio.run(main())
