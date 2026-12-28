export const meta = {
  name: 'flashcards-100',
  description: 'Gera ~100 flashcards por matéria com o item do edital (um agente por tema)',
  phases: [{ title: 'Gerar' }],
}
// args: { root: '<ROOT_MD>/temas', trabalho: '<TRABALHO>', banca: 'FGV', concurso: 'ABDI 2026 (Analista de TI)', n: 100,
//         temas: [{n:1, cat:'Português'}, ..., {n:5, cat:'Licitações ou Convênios (use "Convênios" para ...)'}] }
// Antes: flashcards_em_massa.py existentes -> <TRABALHO>/exist.json. edital_temas.json = edital literal por tema.
// Depois: flashcards_em_massa.py inserir <index.html> <journal.jsonl do run> CAT1,CAT2,...
const A = args
const N = A.n || 100
const SCHEMA = {type:'object', properties:{cards:{type:'array', items:{type:'object', properties:{
  cat:{type:'string'}, q:{type:'string'}, a:{type:'string'}, item:{type:'string'}, texto:{type:'string'}},
  required:['cat','q','a','item','texto']}}}, required:['cards']}
return await pipeline(A.temas, t => agent(
`Você é um professor experiente em concursos da banca ${A.banca}. Crie EXATAMENTE ${N} flashcards novos (pergunta curta / resposta curta) para a matéria do TEMA ${t.n} do concurso ${A.concurso}.
Fontes: o edital literal em ${A.trabalho}/edital_temas.json (chave "${t.n}") e os capítulos em ${A.root}/TEMA_${t.n}/Cap_*.md (foque nas caixas "🎯 O que o edital pede", nas seções com selo 🎯 EDITAL e nos macetes/pegadinhas da banca).
Regras:
- Cubra TODOS os itens do edital do tema, proporcionalmente; priorize o que a banca mais cobra e as pegadinhas.
- Não repita as perguntas de ${A.trabalho}/exist.json.
- Pergunta: até ~20 palavras. Resposta: 1–2 frases, até ~35 palavras, com o porquê ou o macete. Português correto, com acentos.
- Conteúdo factualmente correto; em dúvida, não crie o card.
- Sem HTML e sem quebras de linha.
- cat: ${t.cat}. item: número do item do edital (ex.: "3.2"); texto: título literal curto do item.
Retorne os cards no schema.`,
  {label:`tema${t.n}`, phase:'Gerar', schema:SCHEMA, model:'sonnet'}))
