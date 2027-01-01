import sys
p = sys.argv[1]
h = open(p, encoding='utf-8').read()
def rep(a, b, n=1):
    global h
    assert h.count(a) >= 1, a[:80]
    h = h.replace(a, b, n)

# ---------- 1) Revisão espaçada por dias ----------
rep("const BX=['Nova','Aprendendo','Quase lá','Dominada'],BC=['#8d8d85','#e0813a','#c99a00','#2e9e6a'];",
    "const BX=['Nova','Aprendendo','Quase lá','Dominada'],BC=['#8d8d85','#e0813a','#c99a00','#2e9e6a'],INT=[0,1,3,7,15,30];\n"
    "const lv=b=>b>=4?3:b>=3?2:b>=1?1:0;")
rep("try{const old=JSON.parse(localStorage.getItem('abdiCards1')||'{}');for(const i in old)if(old[i]&&st.b[i]===undefined)st.b[i]=3}catch(e){}",
    "try{const old=JSON.parse(localStorage.getItem('abdiCards1')||'{}');for(const i in old)if(old[i]&&st.b[i]===undefined)st.b[i]=4}catch(e){}")
rep("const today=new Date().toISOString().slice(0,10);if(st.day!==today){st.day=today;st.tdy=0}",
    "const _t=new Date(),today=_t.getFullYear()+'-'+String(_t.getMonth()+1).padStart(2,'0')+'-'+String(_t.getDate()).padStart(2,'0');if(st.day!==today){st.day=today;st.tdy=0}\n"
    "st.d=st.d||{};if(!st.v2){for(const i in st.b){if(st.b[i]>=3){st.b[i]=4}if(st.b[i]>0&&!st.d[i])st.d[i]=today}st.v2=1}\n"
    "const addD=n=>{const x=new Date(_t);x.setDate(x.getDate()+n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};\n"
    "const due=i=>(st.b[i]||0)>0&&(st.d[i]||today)<=today;window.abdiDue=()=>C.reduce((n,c,i)=>n+(due(i)?1:0),0);\n"
    "let sess={};")
rep("function build(){queue=C.map((c,i)=>i).filter(i=>inF(i)&&(st.b[i]||0)<3);queue.sort((a,b)=>(TEMA[C[a][0]]-TEMA[C[b][0]])||(CAPN[a]-CAPN[b])||(a-b));next()}",
    "function build(){sess={};const rv=C.map((c,i)=>i).filter(i=>inF(i)&&due(i)),nw=C.map((c,i)=>i).filter(i=>inF(i)&&!(st.b[i]>0));"
    "const o=(a,b)=>(TEMA[C[a][0]]-TEMA[C[b][0]])||(CAPN[a]-CAPN[b])||(a-b);rv.sort(o);nw.sort(o);queue=rv.concat(nw);"
    "$('fcmode').innerHTML=rv.length?`🔁 <b>${rv.length}</b> para revisar hoje, depois fichas novas`:'✨ Nada para revisar hoje: fichas novas na ordem da apostila';next()}")
rep("const ids=C.map((c,i)=>i).filter(inF),n=[0,0,0,0];ids.forEach(i=>n[st.b[i]||0]++);",
    "const ids=C.map((c,i)=>i).filter(inF),n=[0,0,0,0];ids.forEach(i=>n[lv(st.b[i]||0)]++);")
rep("const [t,q,a,ed]=C[cur],b=st.b[cur]||0;", "const [t,q,a,ed]=C[cur],b=lv(st.b[cur]||0);")
rep("$('bok').onclick=()=>{if(cur===undefined)return;const b=Math.min(3,(st.b[cur]||0)+1);st.b[cur]=b;st.stk++;st.tdy++;save();if(b<3)queue.splice(Math.min(8+b*6,queue.length),0,cur);",
    "$('bok').onclick=()=>{if(cur===undefined)return;let b=(st.b[cur]||0);if(sess[cur]){b=Math.max(b,1)}else{b=Math.min(5,b+1)}st.b[cur]=b;st.d[cur]=addD(sess[cur]?1:INT[b]);st.stk++;st.tdy++;save();")
