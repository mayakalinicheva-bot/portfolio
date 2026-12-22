"""Verify the standalone survey report in a temporary local Chromium session.
Use CHROME_BINARY for a managed test browser, and SEARCH_PUBLIC_DIR for a staged build."""
import functools,http.server,json,os,pathlib,threading
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(os.environ.get("SEARCH_PUBLIC_DIR",pathlib.Path(__file__).resolve().parents[1]/"public"))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
check = """()=>{const failures=[],figs=[...document.querySelectorAll('figure.figure')];
for(const f of figs){const d=JSON.parse(f.querySelector('[type="application/json"]').textContent),svg=f.querySelector('svg.chart'),wrap=svg.parentNode,bs=[...svg.querySelectorAll('.band')],ns=[...svg.querySelectorAll('.node')],pal=new Set(bs.map(b=>getComputedStyle(b).fill)),dest=new Set(ns.filter(n=>n.dataset.axis==='r').map(n=>getComputedStyle(n.firstChild).fill));
 if(pal.size!==d.la.length||dest.size!==1)failures.push([f.id,'colour identities',d.la.length,pal.size,dest.size]);
 const cut=[...svg.querySelectorAll('.node text')].filter(e=>{const b=e.getBBox();return b.x<0||b.x+b.width>900.1});
 if(cut.length)failures.push([f.id,'clipped',cut.map(e=>e.textContent)]);
 if(svg.clientWidth<899||wrap.clientWidth>innerWidth)failures.push([f.id,'size']);
 if(f.querySelectorAll('.chart-choice').length!==d.la.length+d.lb.length||f.querySelector('.chart-head b').textContent!=='N = '+d.n)failures.push([f.id,'counts']);
 const pair=bs[0],click=e=>e.dispatchEvent(new MouseEvent('click',{bubbles:true})),key=e=>e.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
 click(pair);if(pair.getAttribute('aria-pressed')!=='true'||f.querySelector('.units').disabled)failures.push([f.id,'pair']);
 click(f.querySelector('.units'));if(f.querySelectorAll('.fibres path').length!==d.m[+pair.dataset.i][+pair.dataset.j])failures.push([f.id,'fibre count']);
 key(pair);if(!f.querySelector('.reset').disabled||f.querySelectorAll('.fibres path').length)failures.push([f.id,'escape']);
 const dst=f.querySelector('.chart-choice[data-axis=r]');click(dst);if(dst.getAttribute('aria-pressed')!=='true'||!f.querySelector('.units').disabled)failures.push([f.id,'destination']);click(f.querySelector('.reset'));
}return {failures,figures:figs.length,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,caption:getComputedStyle(document.querySelector('figcaption')).display};}"""
with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(ROOT))) as srv,sync_playwright() as pw:
    threading.Thread(target=srv.serve_forever,daemon=True).start(); b=pw.chromium.launch(headless=True,executable_path=os.getenv('CHROME_BINARY')); runs=0
    for lang in ('ru','en'):
        for width in (320,390,1366):
            for theme in ('light','dark'):
                c=b.new_context(viewport={'width':width,'height':768},color_scheme=theme,reduced_motion='reduce')
                p=c.new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)))
                p.goto(f'http://127.0.0.1:{srv.server_port}/assets/quant/index'+('-en' if lang=='en' else '')+'.html')
                p.wait_for_function('document.querySelectorAll(".chart-categories").length===10')
                if theme=='dark':p.locator('[data-theme-toggle]').click()
                assert p.locator('html').get_attribute('data-theme')==theme
                p.evaluate('document.fonts.ready');p.evaluate('new Promise(requestAnimationFrame)')
                got=p.evaluate(check);assert got['figures']==10 and got['scrollWidth']==width and got['caption']==('grid' if width>=950 else 'block') and not got['failures'] and not err,(lang,width,theme,got,err)
                runs+=1;c.close()
    print(f'PASS {runs} language × width × theme views, {runs*10} chart/state checks, all labels fit; no page overflow or JavaScript errors.');b.close();srv.shutdown()
