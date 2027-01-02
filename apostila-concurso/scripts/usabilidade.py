"""Usabilidade do resumão (celular e notebook): barra de baixo + menu, menu lateral no notebook, cronograma recolhido,
tarefas do dia marcáveis, botão Próxima sempre visível, atalhos de teclado e correções. Rode UMA vez.
Uso: python -X utf8 usabilidade.py <pasta do site>"""
import re,sys,os
P=sys.argv[1]
def rd(f):return open(os.path.join(P,f),encoding='utf8',newline='').read().replace('\r\n','\n')
def wr(f,h):open(os.path.join(P,f),'w',encoding='utf8',newline='').write(h)
def sub(h,prs):
    for a,b in prs:
        assert h.count(a)==1,(h.count(a),a[:110]);h=h.replace(a,b)
    return h
def faixa(h,a,b,novo):
    i=h.index(a);j=h.index(b,i);return h[:i]+novo+h[j:]
h=rd('index.html')

# ---------- menu ----------
NAV='''<nav id="nav" aria-label="Menu do site"><div class="nvt"><b>Resumão ABDI</b><button id="nvx" aria-label="Fechar menu">✕</button></div>
<small>Estudar</small><a href="#hoje">☀️ Hoje</a><a href="#crono">📅 Cronograma</a><a href="#painel">📊 Meu desempenho</a><a href="#pdfs">📚 Apostilas em PDF</a>
<small>Treinar</small><a href="#cards">🃏 Flashcards</a><a href="#simulado">✍️ Simulados</a><a href="#erros">🩹 Caderno de erros</a><a href="codigo.html">🐣 Código do zero</a><a href="prova.html">📝 Prova simulada</a>
<small>Resumo por matéria</small><a href="#t7">💻 TI</a><a href="#t5">📑 Licitações</a><a href="#t1">📖 Português</a><a href="#t4">🏛️ ABDI: Lei e Estatuto</a><a href="#t6">🤝 Ética</a><a href="#t2">🧩 Lógica</a><a href="#t3">🖱️ Informática</a></nav>
<div id="nvb"></div>
<div id="tabs" role="navigation" aria-label="Atalhos"><a href="#hoje"><i>☀️</i>Hoje</a><a href="#cards"><i>🃏</i>Fichas</a><a href="#simulado"><i>✍️</i>Simulados</a><a href="codigo.html"><i>🐣</i>Código</a><button id="nvo" aria-expanded="false" aria-controls="nav"><i>☰</i>Menu</button></div>
'''
h=faixa(h,'<nav id="nav">','\n<section class="band hoje"',NAV)
h=faixa(h,'nav{position:sticky','.bars{margin-top','''#nav{position:fixed;z-index:30;background:#fafaf8;display:flex;flex-direction:column;gap:2px;overflow-y:auto;overscroll-behavior:contain;padding:14px}
#nav small{font-weight:700;color:var(--soft);font-size:13px;margin:12px 10px 2px}
#nav a{flex:none;color:var(--ink);text-decoration:none;padding:9px 12px;border-radius:10px;font-size:15.5px;font-weight:500;min-height:44px;display:flex;align-items:center}
#nav a:hover{background:var(--bg2)}#nav a[aria-current]{background:var(--sky);color:#fff;font-weight:700}
.nvt{display:flex;justify-content:space-between;align-items:center;font-size:18px;padding:0 0 0 10px}
#nvb{position:fixed;inset:0;background:#0007;z-index:25;display:none}
#tabs{position:fixed;left:0;right:0;bottom:0;z-index:20;background:#fafaf8;border-top:1px solid #d5d5ce;display:flex;padding:4px 4px calc(4px + env(safe-area-inset-bottom))}
#tabs a,#tabs button{flex:1 1 0;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:54px;padding:2px 0;background:none;border-radius:10px;color:var(--soft);font-size:13px;font-weight:500;line-height:1.3;text-decoration:none}
#tabs i{font-style:normal;font-size:21px;line-height:1.2}#tabs [aria-current]{background:#dfe9f3;color:#234a70;font-weight:700}
a:focus-visible,button:focus-visible,select:focus-visible,summary:focus-visible,input:focus-visible{outline:3px solid var(--pink);outline-offset:2px}
@media(max-width:999px){body{--tb:calc(64px + env(safe-area-inset-bottom));padding-bottom:var(--tb)}#nav{left:0;right:0;bottom:0;max-height:86vh;border-radius:18px 18px 0 0;visibility:hidden;transform:translateY(100%);transition:transform .2s,visibility .2s}body.menu{overflow:hidden}body.menu #nav{visibility:visible;transform:none}body.menu #nvb{display:block}}
@media(min-width:1000px){body{padding-left:236px}#nav{left:0;top:0;bottom:0;width:236px;border-right:1px solid #d5d5ce}#nav a{min-height:38px;padding:6px 12px}#nvx,#tabs{display:none}.nvt{min-height:36px}#capp{display:grid;grid-template-columns:1fr 1fr}#capp .capt{grid-column:1/-1}}
@media(prefers-reduced-motion:reduce){#nav{transition:none}}
''')
h=sub(h,[('html{scroll-padding-top:64px}','html{scroll-padding-top:12px}'),
('.band{padding:clamp(22px,4vw,52px) max(5vw,16px)}','.band{padding:clamp(22px,3vw,40px) clamp(16px,4vw,48px)}header.band{padding-block:16px 8px}'),
('h1{font-weight:300;font-size:clamp(34px,8vw,52px)','h1{font-weight:300;font-size:clamp(28px,5vw,40px)'),
('#qarea,#errq{scroll-margin-top:76px}','#qarea,#errq{scroll-margin-top:12px}'),
('<p class="sub">Revisão de bolso para a prova FGV – Analista de Produtividade e Inovação (Desenvolvimento de TI). 60 questões, 25 pontos, mínimo de 12,5.</p>','<p class="sub" style="margin:0">Prova FGV em 21/02/2027, área de TI. São 60 questões e 25 pontos; você precisa de 12,5.</p>'),
('.hj-k .e{font-size:26px}.hj-k b{display:block;font-size:22px;margin-top:4px}.hj-k span{font-size:12px;color:var(--soft)}','.hj-k{display:flex;flex-direction:column;justify-content:flex-start;align-items:flex-start;line-height:1.3}.hj-k .e{font-size:24px}.hj-k b{font-size:21px}.hj-k span{font-size:13px;color:var(--soft)}'),
('.hj-t.ced{font-size:13px;','.hj-t.ced{font-size:14px;'),
('.fcleg{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;','.fcleg{display:flex;gap:12px;flex-wrap:wrap;font-size:13px;'),
('background:#fafaf8;padding:0 10px;font-size:15px;color:var(--ink)}','background:#fafaf8;padding:0 10px;font-size:16px;color:var(--ink)}'),
('.pf-k span{font-size:12px;','.pf-k span{font-size:13px;'),
('.tag{font-size:.72rem;padding:2px 8px;border-radius:9px;margin-left:6px;','#crono .tag{display:inline-block;font-size:.8rem;padding:2px 8px;border-radius:9px;margin:2px 0 2px 6px;'),
('.cd input{width:26px;height:26px;flex:none;accent-color:var(--sky);margin-top:2px}','.cd{padding:4px 12px 4px 4px!important;gap:2px!important}.cck{flex:none;width:44px;height:48px;display:grid;place-items:center;cursor:pointer}.cd input{width:26px;height:26px;accent-color:var(--sky);margin:0}.cd details{flex:1}.cd summary,.cw>summary{cursor:pointer;min-height:48px;display:flex;flex-wrap:wrap;align-items:center;list-style:none}.cd summary::-webkit-details-marker,.cw>summary::-webkit-details-marker{display:none}.cd summary:after,.cw>summary:after{content:"▾";margin-left:auto;padding-left:8px;color:var(--soft)}.cd details[open]>summary:after,.cw[open]>summary:after{content:"▴"}.cw{border-bottom:1px solid var(--line)}.cw>summary{font-weight:700;color:var(--sky);font-size:17px}.cw>summary small{flex-basis:100%;order:2;color:var(--soft);font-weight:500;font-size:14px;margin-top:-6px;padding-bottom:8px}.cd ul{padding-bottom:10px}'),
('.cd.ok ul{text-decoration:line-through}',''),
('.cd.ok{opacity:.55}','.cd.ok{background:#e4f5ec}'),
])
h=h.replace('</head>','''<style>
.hj-t input{width:26px;height:26px;margin:0;accent-color:#2e9e6a}.hj-t .ck{flex:none;width:40px;min-height:40px;margin:-6px -4px -6px -8px;display:grid;place-items:center;cursor:pointer}
.hj-t .tx{flex:1}.hj-t .mi{display:inline-block;background:#e8eef5;color:#234a70;font-weight:700;border-radius:8px;padding:0 8px;margin-right:6px;font-size:14px;white-space:nowrap}
.hj-t.fe .tx{color:var(--soft);text-decoration:line-through}.hj-t{flex-wrap:nowrap;font-size:16px}.hj-t .tb{min-height:44px;font-size:14.5px;display:flex;align-items:center;text-decoration:none;white-space:nowrap}
.hj-t .tx a,.cd li a{display:inline-block;padding:7px 10px;margin:3px 2px;border-radius:10px;background:#fff4d1;color:#234a70;font-weight:700}
.hj-pr{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:12px 0 4px;font-weight:700}.hj-b{height:10px;border-radius:5px;background:var(--card);overflow:hidden}.hj-b i{display:block;height:100%;background:#2e9e6a}
details.mais>summary,details.como>summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700;color:var(--sky)}
#nx,#errnx{position:sticky;bottom:calc(var(--tb,0px) + 8px);z-index:4;min-height:54px;box-shadow:0 4px 14px #0004}#nx.er,#errnx.er{background:#a8204c}
#capp button{padding-block:10px;line-height:1.35}#clist{margin-top:16px}.tec{display:none}@media(min-width:1000px) and (hover:hover){.tec{display:block;color:var(--soft);font-size:14px;margin:10px 0}}
@media(max-width:480px){.hj-t{flex-wrap:wrap}.hj-t .tx{flex:1 1 70%}.hj-t .tb{margin-left:36px}.fcs{margin:8px 0 6px}#cards .face{padding:16px}#cards .card{min-height:220px}.hj-cd{padding:6px 12px}.hj-cd b{display:inline;font-size:20px;margin-right:5px}}
</style></head>''',1)

