"""Mapa mental de uma página (HTML/SVG), no lugar do mindmap do Mermaid (que sobrepõe e fica ilegível).

No .md, o mapa é um bloco legível:
```mapa
centro: Arquitetura e evolução
# Padrões de projeto | 1.3
- Adapter: converte uma interface em outra
```
render(texto) -> HTML. 5 a 6 ramos, 3 a 5 itens por ramo, explicação de até 70 caracteres.
"""
import html, re
CORES = [("#1f5f99", "#eef5fb"), ("#b3305f", "#fcf0f4"), ("#21774f", "#eef8f2"),
         ("#b05a00", "#fdf4e9"), ("#6241a5", "#f4f0fb"), ("#0c737d", "#ebf7f8")]
CSS = """
.mapa{position:relative;height:222mm;margin:6mm 0 4mm;break-inside:avoid;page-break-inside:avoid;font-size:9.8pt;line-height:1.34}
.mapa svg{position:absolute;inset:0;width:100%;height:100%}
.mapa path{fill:none;stroke-width:3.2;stroke-linecap:round;vector-effect:non-scaling-stroke}
.mapa .col{position:absolute;top:0;bottom:0;width:39.5%;display:flex;flex-direction:column}
.mapa .e{left:0}.mapa .d{right:0}
.mapa .vaga{flex:1 1 0;display:flex;align-items:center;min-height:0}
.mapa .ramo{width:100%;box-sizing:border-box;border:1.6px solid var(--c);border-radius:11px;background:var(--f);overflow:hidden}
.mapa .cab{display:flex;align-items:center;gap:6px;background:var(--c);color:#fff;font-weight:700;font-size:10.5pt;padding:5px 9px}
.mapa .cab i{font-style:normal;flex:none;width:17px;height:17px;line-height:17px;border-radius:50%;background:#fff;color:var(--c);text-align:center;font-size:9pt}
.mapa .cab em{margin-left:auto;flex:none;font-style:normal;font-weight:600;font-size:7.5pt;border:1px solid #ffffffb0;border-radius:99px;padding:0 6px}
.mapa ul{list-style:none;margin:0;padding:6px 9px 7px}
.mapa li{position:relative;margin:0;padding:2.5px 0 2.5px 13px}
.mapa li:before{content:"";position:absolute;left:2px;top:8px;width:6px;height:6px;border-radius:50%;background:var(--c)}
.mapa li:not(:last-child):after{content:"";position:absolute;left:4.3px;top:12px;bottom:-9px;width:1.4px;background:var(--c);opacity:.35}
.mapa li b{color:var(--c)}
.mapa .centro{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:17.5%;box-sizing:border-box;background:#14304f;color:#fff;border-radius:16px;
 padding:14px 6px;text-align:center;font-weight:700;font-size:11.5pt;line-height:1.25;box-shadow:0 0 0 5px #fff,0 0 0 7px #14304f}
.mapa .centro small{display:block;font-weight:500;font-size:7.5pt;margin-top:6px;opacity:.85}
"""
def ler(txt):
    m = {"centro": "", "ramos": []}
    for l in txt.strip().splitlines():
        l = l.strip()
        if l.startswith("centro:"): m["centro"] = l[7:].strip()
        elif l.startswith("# "):
            t, _, ed = l[2:].partition(" | "); m["ramos"].append([t.strip(), ed.strip(), []])
        elif l.startswith("- "):
            t, _, d = l[2:].partition(": "); m["ramos"][-1][2].append((t.strip(), d.strip()))
    return m
def escrever(m):
    o = ["centro: " + m["centro"]]
    for r in m["ramos"]:
        o.append("# " + r["t"] + (" | " + r["ed"] if r["ed"] else ""))
        o += [f"- {i['t'].replace(': ', ' ')}: {i['d']}" for i in r["itens"]]
    return "```mapa\n" + "\n".join(o) + "\n```"
def render(txt):
    m = ler(txt); e = html.escape; n = len(m["ramos"]); esq = (n + 1) // 2
    cols, paths = ["", ""], ""
    for k, (t, ed, its) in enumerate(m["ramos"]):
        lado = 0 if k < esq else 1; qt = esq if lado == 0 else n - esq; pos = k if lado == 0 else k - esq
        c, f = CORES[k % 6]; y = (pos + .5) / qt * 100; x = 39.5 if lado == 0 else 60.5; xc = 42 if lado == 0 else 58
        paths += f'<path stroke="{c}" d="M50 50 C{xc} 50 50 {y:.2f} {x} {y:.2f}"/>'
        li = "".join(f"<li><b>{e(a)}</b>{': ' + e(b) if b else ''}</li>" for a, b in its)
        cols[lado] += (f'<div class="vaga"><div class="ramo" style="--c:{c};--f:{f}"><div class="cab"><i>{k+1}</i><span>{e(t)}</span>'
                       f'{"<em>edital " + e(ed) + "</em>" if ed else ""}</div><ul>{li}</ul></div></div>')
    return (f'<div class="mapa"><svg viewBox="0 0 100 100" preserveAspectRatio="none">{paths}</svg><div class="col e">{cols[0]}</div>'
            f'<div class="col d">{cols[1]}</div><div class="centro" style="font-size:{min(11.5, 11.5*13/max(map(len, m["centro"].split()))):.1f}pt">{e(m["centro"])}<small>siga os números</small></div></div>')
