export const meta = {
  name: 'apostila-concurso',
  description: 'Pesquisa (RAG .md), redação por docente PhD e revisão de todos os capítulos de uma apostila de concurso',
  phases: [
    { title: 'Pesquisa', detail: 'um pesquisador por capítulo grava rag/T{t}_C{c}.md', model: 'sonnet' },
    { title: 'Redação', detail: 'docente PhD escreve o capítulo (>= 7.000 palavras)' },
    { title: 'Revisão', detail: 'revisor confere gabaritos, fontes, clareza e tamanho', model: 'sonnet' },
    { title: 'Índices', detail: 'índice de cada tema' },
  ],
}
// ---------------------------------------------------------------------------
// args esperados (passe como objeto JSON real no campo args do Workflow):
// {
//   root:  "C:\\...\\Apostila_<ORGAO>_MD",        // onde ficam plano, rag/ e temas/
//   local: "C:\\...\\insumos",                    // edital.txt, prova_modelo.txt, docs/ oficiais
//   concurso: "ABDI 2026 – banca FGV – cargo Analista ...",
//   banca: "FGV",
//   minWords: 7000, minQuestions: 20,
//   themes: [ { name: "Língua Portuguesa", docs: false, chapters: ["Cap 1 título", ...] }, ... ]
// }
// themes[i].docs = true quando o tema depende de documentos oficiais do órgão
// (lei de criação, estatuto, regulamentos) já baixados em local\docs\ .
// Para retomar após limite de uso: Workflow({scriptPath, resumeFromRunId}).
// ---------------------------------------------------------------------------
const ROOT = args.root
const LOCAL = args.local
const BANCA = args.banca || 'FGV'
const MINW = args.minWords || 7000
const MINQ = args.minQuestions || 20
const SCHEMA = { type: 'object', properties: { path: { type: 'string' }, words: { type: 'number' }, questions: { type: 'number' }, notes: { type: 'string' } }, required: ['path', 'words'] }
const pad = n => String(n).padStart(2, '0')

const items = []
args.themes.forEach((t, ti) => t.chapters.forEach((c, ci) => items.push({ t: ti + 1, c: ci + 1, theme: t.name, chapter: c, docs: !!t.docs })))
log(`${items.length} capítulos em ${args.themes.length} temas`)

const DOCENTE = `Você é um docente PhD com 60 anos de experiência em sala de aula e em preparação para concursos da banca ${BANCA}, famoso por ensinar qualquer assunto difícil a qualquer pessoa, mesmo sem base nenhuma. Domina andaimes (Vygotsky/Bruner), carga cognitiva e exemplos resolvidos (Sweller), codificação dupla (Paivio/Mayer), prática de recuperação, intercalação, revisão espaçada, aprendizagem significativa (Ausubel) e Taxonomia de Bloom. Escreve em português do Brasil, frases curtas, tom acolhedor, nunca pressupõe conhecimento prévio, define todo termo técnico na primeira vez que aparece e sempre usa analogias concretas do cotidiano.`

