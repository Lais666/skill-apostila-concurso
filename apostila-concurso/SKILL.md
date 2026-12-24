---
name: apostila-concurso
description: Cria material completo de estudo para concurso público ou processo seletivo brasileiro a partir do edital. Inclui plano de ensino, pesquisa profunda gravada em .md (RAG), apostila escrita por um "docente PhD" com questões no padrão da banca e gabarito comentado alternativa por alternativa, PDFs por tema, resumão visual para celular com flashcards e simulados que explicam cada alternativa, cronograma diário com caixinhas até a prova e publicação no GitHub Pages. Use quando o usuário pedir apostila, material, resumo, simulado, questões ou cronograma para um concurso (FGV, Cebraspe, FCC, Vunesp, Cesgranrio etc.) ou enviar um edital.
---

# Apostila de concurso: método completo

Este é o método usado para produzir o material ABDI 2026 (FGV): 56 capítulos, cerca de 1,1 milhão de palavras, 2.955 páginas em PDF, 225 questões de simulado com explicação por alternativa e cronograma de 59 dias. Siga as fases **na ordem**. Cada fase tem um "pronto quando".

## Lições que o usuário ensinou (não repita os erros)

1. **Uma versão HTML/PDF feita "de uma vez" pelo agente principal foi rejeitada três vezes** (106, 162 e 174 páginas): rasa e pouco explicada. Material bom só sai com o pipeline **pesquisa → RAG .md → docente PhD escreve → revisor corrige**, um agente por capítulo.
2. O público é leigo total: o pedido foi explicar "como se o usuário não soubesse nada". Nenhum termo pode ficar sem definição, toda regra precisa de analogia e de exemplo resolvido.
3. Questões no padrão da banca, **sem linguagem adaptada** no enunciado. A linguagem simples fica no comentário.
4. **Toda questão é explicada alternativa por alternativa**: por que a certa é certa e qual é o erro exato de cada errada. Vale para apostila e simulado.
5. Não há limite de páginas. Meta: **7.000 palavras ou mais por capítulo** e **20 questões ou mais por capítulo**.
6. Tudo em `.md` primeiro (é a fonte de verdade). PDF, site e simulado são gerados a partir disso.
7. Diga a verdade sobre o que é "estilo da banca" e o que é questão oficial literal. Não afirme que uma questão é oficial sem fonte.
8. Tema claro no site (o usuário pediu), pensado para celular.

## Fase 0: entrada e perguntas

Peça ou localize:
- edital (PDF, convertido para `insumos/edital.txt` com `pypdf` ou `pdftotext`);
- uma prova anterior da banca (`insumos/prova_modelo.txt`);
- cargo, data da prova (se já saiu) e nome do órgão.

Baixe os **documentos oficiais do órgão** que o edital cobra (lei de criação, decreto, estatuto, regulamentos de licitação, convênios e ética, planejamento estratégico) para `insumos/docs/*.txt`. Leia o texto de verdade: não confie em resumo da web.

Estrutura de pastas:
```
<ORGAO>/
  insumos/  edital.txt  prova_modelo.txt  docs/*.txt
  Apostila_<ORGAO>_MD/  00_PLANO_DE_ENSINO.md  rag/T{t}_C{c}.md  temas/TEMA_{t}/00_INDICE.md, Cap_01..08.md
  Apostila_<ORGAO>_PDF/
  Resumao_<ORGAO>/  index.html  sim.json  README.md   (vira o repositório do GitHub Pages)
```

## Fase 1: plano de ensino (você, agente principal)

Escreva `00_PLANO_DE_ENSINO.md` com base em `references/plano-de-ensino.md`:
- extraia do edital o conteúdo programático e a **pontuação de cada bloco** (no caso ABDI: TI = 13 de 25 pontos);
- agrupe em **temas** (cerca de 7) e cada tema em cerca de 8 capítulos, cobrindo 100% dos itens do edital (faça uma tabela "item do edital → capítulo");
- defina o método pedagógico, a estrutura de capítulo (`references/estrutura-capitulo.md`) e um cronograma inicial.

