"""Junta o resultado do workflow simulado-por-capitulo.js no sim.json (campo caps de cada matéria).

Uso: python -X utf8 simulado_por_capitulo.py <journal.jsonl> <Resumao_X>/sim.json
- Copie antes o journal.jsonl do run para <TRABALHO> (caminho longo quebra o Python no Windows).
- O tema vem do rótulo do agente ("t7 caps 1-4"); a matéria no sim.json tem id "t7".
- Valida: 5 alternativas, 5 explicações, x[a] começa com "Correta" e só ela. Questões ruins são descartadas e listadas.
- Resultado: sims[k].caps = [{c, n (título), q:[...]}]; o template mostra Matéria → Capítulo → "Matéria toda".
"""
import json, re, sys, collections
J, P = sys.argv[1], sys.argv[2]
d = json.load(open(P, encoding='utf-8'))
by = {s['id']: s for s in d['sims']}
rows = [json.loads(l) for l in open(J, encoding='utf-8')]
lab = {r['key']: r['label'] for r in rows if r.get('type') == 'started'}
probs, tot = [], 0
for r in rows:
    if r.get('type') != 'result': continue
    v = r.get('result') or r.get('value')
    if isinstance(v, str): v = json.loads(v)
    m = re.search(r't(\d+)', lab.get(r['key'], ''))
    if not m or not v: continue
    sid = 't' + m.group(1)
    for c in v.get('caps', []):
        ok = []
        for k, q in enumerate(c['q']):
            e = []
            if len(q['o']) != 5 or len(q['x']) != 5: e.append('n alt')
            elif not 0 <= q['a'] <= 4: e.append('a')
            elif not q['x'][q['a']].startswith('Correta') or sum(x.startswith('Correta') for x in q['x']) != 1: e.append('Correta')
            if e: probs.append((sid, c['cap'], k, e)); continue
            q['n'] = f"C{c['cap']}.{len(ok)+1}"; ok.append(q)
        tot += len(ok)
        by[sid].setdefault('caps', []).append({'c': c['cap'], 'n': c['titulo'], 'q': ok})
for s in d['sims']:
    s['caps'] = sorted({c['c']: c for c in s.get('caps', [])}.values(), key=lambda c: c['c'])
    print(s['id'], [(c['c'], len(c['q'])) for c in s['caps']])
print('total', tot, 'problemas', len(probs), probs[:10])
print('posição da correta', collections.Counter('ABCDE'[q['a']] for s in d['sims'] for c in s['caps'] for q in c['q']))
json.dump(d, open(P, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
