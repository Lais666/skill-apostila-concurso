export const meta = {
  name: 'conferir-conteudo',
  description: 'Confere fichas, explicações, simulados e provas; cada erro achado passa por um segundo revisor',
  phases: [{ title: 'Conferir' }, { title: 'Confirmar' }],
}
const V = 'C:/Users/Instrutor/AppData/Local/Temp/claude/s/248080360721/scratchpad/vf'
const MD = 'C:/Users/Instrutor/AppData/Local/Claude-Data/claude_pzs8sxrjxfjjc/scratch-workspaces/cad655c3-fb02-42fe-9aa6-ee33e3f64719/0ddb51cb-09ec-4672-a129-54be8cb5af8e/scratch-2026-12-22-eddc5a/Apostila_ABDI_MD'
const FIND = {type:'object', properties:{achados:{type:'array', items:{type:'object', properties:{
  id:{type:'string'}, gravidade:{type:'string', enum:['erro','duvida']},
  problema:{type:'string', description:'O que está errado, em 1-2 frases'},
  fonte:{type:'string', description:'Base: lei/artigo, norma, documento ABDI, conceito técnico consagrado, ou trecho do rag/apostila'},
  correcao:{type:'string', description:'JSON com SOMENTE os campos a substituir. Fichas: resposta, ou explicacao.{an,pa,vs,ex,pg,mn}. Questões: s, o (lista de 5), a (índice 0-4), e, x (lista de 5). Vazio se for só dúvida.'}},
  required:['id','gravidade','problema','fonte','correcao']}}}, required:['achados']}
const VER = {type:'object', properties:{v:{type:'array', items:{type:'object', properties:{id:{type:'string'}, aceitar:{type:'boolean'}, motivo:{type:'string'}, correcao_final:{type:'string', description:'JSON final a aplicar (pode ajustar a proposta). Vazio se rejeitar.'}}, required:['id','aceitar','motivo','correcao_final']}}}, required:['v']}
const N = 68
const res = await pipeline(Array.from({length:N},(_, k)=>k),
  k => agent(`Você é revisor técnico rigoroso de material para a prova FGV da ABDI 2026 (Analista de TI). Leia ${V}/j${k}.json ("kind" diz se são flashcards ou questões; "tema" 1-7: 1 Português, 2 Lógica, 3 Informática, 4 SSA/Lei 11.080/Decreto 5.352/Estatuto ABDI, 5 Licitações/Contratos/Convênios (Regulamento de Licitações e Contratos da ABDI, Lei 13.019 quando couber), 6 Ética/Código de conduta/missão ABDI, 7 Desenvolvimento de TI).
Confira CADA item:
- Flashcards: a resposta está correta e completa para o que a pergunta pede? A "explicacao" (analogia, passos, esquema, exemplo, pegadinha, macete) tem algum erro de fato ou contradiz a resposta?
- Questões: o gabarito "a" (índice 0=A … 4=E) é a única alternativa correta? Alguma outra também está certa, ou a marcada está errada? O enunciado é ambíguo? As explicações "x" de cada alternativa e o comentário "e" estão corretos e batem com o gabarito? Em Lógica, refaça a conta. Em Português, confira a regra gramatical. Em código, execute mentalmente.
Fontes: use seu conhecimento e a pesquisa em ${MD}/rag/T<tema>_C<cap>.md e ${MD}/temas/TEMA_<tema>/Cap_0<cap>.md (use grep para achar o trecho; não leia arquivos inteiros). Normas da ABDI (Regulamento de Licitações e Contratos, Estatuto, Código de Ética) valem mais que a Lei 14.133 para a ABDI, que é serviço social autônomo e não segue a 14.133.
Só registre o que você tem CERTEZA que está errado ("erro", com correção pronta) ou forte suspeita ("duvida"). Não registre estilo, redação ou preferências. Lista vazia é uma resposta válida.`,
    {label:`conferir ${k+1}`, phase:'Conferir', schema:FIND, model:'sonnet'}),
  (r, k) => {
    const a = (r && r.achados || []).filter(x => x.gravidade==='erro' || x.gravidade==='duvida')
    if (!a.length) return {k, achados:[], v:[]}
    return agent(`Outro revisor apontou possíveis erros no lote ${V}/j${k}.json (material para a prova FGV ABDI 2026). Seu papel é ser cético: confirme cada achado só se o material estiver de fato errado, e verifique se a correção proposta está certa e completa (em questões, se mudar o gabarito, as explicações x e o comentário e precisam acompanhar; a correção não pode criar outra alternativa certa).
Fontes: seu conhecimento e ${MD}/rag e ${MD}/temas (grep). Para a ABDI valem o Regulamento de Licitações e Contratos, o Estatuto e o Código de Ética dela, não a Lei 14.133.
Achados:
${JSON.stringify(a)}
Para cada id, devolva aceitar (true/false), o motivo e a correcao_final em JSON (só campos a substituir; para "duvida" sem certeza, aceitar=false).`,
      {label:`confirmar ${k+1}`, phase:'Confirmar', schema:VER}).then(v => ({k, achados:a, v:(v&&v.v)||[]}))
  })
return res
