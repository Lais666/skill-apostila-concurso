/* Executa de verdade os códigos de JavaScript (i) e Node (n) das aulas e confere a estrutura das de PHP (h).
   Uso: node conferir_js.cjs <pasta do site> [rodadas] */
const pt = require('path'), util = require('util'), D = pt.resolve(process.argv[2]), RD = +(process.argv[3] || 15);
for (const f of ['motor', 'aulas', 'motor_sql', 'aulas_bd', 'aulas_rs', 'aulas_es', 'aulas_api', 'aulas_rec', 'aulas_java', 'aulas_web']) require(pt.join(D, f + '.js'));
const S = new Map(), ruim = new Set(), add = (id, cod, ok) => S.set(cod + '§' + ok, { id, cod, ok }); let nq = 0;
for (const a of Aulas.A.filter(a => 'hin'.includes(a.m))) for (let r = 0; r < RD; r++) { const d = a.mk ? a.mk() : a, tb = Array.isArray(d.st[0][2]);
  d.st.forEach((s, i) => { if (!(s[0] >= 0 && s[0] < d.cod.length)) ruim.add(a.id + ' linha ' + i); const q = tb ? s[3] : s[4]; if (q && q[3] && (!q[3].includes(q[1]) || new Set(q[3]).size !== q[3].length)) ruim.add(a.id + ' opções ' + q); if (/\[object/.test(JSON.stringify(s))) ruim.add(a.id + ' valor'); });
  if (!tb && a.m !== 'h') add(a.id + ' passos', d.cod.join('\n'), d.st.map(s => s[3] || '').join(''));
  for (let w = 0; w < 3; w++) for (const q of a.qz()) { nq++; if (q[2].length !== 5 || new Set(q[2]).size !== 5) ruim.add(a.id + ' alternativas ' + JSON.stringify(q[2]) + q[1]); if (a.m !== 'h' && q[1] && q[0].startsWith('O que aparece')) add(a.id, q[1], q[2][0]); } }
const nm = s => String(s).replace('💥 ', '').replace(/\s+/g, ' ').trim();
(async () => { let dif = 0; const L = [...S.values()];
  for (let i = 0; i < L.length; i += 50) await Promise.all(L.slice(i, i + 50).map(x => new Promise(fim => setImmediate(() => { const o = []; try { new Function('console', 'require', x.cod)({ log: (...a) => o.push(util.format(...a)) }, require); } catch (e) { o.push(e.name); } setTimeout(() => { const r = nm(o.join(' ')); if (r !== nm(x.ok) && ++dif <= 10) console.log('--- ' + x.id + '\n' + x.cod + '\nAULA: ' + nm(x.ok) + '\nNODE: ' + r); fim(); }, 25); }))));
  console.log(`${L.length} códigos executados, ${dif} diferenças; ${nq} questões, defeitos: ${ruim.size}`, [...ruim].slice(0, 10)); })();
