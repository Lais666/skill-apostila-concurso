export const meta = {
  name: 'flashcards-ameba',
  description: 'Explicação super fácil (nível ameba) para cada flashcard, focada no edital',
  phases: [{ title: 'Explicar' }],
}
const S = 'C:/Users/Instrutor/AppData/Local/Temp/claude/s/248080360721/scratchpad'
const MD = 'C:/Users/Instrutor/AppData/Local/Claude-Data/claude_pzs8sxrjxfjjc/scratch-workspaces/cad655c3-fb02-42fe-9aa6-ee33e3f64719/0ddb51cb-09ec-4672-a129-54be8cb5af8e/scratch-2026-12-22-eddc5a/Apostila_ABDI_MD/temas'
const ITEM = {type:'object', properties:{
  k:{type:'integer'},
  ic:{type:'string', description:'1 emoji que representa a ideia'},
  an:{type:'string', description:'Analogia do dia a dia, 1-2 frases curtas'},
  pa:{type:'array', items:{type:'string'}, description:'2 a 4 passos curtíssimos que levam à resposta'},
  vs:{type:'array', items:{type:'array', items:{type:'string'}}, description:'Esquema visual: 2 a 4 pares [rótulo, valor] (ex.: comparação X vs Y, ou etapa → resultado)'},
  ex:{type:'string', description:'Exemplo concreto, de preferência no contexto da ABDI/serviço público'},
  pg:{type:'string', description:'Como a FGV tenta enganar nesse ponto'},
  mn:{type:'string', description:'Macete para nunca mais esquecer, 1 frase'}},
  required:['k','ic','an','pa','vs','ex','pg','mn']}
const SCHEMA = {type:'object', properties:{r:{type:'array', items:ITEM}}, required:['r']}
const N = 15
return await parallel(Array.from({length:N}, (_, n) => () => agent(
`Você é um professor de cursinho que explica para quem não sabe NADA ("como se fosse uma ameba"), para a prova FGV da ABDI 2026 (Analista de TI).
Leia ${S}/fx/in${n}.json: flashcards com pergunta, resposta, matéria, capítulo e o item do edital que cobram.
Para CADA card, escreva a explicação que aparece quando o aluno ERRA. Regras:
- Português do Brasil, frases curtas, palavras simples; explique todo termo técnico na hora, entre parênteses.
- Foque exatamente no que o item do edital pede; nada de assunto fora dele.
- Tudo tem que estar CORRETO (lei, número de artigo, prazo, conceito). Se não tiver certeza de um número, não cite o número. Se precisar conferir, a apostila está em ${MD}/TEMA_<tema>/Cap_0<cap>.md (procure com grep, não leia o arquivo inteiro).
- Não repita a resposta do card palavra por palavra; explique o PORQUÊ.
- Tamanhos: an ≤ 200 caracteres, cada passo ≤ 110, cada valor do esquema ≤ 60, ex ≤ 200, pg ≤ 180, mn ≤ 110.
Retorne r com TODOS os cards do arquivo (mesmo k), nenhum a menos.`,
  {label:`lote ${n+1}`, phase:'Explicar', schema:SCHEMA, model:'sonnet'})))
