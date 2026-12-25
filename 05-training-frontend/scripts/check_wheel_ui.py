"""Public wheel regression. Requires Playwright; no external service or user profile.
WHEEL_PUBLIC_DIR: built directory. WHEEL_ENGINE: chromium (default) or webkit.
CHROME_BINARY / WEBKIT_BINARY: optional alternative native executable."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

root = Path(os.environ.get("WHEEL_PUBLIC_DIR", Path(__file__).resolve().parents[1] / "public"))
assert (root / "section-wheel.js").is_file(), "Build the public site first"

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

# Intercept only canvas painting in this disposable local test. Match each actual
# rendered contour and sprite to its route and pixel; do not call production hit().
instrument = """(() => {
  const p=CanvasRenderingContext2D.prototype, clear=p.clearRect, fill=p.fill, image=p.drawImage, text=p.fillText;
  window.wqa={ink:[],drawTimes:[]};
  p.clearRect=function(...a){if(this.canvas.matches('.wheel-frame')){wqa.ink=[];wqa.drawTimes.push(performance.now())}return clear.apply(this,a)};
  p.fillText=function(t,...a){if(this.canvas.width===600 && /^\\d\\d$/.test(t))this.canvas.paintId=Number(t)-1;return text.call(this,t,...a)};
  p.fill=function(path,...a){if(this.canvas.matches('.wheel-frame'))wqa.ink.push({path,fill:this.fillStyle});return fill.call(this,path,...a)};
  p.drawImage=function(src,...a){if(this.canvas.matches('.wheel-frame'))wqa.ink.at(-1).id=src.paintId;return image.call(this,src,...a)};
})()"""

check_paint = """() => {
  const cv=document.querySelector('.wheel-frame'),r=cv.getBoundingClientRect(),ctx=document.createElement('canvas').getContext('2d'),
    title=document.querySelector('.wheel-brand').getBoundingClientRect(), a=cv.parentElement, links=[...document.querySelectorAll('.wheel-route')],
    {data}=cv.getContext('2d').getImageData(0,0,cv.width,cv.height);let overlap=0,bad=0,covered=0,click=null;
  for(let y=5;y<r.height-3;y+=8)for(let x=5;x<r.width-3;x+=8){
    const stack=wqa.ink.filter(s=>ctx.isPointInPath(s.path,x,y)),top=stack.at(-1),cx=x+r.x,cy=y+r.y;if(!top)continue;
    if(cx>title.left&&cx<title.right&&cy>title.top&&cy<title.bottom)covered++;
    if(stack.length<2||cy<64||cy>=innerHeight)continue;
    const k=4*(Math.floor(y*cv.height/r.height)*cv.width+Math.floor(x*cv.width/r.width));
    if(data[k+3]!==255||('#'+[data[k],data[k+1],data[k+2]].map(n=>n.toString(16).padStart(2,'0')).join(''))!==top.fill)continue;
    cv.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerType:'mouse',clientX:cx,clientY:cy}));
    const href=links[top.id].getAttribute('href');if(href!==a.getAttribute('href'))bad++;
    if(!click)click={cx,cy,href};overlap++;
  }
  return {ids:new Set(wqa.ink.map(s=>s.id)).size,covered,bad,overlap,click};
}"""

def run(browser, url, w, h, lang, theme):
    ctx = browser.new_context(viewport={"width": w, "height": h}, has_touch=w < 600,
                              reduced_motion="reduce")
    p = ctx.new_page()
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.add_init_script(instrument)
    p.add_init_script(f"""localStorage.setItem('portfolio-discovery-is-english','{str(lang=='en').lower()}');
        localStorage.setItem('portfolio-discovery-is-dark','{str(theme=='dark').lower()}');""")
    p.goto(url)
    stage, active = p.locator(".wheel-stage"), p.locator(".wheel-current")
    stage.wait_for()
    p.evaluate("document.fonts.ready")
    stage.scroll_into_view_if_needed()
    front = p.evaluate(check_paint)
    assert front["ids"] == 16 and front["covered"] == front["bad"] == 0 and front["overlap"] > 0, front
    point = front["click"]
    p.mouse.click(point["cx"], point["cy"])
    p.wait_for_url("**/" + point["href"])
    p.goto(url); stage.wait_for(); stage.focus()
    # Strong off-axis pose: historically cards collapsed and concealed Discovery.
    for key in ["a"] * 6 + ["w"] * 2:
        stage.press(key)
    turned = p.evaluate(check_paint)
    assert turned["ids"] == 16 and turned["covered"] == turned["bad"] == 0, turned
    stage.press("r")
    phase = stage.get_attribute("data-phase")
    p.wait_for_timeout(140)
    assert stage.get_attribute("data-phase") == phase
    seen = set()
    for _ in range(16):
        stage.press("ArrowRight"); seen.add(active.get_attribute("href"))
    assert len(seen) == 16
    stage.press("Home"); stage.press("Enter"); p.wait_for_url("**/#/documents")
    p.goto(url); stage.wait_for(); stage.scroll_into_view_if_needed()
    p.emulate_media(reduced_motion="no-preference")
    b = stage.bounding_box(); x, y = b["x"] + b["width"] * .3, b["y"] + b["height"] * .4
    p.mouse.move(x, y); p.mouse.down()
    p.mouse.move(x + b["width"] * .22, y + 18, steps=6)
    pose, phase = stage.get_attribute("data-pose"), float(stage.get_attribute("data-phase"))
    p.wait_for_timeout(380)
    assert pose != "0.00000,0.00000,0.00000,1.00000"
    assert abs(float(stage.get_attribute("data-phase")) - phase) > .005, "auto phase stopped during hold"
    p.mouse.up()
    assert not errors, errors
    ctx.close()
    return dict(view=w, lang=lang, theme=theme, front_overlap_pixels=front["overlap"], all_routes=len(seen))

with ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(root))) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    engine = os.environ.get("WHEEL_ENGINE", "chromium")
    assert engine in ("chromium", "webkit")
    browser = getattr(pw, engine).launch(executable_path=os.environ.get("CHROME_BINARY" if engine == "chromium" else "WEBKIT_BINARY"))
    url = f"http://127.0.0.1:{server.server_port}/#/home"
    result = [run(browser, url, *case) for case in [(1366,800,"ru","light"), (390,844,"ru","dark"), (1366,800,"en","dark"), (390,844,"en","light")]]
    print(json.dumps({"result":"PASS","browser":engine,"cases":result}))
    browser.close(); server.shutdown()
