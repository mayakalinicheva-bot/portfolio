"""Offline smoke checks for the static preview, independent of user/cloud records."""
from pathlib import Path
from html.parser import HTMLParser
import json, re

root = Path(__file__).resolve().parents[1]
bundle = root / "public"
workspace = (root / "workspace.js").read_text()
index = (bundle / "index.html").read_text()
assert "welcome-art" not in workspace
assert "SectionWheel.mount" in workspace and "SectionWheel.destroy()" in workspace
assert 'class="global-strip"' not in index and 'class="sidebar"' not in index
assert 'id="topMenu"' in index and 'class="topbar"' in index
assert index.index('src="theme.js"') < index.index('rel="stylesheet"')
assert '[data-theme=dark]' in (root/"neutral.css").read_text()
assert 'var(--ui-canvas)' in (root/"neutral.css").read_text()
def same(rel):
    a, b = root / rel, bundle / rel
    assert a.is_file() and b.is_file() and a.read_bytes() == b.read_bytes(), rel
for f in ["index.html","views.css","search.css","search.js","navigation.js","styles.css","apple-polish.css","type.css","editorial.css","neutral.css","theme.js","section-wheel.js","workspace.js","model.js","hypotheses-graph.js","locale.js"]:
    same(f)
for parent in ("assets/type","assets/quant"):
    for path in (root / parent).iterdir():
        if path.suffix not in (".md",): same(path.relative_to(root))
wheel=(root/"section-wheel.js").read_text()
assert "<img " not in wheel and "rotateY" not in wheel
assert not list((bundle/"assets/plates").glob("*.svg"))
wheel_routes = re.search(r'SectionWheel\.markup\(\[([^\]]+)\]',workspace).group(1)
assert len(set(re.findall("'([a-zA-Z]+)'",wheel_routes)))==16
assert "portfolio-discovery-is-dark" in (root/"theme.js").read_text()
css=(bundle/"type.css").read_text()
assert "https://" not in css
for local in re.findall(r'url\("([^"]+)"\)',css): assert (bundle/local).stat().st_size>10000
assert (bundle/"assets/type/BDO-OFL.txt").exists() and (bundle/"assets/type/Golos-OFL.txt").exists()
graph=json.loads((bundle/"data/hypotheses-graph.json").read_text())
nodes={x["id"] for x in graph["nodes"]}; assert (len(nodes),len(graph["edges"]))==(174,230)
assert all(e["source"] in nodes and e["target"] in nodes for e in graph["edges"])
matrix=json.loads((bundle/"data/deploy1-matrix.json").read_text()); assert len(matrix["rows"])==87
class Charts(HTMLParser):
    def __init__(self): super().__init__();self.charts=0;self.plates=0;self.cells=0
    def handle_starttag(self,tag,attrs):
        classes=dict(attrs).get("class","").split()
        if tag=="svg" and "chart" in classes:self.charts+=1
        if tag in ("td","th"):self.cells+=1
for lang in ("index","index-en"):
    report=(bundle/"assets/quant"/(lang+".html")).read_text()
    chart=Charts();chart.feed(report);assert chart.charts==10 and chart.cells>100
    assert all(x in report for x in ["../../type.css","../../theme.js","../../neutral.css","data-theme-toggle","report-editorial.css"])
print("Static output passed: 16 genuine orbit routes; top-only navigation; separate themes; local fonts/licenses; 174 nodes/230 valid edges; 87 rows; 10 Sankeys per report; source = public.")
