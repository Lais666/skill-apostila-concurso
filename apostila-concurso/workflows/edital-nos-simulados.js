export const meta = {
  name: 'edital-nos-simulados',
  description: 'Marca em cada questão do simulado o item do edital que ela cobra',
  phases: [{ title: 'Simulados', detail: 'um agente por matéria' }],
}
// args: {"dir":"<TRABALHO>","edital":"<edital_temas.json>","temas":["t1",...]}
const S = args.dir
const r = await parallel((args.temas || ['t1','t2','t3','t4','t5','t6','t7']).map(id => () => agent(
`Leia ${args.edital} (JSON; a chave "${id.slice(1)}" é o texto literal do conteúdo programático do edital desta matéria) e ${S}\\simq_${id}.json (questões de simulado: n, enunciado s, alternativas o, gabarito a).
Para CADA questão, indique o item do edital que ela cobra: o subitem mais específico que existir (ex.: "5.5", "3.2", "1.3"), e o texto literal desse item copiado do edital, sem a numeração, cortado em no máximo 70 caracteres (corte na palavra inteira, sem reticências).
Grave com Write ${S}\\simed_${id}.json exatamente: [{"n":"T1","i":"1.1","t":"Ciclo de vida e processos de desenvolvimento de software"}, ...] na mesma ordem e com todas as questões. Valide com python que o JSON carrega e tem o mesmo número de questões que simq_${id}.json.
Retorne o total de questões marcadas.`,
  { label: `edital ${id}`, phase: 'Simulados', model: 'sonnet', schema: { type:'object', properties:{ questoes:{type:'number'} }, required:['questoes'] } })))
return r