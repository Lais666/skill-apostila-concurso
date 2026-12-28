"""Flashcards em massa (~100 por matéria) com item do edital.

Uso:
  python -X utf8 flashcards_em_massa.py existentes <index.html> <TRABALHO>/exist.json
      -> grava as perguntas que já existem, por categoria (os agentes não repetem).
  python -X utf8 flashcards_em_massa.py inserir <index.html> <journal.jsonl> CAT1,CAT2,...
      -> lê os cards que o workflow flashcards-100.js devolveu (journal.jsonl do run),
         tira repetidos/inválidos e acrescenta no FIM do array `const C=[...]`.
Os cards entram no fim para não mudar os índices dos antigos (o progresso "Sabia"
fica salvo pelo índice no localStorage). Formato: ['Cat','Pergunta','Resposta',['item','texto']].
Se o journal ficar num caminho longo demais para o Windows (>260), copie-o antes com `cp`.
"""
import json, re, sys, collections

def bloco(h):
    i = h.find('const C='); j = h.find('];', i)
    if i < 0 or j < 0: sys.exit('array const C=[...] não encontrado')
    return i, j

def existentes(H, out):
    h = open(H, encoding='utf-8').read(); i, j = bloco(h)
    d = {}
    for c, q in re.findall(r"^\['([^']+)','(.*?)','", h[i:j], re.M): d.setdefault(c, []).append(q)
    for c, q in re.findall(r'^\["([^"]+)", "((?:[^"\\]|\\.)*)"', h[i:j], re.M): d.setdefault(c, []).append(json.loads('"' + q + '"'))
    json.dump(d, open(out, 'w', encoding='utf-8'), ensure_ascii=False)
    print({k: len(v) for k, v in d.items()})

def inserir(H, J, cats):
    okc = set(cats.split(','))
    cards = []
    for l in open(J, encoding='utf-8'):
        o = json.loads(l)
        if o.get('type') != 'result': continue
        r = o.get('result') or o.get('value')
        if isinstance(r, str): r = json.loads(r)
        if r: cards += r.get('cards', [])
    h = open(H, encoding='utf-8').read(); i, j = bloco(h); ex = h[i:j]
    seen, rows = set(), []
    for c in cards:
        q = ' '.join(c['q'].split()); a = ' '.join(c['a'].split())
        if c['cat'] not in okc or q.lower() in seen or q in ex or '<' in q + a: continue
        seen.add(q.lower())
        rows.append(json.dumps([c['cat'], q, a, [c['item'], ' '.join(c['texto'].split())]], ensure_ascii=False))
    print(collections.Counter(json.loads(r)[0] for r in rows), len(rows), 'de', len(cards))
    body = ex.rstrip(); sep = '' if body.endswith(',') else ','
    open(H, 'w', encoding='utf-8').write(h[:i] + body + sep + '\n' + ',\n'.join(rows) + '\n' + h[j:])

if __name__ == '__main__':
    if sys.argv[1] == 'existentes': existentes(sys.argv[2], sys.argv[3])
    elif sys.argv[1] == 'inserir': inserir(sys.argv[2], sys.argv[3], sys.argv[4])
    else: sys.exit(__doc__)
