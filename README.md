# 📚 Skill `apostila-concurso` para Claude Code

Skill que ensina o Claude a produzir, **sozinho e sempre com a mesma qualidade**, todo o material de estudo para um concurso público ou processo seletivo, a partir do edital:

| Entrega | O que é |
|---|---|
| Plano de ensino | Matérias, pesos, temas e capítulos, cada item do edital ligado a um capítulo |
| RAG em `.md` | Pesquisa profunda por capítulo: fontes oficiais, artigos de lei transcritos, questões reais e pegadinhas |
| Apostila em `.md` | Escrita por um "docente PhD": do zero, com analogias, figuras Mermaid, exemplos resolvidos, macetes, 20+ questões por capítulo e gabarito comentado **alternativa por alternativa** |
| PDFs por tema | A4, capa, diagramas renderizados (centenas de páginas por tema) |
| Resumão visual | Página única para celular, tema claro **off-white** (não cansa a vista à noite), com barras de peso, ~100 flashcards por matéria e mapas |
| Pontos importantes por capítulo | Revisão em formato de mapa: ideia central e 6 a 9 cartões, cada um com **a regra explicada, um exemplo e a pegadinha da banca**, mais modo memória |
| Mapas mentais | Um por capítulo, com ramos coloridos. Ao tocar em cada item aparece uma frase explicando o que ele é. O **modo memória** esconde os detalhes para você testar se lembra |
| Simulados | Por matéria **e por capítulo** (20 a 25 questões por capítulo, 10 sorteadas a cada vez, para fazer só o que já estudou); ao responder, cada alternativa mostra **✔ por que é certa** ou **✘ por que está errada** |
| Código do zero | Para editais com programação: executor de pseudocódigo passo a passo, ordenação (bubble, insertion, selection, merge, quick), recursão, Java, orientação a objetos, PHP, JavaScript, Node.js e SQL/banco de dados com as tabelas na tela, redes, segurança, engenharia de software, Scrum, Kanban, Git, APIs, JSON e XML (só itens do edital), com treino de números novos (`templates/codigo/`) |
| Prova simulada | Página separada com provas completas no **formato exato do edital** (ABDI: 60 questões, 3h30), cronômetro, mapa de questões, "revisar depois", **correção só ao entregar**: nota, aprovação, desempenho por área e gabarito comentado |
| Cronograma | Um cartão por dia até a véspera da prova, com **limite de horas por dia**, práticas do Código do zero com link, **tempo em minutos** de cada tarefa, **quais questões fazer** (ex.: 1 a 10), 10 min de revisão e 15 min de simulado do capítulo no último dia de cada capítulo, itens do edital de cada capítulo em destaque amarelo, caixinha para marcar e barra de progresso |
| Publicação | GitHub Pages + artifact do Claude |

> Caso real que originou a skill: ABDI 2026 (banca FGV, Analista de TI): 56 capítulos, cerca de 1,1 milhão de palavras, 2.955 páginas em PDF, 225 questões de simulado e cronograma de 59 dias. Site de exemplo: https://lais666.github.io/revisao_conhecimentos/

---

## Como funciona (visão geral)

> **Tudo sai na primeira entrega.** A skill tem um "pacote padrão" (tabela no início do `SKILL.md`): apostila, PDFs, resumão, mapas, ~100 flashcards por matéria, simulados por matéria e por capítulo, prova simulada completa e cronograma. Você não precisa pedir cada parte depois.

```mermaid
flowchart LR
  E[Edital + prova anterior + docs oficiais] --> P[Fase 1: Plano de ensino]
  P --> W{{Fase 2: Workflow multiagente}}
  W --> R1[Pesquisador → rag/T_C.md]
  R1 --> D1[Docente PhD → Cap_XX.md]
  D1 --> V1[Revisor → corrige gabarito, expande]
  V1 --> PDF[Fase 3: PDFs por tema]
  V1 --> RES[Fase 4: Resumão mobile]
  RES --> SIM[Fase 5: Simulados + explicação por alternativa]
  SIM --> RV[Fase 5c: Pontos importantes por capítulo]
  RV --> MM[Fase 5b: Mapas mentais + frase por item]
  MM --> CR[Fase 6: Cronograma diário]
  CR --> PUB[Fase 7: GitHub Pages + Artifact]
```

