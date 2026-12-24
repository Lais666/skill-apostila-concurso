export const meta = {
  name: 'explicar-alternativas',
  description: 'Escreve a explicação de cada alternativa das 225 questões dos simulados, uma matéria por agente',
  phases: [{ title: 'Explicar', detail: 'um agente por matéria grava x_<id>.json' }],
}
const SIMS = args.sims
const OUT = args.dir
const r = await parallel(SIMS.map(s => () => agent(
`Você é professor especialista em concursos FGV e explica para leigos, em português do Brasil, frases curtas e claras.
Leia o arquivo ${OUT}\\sim.json (JSON). Pegue o objeto de "sims" com id "${s}". Cada questão tem: n (nome), s (enunciado em HTML), o (5 alternativas em HTML, A a E), a (índice 0-4 da correta), e (explicação atual), e opcionalmente t (índice de "textos", o texto de apoio).
Para CADA questão, escreva 5 explicações, uma por alternativa, na ordem A–E:
- Na alternativa correta: comece com "Correta: " e explique por que está certa, passo a passo, de forma simples (1 a 3 frases).
- Em cada errada: comece com "Errada: " e diga exatamente qual é o erro (o que está trocado, exagerado, inventado ou contradiz a regra/texto), e, quando ajudar, qual seria o certo (1 a 2 frases).
Use a explicação atual (e) como base e respeite o gabarito (a). Se você tiver certeza de que o gabarito está errado ou de que há duas corretas, NÃO mude: registre em "problemas".
Texto simples, sem HTML (pode usar aspas). Não repita a alternativa inteira.
Grave com Write o arquivo ${OUT}\\x_${s}.json exatamente neste formato: {"id":"${s}","q":[{"n":"T1","x":["...","...","...","...","..."]}, ...]} na mesma ordem das questões, todas incluídas. Confira que o JSON é válido (por exemplo com python -c "import json;json.load(open(r'caminho',encoding='utf-8'))").
Retorne quantas questões gravou e a lista de problemas.`,
  { label: `explicar ${s}`, phase: 'Explicar', model: 'sonnet', schema: { type: 'object', properties: { gravadas: { type: 'number' }, problemas: { type: 'array', items: { type: 'string' } } }, required: ['gravadas', 'problemas'] } })))
return r