const results = await pipeline(items,
  // 1) PESQUISA -> RAG
  it => agent(`Você é pesquisador sênior. Tarefa: pesquisa profunda para o capítulo "${it.chapter}" do tema "${it.theme}" de uma apostila para o concurso ${args.concurso}.

Fontes:
- Edital e conteúdo programático: ${LOCAL}\\edital.txt. Prova modelo da banca: ${LOCAL}\\prova_modelo.txt (se existir).
${it.docs ? `- Documentos oficiais do órgão já baixados (texto) em ${LOCAL}\\docs\\ . Leia por inteiro os trechos pertinentes. Busque também no site oficial do órgão e em planalto.gov.br (leis e decretos).` : ''}
- Use WebSearch (mode "extended" quando necessário) e o agente web-fetch / WebFetch para ler fontes oficiais (planalto.gov.br, gov.br, documentação oficial dos fabricantes, normas, guias oficiais, MDN etc.), doutrina e questões REAIS de provas da ${BANCA} sobre o assunto. Faça pelo menos 8 buscas com ângulos diferentes.

Grave o resultado com a ferramenta Write em: ${ROOT}\\rag\\T${it.t}_C${it.c}.md
Conteúdo obrigatório do RAG (mínimo ~3.500 palavras):
1. Lista de subtópicos do edital cobertos.
2. Conteúdo técnico completo e correto: definições, regras, exceções, números, prazos, artigos de lei transcritos literalmente quando for legislação.
3. Pegadinhas e padrões recorrentes da ${BANCA} neste assunto.
4. Pelo menos 10 questões reais ou fiéis ao estilo ${BANCA} (enunciado, alternativas, gabarito, fonte).
5. Lista de fontes com URL.
Não invente fatos; marque como "[verificar]" o que não confirmar. Retorne path e words.`,
    { label: `pesq T${it.t}C${it.c}`, phase: 'Pesquisa', model: 'sonnet', schema: SCHEMA }),

  // 2) REDAÇÃO pelo docente PhD
  (r, it) => agent(`${DOCENTE}

Escreva o capítulo ${it.c} – "${it.chapter}" – do TEMA ${it.t} ("${it.theme}") da apostila ${args.concurso}.
Contexto obrigatório (seu RAG): leia por inteiro ${ROOT}\\rag\\T${it.t}_C${it.c}.md e o plano ${ROOT}\\00_PLANO_DE_ENSINO.md. ${it.docs ? `Para fatos do órgão, confirme no documento oficial em ${LOCAL}\\docs\\ e cite o artigo.` : ''} Pode fazer buscas extras se faltar algo.

Grave em ${ROOT}\\temas\\TEMA_${it.t}\\Cap_${pad(it.c)}.md . O capítulo é longo: escreva em várias partes (Write na primeira, depois acrescente com Edit) para não estourar a saída. META: no mínimo ${MINW} palavras.

Estrutura obrigatória, nesta ordem:
1. "# Capítulo ${it.c} – ${it.chapter}" + objetivos de aprendizagem.
2. 🪝 Gancho: situação do dia a dia.
3. 👶 Explicando do zero: cada conceito com analogia concreta; nenhum termo técnico sem definição.
4. Construção em degraus: seções numeradas do simples ao complexo; em cada uma: explicação, exemplo, ✋ "Pare e pense" (pergunta + resposta logo abaixo).
5. Figuras: pelo menos 4 diagramas (blocos \`\`\`mermaid, tabelas ou esquemas), cada um explicado em palavras.
6. 🧩 Exemplos resolvidos passo a passo (mínimo 5).
7. 🎯 Macetes e mnemônicos; ⚠️ Pegadinhas da ${BANCA} (como a banca engana e como escapar).
8. 📄 Resumo de 1 página + 🧠 mapa mental (bloco cercado com três crases e a palavra mapa: linha "centro: nome"; 5 ou 6 ramos "# ramo | item do edital"; 3 a 5 itens "- palavra: explicação de até 70 caracteres").
9. 📝 Bateria de no mínimo ${MINQ} questões no padrão ${BANCA} (enunciado formal, 5 alternativas A–E, sem linguagem adaptada; situações-problema; priorize questões reais adaptadas do RAG${it.docs ? ' e baseadas nos documentos oficiais' : ''}).
10. ✅ Gabarito comentado: para CADA questão, explique em linguagem simples por que a correta está certa (passo a passo) e o erro de CADA alternativa errada.
11. 🔁 Revisão espaçada: o que revisar em 1, 7 e 30 dias.
Confira cada gabarito duas vezes: nenhuma questão pode ter duas respostas ou nenhuma. Retorne path, words, questions.`,
    { label: `docente T${it.t}C${it.c}`, phase: 'Redação', effort: 'high', schema: SCHEMA }),

  // 3) REVISÃO
  (r, it) => agent(`Você é revisor técnico-pedagógico exigente. Revise ${ROOT}\\temas\\TEMA_${it.t}\\Cap_${pad(it.c)}.md (capítulo "${it.chapter}", tema "${it.theme}") usando o RAG ${ROOT}\\rag\\T${it.t}_C${it.c}.md ${it.docs ? `e os documentos oficiais em ${LOCAL}\\docs\\` : ''}.
Verifique e CORRIJA diretamente no arquivo (Edit):
1. Erros de conteúdo, números, prazos, artigos de lei.
2. Cada questão: resolva você mesmo; se o gabarito estiver errado, houver duas corretas ou nenhuma, corrija. Toda alternativa errada precisa ter seu erro explicado.
3. Clareza para leigo total: termo técnico sem definição → defina; parágrafo denso → quebre e acrescente analogia.
4. Mermaid com sintaxe válida (sem parênteses/aspas soltos em rótulos; use ["texto"]).
5. Tamanho: conte as palavras. Se tiver menos de ${MINW - 500}, EXPANDA com mais explicação, exemplos resolvidos e questões comentadas. Se tiver menos de ${MINQ} questões, complete.
Retorne path, words (final), questions (final) e notes (o que corrigiu).`,
    { label: `revisor T${it.t}C${it.c}`, phase: 'Revisão', model: 'sonnet', schema: SCHEMA }),
)

phase('Índices')
await parallel(args.themes.map((t, ti) => () => agent(`Crie ${ROOT}\\temas\\TEMA_${ti + 1}\\00_INDICE.md para o tema "${t.name}": apresentação motivadora em linguagem simples, peso do tema na prova, lista dos capítulos com links relativos (Cap_01.md ...) e para cada capítulo 3 linhas do que se aprende, roteiro de estudo e checklist "estou pronto se...". Leia os títulos dos capítulos existentes na pasta. Retorne o caminho.`, { label: `indice T${ti + 1}`, phase: 'Índices', model: 'sonnet' })))

const out = results.map((r, i) => ({ t: items[i].t, c: items[i].c, chapter: items[i].chapter, ...(r || { failed: true }) }))
const fails = out.filter(o => o.failed)
if (fails.length) log(`${fails.length} capítulos falharam: retome com resumeFromRunId`)
return out
