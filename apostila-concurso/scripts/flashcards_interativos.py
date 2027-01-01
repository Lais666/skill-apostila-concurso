import sys, re
p = sys.argv[1]
h = open(p, encoding='utf-8').read()

SEC = r'''<section class="band deck" id="cards"><div class="wrap">
<h2>🃏 Flashcards</h2>
<p class="sub" style="margin-top:-4px">Na ordem da apostila e só o que o edital cobra. Errou? Abre uma <b>explicação de ameba 🦠</b>, tão fácil que não tem como não entender.</p>
<div class="fcf"><select id="fil" aria-label="Filtrar por matéria"></select><select id="capf" aria-label="Filtrar por capítulo" hidden></select></div>
<div class="fcs"><span class="pill" title="Acertos seguidos">🔥 <b id="stk">0</b></span><span class="pill" title="Revisadas hoje">📅 <b id="tdy">0</b> hoje</span><span class="pill" id="cnt"></span></div>
<div class="fcbar" id="pbar" aria-hidden="true"></div>
<div class="fcleg"><span><i class="b0"></i>Nova</span><span><i class="b1"></i>Aprendendo</span><span><i class="b2"></i>Quase lá</span><span><i class="b3"></i>Dominada</span></div>
<div class="fcw" id="fcw"><div class="card" id="card" tabindex="0" role="button" aria-label="Virar a ficha">
<div class="face front"><div class="tag" id="ctag"></div><div class="qed" id="ced" hidden></div><div class="q" id="cq"></div><div class="hint">👆 Pense na resposta e toque para virar</div><div class="box" id="cbox"></div></div>
<div class="face back"><div class="tag">Resposta</div><div class="q qs" id="cq2"></div><div class="a" id="ca"></div></div>
</div></div>
<div class="fcb" id="fcb1"><button class="big" id="bflip">Mostrar resposta</button><button id="bskip" title="Pular">⏭️</button></div>
<div class="fcb" id="fcb2" hidden><button class="no" id="bno">😕 Errei</button><button class="ok" id="bok">😎 Sabia</button><button id="bexp" class="ghost">🦠 Explica</button></div>
<div class="ameba" id="ameba" hidden></div>
<p class="sub" style="margin-top:12px;font-size:14px">Como funciona: cada ficha tem 4 níveis. <b>Sabia</b> sobe um nível; <b>Errei</b> volta para o começo e a ficha reaparece daqui a pouco. Com 3 acertos ela vira <b>Dominada</b> e sai da rodada. Atalhos no computador: espaço vira, 1 = errei, 2 = sabia. <button id="brst" style="min-height:36px;font-size:14px">Zerar progresso</button></p>
</div></section>'''

