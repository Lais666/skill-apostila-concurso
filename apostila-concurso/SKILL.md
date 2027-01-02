---
name: apostila-concurso
description: Cria material completo de estudo para concurso público ou processo seletivo brasileiro a partir do edital. Inclui plano de ensino, pesquisa profunda gravada em .md (RAG), apostila escrita por um "docente PhD" com questões no padrão da banca e gabarito comentado alternativa por alternativa, PDFs por tema, resumão visual para celular (off-white) com ~100 flashcards por matéria, simulados por matéria e por capítulo que explicam cada alternativa, prova simulada completa cronometrada no formato do edital (correção só ao entregar), cronograma diário com caixinhas até a prova e publicação no GitHub Pages. Use quando o usuário pedir apostila, material, resumo, simulado, questões ou cronograma para um concurso (FGV, Cebraspe, FCC, Vunesp, Cesgranrio etc.) ou enviar um edital.
---

# Apostila de concurso: método completo

Este é o método usado para produzir o material ABDI 2026 (FGV): 56 capítulos, cerca de 1,1 milhão de palavras, 2.955 páginas em PDF, 225 questões de simulado por matéria + 560 por capítulo + 3 provas simuladas completas (180), 740 flashcards e cronograma de 59 dias, tudo com explicação por alternativa e item do edital. Siga as fases **na ordem**. Cada fase tem um "pronto quando".

## Lições que o usuário ensinou (não repita os erros)

1. **Uma versão HTML/PDF feita "de uma vez" pelo agente principal foi rejeitada três vezes** (106, 162 e 174 páginas): rasa e pouco explicada. Material bom só sai com o pipeline **pesquisa → RAG .md → docente PhD escreve → revisor corrige**, um agente por capítulo.
2. O público é leigo total: o pedido foi explicar "como se o usuário não soubesse nada". Nenhum termo pode ficar sem definição, toda regra precisa de analogia e de exemplo resolvido.
3. Questões no padrão da banca, **sem linguagem adaptada** no enunciado. A linguagem simples fica no comentário.
4. **Toda questão é explicada alternativa por alternativa**: por que a certa é certa e qual é o erro exato de cada errada. Vale para apostila e simulado.
5. Não há limite de páginas. Meta: **7.000 palavras ou mais por capítulo** e **20 questões ou mais por capítulo**.
6. Tudo em `.md` primeiro (é a fonte de verdade). PDF, site e simulado são gerados a partir disso.
7. Diga a verdade sobre o que é "estilo da banca" e o que é questão oficial literal. Não afirme que uma questão é oficial sem fonte.
8. Tema claro no site (o usuário pediu), pensado para celular, mas **off-white neutro, sem branco puro e sem bege** (ela estuda à noite; o bege foi rejeitado como "cor de coco").
9. **Entregue o pacote completo de primeira.** No ABDI, cada item abaixo foi pedido depois, um por vez ("picado"). Na próxima vez, tudo isto já sai na primeira entrega, sem esperar pedido.
10. O aluno faz simulado **só do que já estudou**: simulado por capítulo é obrigatório; o simulado da matéria toda e a prova completa vêm depois.

## Pacote padrão: o que SEMPRE sai na primeira entrega

Sem o usuário precisar pedir, entregue tudo isto (cada item tem sua fase):

| # | Entrega | Fase |
|---|---|---|
| 1 | Plano de ensino + RAG `.md` + apostila (docente PhD + revisor, 1 pipeline por capítulo) | 1–2 |
| 2 | Caixa "🎯 O que o edital pede" no início de cada capítulo + selo 🎯 EDITAL nos títulos | 5d |
| 3 | Revisão por capítulo (regra, exemplo, pegadinha) no fim de cada capítulo | 5c |
| 4 | PDFs por tema, com caixa do edital e revisão | 3 |
| 5 | Resumão para celular, off-white, nav com **📝 Prova simulada** em destaque | 4 |
| 6 | Mapas mentais com frase em cada item | 5b |
| 7 | Flashcards: **cerca de 100 por matéria**, cada um com o item do edital | 5f |
| 8 | Simulado por matéria com explicação de cada alternativa e item do edital | 5 |
| 9 | **Simulado por capítulo: 10 questões por capítulo** (Matéria → Capítulo → "Matéria toda") | 5e |
| 10 | **Prova simulada completa** em página separada (`prova.html`): formato exato do edital, cronômetro, correção só ao entregar | 5g |
| 11 | Cronograma diário até a véspera: minutos por tarefa, questões a fazer, linha 🎯 do edital, revisão de 10 min e simulado do capítulo (15 min) no fim de cada capítulo | 6 |
| 12 | GitHub Pages + artifact, testados no tamanho de celular (375 px) | 7 |

Rode os workflows independentes em paralelo (flashcards, simulado por capítulo e prova simulada só dependem da apostila pronta e de `edital_temas.json`). No fim, mande um resumo único com links e o que não foi verificado.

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