1. **Fase 0, insumos.** O Claude converte o edital e uma prova anterior em texto e baixa os documentos oficiais do órgão (lei, estatuto, regulamentos).
2. **Fase 1, plano de ensino.** Extrai pesos e conteúdo programático e divide em cerca de 7 temas × 8 capítulos. Mostra o plano a você antes da parte cara.
3. **Fase 2, Workflow.** Para cada capítulo, sem esperar os outros: o *pesquisador* (Sonnet) grava o RAG, o *docente PhD* escreve 7.000+ palavras com estrutura fixa de 11 seções e o *revisor* resolve cada questão, corrige e expande. Se bater o limite de uso, retoma de onde parou.
4. **Fase 3, PDF.** `md2pdf.py` gera um PDF por tema com Edge ou Chrome headless e confere que nenhum diagrama ficou quebrado.
5. **Fase 4, resumão.** Página leve para revisar no celular.
6. **Fase 5, simulados.** `sim.json`, um agente por matéria escreve a explicação de cada alternativa e `check_sim.py` confere que a explicação "Correta" bate com o gabarito em todas as questões.
7. **Fase 5b, mapas mentais.** `mapas_mentais.py extrair` lê o mapa mental de cada capítulo, um agente por matéria escreve uma frase para cada item, `mapas_mentais.py inserir` junta tudo na página e confere que nenhum item ficou sem frase.
8. **Fase 5c, pontos importantes por capítulo.** Um agente por matéria escreve de 6 a 9 pontos por capítulo (regra + exemplo + pegadinha); `revisao_capitulos.py` valida e insere na página, e `revisao_no_md.py` coloca a mesma revisão no fim de cada capítulo dos PDFs.
8b. **Fase 5d, destaque do edital.** `workflows/destaque-edital.js` mapeia, por capítulo, os itens literais do edital, o essencial e as seções que tratam deles; `destaque_edital.py` põe a caixa "🎯 O que o edital pede" no início de cada capítulo (PDF e resumão) e o selo 🎯 EDITAL nos títulos, para estudar só o essencial se faltar tempo. `edital-nos-simulados.js` + `edital_no_simulado.py` mostram em cada questão do simulado o item do edital e, no resultado, os itens em que você errou; `edital_nos_flashcards.py` põe o item do edital em cada flashcard.
8c. **Fase 5e, simulado por capítulo.** `workflows/simulado-por-capitulo.js` (2 agentes por matéria) escreve 10 questões por capítulo; `simulado_por_capitulo.py` valida e grava no `sim.json`. Na página: Matéria → Capítulo → Matéria toda.
8d. **Fase 5g, prova simulada.** `workflows/provas-simuladas.js` (escritor + revisor por matéria, copiando o estilo da prova real da banca) e `montar_prova.py` geram `prova.json`; `prova.html` aplica a prova com cronômetro e só corrige ao entregar.
8e. **Fase 5f, flashcards em massa.** `workflows/flashcards-100.js` (um agente por matéria) + `flashcards_em_massa.py` acrescentam cerca de 100 flashcards por matéria, cada um com o item do edital, sem perder o progresso já marcado.
9. **Fase 6, cronograma.** `cronograma.py` distribui os capítulos até a véspera: matéria de maior peso todo dia, domingo de revisão e reta final só com revisão e simulados. O último dia de cada capítulo ganha 10 min para a revisão por capítulo do PDF.
10. **Fase 7, publicação.** Repositório GitHub, Pages e artifact, sempre atualizando os mesmos.

## Estrutura do repositório

