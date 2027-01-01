"""Aplica no .md o resultado do workflow bateria-no-edital: selo do item do edital em cada questão,
questões trocadas (mesmo número e mesma letra) e o mapa mental novo (bloco ```mapa).
Uso: python -X utf8 bateria_edital.py <resultado.json> <pasta temas> [--gravar]"""
import sys, re, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mapa_visual
R = json.load(open(sys.argv[1], encoding='utf-8')); R = R.get('result', R); RAIZ = sys.argv[2]; GRAVAR = '--gravar' in sys.argv
MAPAS = {(x['t'], m['cap']): m for x in R['mapas'] if x and x['mapas'] for m in x['mapas']}
L = 'ABCDE'; erros = []; tot = troc = 0
for a in R['aud']:
    if not a: erros.append('capítulo sem resultado'); continue
    t, c = a['t'], a['c']; p = os.path.join(RAIZ, f'TEMA_{t}', f'Cap_0{c}.md'); s = open(p, encoding='utf-8').read(); tag = f'T{t}C{c}'
    if 'BATERIA-EDITAL' in s: erros.append(tag + ' já aplicado'); continue
    if a['problemas'] is None: erros.append(tag + ' novas sem revisão')
    V = {v['n']: v for v in a['veredito']}; N = {q['n']: q for q in a['novas']}
    for x in a['problemas'] or []: N[x['n']] = x['corrigida']
    pede = {n for n, v in V.items() if v['trocar']}
    if pede != set(N): erros.append(f'{tag} trocar sem nova {sorted(pede-set(N))} nova sem trocar {sorted(set(N)-pede)}')
    g = s.index('<!-- GAB-MELHORADO -->'); b = [m.start() for m in re.finditer(r'^## .*[Bb]ateria', s, re.M)][0]
    ini, bat, gab = s[:b], s[b:g], s[g:]
    # ---- bateria ----
    rx = r'^(?:#+ |\*\*)Quest[ãa]o (\d+)'
    ms = list(re.finditer(rx, bat, re.M)); out = bat[:ms[0].start()]
    if sorted(V) != [int(m[1]) for m in ms]: erros.append(f'{tag} vereditos {len(V)} x questões {len(ms)}')
    for k, m in enumerate(ms):
        n = int(m[1]); bl = bat[m.start():ms[k+1].start() if k+1 < len(ms) else len(bat)]; v = V.get(n); tot += 1
        selo = f"*🎯 Edital: {v['item'].strip().rstrip('.')}*" if v else ''
        if n in N:
            q = N[n]; troc += 1
            if len(q['alternativas']) != 5: erros.append(f'{tag} Q{n} alternativas')
            alts = [re.sub(r'^\(?[A-E]\)\s*', '', x).strip() for x in q['alternativas']]; q['alternativas'] = alts
            # preserva o que vier depois da questão (subtítulos entre blocos)
            pos = bl.rfind('\n(E)'); pos = pos if pos >= 0 else bl.rfind('(E)'); cauda = bl[pos+1:].split('\n', 1)[1] if pos >= 0 and '\n' in bl[pos+1:] else '\n\n---\n\n'
            bl = f"**Questão {n}** (Inédita, padrão FGV)\n\n{selo}\n\n{q['enunciado'].strip()}\n\n" + '\n\n'.join(f'({L[i]}) {x}' for i, x in enumerate(alts)) + '\n' + cauda
        elif selo:
            l1, _, resto = bl.partition('\n'); mm = re.match(r'(\*\*Quest[ãa]o \d+\.?\*\*\.?)\s+(?![(\[*])(.+)', l1)
            bl = (f'{mm[1]}\n\n{selo}\n\n{mm[2]}\n{resto}' if mm else f'{l1}\n\n{selo}\n{resto}')
        out += bl
    if N: out = out.replace('\n\n', f"\n\n> **Bateria alinhada ao edital.** Cada questão traz o item do edital que ela cobra. Questões novas, escritas para esta versão: {', '.join('Q'+str(n) for n in sorted(N))} (vale esta lista, e não a origem indicada antes para esses números).\n\n", 1)
    # ---- gabarito ----
    hs = list(re.finditer(r'^(### |\*\*)Quest[ãa]o (\d+) ([–-]) (Gabarito|Resposta): \W*([A-E])\b.*$', gab, re.M)); go = gab[:hs[0].start()] if hs else gab
    for k, h in enumerate(hs):
        n = int(h[2]); bl = gab[h.start():hs[k+1].start() if k+1 < len(hs) else len(gab)]
        if n in N:
            q = N[n]; certa = L.index(h[5]); fim = re.search(r'\n---[ \t]*\n|\n## |\n<!-- ', bl); cauda = bl[fim.start():] if fim else '\n\n'
            if not re.search(rf'\b{h[5]} (?:está|é) ', q['comentario'][:80]): erros.append(f"{tag} Q{n} letra? pede {h[5]}: {q['comentario'][:60]!r}")
            cab = f'### Questão {n} – {h[4]}: **{h[5]}**' if h[1] == '### ' else f'**Questão {n} – {h[4]}: {h[5]}**'
            bl = f"{cab}\n\n**📄 A questão:**\n\n{q['enunciado'].strip()}\n\n" + '\n\n'.join((f'✅ **({L[i]}) {x}** ← resposta certa' if i == certa else f'({L[i]}) {x}') for i, x in enumerate(q['alternativas'])) + f"\n\n**💬 Comentário:**\n\n{re.sub(chr(10)+'(- |1[.] )', chr(10)+chr(10)+chr(92)+'1', q['comentario'].strip(), count=0) if False else q['comentario'].strip()}\n" + cauda
        go += bl
    # ---- mapa ----
    mp = MAPAS.get((t, c)); i = re.search(r'^## .*[Mm]apa mental.*$', ini, re.M)
    if not mp or not i: erros.append(tag + ' sem mapa')
    else:
        f = re.search(r'\n## ', ini[i.end():]); f = i.end() + f.start() if f else len(ini); velho = ini[i.end():f]
        resto = re.sub(r'```mermaid\s*\n\s*mindmap.*?```', '', velho, flags=re.S)
        if 'flowchart' in resto or '|---' in resto: erros.append(tag + ' seção do mapa tem outro conteúdo: ' + resto[:200].replace('\n', ' '))
        fg = re.search(r'\*?\*?(Figura \d+)', velho); leg = f"*{fg[1]} – Mapa mental do capítulo.* " if fg else ''
        ini = ini[:i.end()] + '\n\n' + mapa_visual.escrever(mp) + f"\n\n{leg}Siga os ramos pelos números. O selo mostra o item do edital. Para revisar, cubra as explicações e tente dizer cada uma em voz alta.\n\n---\n" + ini[f:]
        k = ini[:i.start()].count('mindmap') + ini[i.start():].count('mindmap') + go.count('mindmap')
        if k: erros.append(f'{tag} ainda há {k} mindmap fora da seção')
    s2 = ini.rstrip('\n') + '\n\n' + '<!-- BATERIA-EDITAL -->\n' + out + go
    if GRAVAR: open(p, 'w', encoding='utf-8').write(s2)
print(f'{tot} questões, {troc} trocadas, {len(MAPAS)} mapas'); print('\n'.join(erros))