**Antes do PDF, monte o gabarito completo:** `python -X utf8 scripts/gabarito_completo.py <ROOT_MD>/temas`. Cada resposta do gabarito comentado repete a questão inteira, com as alternativas uma por linha e a certa marcada com ✅, e só depois vem o comentário. Assim o aluno não precisa voltar à bateria (pedido do usuário). Na bateria, cada alternativa também fica na sua própria linha.

**Antes do PDF, divida os mapas mentais:** `python -X utf8 scripts/dividir_mapas.py <ROOT_MD>/temas`. Mapa mental com mais de cerca de 13 itens sai com caixas umas em cima das outras no PDF (o usuário reclamou do Cap. 2 de TI). O script deixa a visão geral só com os ramos principais e cria um mapa pequeno por ramo, sub-ramo e parte. Confira visualmente 2 ou 3 páginas de mapa (renderize com `pypdfium2`) antes de entregar.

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
- flashcards: cerca de 100 por matéria já na primeira entrega (ver "Flashcards em massa", fase 5f), com o item do edital (localStorage);
- uma seção por tema com pontos importantes por capítulo (fase 5c), macetes, mapas mentais (fase 5b) e botão "Fazer o simulado". Não use tabela genérica "Assunto / O essencial": o usuário achou vaga.

Extraia o conteúdo dos `.md` (resumo, macetes, pegadinhas). Não invente. Tema claro off-white (para ler à noite sem cansar a vista): `--bg:#f4f4f1; --bg2:#eaeae5; --card:#dfdfd8; cartões #fafaf8; --ink:#30302d; --soft:#5f5f5a; --sky:#2f5f8f; --pink:#d92a62`; bordas `#d5d5ce`; blocos de código `#30302d` sobre `#ececE7`. Nada de `#fff` como fundo. A nav começa com o link destacado `📝 Prova simulada` (para `prova.html`). **Troque todas as chaves de localStorage** (`abdiCards1`, `abdiSim1`, `abdiCrono1`) por chaves do novo concurso.

## Fase 5: simulados com explicação por alternativa

1. Monte o `sim.json` (formato em `references/resumao-simulado.md`) com cerca de 30 questões por matéria, tiradas das baterias dos capítulos. Em questões que dependem de texto, use `t` apontando para `textos`.
2. Rode o Workflow `workflows/explicar-alternativas.js` com `args = {"sims":["t1","t2",...],"dir":"C:\\...\\Resumao_X"}`: um agente Sonnet por matéria grava `x_<id>.json`.
3. Rode `python -X utf8 scripts/merge_x.py <Resumao_X>`. O merge é por **posição**, porque nomes de questão podem se repetir.
4. Rode `python -X utf8 scripts/check_sim.py <Resumao_X>/sim.json`. **Pronto quando** mostrar 0 erros (x[a] começa com "Correta", as outras com "Errada").
5. Código nas questões (programação, SQL, CSS): nunca numa linha só. Use `<pre><code>` com uma instrução por linha e recuo de 4 espaços (o template tem o CSS `#qarea pre`). Na apostila `.md`, alternativas com código viram bloco cercado ```` ```java ```` abaixo de "(A)".
6. Teste as questões de planilha e fórmula de verdade: no caso ABDI, `=MÉDIA(...;"")` daria #VALOR! e o enunciado teve de ser reescrito.

Na página, ao responder, cada alternativa ganha uma faixa verde "✔ Certa: …" ou rosa "✘ Errada: …", e o comentário completo do professor fica num `<details>`.

## Fase 5b: mapas mentais com frase em cada item

O usuário pediu mapas mentais para gravar os itens, com uma frase explicativa ao tocar em cada um. Use os `mindmap` do resumo de cada capítulo (a apostila já tem um por capítulo):
1. `python -X utf8 scripts/mapas_mentais.py extrair <ROOT_MD> <TRABALHO>`: gera `mm.json` (árvores) e `nodes_t{N}.json` (id, capítulo e caminho "raiz > ramo > item"). Remove marcadores do Mermaid, como `((...))`, `[...]` e `::icon()`. No caso ABDI foram 56 mapas e 2.859 itens.
2. Workflow `workflows/frases-mapas-mentais.js` com `args={"dir":"<TRABALHO>","md":"<ROOT_MD>\\temas","temas":["t1",...],"banca":"FGV"}`: um agente Sonnet por tema e metade dos capítulos (14 agentes, cerca de 4 min). Cada agente escreve uma frase de 12 a 35 palavras por item, conferida no capítulo, e grava `desc_t{N}_{1|5}.json`. A soma de "gravadas" tem de bater com o total de itens.
3. `python -X utf8 scripts/mapas_mentais.py inserir <TRABALHO> <Resumao_X>/index.html`: o resultado precisa mostrar **0 itens sem frase**. O template já tem o CSS e o JS.

Como fica na página: dentro de cada tema, depois dos Macetes, aparece "🧠 Mapas mentais".
- Há botões Cap. 1 a 8 numa fileira que rola para o lado e a raiz fica no centro, com a frase do capítulo.
- Cada ramo é um cartão colorido (no celular, um embaixo do outro) e os subitens aparecem em escadinha.
- Ao tocar num item ou num título de ramo, abre um quadro amarelo com a frase.
- No **modo memória**, os itens ficam borrados: o 1º toque revela o item e o 2º mostra a frase.

Teste no navegador com viewport de 375 px. `document.documentElement.scrollWidth` deve ser igual a `innerWidth`, para nada vazar para os lados.

## Fase 5c: pontos importantes por capítulo (revisão em formato de mapa)

O usuário rejeitou uma revisão em tabela "Assunto / O essencial" por ser **vaga**. O padrão certo é **por capítulo, em formato de mapa mental, com explicação breve e exemplo** em cada ponto.
1. Workflow `workflows/revisao-por-capitulo.js` com `args={"dir":"<TRABALHO>","md":"<ROOT_MD>\\temas","temas":[1,...,7],"banca":"FGV"}`: 14 agentes Sonnet, cerca de 3 min. Para cada capítulo, cada agente grava `centro` (ideia central em até 6 palavras) e de 6 a 9 `pontos`. Cada ponto tem:
   - `t`: nome do ramo;
   - `e`: a regra em 1 ou 2 frases concretas, com número, artigo ou critério;
   - `x`: um exemplo;
   - `p`: a pegadinha da banca.

   No caso ABDI foram 502 pontos.
2. `python -X utf8 scripts/revisao_capitulos.py <TRABALHO> <Resumao_X>/index.html`: valida e insere. O resultado precisa ter **0 avisos**.
3. **Nos PDFs também:** `python -X utf8 scripts/revisao_no_md.py <TRABALHO> <ROOT_MD> FGV` acrescenta, no fim de cada `Cap_NN.md`, a seção "📌 Revisão por capítulo: pontos importantes" (ideia central + `### k. ramo`, regra, `> Exemplo` e `> ⚠️ Pegadinha`). É idempotente (marcador `<!-- REVISAO-CAPITULO -->`). Depois regere os PDFs (fase 3) e confira com `pypdf` que cada PDF tem uma seção de revisão por capítulo (ABDI: 8 por tema, 56 no total) e 0 páginas de Mermaid cru.

