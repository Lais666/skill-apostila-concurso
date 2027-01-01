"""Leva os mapas ```mapa dos capítulos para o resumão (gera mapas.js e troca o CSS no index.html).
Uso: python -X utf8 mapas_site.py <ROOT_MD> <pasta do site>"""
import sys, re, glob, json, os
MD, SITE = sys.argv[1], sys.argv[2]
def ler(txt):
    m = ["", []]
    for l in txt.strip().splitlines():
        l = l.strip()
        if l.startswith("centro:"): m[0] = l[7:].strip()
        elif l.startswith("# "):
            t, _, ed = l[2:].partition(" | "); m[1].append([t.strip(), ed.strip(), []])
        elif l.startswith("- "):
            t, _, d = l[2:].partition(": "); m[1][-1][2].append([t.strip(), d.strip()])
    return m
MM = {}
for f in sorted(glob.glob(os.path.join(MD, 'temas', 'TEMA_*', 'Cap_*.md'))):
    t = 't' + re.search(r'TEMA_(\d+)', f)[1]; s = open(f, encoding='utf-8').read()
    MM.setdefault(t, []).append([re.sub(r'^# Capítulo (\d+)\s*[–-]\s*', r'\1. ', s.splitlines()[0].strip())] + ler(re.search(r'```mapa\n(.*?)```', s, re.S)[1]))
