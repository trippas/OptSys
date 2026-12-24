"""Makes catalogo.html and catalogo.pdf from img/, data.json and texts.py: python build.py"""
import base64, html, json, os, sys, tempfile
from pathlib import Path
from chrome import Chrome
from shots import SHOTS
from texts import FAMILIES, OK, NEW, HOLD, P, SEAT, SEAT_MORE, SYSTEM

here = Path(__file__).parent
data = json.loads((here / "data.json").read_text(encoding="utf-8"))
e = html.escape
STATE = {OK: "Funciona", NEW: "Sin imprimir", HOLD: "En pausa"}
VIEWER = "https://trippas.github.io/OptSys/#"

CSS = """
:root{--bg:#fff;--stage:#d3d5d4;--stage2:#f1f1ee;--ink:#191b1d;--ink2:#5d6266;--ln:#dedcd7;--soft:#f3f1ed;--ac:#c4500c;--ac2:#0f7683;--warn:#8a5a00}
*{box-sizing:border-box;min-width:0}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.45 Barlow,system-ui,sans-serif;display:grid;grid-template-columns:236px minmax(0,1fr)}
a{color:inherit}h1,h2,h3,h4,p,ul,ol,figure,dl{margin:0}img{display:block;width:100%}
nav{position:sticky;top:0;height:100vh;overflow:auto;border-right:1px solid var(--ln);padding:16px 12px 24px;font-size:15px}nav b{display:block;font-size:20px;font-weight:600;letter-spacing:-.01em}nav h4{font-size:14px;font-weight:600;color:var(--ink2);margin:16px 0 4px}nav a{display:block;padding:4px 6px;border-radius:6px;text-decoration:none;line-height:1.2}nav a:hover{background:var(--soft)}
main>*{padding:0 clamp(16px,3vw,44px)}
.cover{padding:0;position:relative;background:linear-gradient(var(--stage2),var(--stage) 75%)}.cover div{position:absolute;left:clamp(16px,3vw,44px);top:clamp(16px,3vw,40px);max-width:31%}.cover h1{font-size:clamp(34px,5vw,64px);font-weight:600;letter-spacing:-.025em;line-height:1}.cover p{margin-top:10px;font-size:clamp(15px,1.5vw,19px);line-height:1.35}
.intro{display:grid;grid-template-columns:1fr 1fr;gap:36px;padding-top:32px;padding-bottom:16px}.intro h2,.fam h2{font-size:24px;font-weight:600;letter-spacing:-.01em;margin-bottom:8px}.intro p+p{margin-top:8px}
table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}th{font-weight:600;color:var(--ink2);font-size:14px;text-align:left}td,th{border-bottom:1px solid var(--ln);padding:6px 10px 6px 0}td:first-child{font-weight:600}
.fam{padding-top:36px}.fam>p{color:var(--ink2)}.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;margin-top:14px}.card{background:var(--soft);border-radius:8px;padding:5px 6px 9px;text-decoration:none;border:2px solid transparent}.card:hover{border-color:var(--ac)}.card img{border-radius:5px;aspect-ratio:4/3;object-fit:cover}.card b{display:block;font-weight:500;line-height:1.2;padding:7px 3px 0}
.st{font-size:14px;font-weight:600}.st.ok{color:var(--ac2)}.st.new{color:var(--warn)}.st.hold{color:var(--ink2)}.card .st{padding:0 3px;font-weight:500}
.part{margin-top:48px;padding-top:22px;border-top:1px solid var(--ln)}.part header{display:flex;flex-wrap:wrap;gap:2px 18px;align-items:baseline;margin-bottom:12px}.part h2{font-size:32px;font-weight:600;letter-spacing:-.02em;line-height:1.1}.part header a{color:var(--ac2);font-size:14px;margin-left:auto}.part header p{flex:0 0 100%;font-size:18px}.ph{display:none}.part .cov{color:var(--ink2);font-weight:400}
.top{display:grid;grid-template-columns:minmax(0,1.62fr) minmax(0,1fr);gap:16px;align-items:start}.top.tall{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr)}figure img{border-radius:8px}figcaption{color:var(--ink2);font-size:15px;line-height:1.35;padding-top:6px;max-width:70ch}
.leg{list-style:none;padding:0;columns:1;font-size:15px}.leg li{display:flex;gap:9px;align-items:center;border-top:1px solid var(--ln);padding:4px 0;line-height:1.2;break-inside:avoid}.leg i{flex:none;font-style:normal;font-weight:600;font-size:13px;width:23px;height:23px;border-radius:50%;background:var(--ac);color:#fff;display:grid;place-items:center}.leg i.no{background:none}.leg b{flex:none;margin-left:auto;font-weight:600;color:var(--ink2);font-variant-numeric:tabular-nums}.top .leg{margin-top:12px}.more .leg{columns:2;column-gap:20px;margin-top:6px;font-size:14px}
.txt{display:grid;grid-template-columns:1.25fr 1.25fr 1fr;gap:28px;margin-top:20px}.txt h3{font-size:16px;font-weight:600;margin-bottom:6px}.txt ul,.txt ol{padding-left:19px}.txt li+li{margin-top:5px}.txt ol li::marker{color:var(--ac);font-weight:600}dl div{border-top:1px solid var(--ln);padding:5px 0}dt{color:var(--ink2);font-size:14px}dd{margin:0}
.lens{margin-top:36px}.lens h3{font-size:24px;font-weight:600;letter-spacing:-.01em}.lens>p{max-width:80ch;margin-top:4px}.g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px 16px;margin-top:14px}.seat .txt{grid-template-columns:1fr 1fr}.nt{margin-top:12px;color:var(--ink2)}.more{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 16px;margin-top:22px;align-items:start}.more .wide{grid-column:1/-1}.end{padding-top:40px;padding-bottom:40px;color:var(--ink2);font-size:14px}
@media screen and (max-width:900px){body{display:block}nav{display:none}.top,.top.tall,.txt,.seat .txt,.intro,.more,.g3{grid-template-columns:minmax(0,1fr)}.cover div{position:static;padding:16px 16px 0}}
@media print{@page{size:A4 landscape;margin:10mm 11mm}body{display:block;font-size:10.5px;print-color-adjust:exact;-webkit-print-color-adjust:exact}nav,.part header a{display:none}main>*{padding-left:0;padding-right:0}
.cover{break-after:page;height:188mm;overflow:hidden;border-radius:8px}.cover img{height:188mm;object-fit:cover}.cover div{left:12mm;top:11mm;max-width:80mm}.cover h1{font-size:52px}.cover p{font-size:15px}
.intro{padding-top:0;gap:24px;font-size:12px}.intro h2,.fam h2{font-size:17px;margin-bottom:4px}td,th{padding:3px 8px 3px 0}th{font-size:11px}.fam{padding-top:9px;break-inside:avoid}.fam>p{font-size:12px}.cards{grid-template-columns:repeat(9,1fr);gap:6px;margin-top:6px}.card{padding:3px 3px 5px}.card img{aspect-ratio:16/10}.card b{font-size:10px;padding-top:4px}.card .st{font-size:9px}.idx2{break-before:page;padding-top:0}
.part{break-before:page;margin:0;padding:0;border:0}.part header{margin-bottom:7px}.part h2{font-size:23px}.part header p{font-size:13px}.st{font-size:11px}.top{gap:12px;grid-template-columns:150mm minmax(0,1fr)}.top.tall{grid-template-columns:97mm minmax(0,1fr)}.top figure+.leg,.top div>figure{max-width:none}.top div>figure{width:88mm}figcaption{font-size:12px;padding-top:4px}figure{break-inside:avoid}.top .leg{margin-top:6px;font-size:11.5px}.leg li{padding:2px 0;gap:6px}.leg i{width:16px;height:16px;font-size:9.5px}.top .leg.long{columns:2;column-gap:14px}.more .leg{font-size:10.5px}
.seat>figure{width:220mm}.lens{break-before:page;margin:0}.lens h3{font-size:20px}.lens>p{font-size:13px;max-width:none}.g3{grid-template-columns:repeat(3,82mm);gap:8px 12px;margin-top:8px}.txt{margin-top:9px;gap:20px;break-inside:avoid;font-size:12px;line-height:1.35}.txt h3{font-size:13px;margin-bottom:3px}.txt li+li{margin-top:2px}.txt ul,.txt ol{padding-left:14px}dl div{padding:2px 0}dt{font-size:10.5px}.nt{margin-top:6px}
.ph{display:block;break-before:page;font-size:17px;font-weight:600;margin-bottom:6px}.more{margin-top:0;gap:10px 12px}.more.n1{grid-template-columns:170mm}.more.side{grid-template-columns:178mm 88mm}.more.side .wide{grid-column:auto}.more.n3{grid-template-columns:repeat(2,88mm)}.more.n3 .wide{width:150mm}.more.n2.w{grid-template-columns:90mm}.more.n2 .wide{width:178mm}.top.mid{grid-template-columns:128mm minmax(0,1fr)}.top.tall div>figure{width:68mm}.end{padding:10px 0 0;font-size:10px}}
"""


