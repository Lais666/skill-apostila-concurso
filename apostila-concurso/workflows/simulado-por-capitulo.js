export const meta = {
  name: 'simulado-por-capitulo',
  description: 'N questões no padrão da banca por capítulo, com explicação de cada alternativa e item do edital',
  phases: [{ title: 'Questões' }],
}
// args: { root:'<ROOT_MD>/temas', trabalho:'<TRABALHO>', banca:'FGV', concurso:'ABDI 2026 (Analista de TI)',
//         n:10, materias:{ "1":"Língua Portuguesa", ..., "7":"Desenvolvimento de TI" }, caps:8 }
// Um agente por meio tema (caps 1–4 e 5–8). Depois: scripts/simulado_por_capitulo.py
const A = args, N = A.n || 10, NC = A.caps || 8
const JOBS = []
for (const t of Object.keys(A.materias)) {
  const all = Array.from({length: NC}, (_, i) => i + 1), h = Math.ceil(NC / 2)
  JOBS.push({t, caps: all.slice(0, h)}, {t, caps: all.slice(h)})
}
const Q = {type:'object', properties:{
  s:{type:'string'}, o:{type:'array', items:{type:'string'}, minItems:5, maxItems:5}, a:{type:'integer'},
  e:{type:'string'}, x:{type:'array', items:{type:'string'}, minItems:5, maxItems:5},
  ed:{type:'object', properties:{i:{type:'string'}, t:{type:'string'}}, required:['i','t']}},
  required:['s','o','a','e','x','ed']}
const SCHEMA = {type:'object', properties:{caps:{type:'array', items:{type:'object', properties:{
  cap:{type:'integer'}, titulo:{type:'string'}, q:{type:'array', items:Q}}, required:['cap','titulo','q']}}}, required:['caps']}
return await pipeline(JOBS, j => agent(
`Você é um professor PhD com décadas de experiência em provas da banca ${A.banca}. Escreva um SIMULADO POR CAPÍTULO para o concurso ${A.concurso}, matéria "${A.materias[j.t]}" (TEMA ${j.t}).
Para CADA um dos capítulos ${j.caps.join(', ')}: leia ${A.root}/TEMA_${j.t}/Cap_0N.md (N = número do capítulo) e crie EXATAMENTE ${N} questões inéditas de múltipla escolha no padrão ${A.banca}, cobrando SÓ o conteúdo daquele capítulo, priorizando a caixa "🎯 O que o edital pede" e as seções com selo 🎯 EDITAL. Edital literal do tema: ${A.trabalho}/edital_temas.json (chave "${j.t}").
Regras de cada questão:
- s: enunciado no estilo da banca (sem linguagem adaptada). Código/pseudocódigo em <pre><code>...</code></pre> com indentação de 4 espaços e \\n; fora disso, sem HTML. Em Português, se precisar de texto, coloque o trecho no enunciado entre aspas.
- o: 5 alternativas sem letra na frente. a: índice 0–4 da correta; distribua a posição da correta entre A–E.
- e: comentário do professor, 1–3 frases, com o raciocínio e o macete/pegadinha da banca.
- x: 5 explicações na ordem das alternativas, cada uma começando com "Correta: " ou "Errada: " e dizendo POR QUÊ, de forma simples.
- ed: {i: item do edital, t: título literal curto do item}.
- Gabarito 100% correto e uma única alternativa certa. Revise cada questão antes de entregar.
- titulo: título do capítulo (primeira linha do .md sem "# Capítulo N – ").
Retorne no schema: caps = [{cap, titulo, q:[${N} questões]}].`,
  {label:`t${j.t} caps ${j.caps[0]}-${j.caps[j.caps.length-1]}`, phase:'Questões', schema:SCHEMA, model:'sonnet'}))
