# Tempo por questão: simulados (index.html), prova (prova.html) e painel. Uso: python tempo.py <pasta do site>
import sys,re,os
os.chdir(sys.argv[1])
h=open('index.html',encoding='utf-8').read()
def rep(a,b):
    global h
    assert h.count(a)==1,(h.count(a),a[:80]);h=h.replace(a,b,1)
# ---- simulado ----
rep("let D=null,sim=null,mat=null,ord=[],pos=0,score=0,answered=false;",
"""let D=null,sim=null,mat=null,ord=[],pos=0,score=0,answered=false;
// tempo por questão: só conta com a questão visível na tela; teto de 10 min
let tAc=0,tLast=0,tOn=false,tVis=true,tLog=[];const TM=180,TX=210,tf=s=>{s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},tc=s=>s<=TM?'ok':s<=TX?'md':'hi';
const tTick=()=>{const n=Date.now();if(tOn&&tVis&&!document.hidden&&n-tLast<3000)tAc=Math.min(600,tAc+(n-tLast)/1000);tLast=n;if(tOn){const e=document.getElementById('qtm');if(e){e.textContent='⏱ '+tf(Math.floor(tAc));e.className='qtm '+tc(tAc)}}};setInterval(tTick,1000);
document.addEventListener('visibilitychange',()=>{tLast=Date.now()});
function tRes(){const n=tLog.length;if(!n)return'';const md=tLog.reduce((s,x)=>s+x.s,0)/n,sl=tLog.filter(x=>x.s>TX),fx=tLog.filter(x=>!x.ok&&x.s<30),sd=tLog.slice().sort((a,b)=>b.s-a.s)[0];
return `<div class="tmr"><b>⏱ Seu ritmo: ${tf(md)} por questão</b><p>${md<=TM?'Dentro da meta de 3:00. Nesse ritmo sobra tempo para revisar e passar o gabarito.':md<=TX?'Um pouco acima da meta de 3:00. Na prova cabem no máximo 3:30 por questão.':'Acima de 3:30, o máximo que cabe na prova (60 questões em 3h30).'}</p><div class="tmb">${tLog.map((x,i)=>`<i class="${tc(x.s)}" style="height:${Math.max(8,Math.min(100,x.s/TX*70))}%" title="Questão ${i+1}: ${tf(x.s)}"><em>${x.ok?'✔':'✘'}</em></i>`).join('')}</div><p class="sub" style="font-size:13px">Cada barra é uma questão, na ordem em que você fez. A mais demorada levou ${tf(sd.s)}.${sl.length?` Passaram de 3:30: ${sl.length}.`:''}${fx.length?` Erradas em menos de 30 segundos: ${fx.length}. Leia o enunciado com mais calma.`:''}</p></div>`}""")
rep("pos=0;score=0;errIt={};drawPicks();show();","pos=0;score=0;errIt={};tLog=[];drawPicks();show();")
rep("const q=sim.q[ord[pos]];\nqa.innerHTML=","const q=sim.q[ord[pos]];tAc=0;tLast=Date.now();tOn=true;\nqa.innerHTML=")
rep("<span>Questão ${pos+1} de ${ord.length} · acertos ${score}</span></div>","<span>Questão ${pos+1} de ${ord.length} · acertos ${score}</span><span class=\"qtm ok\" id=\"qtm\">⏱ 0:00</span></div>")
rep("answered=true;const q=sim.q[ord[pos]],ok=i===q.a;","answered=true;tTick();tOn=false;const q=sim.q[ord[pos]],ok=i===q.a;tLog.push({s:tAc,ok});")
rep("window.abdiStat(sm0?sm0.n:sim.n,ok)}","if(window.abdiTempo)window.abdiTempo(sm0?sm0.n:sim.n,tAc,ok);window.abdiStat(sm0?sm0.n:sim.n,ok)}")
rep("'Errou. A resposta é '+'ABCDE'[q.a]+'.'}</div>","'Errou. A resposta é '+'ABCDE'[q.a]+'.'}</div><p class=\"qtl ${tc(tAc)}\">⏱ Você levou ${tf(tAc)}${tAc>TX?': passou do máximo de 3:30':tAc>TM?': um pouco acima da meta de 3:00':!ok&&tAc<30?': rápido demais, leia com calma':''}</p>")
rep('<button class="ok" id="again">','${tRes()}<button class="ok" id="again">')
rep("window.abdiLazy(document.getElementById('simulado'),loadD,200);","if('IntersectionObserver' in window)new IntersectionObserver(e=>{tVis=e[e.length-1].isIntersecting;tLast=Date.now()}).observe(qa);\nwindow.abdiLazy(document.getElementById('simulado'),loadD,200);")
# ---- painel ----
rep("const col=p=>p==null","""window.abdiTempo=(m,s,ok)=>{if(!(s>=2))return;const T=L('abdiTempo1')||{},k=abdiNorm(m),x=T[k]||{n:0,t:0,l:0,f:0};x.n++;x.t+=Math.round(s);if(s>210)x.l++;if(!ok&&s<30)x.f++;T[k]=x;try{localStorage.setItem('abdiTempo1',JSON.stringify(T))}catch(e){}};
const QN={TI:20,'Licitações':8,'Português':8,ABDI:8,'Lógica':6,'Informática':6,'Ética':4},tf=s=>{s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function ritmo(){const T=L('abdiTempo1')||{},ks=Object.values(T);const n=ks.reduce((a,x)=>a+x.n,0);const tit='<h3 style="margin:18px 0 0;font-size:17px">⏱ Seu ritmo por questão</h3>';
if(!n)return tit+'<p class="sub" style="font-size:14px">Ainda sem dados. Faça um simulado ou a prova simulada e o tempo de cada questão aparece aqui.</p>';
const md=ks.reduce((a,x)=>a+x.t,0)/n,tot=MAT.reduce((a,[k])=>a+QN[k]*(T[k]?T[k].t/T[k].n:md),0)/60,hm=Math.floor(tot/60)+'h'+String(Math.floor(tot%60)).padStart(2,'0'),c=s=>s<=180?'#2e9e6a':s<=210?'#e3a505':'#d92a62';
const l=ks.reduce((a,x)=>a+x.l,0),f=ks.reduce((a,x)=>a+x.f,0);
return tit+`<div class="pf-rt"><p><b>Nesse ritmo, a prova inteira levaria ${hm}</b> (o limite é 3h30). ${tot<=180?'Sobra tempo para revisar e passar o gabarito.':tot<=210?'Cabe, mas sobra pouco para revisar e passar o gabarito.':'Não dá tempo: treine as matérias em vermelho.'}${n<30?' Com poucas questões feitas, é só uma estimativa.':''}</p>
${MAT.map(([k,nome])=>{const x=T[k],s=x?x.t/x.n:null;return `<div class="pf-r"><span>${k}</span><div class="pf-bar"><i style="width:${s==null?0:Math.min(100,Math.round(s/300*100))}%;background:${s==null?'#b9b9b1':c(s)}"></i></div><span>${s==null?'sem dados':tf(s)+' ('+x.n+')'}</span></div>`}).join('')}
<p class="sub" style="font-size:13px;margin:8px 0 0">Meta: até 3:00 por questão (verde). Máximo que cabe na prova: 3:30. Entre parênteses, quantas questões foram medidas.${l?` Passaram de 3:30: ${l}.`:''}${f?` Erradas em menos de 30 segundos: ${f}.`:''}</p></div>`}
const col=p=>p==null""")
rep('<h3 style="margin:18px 0 0;font-size:17px">📝 Provas simuladas</h3>','${ritmo()}<h3 style="margin:18px 0 0;font-size:17px">📝 Provas simuladas</h3>')
CSS='''.qtm{font-variant-numeric:tabular-nums;font-weight:700;border-radius:999px;padding:2px 10px;white-space:nowrap}.qtm.ok{background:#e0f2e8;color:#1b6b45}.qtm.md{background:#fff0c9;color:#6b4e00}.qtm.hi{background:#fde3eb;color:#a8204c}
.qhead{flex-wrap:wrap;gap:6px 10px}.qtl{margin:4px 0 8px;font-size:14px;font-weight:600;color:#1b6b45}.qtl.md{color:#6b4e00}.qtl.hi{color:#a8204c}
.tmr{text-align:left;background:#fafaf8;border:1px solid #d5d5cf;border-radius:14px;padding:12px;margin:12px 0}.tmr p{margin:6px 0 0;font-size:14px}.tmb{display:flex;gap:3px;align-items:flex-end;height:90px;margin:10px 0 4px}.tmb i{flex:1 1 0;min-width:0;border-radius:4px 4px 0 0;display:flex;align-items:flex-start;justify-content:center;background:#2e9e6a}.tmb i.md{background:#e3a505}.tmb i.hi{background:#d92a62}.tmb em{font-style:normal;font-size:10px;line-height:1;margin-top:-12px;color:#4a4a46}
.pf-rt{background:#fafaf8;border:1px solid #d5d5cf;border-radius:14px;padding:12px;margin-top:8px}.pf-rt p{margin:0 0 8px;font-size:14px}
'''
h=h.replace('</style>',CSS+'</style>',1)
open('index.html','w',encoding='utf-8').write(h)
# ---- prova ----
h=open('prova.html',encoding='utf-8').read()
rep("let P=null,st=null,tick=null;","""let P=null,st=null,tick=null,tLast=0;
const mmss=ms=>{const s=Math.round(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},tcl=ms=>ms<=180000?'ok':ms<=210000?'md':'hi';
// soma o tempo na questão aberta; fora da tela não conta
const flush=()=>{const n=Date.now(),d=n-tLast;tLast=n;if(!st||st.done||document.hidden||d<=0||d>3000)return;(st.tq=st.tq||{})[st.cur]=(st.tq[st.cur]||0)+d};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(st&&!st.done&&$('exam').style.display==='block')save()}else tLast=Date.now()});""")
rep("$('exam').style.display='block';drawQ();clearInterval(tick);","$('exam').style.display='block';tLast=Date.now();drawQ();clearInterval(tick);")
rep("function clock(){const left","function clock(){flush();if(st.tq&&Math.floor(Date.now()/1000)%5===0)save();const qt=$('qtm');if(qt){const v=(st.tq||{})[st.cur]||0;qt.textContent='⏱ '+mmss(v);qt.className='qtm '+tcl(v)}const left")
rep("<span><b>Questão ${i+1}</b> · ${esc(q.mat)}</span><span>${esc(q.area)}</span></div>","<span><b>Questão ${i+1}</b> · ${esc(q.mat)}</span><span class=\"qtm ${tcl((st.tq||{})[i]||0)}\" id=\"qtm\" title=\"Tempo nesta questão\">⏱ ${mmss((st.tq||{})[i]||0)}</span></div>")
rep("$('qcard').addEventListener('click',e=>{","$('qcard').addEventListener('click',e=>{flush();")
rep("if(!b)return;st.cur=+b.dataset.i;save();showMap(false);","if(!b)return;flush();st.cur=+b.dataset.i;save();showMap(false);")
rep("function finish(auto){clearInterval(tick);","function finish(auto){flush();clearInterval(tick);")
rep("localStorage.setItem('abdiStats1',JSON.stringify(S))}catch(e){}","localStorage.setItem('abdiStats1',JSON.stringify(S));const T=JSON.parse(localStorage.getItem('abdiTempo1')||'{}');p.q.forEach((q,i)=>{const s=((st.tq||{})[i]||0)/1000;if(s<2||st.ans[i]==null)return;const k=abdiNorm(q.mat),x=T[k]||{n:0,t:0,l:0,f:0};x.n++;x.t+=Math.round(s);if(s>210)x.l++;if(st.ans[i]!==q.a&&s<30)x.f++;T[k]=x});localStorage.setItem('abdiTempo1',JSON.stringify(T))}catch(e){}")
rep("function showRes(p,R){","""function tempoBox(p){const T=st.tq||{},v=p.q.map((q,i)=>({i,q,s:T[i]||0,ok:st.ans[i]===q.a,r:st.ans[i]!=null})).filter(x=>x.s>=2000);if(!v.length)return'';
  const md=v.reduce((a,x)=>a+x.s,0)/v.length,by={};v.forEach(x=>{const b=by[x.q.mat]=by[x.q.mat]||{n:0,t:0};b.n++;b.t+=x.s});
  const top=v.slice().sort((a,b)=>b.s-a.s).slice(0,5),fast=v.filter(x=>x.r&&!x.ok&&x.s<30000),lost=v.filter(x=>!x.ok&&x.s>210000);
  return `<div class="box"><h2>⏱ Tempo por questão</h2><p>Média de <b>${mmss(md)}</b> por questão vista. A meta é 3:00; o máximo que cabe na prova é 3:30.</p>
  <table class="tbl"><tr><th>Disciplina</th><th class="n">Média</th><th class="n">Total</th></tr>${Object.entries(by).map(([k,b])=>`<tr><td>${esc(k)}</td><td class="n"><span class="qtm ${tcl(b.t/b.n)}">${mmss(b.t/b.n)}</span></td><td class="n">${Math.max(1,Math.round(b.t/60000))} min</td></tr>`).join('')}</table>
  <p style="margin-bottom:6px"><b>As mais demoradas</b> (toque para ver):</p><div class="tslow" id="tslow">${top.map(x=>`<button data-i="${x.i}">Questão ${x.i+1} · ${mmss(x.s)} ${x.ok?'✔':'✘'}</button>`).join('')}</div>
  ${lost.length?`<p>Você passou de 3:30 e mesmo assim não acertou em <b>${lost.length}</b>. Na prova, marque para revisar e siga em frente.</p>`:''}${fast.length?`<p>Você errou <b>${fast.length}</b> em menos de 30 segundos. Releia o enunciado antes de marcar.</p>`:''}</div>`}
function showRes(p,R){""")
rep('<div class="box"><h2>Gabarito comentado</h2>','${tempoBox(p)}\n  <div class="box"><h2>Gabarito comentado</h2>')
rep("<span><b>Questão ${i+1}</b> · ${esc(q.mat)}</span><span class=\"pill","<span><b>Questão ${i+1}</b> · ${esc(q.mat)}${(st.tq||{})[i]>=2000?' · ⏱ '+mmss(st.tq[i]):''}</span><span class=\"pill")
rep("$('rmap').onclick=e=>{const b=e.target.closest('button');","if($('tslow'))$('tslow').onclick=e=>{const b=e.target.closest('button');if(b)$('rmap').querySelector(`[data-i=\"${b.dataset.i}\"]`).click()};\n  $('rmap').onclick=e=>{const b=e.target.closest('button');")
h=h.replace('</style>','''.qtm{font-variant-numeric:tabular-nums;font-weight:700;border-radius:999px;padding:2px 10px;white-space:nowrap}.qtm.ok{background:#e0f2e8;color:#1b6b45}.qtm.md{background:#fff0c9;color:#6b4e00}.qtm.hi{background:#fde3eb;color:#a8204c}
.tslow{display:flex;flex-wrap:wrap;gap:8px}.tslow button{min-height:44px;border-radius:12px;border:1px solid var(--line);background:var(--paper);color:inherit;font:inherit;font-size:14px;padding:6px 12px;cursor:pointer}
</style>''',1)
open('prova.html','w',encoding='utf-8').write(h)
v=open('sw.js',encoding='utf-8').read();v=re.sub(r"abdi-v(\d+)",lambda m:'abdi-v%d'%(int(m[1])+1),v,count=1);open('sw.js','w',encoding='utf-8').write(v)
print('ok',re.search(r"VER = '(.*?)'",v)[1])
# rolar direto para a questão (antes ia para o topo da seção e a questão ficava fora da tela)
h=open('index.html',encoding='utf-8').read()
a="show();document.getElementById('simulado').scrollIntoView({behavior:'smooth'})"
assert h.count(a)==2,h.count(a)
h=h.replace(a,"show();qa.scrollIntoView({behavior:'smooth'})").replace('.qtm{','#qarea{scroll-margin-top:76px}.qtm{',1)
open('index.html','w',encoding='utf-8').write(h)
