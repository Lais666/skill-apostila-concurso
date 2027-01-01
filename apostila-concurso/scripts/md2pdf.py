"""Converte os temas .md da apostila em um PDF por tema (A4, capa, Mermaid renderizado).

Uso:
  python -X utf8 md2pdf.py <ROOT_MD> <PASTA_PDF> <config.json>
config.json: {"titulo":"Apostila ABDI 2026 – FGV","cargo":"Analista ...","temas":{"1":"Língua Portuguesa",...}}
Requisitos: pip install markdown pypdf ; Microsoft Edge ou Google Chrome instalado (impressão headless).
Mermaid é carregado do CDN jsdelivr: precisa de internet durante a geração.
"""
import sys, os, re, html, glob, json, shutil, subprocess
import markdown, pypdf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mapa_visual

ROOT, OUT, CFG = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3], encoding="utf-8"))

def browser():
    for p in [r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
              r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
              r"C:\Program Files\Google\Chrome\Application\chrome.exe",
              "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
              "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"]:
        if os.path.exists(p): return p
    for n in ["msedge", "google-chrome", "chromium", "chromium-browser", "chrome"]:
        if shutil.which(n): return shutil.which(n)
    sys.exit("Nenhum Edge/Chrome encontrado")
EDGE = browser()

CSS = """
@page{size:A4;margin:16mm 15mm}
body{font-family:'Segoe UI',Arial,sans-serif;font-size:11pt;line-height:1.5;color:#1d2433}
h1{color:#fff;background:#0b3d91;padding:14px 18px;border-radius:8px;page-break-before:always;font-size:20pt}
h2{color:#0b3d91;border-bottom:3px solid #f2a900;padding-bottom:4px;margin-top:26px}
h3{color:#14532d}
table{border-collapse:collapse;margin:10px 0;width:100%;font-size:10pt}
th,td{border:1px solid #b9c3d6;padding:5px 7px;vertical-align:top}
th{background:#e8eefb} tr:nth-child(even) td{background:#f7f9fd}
blockquote{border-left:5px solid #f2a900;background:#fff8e1;margin:10px 0;padding:8px 14px;border-radius:4px}
code{background:#eef1f6;padding:1px 4px;border-radius:3px;font-family:Consolas,monospace;font-size:9.5pt}
pre{background:#1e2533;color:#e8ecf3;padding:10px;border-radius:6px;white-space:pre-wrap;page-break-inside:avoid}
pre code{background:none;color:inherit}
.mermaid{background:#fff;text-align:center;page-break-inside:avoid;break-inside:avoid;margin:12px 0}
p:has(+ pre.mermaid),p:has(+ .mermaid){break-after:avoid;page-break-after:avoid}
.mermaid svg{max-width:100%;height:auto}
.mmfail{background:#f4f6fa;color:#333;font-size:9pt}
.capa{height:250mm;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;
 background:linear-gradient(160deg,#0b3d91,#1565c0 60%,#f2a900);color:#fff;border-radius:12px}
.capa h1{background:none;page-break-before:avoid;font-size:30pt}
li{margin:2px 0}
h2:has(+ .mapa){page-break-before:always}
""" + mapa_visual.CSS

def conv(text):
    """Protege blocos mermaid antes do markdown e os devolve como <pre class=mermaid>."""
    blocks, mapas = [], []
    def keepm(m):
        mapas.append(m.group(1)); return f"\n\nMAPABLOCK{len(mapas)-1}X\n\n"
    text = re.sub(r"```mapa\s*\n(.*?)```", keepm, text, flags=re.S)
    def keep(m):
        blocks.append(m.group(1)); return f"\n\nMMDBLOCK{len(blocks)-1}X\n\n"
    text = re.sub(r"```mermaid\s*\n(.*?)```", keep, text, flags=re.S)
    h = markdown.markdown(text, extensions=["tables", "fenced_code", "sane_lists", "attr_list"])
    for i, b in enumerate(blocks):
        h = h.replace(f"<p>MMDBLOCK{i}X</p>", f'<pre class="mermaid">{html.escape(b)}</pre>')
    for i, b in enumerate(mapas):
        h = h.replace(f"<p>MAPABLOCK{i}X</p>", mapa_visual.render(b))
    return h

# Renderiza um diagrama por vez; se a sintaxe falhar, mostra o código e remove o lixo
# que o Mermaid injeta no body ("Syntax error in text").
JS = """<script src="https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js"></script>
<script>
mermaid.initialize({startOnLoad:false,securityLevel:'loose',theme:'default',flowchart:{htmlLabels:true}});
(async()=>{const els=[...document.querySelectorAll('pre.mermaid')];
for(let i=0;i<els.length;i++){const el=els[i];const src=el.textContent;
 try{const {svg}=await mermaid.render('m'+i,src);el.innerHTML=svg;}
 catch(e){el.className='mmfail';el.textContent=src;document.querySelectorAll('#dm'+i+',#m'+i).forEach(x=>x.remove());}}
document.title='PRONTO';})();
</script>"""

os.makedirs(OUT, exist_ok=True)
for t in sorted(CFG["temas"], key=int):
    d = os.path.join(ROOT, "temas", f"TEMA_{t}")
    files = [os.path.join(d, "00_INDICE.md")] + sorted(glob.glob(os.path.join(d, "Cap_*.md")))
    body = (f'<div class="capa"><h1>{CFG["titulo"]}</h1><h2 style="color:#fff;border:none">TEMA {t}</h2>'
            f'<div style="font-size:22pt;font-weight:bold">{CFG["temas"][t]}</div><p>{CFG.get("cargo","")}</p></div>')
    for f in files:
        if os.path.exists(f):
            body += conv(open(f, encoding="utf-8").read())
    page = f"<!DOCTYPE html><html lang='pt-br'><head><meta charset='utf-8'><title>x</title><style>{CSS}</style></head><body>{body}{JS}</body></html>"
    hp = os.path.abspath(os.path.join(OUT, f"_tema{t}.html"))
    open(hp, "w", encoding="utf-8").write(page)
    pdf = os.path.abspath(os.path.join(OUT, f"Apostila_Tema_{t}.pdf"))
    subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
                    "--virtual-time-budget=180000", "--run-all-compositor-stages-before-draw",
                    f"--print-to-pdf={pdf}", "file:///" + hp.replace("\\", "/")],
                   capture_output=True, timeout=900)
    r = pypdf.PdfReader(pdf)
    sobras = sum(("flowchart" in (p.extract_text() or "") or "mindmap" in (p.extract_text() or "")) for p in r.pages)
    print(f"Tema {t}: {len(r.pages)} páginas; páginas com código Mermaid cru: {sobras}", flush=True)