rep("$('bno').onclick=()=>{if(cur===undefined)return;st.b[cur]=0;",
    "$('bno').onclick=()=>{if(cur===undefined)return;sess[cur]=1;st.b[cur]=Math.max(1,Math.floor((st.b[cur]||0)/2));st.d[cur]=today;")
rep("$('cq').textContent='Você dominou todas as fichas deste filtro! Escolha outro capítulo ou matéria.';",
    "$('cq').textContent='Acabou por hoje neste filtro! As fichas voltam sozinhas no dia certo de revisar. Escolha outro capítulo para ver fichas novas.';")
rep('<div class="fcbar" id="pbar" aria-hidden="true"></div>',
    '<div class="fcmode" id="fcmode"></div><div class="fcbar" id="pbar" aria-hidden="true"></div>')
rep('Como funciona: cada ficha tem 4 níveis. <b>Sabia</b> sobe um nível; <b>Errei</b> volta para o começo e a ficha reaparece daqui a pouco. Com 3 acertos ela vira <b>Dominada</b> e sai da rodada.',
    'Como funciona (revisão espaçada): cada <b>Sabia</b> empurra a ficha para mais longe: ela volta em <b>1, 3, 7, 15 e 30 dias</b>. <b>Errei</b> faz a ficha reaparecer daqui a pouco e voltar amanhã. Todo dia o site mostra primeiro as fichas que vencem hoje e depois as novas. Dominada = acertou 4 vezes em dias diferentes.')
rep('.fcbar{display:flex;', '.fcmode{font-size:14px;color:var(--soft);margin:0 0 6px}.fcbar{display:flex;')

# ---------- 2) Caderno de erros: registrar nos simulados ----------
rep("function answer(i){if(answered)return;answered=true;const q=sim.q[ord[pos]],ok=i===q.a;if(ok)score++;else if(q.ed){(errIt[q.ed.i]=errIt[q.ed.i]||{t:q.ed.t,n:0}).n++}",
    "function answer(i){if(answered)return;answered=true;const q=sim.q[ord[pos]],ok=i===q.a;if(ok)score++;else if(q.ed){(errIt[q.ed.i]=errIt[q.ed.i]||{t:q.ed.t,n:0}).n++}\n"
    "if(!ok&&window.abdiErr){const sm=D.sims.find(x=>x.id===sim.id.slice(0,2));window.abdiErr('s:'+sim.id+':'+(q.n||ord[pos]),{src:'Simulado · '+sim.n,mat:sm?sm.n:sim.n,q:{s:q.s,o:q.o,a:q.a,e:q.e,x:q.x,ed:q.ed,t:q.t!=null?D.textos[q.t]:null}})}")
# atalho para abrir simulado de capítulo (usado pela tela Hoje)
rep("fetch('sim.json').then(r=>r.json()).then(j=>{D=j;",
    "window.abdiSim=(m,c)=>{if(!D)return false;const al={'TI':'t7','Licitações':'t5','Português':'t1','ABDI':'t4','Ética':'t6','Lógica':'t2','Informática':'t3'};const k=Object.keys(al).find(x=>m.startsWith(x));if(!k)return false;start(al[k]+'c'+c);return true};\n"
    "fetch('sim.json').then(r=>r.json()).then(j=>{D=j;")

