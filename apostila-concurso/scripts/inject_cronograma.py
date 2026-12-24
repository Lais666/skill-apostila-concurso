"""Injeta o bloco Cronograma (cartões diários com checkbox salvo em localStorage) no index.html do resumão.
Uso: python -X utf8 inject_cronograma.py <index.html> <crono.json> "<data da prova dd/mm/aaaa>"
Precisa que o index.html tenha <nav id="nav"> e uma <section ... id="simulado"> (o bloco entra antes dela).
Troque a chave localStorage abdiCrono1 por uma do novo concurso."""
import json,sys
p=sys.argv[1];h=open(p,encoding='utf8').read()
data=open(sys.argv[2],encoding='utf8').read();PROVA=sys.argv[3]
css='''<style>
#crono .bar{height:12px;background:var(--card);border-radius:8px;overflow:hidden;margin:8px 0 4px}#crono .bar i{display:block;height:100%;background:var(--sky);width:0}
.cw h3{margin:22px 0 8px;font-size:1rem;color:var(--soft)}.cd{display:flex;gap:12px;align-items:flex-start;background:var(--bg2);border:1px solid var(--line);border-radius:12px;padding:12px;margin:8px 0}
.cd input{width:26px;height:26px;flex:none;accent-color:var(--sky);margin-top:2px}.cd b{color:var(--ink)}.cd ul{margin:6px 0 0;padding-left:18px;color:var(--ink)}.cd li{margin:3px 0}
.cd.ok{opacity:.55}.cd.ok ul{text-decoration:line-through}.cd.hoje{border:2px solid var(--pink);background:#fff}.tag{font-size:.72rem;padding:2px 8px;border-radius:9px;margin-left:6px;background:var(--card);color:var(--sky)}.cd.hoje .tag.h{background:var(--pink);color:#fff}
.cbtn{background:var(--sky);color:#fff;border:0;border-radius:10px;padding:10px 16px;font-size:1rem;margin:6px 6px 0 0}
</style>'''
sec='''<section class="band" id="crono"><div class="wrap"><h2>📅 Cronograma até a prova ('''+PROVA+''')</h2>
<p>Um dia por cartão. Estudou? Marque a caixinha (fica salvo neste aparelho). Domingos são de revisão; de 09/02 em diante é só revisão e simulados.</p>
<div class="bar"><i id="cbar"></i></div><p id="ctxt"></p><button class="cbtn" id="chj">Ir para hoje</button><div id="clist"></div></div></section>
'''
js='''<script>(()=>{const D=%s,K='abdiCrono1',S=JSON.parse(localStorage.getItem(K)||'{}'),L=document.getElementById('clist');
const W=['dom','seg','ter','qua','qui','sex','sáb'],M=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'],N={est:'Estudo',rev:'Revisão',fin:'Reta final',vesp:'Véspera'};
const t=new Date(),hoje=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');let sem=-1,box;
D.forEach(([d,k,it],i)=>{const w=Math.floor(i/7);if(w!==sem){sem=w;box=document.createElement('div');box.className='cw';box.innerHTML='<h3>Semana '+(w+1)+'</h3>';L.appendChild(box)}
const x=new Date(d+'T12:00'),c=document.createElement('label');c.className='cd'+(S[d]?' ok':'')+(d===hoje?' hoje':'');c.id='d'+d;
c.innerHTML='<input type="checkbox"'+(S[d]?' checked':'')+'><div><b>'+W[x.getDay()]+', '+x.getDate()+' '+M[x.getMonth()]+'</b><span class="tag">'+N[k]+'</span>'+(d===hoje?'<span class="tag h">HOJE</span>':'')+'<ul>'+it.map(s=>'<li>'+s+'</li>').join('')+'</ul></div>';
c.querySelector('input').onchange=e=>{e.target.checked?S[d]=1:delete S[d];localStorage.setItem(K,JSON.stringify(S));c.classList.toggle('ok',e.target.checked);up()};box.appendChild(c)});
function up(){const n=Object.keys(S).length;document.getElementById('cbar').style.width=(100*n/D.length)+'%%';document.getElementById('ctxt').textContent=n+' de '+D.length+' dias concluídos'}up();
document.getElementById('chj').onclick=()=>{const e=document.getElementById('d'+hoje)||document.getElementById('d'+(hoje<D[0][0]?D[0][0]:D[D.length-1][0]));e.scrollIntoView({behavior:'smooth',block:'center'})}})()</script>
'''%data
assert 'id="crono"' not in h
h=h.replace('<nav id="nav"><a href="#simulado">','<nav id="nav"><a href="#crono">Cronograma</a><a href="#simulado">',1)
h=h.replace('<section class="band sim" id="simulado">',sec+'<section class="band sim" id="simulado">',1)
h=h.replace('</head>',css+'</head>',1)
i=h.rfind('</body>');h=h[:i]+js+h[i:]
open(p,'w',encoding='utf8').write(h)
