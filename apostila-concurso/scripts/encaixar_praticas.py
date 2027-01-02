"""Rode UMA vez sobre o cronograma original (não é para repetir em cima do resultado).
Refaz o cronograma do resumão A PARTIR de uma data: limita os minutos por dia e encaixa as práticas do Código do zero.
Dias anteriores à data ficam idênticos. Uso: python -X utf8 encaixar_praticas.py <index.html> <AAAA-MM-DD> [limite=180]
PLANO diz quais aulas entram em cada dia (10 min por aula). Ajuste ao edital e às datas do novo concurso."""
import json,re,sys
p,INI=sys.argv[1:3];LIM=int(sys.argv[3]) if len(sys.argv)>3 else 180
h=open(p,encoding='utf8',newline='').read().replace('\r\n','\n')
a=h.index('<script>(()=>{const D=[[')+len('<script>(()=>{const D=');D,n=json.JSONDecoder().raw_decode(h[a:])
NOME=dict(p='Pseudocódigo',f='Recursão',s='Ordenação',j='Java',o='Objetos',h='PHP',i='JavaScript',n='Node.js',b='SQL e banco',r='Redes',g='Segurança',e='Engenharia de software',k='Scrum e Git',w='APIs')
PLANO={'01-02':'p1-2','01-03':'p3-6','01-04':'p7-10','01-05':'p11 j1-2','01-06':'o1-2','01-07':'o3-6','01-08':'j3-5','01-09':'j6-7','01-10':'s1-4',
'01-11':'b1-4','01-12':'b5-7','01-13':'b8-9','01-14':'w1-4','01-15':'w5-7','01-16':'r4-5','01-17':'f1-4','01-18':'g1-4','01-19':'g5-7','01-20':'g10-11',
'01-21':'f5-6','01-22':'f7-8','01-23':'j8-9','01-24':'s5 p12 o7-8','01-25':'j10-11','01-26':'o9-10','01-27':'o11-12','01-28':'b10-11','01-29':'j14-15','01-30':'f11 f15','01-31':'h1-2 h6-7',
'02-01':'i1-2','02-02':'i3-4','02-03':'i5-6','02-04':'i10 n2','02-05':'n3 n5','02-06':'k2-3','02-07':'e4 e6 e8 k4','02-08':'b13 b15',
'02-10':'p12 f17 j19','02-16':'o20 h9 i11 n6','02-17':'*','02-19':'*'}
def pratica(x):
    if x=='*':return 30,'⏱ 30 min · 🐣 <a href="codigo.html">Código do zero</a>: refaça as 3 aulas em que você mais errou'
    L=[];q=0;ult=''
    for t in x.split():
        m=re.fullmatch(r'([a-z])(\d+)(?:-(\d+))?',t);c,i,f=m[1],int(m[2]),int(m[3] or m[2]);q+=f-i+1
        L.append(f'<a href="codigo.html#{c}{i}">'+('' if ult==c else NOME[c]+', ')+(f'aula {i}' if i==f else f'aulas {i} e {f}' if f==i+1 else f'aulas {i} a {f}')+'</a>');ult=c
    return q*10,f'⏱ {q*10} min · 🐣 Código do zero: '+' e '.join([', '.join(L[:-1]),L[-1]] if len(L)>1 else L)+'. Já fez? Refaça só o treino “Agora é você”'
