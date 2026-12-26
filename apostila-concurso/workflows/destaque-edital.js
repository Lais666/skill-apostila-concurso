export const meta = {
  name: 'destaque-edital',
  description: 'Mapeia, por capítulo, exatamente os itens do edital e as seções essenciais',
  phases: [{ title: 'Edital', detail: 'um agente por matéria e metade dos capítulos' }],
}
// args: {"dir":"<PASTA_TRABALHO>","md":"<ROOT_MD>\\temas","edital":"<edital_temas.json>","temas":[1..7],"banca":"FGV"}
const S = args.dir, MD = args.md
const jobs = []
for (const t of (args.temas || [1,2,3,4,5,6,7])) for (const h of [[1,4],[5,8]]) jobs.push({t, a:h[0], b:h[1]})
const r = await parallel(jobs.map(j => () => agent(
`Você é professor de concursos da banca ${args.banca || 'FGV'}. A aluna pode não ter tempo de estudar tudo e quer ir direto ao que o EDITAL pede.
1) Leia ${args.edital} (JSON; chave "${j.t}" = texto literal do conteúdo programático deste tema).
2) Para os capítulos ${j.a} a ${j.b} do TEMA ${j.t}, leia ${MD}\\TEMA_${j.t}\\Cap_0N.md (N = número do capítulo). Arquivos grandes: comece listando os títulos com Grep pattern "^#{2,3} " e leia por partes.
Para CADA capítulo grave:
- "edital": lista dos itens do edital que este capítulo cobre, copiados LITERALMENTE do texto do edital, com a numeração (ex.: "5.5 Concordância verbal e nominal."). Só os itens que o capítulo de fato cobre; um item pode aparecer em mais de um capítulo.
- "essencial": de 5 a 10 tópicos com o mínimo indispensável para acertar questões desses itens. Cada um: {"t":"nome curto (2 a 7 palavras)","e":"o que saber, concreto, até 35 palavras (regra, número, artigo, critério)","item":"número do item do edital, ex. 5.5"}. Fiel à apostila.
- "secoes": títulos EXATOS (copie a linha inteira, com os # e emojis, como aparece no arquivo) das seções ## ou ### que tratam diretamente dos itens do edital e são essenciais. Não inclua seções de apoio/aprofundamento, gancho, objetivos, glossário geral, histórias, questões, gabarito. Normalmente 4 a 15 por capítulo.
- "fora": 1 frase dizendo o que no capítulo é aprofundamento (pode pular se faltar tempo), ou "".
Sem HTML. Grave com Write ${S}\\ed_t${j.t}_${j.a}.json exatamente: [{"cap":${j.a},"edital":[...],"essencial":[...],"secoes":[...],"fora":"..."}, ...] em ordem. Depois valide com python: o JSON carrega e cada linha em "secoes" existe exatamente no arquivo do capítulo (open(...,encoding='utf-8').read().splitlines()); corrija o que não existir.
Retorne capítulos, total de seções e quantas seções não foram encontradas (deve ser 0).`,
  { label: `edital T${j.t} caps ${j.a}-${j.b}`, phase: 'Edital', model: 'sonnet', schema: { type:'object', properties:{ capitulos:{type:'number'}, secoes:{type:'number'}, nao_encontradas:{type:'number'} }, required:['capitulos','secoes','nao_encontradas'] } })))
return r