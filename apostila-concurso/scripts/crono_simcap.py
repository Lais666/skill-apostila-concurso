"""Põe no cronograma (já no index.html) o simulado do capítulo no dia em que ele termina.

Uso: python -X utf8 crono_simcap.py <index.html> [MATERIA_SEM_NOME=TI] [DATA_INICIO=2026-12-24]
- Depois de cada "Revisão por capítulo no fim do Cap. X de M (PDF)" entra
  "⏱ 15 min · Simulado do Cap. X de M no site (10 questões): Simulados › M › Cap. X; ..." e soma 15 min ao dia.
- A linha "⏱ 30 min · Simulado de TI no site (10 questões)" dos domingos vira
  "Simulados por capítulo no site: refaça os capítulos da semana em que tirou menos de 70%".
- Mantém as datas (as caixinhas ficam salvas pela data). Idempotente: não duplica se rodar de novo.
"""
import json, re, sys
p = sys.argv[1]; SEM = sys.argv[2] if len(sys.argv) > 2 else 'TI'; D0 = sys.argv[3] if len(sys.argv) > 3 else '2026-12-24'
h = open(p, encoding='utf-8').read()
i = h.find('"%s"' % D0); a = h.rindex('[', 0, h.rindex('[', 0, i)); arr, n = json.JSONDecoder().raw_decode(h[a:])
add = rep = 0
for d in arr:
    if any('Simulado do Cap.' in s for s in d[2]): continue
    out = []
    for s in d[2]:
        m = re.search(r'Revisão por capítulo no fim do Cap\. (\d+)(?: de (.+?))? \(PDF\)', s)
        if re.match(r'⏱ \d+ min · Simulado de .+ no site \(10 questões\)', s):
            s = '⏱ 30 min · Simulados por capítulo no site: refaça os capítulos da semana em que tirou menos de 70% (Simulados › matéria › capítulo); anote os erros'; rep += 1
        out.append(s)
        if m:
            c, mat = m.group(1), m.group(2)
            if not mat:  # sem nome: usa a matéria da última linha de estudo "⏱ N min · Matéria · Cap. X" do mesmo dia
                for prev in reversed(out):
                    mm = re.match(r'⏱ \d+ min · ([^·]+?) · Cap\. (\d+)', prev)
                    if mm: mat = mm.group(1).strip(); break
                mat = mat or SEM
            out.append(f'⏱ 15 min · Simulado do Cap. {c} de {mat} no site (10 questões): Simulados › {mat} › Cap. {c}; leia a explicação de cada alternativa que errou')
            d[3] += 15; add += 1
    d[2] = out
h = h[:a] + json.dumps(arr, ensure_ascii=False) + h[a + n:]
open(p, 'w', encoding='utf-8').write(h)
print('simulados de capítulo', add, 'domingos trocados', rep, 'dia mais cheio', max(d[3] for d in arr), 'min')
