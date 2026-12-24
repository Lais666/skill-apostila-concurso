"""Relatório de palavras e questões por capítulo. Uso: python -X utf8 contar.py <ROOT_MD> [minWords]"""
import sys, glob, os, re
root = sys.argv[1]; minw = int(sys.argv[2]) if len(sys.argv) > 2 else 6500
tot = 0; ruins = []
for f in sorted(glob.glob(os.path.join(root, "temas", "TEMA_*", "Cap_*.md"))):
    s = open(f, encoding="utf-8").read(); w = len(s.split()); tot += w
    q = len(re.findall(r"^\s*(?:\*\*)?(?:Questão|Q)\s*\d+", s, re.M | re.I))
    flag = "  <-- curto" if w < minw else ""
    if flag: ruins.append(f)
    print(f"{os.path.relpath(f, root):40s} {w:7d} palavras  ~{q:3d} questões{flag}")
print(f"TOTAL: {tot} palavras (~{tot//500} páginas A4)")
if ruins: print("Reescrever/expandir:", *ruins, sep="\n  ")