# ---------- flashcards: a ficha primeiro, o resto depois ----------
i=h.index('<p class="sub" style="margin-top:-4px">Na ordem da apostila');j=h.index('</p>',i)+4;h=h[:i]+h[j:]
bar='<div class="fcbar" id="pbar" aria-hidden="true"></div>'
leg=h[h.index('<div class="fcleg">'):h.index('<div class="fcw" id="fcw">')]
h=sub(h,[(bar+'\n'+leg,''),('<div class="ameba" id="ameba" hidden></div>','<div class="ameba" id="ameba" hidden></div>\n<div style="margin-top:22px">'+bar+leg.strip()+'</div>'),
('<button id="bskip" title="Pular">⏭️</button>','<button id="bskip" title="Pular esta ficha" aria-label="Pular esta ficha">⏭️</button>'),
("setTimeout(()=>card.focus({preventScroll:true}),0)}","if(ini)setTimeout(()=>card.focus({preventScroll:true}),0);ini=1}"),
("' · '+(CAPT[TEMA[t]+'.'+CAPN[cur]]||'');\nconst z","' · '+(CAPT[TEMA[t]+'.'+CAPN[cur]]||'').replace(/,$/,'…');\nconst z"),("let queue=[],cur;","let queue=[],cur,ini=0,trava=0;"),
("$('bok').onclick=()=>{if(cur===undefined)return;","$('bok').onclick=()=>{if(cur===undefined||trava)return;trava=1;setTimeout(()=>trava=0,260);"),
("$('bno').onclick=()=>{if(cur===undefined)return;","$('bno').onclick=()=>{if(cur===undefined||trava)return;"),
("document.addEventListener('keydown',e=>{if(!$('fcb2').hidden&&document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#cards')){if(e.key==='1')$('bno').click();if(e.key==='2')$('bok').click()}});","")])

