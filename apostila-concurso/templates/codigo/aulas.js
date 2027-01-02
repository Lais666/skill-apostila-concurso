/* Aulas do "Código do zero". Pseudocódigo: src() devolve um programa com números novos a cada vez (o Motor executa).
   Java e objetos: cod = linhas, st = passos [linha, texto, {folha:{caixinha:valor}}, saída acrescentada, [pergunta, resposta, dica]].
   qz = questões [enunciado, código ou '', [certa, erradas...], explicação] (a certa vem primeiro; a tela embaralha). */
(function (G) {
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), um = a => a[R(0, a.length - 1)];
const fila = (n, a, b) => { const s = new Set(); while (s.size < n) s.add(R(a, b)); return [...s]; };
const V = a => '[' + a.join(', ') + ']';
const SORT = {
  bolha: v => `v <- ${V(v)}
n <- tamanho(v)
para i de 1 até n - 1 faça
    para j de 0 até n - 1 - i faça
        se v[j] > v[j + 1] então
            troque(v[j], v[j + 1])
        fim-se
    fim-para
fim-para
escreva(v)`,
  insercao: v => `v <- ${V(v)}
n <- tamanho(v)
para i de 1 até n - 1 faça
    carta <- v[i]
    j <- i - 1
    enquanto j >= 0 e v[j] > carta faça
        v[j + 1] <- v[j]
        j <- j - 1
    fim-enquanto
    v[j + 1] <- carta
fim-para
escreva(v)`,
  selecao: v => `v <- ${V(v)}
n <- tamanho(v)
para i de 0 até n - 2 faça
    menor <- i
    para j de i + 1 até n - 1 faça
        se v[j] < v[menor] então
            menor <- j
        fim-se
    fim-para
    troque(v[i], v[menor])
fim-para
escreva(v)`,
  merge: v => { const m = v.length / 2, o = x => x.slice().sort((a, b) => a - b), a = o(v.slice(0, m)), b = o(v.slice(m)); return `a <- ${V(a)}
b <- ${V(b)}
r <- ${V(v.map(() => 0))}
i <- 0
j <- 0
para k de 0 até ${v.length - 1} faça
    se j >= ${m} ou (i < ${m} e a[i] <= b[j]) então
        r[k] <- a[i]
        i <- i + 1
    senão
        r[k] <- b[j]
        j <- j + 1
    fim-se
fim-para
escreva(r)`; },
  quick: v => `v <- ${V(v)}
n <- tamanho(v)
pivo <- v[n - 1]
i <- 0
para j de 0 até n - 2 faça
    se v[j] < pivo então
        troque(v[i], v[j])
        i <- i + 1
    fim-se
fim-para
troque(v[i], v[n - 1])
escreva(v)`
};
// vetor depois de cada passagem (índice 0 = começo)
function passagens(alg, v0) {
  const v = v0.slice(), n = v.length, r = [v.slice()];
  if (alg === 'bolha') for (let i = 1; i < n; i++) { for (let j = 0; j < n - i; j++) if (v[j] > v[j + 1]) [v[j], v[j + 1]] = [v[j + 1], v[j]]; r.push(v.slice()); }
  if (alg === 'insercao') for (let i = 1; i < n; i++) { const c = v[i]; let j = i - 1; while (j >= 0 && v[j] > c) { v[j + 1] = v[j]; j--; } v[j + 1] = c; r.push(v.slice()); }
  if (alg === 'selecao') for (let i = 0; i < n - 1; i++) { let m = i; for (let j = i + 1; j < n; j++) if (v[j] < v[m]) m = j; [v[i], v[m]] = [v[m], v[i]]; r.push(v.slice()); }
  if (alg === 'merge') for (let b = 2; b <= n; b *= 2) { for (let i = 0; i < n; i += b) v.splice(i, b, ...v.slice(i, i + b).sort((x, y) => x - y)); r.push(v.slice()); }
  if (alg === 'quick') { const p = v[n - 1]; let i = 0; for (let j = 0; j < n - 1; j++) if (v[j] < p) { [v[i], v[j]] = [v[j], v[i]]; i++; } [v[i], v[n - 1]] = [v[n - 1], v[i]]; r.push(v.slice()); }
  return r;
}
const NOME = { bolha: 'Bubble sort (bolha)', insercao: 'Insertion sort (inserção)', selecao: 'Selection sort (seleção)', merge: 'Merge sort (intercalação)', quick: 'Quick sort (partição)' };

const A = [
/* ===== PSEUDOCÓDIGO ===== */
{ id: 'p1', m: 'p', t: 'Caixinhas: guardar e apagar',
  an: 'Variável é uma <b>caixinha com etiqueta</b>. A seta <code>&lt;-</code> quer dizer <b>“guarde em”</b>. Leia da <b>direita para a esquerda</b>: primeiro faça a conta, depois guarde. Cada caixinha só guarda <b>um</b> valor: entrou um novo, o velho some.',
  ol: ['<code>a &lt;- a + b</code> não é uma equação. É: “pegue o a de agora, some b e guarde de volta em a”.', 'Depois que uma caixinha muda, as próximas linhas usam o valor <b>novo</b>.'],
  src: () => { const a = R(2, 9), b = R(2, 9); return `a <- ${a}\nb <- ${b}\na <- a + b\nb <- a * 2\na <- b - ${R(1, 5)}\nescreva(a, b)`; } },
{ id: 'p2', m: 'p', t: 'Trocar dois valores',
  an: 'Para trocar o suco de dois copos, você precisa de um <b>terceiro copo vazio</b>. Ele se chama <code>aux</code> (auxiliar). Sem ele, um dos sucos se perde.',
  ol: ['Com <code>aux</code>: a troca dá certo.', 'Sem <code>aux</code>: as duas caixinhas ficam com o <b>mesmo</b> valor. É a pegadinha.', 'Essas 3 linhas aparecem dentro de bubble e selection sort. Viu as 3 juntas? Pense só: “trocou”.'],
  src: k => { const [a, b] = fila(2, 1, 20); return k && R(0, 1) ? `a <- ${a}\nb <- ${b}\na <- b\nb <- a\nescreva(a, b)` : `a <- ${a}\nb <- ${b}\naux <- a\na <- b\nb <- aux\nescreva(a, b)`; } },
{ id: 'p3', m: 'p', t: 'div e mod: dividir balas',
  an: 'Você tem 17 balas para 5 crianças. Cada uma recebe <b>3</b> (<code>17 div 5</code>) e <b>sobram 2</b> (<code>17 mod 5</code>). <b>div</b> = quanto cada um leva. <b>mod</b> = o que sobra. Em Java e Python, mod é <code>%</code>.',
  ol: ['<code>n mod 2 = 0</code> → n é <b>par</b>.', '<code>n mod 10</code> → último algarismo. <code>n div 10</code> → número sem o último algarismo.', 'Número menor que o divisor: <code>3 mod 5</code> = 3, <code>3 div 5</code> = 0.'],
  src: () => `n <- ${R(23, 98)}\nd <- ${R(3, 10)}\ncada <- n div d\nsobra <- n mod d\nescreva(cada, sobra)` },
{ id: 'p4', m: 'p', t: 'Se / senão: a catraca',
  an: 'O <code>se</code> é uma <b>catraca</b>: faz uma pergunta que só aceita verdadeiro ou falso. Verdadeiro: entra. Falso: vai para o <code>senão</code>. Só <b>um</b> caminho é feito, nunca os dois.',
  ol: ['Pare na <b>primeira</b> pergunta verdadeira. As de baixo nem são lidas.', 'Cuidado com <code>&gt;</code> e <code>&gt;=</code>: no valor do limite, a resposta muda.'],
  src: () => { const l = um([50, 60, 70]); return `nota <- ${um([l, l + 20, l - R(1, 9), l + R(1, 9), l + 20 + R(1, 9)])}\nse nota > ${l + 20} então\n    escreva("ótimo")\nsenão se nota >= ${l} então\n    escreva("passou")\nsenão\n    escreva("estude mais")\nfim-se`; } },
{ id: 'p5', m: 'p', t: 'Laço “para”: subir a escada',
  an: 'O <code>para</code> é uma <b>escada com número certo de degraus</b>. O <code>i</code> diz em qual degrau você está. Em cada degrau você repete o que está dentro, depois <b>volta para a linha do para</b>.',
  ol: ['<code>soma &lt;- soma + i</code> é um <b>cofrinho</b>: cada volta põe mais um pouco.', 'O cofrinho da soma começa em 0. O da multiplicação começa em 1.', 'O limite está incluído: de 1 até 4 são <b>4</b> voltas.'],
  src: k => { const n = R(3, 5); return k && R(0, 1) ? `total <- 1\npara i de 1 até ${n} faça\n    total <- total * i\nfim-para\nescreva(total)` : `soma <- 0\npara i de ${R(1, 2)} até ${n} faça\n    soma <- soma + i\nfim-para\nescreva(soma)`; } },
{ id: 'p6', m: 'p', t: 'Laço com “se” dentro',
  an: 'Imagine uma <b>esteira de malas</b>: cada volta traz uma mala (o <code>i</code>) e o <code>se</code> é o fiscal que só separa algumas.',
  ol: ['Faça uma <b>linha por volta</b> no rascunho: i, a resposta do “se”, a caixinha.', '<code>cont &lt;- cont + 1</code> <b>conta quantos</b>. <code>soma &lt;- soma + i</code> <b>soma os valores</b>. A FGV troca os dois.'],
  src: () => { const d = R(2, 3), c = R(0, 1); return `${c ? 'cont' : 'soma'} <- 0\npara i de 1 até ${R(5, 7)} faça\n    se i mod ${d} = ${R(0, 1)} então\n        ${c ? 'cont <- cont + 1' : 'soma <- soma + i'}\n    fim-se\nfim-para\nescreva(${c ? 'cont' : 'soma'})`; } },
{ id: 'p7', m: 'p', t: 'Laço “enquanto”: o porteiro',
  an: 'O <code>enquanto</code> é um <b>porteiro na entrada</b>: pergunta <b>antes de cada volta</b>. Verdadeiro entra, falso vai embora. Se a primeira resposta já for falsa, não entra nenhuma vez.',
  ol: ['Alguma linha de dentro precisa mudar a variável da pergunta, senão o laço nunca acaba.', 'Veja a <b>ordem</b> das linhas: somar antes ou depois de mudar o <code>i</code> dá resultado diferente.'],
  src: () => { const p = R(2, 3), o = R(0, 1); return `s <- 0\ni <- ${R(1, 2)}\nenquanto i <= ${R(6, 9)} faça\n${o ? `    s <- s + i\n    i <- i + ${p}` : `    i <- i + ${p}\n    s <- s + i`}\nfim-enquanto\nescreva(s, i)`; } },
{ id: 'p8', m: 'p', t: 'Repita…até: provar primeiro',
  an: 'No <code>repita</code> você <b>prova a comida primeiro</b> e só depois decide. Por isso ele faz <b>pelo menos 1 volta</b>. A pergunta fica no fim.',
  ol: ['<code>até</code>: verdadeiro = <b>para</b>.', '<code>enquanto</code> (no do-while do Java): verdadeiro = <b>continua</b>. É o contrário!'],
  src: () => `x <- ${R(1, 12)}\nvoltas <- 0\nrepita\n    x <- x + ${R(3, 4)}\n    voltas <- voltas + 1\naté x > 10\nescreva(x, voltas)` },
{ id: 'p9', m: 'p', t: 'Vetor: a fila de armários',
  an: 'Vetor é uma <b>fila de armários numerados</b>. <code>v[2]</code> = “o que está <b>dentro</b> do armário 2”. O 2 é o endereço, não o valor.',
  ol: ['Aqui, como em Java e Python, o primeiro armário é o <b>0</b>. Em alguns pseudocódigos é o 1: veja onde o <code>i</code> começa.', 'Com 5 itens começando em 0, o último é o <b>4</b>.', 'Este código é clássico: o “campeão” fica na caixinha até aparecer um maior.'],
  src: k => { const v = fila(4, 2, 30), mi = k && R(0, 1); return `v <- ${V(v)}\nbom <- v[0]\npara i de 1 até 3 faça\n    se v[i] ${mi ? '<' : '>'} bom então\n        bom <- v[i]\n    fim-se\nfim-para\nescreva(bom)`; } },
{ id: 'p10', m: 'p', t: 'Laço dentro de laço: o relógio',
  an: 'É um <b>relógio</b>: o ponteiro dos minutos (laço de dentro) dá a volta <b>inteira</b> para o das horas (laço de fora) andar <b>um</b>.',
  ol: ['O <code>j</code> <b>recomeça do início</b> a cada valor de <code>i</code>.', 'Dois laços até n, um dentro do outro: cerca de n × n voltas, ou <b>O(n²)</b>.', 'Quando o <code>j</code> vai até <code>i</code>, o laço de dentro cresce: 1, 2, 3… voltas.'],
  src: () => { const d = R(0, 1); return `c <- 0\npara i de 1 até ${d ? 3 : 2} faça\n    para j de 1 até ${d ? 'i' : 3} faça\n        c <- c + ${um(['1', 'i', 'j'])}\n    fim-para\nfim-para\nescreva(c)`; } },
{ id: 'p11', m: 'p', t: 'Função e recursão: bonecas russas',
  an: 'Função é uma <b>receita</b>: você entrega ingredientes e ela devolve um prato. Recursão é a receita que <b>usa ela mesma com um número menor</b>, como bonecas russas. A menor de todas é o <b>caso base</b>: a parada.',
  ol: ['<b>Ida:</b> escreva cada chamada numa linha, até a parada.', '<b>Volta:</b> resolva de baixo para cima. A última que abriu é a primeira que fecha.', 'Cada chamada tem a <b>própria folha</b>: o n de uma não mexe no n da outra.', 'Achou difícil? Há uma trilha só disso: <b>🪆 Recursão</b>.'],
  src: () => um([`função f(n)\n    se n <= 1 então\n        retorne 1\n    fim-se\n    retorne n * f(n - 1)\nfim-função\nescreva(f(${R(3, 5)}))`, `função f(n)\n    se n <= 0 então\n        retorne 0\n    fim-se\n    retorne n + f(n - 2)\nfim-função\nescreva(f(${R(5, 8)}))`, `função mdc(a, b)\n    se b = 0 então\n        retorne a\n    fim-se\n    retorne mdc(b, a mod b)\nfim-função\nescreva(mdc(${um(['18, 12', '30, 12', '28, 8', '45, 30'])}))`]) },
{ id: 'p12', m: 'p', t: 'Nível prova: tudo junto',
  an: 'Agora as peças vêm misturadas, como a FGV faz. <b>Não tente entender o código de uma vez.</b> Seja o computador: uma linha, uma caixinha, próxima linha.',
  ol: ['Antes de começar, faça no papel uma <b>tabela com uma coluna para cada variável</b>.', 'Depois de 2 voltas você costuma enxergar o padrão. Aí dá para acelerar.'],
  src: () => um([() => `v <- ${V(fila(5, 1, 20))}\ns <- 0\ni <- 0\nenquanto i < 5 faça\n    se v[i] mod 2 = 0 então\n        s <- s + v[i]\n    senão\n        s <- s - 1\n    fim-se\n    i <- i + ${R(1, 2)}\nfim-enquanto\nescreva(s)`,
    () => `n <- ${R(123, 987)}\ns <- 0\nenquanto n > 0 faça\n    s <- s + n mod 10\n    n <- n div 10\nfim-enquanto\nescreva(s)`,
    () => `a <- ${R(0, 1)}\nb <- 1\npara i de 1 até ${R(4, 5)} faça\n    c <- a + b\n    a <- b\n    b <- c\nfim-para\nescreva(a, b)`,
    () => { const v = fila(5, 1, 40).sort((a, b) => a - b); return `v <- ${V(v)}\nx <- ${um(v)}\nini <- 0\nfim <- 4\nvezes <- 0\nmeio <- 0\nachou <- falso\nenquanto ini <= fim e não achou faça\n    vezes <- vezes + 1\n    meio <- (ini + fim) div 2\n    se v[meio] = x então\n        achou <- verdadeiro\n    senão se v[meio] < x então\n        ini <- meio + 1\n    senão\n        fim <- meio - 1\n    fim-se\nfim-enquanto\nescreva(meio, vezes)`; }])() },

/* ===== ORDENAÇÃO ===== */
{ id: 's1', m: 's', t: 'Bubble sort: a bolha que sobe', alg: 'bolha',
  an: 'Pense numa <b>fila por altura</b>. Você compara <b>dois vizinhos</b>. O da esquerda é maior? Trocam de lugar. Vai andando até o fim. O <b>maior vai sendo empurrado</b> até a última posição, como uma bolha que sobe.',
  ol: ['<b>Como reconhecer no código:</b> compara <code>v[j]</code> com <code>v[j + 1]</code> (vizinhos).', '<b>Atalho da prova:</b> depois da 1ª passagem, o <b>maior</b> está no fim. Depois da 2ª, os <b>dois maiores</b>.', 'Carregue o maior na mão: compare com o próximo e leve sempre o maior adiante.'] },
{ id: 's2', m: 's', t: 'Insertion sort: cartas na mão', alg: 'insercao',
  an: 'É como <b>arrumar cartas de baralho</b>. As da mão já estão em ordem. Você pega a <b>próxima carta</b>, empurra as maiores para a direita e encaixa a carta no buraco.',
  ol: ['<b>Como reconhecer no código:</b> guarda <code>v[i]</code> numa caixinha (aqui, <code>carta</code>) e tem um <code>enquanto</code> que empurra: <code>v[j + 1] &lt;- v[j]</code>.', '<b>Atalho da prova:</b> depois da passagem k, só as <b>k + 1 primeiras</b> estão em ordem entre si. O resto <b>nem foi tocado</b>.', 'Se a lista já vem quase em ordem, é o mais rápido dos três: quase não empurra nada.'] },
{ id: 's3', m: 's', t: 'Selection sort: escolher o menor', alg: 'selecao',
  an: 'É como <b>escalar o time</b>: você olha <b>todo mundo</b>, escolhe o <b>menor</b> e põe na 1ª posição. Depois olha o resto, escolhe o menor e põe na 2ª.',
  ol: ['<b>Como reconhecer no código:</b> tem uma caixinha que guarda a <b>posição do menor</b> (<code>menor</code>, <code>min</code>) e a troca fica <b>fora</b> do laço de dentro.', '<b>Atalho da prova:</b> em cada passagem, faça <b>uma troca só</b>: o menor do resto com quem está na vez.', 'Cuidado: quem estava na vez vai para o lugar de onde o menor saiu. Não empurra os outros.'] },
{ id: 's4', m: 's', t: 'Merge sort: dividir e juntar', alg: 'merge',
  an: 'Você tem uma pilha enorme de provas para pôr em ordem. <b>Divide ao meio</b>, divide de novo, até sobrar <b>uma</b> em cada monte. Uma prova sozinha já está em ordem! Aí é só <b>juntar dois montes arrumados</b>, pegando sempre a menor do topo.',
  ol: ['<b>Como reconhecer no código:</b> a função chama a si mesma <b>duas vezes</b> (metade esquerda, metade direita) e depois <b>intercala</b>, comparando <code>a[i]</code> com <code>b[j]</code>.', '<b>Atalho da prova:</b> separe em blocos. 1ª rodada: pares em ordem. 2ª: blocos de 4. 3ª: blocos de 8.', 'É <b>sempre O(n log n)</b>, até no pior caso. O preço: precisa de um <b>vetor extra</b>.', 'Aqui embaixo você vê andar a parte que importa: <b>juntar duas metades já em ordem</b>.'],
  ex: ['O código completo', 'função mergesort(v, ini, fim)\n    se ini < fim então\n        meio <- (ini + fim) div 2\n        mergesort(v, ini, meio)\n        mergesort(v, meio + 1, fim)\n        intercala(v, ini, meio, fim)\n    fim-se\nfim-função', 'Leia assim: “se tem mais de um item, arrume a metade da esquerda, arrume a da direita e junte as duas”.'] },
{ id: 's5', m: 's', t: 'Quick sort: o pivô separa a turma', alg: 'quick',
  an: 'O professor escolhe <b>um aluno</b> (o <b>pivô</b>) e diz: “<b>mais baixos à esquerda, mais altos à direita</b>”. O pivô já fica no <b>lugar definitivo</b>. Depois, repete em cada lado.',
  ol: ['<b>Como reconhecer no código:</b> tem um <code>pivo</code>, e a <b>partição vem antes</b> das duas chamadas recursivas. No merge, é o contrário: chama primeiro e junta depois.', 'Depois de uma partição: <b>menores | pivô | maiores</b>. Os lados <b>não</b> ficam em ordem ainda.', 'Em média é <b>O(n log n)</b>. No pior caso é <b>O(n²)</b>: quando o pivô é sempre o menor ou o maior, como numa lista já em ordem com pivô no fim.', 'O resultado exato depende de como o pivô é escolhido. Aqui ele é o <b>último</b>. Na prova, leia o que o enunciado diz.'],
  ex: ['O código completo', 'função quicksort(v, ini, fim)\n    se ini < fim então\n        p <- particiona(v, ini, fim)\n        quicksort(v, ini, p - 1)\n        quicksort(v, p + 1, fim)\n    fim-se\nfim-função', 'Leia assim: “ponha o pivô no lugar; depois arrume quem ficou de cada lado”.'] },

/* ===== JAVA ===== */
{ id: 'j1', m: 'j', t: 'Java é o pseudocódigo com outra roupa', roupa: 'java',
  an: 'Você já sabe a lógica. Java só muda a <b>escrita</b>: chaves <code>{ }</code> no lugar de “fim”, ponto e vírgula no fim da linha e o <b>tipo</b> da caixinha na primeira vez (<code>int soma</code>). Toque nas abas do código para ver o mesmo programa em pseudocódigo, Java e Python.',
  ol: ['<code>for (int i = 1; i &lt;= 4; i++)</code> tem 3 partes: <b>começa em; continua enquanto; no fim de cada volta</b>.', '<code>=</code> guarda. <code>==</code> compara.', '<code>&amp;&amp;</code> = e, <code>||</code> = ou, <code>!</code> = não, <code>%</code> = mod.'],
  tab: [['Pseudocódigo', 'Java'], ['soma &lt;- 0', 'int soma = 0;'], ['soma &lt;- soma + i', 'soma += i;'], ['i &lt;- i + 1', 'i++;'], ['se x = 2 então', 'if (x == 2) {'], ['senão', '} else {'], ['para i de 1 até 4', 'for (int i = 1; i &lt;= 4; i++) {'], ['enquanto x &lt; 9 faça', 'while (x &lt; 9) {'], ['a div b / a mod b', 'a / b (dois int) / a % b'], ['escreva(x)', 'System.out.println(x);'], ['função f(n)', 'static int f(int n) {'], ['retorne x', 'return x;']],
  src: () => { const d = R(2, 3); return um([`soma <- 0\npara i de 1 até ${R(4, 6)} faça\n    se i mod ${d} = 0 então\n        soma <- soma + i\n    senão\n        soma <- soma + 1\n    fim-se\nfim-para\nescreva(soma)`, `x <- ${R(20, 60)}\nvoltas <- 0\nenquanto x > 1 faça\n    x <- x div ${d}\n    voltas <- voltas + 1\nfim-enquanto\nescreva(x, voltas)`, `v <- ${V(fila(4, 1, 15))}\nc <- 0\npara i de 0 até tamanho(v) - 1 faça\n    se v[i] > ${R(5, 9)} então\n        c <- c + 1\n    fim-se\nfim-para\nescreva(c)`]); } },
{ id: 'j2', m: 'j', t: 'Divisão de inteiros: a pegadinha nº 1',
  an: '<code>int</code> só guarda número <b>sem vírgula</b>. Quando Java divide <b>int por int</b>, ele <b>corta</b> a parte depois da vírgula. Não arredonda: joga fora.',
  ol: ['Guardar em <code>double</code> <b>não salva</b>: a conta já foi cortada antes.', 'Para não cortar, um dos dois precisa ser double: <code>(double) a / b</code> ou <code>7 / 2.0</code>.'],
  cod: ['int a = 7, b = 2;', 'int q = a / b;', 'int r = a % b;', 'double d = a / b;', 'double c = (double) a / b;', 'System.out.println(q + " " + r + " " + d + " " + c);'],
  st: [[0, 'Duas caixinhas de número inteiro.', { main: { a: 7, b: 2 } }], [1, '7 ÷ 2 = 3,5. Mas são dois <b>int</b>: Java corta o ,5.', { main: { a: 7, b: 2, q: 3 } }, '', ['Quanto é 7 / 2 entre dois int?', '3', 'Jogue fora o que vem depois da vírgula.']],
    [2, '7 = 2 × 3 + <b>1</b>. O % devolve a sobra.', { main: { a: 7, b: 2, q: 3, r: 1 } }, '', ['Quanto sobra em 7 % 2?', '1', '2 cabe 3 vezes em 7. Quanto falta?']],
    [3, 'Primeiro faz a conta: int ÷ int = <b>3</b>. Só depois guarda em double: vira <b>3.0</b>.', { main: { a: 7, b: 2, q: 3, r: 1, d: '3.0' } }, '', ['O que fica em d?', '3.0', 'A conta é feita antes de guardar, ainda com dois int. Escreva com .0']],
    [4, 'Agora o <b>7 virou 7.0 antes</b> da conta. Um dos dois é double: não corta.', { main: { a: 7, b: 2, q: 3, r: 1, d: '3.0', c: '3.5' } }, '', ['O que fica em c?', '3.5', 'Com double a conta é normal. Use ponto, não vírgula.']], [5, 'O <code>+</code> com texto <b>cola</b> as partes.', { main: { a: 7, b: 2, q: 3, r: 1, d: '3.0', c: '3.5' } }, '3 1 3.0 3.5\n']],
  qz: [['O que aparece na tela?', 'double m = (8 + 9 + 9) / 3;\nSystem.out.println(m);', ['8.0', '8.666666666666666', '9.0', '8', 'erro de compilação'], '26 / 3 com dois int dá 8 (corta). Depois vira double: 8.0.'],
    ['Qual valor fica em x?', 'int x = 17 % 5 + 17 / 5;', ['5', '3', '6', '5.4', '2'], '17 % 5 = 2 (sobra) e 17 / 5 = 3 (cortado). 2 + 3 = 5.'],
    ['Qual opção calcula 2.5?', '', ['5 / 2.0', '5 / 2', '(double) (5 / 2)', '5 % 2', '(int) 5 / 2'], 'Um dos lados é double. Em (double)(5 / 2), o parêntese corta antes e dá 2.0.']] },
{ id: 'j3', m: 'j', t: 'i++, ++i e a preguiça do &&',
  an: '<code>i++</code>: <b>usa primeiro</b>, soma depois. <code>++i</code>: <b>soma primeiro</b>, usa depois. Veja de que lado está o ++: antes do i, soma antes. E o <code>&amp;&amp;</code> é <b>preguiçoso</b>: se o primeiro já é falso, nem olha o segundo.',
  ol: ['<code>&amp;&amp;</code> para no primeiro <b>falso</b>. <code>||</code> para no primeiro <b>verdadeiro</b>.', 'Se a parte não olhada tinha um ++, ele <b>não acontece</b>.'],
  cod: ['int a = 5;', 'int b = a++;', 'int c = ++a;', 'boolean t = (a > 10) && (b++ > 0);', 'System.out.println(a + " " + b + " " + c + " " + t);'],
  st: [[0, 'a guarda 5.', { main: { a: 5 } }], [1, 'O ++ está <b>depois</b>: entrega 5 para b e só então a vira 6.', { main: { a: 6, b: 5 } }, '', ['Quanto fica em b?', '5', 'Usa primeiro, soma depois.']], [2, 'O ++ está <b>antes</b>: a vira 7 e entrega 7 para c.', { main: { a: 7, b: 5, c: 7 } }, '', ['Quanto fica em c?', '7', 'a estava em 6. Soma primeiro, usa depois.']],
    [3, '7 > 10 é <b>falso</b>. O && nem olha o resto, então <b>b++ não acontece</b>.', { main: { a: 7, b: 5, c: 7, t: false } }, '', ['Quanto vale b depois desta linha?', '5', 'O primeiro lado é falso. O && olha o segundo?']], [4, 'Mostra tudo.', { main: { a: 7, b: 5, c: 7, t: false } }, '7 5 7 false\n']],
  qz: [['O que aparece na tela?', 'int i = 3;\nint x = i++ + ++i;\nSystem.out.println(i + " " + x);', ['5 8', '5 7', '4 8', '5 9', '4 7'], 'i++ entrega 3 (i vira 4). ++i faz i virar 5 e entrega 5. 3 + 5 = 8.'],
    ['O que aparece na tela?', 'int n = 0;\nif (true || ++n > 0) {\n    System.out.println(n);\n}', ['0', '1', 'nada', 'true', 'erro de compilação'], 'O || parou no primeiro verdadeiro. O ++n nunca foi feito.'],
    ['Quantas vezes o laço imprime?', 'int k = 0;\nwhile (k++ < 3) {\n    System.out.print(k + " ");\n}', ['3 vezes: 1 2 3', '3 vezes: 0 1 2', '4 vezes: 1 2 3 4', '2 vezes: 1 2', 'nunca para'], 'Compara 0, 1 e 2 com 3 (usa primeiro), mas dentro do laço k já foi somado: 1, 2, 3.']] },
{ id: 'j4', m: 'j', t: 'break e continue',
  an: 'Você lê uma pilha de processos. <code>continue</code> = “<b>pule este</b> e pegue o próximo”. <code>break</code> = “<b>parei</b>, vou embora”.',
  ol: ['No <code>for</code>, o continue ainda faz o <code>i++</code>.', 'Depois do break, a próxima linha é a que vem <b>depois da chave</b> do laço.'],
  cod: ['int s = 0;', 'for (int i = 1; i <= 6; i++) {', '    if (i == 2) continue;', '    if (i == 5) break;', '    s += i;', '}', 'System.out.println(s);'],
  st: [[0, 'O cofrinho começa vazio.', { main: { s: 0 } }], [1, 'i = 1. 1 <= 6: entra.', { main: { s: 0, i: 1 } }], [4, 'Não é 2 nem 5, então chega aqui: 0 + 1 = 1.', { main: { s: 1, i: 1 } }, '', ['i vale 1. Quanto fica em s?', '1', 's += i é s = s + i.']], [1, 'i = 2. Entra.', { main: { s: 1, i: 2 } }], [2, 'i é 2: <b>continue</b>. Pula o resto e volta ao for. O 2 <b>não</b> foi somado.', { main: { s: 1, i: 2 } }],
    [1, 'i = 3. Entra.', { main: { s: 1, i: 3 } }], [4, '1 + 3 = 4.', { main: { s: 4, i: 3 } }, '', ['i vale 3. Quanto fica em s?', '4', 's estava em 1, porque o 2 foi pulado.']], [1, 'i = 4. Entra.', { main: { s: 4, i: 4 } }], [4, '4 + 4 = 8.', { main: { s: 8, i: 4 } }, '', ['i vale 4. Quanto fica em s?', '8', 's estava em 4.']], [1, 'i = 5. 5 <= 6: entra.', { main: { s: 8, i: 5 } }], [3, 'i é 5: <b>break</b>. Sai do laço. O 5 e o 6 não entram na soma.', { main: { s: 8 } }], [6, 'Mostra 8 (que é 1 + 3 + 4).', { main: { s: 8 } }, '8\n', ['O que aparece na tela?', '8', 'Foram somados só 1, 3 e 4.']]],
  qz: [['O que aparece na tela?', 'int c = 0;\nfor (int i = 0; i < 10; i++) {\n    if (i % 2 == 0) continue;\n    if (i > 6) break;\n    c++;\n}\nSystem.out.println(c);', ['3', '4', '5', '6', '7'], 'Pares são pulados. Contam 1, 3 e 5. No 7, break.'],
    ['O que aparece na tela?', 'int n = 20;\ndo {\n    n += 5;\n} while (n < 10);\nSystem.out.println(n);', ['25', '20', '10', '30', 'nunca para'], 'O do-while faz 1 volta antes de perguntar: 25. 25 < 10 é falso, então para.']] },
{ id: 'j5', m: 'j', t: 'Textos (String): == ou equals?',
  an: 'Dois livros <b>iguais</b> em estantes diferentes. <code>equals</code> pergunta: “o <b>texto</b> é igual?”. <code>==</code> pergunta: “é <b>o mesmo livro</b>, na mesma estante?”.',
  ol: ['<code>new String(...)</code> sempre cria um livro novo.', 'Textos escritos direto entre aspas são reaproveitados: por isso <code>a == b</code> dá true aqui.', 'String <b>nunca muda</b>. <code>a.toUpperCase()</code> cria outra. Se ninguém guardar, ela se perde.'],
  cod: ['String a = "abdi";', 'String b = "abdi";', 'String c = new String("abdi");', 'System.out.println(a == b);', 'System.out.println(a == c);', 'System.out.println(a.equals(c));', 'a.toUpperCase();', 'System.out.println(a);'],
  st: [[0, 'Cria o livro nº 1 com o texto abdi.', { main: { a: '→ livro 1' }, 'livro 1': { texto: 'abdi' } }], [1, 'Mesmo texto entre aspas: Java reaproveita o <b>livro 1</b>.', { main: { a: '→ livro 1', b: '→ livro 1' }, 'livro 1': { texto: 'abdi' } }], [2, 'O <b>new</b> obriga a criar o <b>livro 2</b>.', { main: { a: '→ livro 1', b: '→ livro 1', c: '→ livro 2' }, 'livro 1': { texto: 'abdi' }, 'livro 2': { texto: 'abdi' } }],
    [3, 'a e b apontam para o mesmo livro.', { main: { a: '→ livro 1', b: '→ livro 1', c: '→ livro 2' }, 'livro 1': { texto: 'abdi' }, 'livro 2': { texto: 'abdi' } }, 'true\n', ['a == b: true ou false?', 'true', 'Os dois apontam para qual livro?']], [4, 'Livro 1 e livro 2: o texto é igual, mas <b>não são o mesmo</b>.', { main: { a: '→ livro 1', b: '→ livro 1', c: '→ livro 2' }, 'livro 1': { texto: 'abdi' }, 'livro 2': { texto: 'abdi' } }, 'false\n', ['a == c: true ou false?', 'false', 'O == compara o livro, não o texto.']],
    [5, 'equals compara o <b>texto</b>: abdi com abdi.', { main: { a: '→ livro 1', b: '→ livro 1', c: '→ livro 2' }, 'livro 1': { texto: 'abdi' }, 'livro 2': { texto: 'abdi' } }, 'true\n', ['a.equals(c): true ou false?', 'true', 'O equals olha o texto.']], [6, 'Criou "ABDI", mas <b>ninguém guardou</b>. O livro 1 continua igual.', { main: { a: '→ livro 1', b: '→ livro 1', c: '→ livro 2' }, 'livro 1': { texto: 'abdi' }, 'livro 2': { texto: 'abdi' } }], [7, 'Ainda minúsculo.', { main: { a: '→ livro 1', b: '→ livro 1', c: '→ livro 2' }, 'livro 1': { texto: 'abdi' }, 'livro 2': { texto: 'abdi' } }, 'abdi\n', ['O que aparece: abdi ou ABDI?', 'abdi', 'String nunca muda.']]],
  qz: [['O que aparece na tela?', 'System.out.println(1 + 2 + "3" + 4);', ['334', '10', '1234', '37', '64'], 'Da esquerda para a direita: 1 + 2 = 3 (ainda número). Encontrou texto: cola "3" e depois "4". Fica 334.'],
    ['O que aparece na tela?', 'String s = "TI";\ns.concat(" ABDI");\nSystem.out.println(s);', ['TI', 'TI ABDI', ' ABDI', 'null', 'erro de compilação'], 'concat cria outra String, que ninguém guardou. s continua TI.'],
    ['Para saber se dois textos têm o mesmo conteúdo, usa-se', '', ['s1.equals(s2)', 's1 == s2', 's1 = s2', 's1.length == s2', 's1 === s2'], 'equals compara conteúdo. == compara se é o mesmo objeto. === não existe em Java.']] },
{ id: 'j6', m: 'j', t: 'Vetor em Java: duas etiquetas, um armário',
  an: 'A variável de um vetor não guarda os números: guarda o <b>endereço</b> do armário. <code>int[] w = v</code> não copia o armário. Só cola <b>outra etiqueta no mesmo</b>.',
  ol: ['Mexeu por uma etiqueta, a outra vê a mudança.', 'Com 3 itens, as posições são 0, 1 e 2. <code>v[3]</code> compila, mas quebra ao executar.', 'Vetor: <code>v.length</code> sem parênteses. String: <code>s.length()</code> com parênteses.'],
  cod: ['int[] v = {4, 8, 6};', 'int[] w = v;', 'w[0] = 9;', 'System.out.println(v[0]);', 'System.out.println(v.length);', 'System.out.println(v[3]);'],
  st: [[0, 'Cria o armário com 3 portas: 0, 1 e 2.', { main: { v: '→ armário' }, armário: { portas: [4, 8, 6] } }], [1, 'w recebe o <b>endereço</b>. Não há cópia.', { main: { v: '→ armário', w: '→ armário' }, armário: { portas: [4, 8, 6] } }], [2, 'Muda a porta 0 do armário, que é de v <b>e</b> de w.', { main: { v: '→ armário', w: '→ armário' }, armário: { portas: [9, 8, 6] } }], [3, 'v vê a mudança feita por w.', { main: { v: '→ armário', w: '→ armário' }, armário: { portas: [9, 8, 6] } }, '9\n', ['O que aparece em v[0]?', '9', 'v e w são o mesmo armário.']],
    [4, 'São 3 portas.', { main: { v: '→ armário', w: '→ armário' }, armário: { portas: [9, 8, 6] } }, '3\n', ['Quanto é v.length?', '3', 'Conte as portas.']], [5, 'A porta 3 <b>não existe</b> (vai até 2). O programa para com <code>ArrayIndexOutOfBoundsException</code>.', { main: { v: '→ armário', w: '→ armário' }, armário: { portas: [9, 8, 6] } }, '💥 ArrayIndexOutOfBoundsException\n']],
  qz: [['O que aparece na tela?', 'int[] a = {1, 2, 3};\nint[] b = a;\nb[1] = 7;\nSystem.out.println(a[0] + a[1]);', ['8', '3', '12', '17', '9'], 'a e b são o mesmo vetor: a[1] virou 7. 1 + 7 = 8 (são números, então soma).'],
    ['Qual laço passa por todos os itens de v sem erro?', '', ['for (int i = 0; i < v.length; i++)', 'for (int i = 0; i <= v.length; i++)', 'for (int i = 1; i <= v.length; i++)', 'for (int i = 1; i < v.length; i++)', 'for (int i = 0; i < v.length - 1; i++)'], 'Começa no 0 e para antes de length. Com <= ele tenta a posição que não existe. Começando em 1 ou parando antes, falta item.']] },
{ id: 'j7', m: 'j', t: 'try, catch, finally: a rede de proteção',
  an: 'O <code>try</code> é o <b>trapezista</b>. Se ele cai (erro), o <code>catch</code> é a <b>rede</b> que segura. O <code>finally</code> é o <b>faxineiro</b>: limpa o circo no fim, caindo ou não.',
  ol: ['Deu erro no try: o <b>resto do try é pulado</b>.', 'Sem erro: o catch é pulado.', 'O finally roda <b>sempre</b>, mesmo com return antes.', '<b>Verificada</b> (IOException): Java obriga a tratar ou avisar com <code>throws</code>. <b>Não verificada</b> (RuntimeException, como divisão por zero): não obriga.'],
  cod: ['try {', '    System.out.print("A ");', '    int x = 10 / 0;', '    System.out.print("B ");', '} catch (ArithmeticException e) {', '    System.out.print("C ");', '} finally {', '    System.out.print("D ");', '}', 'System.out.print("E");'],
  st: [[0, 'O trapezista sobe.', {}], [1, 'Mostra A.', {}, 'A '], [2, 'Inteiro dividido por zero: 💥 <b>erro</b>. Larga o try <b>aqui mesmo</b>.', {}], [5, 'A rede segurou. Repare: o <b>B nunca apareceu</b>.', {}, 'C ', ['Qual letra aparece agora: B, C ou D?', 'C', 'O erro pula o resto do try e cai no catch.']], [7, 'O faxineiro sempre passa.', {}, 'D ', ['Qual letra aparece agora?', 'D', 'Depois do catch vem o finally.']], [9, 'O erro foi tratado, então o programa <b>segue normal</b>.', {}, 'E', ['E agora?', 'E', 'O erro já foi resolvido pelo catch.']]],
  qz: [['Sem nenhum erro dentro do try, quais blocos são executados?', '', ['try e finally', 'try, catch e finally', 'só try', 'catch e finally', 'só finally'], 'Sem erro, a rede (catch) não é usada. O finally roda sempre.'],
    ['O que aparece na tela?', 'static int f() {\n    try {\n        return 1;\n    } finally {\n        System.out.print("F ");\n    }\n}\n// em main:\nSystem.out.println(f());', ['F 1', '1 F', '1', 'F', 'erro de compilação'], 'O return fica preparado, mas o finally roda antes de sair. Depois o main mostra 1.'],
    ['Qual destas o Java obriga a tratar com catch ou declarar com throws?', '', ['IOException', 'NullPointerException', 'ArithmeticException', 'ArrayIndexOutOfBoundsException', 'NumberFormatException'], 'IOException é verificada. As outras são filhas de RuntimeException, não verificadas.']] },

/* ===== OBJETOS ===== */
{ id: 'o1', m: 'o', t: 'Classe e objeto: a forma e o bolo',
  an: '<b>Classe</b> é a <b>forma de bolo</b>. <b>Objeto</b> é o <b>bolo</b>. Uma forma faz muitos bolos, e cada bolo tem o próprio recheio. O <code>new</code> é “asse um bolo novo”.',
  ol: ['Conte os <code>new</code>: é o número de objetos.', '<code>c3 = c1</code> <b>não</b> cria objeto: são duas etiquetas no mesmo.'],
  cod: ['class Cracha {', '    String nome;', '    int acessos = 0;', '}', '// em main:', 'Cracha c1 = new Cracha();', 'c1.nome = "Ana";', 'Cracha c2 = new Cracha();', 'c2.nome = "Bia";', 'c2.acessos = 5;', 'Cracha c3 = c1;', 'c3.acessos = 9;', 'System.out.println(c1.acessos + " " + c2.acessos);'],
  st: [[5, 'O <b>new</b> cria o crachá 1. Sem nome ainda (<code>null</code> = vazio).', { main: { c1: '→ crachá 1' }, 'crachá 1': { nome: 'null', acessos: 0 } }], [6, 'O ponto quer dizer “<b>de dentro de</b>”: o nome de dentro de c1.', { main: { c1: '→ crachá 1' }, 'crachá 1': { nome: 'Ana', acessos: 0 } }], [7, 'Outro <b>new</b>, outro crachá.', { main: { c1: '→ crachá 1', c2: '→ crachá 2' }, 'crachá 1': { nome: 'Ana', acessos: 0 }, 'crachá 2': { nome: 'null', acessos: 0 } }], [8, 'Só o crachá 2 muda.', { main: { c1: '→ crachá 1', c2: '→ crachá 2' }, 'crachá 1': { nome: 'Ana', acessos: 0 }, 'crachá 2': { nome: 'Bia', acessos: 0 } }], [9, 'De novo, só o crachá 2.', { main: { c1: '→ crachá 1', c2: '→ crachá 2' }, 'crachá 1': { nome: 'Ana', acessos: 0 }, 'crachá 2': { nome: 'Bia', acessos: 5 } }],
    [10, 'Não tem new: c3 é <b>outra etiqueta no crachá 1</b>.', { main: { c1: '→ crachá 1', c2: '→ crachá 2', c3: '→ crachá 1' }, 'crachá 1': { nome: 'Ana', acessos: 0 }, 'crachá 2': { nome: 'Bia', acessos: 5 } }, '', ['Quantos objetos existem agora?', '2', 'Conte os new.']], [11, 'Mexeu por c3, mudou o crachá 1, que também é o de c1.', { main: { c1: '→ crachá 1', c2: '→ crachá 2', c3: '→ crachá 1' }, 'crachá 1': { nome: 'Ana', acessos: 9 }, 'crachá 2': { nome: 'Bia', acessos: 5 } }, '', ['Quanto vale c1.acessos agora?', '9', 'c1 e c3 apontam para o mesmo crachá.']], [12, 'c1 mostra 9 e c2 mostra 5.', { main: { c1: '→ crachá 1', c2: '→ crachá 2', c3: '→ crachá 1' }, 'crachá 1': { nome: 'Ana', acessos: 9 }, 'crachá 2': { nome: 'Bia', acessos: 5 } }, '9 5\n']],
  qz: [['Quantos objetos foram criados?', 'Carro a = new Carro();\nCarro b = new Carro();\nCarro c = a;\nb = a;', ['2', '1', '3', '4', '0'], 'Dois new, dois objetos. As outras linhas só mudam etiquetas.'],
    ['Em “a ABDI cadastra os analistas Ana e Bia”, pela orientação a objetos,', '', ['Analista é a classe; Ana e Bia são objetos', 'Ana é a classe; Analista é o objeto', 'Analista é um método; Ana é um atributo', 'Ana e Bia são duas classes', 'Analista é uma interface de Ana'], 'O molde é Analista. Ana e Bia são instâncias (objetos) desse molde.']] },
{ id: 'o2', m: 'o', t: 'Atributo, método, construtor e this',
  an: '<b>Atributo</b> = o que o objeto <b>tem</b> (saldo). <b>Método</b> = o que ele <b>faz</b> (depositar). <b>Construtor</b> = a <b>certidão de nascimento</b>: roda uma vez, no <code>new</code>. <code>this</code> = “<b>eu mesmo</b>”.',
  ol: ['Construtor tem o <b>mesmo nome da classe</b> e <b>não tem tipo de retorno</b>, nem void.', '<code>this.saldo = saldo</code>: o <b>meu</b> saldo recebe o saldo que <b>veio de fora</b>.', 'Se você escreve um construtor, o Java não cria mais o vazio.'],
  cod: ['class Conta {', '    int saldo;', '    Conta(int saldo) {', '        this.saldo = saldo;', '    }', '    void depositar(int valor) {', '        saldo += valor;', '    }', '}', '// em main:', 'Conta c = new Conta(100);', 'c.depositar(50);', 'System.out.println(c.saldo);'],
  st: [[10, 'O <b>new</b> cria a conta (saldo 0) e chama o construtor com 100.', { main: {}, 'conta 1': { saldo: 0 } }], [3, '<code>this.saldo</code> é o da conta. <code>saldo</code> sozinho é o 100 que chegou.', { main: {}, 'conta 1': { saldo: 100 }, 'construtor': { saldo: 100 } }, '', ['Quanto fica no saldo da conta?', '100', 'Veio 100 entre os parênteses do new.']], [11, 'Chama depositar <b>desta</b> conta com valor 50.', { main: { c: '→ conta 1' }, 'conta 1': { saldo: 100 }, 'depositar': { valor: 50 } }], [6, '100 + 50 = 150.', { main: { c: '→ conta 1' }, 'conta 1': { saldo: 150 }, 'depositar': { valor: 50 } }, '', ['Quanto fica no saldo?', '150', 'saldo += valor é saldo = saldo + valor.']], [12, 'Mostra 150.', { main: { c: '→ conta 1' }, 'conta 1': { saldo: 150 } }, '150\n']],
  qz: [['O que aparece na tela?', 'class P {\n    int x;\n    P(int x) { x = x; }\n}\n// em main:\nSystem.out.println(new P(7).x);', ['0', '7', 'null', 'erro de compilação', 'nada'], 'Sem this, o parâmetro recebe ele mesmo. O atributo continua com o valor padrão 0.'],
    ['Qual linha é um construtor da classe Edital?', '', ['Edital(String n) { }', 'void Edital(String n) { }', 'Edital novo() { }', 'static Edital() { }', 'new Edital() { }'], 'Mesmo nome da classe e sem tipo de retorno. Com void, vira um método comum.']] },
{ id: 'o3', m: 'o', t: 'Encapsulamento: o caixa eletrônico',
  an: 'Você não põe a mão no cofre do banco. Usa o <b>caixa eletrônico</b>, que confere a senha e o saldo. <code>private</code> é o cofre fechado. Os <b>métodos públicos</b> são o caixa eletrônico.',
  ol: ['O objeto protege os próprios dados: ninguém de fora estraga.', 'Encapsular <b>não é só</b> criar get e set. É controlar <b>como</b> o dado muda.'],
  tab: [['Palavra', 'Quem enxerga'], ['private', 'só a própria classe'], ['(nada escrito)', 'classes do mesmo pacote'], ['protected', 'mesmo pacote + classes filhas'], ['public', 'todo mundo']],
  cod: ['class Conta {', '    private int saldo = 100;', '    public void sacar(int v) {', '        if (v <= saldo) {', '            saldo -= v;', '        }', '    }', '    public int getSaldo() { return saldo; }', '}', '// em main:', 'Conta c = new Conta();', '// c.saldo = -999;   não compila: é private', 'c.sacar(500);', 'c.sacar(30);', 'System.out.println(c.getSaldo());'],
  st: [[10, 'Nasce com saldo 100, trancado.', { main: { c: '→ conta 1' }, 'conta 1': { '🔒 saldo': 100 } }], [11, 'Mexer direto é <b>proibido</b>: o compilador nem deixa rodar.', { main: { c: '→ conta 1' }, 'conta 1': { '🔒 saldo': 100 } }], [12, 'Pede 500 ao caixa eletrônico.', { main: { c: '→ conta 1' }, 'conta 1': { '🔒 saldo': 100 }, 'sacar': { v: 500 } }], [3, '500 <= 100? <b>Falso</b>. A regra protegeu o saldo.', { main: { c: '→ conta 1' }, 'conta 1': { '🔒 saldo': 100 }, 'sacar': { v: 500 } }, '', ['Quanto fica no saldo depois deste pedido?', '100', '500 cabe em 100?']], [13, 'Pede 30.', { main: { c: '→ conta 1' }, 'conta 1': { '🔒 saldo': 100 }, 'sacar': { v: 30 } }], [4, '30 <= 100: pode. 100 - 30 = 70.', { main: { c: '→ conta 1' }, 'conta 1': { '🔒 saldo': 70 }, 'sacar': { v: 30 } }, '', ['E agora, quanto fica?', '70', '100 menos 30.']], [14, 'O get é a tela do caixa: só mostra.', { main: { c: '→ conta 1' }, 'conta 1': { '🔒 saldo': 70 } }, '70\n']],
  qz: [['Uma classe filha em <b>outro pacote</b> precisa usar um atributo herdado, mas o resto do sistema não pode vê-lo. O modificador é', '', ['protected', 'private', 'public', 'nenhum (padrão)', 'static'], 'protected libera o mesmo pacote e as filhas, mesmo em outro pacote.'],
    ['Declarar atributos private e alterar o estado só por métodos que validam as regras é', '', ['encapsulamento', 'herança', 'polimorfismo', 'sobrecarga', 'abstração de dados por interface'], 'Cofre + caixa eletrônico = encapsulamento.']] },
{ id: 'o4', m: 'o', t: 'Herança: o filho ganha o que é do pai',
  an: '<code>Analista extends Pessoa</code>: todo analista <b>é uma</b> pessoa. Ele ganha o que a pessoa sabe fazer e acrescenta o dele. Na construção, <b>primeiro o alicerce (pai), depois o andar de cima (filho)</b>.',
  ol: ['Teste do <b>“é um”</b>: gato é um animal? Herança. Carro é um motor? Não: carro <b>tem um</b> motor (composição).', 'Java: só <b>um pai</b> (<code>extends</code>), mas várias interfaces (<code>implements</code>).', '<code>super</code> = “o meu pai”. Se você não escrever <code>super()</code>, o Java põe.'],
  cod: ['class Pessoa {', '    Pessoa() { System.out.print("P "); }', '    void falar() { System.out.print("oi "); }', '}', 'class Analista extends Pessoa {', '    Analista() { System.out.print("A "); }', '    void programar() { System.out.print("codigo "); }', '}', '// em main:', 'Analista a = new Analista();', 'a.falar();', 'a.programar();'],
  st: [[9, 'Vai criar um Analista. Mas ele é filho de Pessoa…', { main: {} }], [1, '…então o <b>pai é construído primeiro</b>.', { main: {} }, 'P ', ['Qual letra aparece primeiro: P ou A?', 'P', 'Primeiro o alicerce.']], [5, 'Agora o construtor do filho.', { main: { a: '→ analista 1' } }, 'A '], [10, 'Analista não tem <code>falar</code>. Procura no pai e acha.', { main: { a: '→ analista 1' } }], [2, 'Usa o método herdado.', { main: { a: '→ analista 1' } }, 'oi ', ['O que aparece agora?', 'oi', 'Veio de Pessoa.']], [6, 'Este é dele mesmo.', { main: { a: '→ analista 1' } }, 'codigo ']],
  qz: [['O que aparece na tela?', 'class A { A() { System.out.print("1"); } }\nclass B extends A { B() { System.out.print("2"); } }\nclass C extends B { C() { System.out.print("3"); } }\n// em main:\nnew C();', ['123', '321', '3', '32', '13'], 'Avô, pai, filho: do alicerce para cima.'],
    ['Qual relação pede composição (“tem um”), e não herança?', '', ['Computador e Processador', 'Gato e Animal', 'Gerente e Empregado', 'ContaPoupança e Conta', 'Quadrado e Figura'], 'O computador TEM um processador. Nas outras, “é um” funciona.']] },
{ id: 'o5', m: 'o', t: 'Polimorfismo: mesmo botão, resposta diferente',
  an: 'Você aperta “som” em cada bicho. O gato mia, o cão late. <b>Mesmo comando, cada um responde do seu jeito.</b>',
  ol: ['Em <code>Animal x = new Gato()</code> há dois tipos. O da <b>esquerda</b> (Animal) diz <b>o que eu posso chamar</b>. O da <b>direita</b> (Gato) diz <b>quem responde</b>.', 'Regra da prova: olhe o <b>new</b> para saber qual método sobrescrito roda.'],
  cod: ['class Animal { void som() { System.out.print("... "); } }', 'class Gato extends Animal {', '    @Override void som() { System.out.print("miau "); }', '    void arranhar() { }', '}', 'class Cao extends Animal {', '    @Override void som() { System.out.print("au "); }', '}', '// em main:', 'Animal x = new Gato();', 'x.som();', 'x = new Cao();', 'x.som();', '// x.arranhar();   não compila: Animal não tem arranhar'],
  st: [[9, 'Etiqueta de <b>Animal</b> num objeto <b>Gato</b>. Pode: todo gato é um animal.', { main: { 'Animal x': '→ Gato' } }], [10, 'Quem está lá de verdade? Um <b>Gato</b>. Ele responde.', { main: { 'Animal x': '→ Gato' } }, 'miau ', ['O que aparece: ..., miau ou au?', 'miau', 'Olhe o new.']], [11, 'A mesma etiqueta agora está num Cao.', { main: { 'Animal x': '→ Cao' } }], [12, 'O mesmo <code>x.som()</code>, outra resposta. <b>Isso é polimorfismo.</b>', { main: { 'Animal x': '→ Cao' } }, 'au ', ['E agora?', 'au', 'Quem está em x neste momento?']], [13, 'A etiqueta é Animal, e Animal não tem arranhar. O compilador só olha a <b>etiqueta</b>: erro.', { main: { 'Animal x': '→ Cao' } }]],
  qz: [['O que aparece na tela?', 'class Doc { String tipo() { return "doc"; } }\nclass Edital extends Doc {\n    @Override String tipo() { return "edital"; }\n}\n// em main:\nDoc d = new Edital();\nSystem.out.println(d.tipo());', ['edital', 'doc', 'docedital', 'null', 'erro de compilação'], 'O new é Edital, e tipo() foi sobrescrito. Quem responde é o Edital.'],
    ['Em <code>Animal x = new Gato()</code>, chamar <code>x.arranhar()</code> (que só existe em Gato)', '', ['não compila', 'funciona normalmente', 'dá erro só na execução', 'não faz nada', 'chama o método do Animal'], 'O compilador confere pela etiqueta (Animal). Seria preciso converter: ((Gato) x).arranhar().']] },
{ id: 'o6', m: 'o', t: 'Sobrecarga x sobrescrita',
  an: '<b>Sobre<u>carga</u></b>: mesmo nome, <b>ingredientes diferentes</b> (como “abrir porta” e “abrir conta”). <b>Sobre<u>scrita</u></b>: o filho <b>reescreve</b> a receita do pai, com os mesmos ingredientes.',
  ol: ['<b>Sobrecarga</b>: mesma classe (ou herdada), parâmetros <b>diferentes</b>. Escolhida <b>na compilação</b>, pela etiqueta do argumento.', '<b>Sobrescrita</b>: classe filha, parâmetros <b>iguais</b>. Escolhida <b>na execução</b>, pelo new.', 'Mudar só o tipo de retorno não é sobrecarga: não compila.'],
  cod: ['class Impressora {', '    void p(Object o) { System.out.print("objeto "); }', '    void p(String s) { System.out.print("texto "); }', '}', 'class Laser extends Impressora {', '    @Override void p(String s) { System.out.print("laser "); }', '}', '// em main:', 'Impressora i = new Laser();', 'Object o = "abdi";', 'i.p(o);', 'i.p("abdi");'],
  st: [[8, 'Etiqueta Impressora, objeto Laser.', { main: { 'Impressora i': '→ Laser' } }], [9, 'Um texto guardado com etiqueta <b>Object</b>.', { main: { 'Impressora i': '→ Laser', 'Object o': 'abdi' } }], [10, '<b>Pergunta 1</b> (compilação): a etiqueta de o é Object → receita <code>p(Object)</code>. <b>Pergunta 2</b> (execução): Laser reescreveu p(Object)? <b>Não</b>. Fica a do pai.', { main: { 'Impressora i': '→ Laser', 'Object o': 'abdi' } }, 'objeto ', ['Aparece: objeto, texto ou laser?', 'objeto', 'A etiqueta de o é Object.']], [11, 'Pergunta 1: é String → <code>p(String)</code>. Pergunta 2: Laser reescreveu p(String)? <b>Sim</b>. Roda a do Laser.', { main: { 'Impressora i': '→ Laser', 'Object o': 'abdi' } }, 'laser ', ['E agora: objeto, texto ou laser?', 'laser', 'É p(String), e o Laser reescreveu essa.']]],
  qz: [['Na mesma classe há <code>somar(int a, int b)</code> e <code>somar(double a, double b)</code>. Isso é', '', ['sobrecarga', 'sobrescrita', 'herança', 'encapsulamento', 'erro de compilação'], 'Mesmo nome, parâmetros diferentes: sobrecarga.'],
    ['Um método <code>public</code> do pai é sobrescrito na filha com acesso <code>protected</code>. O resultado é', '', ['erro de compilação, pois a visibilidade não pode diminuir', 'sobrecarga válida', 'sobrescrita válida', 'erro só em tempo de execução', 'o método do pai deixa de existir'], 'Ao sobrescrever, o acesso pode ficar igual ou mais aberto, nunca mais fechado.']] },
{ id: 'o7', m: 'o', t: 'Classe abstrata e interface',
  an: '<b>Classe abstrata</b> é uma <b>receita incompleta</b>: “faça a massa assim; o recheio, cada um decide”. <b>Interface</b> é um <b>contrato</b>: “quem assinar promete saber fazer isto”.',
  ol: ['Não dá para fazer <code>new</code> de nenhuma das duas.', 'Filha concreta é <b>obrigada</b> a completar os métodos abstratos.', 'Uma classe herda de <b>uma</b> abstrata, mas assina <b>várias</b> interfaces.'],
  tab: [['Classe abstrata', 'Interface'], ['extends (só uma)', 'implements (várias)'], ['pode ter atributos comuns', 'só constantes (public static final)'], ['pode ter construtor', 'não tem construtor'], ['métodos prontos e abstratos', 'métodos abstratos; desde o Java 8, também default e static'], ['“é um”', '“sabe fazer”']],
  cod: ['abstract class Produto {', '    int preco;', '    Produto(int p) { preco = p; }', '    abstract int desconto();', '    int total() { return preco - desconto(); }', '}', 'class Livro extends Produto {', '    Livro(int p) { super(p); }', '    int desconto() { return 10; }', '}', '// em main:', 'Produto x = new Livro(50);', 'System.out.println(x.total());'],
  st: [[11, 'new Produto não pode. <b>new Livro</b> pode: ele completou a receita.', { main: {} }], [7, 'super(p): manda o 50 para o construtor do pai.', { main: {}, 'livro 1': { preco: 0 } }], [2, 'O pai guarda o preço.', { main: { x: '→ livro 1' }, 'livro 1': { preco: 50 } }], [12, 'Chama total(), que o Livro herdou pronto.', { main: { x: '→ livro 1' }, 'livro 1': { preco: 50 } }], [8, 'total() precisa de desconto(). Quem responde é o <b>Livro</b>: 10.', { main: { x: '→ livro 1' }, 'livro 1': { preco: 50 } }, '', ['Quanto desconto() devolve?', '10', 'Veja a classe Livro.']], [4, '50 - 10 = 40.', { main: { x: '→ livro 1' }, 'livro 1': { preco: 50 } }, '', ['Quanto total() devolve?', '40', 'preco menos desconto.']], [12, 'Mostra 40.', { main: { x: '→ livro 1' }, 'livro 1': { preco: 50 } }, '40\n']],
  qz: [['Sobre Java, está correto:', '', ['uma classe pode implementar várias interfaces', 'uma classe pode estender várias classes', 'classe abstrata pode ser instanciada com new', 'interface pode ter construtor', 'classe abstrata não pode ter método pronto'], 'Várias interfaces, mas um só pai. Abstrata pode ter métodos prontos e não aceita new.'],
    ['Uma classe concreta estende uma abstrata e não implementa o método abstrato. O resultado é', '', ['erro de compilação', 'erro só na execução', 'o método devolve null', 'o método é ignorado', 'funciona, usando o método do pai'], 'Ou completa a receita ou também se declara abstract.']] },
{ id: 'o8', m: 'o', t: 'static e final',
  an: '<code>static</code> é o <b>quadro de avisos da sala</b>: um só, todos olham o mesmo. Atributo comum é o <b>caderno</b> de cada aluno. <code>final</code> é <b>caneta</b>: escreveu, não apaga.',
  ol: ['static pertence à <b>classe</b>: use <code>Senha.total</code>.', 'Dentro de método static <b>não existe this</b>.', 'final em variável: não muda. Em método: não pode ser sobrescrito. Em classe: não pode ter filha.'],
  cod: ['class Senha {', '    static int total = 0;', '    int numero;', '    Senha() {', '        total++;', '        numero = total;', '    }', '}', '// em main:', 'Senha a = new Senha();', 'Senha b = new Senha();', 'System.out.println(a.numero + " " + b.numero + " " + Senha.total);'],
  st: [[1, 'O quadro de avisos existe antes de qualquer objeto.', { 'classe Senha (quadro)': { total: 0 } }], [9, 'Nasce a senha a. Roda o construtor.', { 'classe Senha (quadro)': { total: 0 }, 'senha a': { numero: 0 } }], [4, 'Soma 1 no quadro.', { 'classe Senha (quadro)': { total: 1 }, 'senha a': { numero: 0 } }], [5, 'Copia para o caderno dela.', { 'classe Senha (quadro)': { total: 1 }, 'senha a': { numero: 1 } }, '', ['Quanto vale a.numero?', '1', 'O quadro está em 1.']], [10, 'Nasce a senha b. O quadro <b>não zera</b>.', { 'classe Senha (quadro)': { total: 1 }, 'senha a': { numero: 1 }, 'senha b': { numero: 0 } }], [4, 'O <b>mesmo</b> quadro: 1 + 1 = 2.', { 'classe Senha (quadro)': { total: 2 }, 'senha a': { numero: 1 }, 'senha b': { numero: 0 } }, '', ['Quanto fica em total?', '2', 'O quadro é um só e já estava em 1.']], [5, 'b anota 2. O caderno de a continua com 1.', { 'classe Senha (quadro)': { total: 2 }, 'senha a': { numero: 1 }, 'senha b': { numero: 2 } }], [11, 'Cada caderno com o seu número; o quadro com o total.', { 'classe Senha (quadro)': { total: 2 }, 'senha a': { numero: 1 }, 'senha b': { numero: 2 } }, '1 2 2\n']],
  qz: [['O que aparece na tela?', 'class C {\n    static int s = 0;\n    int n = 0;\n    void mais() { s++; n++; }\n}\n// em main:\nC a = new C(), b = new C();\na.mais(); b.mais(); b.mais();\nSystem.out.println(a.n + " " + b.n + " " + C.s);', ['1 2 3', '1 2 2', '3 3 3', '1 3 3', '1 2 1'], 'n é de cada objeto (1 e 2). s é um só para todos: 3.'],
    ['Uma classe declarada <code>final</code>', '', ['não pode ter subclasses', 'não pode ter objetos', 'não pode ter atributos', 'só pode ter métodos static', 'precisa ser abstrata'], 'final em classe fecha a herança. String é um exemplo.']] }
];
const MOD = { p: ['🧩', 'Pseudocódigo', 'Comece por aqui. Serve para tudo o que vem depois.'], s: ['🔢', 'Ordenação: bubble, insertion, selection, merge e quick sort', 'Reconhecer cada um e achar a resposta sem rodar tudo.'], j: ['☕', 'Java', 'A mesma lógica, com as pegadinhas da linguagem.'], o: ['🧱', 'Orientação a objetos', 'Classe, objeto, herança e polimorfismo, com objetos desenhados.'] };
G.Aulas = { A, MOD, SORT, NOME, passagens, R, fila, um };
})(typeof window !== 'undefined' ? window : globalThis);
