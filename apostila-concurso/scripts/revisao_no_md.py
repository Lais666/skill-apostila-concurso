"""Coloca a revisão "pontos importantes por capítulo" no FIM de cada capítulo .md (e, portanto, nos PDFs).

Uso: python -X utf8 revisao_no_md.py <PASTA_TRABALHO> <ROOT_MD> [BANCA]
  PASTA_TRABALHO: onde estão os rev_t{N}_{1|5}.json (mesmos usados por revisao_capitulos.py)
  ROOT_MD: pasta com temas/TEMA_{N}/Cap_{NN}.md
  BANCA: texto do rótulo da pegadinha (padrão FGV)
Idempotente: tudo depois do marcador <!-- REVISAO-CAPITULO --> é substituído se rodar de novo.
Depois regere os PDFs com md2pdf.py e confira que cada PDF tem 1 seção "Revisão por capítulo" por capítulo.
"""
import sys, json, glob, re, os
work, root = sys.argv[1], sys.argv[2]
banca = sys.argv[3] if len(sys.argv) > 3 else 'FGV'
MARK = '<!-- REVISAO-CAPITULO -->'
files = glob.glob(os.path.join(work, 'rev_t*.json'))
n = 0; faltando = []
for t in sorted({int(re.search(r'rev_t(\d+)_', f).group(1)) for f in files}):
    arr = []
    for f in sorted([x for x in files if re.search(rf'rev_t{t}_', x)], key=lambda x: int(re.search(r'_(\d+)\.json$', x).group(1))):
        arr += json.load(open(f, encoding='utf8'))
    for c in arr:
        p = os.path.join(root, 'temas', f'TEMA_{t}', f'Cap_{c["cap"]:02d}.md')
        if not os.path.exists(p): faltando.append(p); continue
        s = open(p, encoding='utf8').read()
        if MARK in s: s = s[:s.index(MARK)]
        L = ['', MARK, '', '## 📌 Revisão por capítulo: pontos importantes', '',
             f'**Ideia central:** {c["centro"]}', '',
             'Use esta página na revisão de 1, 7 e 30 dias: leia só o título de cada ponto, tente explicar em voz alta e depois confira.', '']
        for k, pt in enumerate(c['pontos'], 1):
            L += [f'### {k}. {pt["t"]}', '', pt['e'], '', f'> **Exemplo:** {pt["x"]}']
            if pt.get('p'): L += ['>', f'> **⚠️ Pegadinha {banca}:** {pt["p"]}']
            L += ['']
        open(p, 'w', encoding='utf8').write(s.rstrip() + '\n' + '\n'.join(L)); n += 1
print(n, 'capítulos atualizados')
for f in faltando: print('AVISO: não achei', f)