h=sub(h,[("$('brst').onclick=()=>{if(confirm('Zerar o progresso de todas as fichas?')){","$('brst').onclick=()=>{const z=$('brst');if(!z.dataset.ok){z.dataset.ok=1;z.textContent='Toque de novo para apagar tudo';setTimeout(()=>{delete z.dataset.ok;z.textContent='Zerar progresso'},5000)}else{"),('<button id="brst" style="min-height:36px;font-size:14px">','<button id="brst" style="font-size:14px">')])
# ---------- simulados e erros ----------
h=sub(h,[("document.getElementById('nx').onclick=()=>{pos++;","{const b=document.getElementById('nx');b.textContent=(ok?'✔ Acertou':'✘ Errou')+' · '+b.textContent+' ➜';b.classList.toggle('er',!ok);qa.querySelector('.qbox').append(b)}\ndocument.getElementById('nx').onclick=()=>{pos++;"),
('<button class="ok" id="again">Refazer</button></div>`;','<button class="ok" id="again">Fazer de novo</button> <button id="outro">Escolher outro capítulo</button></div>`;document.getElementById(\'outro\').onclick=()=>picks.scrollIntoView({behavior:\'smooth\'});'),
("$('errnx').onclick=()=>{pos++;","{const b=$('errnx');b.textContent=(ok?'✔ Acertou':'✘ Errou')+' · '+b.textContent+' ➜';b.classList.toggle('er',!ok);qa.querySelector('.qbox').append(b)}\n$('errnx').onclick=()=>{pos++;"),
('<div class="picks capp" id="capp"></div>','<div class="picks capp" id="capp"></div><p class="tec">⌨️ No teclado: letras A a E respondem, Enter vai para a próxima.</p>')])

