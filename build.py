"""Bundle the checked-in files as a portable offline edition (Python 3.9+)."""
import base64
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parent
out = Path(sys.argv[1]) if len(sys.argv)>1 else root.parent / "First-Words.html"

def as_url(path, mime):
    return "data:"+mime+";base64,"+base64.b64encode(path.read_bytes()).decode("ascii")

def read(path):
    return (root/path).read_text(encoding="utf-8")

html = read("index.html")
css = read("styles.css").replace("font/nunito.woff", as_url(root/"font/nunito.woff","font/woff"))
html = html.replace('<link rel="stylesheet" href="styles.css">', '<style>'+css+'</style>')
html = html.replace("script-src 'self'", "script-src 'unsafe-inline'")
assets = {}
types = {".webp":"image/webp",".svg":"image/svg+xml",".mp3":"audio/mpeg"}
for group in ["es","ru","art"]:
    files = sorted(p for p in (root/"media"/group).iterdir() if p.suffix in types)
    assets[group] = {p.stem:as_url(p,types[p.suffix]) for p in files}
# Every recording has its drawing; cards without a recording ask the adult to say the word (see content.js).
assert assets["es"].keys() <= assets["art"].keys() and assets["ru"].keys() <= assets["art"].keys() and len(assets["es"])>=len(assets["ru"])>=30
js = "\n".join(read(name) for name in ["icons.js","content.js","sources.js","app.js"])
start=js.index("const asset = ")
end=js.index("const read = ",start)
js=js[:start]+"const media = "+json.dumps(assets)+";\nconst asset = (type,key)=>media[type][key];\n"+js[end:]
assert "</script" not in js.lower()
html=re.sub(r'  <script src="[^"]+"></script>\n', '',html)
notice=read("font/OFL.txt")+"\n"+read("font/LUCIDE.txt")
html=html.replace("</body>", "<!--\n"+notice.replace("--","- -")+"\n-->\n<script>\n"+js+"\n</script>\n</body>")
assert 'src="app.js"' not in html
if out.resolve()==root/"index.html":
    raise SystemExit("Choose a different output file")
out.write_text(html,encoding="utf-8")
print(out, out.stat().st_size)

