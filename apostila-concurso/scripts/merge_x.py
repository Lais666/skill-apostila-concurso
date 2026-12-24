"""Junta os x_<id>.json (gerados pelo workflow explicar-alternativas) no sim.json, por POSIÇÃO.
Uso: python -X utf8 merge_x.py <pasta_com_sim.json>
Por posição porque nomes de questões podem se repetir dentro de um simulado."""
import json, sys, os
d = sys.argv[1]; p = os.path.join(d, "sim.json"); sim = json.load(open(p, encoding="utf-8"))
for s in sim["sims"]:
    f = os.path.join(d, f'x_{s["id"]}.json')
    if not os.path.exists(f): print("faltando", f); continue
    xs = json.load(open(f, encoding="utf-8"))["q"]
    assert len(xs) == len(s["q"]), (s["id"], len(xs), len(s["q"]))
    for q, x in zip(s["q"], xs): q["x"] = x["x"]
json.dump(sim, open(p, "w", encoding="utf-8"), ensure_ascii=False)
print("ok — agora rode check_sim.py")