# ---------- cronograma ----------
i=h.index("K='abdiCrono1',S=JSON.parse(");j=h.index('</script>',i)
h=h[:i]+r'''K='abdiCrono1',KT='abdiTar1',L=document.getElementById('clist');window.abdiCrono=D;
const ler=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return{}}},gr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const W=['dom','seg','ter','qua','qui','sex','sáb'],M=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'],N={est:'Estudo',rev:'Revisão',fin:'Reta final',vesp:'Véspera'};
const t=new Date(),hoje=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0'),F=d=>{const x=new Date(d+'T12:00');return x.getDate()+' '+M[x.getMonth()]};
const curto=s=>s.replace(/^(🎯 .*?)\. Sem tempo\?.*$/,'$1'),ntar=d=>(D.find(x=>x[0]===d)||[0,0,[]])[2].filter(s=>s.startsWith('⏱')).length;
// fonte única do que já foi feito: lê e grava sempre no aparelho
const A=window.abdiDia={curto,ok:d=>!!ler(K)[d],tar:d=>{const n=ntar(d);if(ler(K)[d])return Array(n).fill(1);const x=ler(KT)[d]||{};return Array.from({length:n},(_,i)=>x[i]?1:0)},
dia(d,v){const S=ler(K),T=ler(KT);if(v)S[d]=1;else delete S[d];delete T[d];gr(K,S);gr(KT,T);pinta()},
um(d,i,v){const a=A.tar(d),S=ler(K),T=ler(KT);a[i]=v?1:0;if(a.every(Boolean)){S[d]=1;delete T[d]}else{delete S[d];T[d]={};a.forEach((x,k)=>{if(x)T[d][k]=1})}gr(K,S);gr(KT,T);pinta()}};
const sem=[];D.forEach((x,i)=>{(sem[Math.floor(i/7)]=sem[Math.floor(i/7)]||[]).push(x)});
L.innerHTML=sem.map((s,w)=>{const at=s.some(x=>x[0]===hoje);return `<details class="cw" data-w="${w}"${at?' open':''}><summary>Semana ${w+1}${at?' (esta)':''}<small></small></summary>${s.map(([d,k,it,mn])=>`<div class="cd${d===hoje?' hoje':''}" id="d${d}"><label class="cck"><input type="checkbox" data-d="${d}" aria-label="${F(d)}: dia feito"></label><details${d===hoje?' open':''}><summary><b>${W[new Date(d+'T12:00').getDay()]}, ${F(d)}</b><span class="tag">${N[k]}</span><span class="tag">⏱ ${mn>=60?Math.floor(mn/60)+'h'+(mn%60?String(mn%60).padStart(2,'0'):''):mn+' min'}</span>${d===hoje?'<span class="tag h">HOJE</span>':''}</summary><ul>${it.map(x=>`<li${x.startsWith('🎯')?' class="ced"':''}>${curto(x)}</li>`).join('')}</ul></details></div>`).join('')}</details>`}).join('');
L.addEventListener('change',e=>{const d=e.target.dataset.d;if(d)A.dia(d,e.target.checked)});
const bt=document.getElementById('chp'),velho=()=>D.filter(x=>x[0]<hoje&&!ler(K)[x[0]]);
function pinta(){const S=ler(K),n=D.filter(x=>S[x[0]]).length;document.getElementById('cbar').style.width=(100*n/D.length)+'%';document.getElementById('ctxt').textContent=n+' de '+D.length+' dias concluídos';
L.querySelectorAll('input[data-d]').forEach(i=>{i.checked=!!S[i.dataset.d];i.closest('.cd').classList.toggle('ok',i.checked)});
L.querySelectorAll('.cw').forEach((w,i)=>{const s=sem[i];w.querySelector('small').textContent=F(s[0][0])+' a '+F(s[s.length-1][0])+' · '+s.filter(x=>S[x[0]]).length+' de '+s.length+' dias feitos'});
bt.hidden=!velho().length;window.dispatchEvent(new Event('abdidia'))}
bt.onclick=()=>{const v=velho();if(!bt.dataset.ok){bt.dataset.ok=1;const a=bt.textContent;bt.textContent='Toque de novo para marcar '+v.length+(v.length>1?' dias':' dia');setTimeout(()=>{delete bt.dataset.ok;bt.textContent=a},5000);return}const S=ler(K);v.forEach(x=>S[x[0]]=1);gr(K,S);pinta()};
window.abdiPintaDia=pinta;pinta();
document.getElementById('chj').onclick=()=>{const e=document.getElementById('d'+hoje)||document.getElementById('d'+(hoje<D[0][0]?D[0][0]:D[D.length-1][0]));e.closest('.cw').open=true;e.querySelector('details').open=true;e.scrollIntoView({behavior:'smooth',block:'start'})}})()'''+h[j:]
i=h.index('<p>Cada tarefa mostra o tempo em minutos');j=h.index('</p>',i)+4
h=h[:i]+'<p>No máximo 3 horas por dia. Toque em um dia para ver as tarefas e marque a caixinha quando terminar.</p>'+h[j:]
h=sub(h,[('<button class="cbtn" id="chj">Ir para hoje</button>','<button class="cbtn" id="chj">Ir para hoje</button><button class="cbtn" id="chp" style="background:var(--card);color:var(--ink)" hidden>Já fiz os dias anteriores</button>')])