T=lambda s:(int(m[1]) if (m:=re.match(r'⏱ (\d+) min · ',s)) else 0)
def tempo(s,m):return re.sub(r'^⏱ \d+ min',f'⏱ {m} min',s)
cedo=set();res=[]   # capítulos que passaram a ter só 10 questões no dia
for dia in D:
    d,k,it,mn=dia
    if d<INI:res.append(dia);continue
    lic=any('· Licitações · Cap' in s for s in it) and k=='est';novo=[]
    for s in it:
        b=re.sub(r'^⏱ \d+ min · ','',s)
        if k=='est':
            if s.startswith('⏱') and re.match(r'TI · Cap\. \d+:',b):s=tempo(s,60)
            elif re.match(r'TI · Cap.*parte 2/3',b):s=tempo(s,45)
            elif re.match(r'TI · Cap.*parte 3/3',b):s=tempo(s,20)
            elif re.match(r'Questões 11 a \d+ do Cap\. \d+ de TI',b):s=tempo(s,45)
            elif b.startswith('Revisão por capítulo'):continue
            elif re.match(r'Licitações · Cap.*parte 1/2',b):s=tempo(s,50)
            elif re.match(r'Licitações · Cap.*parte 2/2',b):s=tempo(s,35)
            elif re.match(r'Questões 13 a \d+|Questões 14 a \d+',b):s=tempo(s,30)
            elif re.match(r'Questões 1 a 15 ',b):
                m=re.search(r'do Cap\. (\d+) de (.+?) \(as de 16 a (\d+)',b);cedo.add((m[2],m[1]))
                s='⏱ 20 min · '+b.replace('Questões 1 a 15','Questões 1 a 10').replace('as de 16 a','as de 11 a')
            elif 'Foque em "Explicando do zero"' in b:s='⏱ 45 min · '+b.replace('Foque em "Explicando do zero", exemplos resolvidos, macetes e resumo','Leia só as seções com selo 🎯 EDITAL, os macetes e o resumo')
        elif k=='rev':
            if b.startswith('Questões que sobraram'):
                for m,c in cedo:s=s.replace(f'{m} Cap. {c} (16 a',f'{m} Cap. {c} (11 a')
            elif b.startswith('Releia os macetes'):s='⏱ 30 min · Revisão por capítulo no fim de cada capítulo da semana (PDF): leia o título do ponto, explique em voz alta e confira'
        novo.append(s)
    f=d[5:]
    if f=='02-09':novo=[s for s in novo if 'releia resumos' not in s]
    if f=='02-10':novo=['⏱ 90 min · TI: releia resumos, macetes e pegadinhas de todos os capítulos','⏱ 60 min · TI: refaça as questões de TI que você errou na apostila e no simulado de ontem']
    if f=='02-11':novo=[tempo(s,70) if 'releia resumos' in s else s for s in novo]
    if f=='02-12':novo=[tempo(s,40) if 'releia resumos' in s else s for s in novo]
    if f in('02-14','02-15'):novo=[tempo(s,55) if 'releia resumos' in s else s for s in novo]
    if f=='02-17':novo=[tempo(s,90).replace('3 capítulos','2 capítulos') if 'Pontos fracos' in s else s for s in novo]
    if f=='02-18':novo=['⏱ 150 min · <a href="prova.html">Prova simulada</a> no site, com relógio: 60 questões. Entregue ao completar 2h30 (na prova real você terá 3h30)','⏱ 30 min · Leia a explicação de cada questão que errou']
    if f in PLANO:
        m,t=pratica(PLANO[f]);assert k!='vesp';novo.append(t)
    tot=sum(map(T,novo));assert tot<=LIM,(d,tot,novo);res.append([d,k,novo,tot])
assert [x for x in res if x[0]<INI]==[x for x in D if x[0]<INI] and len(res)==len(D)
h=h[:a]+json.dumps(res,ensure_ascii=False)+h[a+n:]
x='Domingos são de revisão; de 09/02 em diante é só revisão e simulados.'
if x in h and 'no máximo 3h por dia' not in h:h=h.replace(x,'De '+INI[8:]+'/'+INI[5:7]+' em diante: no máximo 3h por dia, já com as práticas do 🐣 Código do zero. '+x,1)
open(p,'w',encoding='utf8',newline='').write(h)
if len(sys.argv)>4:json.dump(res,open(sys.argv[4],'w',encoding='utf8'),ensure_ascii=False)
for x in res:
    if x[0]>=INI:print(x[0],x[1],x[3],'|',re.sub('<[^>]+>','',next((s for s in x[2] if '🐣' in s),'-'))[:95])