# ---------- seção caderno de erros ----------
ERR_SEC = r'''<section class="band errs" id="erros"><div class="wrap">
<h2>🩹 Caderno de erros</h2>
<p class="sub">Toda questão que você erra nos simulados e na prova simulada vem parar aqui. Refaça até acertar <b>2 vezes seguidas</b>: aí ela sai do caderno. É aqui que estão os pontos que a prova vai cobrar de você.</p>
<div id="errbox"></div>
<div id="errq"></div>
</div></section>
'''
ERR_CSS = r'''
.errs{background:#f1eef6}.errg{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 14px}.errg button{min-height:44px;border-radius:999px;padding:0 14px;border:1px solid #cfc6e0;background:#fafaf8;font-size:15px}.errg button.on{background:#5b3fa6;color:#fff;border-color:#5b3fa6}
.errg .n{display:inline-block;min-width:22px;padding:1px 7px;margin-left:6px;border-radius:999px;background:#d92a62;color:#fff;font-size:12px;font-weight:800}.errg button.on .n{background:#fff;color:#5b3fa6}
.errst{display:flex;gap:10px;flex-wrap:wrap;margin:8px 0}.errst span{background:#fafaf8;border:1px solid #d5d5ce;border-radius:12px;padding:8px 12px;font-size:14px}
.errsrc{font-size:13px;color:var(--soft);margin-bottom:6px}.errok{display:inline-block;margin-left:6px;font-size:12px;font-weight:700;color:#2e9e6a}
.errgo{width:100%;min-height:52px;border-radius:14px;border:0;background:#5b3fa6;color:#fff;font-size:17px;font-weight:700}
.emp{background:#fafaf8;border:2px dashed #cfc6e0;border-radius:16px;padding:20px;text-align:center;color:var(--soft)}
'''
ERR_JS = r'''<script>(()=>{const K='abdiErros1',$=id=>document.getElementById(id);let E={};try{E=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(E))}catch(e){}};
const dstr=()=>{const t=new Date();return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')};
window.abdiErr=(k,o)=>{const x=E[k]||Object.assign({n:0},o);x.n=(x.n||0)+1;x.ok=0;x.d=dstr();x.src=o.src;E[k]=x;save();draw()};
window.abdiErrCount=()=>Object.keys(E).length;
let fil='Todas',list=[],pos=0,done=false,fixed=0;
function draw(){const ks=Object.keys(E),by={};ks.forEach(k=>{by[E[k].mat]=(by[E[k].mat]||0)+1});const box=$('errbox');if(!box)return;
if(!ks.length){box.innerHTML='<div class="emp">🎉 Caderno vazio. Faça simulados por capítulo: cada questão errada aparece aqui para você refazer.</div>';$('errq').innerHTML='';return}
if(fil!=='Todas'&&!by[fil])fil='Todas';
box.innerHTML=`<div class="errst"><span>📒 <b>${ks.length}</b> questões para refazer</span><span>🔁 acerte 2 vezes seguidas para tirar do caderno</span></div>
<div class="errg">${['Todas',...Object.keys(by).sort()].map(m=>`<button data-m="${m}" class="${m===fil?'on':''}">${m}<span class="n">${m==='Todas'?ks.length:by[m]}</span></button>`).join('')}</div>
<button class="errgo" id="errgo">Refazer ${fil==='Todas'?'todas':fil} (${fil==='Todas'?ks.length:by[fil]}) ➜</button>`;
box.querySelectorAll('.errg button').forEach(b=>b.onclick=()=>{fil=b.dataset.m;draw()});$('errgo').onclick=go}
function go(){list=Object.keys(E).filter(k=>fil==='Todas'||E[k].mat===fil).sort((a,b)=>(E[b].n-E[a].n));pos=0;fixed=0;show();$('erros').scrollIntoView({behavior:'smooth'})}
function show(){const qa=$('errq');done=false;if(pos>=list.length){qa.innerHTML=`<div class="qbox res" style="margin-top:14px"><div class="big">Rodada concluída</div><p>${fixed?fixed+' questão(ões) saíram do caderno. ':''}Volte amanhã e refaça as que sobraram: repetir em dias diferentes é o que fixa.</p></div>`;draw();return}
const k=list[pos],x=E[k],q=x.q;qa.innerHTML=`<div class="qbox" style="margin-top:14px"><div class="errsrc">Questão ${pos+1} de ${list.length} · ${x.src} · errou ${x.n}x${x.ok?'<span class="errok">✔ acertou 1x, falta 1</span>':''}</div>
${q.ed?`<div class="qed">🎯 Edital, item <b>${q.ed.i}</b>: ${q.ed.t}</div>`:''}${q.t?`<details class="txt"><summary>Ler o texto de apoio</summary>${q.t}</details>`:''}
<div class="qtext">${q.s}</div><ol class="alts">${q.o.map((o,i)=>`<li><button data-i="${i}"><b>${'ABCDE'[i]}</b><span>${o}</span></button></li>`).join('')}</ol><div id="errfb"></div></div>`;
qa.querySelectorAll('.alts button').forEach(b=>b.onclick=()=>ans(+b.dataset.i))}
function ans(i){if(done)return;done=true;const k=list[pos],x=E[k],q=x.q,ok=i===q.a,qa=$('errq');
qa.querySelectorAll('.alts button').forEach(b=>{const j=+b.dataset.i;b.disabled=true;if(j===q.a)b.classList.add('right');else if(j===i)b.classList.add('wrong');
if(q.x&&q.x[j]){const d=document.createElement('div');d.className='why '+(j===q.a?'c':'e');d.innerHTML='<b>'+(j===q.a?'✔ Certa: ':'✘ Errada: ')+'</b>';d.appendChild(document.createTextNode(String(q.x[j]).replace(/^(Correta|Errada):\s*/,'')));b.parentNode.appendChild(d)}});
let msg;if(ok){x.ok=(x.ok||0)+1;if(x.ok>=2){delete E[k];fixed++;msg='🎉 Acertou de novo! Esta saiu do caderno.'}else msg='✔ Acertou! Acerte mais uma vez, em outro dia, para ela sair.'}else{x.ok=0;x.n++;msg='✘ Errou de novo. Leia com calma a explicação de cada alternativa.'}
save();$('errfb').innerHTML=`<div class="exp"><div class="verd ${ok?'ok':'bad'}">${msg}</div>${q.e?'<details style="margin-top:8px"><summary style="cursor:pointer;font-weight:700;min-height:32px">Comentário completo do professor</summary>'+q.e+'</details>':''}</div><button class="ok" id="errnx" style="margin-top:12px;width:100%">${pos+1<list.length?'Próxima':'Ver resultado'}</button>`;
$('errnx').onclick=()=>{pos++;show()}}
draw();})();</script>
'''