# ---------- Hoje: tarefas primeiro ----------
i=h.index("const D=window.abdiCrono||[],KC='abdiCrono1';");j=h.index('\n',i)
h=h[:i]+"const D=window.abdiCrono||[],A=window.abdiDia;"+h[j:]
i=h.index("let tasks='';if(day){");j=h.index("$('hojebox').querySelectorAll('.tb')",i)
chips=re.search(r'<div class="cdl">.*?</div>',h[i:j],re.S)[0]
cz=re.search(r'<a href="codigo\.html" class="cdz">.*?</a>',h[i:j],re.S)[0]
h=h[:i]+r'''const PD={Português:0,Lógica:1,Informática:2,'ABDI: Lei e Estatuto':3,Licitações:4,'Ética e Planejamento':5,TI:6},mi=s=>+(/^⏱ (\d+) min/.exec(s)||[0,0])[1],hm=m=>m>=60?Math.floor(m/60)+'h'+(m%60?String(m%60).padStart(2,'0'):''):m+' min';
let tasks='',ti=-1,falta=0,feitas=0,tot=0;const ft=day?A.tar(day[0]):[];
if(day)tasks=day[2].map(s=>{if(!s.startsWith('⏱'))return `<div class="hj-t ced">${A.curto(s)}</div>`;
const n=++ti,ok=ft[n],b=s.replace(/^⏱ \d+ min · /,'').replace(/ no site \(10 questões\): Simulados ›.*$/,' (10 questões)'),m=s.match(/Simulados › ([^›]+?) › Cap\. (\d+)/),p=/^(.+?) · Cap\. \d+/.exec(b)||/do Cap\. \d+ de ([^;(:]+?)(?: \(|;|:|$)/.exec(b);tot++;ok?feitas++:falta+=mi(s);
const a=p&&PD[p[1].trim()]!=null&&document.querySelectorAll('.pdfc .pv')[PD[p[1].trim()]];
const bt=m?`<button class="tb" data-m="${m[1]}" data-c="${m[2]}">Fazer ➜</button>`:/<a /.test(b)?'':a?`<a class="tb" href="${a.href}" target="_blank" rel="noopener">📖 Abrir PDF</a>`:/flashcards/i.test(b)?'<a class="tb" href="#cards">Abrir ➜</a>':/^(Simulado|Refaça os simulados)/.test(b)?'<a class="tb" href="#simulado">Abrir ➜</a>':/^Questões que sobraram/.test(b)?'<a class="tb" href="#pdfs">Ver PDFs ➜</a>':'';
return `<div class="hj-t${ok?' fe':''}"><label class="ck"><input type="checkbox" data-t="${n}"${ok?' checked':''} aria-label="Tarefa ${n+1} feita"></label><span class="tx"><span class="mi">${mi(s)} min</span>${b}</span>${bt}</div>`}).join('');
const x=day?new Date(day[0]+'T12:00'):null,ok=day&&A.ok(day[0]);
$('hojebox').innerHTML=`<div class="hj-top"><div><div class="sub" style="margin:0">${W[t.getDay()]}, ${t.getDate()} de ${M[t.getMonth()]}</div><h2>☀️ ${day&&day[0]!==hoje?'Próximo dia: '+x.getDate()+' de '+M[x.getMonth()]:'Tarefas de hoje'}</h2></div><div class="hj-cd"><b>${dias}</b><small>dias para a prova</small></div></div>
${day?`<div class="hj-pr"><span>${feitas} de ${tot} feitas</span><span>${ok?'Dia concluído! 🎉':'Faltam '+hm(falta)}</span></div><div class="hj-b"><i style="width:${tot?feitas/tot*100:0}%"></i></div>
<div class="hj-l">${tasks}</div><label class="hj-done${ok?' ok':''}"><input type="checkbox" id="hjok"${ok?' checked':''}> ${ok?'Dia concluído! 🎉':'Marcar o dia inteiro como feito'}</label>`:'<p class="sub">O cronograma acabou. Boa prova! 🍀</p>'}
<div class="hj-g"><button class="hj-k go" id="hjc"><span class="e">🃏</span><b>${due}</b><span>fichas para revisar</span></button>
<button class="hj-k go" id="hje"><span class="e">🩹</span><b>${er}</b><span>erros para refazer</span></button>
<a class="hj-k" href="prova.html" style="text-decoration:none"><span class="e">📝</span><b>3h30</b><span>prova simulada</span></a></div>
'''+cz+'\n<details class="mais"'+"${$('hojebox').querySelector('.mais[open]')?' open':''}"+'><summary>Ver os assuntos do Código do zero ▾</summary>'+chips+'</details>`;\n'+r'''$('hjc').onclick=()=>$('cards').scrollIntoView({behavior:'smooth'});$('hje').onclick=()=>$('erros').scrollIntoView({behavior:'smooth'});
const cb=$('hjok');if(cb)cb.onchange=()=>A.dia(day[0],cb.checked);
$('hojebox').querySelectorAll('[data-t]').forEach(i=>i.onchange=()=>{const k=i.dataset.t;A.um(day[0],+k,i.checked);const e=$('hojebox').querySelector(`[data-t="${k}"]`);e&&e.focus({preventScroll:true})});
'''+h[j:]
h=sub(h,[("$('hojebox').querySelectorAll('.tb').forEach","$('hojebox').querySelectorAll('button.tb').forEach"),
("draw();setTimeout(draw,1500);document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw()});","draw();window.addEventListener('abdidia',draw);setTimeout(draw,1500);\n// virou o dia com o site aberto: recarrega, menos no meio de uma questão\ndocument.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(ds(new Date())!==hoje&&!document.querySelector('.alts button'))return location.reload();draw()});")])

