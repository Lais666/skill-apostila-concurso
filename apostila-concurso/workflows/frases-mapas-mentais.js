export const meta = {
  name: 'frases-mapas-mentais',
  description: 'Escreve uma frase explicativa para cada item dos mapas mentais do resumão',
  phases: [{ title: 'Frases', detail: 'um agente por matéria e metade dos capítulos' }],
}
// args: {"dir":"<PASTA_TRABALHO com nodes_t*.json>","md":"<ROOT_MD>\\temas","temas":["t1",...],"banca":"FGV"}
// Um agente Sonnet por tema e metade dos capítulos; grava desc_t{N}_{1|5}.json. Retome com resumeFromRunId se faltar.
const S = args.dir, MD = args.md
const jobs = []
for (const t of (args.temas || ['t1','t2','t3','t4','t5','t6','t7'])) for (const h of [[1,4],[5,8]]) jobs.push({t, a:h[0], b:h[1]})
const r = await parallel(jobs.map(j => () => agent(
`Você é professor de concursos da banca ${args.banca || "FGV"} e escreve para leigos, em português do Brasil.
Leia ${S}\\nodes_${j.t}.json (lista de itens de mapas mentais; cada um tem id, cap e caminho "raiz > ramo > item"). Trate SÓ os itens com cap entre ${j.a} e ${j.b}.
Fonte do conteúdo: a apostila em ${MD}\\TEMA_${j.t.slice(1)}\\Cap_0N.md (N = cap). Consulte o capítulo (use Grep para achar o termo) para que a frase fique correta e fiel à apostila.
Para CADA item, escreva UMA frase (12 a 35 palavras) que explique o que o item significa, como se fosse para memorizar: definição simples, e quando ajudar um exemplo, número, artigo de lei ou pegadinha da banca. Use o caminho para entender o contexto (ex.: "Scrum > Eventos 8 15 4 3" = duração dos eventos). Para a raiz, uma frase que resume o capítulo. Sem HTML, sem markdown.
Grave com Write o arquivo ${S}\\desc_${j.t}_${j.a}.json no formato {"<id>":"frase", ...} contendo TODOS os ids desses capítulos. Valide o JSON com python -c "import json;json.load(open(r'caminho',encoding='utf-8'))".
Retorne quantas frases gravou.`,
  { label: `frases ${j.t} caps ${j.a}-${j.b}`, phase: 'Frases', model: 'sonnet', schema: { type:'object', properties:{ gravadas:{type:'number'} }, required:['gravadas'] } })))
return r