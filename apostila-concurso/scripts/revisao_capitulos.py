"""Revisão "pontos importantes por capítulo" (formato mapa: centro + cartões com regra, exemplo e pegadinha).

1) Rode o workflow workflows/revisao-por-capitulo.js -> grava rev_t{N}_{1|5}.json na PASTA_TRABALHO.
2) python -X utf8 revisao_capitulos.py <PASTA_TRABALHO> <index.html>
   Valida (8 capítulos por tema, 6–9 pontos, campos t/e/x preenchidos) e troca o bloco "const RV=..." do
   index.html. O template resumao_exemplo_abdi.html já tem o <div class="rvw" data-rv="${t.id}">, o CSS e o JS
   (chips Cap. 1–8, centro, cartões numerados coloridos, "Exemplo:", "⚠️ Pegadinha", modo memória).
Formato de cada arquivo: [{"cap":1,"titulo":"...","centro":"até 6 palavras","pontos":[{"t":"ramo","e":"regra em 1–2 frases","x":"exemplo","p":"pegadinha ou ''"}]}]
"""
import sys, json, glob, re, os
work, index = sys.argv[1], sys.argv[2]
R = {}; avisos = []
files = glob.glob(os.path.join(work, 'rev_t*.json'))
for t in sorted({int(re.search(r'rev_t(\d+)_', f).group(1)) for f in files}):
    arr = []
    for f in sorted([x for x in files if re.search(rf'rev_t{t}_', x)], key=lambda x: int(re.search(r'_(\d+)\.json$', x).group(1))):
        arr += json.load(open(f, encoding='utf8'))
    caps = [c['cap'] for c in arr]
    if caps != list(range(1, len(caps) + 1)): avisos.append(f't{t}: capítulos fora de ordem/faltando {caps}')
    for c in arr:
        if not 6 <= len(c['pontos']) <= 9: avisos.append(f"t{t} cap {c['cap']}: {len(c['pontos'])} pontos")
        for k, p in enumerate(c['pontos'], 1):
            for campo in 't', 'e', 'x':
                if not p.get(campo): avisos.append(f"t{t} cap {c['cap']} ponto {k}: '{campo}' vazio")
    R[f't{t}'] = arr
h = open(index, encoding='utf8').read()
a = h.index('const RV=') + len('const RV='); b = h.index(",COL=['#0b5fa8','#d92a62','#1a8a5a','#c26a00','#6a3fb5','#00838f','#8d6e00','#b23b3b','#455a64']")
h = h[:a] + json.dumps(R, ensure_ascii=False, separators=(',', ':')) + h[b:]
open(index, 'w', encoding='utf8').write(h)
print(len(R), 'temas,', sum(len(c['pontos']) for v in R.values() for c in v), 'pontos')
print('avisos:', len(avisos), *avisos[:15], sep='\n  ')