# ---------- menu, seção atual e teclado ----------
h=h.replace('</body>',r'''<script>(()=>{const B=document.body,nav=document.getElementById('nav'),o=document.getElementById('nvo'),lar=matchMedia('(min-width:1000px)');let at='hoje';
const menu=v=>{B.classList.toggle('menu',v);o.setAttribute('aria-expanded',v);if(v)setTimeout(()=>nav.querySelector('a').focus({preventScroll:true}),30)};
o.onclick=()=>menu(!B.classList.contains('menu'));document.getElementById('nvx').onclick=()=>{menu(false);o.focus()};document.getElementById('nvb').onclick=()=>menu(false);
nav.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});lar.addEventListener('change',()=>menu(false));
const S=[...document.querySelectorAll('section[id]')],marca=()=>{const y=innerHeight*.35;let c=S[0];for(const s of S)if(s.getBoundingClientRect().top<=y)c=s;at=c.id;
document.querySelectorAll('#nav a,#tabs a').forEach(a=>a.getAttribute('href')==='#'+at?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))};
let q=0;addEventListener('scroll',()=>{if(!q){q=1;setTimeout(()=>{q=0;marca()},80)}},{passive:true});addEventListener('resize',marca);addEventListener('hashchange',()=>{setTimeout(marca,60);setTimeout(marca,400)});if(window.ResizeObserver)new ResizeObserver(marca).observe(B);marca();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&B.classList.contains('menu')){menu(false);o.focus();return}
if(e.ctrlKey||e.metaKey||e.altKey||B.classList.contains('menu'))return;const f=document.activeElement,solto=!f||f===B||f.id==='card'||f.disabled;if(f&&/INPUT|SELECT|TEXTAREA/.test(f.tagName))return;const k=e.key.toLowerCase(),$=i=>document.getElementById(i);
if(at==='cards'){if(!$('fcb2').hidden&&(k==='1'||k==='2')){e.preventDefault();$(k==='1'?'bno':'bok').click()}else if(k===' '&&solto&&f.id!=='card'){e.preventDefault();$('bflip').click()}return}
const z=at==='simulado'?['qarea','nx']:at==='erros'?['errq','errnx']:null;if(!z)return;const b=$(z[0]).querySelector('.alts button[data-i="'+'abcde'.indexOf(k)+'"]');
if(k.length===1&&b&&!b.disabled)b.click();else if(k==='enter'&&solto&&$(z[1])){e.preventDefault();$(z[1]).click()}})})()</script>
</body>''',1)
wr('index.html',h)

