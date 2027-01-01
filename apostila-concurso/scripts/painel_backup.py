import sys
idx, prova = sys.argv[1], sys.argv[2]
h = open(idx, encoding='utf-8').read()
def rep(a, b):
    global h
    assert a in h, a[:70]
    h = h.replace(a, b, 1)

# normalizador comum (também usado na prova)
NORM = r"""const abdiNorm=m=>{m=String(m||'');if(/TI\b|Desenvolvimento/.test(m))return 'TI';if(/Licita|Conv[eê]n/.test(m))return 'Licitações';if(/Portugu/.test(m))return 'Português';if(/L[óo]gic/.test(m))return 'Lógica';if(/Inform/.test(m))return 'Informática';if(/ABDI|SSA|Servi[çc]os sociais|Lei|Decreto|Estatuto/.test(m))return 'ABDI';if(/[ÉE]tica|Planejamento|miss/.test(m))return 'Ética';return m};"""

# registrar acertos dos simulados
rep("if(!ok&&window.abdiErr){",
    "if(window.abdiStat){const sm0=D.sims.find(x=>x.id===sim.id.slice(0,2));window.abdiStat(sm0?sm0.n:sim.n,ok)}\nif(!ok&&window.abdiErr){")

SEC = r'''<section class="band perf" id="painel"><div class="wrap">
<h2>📊 Painel de desempenho</h2>
<p class="sub">Junta tudo que você faz no site: simulados, prova simulada, caderno de erros e flashcards. O <b>foco</b> leva em conta o peso de cada matéria na prova: errar em TI custa muito mais que errar em Ética.</p>
<div id="pfbox"></div>
<div class="bk"><h3>💾 Backup do progresso</h3>
<p class="sub" style="font-size:14px">Seu progresso fica só neste aparelho. Salve um backup de vez em quando (e antes de limpar o navegador ou trocar de celular) e restaure quando precisar.</p>
<div class="bkb"><button id="bkx">⬇️ Salvar backup</button><button id="bkc">📋 Copiar backup</button><label class="bki">⬆️ Restaurar de arquivo<input type="file" id="bkf" accept=".json,application/json,text/plain" hidden></label><button id="bkp">📝 Colar backup</button></div>
<div id="bkmsg" class="bkmsg" hidden></div>
</div></div></section>
'''
CSS = r'''
.perf{background:#eef3f0}.pf-k{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0}
.pf-k div{background:#fafaf8;border:1px solid #d5d5ce;border-radius:14px;padding:10px;text-align:center}.pf-k b{display:block;font-size:22px}.pf-k span{font-size:12px;color:var(--soft)}
.pf-foco{background:#fafaf8;border:2px solid #d92a62;border-radius:16px;padding:12px 14px;margin:12px 0}.pf-foco h3{margin:0 0 8px;font-size:17px;color:#a8204c}
.pf-foco ol{margin:0;padding-left:20px}.pf-foco li{margin:6px 0;font-size:15px;line-height:1.4}
.pf-t{display:grid;gap:10px}.pf-m{background:#fafaf8;border:1px solid #d5d5ce;border-radius:16px;padding:12px 14px}
.pf-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.pf-h b{font-size:16px}.pf-h small{color:var(--soft);font-size:12px;white-space:nowrap}
.pf-r{display:flex;align-items:center;gap:8px;margin-top:8px;font-size:13px}.pf-r>span:first-child{flex:0 0 92px;color:var(--soft)}
.pf-bar{flex:1;height:10px;background:var(--card);border-radius:5px;overflow:hidden}.pf-bar i{display:block;height:100%;border-radius:5px;transition:width .5s}
.pf-r>span:last-child{flex:0 0 64px;text-align:right;font-weight:700}
.pf-tag{display:inline-block;font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;color:#fff;margin-left:6px;vertical-align:2px}
.pf-hist{display:flex;align-items:flex-end;gap:6px;height:90px;margin-top:8px;padding:8px;background:#fafaf8;border:1px solid #d5d5ce;border-radius:14px;position:relative}
.pf-hist div{flex:1;border-radius:6px 6px 0 0;position:relative;min-width:14px}.pf-hist div span{position:absolute;top:-17px;left:50%;translate:-50%;font-size:11px;font-weight:700}
.pf-hist .ln{position:absolute;left:0;right:0;border-top:2px dashed #d92a62;pointer-events:none}
.bk{margin-top:22px;background:#fafaf8;border:1px solid #d5d5ce;border-radius:16px;padding:14px}.bk h3{margin:0 0 6px}
.bkb{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.bkb button,.bki{min-height:48px;border-radius:12px;border:2px solid #2f5f8f;background:#fff;color:#2f5f8f;font-weight:700;font-size:15px;display:flex;align-items:center;justify-content:center;cursor:pointer;text-align:center;padding:0 6px}
.bkb #bkx{background:#2f5f8f;color:#fff}.bkmsg{margin-top:10px;padding:10px 12px;border-radius:12px;font-size:14px;background:#e4f5ec;color:#1f6e49}.bkmsg.bad{background:#fdeef2;color:#a8204c}
.bkmsg textarea{width:100%;min-height:90px;margin-top:8px;border-radius:10px;border:1px solid #d5d5ce;font-size:12px;box-sizing:border-box}
@media(max-width:420px){.pf-k{grid-template-columns:repeat(2,1fr)}}
'''
JS = r'''<script>(()=>{''' + NORM + r'''
const $=id=>document.getElementById(id),L=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const MAT=[['TI','Desenvolvimento de TI',13,'t7'],['Licitações','Licitações e Convênios',2.4,'t5'],['Português','Língua Portuguesa',2.4,'t1'],['ABDI','SSA, Lei, Decreto e Estatuto',2.4,'t4'],['Lógica','Raciocínio Lógico',1.8,'t2'],['Informática','Informática',1.8,'t3'],['Ética','Ética e Planejamento',1.2,'t6']];
window.abdiStat=(m,ok)=>{const S=L('abdiStats1')||{},k=abdiNorm(m);const x=S[k]||{r:0,n:0};x.n++;if(ok)x.r++;S[k]=x;try{localStorage.setItem('abdiStats1',JSON.stringify(S))}catch(e){}draw()};
const col=p=>p==null?'#b9b9b1':p>=.7?'#2e9e6a':p>=.5?'#e3a505':'#d92a62';
const row=(lab,p,txt)=>`<div class="pf-r"><span>${lab}</span><div class="pf-bar"><i style="width:${p==null?0:Math.round(p*100)}%;background:${col(p)}"></i></div><span>${txt}</span></div>`;
function draw(){const box=$('pfbox');if(!box)return;const S=L('abdiStats1')||{},B=L('abdiSim1')||{},E=L('abdiErros1')||{},FC=L('abdiCards2')||{b:{}},H=L('abdiProvaHist1')||[];
const cards=window.abdiC||[];const fc={};cards.forEach((c,i)=>{const k=abdiNorm(c[0]);const x=fc[k]||(fc[k]={n:0,d:0,s:0});x.n++;const b=(FC.b||{})[i]||0;if(b>0)x.s++;if(b>=4)x.d++});
const er={};Object.values(E).forEach(x=>{const k=abdiNorm(x.mat);er[k]=(er[k]||0)+1});
let totR=0,totN=0;const rows=MAT.map(([k,nome,peso,id])=>{const s=S[k]||{r:0,n:0};totR+=s.r;totN+=s.n;const ac=s.n?s.r/s.n:null;
const caps=[1,2,3,4,5,6,7,8].map(c=>B[id+'c'+c]).filter(v=>v!=null),capOk=caps.filter(v=>v>=70).length,f=fc[k]||{n:0,d:0,s:0};
const foco=peso*((ac==null?0.6:1-ac)+0.25*(8-caps.length)/8+0.02*(er[k]||0));return{k,nome,peso,s,ac,caps,capOk,f,er:er[k]||0,foco}});
const last=H.slice(-8),best=H.reduce((m,x)=>Math.max(m,x.pts),0);
const dn=Object.values(FC.b||{}).filter(b=>b>=4).length;
const foc=rows.slice().sort((a,b)=>b.foco-a.foco).slice(0,3);
const why=r=>r.ac==null&&!r.caps.length?'você ainda não fez questões desta matéria':r.ac!=null&&r.ac<.7?`acerto de ${Math.round(r.ac*100)}% (meta: 70%)`:r.caps.length<8?`faltam ${8-r.caps.length} capítulos sem simulado`:r.er?`${r.er} questões no caderno de erros`:'mantenha a revisão';
box.innerHTML=`<div class="pf-k"><div><b>${totN?Math.round(totR/totN*100)+'%':'–'}</b><span>acerto geral em ${totN} questões</span></div><div><b>${H.length?best.toLocaleString('pt-BR'):'–'}</b><span>melhor nota na prova (de 25)</span></div><div><b>${Object.keys(E).length}</b><span>no caderno de erros</span></div><div><b>${dn}</b><span>fichas dominadas</span></div></div>
<div class="pf-foco"><h3>🎯 Onde focar agora</h3><ol>${foc.map(r=>`<li><b>${r.nome}</b> (vale ${r.peso.toLocaleString('pt-BR')} pts): ${why(r)}.</li>`).join('')}</ol></div>
<div class="pf-t">${rows.map(r=>`<div class="pf-m"><div class="pf-h"><b>${r.nome}${r.ac!=null?`<span class="pf-tag" style="background:${col(r.ac)}">${r.ac>=.7?'ótimo':r.ac>=.5?'atenção':'fraco'}</span>`:''}</b><small>${r.peso.toLocaleString('pt-BR')} de 25 pts</small></div>
${row('Acerto',r.ac,r.s.n?Math.round(r.ac*100)+'% de '+r.s.n:'sem dados')}
${row('Capítulos',r.caps.length/8,r.caps.length+'/8 feitos')}
${row('Flashcards',r.f.n?r.f.d/r.f.n:null,r.f.d+'/'+r.f.n)}
${r.er?`<div class="pf-r"><span>Erros</span><span style="flex:1;color:#a8204c;font-weight:600">🩹 ${r.er} para refazer</span><span></span></div>`:''}</div>`).join('')}</div>
<h3 style="margin:18px 0 0;font-size:17px">📝 Provas simuladas</h3>${last.length?`<div class="pf-hist"><div class="ln" style="bottom:${8+12.5/25*74}px"></div>${last.map(x=>`<div style="height:${Math.max(4,x.pts/25*74)}px;background:${x.ap?'#2e9e6a':'#d92a62'}" title="${x.n} · ${x.dt}"><span>${String(x.pts).replace('.',',')}</span></div>`).join('')}</div><p class="sub" style="font-size:12px;margin:4px 0 0">Últimas ${last.length} provas · linha tracejada = 12,5 pontos (mínimo para aprovar)</p>`:'<p class="sub" style="font-size:14px">Você ainda não fez nenhuma prova simulada. Faça a primeira quando terminar de estudar todas as matérias pela primeira vez.</p>'}`}
draw();document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw()});document.addEventListener('click',e=>{if(e.target.closest('#bok,#bno,#errnx'))setTimeout(draw,300)});
/* ---- backup ---- */
const msg=(t,bad,html)=>{const m=$('bkmsg');m.hidden=false;m.className='bkmsg'+(bad?' bad':'');m.innerHTML=html||t};
const dump=()=>{const o={app:'resumao-abdi',v:1,data:new Date().toISOString(),itens:{}};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^abdi/.test(k))o.itens[k]=localStorage.getItem(k)}return JSON.stringify(o)};
const restore=txt=>{let o;try{o=JSON.parse(txt)}catch(e){return msg('Esse arquivo não é um backup válido.',1)}if(!o||o.app!=='resumao-abdi'||!o.itens)return msg('Esse arquivo não é um backup do resumão.',1);
const n=Object.keys(o.itens).length,d=new Date(o.data);if(!confirm(`Restaurar o backup de ${d.toLocaleDateString('pt-BR')} ${d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}?\nO progresso atual deste aparelho será substituído.`))return;
Object.keys(localStorage).filter(k=>/^abdi/.test(k)).forEach(k=>localStorage.removeItem(k));Object.entries(o.itens).forEach(([k,v])=>localStorage.setItem(k,v));msg(`✅ Backup restaurado (${n} itens). Recarregando…`);setTimeout(()=>location.reload(),1200)};
$('bkx').onclick=()=>{const t=new Date(),nm='backup-resumao-abdi-'+t.toISOString().slice(0,10)+'.json';try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([dump()],{type:'application/json'}));a.download=nm;document.body.appendChild(a);a.click();a.remove();msg(`✅ Backup salvo como <b>${nm}</b> (veja em Downloads). Se nada baixou, use "Copiar backup" e cole numa nota ou mande para você mesmo.`)}catch(e){msg('Não deu para baixar aqui. Use "Copiar backup".',1)}};
$('bkc').onclick=async()=>{const t=dump();try{await navigator.clipboard.writeText(t);msg('✅ Backup copiado. Cole numa nota do celular ou mande para você mesmo (WhatsApp, e-mail). Para restaurar, use "Colar backup".')}catch(e){msg('',0,'Copie o texto abaixo (toque, selecione tudo e copie):<textarea readonly>'+t.replace(/</g,'&lt;')+'</textarea>')}};
$('bkf').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>restore(r.result);r.readAsText(f);e.target.value=''};
$('bkp').onclick=()=>{msg('',0,'Cole aqui o texto do backup e toque em Restaurar:<textarea id="bkt"></textarea><button id="bkgo" style="margin-top:8px;min-height:44px;width:100%;border-radius:12px;border:0;background:#2f5f8f;color:#fff;font-weight:700">Restaurar</button>');$('bkgo').onclick=()=>restore($('bkt').value.trim())};
})();</script>
'''
rep('<section class="band pdfs" id="pdfs">', SEC + '<section class="band pdfs" id="pdfs">')
rep('</style>', CSS + '</style>')
i = h.rfind('</body>'); h = h[:i] + JS + h[i:]
rep('<a href="#erros">🩹 Erros</a>', '<a href="#erros">🩹 Erros</a><a href="#painel">📊 Painel</a>')
open(idx, 'w', encoding='utf-8').write(h)

# prova: gravar acertos por matéria
p = open(prova, encoding='utf-8').read()
a = "  try{const KE='abdiErros1'"
assert a in p
p = p.replace(a, "  try{" + NORM + "const S=JSON.parse(localStorage.getItem('abdiStats1')||'{}');p.q.forEach((q,i)=>{const k=abdiNorm(q.mat),x=S[k]||{r:0,n:0};x.n++;if(st.ans[i]===q.a)x.r++;S[k]=x});localStorage.setItem('abdiStats1',JSON.stringify(S))}catch(e){}\n" + a, 1)
open(prova, 'w', encoding='utf-8').write(p)
print('ok')