JS = r"""
const COL=[['#1f5f99','#eef5fb'],['#b3305f','#fcf0f4'],['#21774f','#eef8f2'],['#b05a00','#fdf4e9'],['#6241a5','#f4f0fb'],['#0c737d','#ebf7f8']];
const e=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
document.querySelectorAll('.mmw[data-mm]').forEach(w=>{const A=MM[w.dataset.mm];if(!A)return;
w.innerHTML='<h3>🧠 Mapas mentais</h3><p class="hint">Um mapa por capítulo, só com o que o edital pede. Siga os ramos pelos números. No modo memória as explicações ficam escondidas: tente dizer em voz alta e toque para conferir.</p><div class="mmchips">'+A.map((c,i)=>'<button data-i="'+i+'">Cap. '+(i+1)+'</button>').join('')+'</div><div class="mmbar"><label><input type="checkbox" class="mq"> Modo memória (esconder explicações)</label></div><div class="mmv"></div>';
const v=w.querySelector('.mmv'),bs=w.querySelectorAll('.mmchips button');
function show(i){bs.forEach((b,k)=>b.classList.toggle('on',k==i));const [t,c,R]=A[i],n=R.length,q=Math.ceil(n/2);let P='',K=['',''];
R.forEach(([t,ed,I],k)=>{const d=k<q?0:1,m=d?n-q:q,y=((d?k-q:k)+.5)/m*100,[a,f]=COL[k%6];
P+='<path stroke="'+a+'" d="M50 50 C'+(d?58:42)+' 50 50 '+y+' '+(d?60:40)+' '+y+'"/>';
K[d]+='<div class="mpv" style="--c:'+a+';--f:'+f+'"><div class="mpr"><div class="mph"><i>'+(k+1)+'</i><span>'+e(t)+'</span>'+(ed?'<em>edital '+e(ed)+'</em>':'')+'</div><ul>'+I.map(x=>'<li><b>'+e(x[0])+':</b> <span>'+e(x[1])+'</span></li>').join('')+'</ul></div></div>'});
v.innerHTML='<p class="mpt">'+e(t)+'</p><div class="mpw"><div class="mp"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+P+'</svg><div class="mpc">'+e(c)+'</div><div class="mpk">'+K[0]+'</div><div class="mpk">'+K[1]+'</div></div></div>'}
bs.forEach(b=>b.onclick=()=>show(+b.dataset.i));show(0);
w.querySelector('.mq').onchange=x=>{w.classList.toggle('quiz',x.target.checked);w.querySelectorAll('.show').forEach(s=>s.classList.remove('show'))};
v.addEventListener('click',x=>{const s=x.target.closest('.mpr li');if(s&&w.classList.contains('quiz'))s.classList.toggle('show')})})})()"""
open(os.path.join(SITE, 'mapas.js'), 'w', encoding='utf-8').write('(()=>{const MM=' + json.dumps(MM, ensure_ascii=False, separators=(',', ':')) + ';' + JS)
CSS = """/*MAPA-INI*/
.mpt{margin:4px 0 10px;color:var(--soft);font-size:.9rem}.mpw{container-type:inline-size}.mp{position:relative}.mp svg{display:none}
.mpc{position:relative;z-index:1;background:#14304f;color:#fff;font-weight:700;text-align:center;border-radius:14px;padding:12px 16px;font-size:1.05rem;line-height:1.25}
.mpk{padding-left:24px}.mpv{position:relative;padding-top:14px}
.mpv::before{content:"";position:absolute;left:-14px;top:-16px;height:50px;width:14px;border-left:3px solid var(--c);border-bottom:3px solid var(--c);border-bottom-left-radius:14px;box-sizing:border-box;z-index:1}
.mpv::after{content:"";position:absolute;left:-14px;top:20px;bottom:-2px;border-left:3px solid #d5d5cf;z-index:0}.mpk:last-child .mpv:last-child::after{display:none}
.mpr{border:1.5px solid var(--c);border-radius:13px;background:var(--f);overflow:hidden}
.mph{display:flex;align-items:center;gap:8px;background:var(--c);color:#fff;font-weight:700;padding:8px 11px;line-height:1.25}
.mph i{font-style:normal;flex:none;width:22px;height:22px;line-height:22px;border-radius:50%;background:#fff;color:var(--c);text-align:center;font-size:.85rem}
.mph em{margin-left:auto;flex:none;font-style:normal;font-weight:600;font-size:.72rem;border:1px solid #ffffffb0;border-radius:99px;padding:1px 8px}
.mpr ul{list-style:none;margin:0;padding:8px 11px 9px}.mpr li{position:relative;margin:0;padding:4px 0 4px 16px;font-size:.95rem;line-height:1.4;color:var(--ink)}
.mpr li::before{content:"";position:absolute;left:1px;top:12px;width:7px;height:7px;border-radius:50%;background:var(--c)}.mpr li b{color:var(--c)}
.mmw.quiz .mpr li{cursor:pointer}.mmw.quiz .mpr li:not(.show) span{color:transparent;background:#00000014;border-radius:5px;user-select:none}
@container (min-width:720px){.mp{display:grid;grid-template-columns:40% 20% 40%;grid-auto-flow:column}.mp svg{display:block;position:absolute;inset:0;width:100%;height:100%}.mp path{fill:none;stroke-width:3.5;vector-effect:non-scaling-stroke}
.mpc{grid-column:2;grid-row:1;align-self:center;margin:0 8px;padding:16px 8px;box-shadow:0 0 0 5px var(--bg),0 0 0 7px #14304f;overflow-wrap:break-word;font-size:.95rem}
.mpk{grid-row:1;grid-column:1;padding:0;display:grid;grid-auto-rows:1fr;position:relative}.mpk:last-child{grid-column:3}.mpv{display:flex;align-items:center;padding:7px 0}.mpr{width:100%}.mpv::before,.mpv::after{display:none}}
/*MAPA-FIM*/
"""
p = os.path.join(SITE, 'index.html'); h = open(p, encoding='utf-8').read()
if 'MAPA-INI' in h: h = re.sub(r'/\*MAPA-INI\*/.*?/\*MAPA-FIM\*/\n', lambda m: CSS, h, flags=re.S)
else:
    a = h.index('.mmroot{'); b = h.index('</style>', a); h = h[:a] + CSS + h[b:]
    h, n = re.subn(r'<style>\.mmd\{display:none.*?</style>', '', h, count=1, flags=re.S); assert n == 1
open(p, 'w', encoding='utf-8').write(h)
s = open(os.path.join(SITE, 'sw.js'), encoding='utf-8').read()
s = re.sub(r"(const VER = '\w+-v)(\d+)", lambda m: m[1] + str(int(m[2]) + 1), s); open(os.path.join(SITE, 'sw.js'), 'w', encoding='utf-8').write(s)
print({k: len(x) for k, x in MM.items()}, os.path.getsize(os.path.join(SITE, 'mapas.js')))