CSS = r'''
.fcf{display:flex;gap:8px;flex-wrap:wrap}.fcf select{flex:1;min-width:140px;min-height:44px;border-radius:12px;border:1px solid #d5d5ce;background:#fafaf8;padding:0 10px;font-size:15px;color:var(--ink)}
.fcs{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 8px}.pill{background:#fafaf8;border:1px solid #d5d5ce;border-radius:999px;padding:6px 12px;font-size:14px;color:var(--soft)}.pill b{color:var(--ink)}
.fcbar{display:flex;height:12px;border-radius:6px;overflow:hidden;background:var(--card)}.fcbar i{display:block;height:100%;transition:width .4s}
.fcleg{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--soft);margin:6px 0 14px}.fcleg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px}
.b0{background:#b9b9b1}.b1{background:#e0813a}.b2{background:#e3b505}.b3{background:#2e9e6a}
.fcw{perspective:1200px}
#cards .card{position:relative;min-height:250px;padding:0;border:0;box-shadow:none;background:none;transform-style:preserve-3d;transition:transform .55s cubic-bezier(.3,1.3,.5,1)}
#cards .card:active{transform:none}#cards .card.open{transform:rotateY(180deg)}
#cards .face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:18px;background:#fafaf8;border:2px solid #d5d5ce;box-shadow:0 8px 0 #d5d5ce;padding:20px;display:flex;flex-direction:column;justify-content:center;overflow:auto}
#cards .back{transform:rotateY(180deg);border-color:#2f5f8f;box-shadow:0 8px 0 #2f5f8f55}
#cards .card .a{display:block;border:0;padding:0;margin-top:10px;font-size:18px;line-height:1.45}
#cards .qs{font-size:14px;color:var(--soft);font-weight:600}
#cards .hint{display:block;margin-top:14px}#cards .card.open .hint{display:block}
#cards .box{position:absolute;top:12px;right:14px;font-size:12px;font-weight:700;padding:3px 9px;border-radius:999px;color:#fff}
#cards .card.shake{animation:shk .4s}@keyframes shk{20%,60%{translate:-8px}40%,80%{translate:8px}}
#cards .card.pop{animation:pop .35s}@keyframes pop{50%{scale:1.04}}
.fcb{display:flex;gap:8px;margin-top:18px}.fcb button{min-height:52px;border-radius:14px;font-size:17px;font-weight:700;flex:1}
.fcb .big{background:var(--sky);color:#fff;border:0}.fcb #bskip{flex:0 0 56px}.fcb .no{background:#d92a62;color:#fff;border:0}.fcb .ok{background:#2e9e6a;color:#fff;border:0}.fcb .ghost{flex:0 0 auto;padding:0 14px;background:#fafaf8;border:2px solid #7a5cc2;color:#5b3fa6}
.ameba{margin-top:16px;background:#fafaf8;border:2px solid #7a5cc2;border-radius:18px;padding:16px;animation:up .35s ease}
@keyframes up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.ameba h3{margin:0 0 10px;color:#5b3fa6;font-size:18px}
.am-an{display:flex;gap:12px;align-items:center;background:#f1ecfb;border-radius:14px;padding:12px;font-size:16px;line-height:1.4}.am-an .ic{font-size:40px;line-height:1}
.am-t{font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--soft);margin:16px 0 6px}
.am-vs{display:grid;gap:8px}.am-vs div{display:flex;align-items:stretch;border-radius:12px;overflow:hidden;border:1px solid #d5d5ce;opacity:0;animation:up .35s ease forwards}
.am-vs b{background:#2f5f8f;color:#fff;padding:9px 10px;min-width:38%;max-width:45%;font-size:14px;display:flex;align-items:center}.am-vs span{padding:9px 10px;font-size:15px;background:#fff;flex:1}
.am-pa{list-style:none;padding:0;margin:0;counter-reset:p}.am-pa li{counter-increment:p;display:flex;gap:10px;align-items:flex-start;padding:8px 0;font-size:16px;line-height:1.4;opacity:0;animation:up .35s ease forwards}
.am-pa li:before{content:counter(p);flex:0 0 28px;height:28px;border-radius:50%;background:#7a5cc2;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center;font-size:14px}
.am-pa li.hid{display:none}.am-next{margin-top:4px;min-height:40px;border-radius:12px;border:2px dashed #7a5cc2;background:none;color:#5b3fa6;font-weight:700;width:100%}
.am-ex{background:#eef5fb;border-left:5px solid #2f5f8f;border-radius:10px;padding:10px 12px;font-size:15px;line-height:1.45}
.am-pg{background:#fdeef2;border-left:5px solid #d92a62;border-radius:10px;padding:10px 12px;font-size:15px;line-height:1.45}
.am-mn{background:#fff6c9;border-radius:4px 14px 14px 14px;padding:12px;font-size:16px;font-weight:700;line-height:1.4;transform:rotate(-1deg);box-shadow:0 3px 0 #e6d88a;margin-top:6px}
.am-go{margin-top:16px;width:100%;min-height:52px;border-radius:14px;border:0;background:var(--sky);color:#fff;font-size:17px;font-weight:700}
.boom{position:fixed;left:50%;top:40%;font-size:34px;pointer-events:none;z-index:99;animation:boom 1s ease-out forwards}@keyframes boom{to{transform:translate(var(--x),var(--y)) rotate(var(--r));opacity:0}}
'''