Na página, no topo de cada tema, aparece "📌 Pontos importantes por capítulo".
- Botões Cap. 1 a 8 e o centro escuro com a ideia do capítulo.
- Cartões numerados e coloridos com a regra, "Exemplo:" e "⚠️ Pegadinha FGV:".
- **Modo memória**: borra a explicação; você tenta explicar a partir do título e toca para conferir.
- Ordem dentro do tema: Pontos importantes → Macetes → Mapas mentais (com frase por item) → botão do simulado.

## Fase 5d: destaque do que o edital pede (modo "sem tempo")

O usuário pediu que **exatamente o que o edital pede** fique em destaque, para ir só ao essencial se faltar tempo.
1. Separe o texto literal do conteúdo programático por tema em `edital_temas.json` (`{"1":"texto...","2":"..."}`), copiado do anexo do edital.
2. Workflow `workflows/destaque-edital.js` com `args={"dir":"<TRABALHO>","md":"<ROOT_MD>\\temas","edital":"<TRABALHO>\\edital_temas.json","banca":"FGV"}`: 14 agentes Sonnet, cerca de 3 min. Cada capítulo recebe `edital` (itens literais com numeração), `essencial` (5 a 10 tópicos `{t,e,item}`), `secoes` (títulos exatos das seções essenciais) e `fora` (o que pode pular). Todas as seções têm de existir no arquivo (`nao_encontradas` = 0).
3. `python -X utf8 scripts/destaque_edital.py <TRABALHO> <ROOT_MD> <Resumao_X>/index.html`:
   - no `.md`, logo após o título, a caixa "🎯 O que o edital pede neste capítulo" (itens literais + "Se faltar tempo, estude só isto" + o que pode pular);
   - o selo " · 🎯 EDITAL" no fim de cada título essencial;
   - no resumão, os campos `ed`/`es` em cada capítulo do `RV`, mostrados numa caixa amarela acima dos cartões (o template já tem CSS e JS).
   É idempotente. Precisa terminar sem avisos.
5. **Nos simulados:** gere `simq_{id}.json` (n, s, o, a de cada questão), rode `workflows/edital-nos-simulados.js` com `args={"dir":"<TRABALHO>","edital":"<TRABALHO>\\edital_temas.json"}` (1 agente Sonnet por matéria, menos de 1 min) e depois `python -X utf8 scripts/edital_no_simulado.py <TRABALHO> <Resumao_X>/sim.json`. Cada questão ganha `"ed":{"i","t"}`; o template mostra "🎯 Edital, item X" acima do enunciado e, no resultado, "Itens do edital para revisar" com o número de erros por item. Confira com `check_sim.py` (0 erros) e 0 avisos.
6. **Nos flashcards:** `python -X utf8 scripts/edital_nos_flashcards.py extrair <index.html> <TRABALHO>/cards.json`; um agente Sonnet grava `carded.json` (`[{"k","i","t"}]`, um por ficha, na ordem); depois `... inserir <index.html> <TRABALHO>/carded.json`. Cada ficha vira `['Cat','Pergunta','Resposta',['item','texto']]`, sem mudar a ordem (o progresso "Sabia" fica salvo pelo índice), e a frente da ficha mostra "🎯 Edital, item X".