```
apostila-concurso/
├── SKILL.md                         ← instruções que o Claude segue (fases, comandos, checklist)
├── references/
│   ├── plano-de-ensino.md           ← modelo de plano
│   ├── exemplo_plano_abdi.md        ← plano real completo (exemplo)
│   ├── docente-phd.md               ← persona + estrutura obrigatória do capítulo + formato das questões
│   ├── banca-padroes.md             ← como FGV / Cebraspe / FCC / Vunesp perguntam
│   └── resumao-simulado.md          ← layout do site, formato do sim.json, lógica do simulado e do cronograma
├── workflows/
│   ├── apostila.js                  ← pesquisa → docente → revisor (um pipeline por capítulo)
│   ├── explicar-alternativas.js     ← explicação de cada alternativa (um agente por matéria)
│   ├── flashcards-100.js            ← ~100 flashcards por matéria (um agente por tema)
│   ├── simulado-por-capitulo.js     ← 10 questões por capítulo (2 agentes por matéria)
│   ├── provas-simuladas.js          ← provas completas no formato do edital (escritor + revisor)
│   ├── frases-mapas-mentais.js      ← uma frase para cada item dos mapas mentais
│   └── revisao-por-capitulo.js      ← pontos importantes por capítulo (regra, exemplo, pegadinha)
├── scripts/
│   ├── md2pdf.py                    ← .md → PDF por tema (Mermaid renderizado)
│   ├── dividir_mapas.py             ← divide os mapas mentais grandes (nada sobreposto no PDF)
│   ├── gabarito_completo.py         ← gabarito que repete a questão, alternativas uma por linha
│   ├── contar.py                    ← palavras e questões por capítulo; aponta capítulos curtos
│   ├── merge_x.py                   ← junta as explicações no sim.json
│   ├── check_sim.py                 ← valida o sim.json (gabarito × explicações)
│   ├── revisao_capitulos.py         ← valida e insere a revisão por capítulo no resumão
│   ├── edital_nos_flashcards.py     ← item do edital em cada flashcard
│   ├── flashcards_em_massa.py       ← ~100 flashcards por matéria (existentes/inserir)
│   ├── simulado_por_capitulo.py     ← valida e grava os simulados por capítulo no sim.json
│   ├── montar_prova.py              ← monta o prova.json (ordem e pesos do edital)
│   ├── crono_simcap.py              ← simulado do capítulo no cronograma
│   ├── edital_no_simulado.py        ← marca em cada questão do simulado o item do edital
│   ├── destaque_edital.py           ← caixa "🎯 O que o edital pede" e selo nas seções essenciais (PDF e resumão)
│   ├── revisao_no_md.py             ← coloca a revisão no fim de cada capítulo .md / PDF
│   ├── mapas_mentais.py             ← extrai os mapas dos capítulos e insere no resumão com as frases
│   ├── exemplo_cronograma_abdi_minutos.py ← cronograma com minutos, faixas de questões e revisão por capítulo (modelo)
│   ├── cronograma.py                ← gera o cronograma diário
│   └── inject_cronograma.py         ← insere o cronograma com checkboxes no index.html
└── templates/
    ├── resumao_exemplo_abdi.html    ← resumão completo (base para o próximo concurso)
    ├── sim_exemplo_abdi.json        ← 225 questões por matéria + 560 por capítulo
    ├── prova_exemplo_abdi.html      ← página da prova simulada (cronômetro, correção ao entregar)
    ├── prova_exemplo_abdi.json      ← 3 provas de 60 questões
    └── config_prova_abdi.json       ← ordem, áreas e pesos da prova (para montar_prova.py)
```

## Instalação

