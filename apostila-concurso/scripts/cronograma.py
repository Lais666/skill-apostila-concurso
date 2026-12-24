"""Gera o cronograma diário (JSON) do dia de início até a véspera da prova.

Uso: python -X utf8 cronograma.py <ROOT_MD> <config.json> <saida crono.json>
config.json exemplo:
{
 "inicio":"2026-12-24", "prova":"2027-02-21", "dias_reta_final": 12,
 "temas": {"1":"Português","2":"Lógica","3":"Informática","4":"Lei do órgão","5":"Licitações","6":"Ética","7":"TI"},
 "fila_A": [[7,3],[5,2]],          # [tema, partes por capítulo] — matérias de MAIOR peso, 1 bloco/dia
 "fila_B": [1,2,3,4,6]             # matérias intercaladas (1 capítulo inteiro por bloco)
}
Regras: domingo = revisão da semana; cada dia útil = 1 bloco da fila A + 1 da fila B + questões;
últimos N dias = reta final (1 matéria por dia + simulado), penúltimo = simulado geral, último = véspera leve.
Saída: lista [data, tipo(est|rev|fin|vesp), [tarefas]] — lida pelo bloco de cronograma do resumão.
"""
import re, json, sys, datetime as D
root, cfg, out = sys.argv[1], json.load(open(sys.argv[2], encoding="utf-8")), sys.argv[3]
T = {int(k): v for k, v in cfg["temas"].items()}
def caps(t):
    import glob, os
    return sorted(glob.glob(os.path.join(root, "temas", f"TEMA_{t}", "Cap_*.md")))
def tit(f):
    return re.sub(r"^#\s*Capítulo \d+\s*[–-]\s*", "", open(f, encoding="utf-8").readline().strip())
A = []
for t, partes in cfg["fila_A"]:
    for c, f in enumerate(caps(t), 1):
        for p in range(1, partes + 1):
            A.append(f"{T[t]} · Cap. {c}" + (f" (parte {p}/{partes})" if partes > 1 else "") + f": {tit(f)}")
listas = [[f"{T[t]} · Cap. {c}: {tit(f)}" for c, f in enumerate(caps(t), 1)] for t in cfg["fila_B"]]
B = [x for grupo in zip(*listas) for x in grupo]  # intercala as matérias
prova = D.date.fromisoformat(cfg["prova"]); vesp = prova - D.timedelta(1)
fim_estudo = vesp - D.timedelta(cfg.get("dias_reta_final", 12))
d = D.date.fromisoformat(cfg["inicio"]); days = []
while (A or B) and d <= fim_estudo:
    if d.weekday() == 6:
        days.append([d.isoformat(), "rev", ["Revisão da semana: resumos e macetes", "Flashcards das matérias da semana", "Simulado das matérias da semana; anote os erros"]])
    else:
        tarefas = [x.pop(0) for x in (A, B) if x] + ["Questões do fim de cada capítulo, corrigindo pela explicação"]
        days.append([d.isoformat(), "est", tarefas])
    d += D.timedelta(1)
if A or B:
    print(f"AVISO: sobraram {len(A)+len(B)} blocos — comece antes, reduza partes ou diminua a reta final")
fin = [(f"{v}: revisão geral (resumo + macetes)", f"Simulado de {v}") for v in T.values()]
fin += [("Pontos fracos: capítulos onde mais errou", "Refaça as questões que errou"),
        ("Simulado geral cronometrado (tempo real da prova)", "Corrija e revise cada erro")]
while d < vesp - D.timedelta(1):
    a, b = fin.pop(0) if fin else ("Revisão livre dos pontos fracos", "Flashcards")
    days.append([d.isoformat(), "fin", [a, b]]); d += D.timedelta(1)
if d < vesp:
    days.append([d.isoformat(), "fin", ["Todos os flashcards + macetes da banca", "Revisão rápida da matéria de maior peso"]]); d += D.timedelta(1)
days.append([vesp.isoformat(), "vesp", ["Véspera: só flashcards leves, nada novo", "Separe documento e caneta; confira local e horário", f"Durma cedo. Prova amanhã ({prova.strftime('%d/%m')})!"]])
json.dump(days, open(out, "w", encoding="utf-8"), ensure_ascii=False)
print(len(days), "dias; estudo até", fim_estudo)
