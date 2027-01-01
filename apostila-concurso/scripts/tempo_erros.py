# Tempo no caderno de erros. Uso: python tempo_erros.py <pasta do site> (depois de tempo_por_questao.py)
import sys,re,os
os.chdir(sys.argv[1])
h=open('index.html',encoding='utf-8').read()
def rep(a,b):
    global h
    assert h.count(a)==1,(h.count(a),a[:80]);h=h.replace(a,b,1)
rep("x.src=o.src;E[k]=x;save();draw()};","x.src=o.src;if(o.tm)x.tm=Math.round(o.tm);E[k]=x;save();draw()};")
rep("let fil='Todas',list=[],pos=0,done=false,fixed=0;","""let fil='Todas',list=[],pos=0,done=false,fixed=0;
// tempo: só conta com a questão na tela; não entra na projeção da prova (questão repetida sai mais rápido)
let tA=0,tL=0,tO=false,tV=true,tG=[];const f=s=>{s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},c=s=>s<=180?'ok':s<=210?'md':'hi';
const tk=()=>{const n=Date.now();if(tO&&tV&&!document.hidden&&n-tL<3000)tA=Math.min(600,tA+(n-tL)/1000);tL=n;const e=$('errtm');if(tO&&e){e.textContent='⏱ '+f(Math.floor(tA));e.className='qtm '+c(tA)}};setInterval(tk,1000);
document.addEventListener('visibilitychange',()=>{tL=Date.now()});
if('IntersectionObserver' in window)new IntersectionObserver(e=>{tV=e[e.length-1].isIntersecting;tL=Date.now()}).observe($('errq'));
const rit=()=>{if(!tG.length)return'';const m=tG.reduce((a,x)=>a+x.s,0)/tG.length,cp=tG.filter(x=>x.a),mr=cp.filter(x=>x.s<x.a).length,lg=tG.filter(x=>x.s>210).length;return `<div class="tmr"><b>⏱ Ritmo da rodada: ${f(m)} por questão</b><p>${m<=180?'Dentro da meta de 3:00.':m<=210?'Um pouco acima da meta de 3:00.':'Acima de 3:30, o máximo que cabe na prova.'}${cp.length?` Mais rápida que da última vez em ${mr} de ${cp.length}.`:''}${lg?` Passaram de 3:30: ${lg}.`:''}</p></div>`};""")
rep("pos=0;fixed=0;show();$('erros').scrollIntoView({behavior:'smooth'})}","pos=0;fixed=0;tG=[];show();$('errq').scrollIntoView({behavior:'smooth'})}")
rep("qa.innerHTML=`<div class=\"qbox res\" style=\"margin-top:14px\"><div class=\"big\">Rodada concluída</div>","tO=false;qa.innerHTML=`<div class=\"qbox res\" style=\"margin-top:14px\"><div class=\"big\">Rodada concluída</div>${rit()}")
rep("const k=list[pos],x=E[k],q=x.q;qa.innerHTML=","const k=list[pos],x=E[k],q=x.q;tA=0;tL=Date.now();tO=true;qa.innerHTML=")
rep("falta 1</span>':''}</div>","falta 1</span>':''} <span class=\"qtm ok\" id=\"errtm\">⏱ 0:00</span>${x.tm?`<br>Da última vez você levou ${f(x.tm)}`:''}</div>")
rep("function ans(i){if(done)return;done=true;const k=list[pos],x=E[k],q=x.q,ok=i===q.a,qa=$('errq');","function ans(i){if(done)return;done=true;tk();tO=false;const k=list[pos],x=E[k],q=x.q,ok=i===q.a,qa=$('errq'),tp=x.tm;tG.push({s:tA,a:tp});x.tm=Math.max(1,Math.round(tA));")
rep("<div class=\"verd ${ok?'ok':'bad'}\">${msg}</div>","<div class=\"verd ${ok?'ok':'bad'}\">${msg}</div><p class=\"qtl ${c(tA)}\">⏱ Você levou ${f(tA)}${tp?` (da última vez, ${f(tp)})`:''}${tA>210?': passou do máximo de 3:30':!ok&&tA<30?': rápido demais, leia com calma':''}</p>")
rep("$('errnx').onclick=()=>{pos++;show()}}","$('errnx').onclick=()=>{pos++;show();$('errq').scrollIntoView({behavior:'smooth'})}}")
rep("{src:'Simulado · '+sim.n,","{tm:tAc,src:'Simulado · '+sim.n,")
h=h.replace('#qarea{scroll-margin-top:76px}','#qarea,#errq{scroll-margin-top:76px}',1)
open('index.html','w',encoding='utf-8').write(h)
h=open('prova.html',encoding='utf-8').read()
rep("x.n++;x.ok=0;x.d=d;","x.n++;x.ok=0;x.d=d;const ts=((st.tq||{})[i]||0)/1000;if(ts>=2)x.tm=Math.round(ts);")
open('prova.html','w',encoding='utf-8').write(h);print('ok')