# ================= Código do zero =================
c=rd('codigo.html')
c=sub(c,[('<div class="box"><div class="tabs" ${o.abas.length<2','<div class="box tk"><div class="tl"><div class="tabs" ${o.abas.length<2'),
('aria-label="Código"></div><div class="nar"','aria-label="Código"></div></div><div class="tr"><div class="nar"'),
('🧠 Quero responder antes</label></div></div>`;','🧠 Quero responder antes</label></div></div></div>`;'),
('<div class="top"><a href="index.html">← Resumão</a>','<div class="top"><a class="bt vt" href="index.html">← Resumão</a>'),
('<div class="top"><button data-go="">← Trilha</button><span class="sub">${MOD[a.m][0]} ${MOD[a.m][1]}</span>','<div class="top"><button data-go="m-${a.m}">← Aulas</button><span class="sub">${MOD[a.m][0]} ${MOD[a.m][1]}, aula ${A.filter(x=>x.m===a.m).indexOf(a)+1} de ${A.filter(x=>x.m===a.m).length}</span>'),
('<h2>🔍 Como decifrar qualquer código</h2><div class="box"><ol class="met">','<details class="mod" ${n?\'\':\'open\'}><summary><span class="em">🔍</span><span>Como decifrar qualquer código</span></summary><ol class="met">'),
('<td>3 + 3</td></tr></table></div>\n','<td>3 + 3</td></tr></table></details>\n'),
('</style>\n</head>','''.vt{display:inline-flex;align-items:center;text-decoration:none;color:var(--ink)}.tl,.tr{display:contents}.tec{display:none}
@media(min-width:1000px){.w{max-width:1080px}.tk{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 20px;align-items:start}.tl,.tr{display:block}.tk .cod{max-height:62vh}.tk .nar{margin-top:0}.ctl{position:static}}
@media(min-width:1000px) and (hover:hover){.tec{display:block;color:var(--soft);font-size:14px;margin:8px 0 0}}
</style>\n</head>'''),
('<h3>▶️ Veja andar</h3><div id="toca"></div>','<h3>▶️ Veja andar</h3><div id="toca"></div><p class="tec">⌨️ No teclado: seta para a direita avança, seta para a esquerda volta.</p>'),
("document.addEventListener('click',e=>{const b=e.target.closest('[data-go]')","document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)||document.activeElement.classList.contains('cod'))return;const b=e.key==='ArrowRight'?$('#toca [data-p]'):e.key==='ArrowLeft'?$('#toca [data-v]'):null;if(b&&!b.disabled){const r=b.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){e.preventDefault();b.click()}}});\ndocument.addEventListener('click',e=>{const b=e.target.closest('[data-go]')")])
wr('codigo.html',c)

