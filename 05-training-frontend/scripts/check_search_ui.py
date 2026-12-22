"""Run against the built, sanitized public output in a temporary browser profile.
SEARCH_PUBLIC_DIR and CHROME_BINARY may override public/ and Playwright's browser.
No network service, real user session, credentials or production writes required."""
import functools, http.server, json, os, pathlib, threading, time
from playwright.sync_api import sync_playwright

root=pathlib.Path(os.environ.get("SEARCH_PUBLIC_DIR",pathlib.Path(__file__).resolve().parents[1]/"public"))
assert (root/"search.js").is_file(), "Build the updated public output before testing"
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
with http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=str(root))) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    u=f"http://127.0.0.1:{server.server_port}/"
    browser=pw.chromium.launch(headless=True,executable_path=os.environ.get("CHROME_BINARY"))
    p=browser.new_page(reduced_motion="reduce"); errors=[]; foreign=[]
    p.on("pageerror",lambda e: errors.append(str(e)))
    p.on("request",lambda r: foreign.append(r.url) if not r.url.startswith(u) and not r.url.startswith("data:") else None)
    p.goto(u+"#/home");p.locator(".section-wheel").wait_for()
    search=p.locator("#globalSearch");rows=p.locator("#searchResults .search-result")
    def open_search():
        p.keyboard.press("Control+k");search.wait_for();p.wait_for_function("document.documentElement.dataset.localeReady==='true' && typeof searchGraphNodes !== 'undefined' && searchGraphNodes.length>0")
    def first(q):
        search.fill(q);return rows.first.get_attribute("href",timeout=3000)
    open_search();assert rows.count()==17
    assert not p.locator("#dialog").evaluate("d=>d.open")
    assert p.locator("#globalSearchPanel").get_attribute("role")=="search"
    assert p.locator(".search-launch").get_attribute("aria-expanded")=="true"
    box=p.locator("#globalSearchPanel").bounding_box();bar=p.locator(".topbar").bounding_box()
    assert abs(box['y']-bar['y']-bar['height'])<=2 and box['x']<2 and box['width']>=p.viewport_size['width']-2 and box['height']<p.viewport_size['height']*.66
    assert not p.locator(".nav-veil").is_visible()

    # Verify both directions without changing the displayed language.
    cases=[("гиптоезы","#/hypotheses"),("doucments","#/documents"),("hypothesis tree","#/hypotheses"),("дерево гипотез","#/hypotheses"),("matirx requirements","#/matrix"),("avatar","#/matrix/PROF-01"),("Аватар","#/matrix/PROF-01"),("PROF-01","#/matrix/PROF-01"),("prof01","#/matrix/PROF-01"),("H-01","#/hypotheses?node=H-01"),("H-05","#/hypotheses?node=H-06"),("H-06","#/hypotheses?node=H-06-ADM"),("отчет","#/report"),("Sankey","assets/quant/index.html")]
    for q,url in cases:
        got=first(q);assert got==url,(q,got,url)
    for q in ["prof01","PROF-01","H-01","PROF-02","PROF 01"]:
        search.fill(q);assert rows.count()==1,(q,rows.count())
    search.fill('CP-01');assert set(rows.evaluate_all("rr=>rr.map(r=>r.getAttribute('href'))"))=={"#/researchAnalysis?pattern=CP-01","#/hypotheses?node=CP-01"}
    search.fill('PROF-9999');assert rows.count()==0
    search.fill("gqxyzжщэ");assert rows.count()==0 and "Совпадений нет" in p.locator("#searchStatus").inner_text()
    search.fill("avatr");assert "близкое написание" in rows.first.inner_text()
    search.fill("doucments");search.press("ArrowDown");assert search.get_attribute("aria-activedescendant")=="searchHit-0"
    search.press("ArrowUp");search.press("Enter");p.wait_for_url("**/#/documents");assert p.locator("#globalSearchPanel").is_hidden() and not p.locator("#dialog").evaluate("d=>d.open")
    # The section itself must use the same matcher, not reset focus or lose characters.
    local=p.locator('input[data-filter="q"]');local.fill("arhcitecture");assert p.locator('.document-card').count()>0 and local.evaluate("el=>el===document.activeElement")
    open_search();search.fill("интревью");assert rows.count()>1;search.press("ArrowDown");search.press("ArrowDown");assert search.get_attribute("aria-activedescendant")=="searchHit-1";search.press("Escape");assert p.locator("#globalSearchPanel").is_hidden() and not p.locator("#dialog").evaluate("d=>d.open")
    p.locator('[data-locale-toggle]').click();p.wait_for_function("document.documentElement.lang==='en'");open_search()
    for q,url in cases[:-1]:assert first(q)==url,(q, first(q),url)
    assert first("Sankey")=="assets/quant/index-en.html"
    assert first("PROF-01")=="#/matrix/PROF-01";search.press("Enter");p.wait_for_url("**/#/matrix/PROF-01");p.locator("#content h1").filter(has_text="PROF-01").wait_for();assert p.locator('textarea[data-field="C"]').input_value()=="Аватар"
    open_search();assert first("H-01")=="#/hypotheses?node=H-01";search.press("Enter");p.wait_for_url("**/#/hypotheses?node=H-01")
    p.locator(".hg-node").first.wait_for()
    if not os.environ.get("SEARCH_SKIP_NODE_CARD"):
        p.locator(".hg-card").first.wait_for(timeout=5000)
        assert "H-01" in p.locator(".hg-detail").inner_text()
    open_search();assert first("cp01")=="#/researchAnalysis?pattern=CP-01";search.press("Enter");p.wait_for_url("**/#/researchAnalysis?pattern=CP-01")
    p.locator('#qa-panel-cp-01').wait_for();assert p.locator('.qa-pattern[open] .qa-pattern-id').inner_text()=='CP-01'
    assert not errors,errors;assert not foreign,foreign
    print(json.dumps({"result":"PASS","ui":"desktop Chromium, RU/EN, real application, keyboard, filter, exact detail, graph route","two_locale_query_checks":len(cases)*2,"externalRequests":len(foreign),"pageErrors":len(errors)},ensure_ascii=False))
    browser.close();server.shutdown()
