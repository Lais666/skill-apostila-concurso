/* Motor do "Código do zero": lê pseudocódigo em português, executa linha por linha,
   narra cada passo e traduz o mesmo programa para Java, Python e português comum.
   Uso: Motor.rodar(fonte,{base:0|1}) -> {passos, saida, erro, ast}; Motor.roupas(ast) -> {java, python, portugues} */
(function (G) {
'use strict';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
class Falha extends Error { constructor(m, l) { super(m); this.linha = l; } }

/* ---------- expressões ---------- */
const OPW = { e: '&&', and: '&&', ou: '||', or: '||', 'não': '!', nao: '!', not: '!', div: 'div', mod: 'mod' };
function fichas(t, l) {
  const r = [], re = /\s*(?:(\d+(?:\.\d+)?)|"([^"]*)"|'([^']*)'|([A-Za-zÀ-ÿ_][\wÀ-ÿ]*(?:\.length)?)|(<=|>=|<>|!=|==|&&|\|\||[-+*\/^%=<>()[\],!≤≥≠]))/y;
  t = t.trim(); let i = 0;
  while (i < t.length) {
    re.lastIndex = i; const m = re.exec(t);
    if (!m) throw new Falha('Não entendi este pedaço: ' + t.slice(i, i + 12), l);
    i = re.lastIndex;
    if (m[1] != null) r.push({ t: 'n', v: +m[1] });
    else if (m[2] != null || m[3] != null) r.push({ t: 's', v: m[2] != null ? m[2] : m[3] });
    else if (m[4]) { const w = m[4].toLowerCase(); if (OPW[w]) r.push({ t: 'o', v: OPW[w] }); else if (w === 'verdadeiro' || w === 'true') r.push({ t: 'b', v: true }); else if (w === 'falso' || w === 'false') r.push({ t: 'b', v: false }); else r.push({ t: 'i', v: m[4] }); }
    else r.push({ t: 'o', v: { '<>': '!=', '≠': '!=', '≤': '<=', '≥': '>=', '==': '=', '%': 'mod' }[m[5]] || m[5] });
    while (i < t.length && /\s/.test(t[i])) i++;
  }
  return r;
}
const PR = [['||'], ['&&'], ['=', '!='], ['<', '>', '<=', '>='], ['+', '-'], ['*', '/', 'div', 'mod']];
function expr(t, l) {
  const f = fichas(t, l); let p = 0;
  const eh = v => f[p] && f[p].t === 'o' && f[p].v === v;
  const quer = v => { if (!eh(v)) throw new Falha('Faltou "' + v + '" em: ' + t, l); p++; };
  const nivel = k => {
    if (k === PR.length) return un();
    let a = nivel(k + 1);
    while (f[p] && f[p].t === 'o' && PR[k].includes(f[p].v)) { const op = f[p++].v; a = { k: 'bin', op, a, b: nivel(k + 1) }; }
    return a;
  };
  const un = () => {
    if (eh('-')) { p++; const a = un(); return a.k === 'lit' ? { k: 'lit', v: -a.v } : { k: 'neg', a }; }
    if (eh('!')) { p++; return { k: 'nao', a: f[p] && f[p].v === '(' ? un() : nivel(2) }; }
    let a = prim(); if (eh('^')) { p++; a = { k: 'bin', op: '^', a, b: un() }; } return a;
  };
  const lista = fim => { const r = []; if (eh(fim)) { p++; return r; } for (;;) { r.push(nivel(0)); if (eh(',')) { p++; continue; } quer(fim); return r; } };
  const prim = () => {
    const x = f[p++]; if (!x) throw new Falha('A conta está incompleta: ' + t, l);
    if (x.t === 'n' || x.t === 's' || x.t === 'b') return { k: 'lit', v: x.v };
    if (x.t === 'o' && x.v === '(') { const a = nivel(0); quer(')'); return { k: 'par', a }; }
    if (x.t === 'o' && x.v === '[') return { k: 'vet', e: lista(']') };
    if (x.t === 'i') {
      if (/\.length$/.test(x.v)) return { k: 'call', f: 'tamanho', a: [{ k: 'var', n: x.v.slice(0, -7) }] };
      if (eh('(')) { p++; return { k: 'call', f: x.v, a: lista(')') }; }
      let a = { k: 'var', n: x.v }; while (eh('[')) { p++; const i = nivel(0); quer(']'); a = { k: 'idx', a, i }; } return a;
    }
    throw new Falha('Não entendi "' + x.v + '" em: ' + t, l);
  };
  const a = nivel(0); if (p < f.length) throw new Falha('Sobrou algo no fim de: ' + t, l); return a;
}
function partir(t) { const r = []; let n = 0, q = '', c = ''; for (const h of t) { if (q) { if (h === q) q = ''; } else if (h === '"' || h === "'") q = h; else if ('(['.includes(h)) n++; else if (')]'.includes(h)) n--; if (h === ',' && !n && !q) { r.push(c); c = ''; } else c += h; } if (c.trim()) r.push(c); return r; }

/* ---------- comandos ---------- */
// Primeiro lê exigindo os "fim-..."; se faltar algum, tenta entender os blocos pelo recuo (como a banca às vezes imprime).
function ler(fonte) { try { return lerBase(fonte, false); } catch (e) { if (!(e instanceof Falha)) throw e; try { return lerBase(fonte, true); } catch (x) { if (!(x instanceof Falha)) throw x; throw e; } } }
const NOME = { se: 'se', para: 'para', enq: 'enquanto', rep: 'repita', faca: 'faça', fn: 'função ou procedimento' }, FIM = { se: 'fim-se', para: 'fim-para', enq: 'fim-enquanto', rep: 'até (condição)', faca: 'enquanto (condição)', fn: 'fim-função ou fim-procedimento' };
function lerBase(fonte, recuo) {
  const L = fonte.replace(/\r/g, '').split('\n'), prog = { k: 'prog', c: [], fn: {} }; const pilha = [{ tipo: 'prog', c: prog.c }];
  const topo = () => pilha[pilha.length - 1], poe = s => { topo().c.push(s); return s; };
  const fecha = (tipos, i, nome) => { if (!tipos.includes(topo().tipo)) throw new Falha('Este "' + nome + '" não combina com o bloco que está aberto.', i); pilha.pop(); };
  const cmd = (t, i) => {
    let m;
    t = t.trim().replace(/;$/, '').trim(); if (!t) return;
    if (/^(algoritmo\b.*|in[ií]cio|var|vari[aá]veis|fim[ _-]?algoritmo|begin)$/i.test(t)) return;
    if (/^[\wÀ-ÿ, ]+:\s*(inteiro|real|l[oó]gico|caracter[e]?|cadeia|vetor.*)$/i.test(t)) return;
    if (/^leia\b/i.test(t)) throw new Falha('O "leia" pede um valor ao usuário. Troque por um valor seu, por exemplo: ' + (t.replace(/^leia\s*\(?\s*|\)$/gi, '') || 'x') + ' <- 5', i);
    if ((m = /^se\b\s*(.+?)\s*(?:ent[aã]o\b|:$)\s*(.*)$/i.exec(t))) {
      const s = poe({ k: 'se', l: i, c: expr(m[1], i), a: [], b: null }); pilha.push({ tipo: 'se', c: s.a, s });
      if (m[2]) { const r = m[2].split(/\bsen[aã]o\b/i); cmd(r[0], i); if (r[1]) { s.b = []; s.lb = i; topo().c = s.b; cmd(r[1], i); } pilha.pop(); } return;
    }
    if ((m = /^sen[aã]o\b\s*:?\s*(.*)$/i.exec(t))) {
      if (topo().tipo !== 'se') throw new Falha('"senão" sem um "se" antes.', i);
      const s = topo().s; s.b = []; s.lb = i; topo().c = s.b;
      if ((/^se\b/i).test(m[1])) { const q = /^se\b\s*(.+?)\s*(?:ent[aã]o|:)?$/i.exec(m[1]); const n = { k: 'se', l: i, c: expr(q[1], i), a: [], b: null, enc: 1 }; s.b.push(n); s.sn = 1; topo().s = n; topo().c = n.a; }
      else if (m[1]) cmd(m[1], i); return;
    }
    if (/^fim[ _-]?se$/i.test(t)) return fecha(['se'], i, t);
    if (/^(fim[ _-]?para|pr[oó]ximo.*)$/i.test(t)) return fecha(['para'], i, t);
    if (/^fim[ _-]?enquanto$/i.test(t)) return fecha(['enq'], i, t);
    if (/^fim[ _-]?(fun[cç][aã]o|procedimento)$/i.test(t)) return fecha(['fn'], i, t);
    if (/^fim$/i.test(t)) { if (pilha.length > 1) pilha.pop(); return; }
    if ((m = /^para\s+([\wÀ-ÿ]+)\s*(?:de|<-|←|:=|=)\s*(.+?)\s+at[eé]\s+(.+?)(?:\s*,?\s*(?:com\s+)?passo\s+(.+?))?\s*(?:fa[cç]a|:)?$/i.exec(t))) {
      const s = poe({ k: 'para', l: i, n: m[1], a: expr(m[2], i), b: expr(m[3], i), p: m[4] ? expr(m[4], i) : null, c: [] }); pilha.push({ tipo: 'para', c: s.c }); return;
    }
    if ((m = /^enquanto\s*(.+?)\s*(fa[cç]a|:)?$/i.exec(t))) {
      if (topo().tipo === 'faca' && !m[2]) { const s = topo().s; s.cond = expr(m[1], i); s.lf = i; pilha.pop(); return; }
      const s = poe({ k: 'enq', l: i, cond: expr(m[1], i), c: [] }); pilha.push({ tipo: 'enq', c: s.c }); return;
    }
    if (/^repita:?$/i.test(t)) { const s = poe({ k: 'rep', l: i, c: [], ate: 1 }); pilha.push({ tipo: 'rep', c: s.c, s }); return; }
    if (/^fa[cç]a:?$/i.test(t)) { const s = poe({ k: 'rep', l: i, c: [], ate: 0 }); pilha.push({ tipo: 'faca', c: s.c, s }); return; }
    if ((m = /^at[eé]\s+(?:que\s+)?(.+)$/i.exec(t))) { if (topo().tipo !== 'rep') throw new Falha('"até" sem um "repita" antes.', i); const s = topo().s; s.cond = expr(m[1], i); s.lf = i; pilha.pop(); return; }
    if ((m = /^(?:fun[cç][aã]o|procedimento)\s+([\wÀ-ÿ]+)\s*\((.*?)\)\s*(?::.*)?$/i.exec(t))) {
      const s = { k: 'fn', l: i, n: m[1], p: m[2].split(/[,;]/).map(x => x.replace(/:.*$/, '').replace(/^\s*(ref|var)\s+/i, '').trim()).filter(Boolean), c: [] }; prog.fn[m[1]] = s; prog.c.push(s); pilha.push({ tipo: 'fn', c: s.c }); return;
    }
    if ((m = /^(?:retorne|retorna)\b\s*(.*)$/i.exec(t))) { poe({ k: 'ret', l: i, e: m[1] ? expr(m[1], i) : null }); return; }
    if (/^(interrompa|pare|break)$/i.test(t)) { poe({ k: 'brk', l: i }); return; }
    if ((m = /^(?:escreva(?:l|ln)?|imprima|imprime|mostre|print)\b\s*(.*)$/i.exec(t))) { let a = m[1].trim(); if (/^\(.*\)$/.test(a) && partir(a).length === 1) { let n = 0, ok = 1; for (let k = 0; k < a.length; k++) { if (a[k] === '(') n++; if (a[k] === ')') n--; if (!n && k < a.length - 1) ok = 0; } if (ok) a = a.slice(1, -1); } poe({ k: 'esc', l: i, e: partir(a).map(x => expr(x, i)) }); return; }
    if ((m = /^(?:troque|troca|trocar)\s*\((.+)\)$/i.exec(t))) { const a = partir(m[1]).map(x => expr(x, i)); if (a.length !== 2) throw new Falha('"troque" precisa de duas caixinhas.', i); poe({ k: 'tro', l: i, a: a[0], b: a[1] }); return; }
    if ((m = /^([\wÀ-ÿ]+(?:\s*\[.+?\]+)*)\s*(?:<-|←|:=|=(?!=))\s*(.+)$/.exec(t))) { const d = expr(m[1], i); poe({ k: 'atr', l: i, d, e: expr(m[2], i) }); return; }
    if (/^[\wÀ-ÿ]+\s*\(.*\)$/.test(t)) { poe({ k: 'cha', l: i, e: expr(t, i) }); return; }
    throw new Falha('Não entendi esta linha: ' + t, i);
  };
  const aberto = b => new Falha('O "' + NOME[b.tipo] + '" que começa nesta linha não foi fechado. Falta escrever: ' + FIM[b.tipo] + '.', b.l);
  const casa = (tp, t) => /^fim$/i.test(t) || { se: /^(fim[ _-]?se$|sen[aã]o\b)/i, para: /^(fim[ _-]?para$|pr[oó]ximo)/i, enq: /^fim[ _-]?enquanto$/i, fn: /^fim[ _-]?(fun[cç][aã]o|procedimento)$/i }[tp].test(t);
  const solta = () => { const b = topo(); if (b.tipo === 'rep' || b.tipo === 'faca' || !b.c.length) throw aberto(b); pilha.pop(); prog.aviso = 1; };
  L.forEach((t, i) => {
    t = t.replace(/\/\/.*$/, ''); const s = t.trim().replace(/;$/, '').trim(), ind = /^\s*/.exec(t)[0].replace(/\t/g, '    ').length;
    if (recuo && s && !/^(in[ií]cio|begin|var|vari[aá]veis)$/i.test(s)) while (pilha.length > 1 && topo().ind >= ind && !['rep', 'faca'].includes(topo().tipo) && !(topo().ind === ind && casa(topo().tipo, s))) solta();
    cmd(t, i); for (const b of pilha) if (b.ind == null) { b.ind = ind; b.l = i; }
  });
  while (recuo && pilha.length > 1) solta();
  if (pilha.length > 1) throw aberto(topo());
  prog.linhas = L; return prog;
}

/* ---------- mostrar valores ---------- */
const val = v => Array.isArray(v) ? '[' + v.map(val).join(', ') + ']' : v === true ? 'verdadeiro' : v === false ? 'falso' : typeof v === 'string' ? '"' + v + '"' : v === undefined ? '?' : typeof v === 'number' && !Number.isInteger(v) ? String(+v.toFixed(4)).replace('.', ',') : String(v);
const cru = v => typeof v === 'string' ? v : val(v);
const OPT = { '&&': 'e', '||': 'ou', '!=': '≠', '<=': '≤', '>=': '≥', div: 'div', mod: 'mod' };
const src = e => { switch (e.k) { case 'lit': return val(e.v); case 'var': return e.n; case 'par': return '(' + src(e.a) + ')'; case 'idx': return src(e.a) + '[' + src(e.i) + ']'; case 'vet': return '[' + e.e.map(src).join(', ') + ']'; case 'neg': return '-' + src(e.a); case 'nao': return 'não ' + src(e.a); case 'call': return e.f + '(' + e.a.map(src).join(', ') + ')'; case 'bin': return src(e.a) + ' ' + (OPT[e.op] || e.op) + ' ' + src(e.b); } };

/* ---------- execução ---------- */
const LIM = 4000;
function rodar(fonte, op) {
  op = op || {}; const base = op.base || 0; let ast; const passos = [], saida = [];
  try { ast = ler(fonte); } catch (e) { if (e instanceof Falha) return { erro: e.message, linha: e.linha, passos, saida }; throw e; }
  const quadros = [{ n: 'programa', v: {} }]; let usa = []; const Q = () => quadros[quadros.length - 1];
  const clona = v => Array.isArray(v) ? v.map(clona) : v;
  const passo = (l, t, x) => {
    if (passos.length >= LIM) throw new Falha('Passou de ' + LIM + ' passos. Será que o laço nunca termina? Confira se a variável da condição muda dentro dele.', l);
    passos.push(Object.assign({ l, t, out: saida.slice(), q: quadros.map(q => ({ n: q.n, v: Object.fromEntries(Object.entries(q.v).map(([k, v]) => [k, clona(v)])) })), usa }, x)); usa = [];
  };
  const B = { '+': (a, b) => typeof a === 'string' || typeof b === 'string' ? cru(a) + cru(b) : a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => a / b, '^': (a, b) => a ** b, div: (a, b) => Math.trunc(a / b), mod: (a, b) => a % b, '=': (a, b) => a === b, '!=': (a, b) => a !== b, '<': (a, b) => a < b, '>': (a, b) => a > b, '<=': (a, b) => a <= b, '>=': (a, b) => a >= b };
  const pos = (arr, i, l, nome) => { const k = i - base; if (!Number.isInteger(k) || k < 0 || k >= arr.length) throw new Falha('A posição ' + val(i) + ' não existe no vetor ' + nome + ' (vai de ' + base + ' a ' + (arr.length - 1 + base) + ').', l); return k; };
  // devolve {v: valor, s: conta com os valores no lugar dos nomes}
  const ev = (e, l) => {
    switch (e.k) {
      case 'lit': return { v: e.v, s: val(e.v) };
      case 'var': { if (!(e.n in Q().v)) throw new Falha('A variável "' + e.n + '" ainda não recebeu nenhum valor.', l); const v = Q().v[e.n]; return { v, s: val(v) }; }
      case 'par': { const a = ev(e.a, l); return { v: a.v, s: '(' + a.s + ')' }; }
      case 'vet': { const a = e.e.map(x => ev(x, l).v); return { v: a, s: val(a) }; }
      case 'idx': { const a = ev(e.a, l).v, i = ev(e.i, l).v; if (!Array.isArray(a)) throw new Falha(src(e.a) + ' não é um vetor.', l); const k = pos(a, i, l, src(e.a)); usa.push([src(e.a), k]); return { v: a[k], s: val(a[k]) }; }
      case 'neg': { const a = ev(e.a, l); return { v: -a.v, s: '-' + a.s }; }
      case 'nao': { const a = ev(e.a, l); return { v: !a.v, s: 'não ' + a.s }; }
      case 'bin': {
        const a = ev(e.a, l), o = OPT[e.op] || e.op;
        if (e.op === '&&' && !a.v) return { v: false, s: a.s + ' e (nem olha o resto)' };
        if (e.op === '||' && a.v) return { v: true, s: a.s + ' ou (nem olha o resto)' };
        const b = ev(e.b, l); if (e.op === '&&' || e.op === '||') return { v: !!b.v, s: a.s + ' ' + o + ' ' + b.s };
        if ((e.op === 'div' || e.op === 'mod' || e.op === '/') && b.v === 0) throw new Falha('Divisão por zero.', l);
        return { v: B[e.op](a.v, b.v), s: a.s + ' ' + o + ' ' + b.s };
      }
      case 'call': {
        const a = e.a.map(x => ev(x, l).v);
        if (/^(tamanho|tam|len|comprimento)$/i.test(e.f)) { const v = a[0].length; return { v, s: String(v) }; }
        const f = ast.fn[e.f]; if (!f) throw new Falha('A função "' + e.f + '" não existe neste código.', l);
        if (quadros.length > 60) throw new Falha('A função chamou a si mesma vezes demais. Falta o caso base (a parada).', l);
        const nome = e.f + '(' + a.map(val).join(', ') + ')', v = {}; f.p.forEach((p, i) => v[p] = a[i]);
        quadros.push({ n: nome, v }); passo(f.l, '📄 Chamou <b>' + esc(nome) + '</b>. Abra uma folha nova só para ela' + (f.p.length ? ': ' + f.p.map((p, i) => '<b>' + p + '</b> vale ' + esc(val(a[i]))).join(', ') : '') + '. Quem chamou fica <b>esperando</b>.', { ch: f.p });
        const r = bloco(f.c); const d = r && r.r; quadros.pop();
        if (r && 'r' in r) passo(l, '↩️ <b>' + esc(nome) + '</b> terminou e entregou <b>' + esc(val(d)) + '</b>. Rasgue a folha dela e volte para quem estava esperando.', {});
        else passo(l, '↩️ <b>' + esc(nome) + '</b> acabou. Rasgue a folha dela e volte para <b>' + esc(Q().n) + '</b>, que continua na linha <b>depois</b> desta.', {});
        return { v: d, s: val(d) };
      }
    }
  };
  const conta = (e, r) => { const o = esc(src(e)), s = esc(r.s), v = esc(val(r.v)); return e.k === 'lit' || e.k === 'vet' ? '<b>' + v + '</b>' : e.k === 'var' || (e.k === 'idx') ? o + ' vale <b>' + v + '</b>' : o + ' → ' + (s === v ? '' : s + ' = ') + '<b>' + v + '</b>'; };
  const grava = (d, v, l) => {
    if (d.k === 'var') { const antes = Q().v[d.n]; Q().v[d.n] = v; return { ch: [d.n], antes }; }
    const a = ev(d.a, l).v, i = ev(d.i, l).v, k = pos(a, i, l, src(d.a)); const antes = a[k]; a[k] = v; usa = []; return { chi: [src(d.a), k], antes, nome: src(d.a) + '[' + val(i) + ']' };
  };
  const bloco = c => { for (const s of c) { const r = um(s); if (r) return r; } };
  const um = s => {
    const l = s.l;
    switch (s.k) {
      case 'fn': return;
      case 'atr': {
        const r = ev(s.e, l), u = usa; const g = grava(s.d, r.v, l), nome = g.nome || s.d.n; usa = u;
        passo(l, '📦 ' + conta(s.e, r) + '. Guarde <b>' + esc(val(r.v)) + '</b> em <b>' + esc(nome) + '</b>' + (g.antes !== undefined && g.antes !== r.v ? ' (o ' + esc(val(g.antes)) + ' que estava lá some)' : '') + '.',
          { ch: g.ch, chi: g.chi, ask: Array.isArray(r.v) || s.e.k === 'lit' ? null : { t: 'v', p: 'Quanto vai ficar em <b>' + esc(nome) + '</b>?', r: cru(r.v), d: 'Faça a conta: ' + esc(src(s.e)) } }); return;
      }
      case 'tro': {
        const a = ev(s.a, l).v, b = ev(s.b, l).v, x = grava(s.a, b, l), y = grava(s.b, a, l);
        passo(l, '🔄 Troca de lugar: ' + esc(val(a)) + ' ↔ ' + esc(val(b)) + '.', { ch: [].concat(x.ch || [], y.ch || []), chi: x.chi, chj: y.chi }); return;
      }
      case 'esc': { const r = s.e.map(e => ev(e, l).v); saida.push(r.map(cru).join(' ')); passo(l, '🖥️ Mostra na tela: <b>' + esc(saida[saida.length - 1]) + '</b>', { ask: { t: 'v', p: 'O que aparece na tela?', r: saida[saida.length - 1], d: 'Olhe o valor que está na caixinha agora.' } }); return; }
      case 'se': {
        const r = ev(s.c, l); passo(l, '❓ ' + esc(src(s.c)) + '? → ' + esc(r.s) + ' → ' + (r.v ? '<b class="v">Verdadeiro</b>. Entra no "então".' : '<b class="f">Falso</b>. ' + (s.b ? 'Pula para o "senão".' : 'Pula o que está dentro do "se".')), { ask: { t: 'b', p: esc(src(s.c)) + '. Verdadeiro ou falso?', r: !!r.v, d: 'Troque os nomes pelos valores: ' + esc(r.s) } });
        return r.v ? bloco(s.a) : s.b ? bloco(s.b) : undefined;
      }
      case 'para': {
        const a = ev(s.a, l).v, b = ev(s.b, l).v, p = s.p ? ev(s.p, l).v : 1; usa = []; if (!p) throw new Falha('O passo não pode ser zero.', l);
        for (let i = a, n = 0; ; i += p, n++) {
          Q().v[s.n] = i; const ok = p > 0 ? i <= b : i >= b;
          passo(l, (n ? '🔁 Volta ao começo do laço: <b>' + s.n + '</b> passa a <b>' + i + '</b>. ' : '🔁 <b>' + s.n + '</b> começa em <b>' + i + '</b>. ') + 'O limite é ' + esc(val(b)) + '. ' + (ok ? (n ? 'Ainda não passou: <b class="v">mais uma volta</b> (volta ' + (n + 1) + ').' : '<b class="v">Entra</b> (volta 1).') : 'Passou do limite: <b class="f">sai do laço</b>.'), { ch: [s.n], ask: { t: 'b', p: '<b>' + s.n + '</b> agora é <b>' + i + '</b> e o limite é ' + esc(val(b)) + '. Entra no laço?', r: ok, d: 'O limite também conta. Só sai quando passa dele.' } });
          if (!ok) break; const r = bloco(s.c); if (r) { if (r.b) break; return r; } i = Q().v[s.n];
        } return;
      }
      case 'enq': for (let n = 1; ; n++) {
        const r = ev(s.cond, l); passo(l, '🔁 ' + (n > 1 ? 'Volta e pergunta de novo: ' : 'Pergunta antes de entrar: ') + esc(src(s.cond)) + '? → ' + esc(r.s) + ' → ' + (r.v ? '<b class="v">Verdadeiro</b>: entra (volta ' + n + ').' : '<b class="f">Falso</b>: sai do laço.'), { ask: { t: 'b', p: esc(src(s.cond)) + '. Verdadeiro ou falso?', r: !!r.v, d: 'Troque os nomes pelos valores: ' + esc(r.s) } });
        if (!r.v) return; const x = bloco(s.c); if (x) { if (x.b) return; return x; }
      }
      case 'rep': for (let n = 1; ; n++) {
        passo(l, n > 1 ? '🔁 Começa a volta ' + n + '.' : '🔁 Entra direto, sem perguntar nada (volta 1). A pergunta fica no fim.', {});
        const x = bloco(s.c); if (x) { if (x.b) return; return x; }
        const r = ev(s.cond, s.lf), para = s.ate ? r.v : !r.v;
        passo(s.lf, '❓ ' + esc(src(s.cond)) + '? → ' + esc(r.s) + ' → ' + (r.v ? '<b class="v">Verdadeiro</b>' : '<b class="f">Falso</b>') + '. ' + (s.ate ? 'No "até", verdadeiro significa <b>parar</b>: ' : 'No "enquanto", verdadeiro significa <b>continuar</b>: ') + (para ? 'acabou.' : 'faz mais uma volta.'), { ask: { t: 'b', p: esc(src(s.cond)) + '. Verdadeiro ou falso?', r: !!r.v, d: 'Troque os nomes pelos valores: ' + esc(r.s) } });
        if (para) return;
      }
      case 'brk': passo(l, '🚪 "interrompa": sai do laço agora.', {}); return { b: 1 };
      case 'ret': { const r = s.e ? ev(s.e, l) : { v: undefined, s: '' }; passo(l, s.e ? '🎁 Entrega o resultado: ' + conta(s.e, r) + '.' : '🎁 Termina a função.', s.e && s.e.k !== 'lit' ? { ask: { t: 'v', p: 'Quanto <b>' + esc(Q().n) + '</b> vai entregar?', r: cru(r.v), d: 'Conta: ' + esc(r.s) } } : {}); return { r: r.v }; }
      case 'cha': ev(s.e, l); usa = []; return;
    }
  };
  try { bloco(ast.c); } catch (e) { if (e instanceof Falha) return { erro: e.message, linha: e.linha, passos, saida, ast }; throw e; }
  return { passos, saida, ast };
}

/* ---------- mesma lógica, outras roupas ---------- */
function roupas(ast) {
  const J = { '&&': '&&', '||': '||', '=': '==', '!=': '!=', div: '/', mod: '%' }, P = { '&&': 'and', '||': 'or', '=': '==', '!=': '!=', div: '//', mod: '%', '^': '**' };
  const ex = (e, j) => { const r = x => ex(x, j); switch (e.k) { case 'lit': return typeof e.v === 'string' ? '"' + e.v + '"' : typeof e.v === 'boolean' ? (j ? String(e.v) : e.v ? 'True' : 'False') : String(e.v); case 'var': return e.n; case 'par': return '(' + r(e.a) + ')'; case 'idx': return r(e.a) + '[' + r(e.i) + ']'; case 'vet': return (j ? '{' : '[') + e.e.map(r).join(', ') + (j ? '}' : ']'); case 'neg': return '-' + r(e.a); case 'nao': return j ? '!' + (e.a.k === 'bin' ? '(' + r(e.a) + ')' : r(e.a)) : 'not ' + r(e.a); case 'call': return /^tamanho$/i.test(e.f) ? (j ? r(e.a[0]) + '.length' : 'len(' + r(e.a[0]) + ')') : e.f + '(' + e.a.map(r).join(', ') + ')'; case 'bin': return r(e.a) + ' ' + ((j ? J : P)[e.op] || e.op) + ' ' + r(e.b); } };
  const tipo = e => e.k === 'vet' ? 'int[]' : e.k === 'lit' && typeof e.v === 'string' ? 'String' : e.k === 'lit' && typeof e.v === 'boolean' ? 'boolean' : e.k === 'par' ? tipo(e.a) : e.k === 'nao' || e.k === 'bin' && ['&&', '||', '=', '!=', '<', '>', '<=', '>='].includes(e.op) ? 'boolean' : 'int';
  // tipos dos parâmetros pelo que cada chamada entrega; sem "retorne valor" vira void
  const tp = {}, rt = {}; const anda = (x, v) => { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) return x.forEach(y => anda(y, v)); if (x.k === 'atr' && x.d.k === 'var' && x.e.k === 'vet') v.add(x.d.n); if (x.k === 'call') x.a.forEach((e, i) => { const t = e.k === 'var' && v.has(e.n) ? 'int[]' : tipo(e); if (t !== 'int') (tp[x.f] = tp[x.f] || {})[i] = t; }); Object.values(x).forEach(y => anda(y, v)); };
  const acha = (x, n) => { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) return x.forEach(y => acha(y, n)); if (x.k === 'ret' && x.e && rt[n] !== 'String') rt[n] = tipo(x.e); Object.values(x).forEach(y => acha(y, n)); };
  anda(ast.c, new Set()); Object.values(ast.fn).forEach(f => acha(f.c, f.n));
  const java = [], py = [], pt = [], vets = new Set();
  const gj = (c, n, dec) => { const o = (t, l) => java.push({ t: '    '.repeat(n) + t, l }), x = e => ex(e, 1);
    for (const s of c) switch (s.k) {
      case 'fn': o('static ' + (rt[s.n] || 'void') + ' ' + s.n + '(' + s.p.map((p, i) => ((tp[s.n] || {})[i] || 'int') + ' ' + p).join(', ') + ') {', s.l); gj(s.c, n + 1, new Set(s.p)); o('}'); break;
      case 'atr': { const nv = s.d.k === 'var' && !dec.has(s.d.n); if (nv) dec.add(s.d.n); if (s.e.k === 'vet' && s.d.k === 'var') vets.add(s.d.n); o((nv ? tipo(s.e) + ' ' : '') + x(s.d) + ' = ' + x(s.e) + ';', s.l); break; }
      case 'tro': o('int aux = ' + x(s.a) + ';', s.l); o(x(s.a) + ' = ' + x(s.b) + ';', s.l); o(x(s.b) + ' = aux;', s.l); break;
      case 'esc': o('System.out.println(' + s.e.map(e => e.k === 'var' && vets.has(e.n) ? 'Arrays.toString(' + e.n + ')' : x(e)).join(' + " " + ') + ');', s.l); break;
      case 'se': { let q = s, pre = 'if ('; for (;;) { if (pre === 'if (') o(pre + x(q.c) + ') {', q.l); else java.push({ t: '    '.repeat(n) + pre + x(q.c) + ') {', l: q.l }); gj(q.a, n + 1, dec); if (q.b && q.b[0] && q.b[0].enc) { q = q.b[0]; pre = '} else if ('; continue; } if (q.b) { o('} else {', q.lb); gj(q.b, n + 1, dec); } break; } o('}'); break; }
      case 'para': { const neg = s.p && s.p.k === 'lit' && s.p.v < 0, b = s.b; const lim = !neg && b.k === 'bin' && b.op === '-' && b.b.k === 'lit' && b.b.v === 1 ? ' < ' + x(b.a) : (neg ? ' >= ' : ' <= ') + x(b); o('for (int ' + s.n + ' = ' + x(s.a) + '; ' + s.n + lim + '; ' + s.n + (!s.p ? '++' : s.p.v === -1 ? '--' : neg ? ' -= ' + -s.p.v : ' += ' + x(s.p)) + ') {', s.l); dec.add(s.n); gj(s.c, n + 1, dec); dec.delete(s.n); o('}'); break; }
      case 'enq': o('while (' + x(s.cond) + ') {', s.l); gj(s.c, n + 1, dec); o('}'); break;
      case 'rep': o('do {', s.l); gj(s.c, n + 1, dec); o('} while (' + (s.ate ? '!(' + x(s.cond) + ')' : x(s.cond)) + ');', s.lf); break;
      case 'brk': o('break;', s.l); break; case 'ret': o('return' + (s.e ? ' ' + x(s.e) : '') + ';', s.l); break; case 'cha': o(x(s.e) + ';', s.l); break;
    } };
  const gp = (c, n) => { const o = (t, l) => py.push({ t: '    '.repeat(n) + t, l }), x = e => ex(e, 0);
    for (const s of c) switch (s.k) {
      case 'fn': o('def ' + s.n + '(' + s.p.join(', ') + '):', s.l); gp(s.c, n + 1); break;
      case 'atr': o(x(s.d) + ' = ' + x(s.e), s.l); break;
      case 'tro': o(x(s.a) + ', ' + x(s.b) + ' = ' + x(s.b) + ', ' + x(s.a), s.l); break;
      case 'esc': o('print(' + s.e.map(x).join(', ') + ')', s.l); break;
      case 'se': { let q = s, pre = 'if '; for (;;) { o(pre + x(q.c) + ':', q.l); gp(q.a, n + 1); if (q.b && q.b[0] && q.b[0].enc) { q = q.b[0]; pre = 'elif '; continue; } if (q.b) { o('else:', q.lb); gp(q.b, n + 1); } break; } break; }
      case 'para': { const b = s.b, neg = s.p && s.p.v < 0; const fim = b.k === 'lit' ? String(b.v + (neg ? -1 : 1)) : !neg && b.k === 'bin' && b.op === '-' && b.b.k === 'lit' && b.b.v === 1 ? x(b.a) : x(b) + (neg ? ' - 1' : ' + 1'); o('for ' + s.n + ' in range(' + x(s.a) + ', ' + fim + (s.p ? ', ' + x(s.p) : '') + '):', s.l); gp(s.c, n + 1); break; }
      case 'enq': o('while ' + x(s.cond) + ':', s.l); gp(s.c, n + 1); break;
      case 'rep': o('while True:', s.l); gp(s.c, n + 1); o('    if ' + (s.ate ? x(s.cond) : 'not (' + x(s.cond) + ')') + ':', s.lf); o('        break', s.lf); break;
      case 'brk': o('break', s.l); break; case 'ret': o('return' + (s.e ? ' ' + x(s.e) : ''), s.l); break; case 'cha': o(x(s.e), s.l); break;
    } };
  const W = { '+': 'mais', '-': 'menos', '*': 'vezes', '/': 'dividido por', div: 'dividido (sem vírgula) por', '=': 'é igual a', '!=': 'é diferente de', '<': 'é menor que', '>': 'é maior que', '<=': 'é menor ou igual a', '>=': 'é maior ou igual a', '&&': 'E', '||': 'OU', '^': 'elevado a' };
  const f = e => { switch (e.k) { case 'lit': return val(e.v); case 'var': return e.n; case 'par': return '(' + f(e.a) + ')'; case 'idx': return 'o valor da posição ' + f(e.i) + ' de ' + f(e.a); case 'vet': return 'a fila ' + e.e.map(f).join(', '); case 'neg': return 'menos ' + f(e.a); case 'nao': return 'NÃO ' + f(e.a); case 'call': return /^tamanho$/i.test(e.f) ? 'a quantidade de itens de ' + f(e.a[0]) : 'o resultado de ' + e.f + ' com ' + e.a.map(f).join(' e '); case 'bin': return e.op === 'mod' ? 'o resto de ' + f(e.a) + ' por ' + f(e.b) : f(e.a) + ' ' + (W[e.op] || e.op) + ' ' + f(e.b); } };
  const gt = (c, n) => { const o = (t, l) => pt.push({ t: '   '.repeat(n) + t, l });
    for (const s of c) switch (s.k) {
      case 'fn': o('Receita "' + s.n + '", que precisa de: ' + s.p.join(', '), s.l); gt(s.c, n + 1); break;
      case 'atr': { const u = JSON.stringify(s.d), e = s.e; o(s.d.k === 'var' && e.k === 'bin' && e.op === '+' && JSON.stringify(e.a) === u ? 'Some ' + f(e.b) + ' em ' + s.d.n : s.d.k === 'var' && e.k === 'bin' && e.op === '-' && JSON.stringify(e.a) === u ? 'Tire ' + f(e.b) + ' de ' + s.d.n : 'Guarde em ' + (s.d.k === 'var' ? s.d.n : 'posição ' + f(s.d.i) + ' de ' + f(s.d.a)) + ': ' + f(e), s.l); break; }
      case 'tro': o('Troque de lugar: ' + f(s.a) + ' com ' + f(s.b), s.l); break;
      case 'esc': o('Mostre na tela: ' + s.e.map(f).join(' e '), s.l); break;
      case 'se': { let q = s, pre = 'Se '; for (;;) { o(pre + f(q.c) + ':', q.l); gt(q.a, n + 1); if (q.b && q.b[0] && q.b[0].enc) { q = q.b[0]; pre = 'Se não, mas se '; continue; } if (q.b) { o('Se não:', q.lb); gt(q.b, n + 1); } break; } break; }
      case 'para': o('Repita com ' + s.n + ' indo de ' + f(s.a) + ' até ' + f(s.b) + (s.p ? ', de ' + f(s.p) + ' em ' + f(s.p) : '') + ':', s.l); gt(s.c, n + 1); break;
      case 'enq': o('Enquanto ' + f(s.cond) + ', repita:', s.l); gt(s.c, n + 1); break;
      case 'rep': o('Faça:', s.l); gt(s.c, n + 1); o((s.ate ? 'Pare quando ' : 'Repita se ') + f(s.cond), s.lf); break;
      case 'brk': o('Saia do laço', s.l); break; case 'ret': o('Entregue: ' + (s.e ? f(s.e) : 'nada'), s.l); break; case 'cha': o('Execute ' + f(s.e), s.l); break;
    } };
  gj(ast.c, 0, new Set()); gp(ast.c, 0); gt(ast.c, 0); return { java, python: py, portugues: pt };
}
G.Motor = { rodar, roupas, ler, val, esc };
})(typeof window !== 'undefined' ? window : globalThis);