# ================= Prova =================
v=rd('prova.html')
v=sub(v,[("$('bmap').onclick=()=>showMap();","$('bmap').onclick=()=>showMap();\ndocument.addEventListener('keydown',e=>{if(!st||st.done||$('exam').style.display!=='block'||$('modal').classList.contains('on')||e.ctrlKey||e.metaKey||e.altKey)return;const k='abcde'.indexOf(e.key.toLowerCase());if(k>=0&&e.key.length===1){const b=document.querySelector('#qcard .alts button[data-k=\"'+k+'\"]');if(b){b.click()}}else if(e.key==='ArrowRight'&&st.cur<59)$('bnext').click();else if(e.key==='ArrowLeft'&&st.cur>0)$('bprev').click()});"),
('</style>\n</head>','@media(max-width:480px){.bar .wrap{flex-wrap:nowrap;gap:6px}.clock{font-size:17px;padding:6px 8px}.prog{font-size:13px;line-height:1.25;flex:1 1 0}.bar button{padding:0 10px;font-size:15px}}\n</style>\n</head>'),
('.back{display:inline-block;margin-bottom:14px;font-size:14px;text-decoration:none;background:var(--bg2);padding:9px 14px;','.back{display:inline-flex;align-items:center;min-height:44px;margin-bottom:14px;font-size:16px;text-decoration:none;background:var(--bg2);padding:0 16px;'),
('<li><b>Nada é corrigido durante a prova.</b>','<li>No notebook, as letras <b>A a E</b> respondem e as <b>setas</b> mudam de questão.</li>\n      <li><b>Nada é corrigido durante a prova.</b>')])
wr('prova.html',v)
w=rd('sw.js');n=int(re.search(r'abdi-v(\d+)',w)[1]);wr('sw.js',w.replace(f'abdi-v{n}',f'abdi-v{n+1}'))
print('ok, versão',n+1)