Mostre o plano ao usuário antes de gastar a fase cara. **Pronto quando** todo item do edital aparece em algum capítulo.

## Fase 2: pesquisa, redação e revisão (Workflow multiagente)

Use o tool **Workflow** com `workflows/apostila.js`. Só rode se o usuário pediu multiagente ou "quantos agentes precisar"; caso contrário, descreva o custo e pergunte. Passe `args` como objeto JSON real:
```json
{"root":"C:\\...\\Apostila_X_MD","local":"C:\\...\\insumos","concurso":"X 2027 – banca FGV – cargo Y","banca":"FGV",
 "minWords":7000,"minQuestions":20,
 "themes":[{"name":"Língua Portuguesa","docs":false,"chapters":["Compreensão e interpretação ...", "..."]},
           {"name":"Lei de criação e Estatuto do órgão","docs":true,"chapters":["..."]}]}
```
Para cada capítulo, o pipeline roda sem barreira:
1. **Pesquisador** (Sonnet): pelo menos 8 buscas, fontes oficiais, transcrição literal de artigos, 10 questões reais ou fiéis, pegadinhas. Grava `rag/T{t}_C{c}.md` com pelo menos 3.500 palavras e marca `[verificar]` no que não confirmou.
2. **Docente PhD** (modelo da sessão, effort high): persona e estrutura de 11 seções em `references/docente-phd.md`. Escreve em partes (Write e depois Edit) para não estourar a saída.
3. **Revisor** (Sonnet): resolve cada questão, corrige gabarito, define termos, valida o Mermaid, conta palavras e expande se o capítulo ficou curto.

Ao final, um agente por tema escreve o `00_INDICE.md`.

**Limite de uso**: se agentes falharem por limite de 5 horas, espere o reset e rode `Workflow({scriptPath, resumeFromRunId})`. O que já terminou vem do cache. No caso ABDI, 63 agentes falharam e a retomada completou 175/175.

**Pronto quando** `python -X utf8 scripts/contar.py <ROOT_MD> 6500` não mostra nenhum capítulo "curto". Se mostrar, mande um agente expandir aquele capítulo.

## Fase 3: PDFs por tema

```
pip install markdown pypdf
python -X utf8 scripts/md2pdf.py <ROOT_MD> <PASTA_PDF> config_pdf.json
```
`config_pdf.json`: `{"titulo":"Apostila X 2027 – FGV","cargo":"...","temas":{"1":"Língua Portuguesa",...}}`.

O script:
- protege os blocos Mermaid antes do `markdown`;
- renderiza com Mermaid 11 (CDN, precisa de internet);
- imprime com Edge ou Chrome headless (`--virtual-time-budget=180000`);
- informa páginas e quantas páginas ainda têm código Mermaid cru.

Se houver Mermaid quebrado, corrija a sintaxe no `.md`: rótulos com parênteses ou aspas viram `A["texto (x)"]`. Envie os PDFs ao usuário com SendUserFile. **Pronto quando** cada tema tem PDF e o número de páginas com Mermaid cru é 0.

## Fase 4: resumão visual para celular

Base: `templates/resumao_exemplo_abdi.html`, uma página única, offline, sem dependências. Estrutura e regras em `references/resumao-simulado.md`:
- barras de peso de cada matéria;
- nav fixa: Cronograma, Simulados, Flashcards, temas;
- cerca de 8 flashcards por tema (localStorage);
- uma seção por tema com mapa visual, "decore isto", macetes, pegadinhas e botão "Fazer o simulado".

Extraia o conteúdo dos `.md` (resumo, macetes, pegadinhas). Não invente. Tema claro: `--bg:#fff; --sky:#0b5fa8; --ink:#0a2540; --pink:#d92a62`. **Troque todas as chaves de localStorage** (`abdiCards1`, `abdiSim1`, `abdiCrono1`) por chaves do novo concurso.