def legend(v):
    items = v["list"]
    li = "".join(f'<li><i{"" if o["seen"] else " class=no"}>{o["id"] if o["seen"] else ""}</i><span>{e(o["name"])}</span><b>{o["n"]} ×</b></li>' for o in items)
    return f'<ol class="leg{" long" if len(items) > 9 else ""}">{li}</ol>'


def fig(part, view, cap="", extra="", cls="", eager=False):
    s = SHOTS[part]["views"][view]
    w, h = s.get("W", 1600), s.get("H", 1200)
    alt = f'{P[part]["title"]}: {view}' if part in P else "Cage de 30 mm armado con piezas OptSys"
    c = f"<figcaption>{e(cap)}</figcaption>" if cap else ""
    return (f'<figure class="{cls}"><a href="web/{part}_{view}.jpg"><img src="web/{part}_{view}.jpg" width={w} height={h} style="height:auto" alt="{e(alt)}"></a>{c}{extra}</figure>')


def section(k):
    p, d, views = P[k], data[k], SHOTS[k]["views"]
    big = "explotado" if "explotado" in views else next(v for v in views if v != "armado")
    num = views[big].get("num")
    cov = f'<span class="cov">: {e(p["covers"])}</span>' if p["covers"] else ""
    tall = " tall" if views[big].get("H", 1200) > 1500 else " mid" if views[big].get("H", 1200) > 1200 else ""
    top = fig(k, big, "" if big == "explotado" else p["cap"][big])
    side = fig(k, "armado", "Armado." if num else "") + (legend(d[big]) if num else "")
    rest = [v for v in views if v not in ("armado", big)]
    pages = [[v for v in rest if views[v].get("page", 1) == n] for n in (1, 2)]
    more = lambda vs: "".join(fig(k, v, p["cap"][v], legend(d[v]) if views[v].get("num") else "", "wide" if views[v].get("W", 1600) > 1600 else "") for v in vs)
    ul = lambda t, x: f"<{t}>" + "".join(f"<li>{e(i)}</li>" for i in x) + f"</{t}>"
    dl = "".join(f"<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>" for a, b in p["data"])
    return f"""<section class="part" id="{k}"><header><h2>{e(p["title"])}</h2><span class="st {p["state"]}">{STATE[p["state"]]}{cov}</span><a href="{VIEWER}{k}" target="_blank" rel="noopener">Abrir en el visor 3D</a><p>{e(p["use"])}</p></header>
<div class="top{tall}">{top}<div>{side}</div></div>
<div class="txt"><div><h3>Cómo funciona</h3>{ul("ul", p["how"])}</div><div><h3>Cómo se arma y se usa</h3>{ul("ol", p["build"])}</div><div><h3>Datos</h3><dl>{dl}</dl></div></div>
{f'<p class="nt">{e(p["note"])}</p>' if p.get("note") else ""}{"".join(f'<h3 class="ph">{e(p["title"])}: cortes y variantes</h3><div class="more {"side" if vs is pages[1] else f"n{3 if pages[1] else len(vs)}"}{" w" if any(views[v].get("W", 1600) > 1600 for v in vs) else ""}">{more(vs)}</div>' for vs in pages if vs)}</section>"""


