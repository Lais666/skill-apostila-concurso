"""Destaca exatamente o que o edital pede, em cada capítulo (.md -> PDF) e no resumão.

Uso: python -X utf8 destaque_edital.py <PASTA_TRABALHO> <ROOT_MD> [index.html]
  Lê ed_t{N}_{1|5}.json (workflow destaque-edital.js):
    [{"cap":1,"edital":["5.5 Concordância..."],"essencial":[{"t","e","item"}],"secoes":["## título exato"],"fora":"..."}]
  No .md: caixa "🎯 O que o edital pede" logo depois do título do capítulo e o selo "🎯 EDITAL" no fim
  de cada título de seção essencial. Idempotente (marcadores EDITAL-INICIO/FIM; o selo é removido e recolocado).
  No index.html (opcional): grava "ed" e "es" em cada capítulo do const RV (o template mostra a caixa).
"""
import sys, json, glob, re, os
work, root = sys.argv[1], sys.argv[2]
index = sys.argv[3] if len(sys.argv) > 3 else None
INI, FIM, SELO = '<!-- EDITAL-INICIO -->', '<!-- EDITAL-FIM -->', ' · 🎯 EDITAL'
files = glob.glob(os.path.join(work, 'ed_t*.json')); D = {}; avisos = []; nsec = 0
for t in sorted({int(re.search(r'ed_t(\d+)_', f).group(1)) for f in files}):
    arr = []
    for f in sorted([x for x in files if re.search(rf'ed_t{t}_', x)], key=lambda x: int(re.search(r'_(\d+)\.json$', x).group(1))):
        arr += json.load(open(f, encoding='utf8'))
    D[t] = arr
    for c in arr:
        p = os.path.join(root, 'temas', f'TEMA_{t}', f'Cap_{c["cap"]:02d}.md')
        s = open(p, encoding='utf8').read()
        if INI in s: s = s[:s.index(INI)] + s[s.index(FIM) + len(FIM):].lstrip('\n')
        L = [x[:-len(SELO)] if x.endswith(SELO) else x for x in s.split('\n')]
        alvo = {x.rstrip() for x in c['secoes']}
        achou = set()
        for i, x in enumerate(L):
            if x.rstrip() in alvo and x.startswith('#'): L[i] = x.rstrip() + SELO; achou.add(x.rstrip()); nsec += 1
        for x in alvo - achou: avisos.append(f't{t} cap {c["cap"]}: seção não achada: {x}')
        box = [INI, '', '## 🎯 O que o edital pede neste capítulo', '',
               '**Itens do edital (texto literal):**', ''] + [f'- {x}' for x in c['edital']] + ['',
               '**Se faltar tempo, estude só isto:**', ''] + \
              [f'{k}. **{e["t"]}** (item {e["item"]}): {e["e"]}' for k, e in enumerate(c['essencial'], 1)] + ['',
               '> As seções com o selo **🎯 EDITAL** no título tratam diretamente desses itens. Sem tempo, leia só elas, o resumo e a revisão por capítulo do fim.'] + \
              ([f'> **Pode pular se faltar tempo:** {c["fora"]}'] if c.get('fora') else []) + ['', FIM, '']
        k = next(i for i, x in enumerate(L) if x.startswith('# '))
        L = L[:k + 1] + [''] + box + L[k + 1:]
        open(p, 'w', encoding='utf8').write(re.sub(r'\n{3,}', '\n\n', '\n'.join(L)))
print(sum(len(v) for v in D.values()), 'capítulos;', nsec, 'seções com selo')
for a in avisos: print('AVISO:', a)
if index:
    h = open(index, encoding='utf8').read()
    a = h.index('const RV=') + len('const RV='); RV, b = json.JSONDecoder().raw_decode(h, a)
    for t, arr in D.items():
        for c in arr:
            rc = RV[f't{t}'][c['cap'] - 1]; assert rc['cap'] == c['cap']
            rc['ed'] = c['edital']; rc['es'] = [{'t': e['t'], 'e': e['e'], 'i': e['item']} for e in c['essencial']]
    h = h[:a] + json.dumps(RV, ensure_ascii=False, separators=(',', ':')) + h[b:]
    open(index, 'w', encoding='utf8').write(h); print('index.html: caixa do edital gravada no RV')
