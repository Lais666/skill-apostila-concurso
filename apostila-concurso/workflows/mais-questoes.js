export const meta = {
  name: 'mais-questoes-outras-materias',
  description: 'Cria 10 questões FGV novas por capítulo nas 6 matérias fora TI; segundo revisor resolve e confere',
  phases: [{ title: 'Gerar' }, { title: 'Conferir' }],
}
const S = 'C:/Users/Instrutor/AppData/Local/Temp/claude/s/248080360721/scratchpad/mq'
const MD = 'C:/Users/Instrutor/AppData/Local/Claude-Data/claude_pzs8sxrjxfjjc/scratch-workspaces/cad655c3-fb02-42fe-9aa6-ee33e3f64719/0ddb51cb-09ec-4672-a129-54be8cb5af8e/scratch-2026-12-22-eddc5a/Apostila_ABDI_MD'
const MAT = {1:'Língua Portuguesa',2:'Raciocínio Lógico',3:'Informática e legislação de informática',4:'Serviços Sociais Autônomos, Lei 11.080, Decreto 5.352 e Estatuto da ABDI',5:'Licitações, Contratos e Convênios da ABDI',6:'Ética e Planejamento Estratégico da ABDI'}
const DICA = {
 1:'Traga frases ou um trecho curto ORIGINAL (2 a 6 linhas, escrito por você, sobre inovação, indústria, serviço público) dentro do próprio enunciado, pois não há texto de apoio separado. Cuidado com questões em que duas alternativas ficam gramaticalmente aceitáveis.',
 2:'Resolva cada questão por escrito (ou com um script Python curto) ANTES de fixar o gabarito; confira que só uma alternativa bate. Comentário com o passo a passo da conta.',
 3:'Atalhos, menus e funções: só os que você confirmar na apostila/pesquisa, sempre dizendo a versão do programa em português. Artigos de lei exatos.',
 4:'Base literal: o texto da lei, decreto e estatuto que está na apostila e na pesquisa. Cite o artigo no comentário. Números, prazos e quantidades exatos.',
 5:'Base literal: os Regulamentos da própria ABDI que estão na apostila e na pesquisa, NÃO a Lei 14.133. Cite o artigo no comentário. Valores e prazos exatos.',
 6:'Base literal: o Regulamento de Ética e Conduta e o Planejamento Estratégico 2024-2029 que estão na apostila e na pesquisa. Cite o artigo no comentário.'}
const Q = {type:'object', properties:{cap:{type:'integer'},s:{type:'string'},o:{type:'array',items:{type:'string'},minItems:5,maxItems:5},a:{type:'integer',minimum:0,maximum:4},e:{type:'string'},x:{type:'array',items:{type:'string'},minItems:5,maxItems:5},item:{type:'string'},item_texto:{type:'string'}}, required:['cap','s','o','a','e','x','item','item_texto']}
const QS = {type:'object', properties:{q:{type:'array',items:Q}}, required:['q']}
const FIX = {type:'object', properties:{respostas:{type:'array',items:{type:'integer'},description:'a SUA resposta (0-4) para cada questão, na ordem; -1 se nenhuma ou mais de uma servir'}, fix:{type:'array', items:{type:'object', properties:{i:{type:'integer'}, motivo:{type:'string'}, remover:{type:'boolean'}, nova:{...Q, description:'questão inteira corrigida (omita se remover)'}}, required:['i','motivo','remover']}}}, required:['respostas','fix']}
const jobs = []
for (const t of [5,4,6,2,1,3]) for (const c of [1,3,5,7]) jobs.push({t, cs:[c,c+1]})
const alvo = (t,c) => Array.from({length:10},(_,k)=>(k*2+t+c)%5).join(', ')
const gen = j => agent(`Você é professor de ${MAT[j.t]} há 30 anos, especialista na banca FGV, preparando alunos para a ABDI 2026. Capítulos ${j.cs.join(' e ')}.
Leia ${j.cs.map(c=>`${S}/t${j.t}c${c}.json`).join(' e ')}: itens do edital do capítulo e as questões que o simulado já tem (NÃO repita o mesmo caso nem a mesma cobrança). Apostila: ${j.cs.map(c=>`${MD}/temas/TEMA_${j.t}/Cap_0${c}.md`).join(' e ')}; pesquisa com fontes: ${j.cs.map(c=>`${MD}/rag/T${j.t}_C${c}.md`).join(' e ')} (arquivos grandes: use grep e leitura parcial). Também não copie questões das baterias da apostila.
Crie EXATAMENTE 10 questões por capítulo (20 no total; campo cap diz o capítulo). Cobre SÓ o que os itens do edital pedem, variando os itens e priorizando o que a FGV mais cobra. Padrão FGV: caso prático ou comando direto, 5 alternativas plausíveis, só UMA correta, distratores de confusões reais. A correta não pode ser sempre a mais longa: alternativas de tamanho parecido.
${DICA[j.t]}
Gabaritos (a = índice 0-4) nesta ordem: ${j.cs.map(c=>`cap ${c}: ${alvo(j.t,c)}`).join('; ')}.
e = comentário do professor (2-4 frases simples: por que a certa está certa e qual é a pegadinha). x = 5 explicações, uma por alternativa, começando com "Correta: " ou "Errada: ", dizendo o erro exato. Não cite letras de alternativas (A, B...) no texto.
item/item_texto = número e texto do item do edital, como no arquivo. Formatação só com HTML simples (<b>, <i>, <u>, <br>), sem markdown. Português do Brasil, com acentos.`, {label:`gerar T${j.t} C${j.cs.join('+')}`, phase:'Gerar', schema:QS, model:'sonnet'})
return await pipeline(jobs, gen, (r, j) => {
  if (!r || !r.q.length) return {j, lista:[], v:null}
  const sem = r.q.map((q,i)=>({i,cap:q.cap,s:q.s,o:q.o}))
  return agent(`Revisor cético de ${MAT[j.t]} para a prova FGV ABDI 2026.
1) Resolva cada questão por conta própria, sem olhar o gabarito do fim, ${j.t===2?'calculando com Python quando houver conta, tabela-verdade ou contagem':'conferindo na fonte'} e grave em respostas. Fontes (grep): ${j.cs.map(c=>`${MD}/rag/T${j.t}_C${c}.md, ${MD}/temas/TEMA_${j.t}/Cap_0${c}.md`).join(', ')}.
QUESTÕES: ${JSON.stringify(sem)}
2) Depois compare com o gabarito e as explicações: ${JSON.stringify(r.q.map((q,i)=>({i,a:q.a,e:q.e,x:q.x,item:q.item})))}
Em fix, aponte SÓ erros reais: gabarito errado, duas corretas ou nenhuma, dado/artigo/prazo errado, explicação que contradiz o gabarito ou cita letra de alternativa, assunto fora dos itens do edital (${S}/t${j.t}cN.json) ou repetição de questão existente nesse arquivo. Mande a questão inteira corrigida em nova (mantendo a posição a quando der); remover=true só se não tiver conserto. fix vazio se estiver tudo certo.`, {label:`conferir T${j.t} C${j.cs.join('+')}`, phase:'Conferir', schema:FIX}).then(v=>({j, lista:r.q, v}))
})