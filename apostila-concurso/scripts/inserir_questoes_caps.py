"""Insere no sim.json as questões novas por capítulo geradas por workflows/mais-questoes.js.
Uso: python -X utf8 inserir_questoes_caps.py <resultado.json> <sim.json> [--gravar]
<resultado.json> = tasks/<id>.output do workflow. Sem --gravar só mostra o relatório.
Barreiras: resposta do revisor diferente do gabarito, estrutura inválida, enunciado repetido.
"""
import html, json, re, sys, collections, difflib
R = json.load(open(sys.argv[1], encoding='utf-8')); R = R.get('result', R) if isinstance(R, dict) else R
if isinstance(R, str): R = json.loads(R)
sim = json.load(open(sys.argv[2], encoding='utf-8'))
tag = lambda t: html.unescape(re.sub(r'</?(b|i|u|br|code|pre|em|strong|sub|sup)\b[^>]*>', '', t))
nk = lambda t: re.sub(r'\W', '', tag(t).lower())
prob = []; novas = collections.defaultdict(list); ncor = nrem = 0
for r in R:
    if not r or not r.get('v'): prob.append(('SEM REVISÃO', r and r['j'])); continue
    t = r['j']['t']; fx = {f['i']: f for f in r['v']['fix']}; resp = r['v']['respostas']
    if len(resp) != len(r['lista']): prob.append((t, r['j']['cs'], 'revisor respondeu', len(resp), 'de', len(r['lista'])))
    for i, q in enumerate(r['lista']):
        f = fx.get(i)
        if f:
            print(f"T{t} C{q['cap']} #{i} {'REMOVIDA' if f['remover'] else 'corrigida'}: {f['motivo'][:260]}")
            if f['remover']: nrem += 1; continue
            if not f.get('nova'): prob.append((t, q['cap'], i, 'correção sem questão nova')); continue
            q = {**f['nova'], 'cap': q['cap']}; ncor += 1
        elif i >= len(resp) or resp[i] != q['a']:
            prob.append((t, q['cap'], i, 'revisor divergiu sem corrigir', resp[i] if i < len(resp) else None, q['a']))
        q['x'] = [tag(x) for x in q['x']]   # o site mostra x como texto puro
        for k, x in enumerate(q['x']):
            if x.startswith('Correta') != (k == q['a']): prob.append((t, q['cap'], i, 'x diverge do gabarito'))
        if len(q['o']) != 5 or len({tag(o).lower().rstrip(' .') for o in q['o']}) < 5: prob.append((t, q['cap'], i, 'alternativas'))
        if re.search(r'\*\*|(?i:alternativa|letra|opção) \(?[A-E]\b', q['e'] + ' '.join(q['x'] + [q['s']])): prob.append((t, q['cap'], i, 'markdown ou letra de alternativa'))
        novas[t, q['cap']].append(q)
maior = tot = 0
for (t, c), L in sorted(novas.items()):
    cp = next(x for s in sim['sims'] if s['id'] == f't{t}' for x in s['caps'] if x['c'] == c)
    for q in L:
        for y in cp['q']:
            if difflib.SequenceMatcher(None, nk(q['s']), nk(y['s']), autojunk=False).ratio() > .85 and nk(q['o'][q['a']]) == nk(y['o'][y['a']]): prob.append((t, c, 'parecida com', y['n'], q['s'][:80]))
        cp['q'].append({'s': q['s'], 'o': q['o'], 'a': q['a'], 'e': q['e'], 'x': q['x'], 'ed': {'i': q['item'].rstrip('.'), 't': q['item_texto']}, 'n': f"C{c}.{len(cp['q'])+1}"})
        tot += 1; maior += len(q['o'][q['a']]) == max(map(len, q['o']))
print('\nnovas', tot, '| corrigidas', ncor, '| removidas', nrem, '| certa é a mais longa', maior)
for s in sim['sims']: print(s['id'], [len(c['q']) for c in s['caps']], sorted(collections.Counter(q['a'] for c in s['caps'] for q in c['q']).items()))
print('PROBLEMAS', len(prob)); [print(' ', p) for p in prob]
if '--gravar' in sys.argv: json.dump(sim, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); print('gravado')