# ---------- 3) Tela Hoje ----------
HOJE_SEC = r'''<section class="band hoje" id="hoje"><div class="wrap"><div id="hojebox"></div></div></section>
'''
HOJE_CSS = r'''
.hoje{background:linear-gradient(180deg,#e8eef5,#f4f4f1)}.hj-top{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;flex-wrap:wrap}
.hj-top h2{margin:0}.hj-cd{background:#2f5f8f;color:#fff;border-radius:14px;padding:8px 14px;text-align:center;line-height:1.1}.hj-cd b{font-size:26px;display:block}.hj-cd small{font-size:12px}
.hj-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:14px 0}
.hj-k{background:#fafaf8;border:1px solid #d5d5ce;border-radius:16px;padding:14px;text-align:left;font:inherit;color:inherit;cursor:pointer;min-height:96px;box-shadow:0 3px 0 #d5d5ce}
.hj-k .e{font-size:26px}.hj-k b{display:block;font-size:24px;margin-top:4px}.hj-k span{font-size:13px;color:var(--soft)}.hj-k.go{border-color:#2f5f8f}
.hj-l{background:#fafaf8;border:1px solid #d5d5ce;border-radius:16px;padding:6px 14px;margin-top:6px}
.hj-t{display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-top:1px solid #e6e6e0;font-size:15px;line-height:1.4}.hj-t:first-child{border-top:0}
.hj-t .tb{flex:0 0 auto;min-height:34px;border-radius:10px;border:2px solid #2f5f8f;background:none;color:#2f5f8f;font-weight:700;padding:0 10px;font-size:13px}
.hj-t.ced{font-size:13px;color:#5a3c00;background:#fff8e1;border-radius:8px;padding:6px 8px;border-top:0;margin:2px 0}
.hj-done{display:flex;align-items:center;gap:10px;margin-top:12px;min-height:52px;background:#fafaf8;border:2px solid #2e9e6a;border-radius:14px;padding:0 14px;font-weight:700;color:#1f6e49;cursor:pointer}
.hj-done input{width:22px;height:22px}.hj-done.ok{background:#e4f5ec}
'''
HOJE_JS = r'''<script>(()=>{const $=id=>document.getElementById(id),t=new Date(),ds=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'),hoje=ds(t);
const D=window.abdiCrono||[],KC='abdiCrono1';let S={};try{S=JSON.parse(localStorage.getItem(KC)||'{}')}catch(e){}
const W=['domingo','segunda','terça','quarta','quinta','sexta','sábado'],M=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const dias=Math.max(0,Math.round((new Date('2027-02-21T12:00')-new Date(hoje+'T12:00'))/864e5));
let day=D.find(x=>x[0]===hoje)||D.find(x=>x[0]>hoje);
function draw(){const due=window.abdiDue?window.abdiDue():0,er=window.abdiErrCount?window.abdiErrCount():0;
let tasks='';if(day){tasks=day[2].map(s=>{const m=s.match(/Simulados › ([^›]+?) › Cap\. (\d+)/);const ced=s.startsWith('🎯');
return `<div class="hj-t${ced?' ced':''}"><span style="flex:1">${s}</span>${m?`<button class="tb" data-m="${m[1]}" data-c="${m[2]}">Fazer ➜</button>`:''}</div>`}).join('')}
const x=day?new Date(day[0]+'T12:00'):null,ok=day&&S[day[0]];
$('hojebox').innerHTML=`<div class="hj-top"><div><div class="sub" style="margin:0">${W[t.getDay()]}, ${t.getDate()} de ${M[t.getMonth()]}</div><h2>☀️ Seu dia de estudo</h2></div><div class="hj-cd"><b>${dias}</b><small>dias para a prova</small></div></div>
<div class="hj-g"><button class="hj-k go" id="hjc"><span class="e">🃏</span><b>${due}</b><span>fichas para revisar hoje</span></button>
<button class="hj-k go" id="hje"><span class="e">🩹</span><b>${er}</b><span>questões no caderno de erros</span></button>
<a class="hj-k" href="prova.html" style="text-decoration:none"><span class="e">📝</span><b>3h30</b><span>prova simulada completa</span></a></div>
${day?`<div class="sub" style="margin:6px 0 0;font-weight:700">📅 ${day[0]===hoje?'Tarefas de hoje':'Próximo dia do cronograma: '+x.getDate()+' de '+M[x.getMonth()]} · ⏱ ${day[3]>=60?Math.floor(day[3]/60)+'h'+(day[3]%60?String(day[3]%60).padStart(2,'0'):''):day[3]+' min'}</div>
<div class="hj-l">${tasks}</div><label class="hj-done${ok?' ok':''}"><input type="checkbox" id="hjok"${ok?' checked':''}> ${ok?'Dia concluído! 🎉':'Marcar o dia como concluído'}</label>`:'<p class="sub">O cronograma acabou. Boa prova! 🍀</p>'}`;
$('hjc').onclick=()=>$('cards').scrollIntoView({behavior:'smooth'});$('hje').onclick=()=>$('erros').scrollIntoView({behavior:'smooth'});
const cb=$('hjok');if(cb)cb.onchange=()=>{try{S=JSON.parse(localStorage.getItem(KC)||'{}')}catch(e){}if(cb.checked)S[day[0]]=1;else delete S[day[0]];localStorage.setItem(KC,JSON.stringify(S));
const c=document.getElementById('d'+day[0]);if(c){c.classList.toggle('ok',cb.checked);const i=c.querySelector('input');if(i)i.checked=cb.checked}draw()};
$('hojebox').querySelectorAll('.tb').forEach(b=>b.onclick=()=>{if(!(window.abdiSim&&window.abdiSim(b.dataset.m,b.dataset.c)))$('simulado').scrollIntoView({behavior:'smooth'})})}
draw();setTimeout(draw,1500);document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw()});
document.addEventListener('click',e=>{if(e.target.closest('#bok,#bno,#errnx,.alts button'))setTimeout(draw,300)});})();</script>
'''

# expor cronograma
rep("],K='abdiCrono1',S=JSON.parse(localStorage.getItem(K)||'{}'),L=document.getElementById('clist');",
    "],K='abdiCrono1',S=JSON.parse(localStorage.getItem(K)||'{}'),L=document.getElementById('clist');window.abdiCrono=D;")

first_sec = h.find('<section class="band pdfs" id="pdfs">')
h = h[:first_sec] + HOJE_SEC + h[first_sec:]
rep('<section class="band sim" id="simulado">', ERR_SEC + '<section class="band sim" id="simulado">')
rep('</style>', ERR_CSS + HOJE_CSS + '</style>')
rep('</body>', ERR_JS + HOJE_JS + '</body>')
rep('<a href="#pdfs">📚 Apostilas PDF</a>', '<a href="#hoje">☀️ Hoje</a><a href="#erros">🩹 Erros</a><a href="#pdfs">📚 Apostilas PDF</a>')
open(p, 'w', encoding='utf-8').write(h)
print('ok')
