/* Executor de SELECT passo a passo, na ordem em que o banco trabalha.
   SQL.rodar(texto, banco) -> {passos, cols, linhas, erro, ordem, pt}; banco = {tabela:{cols:[...], linhas:[[...]]}} */
(function (G) {
'use strict';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
class Falha extends Error { constructor(m, l) { super(m); this.linha = l; } }
const AG = ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX'];
const RES = new Set('SELECT DISTINCT FROM JOIN INNER LEFT RIGHT OUTER FULL CROSS ON WHERE GROUP BY HAVING ORDER ASC DESC LIMIT AND OR NOT IN IS NULL LIKE BETWEEN EXISTS AS UNION ALL'.split(' '));
function fichas(t) {
  const r = [], re = /(--[^\n]*)|(\n)|[ \t\r]+|(\d+(?:\.\d+)?)|'((?:[^']|'')*)'|([A-Za-zÀ-ÿ_][\wÀ-ÿ]*)|(<>|!=|<=|>=|[-+*\/=<>(),.;])/y; let i = 0, l = 0;
  while (i < t.length) { re.lastIndex = i; const m = re.exec(t); if (!m) throw new Falha('Não entendi este sinal: ' + t[i], l); i = re.lastIndex;
    if (m[2]) l++; else if (m[3]) r.push({ t: 'n', v: +m[3], l }); else if (m[4] != null) r.push({ t: 's', v: m[4].replace(/''/g, "'"), l }); else if (m[5]) { const U = m[5].toUpperCase(); r.push(RES.has(U) ? { t: 'k', v: U, l } : { t: 'i', v: m[5], l }); } else if (m[6]) r.push({ t: 'o', v: m[6] === '!=' ? '<>' : m[6], l }); }
  return r;
}
function ler(txt) {
  const f = fichas(txt); let p = 0; const lin = () => (f[Math.min(p, f.length - 1)] || { l: 0 }).l;
  const k = (...w) => w.every((x, i) => f[p + i] && f[p + i].t === 'k' && f[p + i].v === x), o = v => f[p] && f[p].t === 'o' && f[p].v === v;
  const qk = w => { if (!k(w)) throw new Falha('Faltou ' + w + (f[p] ? ' antes de "' + f[p].v + '"' : ' no fim') + '.', lin()); p++; }, qo = v => { if (!o(v)) throw new Falha('Faltou "' + v + '".', lin()); p++; };
  const nome = () => { if (!f[p] || f[p].t !== 'i') throw new Falha('Faltou um nome' + (f[p] ? ' antes de "' + f[p].v + '"' : '') + '.', lin()); return f[p++].v; };
  const ou = () => { let a = e_(); while (k('OR')) { p++; a = { k: 'ou', a, b: e_() }; } return a; };
  const e_ = () => { let a = nao(); while (k('AND')) { p++; a = { k: 'e', a, b: nao() }; } return a; };
  const nao = () => { if (k('NOT') && !k('NOT', 'EXISTS')) { p++; return { k: 'nao', a: nao() }; } return cmp(); };
  const cmp = () => {
    let n = false; if (k('NOT', 'EXISTS') || k('EXISTS')) { if (k('NOT')) { p++; n = true; } p++; qo('('); const q = sel(); qo(')'); return { k: 'ex', n, q }; }
    const a = soma();
    if (k('IS')) { p++; if (k('NOT')) { p++; n = true; } qk('NULL'); return { k: 'isn', a, n }; }
    if (k('NOT')) { p++; n = true; }
    if (k('IN')) { p++; qo('('); if (k('SELECT')) { const q = sel(); qo(')'); return { k: 'in', a, n, q }; } const L = [soma()]; while (o(',')) { p++; L.push(soma()); } qo(')'); return { k: 'in', a, n, L }; }
    if (k('LIKE')) { p++; return { k: 'like', a, n, b: soma() }; }
    if (k('BETWEEN')) { p++; const b = soma(); qk('AND'); return { k: 'bet', a, n, b, c: soma() }; }
    for (const s of ['=', '<>', '<=', '>=', '<', '>']) if (o(s)) { p++; return { k: 'cmp', op: s, a, b: soma() }; }
    return a;
  };
  const soma = () => { let a = mul(); while (o('+') || o('-')) { const op = f[p++].v; a = { k: 'ar', op, a, b: mul() }; } return a; };
  const mul = () => { let a = prim(); while (o('*') || o('/')) { const op = f[p++].v; a = { k: 'ar', op, a, b: prim() }; } return a; };
  const prim = () => {
    const x = f[p]; if (!x) throw new Falha('O comando está incompleto.', lin());
    if (x.t === 'n' || x.t === 's') { p++; return { k: 'lit', v: x.v }; } if (k('NULL')) { p++; return { k: 'lit', v: null }; }
    if (o('-')) { p++; const a = prim(); return { k: 'lit', v: -a.v }; }
    if (o('(')) { p++; if (k('SELECT')) { const q = sel(); qo(')'); return { k: 'sub', q }; } const a = ou(); qo(')'); return { k: 'par', a }; }
    if (x.t === 'i') {
      p++; if (o('(')) { const F = x.v.toUpperCase(); if (!AG.includes(F)) throw new Falha('A função ' + F + ' não funciona aqui. Use COUNT, SUM, AVG, MIN ou MAX.', x.l); p++; let d = false, a; if (k('DISTINCT')) { p++; d = true; } if (o('*')) { p++; a = null; } else a = soma(); qo(')'); return { k: 'ag', f: F, d, a, l: x.l }; }
      if (o('.')) { p++; return { k: 'col', t: x.v.toLowerCase(), c: nome().toLowerCase(), l: x.l }; } return { k: 'col', c: x.v.toLowerCase(), l: x.l };
    }
    throw new Falha('Não esperava "' + x.v + '" aqui.', x.l);
  };
  const tab = () => { const n = nome().toLowerCase(); let a = n; if (k('AS')) { p++; a = nome().toLowerCase(); } else if (f[p] && f[p].t === 'i') a = nome().toLowerCase(); return { n, a }; };
  const sel = () => {
    const q = { l: lin(), j: [] }; qk('SELECT'); if (k('DISTINCT')) { p++; q.d = true; }
    q.c = []; do { if (q.c.length) p++; if (o('*')) { p++; q.c.push({ tudo: 1 }); } else { const e = soma(); let n = null; if (k('AS')) { p++; n = nome(); } else if (f[p] && f[p].t === 'i') n = nome(); q.c.push({ e, n }); } } while (o(','));
    q.lf = lin(); if (!k('FROM')) throw new Falha('Faltou FROM' + (f[p] ? ' antes de "' + f[p].v + '"' : '') + '. De qual tabela?', lin()); p++; q.f = tab();
    for (;;) { const l = lin(); let t = null; if (k('JOIN')) { p++; t = 'INNER'; } else if (k('INNER', 'JOIN')) { p += 2; t = 'INNER'; } else if (k('LEFT') || k('RIGHT')) { t = f[p++].v; if (k('OUTER')) p++; qk('JOIN'); } else if (k('CROSS', 'JOIN')) { p += 2; t = 'CROSS'; } else if (k('FULL')) throw new Falha('FULL JOIN não funciona aqui. Ele junta o LEFT e o RIGHT: mantém os sem par dos dois lados.', l); else if (o(',')) { p++; t = 'CROSS'; } else break; const x = tab(); let on = null; if (t !== 'CROSS') { qk('ON'); on = ou(); } q.j.push({ t, x, on, l }); }
    if (k('WHERE')) { q.lw = lin(); p++; q.w = ou(); }
    if (k('GROUP')) { q.lg = lin(); p++; qk('BY'); q.g = [soma()]; while (o(',')) { p++; q.g.push(soma()); } }
    if (k('HAVING')) { q.lh = lin(); p++; q.h = ou(); }
    return q;
  };
  const q = sel(); q.u = []; while (k('UNION')) { const l = lin(); p++; let all = false; if (k('ALL')) { p++; all = true; } q.u.push({ all, l, q: sel() }); }
  if (k('ORDER')) { q.lo = lin(); p++; qk('BY'); q.o = []; do { if (q.o.length) p++; const e = soma(); let d = false; if (k('DESC')) { p++; d = true; } else if (k('ASC')) p++; q.o.push({ e, d }); } while (o(',')); }
  if (k('LIMIT')) { q.ll = lin(); p++; q.lim = prim().v; }
  while (o(';')) p++; if (f[p]) throw new Falha('Não entendi a partir de "' + f[p].v + '". Confira a ordem: SELECT, FROM, JOIN, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.', f[p].l); return q;
}
const val = v => v === null ? 'NULL' : typeof v === 'number' && !Number.isInteger(v) ? String(+v.toFixed(2)).replace('.', ',') : String(v);
const lit = v => typeof v === 'string' ? "'" + v + "'" : val(v);
const src = e => { switch (e.k) { case 'lit': return lit(e.v); case 'col': return (e.t ? e.t + '.' : '') + e.c; case 'par': return '(' + src(e.a) + ')'; case 'ar': return src(e.a) + ' ' + e.op + ' ' + src(e.b); case 'ag': return e.f + '(' + (e.d ? 'DISTINCT ' : '') + (e.a ? src(e.a) : '*') + ')'; case 'sub': return '(subconsulta)'; case 'cmp': return src(e.a) + ' ' + e.op + ' ' + src(e.b); case 'e': return src(e.a) + ' AND ' + src(e.b); case 'ou': return src(e.a) + ' OR ' + src(e.b); case 'nao': return 'NOT ' + src(e.a); case 'isn': return src(e.a) + ' IS ' + (e.n ? 'NOT ' : '') + 'NULL'; case 'in': return src(e.a) + (e.n ? ' NOT' : '') + ' IN (' + (e.q ? 'subconsulta' : e.L.map(src).join(', ')) + ')'; case 'like': return src(e.a) + (e.n ? ' NOT' : '') + ' LIKE ' + src(e.b); case 'bet': return src(e.a) + (e.n ? ' NOT' : '') + ' BETWEEN ' + src(e.b) + ' AND ' + src(e.c); case 'ex': return (e.n ? 'NOT ' : '') + 'EXISTS (subconsulta)'; } };
const temAg = e => !!e && typeof e === 'object' && (e.k === 'ag' || ['a', 'b', 'c'].some(x => e[x] && typeof e[x] === 'object' && temAg(e[x])) || (e.L || []).some(temAg));
const acha = (e, k, r = []) => { if (e && typeof e === 'object') { if (e.k === k) r.push(e); for (const x of ['a', 'b', 'c']) if (e[x] && typeof e[x] === 'object') acha(e[x], k, r); (e.L || []).forEach(x => acha(x, k, r)); } return r; };
const V3 = v => v === true ? '<b class="v">Verdadeiro</b>' : v === false ? '<b class="f">Falso</b>' : '<b class="d">Desconhecido</b>';

