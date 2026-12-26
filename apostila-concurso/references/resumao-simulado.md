# Resumão visual, simulado e cronograma (página única)

Exemplo funcional completo: `../templates/resumao_exemplo_abdi.html` + `sim.json` (o repositório público do exemplo é revisao_conhecimentos).

## Layout (tema claro, mobile first)
- `:root{--bg:#fff;--bg2:#eef4fb;--card:#dde9f7;--sky:#0b5fa8;--ink:#0a2540;--soft:#4a6079;--pink:#d92a62;--line:#0a25401f}`
- Topo: título, data da prova, **barras de peso** de cada matéria (largura proporcional aos pontos).
- `<nav id="nav">` fixa e rolável na horizontal: Cronograma, Simulados, Flashcards, uma entrada por tema (ordem = peso).
- `<section class="band" id="crono">`: injetada por `scripts/inject_cronograma.py`.
- `<section class="band sim" id="simulado">`: `#picks` (botões por matéria + melhor nota) e `#qarea` (questão atual).
- `#cards`: flashcards (frente/verso, botão "já sei", filtro por tema, localStorage `<sigla>Cards1`).
- Uma `<section id="t{n}">` por tema com: o que mais cai, quadro "decore isto", mapa visual (SVG/HTML, sem imagens externas), macetes, pegadinhas e botão `data-sim="t{n}"` que abre o simulado da matéria.
- Sem dependências externas: funciona offline e no GitHub Pages.

## sim.json
```json
{"textos":{"1":"<p>texto de apoio...</p>"},
 "sims":[{"id":"t7","n":"Desenvolvimento de TI","q":[
   {"n":"T1","s":"enunciado (HTML permitido)","o":["A","B","C","D","E"],"a":1,
    "e":"comentário completo do professor","t":"1",
    "x":["Errada: ...","Correta: ...","Errada: ...","Errada: ...","Errada: ..."]}]}]}
```
- `a` = índice 0–4 da correta; `t` (opcional) = texto de apoio exibido em `<details>`.
- `x` = uma explicação por alternativa, gerada pelo workflow `explicar-alternativas.js`.

## Lógica do simulado (JS da página)
- `fetch('sim.json')` (no artifact do Claude, publique o sim.json junto).
- Embaralha as questões, mostra uma por vez e conta acertos; melhor nota em localStorage `<sigla>Sim1`.
- `answer(i)`: marca a escolhida e a correta; em cada `<li>` acrescenta `div.why` com classe `c` (verde, "✔ Certa: ") ou `e` (rosa, "✘ Errada: ") + `x[k]` sem o prefixo "Correta:/Errada:"; insira como **text node** (nunca innerHTML com texto do agente). O `e` vai num `<details>` "Comentário completo do professor".

## Cronograma
- Dados: `[data ISO, tipo, [tarefas]]`, gerados por `scripts/cronograma.py`.
- Cartão por dia, agrupado por semana; checkbox salvo em localStorage `<sigla>Crono1`; classe `ok` risca o cartão; `hoje` destaca em rosa; barra "X de N dias concluídos"; botão "Ir para hoje".
- Aviso ao usuário: o progresso fica salvo **no aparelho**, não sincroniza entre celular e computador.

## Mapas mentais
- Dados: `const MM={"t1":[["1. Título do capítulo",[rótulo,[filhos...],"frase"]],...],...}`. Cada nó é `[rótulo, filhos, frase]`.
- Render: `<div class="mmw" data-mm="${t.id}">` dentro do template de cada tema, antes do botão do simulado.
- O CSS usa as classes `.mmchips`, `.mmroot`, `.mmgrid`, `.mmb` (cor do ramo em `--c`), `.mmd` (quadro da frase) e `.mmw.quiz` (borrado).
- Clique: em `li>span` ou `b.mmt`, alterna o `.mmd` seguinte. No quiz, o 1º toque só revela.

## Pontos importantes por capítulo
- Dados: `const RV={"t1":[{"cap":1,"titulo":"...","centro":"...","pontos":[{"t","e","x","p"}]}],...}`.
- Render: `<div class="rvw" data-rv="${t.id}">` no topo do template de cada tema, no lugar da tabela.
- CSS: `.rvg` (grade de cartões), `.rvc` (cartão, cor em `--c`, número em `.n`), `.rvx` (Exemplo), `.rvp` (Pegadinha) e `.rvw.quiz .rvb` (borrado). O clique no cartão revela.
