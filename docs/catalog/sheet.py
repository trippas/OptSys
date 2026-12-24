"""Contact sheet of catalogue images, to review them: python sheet.py out.png columns name ..."""
import base64, os, sys, tempfile
from pathlib import Path
from chrome import Chrome
here = Path(__file__).parent
out, cols, names = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
w = 1600 // cols
rows = -(-len(names) // cols)
h = int(w * .75) + 22
html = "<body style='margin:0;font:15px sans-serif;display:grid;grid-template-columns:repeat(%d,%dpx)'>" % (cols, w)
for n in names:
    html += f"<div><img src='{(here / 'img' / (n + '.png')).as_uri()}' width={w - 4} style='height:{int(w * .75)}px;object-fit:contain'><br>{n}</div>"
p = Path(tempfile.gettempdir()) / "optsys_sheet.html"
p.write_text(html, encoding="utf-8")
c = Chrome(os.path.join(tempfile.gettempdir(), "optsys_catalog_sheet"), size=(1600, h * rows), port=9350)
try:
    c.cmd("Emulation.setDeviceMetricsOverride", width=1600, height=h * rows, deviceScaleFactor=1, mobile=False)
    c.cmd("Page.navigate", url=p.as_uri())
    c.wait("document.readyState==='complete' && [...document.images].every(i=>i.complete)")
    Path(out).write_bytes(base64.b64decode(c.cmd("Page.captureScreenshot", format="png")["data"]))
finally:
    c.close()
