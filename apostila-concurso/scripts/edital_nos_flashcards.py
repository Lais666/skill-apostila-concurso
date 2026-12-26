"""Acrescenta a cada flashcard do resumão o item do edital: ['Cat','Pergunta','Resposta',['5.5','texto']].

Uso:
  python -X utf8 edital_nos_flashcards.py extrair <index.html> <cards.json>     -> lista k, cat, q, a para o agente
  (um agente grava carded.json: [{"k":0,"i":"1.3","t":"texto literal curto"}], na ordem de k)
  python -X utf8 edital_nos_flashcards.py inserir <index.html> <carded.json>
A ordem das fichas não muda (o progresso "Sabia" fica salvo pelo índice). O template mostra "🎯 Edital, item X" na frente da ficha.
"""
import sys, re, json
cmd, index, arq = sys.argv[1:4]
h = open(index, encoding='utf8').read()
a = h.index('const C=[') + len('const C=['); b = h.index('];\nconst fil=', a)
S = r"'(?:[^'\\]|\\.)*'"
pat = re.compile(rf"^\[({S}),({S}),({S})(?:,\[{S},{S}\])?\](,?)\s*$", re.M)
linhas = h[a:b].strip('\n').split('\n')
rows = [pat.match(l) for l in linhas]
assert all(rows), 'linha de ficha fora do formato'
un = lambda x: x[1:-1].replace("\\'", "'")
if cmd == 'extrair':
    json.dump([{'k': i, 'cat': un(m[1]), 'q': un(m[2]), 'a': un(m[3])} for i, m in enumerate(rows)], open(arq, 'w', encoding='utf8'), ensure_ascii=False)
    print(len(rows), 'fichas')
else:
    E = {x['k']: x for x in json.load(open(arq, encoding='utf8'))}
    assert len(E) == len(rows), f'{len(E)} marcações para {len(rows)} fichas'
    q = lambda s: "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"
    out = [f"[{m[1]},{m[2]},{m[3]},[{q(E[i]['i'])},{q(E[i]['t'])}]]{m[4]}" for i, m in enumerate(rows)]
    h = h[:a] + '\n' + '\n'.join(out) + '\n' + h[b:]
    open(index, 'w', encoding='utf8').write(h); print(len(out), 'fichas com item do edital')
