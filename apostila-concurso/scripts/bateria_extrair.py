import glob,re,json,sys
S=sys.argv[1];M=open('../../Resumao_ABDI/mapas.js',encoding='utf-8').read();i=M.find('const MM=')+9
MM,_=json.JSONDecoder().raw_decode(M[i:])
edital=[]
def tree(n,d=0): return '  '*d+n[0]+'\n'+''.join(tree(c,d+1) for c in n[1])
tot=0
for f in sorted(glob.glob('TEMA_*/Cap_*.md')):
    t,c=map(int,re.search(r'TEMA_(\d).Cap_0(\d)',f).groups())
    s=open(f,encoding='utf-8').read();fim=s.find('<!-- EDITAL-FIM -->');ed=s[:fim].split('\n',1)
    itens=re.findall(r'^- (.+)$',ed[1].split('**Se faltar')[0],re.M)
    edital.append(f'### T{t}C{c} {ed[0][2:]}\n'+'\n'.join(itens))
    G=s[s.find('<!-- GAB-MELHORADO -->'):]
    hs=list(re.finditer(r'^(?:### |\*\*)Quest[ãa]o (\d+) [–-] (?:Gabarito|Resposta): \W*([A-E])\b.*$',G,re.M))
    Q=[]
    for k,h in enumerate(hs):
        b=G[h.end():hs[k+1].start() if k+1<len(hs) else len(G)]
        q,com=b.split('**💬 Comentário:**',1)
        q=q.replace('**📄 A questão:**','').strip();com=re.split(r'\n---\s*\n|\n## ',com)[0].strip()
        Q.append({'n':int(h[1]),'letra':h[2],'questao':q,'comentario_inicio':com[:300]})
    nq=G.count('**📄 A questão');assert len(Q)==nq,(f,len(Q),nq);tot+=nq
    json.dump({'tema':t,'cap':c,'titulo':ed[0],'itens_edital':itens,'prioridades':ed[1].strip(),'questoes':Q},open(f'{S}/bq/t{t}c{c}.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
    json.dump({'titulo':ed[0],'itens_edital':itens,'prioridades':ed[1].strip(),'mapa_antigo':tree(MM[f't{t}'][c-1][1])},open(f'{S}/bq/m{t}{c}.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
open(S+'/bq/edital.md','w',encoding='utf-8').write('\n\n'.join(edital))
print(tot,len(edital))
