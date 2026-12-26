"""Grava em cada questão do sim.json o item do edital que ela cobra ("ed": {"i": "5.5", "t": "texto literal curto"}).

Uso: python -X utf8 edital_no_simulado.py <PASTA_TRABALHO> <sim.json>
  Lê simed_{id}.json (workflow edital-nos-simulados.js): [{"n":"T1","i":"1.1","t":"..."}], na ordem das questões.
  O template mostra o selo amarelo "🎯 Edital, item X" acima do enunciado e, no resultado, os itens em que a pessoa errou.
"""
import sys, json, os
work, simf = sys.argv[1], sys.argv[2]
d = json.load(open(simf, encoding='utf8')); n = 0; avisos = []
for s in d['sims']:
    f = os.path.join(work, f'simed_{s["id"]}.json')
    if not os.path.exists(f): avisos.append(f'falta {f}'); continue
    M = {x['n']: x for x in json.load(open(f, encoding='utf8'))}
    for q in s['q']:
        x = M.get(q['n'])
        if not x or not x.get('i'): avisos.append(f'{s["id"]} {q["n"]}: sem item'); continue
        q['ed'] = {'i': x['i'], 't': x['t']}; n += 1
json.dump(d, open(simf, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(n, 'questões marcadas')
for a in avisos: print('AVISO:', a)
