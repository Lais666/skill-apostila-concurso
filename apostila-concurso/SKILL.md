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
- cerca de 8 flashcards por tema (localStorage); depois, se o aluno pedir mais, cerca de 100 por matéria (ver "Flashcards em massa");
- uma seção por tema com pontos importantes por capítulo (fase 5c), macetes, mapas mentais (fase 5b) e botão "Fazer o simulado". Não use tabela genérica "Assunto / O essencial": o usuário achou vaga.

Extraia o conteúdo dos `.md` (resumo, macetes, pegadinhas). Não invente. Tema claro: `--bg:#fff; --sky:#0b5fa8; --ink:#0a2540; --pink:#d92a62`. **Troque todas as chaves de localStorage** (`abdiCards1`, `abdiSim1`, `abdiCrono1`) por chaves do novo concurso.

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

**Flashcards em massa (~100 por matéria).** Quando o aluno pedir mais flashcards:
1. `python -X utf8 scripts/flashcards_em_massa.py existentes <index.html> <TRABALHO>/exist.json` (perguntas que já existem, por categoria).
2. Rode `workflows/flashcards-100.js` com `args` = `{root, trabalho, banca, concurso, n:100, temas:[{n, cat}]}`: um agente Sonnet por tema lê o edital literal (`edital_temas.json`) e os capítulos (caixa 🎯 e seções 🎯 EDITAL) e devolve os cards com `cat, q, a, item, texto`. Em tema com duas categorias (ex.: Licitações/Convênios), diga no `cat` qual usar para cada parte.
3. Copie o `journal.jsonl` do run para `<TRABALHO>` (caminhos longos quebram o Python no Windows) e rode `python -X utf8 scripts/flashcards_em_massa.py inserir <index.html> <TRABALHO>/journal.jsonl CAT1,CAT2,...`. Ele tira repetidos e inválidos e acrescenta no **fim** do array `C`, sem mudar o progresso salvo.
4. `node --check` no script da página, abra a aba Flashcards e confira o total "0 de N"; publique site e artifact. Avise que os cards foram feitos por agentes e que o aluno pode comentar os que achar errados.
7. **No cronograma:** ver fase 6.
8. Regere os PDFs (fase 3) e confira com `pypdf` 1 caixa "O que o edital pede neste" por capítulo. ABDI: 56 caixas, 632 seções com selo.

## Fase 6: cronograma diário até a prova

Cada tarefa leva o tempo em minutos (⏱ 75 min · ...) e **quais questões fazer**, por exemplo "Questões 1 a 10 do Cap. 2". O cartão também mostra o total do dia.
- Matérias de maior peso divididas em 3 partes: a 1ª é só leitura, a 2ª tem as questões 1 a 10 e a 3ª vai da 11 até a última.
- Demais matérias: questões 1 a 15 no dia; da 16 até a última no domingo, só nos capítulos com 5 erros ou mais.
- Reta final: simulado com o número de questões × 3 min.
- **Revisão por capítulo (fase 5c) no cronograma:** no último dia de cada capítulo (parte 3/3 nas matérias divididas em 3, parte 2/2 nas divididas em 2, o próprio dia nas demais) acrescente "⏱ 10 min · Revisão por capítulo no fim do Cap. X (PDF): leia o título de cada ponto, explique em voz alta e confira" e some 10 min ao total do dia. ABDI: 56 tarefas, cerca de 9h20 a mais, e dia mais cheio de 3h30.
- **Destaque do edital (fase 5d) no cronograma:** no primeiro dia de cada capítulo, logo abaixo da tarefa de leitura, entra uma linha "🎯 Edital: itens 5.5, 5.6, 5.7. Sem tempo? Estude só a caixa \"🎯 O que o edital pede\" e as seções com selo 🎯 EDITAL", tirada dos `ed_t*.json`, sem somar minutos. O template pinta de amarelo (classe `ced`) toda tarefa que começa com 🎯.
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
- **Artifact do Claude** (se disponível): `publish_files` com index.html e sim.json. Nas atualizações, use `base_version`.
- Atualizações seguintes: commit e push no mesmo repositório e republique o mesmo artifact. Nunca crie outro.

## Checklist final antes de dizer "pronto"

- [ ] Todo item do edital está mapeado para um capítulo.
- [ ] `contar.py` sem capítulos curtos; total de palavras informado.
- [ ] PDFs sem Mermaid cru; páginas por tema informadas.
- [ ] `check_sim.py` com 0 erros.
- [ ] `revisao_capitulos.py` com 0 avisos.
- [ ] `destaque_edital.py` sem avisos; caixa do edital em todo capítulo do PDF e do resumão.
- [ ] `revisao_no_md.py` rodado e PDFs regerados com a revisão no fim de cada capítulo.
- [ ] `mapas_mentais.py inserir` com 0 itens sem frase; mapas testados em 375 px.
- [ ] Cronograma com o número de dias correto e véspera no dia anterior à prova.
- [ ] Flashcards em massa (se pedidos): novos só no fim do array `C`, sem repetidos, total conferido na aba Flashcards.
- [ ] Links testados (HTTP 200) e informados ao usuário.
- [ ] Diga claramente o que **não** foi verificado (por exemplo, "não testei no celular").
