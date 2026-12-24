"""Valida sim.json dos simulados.
Uso: python -X utf8 check_sim.py sim.json
Formato: {"textos":{"1":"<html texto de apoio>"}, "sims":[{"id":"t1","n":"Português","q":[
  {"n":"P1","s":"enunciado html","o":[5 alternativas],"a":0-4,"e":"comentário","t":"1"(opcional),"x":[5 explicações]}]}]}
Regras: 5 alternativas, a em 0..4, x com 5 itens, x[a] começa com "Correta" e os outros com "Errada", t existe em textos.
"""
import json, sys
d = json.load(open(sys.argv[1], encoding="utf-8")); erros = 0; total = 0
for s in d["sims"]:
    for q in s["q"]:
        total += 1; p = f'{s["id"]}/{q["n"]}'
        def e(m):
            global erros; erros += 1; print("ERRO", p, m)
        if len(q.get("o", [])) != 5: e("não tem 5 alternativas")
        if q.get("a") not in range(5): e("gabarito inválido")
        x = q.get("x")
        if not x or len(x) != 5: e("x ausente ou sem 5 itens")
        else:
            for k, t in enumerate(x):
                if (k == q["a"]) != t.strip().lower().startswith("correta"): e(f"x[{k}] diverge do gabarito")
        if "t" in q and str(q["t"]) not in d.get("textos", {}): e("texto de apoio inexistente")
        if "</div>" in q.get("e", "") and "<div" not in q.get("e", ""): e("</div> sobrando em e")
    print(s["id"], s["n"], len(s["q"]), "questões")
print(f"{total} questões, {erros} erros"); sys.exit(1 if erros else 0)
