export const meta = {
  name: 'ti-mais-conteudo',
  description: 'Gera fichas (com explicação de ameba) e questões FGV de TI por capítulo; segundo revisor confere',
  phases: [{ title: 'Gerar' }, { title: 'Conferir' }],
}
const S = 'C:/Users/Instrutor/AppData/Local/Temp/claude/s/248080360721/scratchpad/ti'
const MD = 'C:/Users/Instrutor/AppData/Local/Claude-Data/claude_pzs8sxrjxfjjc/scratch-workspaces/cad655c3-fb02-42fe-9aa6-ee33e3f64719/0ddb51cb-09ec-4672-a129-54be8cb5af8e/scratch-2026-12-22-eddc5a/Apostila_ABDI_MD'
const ADD = {1:34,2:35,3:38,4:35,5:40,6:27,7:13,8:16}
const EXP = {type:'object', properties:{ic:{type:'string'},an:{type:'string'},pa:{type:'array',items:{type:'string'}},vs:{type:'array',items:{type:'array',items:{type:'string'}}},ex:{type:'string'},pg:{type:'string'},mn:{type:'string'}}, required:['ic','an','pa','vs','ex','pg','mn']}
const CARDS = {type:'object', properties:{f:{type:'array', items:{type:'object', properties:{q:{type:'string'},a:{type:'string'},item:{type:'string'},item_texto:{type:'string'},exp:EXP}, required:['q','a','item','item_texto','exp']}}}, required:['f']}
const QS = {type:'object', properties:{q:{type:'array', items:{type:'object', properties:{s:{type:'string'},o:{type:'array',items:{type:'string'}},a:{type:'integer'},e:{type:'string'},x:{type:'array',items:{type:'string'}},item:{type:'string'},item_texto:{type:'string'}}, required:['s','o','a','e','x','item','item_texto']}}}, required:['q']}
const FIX = {type:'object', properties:{fix:{type:'array', items:{type:'object', properties:{i:{type:'integer', description:'posição (0-based) na lista'}, remover:{type:'boolean'}, motivo:{type:'string'}, correcao:{type:'string', description:'JSON com os campos a substituir (vazio se remover)'}}, required:['i','remover','motivo','correcao']}}}, required:['fix']}
const LET = 'ABCDE'
const jobs = []
for (let c=1;c<=8;c++){ jobs.push({c,t:'f'}); jobs.push({c,t:'q'}) }
const gen = j => {
  const base = `Você é professor de TI com 30 anos de experiência preparando para a FGV. Leia ${S}/in${j.c}.json: capítulo ${j.c} de TI da apostila ABDI 2026 (Analista de TI), com os itens do edital do capítulo, as fichas e questões que já existem (NÃO repita assunto já coberto do mesmo jeito). A apostila completa está em ${MD}/temas/TEMA_7/Cap_0${j.c}.md e a pesquisa em ${MD}/rag/T7_C${j.c}.md (use grep/leitura parcial). Foque SÓ no que os itens do edital pedem, priorizando o que a FGV mais cobra. Tudo precisa estar tecnicamente correto. Português do Brasil.`
  if (j.t==='f') return agent(base+`
Crie EXATAMENTE ${ADD[j.c]} fichas (flashcards) novas: q = pergunta curta e direta; a = resposta de 1-2 frases (≤ 220 caracteres), com o dado que a FGV cobra; item/item_texto = item do edital (número e texto, como aparece no arquivo).
Para cada ficha, exp = explicação para quem não sabe nada ("nível ameba"), mostrada quando o aluno erra: ic (1 emoji), an (analogia do dia a dia ≤ 200 car.), pa (2-4 passos ≤ 110 car.), vs (2-4 pares [rótulo, valor ≤ 60 car.]), ex (exemplo concreto, de preferência na ABDI/serviço público, ≤ 200), pg (pegadinha da FGV ≤ 180), mn (macete ≤ 110). Explique termos técnicos entre parênteses.`, {label:`fichas cap ${j.c}`, phase:'Gerar', schema:CARDS, model:'sonnet'})
  const alvo = Array.from({length:15},(_,k)=>LET[(k+j.c)%5]).join(', ')
  return agent(base+`
Crie EXATAMENTE 15 questões novas de múltipla escolha no padrão FGV (enunciado com caso prático contextualizado, muitas vezes numa agência pública; 5 alternativas plausíveis, só UMA correta; distratores baseados em confusões reais). Código, quando houver, em <pre><code> com indentação correta.
Gabaritos, nesta ordem: ${alvo} (a = índice 0-4).
e = comentário do professor (2-4 frases, por que a certa está certa e a pegadinha); x = lista de 5 explicações, uma por alternativa, começando com "Correta: " ou "Errada: ".
item/item_texto = item do edital cobrado.`, {label:`questões cap ${j.c}`, phase:'Gerar', schema:QS, model:'sonnet'})
}
const out = await pipeline(jobs, gen, (r, j) => {
  const lista = r ? (j.t==='f' ? r.f : r.q) : []
  if (!lista || !lista.length) return {j, lista:[], fix:[]}
  return agent(`Revisor cético de TI para a prova FGV ABDI 2026. Confira esta lista de ${j.t==='f'?'fichas (com explicação exp)':'questões de múltipla escolha'} do capítulo ${j.c}:
${JSON.stringify(lista)}
Aponte SÓ erros reais: fato técnico errado, resposta incompleta ou ambígua, ${j.t==='q'?'gabarito errado, mais de uma alternativa correta, explicações x ou e que não batem com o gabarito, código que não faz o que a questão diz,':'explicação que contradiz a resposta,'} ou fora dos itens do edital (${S}/in${j.c}.json). Para confirmar use seu conhecimento e ${MD}/rag/T7_C${j.c}.md (grep).
Para cada problema: i (posição), remover (true se não tiver conserto simples), motivo e correcao (JSON só com os campos a trocar). Lista vazia se estiver tudo certo.`, {label:`conferir ${j.t==='f'?'fichas':'questões'} ${j.c}`, phase:'Conferir', schema:FIX}).then(v => ({j, lista, fix:(v&&v.fix)||[]}))
})
return out
