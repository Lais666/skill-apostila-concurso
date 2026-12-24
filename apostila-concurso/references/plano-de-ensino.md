# Modelo de plano de ensino

Exemplo real completo: `exemplo_plano_abdi.md`. Copie a estrutura:

1. **Cabeçalho**: concurso, banca, cargo, edital (número/anexo), prova modelo usada.
2. **Objetivo geral**: levar quem não tem base nenhuma até a aprovação; número de questões, nota mínima.
3. **Peso da prova**: tabela bloco | disciplina | nº de questões | valor | pontos. Destaque o que vale mais e defina a prioridade.
4. **Método pedagógico**: os 10 passos (gancho, do zero, degraus, exemplo resolvido, figuras, pare e pense, macetes/pegadinhas, resumo+mapa, bateria comentada, revisão espaçada).
5. **Temas e capítulos**: cerca de 7 temas × 8 capítulos. Cada título de capítulo lista os subitens do edital que ele cobre, com as mesmas palavras do edital.
6. **Mapa edital → capítulo**: cada item do Anexo apontando para T{t}C{c}. Nenhum item pode ficar órfão.
7. **Padrões da banca**: como a banca pergunta (consulte `banca-padroes.md`).
8. **Cronograma**: semanas até a prova (o diário detalhado vem depois, com `scripts/cronograma.py`).

Regras para dividir os temas:
- Agrupe por afinidade e por peso: a matéria de maior peso pode virar um tema só seu.
- Legislação do órgão vira tema com `docs:true` no workflow (ele lê os documentos oficiais).
- Capítulo grande demais (por exemplo, "banco de dados + SQL + transações") continua sendo um só, mas o cronograma o divide em partes.