## Fase 5: simulados com explicação por alternativa

1. Monte o `sim.json` (formato em `references/resumao-simulado.md`) com cerca de 30 questões por matéria, tiradas das baterias dos capítulos. Em questões que dependem de texto, use `t` apontando para `textos`.
2. Rode o Workflow `workflows/explicar-alternativas.js` com `args = {"sims":["t1","t2",...],"dir":"C:\\...\\Resumao_X"}`: um agente Sonnet por matéria grava `x_<id>.json`.
3. Rode `python -X utf8 scripts/merge_x.py <Resumao_X>`. O merge é por **posição**, porque nomes de questão podem se repetir.
4. Rode `python -X utf8 scripts/check_sim.py <Resumao_X>/sim.json`. **Pronto quando** mostrar 0 erros (x[a] começa com "Correta", as outras com "Errada").
5. Teste as questões de planilha e fórmula de verdade: no caso ABDI, `=MÉDIA(...;"")` daria #VALOR! e o enunciado teve de ser reescrito.

Na página, ao responder, cada alternativa ganha uma faixa verde "✔ Certa: …" ou rosa "✘ Errada: …", e o comentário completo do professor fica num `<details>`.

## Fase 6: cronograma diário até a prova

```
python -X utf8 scripts/cronograma.py <ROOT_MD> config_crono.json crono.json
python -X utf8 scripts/inject_cronograma.py <Resumao_X>/index.html crono.json "21/02/2027"
```
O `config_crono.json` tem início, data da prova, dias de reta final, nomes dos temas, `fila_A` (matérias de maior peso, divididas em partes) e `fila_B` (intercaladas).

Regras do cronograma:
- domingo é revisão da semana;
- reta final de cerca de 12 dias: uma matéria por dia com simulado, depois pontos fracos, simulado geral cronometrado, flashcards e véspera leve.

Se o script avisar que sobraram blocos, reduza as partes ou comece antes. Cada cartão diário tem checkbox (localStorage), barra de progresso, destaque de HOJE e botão "Ir para hoje". Teste no navegador: o número de cartões deve ser igual ao número de dias.

## Fase 7: publicar

- **GitHub** (só com o pedido do usuário; pergunte se o repositório é privado ou público):
  ```
  cd Resumao_X; git init; git add .; git config user.name "<login>"; git config user.email "<id>+<login>@users.noreply.github.com"
  git commit -m "Resumão X"; gh repo create <nome> --private --source . --push
  ```
- **GitHub Pages** só funciona em repositório **público** no plano grátis. Se for privado, explique e pergunte se pode tornar público (`gh repo edit --visibility public --accept-visibility-change-consequences`). Depois:
  ```
  gh api -X POST repos/<login>/<nome>/pages -f "source[branch]=main" -f "source[path]=/"
  gh api repos/<login>/<nome>/pages --jq .status   # espere "built"
  curl -s -o /dev/null -w "%{http_code}" https://<login>.github.io/<nome>/sim.json
  ```
- **Artifact do Claude** (se disponível): `publish_files` com index.html e sim.json. Nas atualizações, use `base_version`.
- Atualizações seguintes: commit e push no mesmo repositório e republique o mesmo artifact. Nunca crie outro.

## Checklist final antes de dizer "pronto"

- [ ] Todo item do edital está mapeado para um capítulo.
- [ ] `contar.py` sem capítulos curtos; total de palavras informado.
- [ ] PDFs sem Mermaid cru; páginas por tema informadas.
- [ ] `check_sim.py` com 0 erros.
- [ ] Cronograma com o número de dias correto e véspera no dia anterior à prova.
- [ ] Links testados (HTTP 200) e informados ao usuário.
- [ ] Diga claramente o que **não** foi verificado (por exemplo, "não testei no celular").