JS = r'''const fil=document.getElementById('fil'),capf=document.getElementById('capf'),K='abdiCards2',$=id=>document.getElementById(id);
const cats=['Todos',...[...new Set(C.map(c=>c[0]))].sort((a,b)=>TEMA[a]-TEMA[b])];
fil.innerHTML=cats.map(c=>`<option>${c}</option>`).join('');
const BX=['Nova','Aprendendo','Quase lá','Dominada'],BC=['#8d8d85','#e0813a','#c99a00','#2e9e6a'];
let st={b:{},stk:0,day:'',tdy:0};try{st=Object.assign(st,JSON.parse(localStorage.getItem(K))||{})}catch(e){}
try{const old=JSON.parse(localStorage.getItem('abdiCards1')||'{}');for(const i in old)if(old[i]&&st.b[i]===undefined)st.b[i]=3}catch(e){}
const today=new Date().toISOString().slice(0,10);if(st.day!==today){st.day=today;st.tdy=0}
let EX=null;fetch('flash.json').then(r=>r.json()).then(j=>{EX=j}).catch(()=>{EX={}});
let queue=[],cur,esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const save=()=>{try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}};
const inF=i=>{const f=fil.value,cp=capf.value;return(f==='Todos'||C[i][0]===f)&&(cp===''||String(CAPN[i])===cp)};
function build(){queue=C.map((c,i)=>i).filter(i=>inF(i)&&(st.b[i]||0)<3);queue.sort((a,b)=>(TEMA[C[a][0]]-TEMA[C[b][0]])||(CAPN[a]-CAPN[b])||(a-b));next()}
function fillCap(){const f=fil.value;if(f==='Todos'){capf.hidden=true;capf.value='';return}const t=TEMA[f],cs=[...new Set(C.map((c,i)=>c[0]===f?CAPN[i]:0).filter(Boolean))].sort((a,b)=>a-b);
capf.innerHTML='<option value="">Todos os capítulos</option>'+cs.map(k=>`<option value="${k}">Cap. ${k} · ${CAPT[t+'.'+k]||''}</option>`).join('');capf.hidden=false}
function stats(){const ids=C.map((c,i)=>i).filter(inF),n=[0,0,0,0];ids.forEach(i=>n[st.b[i]||0]++);const tot=ids.length||1;
$('pbar').innerHTML=n.map((v,k)=>`<i class="b${k}" style="width:${v/tot*100}%"></i>`).join('');
$('cnt').innerHTML=`✅ <b>${n[3]}</b> de ${ids.length} dominadas`;$('stk').textContent=st.stk;$('tdy').textContent=st.tdy}
function show(side){$('fcb1').hidden=side!==0;$('fcb2').hidden=side!==1}
function next(){const card=$('card');card.classList.remove('open');$('ameba').hidden=true;show(0);stats();cur=queue.shift();
if(cur===undefined){$('ced').hidden=true;$('cbox').textContent='';$('ctag').textContent='🏆 Parabéns';$('cq').textContent='Você dominou todas as fichas deste filtro! Escolha outro capítulo ou matéria.';$('fcb1').hidden=true;return}
const [t,q,a,ed]=C[cur],b=st.b[cur]||0;$('ctag').textContent=t+' · Cap. '+CAPN[cur]+' · '+(CAPT[TEMA[t]+'.'+CAPN[cur]]||'');
const z=$('ced');z.hidden=!ed;if(ed)z.textContent='🎯 Edital, item '+ed[0]+': '+ed[1];$('cq').textContent=q;$('cq2').textContent=q;$('ca').textContent=a;
const bx=$('cbox');bx.textContent=BX[b];bx.style.background=BC[b];setTimeout(()=>card.focus({preventScroll:true}),0)}
function flip(){const c=$('card');if(cur===undefined)return;c.classList.toggle('open');show(c.classList.contains('open')?1:0)}
function boom(){const E=['🎉','⭐','🔥','💪','✨'];for(let k=0;k<14;k++){const s=document.createElement('span');s.className='boom';s.textContent=E[k%5];s.style.setProperty('--x',(Math.cos(k)*160|0)+'px');s.style.setProperty('--y',(Math.sin(k*1.7)*160|0)+'px');s.style.setProperty('--r',(k*40)+'deg');document.body.appendChild(s);setTimeout(()=>s.remove(),1000)}}
function ameba(){const x=EX&&EX[cur],el=$('ameba'),[t,q,a]=C[cur];
if(!x){el.innerHTML=`<h3>🦠 Explicação de ameba</h3><p>${EX?'Esta ficha ainda não tem explicação extra. Releia a resposta e o capítulo '+CAPN[cur]+' da apostila.':'Carregando…'}</p><button class="am-go" id="amgo">Entendi, próxima ➜</button>`}
else{const pa=x.pa||[];el.innerHTML=`<h3>🦠 Explicação de ameba</h3>
<div class="am-an"><span class="ic">${esc(x.ic||'💡')}</span><span>${esc(x.an)}</span></div>
${x.vs&&x.vs.length?`<div class="am-t">👀 Olha o esquema</div><div class="am-vs">${x.vs.map((p,k)=>`<div style="animation-delay:${k*.12}s"><b>${esc(p[0])}</b><span>${esc(p[1]||'')}</span></div>`).join('')}</div>`:''}
<div class="am-t">🪜 Passo a passo</div><ol class="am-pa">${pa.map((s,k)=>`<li class="${k?'hid':''}">${esc(s)}</li>`).join('')}</ol>${pa.length>1?'<button class="am-next" id="amnx">Próximo passo ➜</button>':''}
<div class="am-t">🏢 Na vida real</div><div class="am-ex">${esc(x.ex)}</div>
<div class="am-t">🪤 Pegadinha da FGV</div><div class="am-pg">${esc(x.pg)}</div>
<div class="am-t">🧠 Macete</div><div class="am-mn">📌 ${esc(x.mn)}</div>
<button class="am-go" id="amgo">Entendi, próxima ➜</button>`;
const nx=$('amnx');if(nx)nx.onclick=()=>{const h=el.querySelector('.am-pa li.hid');if(h)h.classList.remove('hid');if(!el.querySelector('.am-pa li.hid'))nx.remove()}}
el.hidden=false;$('fcb2').hidden=true;$('amgo').onclick=()=>next();setTimeout(()=>el.scrollIntoView({behavior:'smooth',block:'start'}),60)}
$('card').addEventListener('click',flip);$('bflip').onclick=flip;
$('card').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flip()}});
document.addEventListener('keydown',e=>{if(!$('fcb2').hidden&&document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#cards')){if(e.key==='1')$('bno').click();if(e.key==='2')$('bok').click()}});
$('bok').onclick=()=>{if(cur===undefined)return;const b=Math.min(3,(st.b[cur]||0)+1);st.b[cur]=b;st.stk++;st.tdy++;save();if(b<3)queue.splice(Math.min(8+b*6,queue.length),0,cur);
$('card').classList.add('pop');setTimeout(()=>$('card').classList.remove('pop'),400);if(st.stk%10===0)boom();setTimeout(next,250)};
$('bno').onclick=()=>{if(cur===undefined)return;st.b[cur]=0;st.stk=0;st.tdy++;save();queue.splice(Math.min(3,queue.length),0,cur);const c=$('card');c.classList.add('shake');setTimeout(()=>c.classList.remove('shake'),450);stats();ameba()};
$('bexp').onclick=()=>{if(cur!==undefined)ameba()};
$('bskip').onclick=()=>{if(cur!==undefined)queue.push(cur);next()};
$('brst').onclick=()=>{if(confirm('Zerar o progresso de todas as fichas?')){st.b={};st.stk=0;save();try{localStorage.removeItem('abdiCards1')}catch(e){}build()}};
fil.onchange=()=>{fillCap();build()};capf.onchange=build;
build();
'''

a = h.find('<section class="band deck" id="cards">'); b = h.find('</section>', a) + len('</section>')
h = h[:a] + SEC + h[b:]
i = h.find("const fil=document.getElementById('fil')"); j = h.find('build();\n}', i)
h = h[:i] + JS + h[j + len('build();\n'):]
h = h.replace('</style>', CSS + '</style>', 1)
h = h.replace('<a href="#cards">Flashcards</a>', '<a href="#cards">🃏 Flashcards</a>', 1)
open(p, 'w', encoding='utf-8').write(h)
print('ok')
