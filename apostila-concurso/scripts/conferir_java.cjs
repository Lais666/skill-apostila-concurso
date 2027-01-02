/* Confere as aulas de Java e objetos com o Java de verdade.
   Uso: node conferir_java.cjs <pasta do site> <pasta temporária vazia> <pasta bin do JDK> [rodadas]
   O JDK pode ser o "jbr/bin" que vem dentro de PyCharm, IntelliJ ou Android Studio. */
const fs = require('fs'), pt = require('path'), { execFileSync } = require('child_process');
const [, , D, TMP, BIN, RD = '12'] = process.argv, abs = pt.resolve(D);
for (const f of ['motor', 'aulas', 'motor_sql', 'aulas_bd', 'aulas_rs', 'aulas_es', 'aulas_api', 'aulas_rec', 'aulas_java']) require(pt.join(abs, f + '.js'));
const S = new Map(), ruim = [], add = (id, cod, ok) => { const k = cod + '§' + ok; if (!S.has(k)) S.set(k, { id, cod, ok }); };
let nq = 0;
for (const a of Aulas.A.filter(a => 'jo'.includes(a.m) && !a.src)) for (let r = 0; r < +RD; r++) {
  const d = a.mk ? a.mk() : a;
  d.st.forEach((s, i) => { if (!(s[0] >= 0 && s[0] < d.cod.length)) ruim.push(a.id + ' linha fora ' + i); const q = Array.isArray(s[2]) ? s[3] : s[4]; if (q && q[3] && (!q[3].includes(q[1]) || new Set(q[3]).size !== q[3].length)) ruim.push(a.id + ' opções ' + q); if (/undefined|NaN(?! )|\[object/.test(JSON.stringify(s))) ruim.push(a.id + ' valor estranho ' + i); });
  if (!Array.isArray(d.st[0][2])) add(a.id + ' passos', d.cod.join('\n'), d.st.map(s => s[3] || '').join(''));
  for (let w = 0; w < (typeof a.qz === 'function' ? 3 : 1); w++) for (const q of typeof a.qz === 'function' ? a.qz() : a.qz) { nq++; if (q[2].length !== 5 || new Set(q[2]).size !== 5 || /undefined/.test(JSON.stringify(q))) ruim.push(a.id + ' alternativas ' + JSON.stringify(q[2])); if (q[1] && /^(O que aparece na tela|O que acontece com este)/.test(q[0])) add(a.id, q[1], q[2][0]); }
}
// aulas que rodam no motor: o Java gerado por ele também é conferido
for (const a of Aulas.A.filter(a => a.src)) for (let r = 0; r < +RD; r++) { const m = Motor.rodar(a.src(r % 2)), L = Motor.roupas(m.ast).java.map(x => x.t); let f = [], c = [], d = 0; for (const l of L) { if (d || /^static /.test(l)) { f.push(l); d += (l.match(/\{/g) || []).length - (l.match(/\}/g) || []).length; } else c.push(l); } add(a.id + ' motor', f.join('\n') + (f.length ? '\n' : '') + '// em main:\n' + c.join('\n'), m.saida.join(' ')); }
// classes no topo do arquivo; métodos static dentro de Main
const monta = (n, cod) => { const i = cod.indexOf('// em main:'), pre = i < 0 ? '' : cod.slice(0, i), corpo = i < 0 ? cod : cod.slice(i + 11), bl = [], temMain = i >= 0; const src = temMain ? pre : /^(abstract |final |sealed |non-sealed )*(class|interface|record) /.test(cod) ? cod : ''; let at = '';
  for (const l of src.split('\n')) { at += l + '\n'; const ab = (at.match(/\{/g) || []).length; if (ab && ab === (at.match(/\}/g) || []).length) { bl.push(at); at = ''; } }
  const st = bl.filter(b => /^\s*static /.test(b)), cl = bl.filter(b => !/^\s*static /.test(b));
  return `package s${n};\nimport java.util.*;\n${cl.join('')}public class Main {\n${st.join('')}public static void main(String[] args) throws Exception {\n${src && !temMain ? '' : corpo}\n}\n}\n`; };
const L = [...S.values()]; fs.mkdirSync(pt.join(TMP, 'src'), { recursive: true });
L.forEach((x, n) => { fs.mkdirSync(pt.join(TMP, 'src', 's' + n), { recursive: true }); fs.writeFileSync(pt.join(TMP, 'src', 's' + n, 'Main.java'), monta(n, x.cod)); });
fs.writeFileSync(pt.join(TMP, 'Roda.java'), `import java.io.*;import java.net.*;import java.nio.file.*;import java.util.*;import java.util.stream.*;import javax.tools.*;
public class Roda { public static void main(String[] a) throws Exception { Path t = Path.of(a[0]); int n = Integer.parseInt(a[1]); String[] R = new String[n]; PrintStream tela = System.out;
 IntStream.range(0, n).parallel().forEach(i -> { try { Path o = t.resolve("out" + i); Files.createDirectories(o); ByteArrayOutputStream e = new ByteArrayOutputStream(); int c = ToolProvider.getSystemJavaCompiler().run(null, e, e, "-encoding", "UTF-8", "-proc:none", "-d", o.toString(), t.resolve("src/s" + i + "/Main.java").toString()); R[i] = c == 0 ? null : "ERRO " + e.toString("UTF-8").lines().findFirst().orElse(""); } catch (Exception x) { R[i] = "ERRO " + x; } });
 for (int i = 0; i < n; i++) if (R[i] == null) { ByteArrayOutputStream b = new ByteArrayOutputStream(); System.setOut(new PrintStream(b, true, "UTF-8")); String x = ""; try (URLClassLoader l = new URLClassLoader(new URL[]{ t.resolve("out" + i).toUri().toURL() })) { l.loadClass("s" + i + ".Main").getMethod("main", String[].class).invoke(null, (Object) new String[0]); } catch (java.lang.reflect.InvocationTargetException e) { x = " EXC " + e.getCause().getClass().getSimpleName(); } R[i] = b.toString("UTF-8") + x; }
 StringBuilder s = new StringBuilder(); for (String r : R) s.append(Base64.getEncoder().encodeToString(r.getBytes("UTF-8"))).append("\\n"); Files.writeString(t.resolve("res.txt"), s); } }`);
execFileSync(pt.join(BIN, 'java'), [pt.join(TMP, 'Roda.java'), TMP, String(L.length)], { stdio: 'inherit' });
const nm = s => s.replace(/\s+/g, ' ').trim(), T = fs.readFileSync(pt.join(TMP, 'res.txt'), 'utf8').split('\n'); let dif = 0;
L.forEach((x, i) => { const r = nm(Buffer.from(T[i], 'base64').toString()), ok = nm(x.ok); const bom = /^(erro de compilação|não compila)/.test(ok) ? r.startsWith('ERRO ') : ok === 'compila' ? !r.startsWith('ERRO ') : /Exception$/.test(ok) ? r === nm(ok.replace('💥 ', 'EXC ').replace(/^(\w+Exception)$/, 'EXC $1')) : r === ok || ok === 'nada' && r === ''; if (!bom && ++dif <= 12) console.log('--- ' + x.id + '\n' + x.cod + '\nAULA: ' + ok + '\nJAVA: ' + r); });
if (process.env.ERROS) console.log([...new Set(L.map((x, i) => /^(erro de comp|não comp)/.test(x.ok) ? x.id + ' ' + nm(Buffer.from(T[i], 'base64').toString()).replace(/.*error: /, '') : '').filter(Boolean))].join('\n'));
console.log(`${L.length} códigos no Java, ${dif} diferenças; ${nq} questões, defeitos: ${ruim.length}`, [...new Set(ruim)].slice(0, 12));
