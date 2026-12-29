"""Monta o prova.json da página prova.html a partir do journal do workflow provas-simuladas.js.

Uso: python -X utf8 montar_prova.py <journal.jsonl> <config_prova.json> <Resumao_X>/prova.json
config_prova.json (exemplo ABDI):
{
 "provas":[["p1","Prova 1","Nível da prova real"],["p2","Prova 2","Mais casos práticos"],["p3","Prova 3","Nível difícil"]],
 "ordem":[  // ordem da prova real; job = key do workflow ("ti" vira ti1/ti2/ti3 se "por_prova": true)
  {"job":"port","mat":"Língua Portuguesa","area":"Conhecimentos Gerais","v":0.3,"n":8,"texto":true},
  {"job":"log","mat":"Raciocínio Lógico","area":"Conhecimentos Gerais","v":0.3,"n":6},
  {"job":"info","mat":"Noções de Informática","area":"Conhecimentos Gerais","v":0.3,"n":6},
  {"job":"ssa","mat":["Serviços sociais autônomos",4,"Lei, decreto e Estatuto da ABDI",4],"area":"Conhecimentos Institucionais","v":0.3,"n":8},
  {"job":"lic","mat":"Licitações, contratos e convênios","area":"Conhecimentos Institucionais","v":0.3,"n":8},
  {"job":"eti","mat":"Ética, missão e atuação","area":"Conhecimentos Institucionais","v":0.3,"n":4},
  {"job":"ti","mat":"Desenvolvimento de TI","area":"Conhecimentos Específicos","v":0.65,"n":20,"por_prova":true}
 ]
}
Os nomes em "mat" e "area" precisam ser os mesmos de AREAS em prova.html (tabela, notas e regra de não zerar área).
Usa a versão revisada de cada job; se faltar, usa a escrita e avisa.
"""
import json, sys, collections
J, C, OUT = sys.argv[1:4]
cfg = json.load(open(C, encoding='utf-8'))
rows = [json.loads(l) for l in open(J, encoding='utf-8')]
lab = {r['key']: r['label'] for r in rows if r.get('type') == 'started'}
res = {}
for r in rows:
    if r.get('type') != 'result': continue
    l = lab.get(r['key'], ''); v = r.get('result') or r.get('value')
    if isinstance(v, str): v = json.loads(v)
    if l.startswith('revisar:'): res[l[8:]] = v
    elif l.startswith('escrever:'): res.setdefault('_w_' + l[9:], v)
provas, textos, probs = [], [], []
for pi, (pid, pn, pd) in enumerate(cfg['provas'], 1):
    qs = []
    for o in cfg['ordem']:
        k = o['job'] + (str(pi) if o.get('por_prova') else '')
        src = res.get(k) or res.get('_w_' + k)
        if not res.get(k): probs.append(('sem revisão', k))
        if not src: probs.append(('falta job', k)); continue
        pv = [x for x in src['provas'] if x['prova'] == pi] or (src['provas'][:1] if o.get('por_prova') else [])
        if not pv: probs.append(('falta prova', k, pi)); continue
        pv = pv[0]; q = pv['q']; n = o['n']
        if len(q) != n: probs.append(('quantidade', k, pi, len(q)))
        tx = None
        if o.get('texto') and pv.get('texto'): textos.append(pv['texto']); tx = len(textos) - 1
        nomes = o['mat'] if isinstance(o['mat'], list) else [o['mat'], n]
        lim = []; acc = 0
        for a in range(0, len(nomes), 2): acc += nomes[a + 1]; lim.append((acc, nomes[a]))
        first = True
        for j, x in enumerate(q[:n]):
            if len(x['o']) != 5 or len(x['x']) != 5 or not 0 <= x['a'] <= 4 or not x['x'][x['a']].startswith('Correta') or sum(t.startswith('Correta') for t in x['x']) != 1:
                probs.append(('questão', k, pi, j))
            mat = next(nm for lm, nm in lim if j < lm)
            e = {'mat': mat, 'area': o['area'], 'v': o['v'], 's': x['s'], 'o': x['o'], 'a': x['a'], 'e': x['e'], 'x': x['x'], 'ed': x['ed']}
            if tx is not None and x.get('usa_texto', True):
                e['tx'] = tx
                if first: e['first'] = True; first = False
            qs.append(e)
    provas.append({'id': pid, 'n': pn, 'd': pd, 'q': qs})
    print(pn, len(qs), dict(collections.Counter(q['mat'] for q in qs)), dict(collections.Counter('ABCDE'[q['a']] for q in qs)))
print('problemas', probs or 'nenhum')
json.dump({'provas': provas, 'textos': textos}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