**Fase 5f · Flashcards em massa (~100 por matéria, padrão da primeira entrega).** Passos:
1. `python -X utf8 scripts/flashcards_em_massa.py existentes <index.html> <TRABALHO>/exist.json` (perguntas que já existem, por categoria).
2. Rode `workflows/flashcards-100.js` com `args` = `{root, trabalho, banca, concurso, n:100, temas:[{n, cat}]}`: um agente Sonnet por tema lê o edital literal (`edital_temas.json`) e os capítulos (caixa 🎯 e seções 🎯 EDITAL) e devolve os cards com `cat, q, a, item, texto`. Em tema com duas categorias (ex.: Licitações/Convênios), diga no `cat` qual usar para cada parte.
3. Copie o `journal.jsonl` do run para `<TRABALHO>` (caminhos longos quebram o Python no Windows) e rode `python -X utf8 scripts/flashcards_em_massa.py inserir <index.html> <TRABALHO>/journal.jsonl CAT1,CAT2,...`. Ele tira repetidos e inválidos e acrescenta no **fim** do array `C`, sem mudar o progresso salvo.
4. `node --check` no script da página, abra a aba Flashcards e confira o total "0 de N"; publique site e artifact. Avise que os cards foram feitos por agentes e que o aluno pode comentar os que achar errados.
7. **No cronograma:** ver fase 6.
8. Regere os PDFs (fase 3) e confira com `pypdf` 1 caixa "O que o edital pede neste" por capítulo. ABDI: 56 caixas, 632 seções com selo.

## Fase 5e: simulado por capítulo (padrão)

O aluno não estudou tudo ainda, então precisa testar **só o capítulo que acabou de estudar**.
1. Rode `workflows/simulado-por-capitulo.js` com `args = {root, trabalho, banca, concurso, n:10, caps:8, materias:{"1":"Língua Portuguesa", ..., "7":"Desenvolvimento de TI"}}`. São 2 agentes Sonnet por matéria (capítulos 1–4 e 5–8); cada um lê o capítulo e escreve 10 questões no padrão da banca, com `x` (explicação de cada alternativa) e `ed` (item do edital). ABDI: 14 agentes, 560 questões, cerca de 1h20.
2. Copie o `journal.jsonl` do run para `<TRABALHO>` e rode `python -X utf8 scripts/simulado_por_capitulo.py <TRABALHO>/journal.jsonl <Resumao_X>/sim.json`. Ele valida e grava `sims[k].caps = [{c, n, q}]`. **Pronto quando** mostrar 0 problemas e a posição da correta equilibrada entre A–E.
3. O template já tem a tela: toque na matéria → lista de capítulos (título, 10 questões, recorde) → "Matéria toda" no fim. Recorde salvo por capítulo (`t7c4`). O botão "Fazer o simulado" de cada tema abre a lista de capítulos daquela matéria.

## Fase 5g: prova simulada completa (padrão, página separada)

Página `prova.html` + `prova.json`, sem mexer no resumão (só um link na nav). Base: `templates/prova_exemplo_abdi.html`.
1. Leia no edital: número de questões por disciplina, valor de cada uma, áreas, pontuação mínima, regra de "não zerar área", duração e tempo mínimo de permanência. ABDI: 60 questões (CG 20 × 0,3: Port 8, Lóg 6, Info 6; CI 20 × 0,3: SSA 4, Lei/Estatuto 4, Licitações e convênios 8, Ética 4; CE 20 × 0,65), 25 pontos, mínimo 12,5, não zerar área, 3h30, sair só após 2h.
2. Ajuste no topo do script de `prova.html`: `DUR` (duração), `MIN` (tempo mínimo), `AREAS` (área, valor, disciplinas e quantidades), a nota mínima (12.5) e as chaves de localStorage (`abdiProva1`, `abdiProvaHist1`).
3. Rode `workflows/provas-simuladas.js` com `args = {root, trabalho, banca, concurso, prova_ref:'<prova real da banca .txt>', jobs:[...]}`: um escritor + um revisor (que resolve cada questão de novo) por matéria; matéria de 20 questões ganha um job por prova; Português pede um texto-base inédito por prova. ABDI: 3 provas (nível real, mais casos práticos, difícil), 18 agentes, cerca de 8 min.
4. `python -X utf8 scripts/montar_prova.py <TRABALHO>/journal.jsonl templates/config_prova_abdi.json <Resumao_X>/prova.json` (adapte o config: ordem da prova real e nomes iguais a `AREAS`). **Pronto quando** cada prova tiver o total exato e "problemas nenhum".
5. A página faz: escolha da prova, cronômetro com entrega automática, trocar resposta, "revisar depois", mapa de questões, progresso salvo ao fechar a página, **nenhuma correção durante a prova**. Ao entregar: nota, aprovado/não (mínimo e área zerada), tabela por área e disciplina, matérias para estudar primeiro, gabarito comentado com filtro (erradas e em branco / todas / marcadas) e histórico.
6. Teste em 375 px: começar, recarregar e continuar, responder, entregar, abrir o gabarito. Apague o localStorage do teste.

