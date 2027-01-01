import json,sys,re
S=sys.argv[1];R=json.load(open(S+'/ti/R.json',encoding='utf-8'))
C=json.load(open(S+'/vf/C.json',encoding='utf-8'));E=json.load(open('flash.json',encoding='utf-8'));sim=json.load(open('sim.json',encoding='utf-8'))
t7=next(s for s in sim['sims'] if s['id']=='t7');h=open('index.html',encoding='utf-8').read()
m=re.search(r'const CAPN=(\[[\d, ]*\])',h);cap=json.loads(m.group(1))
# C.json pode estar desatualizado (correção c1/c634); usar tamanho do CAPN
n0=len(cap);assert n0==len(C)
for x in R:
    for f in x['fix']:
        if f['remover']: x['lista'][f['i']]=None;continue
        fx=json.loads(f['correcao']);it=x['lista'][f['i']]
        for k,v in fx.items():
            if k=='exp' and isinstance(v,dict): it['exp'].update(v)
            else: it[k]=v
exist={re.sub(r'\W','',c[1].lower()) for c in C}
newC=[];newCap=[]
for x in R:
    c=x['j']['c']
    if x['j']['t']=='f':
        for f in x['lista']:
            if not f: continue
            k=re.sub(r'\W','',f['q'].lower())
            if k in exist: continue
            exist.add(k);i=n0+len(newC)
            newC.append(['TI',f['q'],f['a'],[f['item'].rstrip('.'),f['item_texto'].rstrip('.')]]);newCap.append(c);E[str(i)]=f['exp']
    else:
        cp=next(cc for cc in t7['caps'] if cc['c']==c);base=len(cp['q'])
        for k,q in enumerate([q for q in x['lista'] if q]):
            cp['q'].append({'n':f'C{c}.{base+k+1}','s':q['s'],'o':q['o'],'a':q['a'],'e':q['e'],'x':q['x'],'ed':{'i':q['item'].rstrip('.'),'t':q['item_texto']}})
h=h[:m.start(1)]+json.dumps(cap+newCap,separators=(',',':'))+h[m.end(1):]
i=h.find('const C=[');j=h.find('\n];',i)
pre=h[:j].rstrip()
if not pre.endswith(','): pre+=','
h=pre+''.join('\n'+json.dumps(r,ensure_ascii=False)+',' for r in newC)+h[j:]
open('index.html','w',encoding='utf-8').write(h)
json.dump(E,open('flash.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
json.dump(sim,open('sim.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print('ok',len(newC),[len(cc['q']) for cc in t7['caps']])
