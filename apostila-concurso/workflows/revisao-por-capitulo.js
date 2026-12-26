export const meta = {
  name: 'revisao-por-capitulo',
  description: 'Escreve a revisão dos pontos importantes de cada capítulo (explicação breve + exemplo + pegadinha)',
  phases: [{ title: 'Revisão', detail: 'um agente por matéria e metade dos capítulos' }],
}
// args: {"dir":"<PASTA_TRABALHO>","md":"<ROOT_MD>\\temas","temas":[1,2,...],"banca":"FGV"}
// Um agente Sonnet por tema e metade dos capítulos (caps 1-4 e 5-8); grava rev_t{N}_{1|5}.json.
const S = args.dir, MD = args.md
const jobs = []
for (const t of (args.temas || [1,2,3,4,5,6,7])) for (const h of [[1,4],[5,8]]) jobs.push({t, a:h[0], b:h[1]})
const r = await parallel(jobs.map(j => () => agent(
`Você é professor de concursos da banca ${args.banca || 'FGV'} e escreve revisões para leigos, em português do Brasil, frases curtas e claras.
Para os capítulos ${j.a} a ${j.b} do TEMA ${j.t}, leia ${MD}\\TEMA_${j.t}\\Cap_0N.md (N = número do capítulo). Use principalmente: resumo de 1 página, mapa mental, macetes, pegadinhas e o que mais aparece nas questões. Use Grep/Read por partes, o arquivo é grande.
Para CADA capítulo, monte a revisão dos pontos mais importantes para a prova, no formato de mapa mental:
- "titulo": título do capítulo (sem "Capítulo N –").
- "centro": a ideia central do capítulo em até 6 palavras.
- "pontos": de 6 a 9 pontos. Cada ponto tem:
  - "t": nome do ponto (2 a 7 palavras, como um ramo de mapa mental);
  - "e": explicação breve e concreta (1 ou 2 frases, até 40 palavras), sem ficar vago: diga a regra, o número, o artigo ou o critério;
  - "x": um exemplo concreto e curto (frase, cálculo, código de uma linha, situação real); comece sem "Ex:";
  - "p": a pegadinha da banca sobre esse ponto, em 1 frase (deixe "" se não houver).
Tudo deve ser fiel à apostila. Sem HTML, sem markdown.
Grave com Write ${S}\\rev_t${j.t}_${j.a}.json exatamente assim: [{"cap":${j.a},"titulo":"...","centro":"...","pontos":[{"t":"...","e":"...","x":"...","p":"..."}]}, ...] com os capítulos ${j.a} a ${j.b} em ordem. Valide com python -c "import json;json.load(open(r'caminho',encoding='utf-8'))".
Retorne quantos capítulos e pontos gravou.`,
  { label: `revisão T${j.t} caps ${j.a}-${j.b}`, phase: 'Revisão', model: 'sonnet', schema: { type:'object', properties:{ capitulos:{type:'number'}, pontos:{type:'number'} }, required:['capitulos','pontos'] } })))
return r