## Fase 6: cronograma diário até a prova

Cada tarefa leva o tempo em minutos (⏱ 75 min · ...) e **quais questões fazer**, por exemplo "Questões 1 a 10 do Cap. 2". O cartão também mostra o total do dia.
- Matérias de maior peso divididas em 3 partes: a 1ª é só leitura, a 2ª tem as questões 1 a 10 e a 3ª vai da 11 até a última.
- Demais matérias: questões 1 a 15 no dia; da 16 até a última no domingo, só nos capítulos com 5 erros ou mais.
- Reta final: simulado com o número de questões × 3 min.
- **Revisão por capítulo (fase 5c) no cronograma:** no último dia de cada capítulo (parte 3/3 nas matérias divididas em 3, parte 2/2 nas divididas em 2, o próprio dia nas demais) acrescente "⏱ 10 min · Revisão por capítulo no fim do Cap. X (PDF): leia o título de cada ponto, explique em voz alta e confira" e some 10 min ao total do dia. ABDI: 56 tarefas, cerca de 9h20 a mais, e dia mais cheio de 3h30.
- **Destaque do edital (fase 5d) no cronograma:** no primeiro dia de cada capítulo, logo abaixo da tarefa de leitura, entra uma linha "🎯 Edital: itens 5.5, 5.6, 5.7. Sem tempo? Estude só a caixa \"🎯 O que o edital pede\" e as seções com selo 🎯 EDITAL", tirada dos `ed_t*.json`, sem somar minutos. O template pinta de amarelo (classe `ced`) toda tarefa que começa com 🎯.
- **Limite de horas por dia e práticas (padrão já na primeira entrega):** pergunte quantas horas por dia o usuário tem (ABDI: no máximo 3h = 180 min) e coloque no próprio cronograma as aulas do Código do zero, com link, junto do capítulo do mesmo assunto. Para refazer um cronograma em uso: `python -X utf8 scripts/encaixar_praticas.py <index.html> <data de hoje> 180` (ajuste `PLANO`; rode uma vez só, sobre o original). Dias passados ficam idênticos e nenhum capítulo sai: encurta a leitura (só 🎯 EDITAL), faz 10 questões no dia e deixa o resto para o domingo.
- **Simulado do capítulo (fase 5e) no cronograma:** logo depois da revisão de 10 min de cada capítulo entra "⏱ 15 min · Simulado do Cap. X de M no site (10 questões): Simulados › M › Cap. X" (+15 min no dia); nos domingos, "Simulados por capítulo no site: refaça os capítulos da semana em que tirou menos de 70%". Script: `python -X utf8 scripts/crono_simcap.py <index.html> TI <primeira data>` (idempotente). ABDI: dias de estudo de 3h30 a 4h.
- Na reta final, inclua as provas simuladas completas (fase 5g) em dias separados, cronometradas.
- **Ao alterar um cronograma que já está no ar:** mantenha as mesmas datas (as caixinhas marcadas ficam salvas no `localStorage` pela data). Troque só o array dentro do `index.html` e confira que a lista de datas antiga e a nova são iguais antes de gravar.

Modelo pronto: `scripts/exemplo_cronograma_abdi_minutos.py`, que gera `[data, tipo, tarefas, minutos]`. O template já mostra o tag "⏱ Xh no dia".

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
- **Artifact do Claude** (se disponível): `publish_files` com index.html, sim.json, prova.html e prova.json. Nas atualizações, use `base_version`.
- Atualizações seguintes: commit e push no mesmo repositório e republique o mesmo artifact. Nunca crie outro.

## Checklist final antes de dizer "pronto"