Requisitos: [Claude Code](https://claude.com/claude-code) (CLI, desktop ou IDE), Python 3.10 ou superior, Microsoft Edge ou Google Chrome, `git` e `gh` (só para publicar).

**1. Baixe a skill**
```powershell
git clone https://github.com/Lais666/skill-apostila-concurso.git
```

**2. Copie para a pasta de skills pessoais** (vale para todos os projetos)

Windows (PowerShell):
```powershell
New-Item -ItemType Directory -Force "$env:USERPROFILE\.claude\skills" | Out-Null; Copy-Item -Recurse -Force .\skill-apostila-concurso\apostila-concurso "$env:USERPROFILE\.claude\skills\"
```
macOS / Linux:
```bash
mkdir -p ~/.claude/skills && cp -r skill-apostila-concurso/apostila-concurso ~/.claude/skills/
```
Para um projeto só, use a pasta `.claude/skills/` dentro do projeto.

**3. Dependências Python**
```powershell
pip install markdown pypdf
```

**4. Confira:** abra o Claude Code e digite `/apostila-concurso`, ou peça "crie uma apostila para o concurso X". A skill também é ativada sozinha quando você fala de apostila, edital, simulado ou cronograma de concurso.

> A fase 2 usa o tool **Workflow** (multiagente). Ele só roda quando você pede explicitamente, por exemplo "use quantos agentes precisar" ou "use um workflow". É a parte que mais consome uso: o caso ABDI usou 175 agentes. Se o limite de uso acabar, diga "continue" depois do reset e o Claude retoma de onde parou.

## Modelos de prompt

**Projeto completo (do zero):**
```
/apostila-concurso Vou fazer o concurso <ÓRGÃO> <ANO>, banca <BANCA>, cargo <CARGO>.
Anexei o edital e uma prova anterior. A prova é dia <DD/MM/AAAA>.
Quero o material completo: plano de ensino primeiro, pesquisa em .md (RAG), apostila escrita
pelo docente PhD com macetes da banca e questões no padrão dela, todas explicadas alternativa
por alternativa, sem limite de páginas. Use quantos agentes precisar.
Depois do plano aprovado, entregue o pacote padrão completo de uma vez: PDFs, resumão off-white
no celular, mapas, ~100 flashcards por matéria, simulados por matéria e por capítulo, prova
simulada completa no formato do edital (com tempo, correção só ao entregar) e cronograma até
a véspera, tudo com o item do edital em destaque, no GitHub Pages e no artifact.
```

**Só o plano de ensino (para revisar antes):**
```
/apostila-concurso Leia o edital anexo (<ÓRGÃO>, <BANCA>, cargo <CARGO>) e faça só o plano de
ensino: pesos, temas, capítulos e o mapa item do edital → capítulo. Não comece a apostila ainda.
```

**Aprovou o plano, gerar a apostila:**
```
Plano aprovado. Rode a fase 2 (pesquisa, docente PhD e revisão) com um workflow, quantos agentes precisar.
```

**PDFs:**
```
Gere um PDF por tema da apostila e me envie.
```

**Resumão + simulados + cronograma:**
```
Faça o resumão visual para celular em tema claro, com flashcards e um simulado por matéria
```

```
Faça mais flashcards, uns 100 de cada matéria, com o item do edital em cada um
(cerca de 30 questões cada) em que, ao responder, cada alternativa diga por que está certa ou errada.
Monte também o cronograma diário até <DD/MM> com caixinha para eu marcar.
```

**Destaque do edital:**
```
Deixe em destaque exatamente o que o edital pede em cada capítulo (texto literal do edital),
com o mínimo para estudar se eu não tiver tempo, nos PDFs e no resumão.
```

**Revisão por capítulo:**
```
Faça a revisão dos pontos importantes por capítulo, no padrão de mapa mental, com uma explicação
breve e um exemplo em cada ponto (e a pegadinha da banca). Nada vago.
Coloque essa revisão também no fim de cada capítulo de todos os PDFs.
```

**Mapas mentais:**
```
Acrescente no resumão mapas mentais de todos os capítulos. Quando eu tocar em cada item,
quero que apareça uma frase explicando o que ele é, e um modo memória para eu testar se lembro.
```

**Cronograma detalhado:**
```
No cronograma, diga o tempo de estudo em minutos de cada tarefa e quais questões fazer
(ex.: da 1 à 10), do jeito que for melhor para o meu aprendizado.
```

**Publicar:**
```
Publique o resumão no meu GitHub num repositório <nome> público, com GitHub Pages, e me mande o link.
```

**Só uma matéria ou só questões:**
```
/apostila-concurso Só o tema "<MATÉRIA>" do edital anexo, 8 capítulos, banca <BANCA>, com bateria
de questões comentadas alternativa por alternativa e PDF no final.
```

**Banca Certo/Errado (Cebraspe):**
```
/apostila-concurso Concurso <ÓRGÃO>, banca Cebraspe. Adapte questões e simulados para itens Certo/Errado,
explicando cada item.
```

## Garantias de qualidade embutidas

- O revisor **resolve cada questão** e corrige gabarito com duas respostas ou nenhuma.
- `contar.py` aponta capítulos abaixo da meta de palavras, que voltam para expansão.
- `md2pdf.py` conta páginas com Mermaid quebrado; a meta é 0.
- `check_sim.py` exige "Correta" na alternativa do gabarito e "Errada" nas outras, com 5 alternativas e 5 explicações em todas as questões.
- O Claude é instruído a dizer o que **não** verificou, a não chamar de "oficial" uma questão no estilo da banca e a confirmar fatos do órgão no documento oficial, com o artigo.

## Limitações

- Questões são "no padrão da banca"; questões reais só entram com fonte encontrada na pesquisa.
- O Mermaid do PDF vem de CDN, então a geração precisa de internet.
- O progresso do cronograma e dos flashcards fica salvo no aparelho (localStorage) e não sincroniza entre aparelhos.
- O GitHub Pages grátis exige repositório público.

## Licença

MIT. Use, adapte e compartilhe.
