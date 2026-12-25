"""Public static UI regression tests. Run build_public.py first.
Optional CHROME_BINARY; optional SEARCH_PUBLIC_DIR for a staged public tree.
No production traffic or changes to user data."""
import functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import threading
from playwright.sync_api import sync_playwright

SITE=Path(os.environ.get("SEARCH_PUBLIC_DIR",Path(__file__).resolve().parents[1]/"public"))
WIDTHS=(320,330,360,375,390,400,480,550,551,640,760,800,860,909,910,940,1020,1021,1190,1230,1231,1366,1500)
def ensure(ok, evidence):
    if not ok: raise AssertionError(evidence)
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
with ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(SITE))) as server,sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=os.environ.get("CHROME_BINARY"))
    p=b.new_page(viewport={"width":1366,"height":780},reduced_motion="reduce")
    errors=[];p.on("pageerror",lambda e: errors.append(str(e)))
    origin="http://127.0.0.1:"+str(server.server_port)
    p.goto(origin+"/#/hypotheses");p.locator(".hg-node").first.wait_for()
    for lang in ("ru","en"):
        if lang=="en":p.locator(".locale-toggle").click();p.wait_for_function("document.documentElement.lang === 'en'")
        p.evaluate("document.fonts.ready")
        for w in WIDTHS:
            p.set_viewport_size({"width":w,"height":780})
            bounds=p.evaluate("""()=>{const rect=s=>document.querySelector(s).getBoundingClientRect();
              const a=rect('.wordmark'),n=rect('.top-shortcuts'),m=rect('.section-menu-toggle'),r=rect('.topbar-right'),l=n.width?n.left:m.left;
              return [Math.abs(innerWidth/2-(m.right+l)/2),l-a.right,r.left-m.right,document.documentElement.scrollWidth-innerWidth]}""")
            ensure(bounds[0]<.51 and min(bounds[1:3])>=-.1 and bounds[3]==0,(lang,w,bounds))
        p.set_viewport_size({"width":1366,"height":780})
        for a in p.locator(".top-shortcuts a").all():
            a.hover();panel=p.locator("#sectionFlyout");panel.wait_for(state="visible")
            p.wait_for_function("document.querySelector('#sectionFlyout').getBoundingClientRect().height>2")
            # Verify consented layout, not translated text or a particular screen width.
            rows=panel.evaluate("""e=>['.fly-primary>small,.fly-grid>section>h2,.matrix-related>h2',
                    '.fly-primary>a,.fly-grid>section .fly-list a:first-child,.matrix-related a:first-child'].map(
                sel=>Array.from(e.querySelectorAll(sel)).filter(x=>x.offsetWidth).map(x=>x.getBoundingClientRect().top))""")
            for row in rows:
                if len(row)>1:ensure(max(row)-min(row)<=1,(lang,a.inner_text(),rows))
        p.keyboard.press("Escape");p.mouse.move(15,740)
    p.goto(origin+"/#/hypotheses");p.locator(".hg-node").first.wait_for()
    for theme in ("light","dark"):
        if theme=="dark":p.locator(".theme-toggle").click()
        evidence=p.evaluate("""()=>{const box=s=>document.querySelector(s).getBoundingClientRect(),css=s=>getComputedStyle(document.querySelector(s));
          return [document.querySelectorAll('.hg-node').length,document.querySelectorAll('.hg-edge').length,
            Math.abs(box('.hg-canvas').x-box('.hg-heading').x),css('.hg-workspace').borderTopWidth,
            css('.hg-node-id').fill,css('.hg-node-label').stroke,css('.topbar .button.primary').color]}""")
        ensure(evidence[:2]==[174,230] and evidence[2]<.51 and evidence[3:]==["0px","rgb(255, 255, 255)","none","rgb(255, 255, 255)"],(theme,evidence))
    p.locator(".hg-node").first.focus();p.keyboard.press("Enter")
    card=p.locator(".hg-detail .hg-key");card.wait_for()
    ensure(card.evaluate("e=>getComputedStyle(e).position==='static' && getComputedStyle(e.querySelector('.hg-card-scroll')).maxHeight==='none'"),"selected record must be in document flow")
    card.locator(".hg-sheet>summary").first.click()
    card.locator(".hg-detach").first.click()
    p.locator(".hg-card[data-float] .hg-close").click()
    card.locator(".hg-close").click()
    ensure(p.locator(".hg-detail").is_hidden() and not errors,errors)
    print(f"PASS: {len(WIDTHS)*2} navigation widths/locales, dropdown alignment, exact white ink, 174 nodes and 230 edges, native record and detached comparison.")
    b.close();server.shutdown()
