import re,json,glob,datetime as D
T={1:'Português',2:'Lógica',3:'Informática',4:'ABDI: Lei e Estatuto',5:'Licitações e Convênios',6:'Ética e Planejamento',7:'TI'}
SIM={'t7':50,'t5':29,'t1':40,'t4':26,'t6':10,'t2':35,'t3':35}
def cap(t,c):
    s=open(f'Apostila_ABDI_MD/temas/TEMA_{t}/Cap_0{c}.md',encoding='utf8').read()
    n=max([int(x) for x in re.findall(r'^(?:\*\*|#+ )Quest[ãa]o (\d+)',s,re.M)] or [20])
    return re.sub(r'^# Capítulo \d+ – ','',s.splitlines()[0].strip()),n
import json as _j,glob as _g,re as _r
ED={}
for _f in _g.glob('./ed_t*.json'):
    _t=int(_r.search(r'ed_t(\d+)_',_f).group(1))
    for _c in _j.load(open(_f,encoding='utf8')): ED[(_t,_c['cap'])]=[_r.match(r'[\d.]*\d',x).group(0) for x in _c['edital'] if _r.match(r'[\d.]*\d',x)]
def ed(t,c): return '🎯 Edital: itens '+', '.join(ED[(t,c)])+'. Sem tempo? Estude só a caixa "🎯 O que o edital pede" e as seções com selo 🎯 EDITAL'
def m(x): return f'⏱ {x} min · '
A=[]
for c in range(1,9):
    ti,n=cap(7,c);h=f'TI · Cap. {c}: {ti}'
    A.append(([m(75)+f'{h} (parte 1/3): leia o gancho, o "Explicando do zero" e o 1º terço das seções',ed(7,c)],75))
    A.append(([m(60)+f'TI · Cap. {c} (parte 2/3): leia o restante das seções e refaça os exemplos resolvidos',m(25)+f'Questões 1 a 10 do Cap. {c} de TI'],85))
    A.append(([m(35)+f'TI · Cap. {c} (parte 3/3): macetes, pegadinhas, resumo e mapa mental',m(50)+f'Questões 11 a {n} do Cap. {c} de TI; releia a explicação de cada alternativa que errou',m(10)+f'Revisão por capítulo no fim do Cap. {c} (PDF): leia o título de cada ponto, explique em voz alta e confira'],95))
for c in range(1,9):
    ti,n=cap(5,c);k=n//2
    A.append(([m(70)+f'Licitações · Cap. {c} (parte 1/2): {ti}. Leia a 1ª metade, com o regulamento ao lado',ed(5,c),m(25)+f'Questões 1 a {k} do Cap. {c} de Licitações'],95))
    A.append(([m(50)+f'Licitações · Cap. {c} (parte 2/2): 2ª metade, macetes, pegadinhas e resumo',m(35)+f'Questões {k+1} a {n} do Cap. {c} de Licitações',m(10)+f'Revisão por capítulo no fim do Cap. {c} (PDF): leia o título de cada ponto, explique em voz alta e confira'],95))
B=[]
for c in range(1,9):
    for t in (1,2,3,4,6):
        ti,n=cap(t,c)
        B.append(([m(70)+f'{T[t]} · Cap. {c}: {ti}. Foque em "Explicando do zero", exemplos resolvidos, macetes e resumo',ed(t,c),m(35)+f'Questões 1 a 15 do Cap. {c} de {T[t]} (as de 16 a {n} ficam para o domingo)',m(10)+f'Revisão por capítulo no fim do Cap. {c} de {T[t]} (PDF): leia o título de cada ponto, explique em voz alta e confira'],115,f'{T[t]} Cap. {c} (16 a {n})'))
d=D.date(2026,12,24);days=[];semana=[]
while A or B:
    if d.weekday()==6:
        it=[m(20)+'Flashcards das matérias da semana',
            m(60)+'Questões que sobraram da semana, só dos capítulos em que você errou 5 ou mais: '+'; '.join(semana) if semana else m(60)+'Releia os resumos da semana',
            m(30)+'Simulado de TI no site (10 questões); anote os erros',m(30)+'Releia os macetes e pegadinhas dos capítulos da semana']
        days.append([d.isoformat(),'rev',it,140]);semana=[]
    else:
        a=A.pop(0) if A else None;b=B.pop(0) if B else None
        it=(a[0] if a else [])+(b[0] if b else []);tot=(a[1] if a else 0)+(b[1] if b else 0)
        if b: semana.append(b[2])
        days.append([d.isoformat(),'est',it,tot])
    d+=D.timedelta(1)
def sim(id,nome,rev):
    q=SIM[id];return [m(rev)+f'{nome}: releia resumos, macetes e pegadinhas de todos os capítulos',m(q*3)+f'Simulado de {nome} no site: todas as {q} questões (~3 min cada)',m(20)+'Releia a explicação de cada questão que errou'],rev+q*3+20
fin=[sim('t7','TI',90),([m(90)+'TI: refaça as questões de TI que você errou na apostila (caps. 1 a 8)',m(60)+'TI caps. 5 a 8: releia os resumos e mapas mentais'],150),
sim('t5','Licitações',90),sim('t1','Português',75),sim('t4','ABDI: Lei e Estatuto',75),sim('t2','Lógica',75),sim('t3','Informática',75),sim('t6','Ética',90),
([m(120)+'Pontos fracos: volte aos 3 capítulos em que mais errou e releia macetes e pegadinhas',m(60)+'Refaça os simulados das 2 matérias com pior nota'],180),
([m(240)+'Simulado geral cronometrado: todos os simulados do site em sequência, como na prova (4h)',m(45)+'Corrija e revise cada erro'],285),
([m(60)+'Todos os flashcards',m(60)+'Macetes e pegadinhas de todas as matérias',m(30)+'Revisão rápida de TI (vale 13 dos 25 pontos)'],150)]
while d<=D.date(2027,2,19):
    it,tot=fin.pop(0);days.append([d.isoformat(),'fin',it,tot]);d+=D.timedelta(1)
days.append(['2027-02-20','vesp',[m(30)+'Só flashcards leves, nada de conteúdo novo','Separe documento, caneta preta transparente e confira o local e horário da prova','Durma cedo. Amanhã é a prova (21/02)!'],30])
assert not fin and len(days)==59
json.dump(days,open('crono.json','w',encoding='utf8'),ensure_ascii=False)
print(days[0],days[3],sep='\n')