def seat():
    li = lambda t, x: f"<{t}>" + "".join(f"<li>{e(i)}</li>" for i in x) + f"</{t}>"
    more = "".join(f'<div class="lens"><h3>{e(t)}</h3><p>{e(u)}</p><div class="g3">{"".join(fig("portada", v, c) for v, c in vs)}</div></div>' for t, u, vs in SEAT_MORE)
    return f"""<section class="part seat" id="asiento"><header><h2>{e(SEAT["title"])}</h2><p>{e(SEAT["use"])}</p></header>
{fig("portada", "asiento", SEAT["cap"])}
<div class="txt"><div><h3>Qué ganás</h3>{li("ul", SEAT["how"])}</div><div><h3>Cómo se hace</h3>{li("ol", SEAT["build"])}</div></div>{more}</section>"""


def page():
    nav = "".join(f"<h4>{e(f)}</h4>" + "".join(f'<a href="#{k}">{e(P[k]["title"])}</a>' for k in ks) for f, _, ks in FAMILIES)
    fam = "".join(
        f'<section class="fam{" idx2" if i == 2 else ""}"><h2>{e(f)}</h2><p>{e(t)}</p><div class="cards">' +
        "".join(f'<a class="card" href="#{k}"><img src="web/{k}_armado.jpg" alt=""><b>{e(P[k]["title"])}</b><span class="st {P[k]["state"]}">{STATE[P[k]["state"]]}</span></a>' for k in ks) +
        "</div></section>" for i, (f, t, ks) in enumerate(FAMILIES))
    std = "".join("<tr>" + "".join(f"<td>{e(c)}</td>" for c in r) + "</tr>" for r in SYSTEM)
    n = {s: sum(p["state"] == s for p in P.values()) for s in STATE}
    return f"""<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>OptSys: catálogo y manual de piezas</title><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600&display=swap"><style>{CSS}</style></head><body>
<nav><b>OptSys</b><h4>Sistema</h4><a href="#asiento">Asiento a medida de la lente</a>{nav}</nav><main>
<div class="cover"><img src="web/portada_montaje.jpg" alt="Cage de 30 mm con placa de lente, placa XY, rendija y blanco de alineación, sobre dos posts"><div><h1>OptSys</h1><p>Catálogo y manual de piezas optomecánicas impresas en 3D. Diciembre de 2026.</p></div></div>
<section class="intro"><div><h2>Cómo leer el catálogo</h2><p>Cada pieza tiene una vista explotada con números, su lista de componentes, una vista armada y los cortes o variantes que ayudan a entenderla. Lo gris translúcido es de referencia: varillas, posts y placas vecinas.</p>
<p>Las cantidades y los largos de tornillo corresponden a la configuración dibujada. Para otra medida, mandan los de la consola de OpenSCAD.</p>
<p><span class="st ok">Funciona</span> ({n[OK]}): impresa y probada, en la configuración que se aclara. <span class="st new">Sin imprimir</span> ({n[NEW]}): diseñada, falta probarla. <span class="st hold">En pausa</span> ({n[HOLD]}): funciona, con cambios pendientes.</p></div>
<div><h2>Medidas de cage</h2><table><tr><th>Sistema</th><th>Entre varillas</th><th>Varilla</th><th>Placa</th></tr>{std}</table></div></section>
{fam}{seat()}{"".join(section(k) for _, _, ks in FAMILIES for k in ks)}
<p class="end">Imágenes hechas con el visor de piezas de OptSys. No incluye las piezas que todavía no están listas: el montaje de espejo a 90°, la placa de foco RMS, el iris y los carros de riel. Tampoco las probetas.</p>
</main></body></html>"""


