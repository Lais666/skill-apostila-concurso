"""Gabarito comentado que se lê sozinho: repete a questão inteira em cada resposta.

Uso: python -X utf8 gabarito_completo.py <ROOT_MD>/temas
O aluno reclamou de ter de voltar à bateria para saber a pergunta e de alternativas
"tudo misturado" numa linha só (no Markdown, "(A) x" e "(B) y" em linhas seguidas viram um parágrafo).
Em cada Cap_NN.md:
 - na bateria, põe uma linha em branco antes de cada alternativa: cada uma fica na sua linha;
 - no gabarito, logo depois de "Questão N – Gabarito/Resposta: X", insere "📄 A questão:" com o
   enunciado completo e as 5 alternativas, uma por linha, a certa como "✅ **(X) ...** ← resposta certa",
   e depois "💬 Comentário:" com a explicação que já existia.
Aceita "**Questão N**", "**Questão N.** texto", "### Questão N (fonte)", alternativas "(A)" ou "A)".
Também põe uma linha em branco antes de toda lista ("- " ou "1. ") colada num parágrafo em todo .md:
sem isso o conversor junta os itens numa linha só ("- A) ... - B) ...").
Idempotente (marcador <!-- GAB-MELHORADO -->). ABDI: 56 capítulos, 1.437 questões, todas marcadas.
"""
import re,glob,sys,collections
st=collections.Counter()
QH=re.compile(r'^(?:### |\*\*)Questão (\d+)(?![^\n]*?[–-]\s*(?:Gabarito|Resposta))(\.?\*\*\.?|\b)([^\n]*)$',re.M)
GH=re.compile(r'^(?:### |\*\*)Questão (\d+)\s*[–-][^\n]*$',re.M)
ALT=re.compile(r'^\(?([A-E])\)',re.M)
def sep_alts(t):
    L=t.split('\n');o=[]
    for i,l in enumerate(L):
        if ALT.match(l) and o and o[-1].strip()!='': o.append('')
        o.append(l)
    return '\n'.join(o)
for f in sorted(glob.glob(sys.argv[1]+'/TEMA_*/Cap_*.md')):
    s=open(f,encoding='utf-8').read()
    if '<!-- GAB-MELHORADO -->' in s: continue
    b=s.find('## 📝 ');g=s.find('## ✅ Gabarito')
    if b<0 or g<0: st['sem secao']+=1;continue
    bat=s[b:g]
    ms=list(QH.finditer(bat));Q={}
    for k,m in enumerate(ms):
        end=ms[k+1].start() if k+1<len(ms) else len(bat)
        rem=m.group(3).strip()
        rem='' if re.fullmatch(r'\(.*\)\**',rem) else rem
        body=(rem+'\n' if rem else '')+bat[m.end():end]
        body=re.sub(r'\n-{3,}\s*$','',body.rstrip()).strip('\n')
        Q[m.group(1)]=sep_alts(body)
    bat2=QH.sub(lambda m:m.group(0),bat)
    # separa alternativas na bateria
    bat2=sep_alts(bat)
    gab=s[g:]
    def ins(m):
        n=m.group(1);line=m.group(0)
        if n not in Q: st['q sem enunciado']+=1;return line
        lt=re.search(r'(?:Gabarito|Resposta)\s*:\s*\**\s*\(?([A-E])\b',line)
        q=Q[n]
        if lt:
            X=lt.group(1)
            q2,c=re.subn(r'^\(?'+X+r'\)([^\n]*)',lambda a:'✅ **('+X+')'+(a.group(1).rstrip() and a.group(1).rstrip()+'**' or '**')+' ← resposta certa',q,count=1,flags=re.M)
            if c: q=q2;st['marcada']+=1
            else: st['letra sem alt']+=1
        else: st['sem letra']+=1
        if line.startswith('**') and not line.rstrip().endswith('**'): pass
        return line+'\n\n**📄 A questão:**\n\n'+q+'\n\n**💬 Comentário:**\n'
    gab2=GH.sub(ins,gab)
    s=s[:b]+bat2+'<!-- GAB-MELHORADO -->\n'+gab2
    open(f,'w',encoding='utf-8').write(s);st['caps']+=1
print(dict(st))

# ---- listas: linha em branco antes de cada lista ----
exec(compile("import re,glob,sys\nLI=re.compile(r'^\\s{0,3}(?:[-*+] |\\d{1,2}\\. )')\nn=0\nfor f in sorted(glob.glob(sys.argv[1]+'/TEMA_*/*.md')):\n    L=open(f,encoding='utf-8').read().split('\\n');o=[];inc=False\n    for l in L:\n        if l.lstrip().startswith('```'): inc=not inc\n        if not inc and LI.match(l) and o:\n            p=o[-1]\n            if p.strip() and not LI.match(p) and not p.startswith(('|','>','#','<')) and not p.startswith(' '):\n                o.append('');n+=1\n        o.append(l)\n    open(f,'w',encoding='utf-8').write('\\n'.join(o))\nprint('listas corrigidas',n)\n", "listas", "exec"), {"__name__": "listas"})
