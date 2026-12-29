export const meta = {
  name: 'provas-simuladas',
  description: 'Provas completas no formato do edital (ex.: 3 × 60 questões), escritor + revisor por matéria',
  phases: [{ title: 'Escrever' }, { title: 'Revisar' }],
}
// args: { root:'<ROOT_MD>/temas', trabalho:'<TRABALHO>', banca:'FGV', concurso:'Processo Seletivo ABDI 2026 (Analista de TI)',
//         prova_ref:'<TRABALHO>/Prova .txt',   // prova real da banca, para copiar o estilo
//         jobs:[ {key:'port', mat:'Língua Portuguesa', t:1, n:8, provas:[1,2,3], extra:'(texto-base por prova)'},
//                ..., {key:'ti1', mat:'Conhecimentos Específicos', t:7, n:20, provas:[1]}, {key:'ti2',...,provas:[2]} ] }
// Matérias grandes (20+ por prova): um job por prova. Português: peça UM texto-base por prova (campo "texto", "usa_texto": true).
// Depois: scripts/montar_prova.py
const A = args
const Q = {type:'object', properties:{
  s:{type:'string'}, o:{type:'array', items:{type:'string'}, minItems:5, maxItems:5}, a:{type:'integer'},
  e:{type:'string'}, x:{type:'array', items:{type:'string'}, minItems:5, maxItems:5},
  ed:{type:'object', properties:{i:{type:'string'}, t:{type:'string'}}, required:['i','t']},
  usa_texto:{type:'boolean'}, mat_rotulo:{type:'string'}},
  required:['s','o','a','e','x','ed']}
const SCHEMA = {type:'object', properties:{provas:{type:'array', items:{type:'object', properties:{
  prova:{type:'integer'}, texto:{type:'string'}, q:{type:'array', items:Q}}, required:['prova','q']}}}, required:['provas']}
const res = await pipeline(A.jobs,
  j => agent(
`Você é um examinador sênior da banca ${A.banca}. Escreva questões INÉDITAS para PROVAS SIMULADAS completas do ${A.concurso}.
Matéria: ${j.mat}. Escreva EXATAMENTE ${j.n} questões para cada uma das provas ${j.provas.join(', ')} (sem repetir questões entre provas).
ANTES de escrever, leia:
- a prova real da banca: ${A.prova_ref} (copie o estilo: tamanho e tom dos enunciados, "Assinale a opção que...", afirmativas I, II e III, casos práticos, distratores plausíveis, dificuldade real);
- o edital literal do tema em ${A.trabalho}/edital_temas.json (chave "${j.t}");
- os capítulos ${A.root}/TEMA_${j.t}/Cap_0*.md (caixa "🎯 O que o edital pede", seções 🎯 EDITAL, macetes e pegadinhas).
${j.extra || ''}
Regras de cada questão:
- s: enunciado legítimo da banca, sem linguagem adaptada. Código em <pre><code>...</code></pre> com indentação de 4 espaços e \\n; afirmativas I, II, III em linhas separadas com \\n. Fora isso, sem HTML.
- o: 5 alternativas sem letra; a: índice 0–4 da correta, equilibrando a posição entre A–E.
- e: comentário do professor (2–3 frases) com o raciocínio e a pegadinha.
- x: 5 explicações na ordem, cada uma iniciando "Correta: " ou "Errada: " e dizendo por quê.
- ed: {i: item do edital, t: título literal curto}. mat_rotulo: nome curto da matéria.
- Gabarito 100% correto, uma única certa; leis e regulamentos citados com precisão. Revise antes de entregar.
Retorne no schema.`,
    {label:`escrever:${j.key}`, phase:'Escrever', schema:SCHEMA, model:'sonnet'}),
  (r, j) => r && agent(
`Você é um revisor rigoroso da banca ${A.banca}. Revise as questões abaixo (matéria: ${j.mat}). Consulte se precisar ${A.trabalho}/edital_temas.json (chave "${j.t}") e ${A.root}/TEMA_${j.t}/Cap_0*.md.
Para CADA questão: resolva sem olhar o gabarito; confira se há exatamente uma correta e se "a" aponta para ela; confira as explicações x (a da correta começa com "Correta: ", as outras com "Errada: "); corrija erro factual, ambiguidade, segunda alternativa defensável e indentação de código. Se não tiver conserto, reescreva a questão no mesmo tema. Mantenha quantidade, ordem, texto-base e campos.
Retorne o conjunto revisado completo no mesmo schema, e nada mais.
QUESTÕES:
${JSON.stringify(r)}`,
    {label:`revisar:${j.key}`, phase:'Revisar', schema:SCHEMA, model:'sonnet'}))
return res.map((r, i) => ({key: A.jobs[i].key, ok: !!r}))