def main():
    (here / "web").mkdir(exist_ok=True)
    page_html = page()
    (here / "catalogo.html").write_text(page_html, encoding="utf-8", newline="\n")
    c = Chrome(os.path.join(tempfile.gettempdir(), "optsys_catalog_build"), size=(1400, 900), port=9370)
    try:
        for f in sorted((here / "img").glob("*.png")):
            out = here / "web" / (f.stem + ".jpg")
            if out.exists() and out.stat().st_mtime > f.stat().st_mtime:
                continue
            b = base64.b64encode(f.read_bytes()).decode()
            d = c.js(f"""(async()=>{{const i=new Image();i.src='data:image/png;base64,{b}';await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);return c.toDataURL('image/jpeg',.88)}})()""")
            out.write_bytes(base64.b64decode(d.split(",", 1)[1]))
        c.cmd("Page.navigate", url=(here / "catalogo.html").as_uri())
        c.wait("document.readyState==='complete' && [...document.images].every(i=>i.complete)")
        c.js("document.fonts.ready.then(()=>1)")
        for f in (here / "web").glob("*.jpg"):
            if f.name not in page_html:
                print("not used:", f.name)
        print("missing images:", c.js("[...document.images].filter(i=>!i.naturalWidth).map(i=>i.getAttribute('src'))"))
        print("overflow:", c.js("document.documentElement.scrollWidth - innerWidth"))
        c.js("document.querySelectorAll('a[href^=\"web/\"]').forEach(a=>a.removeAttribute('href'))")   # in the PDF they would be paths of this computer
        r = c.cmd("Page.printToPDF", printBackground=True, preferCSSPageSize=True, generateDocumentOutline=True, generateTaggedPDF=True)
        (here / "catalogo.pdf").write_bytes(base64.b64decode(r["data"]))
    finally:
        c.close()


main()
