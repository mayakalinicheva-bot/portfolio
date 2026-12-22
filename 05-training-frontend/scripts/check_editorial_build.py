"""Offline smoke checks for the static preview, independent of user/cloud records."""
from pathlib import Path
from html.parser import HTMLParser
import hashlib, json, re

root = Path(__file__).resolve().parents[1]
bundle = root / "public"
workspace = (root / "workspace.js").read_text()
index = (bundle / "index.html").read_text()
assert "welcome-art" not in workspace
assert "SectionWheel.mount" in workspace and "SectionWheel.destroy()" in workspace
assert 'class="global-strip"' in index and 'class="topbar"' in index
def same(rel):
    a, b = root / rel, bundle / rel
    assert a.is_file() and b.is_file() and a.read_bytes() == b.read_bytes(), rel
for f in ["index.html","styles.css","apple-polish.css","type.css","editorial.css","section-wheel.js","workspace.js","model.js","hypotheses-graph.js","locale.js"]:
    same(f)
for parent in ("assets/plates","assets/type","assets/quant"):
    for path in (root / parent).iterdir():
        if path.suffix not in (".md",): same(path.relative_to(root))
plates = set(p.stem for p in (bundle/"assets/plates").glob("*.svg"))
assert len(plates) == 12
wheel_routes = re.search(r'SectionWheel\.markup\(\[([^\]]+)\]',workspace).group(1)
assert set(re.findall("'([a-zA-Z]+)'",wheel_routes)) == plates
css=(bundle/"type.css").read_text()
assert "https://" not in css
for local in re.findall(r'url\("([^"]+)"\)',css): assert (bundle/local).stat().st_size>10000
assert (bundle/"assets/type/BDO-OFL.txt").exists() and (bundle/"assets/type/Inter-OFL.txt").exists()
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
    assert "../../type.css" in report and "report-editorial.css" in report
print("Static output passed: home wheel + 12 assets; Apple nav; local fonts/licenses; 174 nodes/230 valid edges; 87 rows; 10 Sankeys per report; source = public.")