function rodar(txt, db) {
  const passos = []; let q; const cache = new Map();
  const passo = (l, t, tb, x) => { if (passos.length > 600) throw new Falha('Passos demais.', l); passos.push(Object.assign({ l, t, tb, q: [], out: [] }, x)); };
  // ---- avaliação: amb = {cols, lin, grupo, pai, ap}
  const col = (e, a) => {
    for (let x = a; x; x = x.pai) { const i = x.cols.map((c, i) => c.c === e.c && (!e.t || c.a === e.t) ? i : -1).filter(i => i >= 0); if (i.length > 1) throw new Falha('A coluna "' + e.c + '" existe em mais de uma tabela. Diga de qual: tabela.' + e.c, e.l); if (i.length) { if (x.grupo && !(x.chaves || []).includes(i[0])) throw new Falha('A coluna "' + src(e) + '" não está no GROUP BY nem dentro de uma função como SUM. Cada grupo vira uma linha só: qual valor o banco mostraria?', e.l); return x.grupo ? x.grupo[0][i[0]] : x.lin[i[0]]; } }
    const er = new Falha('A coluna "' + src(e) + '" não existe aqui.', e.l); er.col = e.c; throw er;
  };
  const C = { '=': (a, b) => a === b, '<>': (a, b) => a !== b, '<': (a, b) => a < b, '>': (a, b) => a > b, '<=': (a, b) => a <= b, '>=': (a, b) => a >= b };
  const E3 = (a, b) => a === false || b === false ? false : a === null || b === null ? null : true, O3 = (a, b) => a === true || b === true ? true : a === null || b === null ? null : false, N3 = a => a === null ? null : !a;
  const subq = (s, a) => { if (cache.has(s)) return cache.get(s); let r; try { r = exec(s, null, 0); } catch (e) { if (!e.col) throw e; return exec(s, a, 0); } cache.set(s, r); return r; };
  const ev = (e, a) => {
    switch (e.k) {
      case 'lit': return { v: e.v, s: lit(e.v) }; case 'col': { const v = col(e, a); return { v, s: lit(v) }; } case 'par': { const x = ev(e.a, a); return { v: x.v, s: '(' + x.s + ')' }; }
      case 'ar': { const x = ev(e.a, a), y = ev(e.b, a), s = x.s + ' ' + e.op + ' ' + y.s; if (x.v === null || y.v === null) return { v: null, s }; return { v: e.op === '+' ? x.v + y.v : e.op === '-' ? x.v - y.v : e.op === '*' ? x.v * y.v : y.v === 0 ? null : x.v / y.v, s }; }
      case 'cmp': { const x = ev(e.a, a), y = ev(e.b, a), s = x.s + ' ' + e.op + ' ' + y.s; return { v: x.v === null || y.v === null ? null : C[e.op](x.v, y.v), s }; }
      case 'e': { const x = ev(e.a, a), y = ev(e.b, a); return { v: E3(x.v, y.v), s: x.s + ' E ' + y.s }; } case 'ou': { const x = ev(e.a, a), y = ev(e.b, a); return { v: O3(x.v, y.v), s: x.s + ' OU ' + y.s }; }
      case 'nao': { const x = ev(e.a, a); return { v: N3(x.v), s: 'NÃO ' + x.s }; }
      case 'isn': { const x = ev(e.a, a), v = x.v === null; return { v: e.n ? !v : v, s: x.s + (e.n ? ' não é vazio?' : ' é vazio?') }; }
      case 'in': { const x = ev(e.a, a), L = e.q ? subq(e.q, a).linhas.map(r => r[0]) : e.L.map(y => ev(y, a).v); let v = L.length === 0 ? false : x.v === null ? null : L.includes(x.v) ? true : L.includes(null) ? null : false; if (e.n) v = N3(v); return { v, s: x.s + (e.n ? ' fora de (' : ' está em (') + L.map(lit).join(', ') + ')' }; }
      case 'like': { const x = ev(e.a, a), y = ev(e.b, a), s = x.s + ' parece ' + y.s; if (x.v === null) return { v: null, s }; const re = new RegExp('^' + String(y.v).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$'); const v = re.test(x.v); return { v: e.n ? !v : v, s }; }
      case 'bet': { const x = ev(e.a, a), y = ev(e.b, a), z = ev(e.c, a), s = x.s + ' entre ' + y.s + ' e ' + z.s; let v = E3(x.v === null || y.v === null ? null : x.v >= y.v, x.v === null || z.v === null ? null : x.v <= z.v); return { v: e.n ? N3(v) : v, s }; }
      case 'ex': { const n = subq(e.q, a).linhas.length; return { v: e.n ? !n : !!n, s: 'a subconsulta achou ' + n + (n === 1 ? ' linha' : ' linhas') }; }
      case 'sub': { const r = subq(e.q, a); if (r.linhas.length > 1) throw new Falha('A subconsulta devolveu ' + r.linhas.length + ' linhas, mas aqui só cabe um valor. Use IN.', e.q.l); const v = r.linhas.length ? r.linhas[0][0] : null; return { v, s: lit(v) }; }
      case 'ag': {
        if (!a || !a.grupo) { if (a && a.pai && a.pai.grupo) return ev(e, a.pai); throw new Falha('O WHERE olha uma linha por vez e não sabe ' + e.f + '. Para filtrar grupos, use HAVING.', e.l); }
        if (!e.a) return { v: a.grupo.length, s: 'conta ' + a.grupo.length + ' linhas' };
        let L = a.grupo.map(r => ev(e.a, Object.assign({}, a, { grupo: null, lin: r })).v); const nu = L.filter(x => x === null).length; L = L.filter(x => x !== null); if (e.d) L = [...new Set(L)];
        const t = L.map(val), ig = nu ? ' (pulou ' + nu + ' NULL)' : ''; if (e.f === 'COUNT') return { v: L.length, s: 'conta ' + (t.join(', ') || 'nada') + ig }; if (!L.length) return { v: null, s: 'só havia NULL' };
        const S = L.reduce((x, y) => x + y, 0); return e.f === 'SUM' ? { v: S, s: t.join(' + ') + ig } : e.f === 'AVG' ? { v: S / L.length, s: '(' + t.join(' + ') + ') ÷ ' + L.length + ig } : { v: L.reduce((x, y) => (e.f === 'MIN' ? y < x : y > x) ? y : x), s: (e.f === 'MIN' ? 'menor de ' : 'maior de ') + t.join(', ') + ig };
      }
    }
  };
  const T = (n, cols, L, x) => Object.assign({ n, cols, L: L.map(r => Array.isArray(r) ? { v: r } : r) }, x);
  const pega = (x, l) => { const t = db[x.n]; if (!t) throw new Falha('A tabela "' + x.n + '" não existe. Use: ' + Object.keys(db).join(', ') + '.', l); return { cols: t.cols.map(c => ({ a: x.a, c })), L: t.linhas.map(r => r.slice()) }; };
  function exec(q, pai, top) {
    const P = top ? passo : () => { }; let { cols, L } = pega(q.f, q.lf); const multi = q.j.length > 0, cn = cs => cs.map(c => multi ? c.a + '.' + c.c : c.c), A = lin => ({ cols, lin, pai });
    const ids = L.length; P(q.lf, '📂 O banco começa pelo <b>FROM</b>, e não pelo SELECT. Pega a tabela <b>' + q.f.n + '</b> inteira: ' + ids + ' linhas.' + (q.f.a !== q.f.n ? ' Nesta consulta ela tem o apelido <b>' + q.f.a + '</b>.' : ''), [T(q.f.n, cn(cols), L)]);
    for (const j of q.j) {
      const d = pega(j.x, j.l), ec = cols, nc = cols.concat(d.cols), R = [], usados = new Set(); if (ec.some(c => c.a === j.x.a)) throw new Falha('As duas tabelas têm o mesmo nome. Dê apelidos diferentes.', j.l);
      const cv = cs => cs.map(c => c.a + '.' + c.c), vz = n => Array(n).fill(null);
      L.forEach((r, i) => {
        const ok = []; d.L.forEach((s, k) => { const v = !j.on || ev(j.on, { cols: nc, lin: r.concat(s), pai }).v === true; if (v) { ok.push(k); usados.add(k); R.push(r.concat(s)); } }); const so = !ok.length && j.t === 'LEFT'; if (so) R.push(r.concat(vz(d.cols.length)));
        const nm = r.find(x => typeof x === 'string') || val(r[0]); const n = ok.length;
        P(j.l, '🔗 <b>' + esc(nm) + '</b>: procura par em ' + j.x.n + (j.on ? ' (' + esc(src(j.on)) + ')' : '') + '. ' + (n ? 'Achou <b>' + n + '</b>: entra' + (n > 1 ? 'm ' + n + ' linhas' : ' 1 linha') + ' no resultado.' : 'Não achou par. ' + (j.t === 'LEFT' ? 'É <b>LEFT</b>: a linha fica, com <b>NULL</b> no lado direito.' : 'Em ' + j.t + ' JOIN, quem não tem par na direita <b>some</b>.')),
          [T(ec.length && q.j[0] === j ? q.f.n : 'esquerda', cv(ec), L.map((x, y) => ({ v: x, c: y === i ? 'le' : y < i ? 'ap' : '' }))), T(j.x.n, cv(d.cols), d.L.map((x, y) => ({ v: x, c: ok.includes(y) ? 'in' : '' }))), T('resultado da junção', cv(nc), R.map((x, y) => ({ v: x, c: y >= R.length - (n || (so ? 1 : 0)) ? 'mu' : '' })))], { ask: { t: 'v', p: 'Quantas linhas <b>' + esc(nm) + '</b> vai gerar no resultado?', r: n || (so ? 1 : 0), d: 'Conte os pares em ' + j.x.n + '. Sem par: LEFT gera 1 linha com NULL; INNER não gera nenhuma.' } });
      });
      if (j.t === 'RIGHT') { const f = d.L.filter((_, k) => !usados.has(k)); f.forEach(s => R.push(vz(ec.length).concat(s))); P(j.l, '➡️ É <b>RIGHT</b>: quem ficou sem par na direita também entra, com NULL na esquerda. ' + (f.length ? 'São ' + f.length + '.' : 'Ninguém sobrou.'), [T('resultado da junção', cv(nc), R.map((x, y) => ({ v: x, c: y >= R.length - f.length ? 'mu' : '' })))]); }
      cols = nc; L = R;
    }
    const rot = r => esc(r.find(x => typeof x === 'string') || val(r[0]));
    if (q.w) {
      if (temAg(q.w)) { const g = acha(q.w, 'ag')[0]; throw new Falha('O WHERE olha uma linha por vez e não sabe ' + g.f + '. Para filtrar grupos, use HAVING.', g.l); }
      if (top) preSub(q.w, q.lw);
      const fic = [], st = L.map(() => ''); const nL = L;
      L.forEach((r, i) => { let x; try { x = ev(q.w, A(r)); } catch (e) { if (e.col && q.c.some(c => c.n && c.n.toLowerCase() === e.col)) e.message = 'O WHERE ainda não conhece o apelido "' + e.col + '": o SELECT, que cria o apelido, só roda depois.'; throw e; } if (x.v === true) fic.push(r); st[i] = x.v === true ? 'in' : 'out';
        P(q.lw, '🚦 <b>' + rot(r) + '</b>: ' + esc(x.s) + ' → ' + V3(x.v) + '. ' + (x.v === true ? 'Fica.' : x.v === null ? 'Comparar com NULL dá “não sei”. O WHERE só aceita verdadeiro: <b>sai</b>.' : 'Sai.'), [T('depois do WHERE', cn(cols), nL.map((z, y) => ({ v: z, c: y === i ? st[y] + ' at' : st[y] })))], { ask: { t: '3', p: '<b>' + rot(r) + '</b>: ' + esc(src(q.w)) + '?', r: x.v === null ? 'null' : String(x.v), d: 'Troque os nomes pelos valores: ' + esc(x.s) } }); });
      L = fic;
    }
    const gr = q.g || q.c.some(c => c.e && temAg(c.e)) || q.h; let itens; // itens: ambientes
    if (gr) {
      let ch = [], G_ = [];
      if (q.g) { const m = new Map(); q.g.forEach(g => { if (g.k === 'col') { const i = cols.findIndex(c => c.c === g.c && (!g.t || g.t === c.a)); if (i >= 0) ch.push(i); } }); L.forEach(r => { const c = JSON.stringify(q.g.map(g => ev(g, A(r)).v)); m.has(c) || m.set(c, []); m.get(c).push(r); }); G_ = [...m.values()];
        const cor = []; G_.forEach((g, i) => g.forEach(r => cor.push({ v: r, c: 'g' + i % 4 })));
        P(q.lg, '🧺 <b>GROUP BY</b>: separa em montinhos quem tem o mesmo valor em ' + esc(q.g.map(src).join(', ')) + '. Deu <b>' + G_.length + '</b> ' + (G_.length === 1 ? 'grupo' : 'grupos') + '. Daqui para a frente, <b>cada grupo vira uma linha só</b>.', [T('grupos (uma cor para cada)', cn(cols), cor)], { ask: { t: 'v', p: 'Quantos grupos vão se formar por ' + esc(q.g.map(src).join(', ')) + '?', r: G_.length, d: 'Conte os valores diferentes. NULL também forma um grupo.' } }); }
      else { G_ = [L]; P(q.l, '🧺 Não há GROUP BY, mas há função de conta: <b>a tabela toda vira um grupo só</b>. O resultado terá 1 linha.', [T('um grupo só', cn(cols), L.map(r => ({ v: r, c: 'g0' })))]); }
      itens = G_.map(g => ({ cols, grupo: g, chaves: ch, pai }));
      if (q.h) { if (top) preSub(q.h, q.lh); const st = itens.map(() => ''), nG = itens.slice(); const nomeG = a => q.g ? q.g.map(g => val(ev(g, Object.assign({}, a, { grupo: null, lin: a.grupo[0] })).v)).join(', ') : 'grupo';
        itens = itens.filter((a, i) => { const x = ev(q.h, a); st[i] = x.v === true ? 'in' : 'out'; const tb = []; nG.forEach((g, y) => g.grupo.forEach(r => tb.push({ v: r, c: y === i ? st[y] + ' at' : st[y] || 'g' + y % 4 }))); P(q.lh, '🚧 Grupo <b>' + esc(nomeG(a)) + '</b>: ' + esc(src(q.h)) + '? ' + esc(x.s) + ' → ' + V3(x.v) + '. O grupo inteiro ' + (x.v === true ? 'fica.' : 'sai.'), [T('depois do HAVING', cn(cols), tb)], { ask: { t: '3', p: 'Grupo <b>' + esc(nomeG(a)) + '</b>: ' + esc(src(q.h)) + '?', r: x.v === null ? 'null' : String(x.v), d: 'Faça a conta só com as linhas do grupo: ' + esc(x.s) } }); return x.v === true; }); }
    } else itens = L.map(A);
    // SELECT
    const C_ = []; q.c.forEach(c => { if (c.tudo) { if (gr) throw new Falha('SELECT * não combina com GROUP BY. Escolha as colunas do grupo e as contas.', q.l); cols.forEach((k, i) => C_.push({ n: cols.filter(z => z.c === k.c).length > 1 ? k.a + '.' + k.c : k.c, i })); } else C_.push({ n: c.n || (c.e.k === 'col' ? c.e.c : src(c.e)), e: c.e }); });
    if (top && q.c.some(c => c.e)) q.c.forEach(c => c.e && preSub(c.e, q.l));
    if (gr && !itens.length) C_.forEach(c => c.e && acha(c.e, 'col').length && 0);
    const nomes = C_.map(c => c.n); let R = itens.map(a => ({ a, v: C_.map(c => c.e ? ev(c.e, a).v : a.lin[c.i]) }));
    if (gr && top) itens.forEach((a, i) => { const ag = C_.filter(c => c.e && temAg(c.e)); const ls = ag.map(c => { const z = ev(c.e, a); return '<b>' + esc(src(c.e)) + '</b>: ' + esc(z.s) + ' = <b>' + esc(val(z.v)) + '</b>'; }); const f = ag[0]; const fora = nG => nG.map(r => ({ v: r, c: 'g' + i % 4 }));
      P(q.l, '🧮 ' + (q.g ? 'Este grupo vira uma linha. ' : '') + (ls.join('<br>') || 'Mostra o valor do grupo.'), [T('grupo', cn(cols), fora(a.grupo)), T('resultado', nomes, R.slice(0, i + 1).map((r, y) => ({ v: r.v, c: y === i ? 'mu' : '' })))], f ? { ask: { t: 'v', p: 'Quanto dá <b>' + esc(src(f.e)) + '</b> neste grupo?', r: val(ev(f.e, a).v), d: 'Use só as linhas deste grupo. ' + esc(ev(f.e, a).s) } } : {}); });
    else if (top) P(q.l, '✂️ Só agora o <b>SELECT</b> age: recorta as colunas pedidas' + (C_.some(c => c.e && c.e.k !== 'col') ? ', faz as contas' : '') + '. ' + R.length + (R.length === 1 ? ' linha.' : ' linhas.'), [T('resultado', nomes, R.map(r => r.v))], { ask: { t: 'v', p: 'Quantas linhas o resultado tem até aqui?', r: R.length, d: 'Conte as linhas que ficaram no passo anterior.' } });
    if (gr && top && !itens.length) P(q.l, 'Nenhum grupo passou. O resultado fica vazio.', [T('resultado', nomes, [])]);
    if (q.d) { const s = new Set(), n = R.length; const mk = R.map(r => { const c = JSON.stringify(r.v), rep = s.has(c); s.add(c); return rep; }); const ant = R; R = R.filter((_, i) => !mk[i]); P(q.l, '🧹 <b>DISTINCT</b>: joga fora as linhas repetidas. Eram ' + n + ', ficam ' + R.length + '.', [T('resultado', nomes, ant.map((r, i) => ({ v: r.v, c: mk[i] ? 'out' : 'in' })))], { ask: { t: 'v', p: 'Quantas linhas sobram sem repetição?', r: R.length, d: 'Linhas iguais contam uma vez só.' } }); }
    (q.u || []).forEach(u => { const o = exec(u.q, pai, 0); if (o.cols.length !== nomes.length) throw new Falha('No UNION, as duas consultas precisam ter o mesmo número de colunas.', u.l); const n = R.length + o.linhas.length, tudo = R.map(r => r.v).concat(o.linhas), s = new Set(), mk = tudo.map(v => { const c = JSON.stringify(v), rep = !u.all && s.has(c); s.add(c); return rep; }); R = tudo.filter((_, i) => !mk[i]).map(v => ({ v })); P(u.l, '➕ <b>UNION' + (u.all ? ' ALL' : '') + '</b>: empilha as duas listas (' + n + ' linhas). ' + (u.all ? 'Com ALL, as repetidas ficam.' : 'Sem ALL, tira as repetidas: ficam ' + R.length + '.'), [T('resultado', nomes, tudo.map((v, i) => ({ v, c: mk[i] ? 'out' : 'in' })))], { ask: { t: 'v', p: 'Quantas linhas ficam depois do UNION' + (u.all ? ' ALL' : '') + '?', r: R.length, d: u.all ? 'Some as duas listas.' : 'Some as duas listas e tire as repetidas.' } }); });
    if (q.o) {
      const ks = R.map(r => q.o.map(o => { const i = o.e.k === 'lit' ? o.e.v - 1 : o.e.k === 'col' && !o.e.t ? nomes.findIndex(n => n.toLowerCase() === o.e.c) : -1; return i >= 0 ? r.v[i] : ev(o.e, r.a || { cols: [], lin: [] }).v; })); const ix = R.map((_, i) => i);
      const cp = (a, b) => a === b ? 0 : a === null ? -1 : b === null ? 1 : typeof a === 'string' ? a.localeCompare(b, 'pt') : a - b; ix.sort((x, y) => { for (let i = 0; i < q.o.length; i++) { const c = cp(ks[x][i], ks[y][i]) * (q.o[i].d ? -1 : 1); if (c) return c; } return x - y; }); R = ix.map(i => R[i]);
      P(q.lo, '↕️ <b>ORDER BY</b>: põe em ordem por ' + q.o.map(o => '<b>' + esc(src(o.e)) + '</b> ' + (o.d ? '(do maior para o menor)' : '(do menor para o maior)')).join(' e, no empate, por ') + '.', [T('resultado', nomes, R.map(r => r.v))], R.length ? { ask: { t: 'v', p: 'O que fica na primeira coluna da <b>1ª linha</b>?', r: val(R[0].v[0]), d: q.o[0].d ? 'DESC: o maior vem primeiro.' : 'Sem DESC: o menor vem primeiro.' } } : {});
    }
    if (q.lim != null) { const ant = R; R = R.slice(0, q.lim); P(q.ll, '✋ <b>LIMIT ' + q.lim + '</b>: fica só com as primeiras ' + q.lim + '.', [T('resultado', nomes, ant.map((r, i) => ({ v: r.v, c: i < q.lim ? 'in' : 'out' })))]); }
    return { cols: nomes, linhas: R.map(r => r.v) };
  }
  const preSub = (e, l) => { for (const s of [...acha(e, 'sub'), ...acha(e, 'in').filter(x => x.q)]) { let r; try { r = exec(s.q, null, 0); } catch (x) { if (x.col) continue; throw x; } passo(s.q.l, '🪆 Há uma consulta <b>dentro</b> da outra. Ela não depende da de fora, então pense nela <b>primeiro</b>. Resultado: <b>' + (esc(r.linhas.map(x => lit(x[0])).join(', ')) || 'nada') + '</b>. Troque os parênteses por isso.' + (s.k === 'in' && s.n && r.linhas.some(x => x[0] === null) ? ' ⚠️ Tem <b>NULL</b> na lista, e é NOT IN: cuidado!' : ''), [T('resultado da consulta de dentro', r.cols, r.linhas.map(v => ({ v, c: 'mu' })))]); } for (const s of acha(e, 'ex')) passo(s.q.l, '🪆 <b>' + (s.n ? 'NOT EXISTS' : 'EXISTS') + '</b>: para cada linha de fora, a consulta de dentro só responde “achei alguém?”. Não importa o que ela mostra.', [T(s.q.f.n, db[s.q.f.n] ? db[s.q.f.n].cols : [], db[s.q.f.n] ? db[s.q.f.n].linhas : [])]); };
  try { q = ler(txt); const r = exec(q, null, 1); if (passos.length) { const u = passos[passos.length - 1]; passo(u.l, '🏁 <b>Resultado final:</b> ' + r.linhas.length + (r.linhas.length === 1 ? ' linha.' : ' linhas.'), [T('resultado final', r.cols, r.linhas.map(v => ({ v, c: 'in' })))]); } return Object.assign({ passos, q }, r, outras(q)); }
  catch (e) { if (e instanceof Falha) return { erro: e.message, linha: e.linha, passos, q }; throw e; }
}
function outras(q) {
  const W = { '=': 'é igual a', '<>': 'é diferente de', '<': 'é menor que', '>': 'é maior que', '<=': 'é no máximo', '>=': 'é no mínimo' }, FN = { COUNT: 'a quantidade de', SUM: 'a soma de', AVG: 'a média de', MIN: 'o menor', MAX: 'o maior' };
  const f = e => { switch (e.k) { case 'lit': return e.v === null ? 'vazio' : lit(e.v); case 'col': return e.c + (e.t ? ' (de ' + e.t + ')' : ''); case 'par': return '(' + f(e.a) + ')'; case 'ar': return f(e.a) + ' ' + e.op + ' ' + f(e.b); case 'ag': return e.a ? FN[e.f] + ' ' + f(e.a) + (e.d ? ' sem repetir' : '') : 'a quantidade de linhas'; case 'sub': return 'o resultado da consulta de dentro'; case 'cmp': return f(e.a) + ' ' + W[e.op] + ' ' + f(e.b); case 'e': return f(e.a) + ' E ' + f(e.b); case 'ou': return f(e.a) + ' OU ' + f(e.b); case 'nao': return 'NÃO (' + f(e.a) + ')'; case 'isn': return f(e.a) + (e.n ? ' não está vazio' : ' está vazio'); case 'in': return f(e.a) + (e.n ? ' não está' : ' está') + ' na lista ' + (e.q ? 'da consulta de dentro' : '(' + e.L.map(f).join(', ') + ')'); case 'like': return f(e.a) + (e.n ? ' não combina' : ' combina') + ' com o molde ' + f(e.b); case 'bet': return f(e.a) + (e.n ? ' não está' : ' está') + ' entre ' + f(e.b) + ' e ' + f(e.c) + ' (pontas incluídas)'; case 'ex': return (e.n ? 'não existe nenhuma' : 'existe alguma') + ' linha na consulta de dentro'; } };
  const J = { INNER: 'Junte com ', LEFT: 'Mantenha todos e junte com ', RIGHT: 'Junte mantendo todos de ', CROSS: 'Combine tudo com ' }, pt = [], or = []; let n = 0; const a = (t, s, l) => { pt.push({ t, l }); or.push({ t: ++n + 'º  ' + s, l }); };
  a('Pegue a tabela ' + q.f.n + (q.f.a !== q.f.n ? ' (apelido ' + q.f.a + ')' : ''), 'FROM ' + q.f.n, q.lf); q.j.forEach(j => a(J[j.t] + j.x.n + (j.on ? ' quando ' + f(j.on) : ''), (j.t === 'INNER' ? '' : j.t + ' ') + 'JOIN ' + j.x.n, j.l));
  if (q.w) a('Fique só com as linhas em que ' + f(q.w), 'WHERE ' + src(q.w), q.lw); if (q.g) a('Faça um montinho para cada ' + q.g.map(f).join(' e '), 'GROUP BY ' + q.g.map(src).join(', '), q.lg); if (q.h) a('Fique só com os montinhos em que ' + f(q.h), 'HAVING ' + src(q.h), q.lh);
  a('Mostre ' + q.c.map(c => c.tudo ? 'todas as colunas' : f(c.e) + (c.n ? ' (chame de ' + c.n + ')' : '')).join(' e ') + (q.d ? ', sem repetir linhas' : ''), 'SELECT ' + (q.d ? 'DISTINCT ' : '') + q.c.map(c => c.tudo ? '*' : src(c.e)).join(', '), q.l);
  (q.u || []).forEach(u => a('Empilhe com a outra consulta' + (u.all ? '' : ' e tire as repetidas'), 'UNION' + (u.all ? ' ALL' : ''), u.l));
  if (q.o) a('Ponha em ordem de ' + q.o.map(o => f(o.e) + (o.d ? ', do maior para o menor' : '')).join(' e depois '), 'ORDER BY ' + q.o.map(o => src(o.e) + (o.d ? ' DESC' : '')).join(', '), q.lo); if (q.lim != null) a('Mostre só as ' + q.lim + ' primeiras', 'LIMIT ' + q.lim, q.ll); return { pt, ordem: or };
}
G.SQL = { rodar, ler, val, esc };
})(typeof window !== 'undefined' ? window : globalThis);
