"""Mapas mentais do resumão: extrai os mindmaps Mermaid dos capítulos e os insere (com frases) no index.html.

Passo 1 – extrair:
  python -X utf8 mapas_mentais.py extrair <ROOT_MD> <PASTA_TRABALHO>
  -> grava mm.json (árvores) e nodes_t{N}.json (id, cap, caminho "raiz > ramo > item") para os agentes.
Passo 2 – frases: rode o workflow workflows/frases-mapas-mentais.js (grava desc_t{N}_{a}.json).
Passo 3 – inserir:
  python -X utf8 mapas_mentais.py inserir <PASTA_TRABALHO> <index.html>
  -> junta as frases (nó = [rótulo, filhos, frase]) e troca o bloco "const MM=..." do index.html
  (o template resumao_exemplo_abdi.html já tem o CSS e o JS dos mapas: chips por capítulo,
  ramos coloridos, toque mostra a frase, modo memória borra os itens).
Regra de ids: "t{tema}.{cap}.{ordem}" em pré-ordem dentro de cada tema — extrair e inserir
percorrem as árvores na mesma ordem, então NÃO edite mm.json entre os passos.
"""
import sys, re, glob, json, os

def clean(t):
    t = re.sub(r'::icon\([^)]*\)', '', t).strip()
    m = re.match(r'^[\w-]*\s*(\(\(|\)\)|\(|\[|\{\{|\)|\{)(.*?)(\)\)|\(\(|\)|\]|\}\}|\(|\})$', t)
    if m: t = m.group(2)
    return t.strip().strip('"').replace('`', '').replace('**', '')

def extrair(md, out):
    data = {}
    for d in sorted(glob.glob(os.path.join(md, 'temas', 'TEMA_*'))):
        t = 't' + d.rsplit('_', 1)[1]; arr = []
        for f in sorted(glob.glob(os.path.join(d, 'Cap_*.md'))):
            s = open(f, encoding='utf8').read()
            title = re.sub(r'^# Capítulo (\d+)\s*[–-]\s*', r'\1. ', s.splitlines()[0].strip())
            bl = re.findall(r'```mermaid\s*\n\s*mindmap\s*\n(.*?)```', s, re.S)
            mp = re.search(r'```mapa\n(.*?)```', s, re.S)
            if mp:  # formato novo: a explicação do item já vem pronta
                root = ['', []]
                for ln in mp.group(1).splitlines():
                    if ln.startswith('centro:'): root[0] = ln[7:].strip()
                    elif ln.startswith('# '): root[1].append([ln[2:].split(' | ')[0].strip(), []])
                    elif ln.startswith('- '): root[1][-1][1].append([ln[2:].strip(), []])
                arr.append([title, root]); continue
            if not bl: print('sem mindmap:', f); continue
            stack = []; root = None
            for ln in bl[-1].splitlines():
                if not ln.strip() or ln.strip().startswith('%%'): continue
                ind = len(ln) - len(ln.lstrip()); node = [clean(ln), []]
                if not node[0]: continue
                while stack and stack[-1][0] >= ind: stack.pop()
                (stack[-1][1][1].append(node) if stack else None)
                if not stack: root = node
                stack.append((ind, node))
            arr.append([title, root])
        data[t] = arr
    json.dump(data, open(os.path.join(out, 'mm.json'), 'w', encoding='utf8'), ensure_ascii=False)
    for t, arr in data.items():
        nodes = []
        def w(n, path, cap):
            nodes.append({'id': f'{t}.{cap}.{len(nodes)}', 'cap': cap, 'caminho': ' > '.join(path + [n[0]])})
            for c in n[1]: w(c, path + [n[0]], cap)
        for ci, (_, r) in enumerate(arr, 1): w(r, [], ci)
        json.dump(nodes, open(os.path.join(out, f'nodes_{t}.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
        print(t, len(arr), 'mapas,', len(nodes), 'itens')

def inserir(work, index):
    data = json.load(open(os.path.join(work, 'mm.json'), encoding='utf8')); D = {}
    for f in glob.glob(os.path.join(work, 'desc_t*.json')): D.update(json.load(open(f, encoding='utf8')))
    falta = []
    for t, arr in data.items():
        k = [0]
        def w(n, cap):
            i = f'{t}.{cap}.{k[0]}'; k[0] += 1
            if not D.get(i): falta.append(i)
            n[:] = [n[0], n[1], D.get(i, '')]
            for c in n[1]: w(c, cap)
        for ci, (_, r) in enumerate(arr, 1): w(r, ci)
    h = open(index, encoding='utf8').read()
    a = h.index('const MM=') + len('const MM='); b = h.index(",COL=['#0b5fa8'")
    h = h[:a] + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + h[b:]
    open(index, 'w', encoding='utf8').write(h)
    print('itens sem frase:', len(falta), falta[:10])

if __name__ == '__main__':
    {'extrair': extrair, 'inserir': inserir}[sys.argv[1]](sys.argv[2], sys.argv[3])