- [ ] Todo item do edital está mapeado para um capítulo.
- [ ] `contar.py` sem capítulos curtos; total de palavras informado.
- [ ] PDFs sem Mermaid cru; páginas por tema informadas.
- [ ] Área "📚 Apostilas em PDF" no resumão (seção `#pdfs` antes do cronograma, link no menu): um cartão por tema com ícone e cor, páginas, tamanho, capítulos em `<details>`, botões Abrir e Baixar. Os PDFs vão para `pdf/` no repositório do GitHub Pages (cada um < 100 MB). No artifact não há download: não envie os PDFs para lá; um script troca os links pelos do GitHub Pages quando a página não está em github.io.
- [ ] Mapa mental da apostila: UMA página por capítulo, em bloco ```mapa (centro, `# ramo | item do edital`, `- palavra: explicação`), desenhado por `scripts/mapa_visual.py` dentro do `md2pdf.py`. 5 ou 6 ramos, 3 a 5 itens, explicação de até 70 caracteres. NUNCA usar `mindmap` do Mermaid (sobrepõe, fica sem explicação e o usuário reprovou).
- [ ] Os mesmos mapas no resumão: `scripts/mapas_site.py <ROOT_MD> <site>` gera `mapas.js` a partir dos blocos ```mapa (celular: ramos empilhados ligados por uma linha; tela larga: centro com ramos dos dois lados; modo memória esconde as explicações). Substitui `mapas_mentais.py`.
- [ ] Bateria 100% no edital: `scripts/bateria_extrair.py` → `workflows/bateria-no-edital.js` (confere cada questão, troca as fora do edital ou repetidas mantendo número e letra, segundo revisor) → `scripts/bateria_edital.py` (sem `--gravar` primeiro, para ver os avisos). Cada questão leva o selo "🎯 Edital: item X". Já escreva a bateria assim desde a primeira versão, com pelo menos 3 questões por item.
- [ ] Tempo no caderno de erros (`scripts/tempo_erros.py`, depois de `tempo_por_questao.py`). Ao trocar os PDFs, mude também o nome do cache `abdi-pdf-vN` no `sw.js` e no `index.html`, senão quem guardou offline fica com a versão velha.
- [ ] Tempo por questão (`scripts/tempo_por_questao.py <pasta do site>`): relógio em cada questão do simulado e da prova (pausa fora da tela; verde até a meta, amarelo até o máximo, vermelho depois), ritmo no resultado e no painel (`abdiTempo1`), projeção da prova inteira. Ajuste máximo = duração ÷ nº de questões e meta = ~85% disso (ABDI: 3:30 e 3:00) e `QN` (questões por matéria). Começar e avançar no simulado deve rolar até a questão, não até o topo da seção.
- [ ] App instalável e offline (PWA), modelos em `templates/pwa/`: `manifest.webmanifest` + ícones (gerar com PIL, 192/512/maskable/apple-180), `sw.js` (pré-cache de index, prova, JSONs e JS; rede primeiro com cache de reserva; PDFs num cache próprio sob demanda; troque VER a cada publicação), `<link rel="manifest">` e metas no `<head>` das duas páginas, registro do SW só em github.io/localhost (no artifact não funciona). No Hoje: aviso "📴 Sem internet" e cartão Instalar (Android: beforeinstallprompt; iPhone: instrução do Safari). Nos PDFs: botão "📥 Guardar as 7 apostilas". O navegador embutido do app bloqueia SW: teste com `node scripts/testar_offline.mjs <pasta-perfil-temporária>` (Edge headless via CDP, liga/desliga a rede).
- [ ] Conteúdo proporcional ao peso: a matéria que vale mais (ABDI: TI, 13 de 25 pts) recebe ~45 fichas por capítulo (~350) e 25 questões por capítulo; as outras ficam com ~100 fichas e **20 questões por capítulo** (já na primeira entrega). Gerar com `workflows/materia-principal-reforco.js` (ajuste ADD por capítulo = meta − existentes; gabaritos já balanceados) e inserir com `scripts/inserir_reforco.py`. Simulado por capítulo sorteia 10 do banco a cada vez, priorizando as questões menos vistas (`abdiSeen1`).
- [ ] "🐣 Código do zero" (quando o edital cobra programação; padrão já na primeira entrega): copie `templates/codigo/` (`codigo.html`, `motor.js`, `aulas.js`, `motor_sql.js`, `aulas_bd.js`, `aulas_rs.js`, `aulas_es.js`, `aulas_api.js`, `aulas_rec.js`, `aulas_java.js`, `aulas_web.js`) para o site, ponha os 11 no `CORE` do `sw.js`, um link no menu, um cartão no Hoje e um link na explicação das questões com `<pre>` que o aluno errar. `motor.js` executa pseudocódigo em português (se faltar algum "fim-...", entende os blocos pelo recuo, como as bancas imprimem), narra cada passo e mostra o mesmo programa em português comum, Java e Python; por isso números e respostas saem da execução, nunca escritos à mão. São 174 aulas: em `aulas_web.js`, 9 de PHP, 11 de JavaScript e 6 de Node.js; rode `scripts/conferir_js.cjs <site>`, que executa cada código de JavaScript e Node de verdade (os de PHP só são executados se houver PHP na máquina: confira à mão e avise); o aviso "undefined" do `testar_codigo.js` nas aulas i1, i3 e i7 é normal, pois é a resposta certa do JavaScript; em `aulas_java.js`, mais 12 de Java (tipos, switch, passagem por valor, String, matriz, Integer, ArrayList, Set e Map, Stream, exceções, JVM) e 12 de objetos (construtores, acesso, regra dos dois passos, ocultação, conversão, interface, sealed, equals e record, relações UML, SOLID, lista polimórfica); depois de mexer em código Java, rode `scripts/conferir_java.cjs`, que compila e executa todos os códigos no Java de verdade (serve o `jbr/bin` que vem no PyCharm ou IntelliJ); em `aulas_rec.js`, 17 de recursão (parada e passo, escrever antes e depois da chamada, duas chamadas, Fibonacci, MDC, vetor, busca binária, Hanói, estouro de pilha), com uma folha por chamada na tela; compare a saída com o Python gerado; em `aulas_api.js`, 14 de APIs, JSON e XML (REST, SOAP, leitura e erros de JSON e XML, desenvolver e consumir API, JWT, CORS, OWASP API); confira JSON, XML e origens com um interpretador de verdade, nunca a olho; em `aulas_es.js`, 23 de engenharia de software (processos, requisitos, UML, arquitetura, padrões, testes) e Scrum, Kanban, Git e CI/CD, no mesmo formato de `aulas_rs.js`; em `aulas.js`, pseudocódigo, ordenação (bubble, insertion, selection, merge, quick), Java e objetos; em `aulas_bd.js`, 17 de SQL e banco (chaves, modelagem, consultas, NULL, junções, subconsultas, normalização, transações, índices); em `aulas_rs.js`, 21 de redes e segurança, cada uma com o item do edital no campo `ed`, passos com botões e questões sorteadas de um banco (`cl`, `qf`, `gera`). **Antes de escrever, leia o edital do cargo**: no da ABDI, OSI, sub-redes e VLAN eram de outro cargo e ficaram de fora. `motor_sql.js` executa o SELECT na ordem real (FROM, JOIN, WHERE, GROUP BY, HAVING, SELECT, ORDER BY) e mostra as linhas entrando e saindo. O nome de cada algoritmo tem de aparecer no Hoje e no título do assunto: o usuário não achou a ordenação quando ela estava só no fim da lista. Cada aula tem: analogia, o que olhar, código andando com caixinhas, modo "Quero responder antes" e treino com números novos. Nas aulas de Java e objetos os passos são escritos à mão: confira cada saída. Progresso em `abdiCod1`. Teste: rode cada `src()` centenas de vezes no Node (0 erros), compare as passagens do atalho com as do motor e percorra todas as aulas a 375 px com `scripts/testar_codigo.js`; para o SQL, `node scripts/conferir_sql_gerar.cjs <pasta do site> saida.json` e depois `python scripts/conferir_sql_sqlite.py saida.json` (0 diferenças em relação ao SQLite). Ao mudar o número de aulas, atualize o total no cartão do Hoje.
- [ ] Mais questões nas outras matérias: monte um JSON por capítulo (itens do edital + questões existentes), rode `workflows/mais-questoes.js` (ajuste S, MD, MAT e DICA; 1 gerador e 1 revisor a cada 2 capítulos; o revisor resolve sem olhar o gabarito) e insira com `scripts/inserir_questoes_caps.py <resultado> <sim.json>` (primeiro sem `--gravar`: leia as corrigidas e os PROBLEMAS). ABDI: +480, 9 corrigidas.
- [ ] Simulados, três cuidados: a contagem de questões vistas (`abdiSeen1`) usa matéria + número (`t5C1.3`); `x` é texto puro (sem tags nem `&lt;`), enquanto `s`, `o` e `e` são HTML (escreva `&lt;` para mostrar `<`); `overflow-wrap:anywhere` nas alternativas. Abra TODAS as questões a 375 px e confira largura, alternativa vazia e código à mostra.
- [ ] Conferência final do conteúdo (obrigatória antes de entregar): `workflows/conferir-conteudo.js` divide fichas+explicações (lotes de 40) e questões de simulados e provas (lotes de 20); um revisor acha erros com fonte e correção pronta, e um segundo revisor cético confirma cada um antes de aplicar. Depois procure o mesmo erro na apostila (.md), em `revisao.js`/`mapas.js` e regere o PDF do tema. Cuidado com normas que mudaram (ex.: Estatuto ABDI 2024 × 2021): o rag mais recente vale.
- [ ] Usabilidade no celular e no notebook (padrão já na primeira entrega; `templates/resumao_exemplo_abdi.html` já vem assim; para um site antigo rode uma vez `python -X utf8 scripts/usabilidade.py <site>`): no celular, barra fixa embaixo (Hoje, Fichas, Simulados, Código, Menu); a partir de 1000 px, menu lateral fixo com tudo à vista e a seção atual marcada; nunca menu com rolagem para o lado. Hoje começa pelas tarefas, cada uma com caixinha e botão que abre o lugar certo. Cronograma recolhido por semana, só o dia de hoje aberto. Botão Próxima sempre visível com "Acertou/Errou". Teclado: A a E, Enter, espaço, setas. O que foi feito tem uma fonte só (`window.abdiDia`): dois scripts com cópias próprias do localStorage apagavam marcas. Confirmar com dois toques, não com `confirm()`. Teste em 320, 375, 1024 e 1366 px.
- [ ] Ordem das seções (uso diário): Hoje → Flashcards → Caderno de erros → Simulados → Cronograma → Painel → Apostilas PDF → matérias. Menu na mesma ordem, com a Prova simulada depois de Simulados. O gráfico de pesos do topo fica fechado num `<details>` para o Hoje aparecer na primeira tela. Como Flashcards e Simulados ficam no alto, `flash.json` carrega no primeiro toque na ficha (`loadEX`) e `sim.json` só 200px antes da seção.
- [ ] Carregamento leve: o `index.html` não passa de ~300 KB. Os mapas mentais (`mapas.js`) e a revisão por capítulo (`revisao.js`) ficam em arquivos próprios, carregados por `window.abdiLazy` (IntersectionObserver, 1500px antes de `#temas`, ou ao abrir um link `#tN`, rolando de novo até o alvo depois de carregar). `sim.json` e `flash.json` só são buscados perto das seções Simulados e Flashcards, ou quando o Hoje/caderno/tema pedem (`loadD()`). Ao abrir a página, nenhum JSON/JS pesado é baixado. No artifact, envie também `mapas.js` e `revisao.js`.
- [ ] "📊 Painel de desempenho" (logo após o Hoje): simulados e prova gravam acertos por matéria em `abdiStats1` (nomes normalizados com `abdiNorm`); 4 números (acerto geral, melhor nota, caderno, dominadas), "🎯 Onde focar agora" = peso da matéria na prova × (erro + capítulos sem simulado + erros pendentes), uma barra por matéria (acerto, capítulos feitos, flashcards dominados) e gráfico das últimas provas com a linha de aprovação. Patch: `scripts/painel_backup.py` (roda depois de `hoje_erros_revisao.py`; ajuste os pesos em MAT).
- [ ] "💾 Backup" dentro do painel: salvar arquivo .json, copiar texto, restaurar de arquivo ou colando (todas as chaves `abdi*` do localStorage; pede confirmação). No artifact o download não funciona: use copiar/colar.
- [ ] Tela "☀️ Hoje" no topo do resumão (primeira seção): dia da semana, dias para a prova, 3 cartões (🃏 fichas que vencem hoje, 🩹 questões no caderno de erros, 📝 prova simulada), tarefas do dia do cronograma com botão "Fazer ➜" nos simulados de capítulo e caixa para marcar o dia (mesmo localStorage do cronograma).
- [ ] "🩹 Caderno de erros" (`abdiErros1`): simulados e prova simulada gravam cada questão errada ou em branco (questão inteira); refazer por matéria; sai do caderno com 2 acertos seguidos.
- [ ] Revisão espaçada por dias nos flashcards: Sabia → volta em 1, 3, 7, 15, 30 dias; Errei → reaparece na sessão e volta amanhã; cada dia mostra primeiro as que vencem e depois as novas na ordem da apostila. Patch: `scripts/hoje_erros_revisao.py` (roda depois de `flashcards_interativos.py`).
- [ ] Flashcards interativos (padrão, já na primeira entrega): ficha vira em 3D; botão "Mostrar resposta"; depois Errei / Sabia / 🦠 Explica; 4 níveis (Nova, Aprendendo, Quase lá, Dominada; 3 acertos = dominada; errou volta a Nova e reaparece 3 fichas depois); barra colorida por nível, 🔥 sequência, 📅 revisadas hoje, confete a cada 10 acertos; atalhos espaço/1/2. Ao errar abre a "explicação de ameba" vinda de `flash.json` (gerado por `workflows/flashcards-ameba.js`, lotes de 50 cards): emoji + analogia, esquema visual em pares, passo a passo revelado um por vez, exemplo real, pegadinha da banca e macete. Tudo focado no item do edital do card. Tela: `scripts/flashcards_interativos.py`. Atenção: regras `display:flex` anulam `hidden`; inclua `[hidden]{display:none}`, e empilhe as faces com `display:grid` (não `position:absolute`) para a ficha crescer com o texto.
- [ ] Flashcards na ordem da apostila (matéria → capítulo), sem embaralhar, com o capítulo na etiqueta e um filtro por capítulo (cada card tem o número do capítulo em `CAPN`). O aluno estuda em ordem e não quer ver card de assunto que ainda não estudou.
- [ ] `gabarito_completo.py` rodado: toda resposta do gabarito tem "📄 A questão" e "← resposta certa".
- [ ] `dividir_mapas.py` rodado: nenhum mapa mental com mais de 13 itens; páginas de mapa conferidas em imagem.
- [ ] `check_sim.py` com 0 erros.
- [ ] `revisao_capitulos.py` com 0 avisos.
- [ ] `destaque_edital.py` sem avisos; caixa do edital em todo capítulo do PDF e do resumão.
- [ ] `revisao_no_md.py` rodado e PDFs regerados com a revisão no fim de cada capítulo.
- [ ] `mapas_mentais.py inserir` com 0 itens sem frase; mapas testados em 375 px.
- [ ] Cronograma com o número de dias correto e véspera no dia anterior à prova.
- [ ] Flashcards em massa (se pedidos): novos só no fim do array `C`, sem repetidos, total conferido na aba Flashcards.
- [ ] Pacote padrão completo (tabela no início): nada ficou para "se pedir".
- [ ] `simulado_por_capitulo.py` com 0 problemas; todo capítulo com 10 questões; tela Matéria → Capítulo testada.
- [ ] `montar_prova.py` com "problemas nenhum"; prova testada do início ao resultado em 375 px.
- [ ] Cronograma com o simulado do capítulo no fim de cada capítulo.
- [ ] Fundo off-white (sem `#fff` como fundo).
- [ ] Links testados (HTTP 200) e informados ao usuário.
- [ ] Diga claramente o que **não** foi verificado (por exemplo, "não testei no celular").
