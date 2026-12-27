// E-11 v1 — roda da raiz do repositório, em três passos:
//   node e11/aplica-e11.mjs testes
//   node e11/aplica-e11.mjs codigo
//   node e11/aplica-e11.mjs docs DD/MM/AAAA <commit-de-partida>
// Os dois primeiros copiam `e11/novos/` e aplicam as trocas do `e11/codigo.json`. Cada troca casa uma vez
// só, e nada é escrito antes de todas casarem.
import fs from 'node:fs';
import path from 'node:path';
const [passo, data, commit] = process.argv.slice(2);
if (!['testes', 'codigo', 'docs'].includes(passo)) throw new Error('passe o passo: testes, codigo ou docs');
const saida = {};
let trocas = 0;
let novos = 0;
const ler = (p) => {
  if (!(p in saida)) saida[p] = fs.readFileSync(p, 'utf8');
  if (saida[p].includes('\r\n')) throw new Error('CRLF em ' + p);
  return saida[p];
};
const troca = (p, a, b) => {
  const n = ler(p).split(a).length - 1;
  if (n !== 1) throw new Error(`${p}: casou ${n} — ${a.slice(0, 80)}`);
  saida[p] = saida[p].replace(a, () => b);
  trocas += 1;
};
const novo = (p, texto) => {
  if (fs.existsSync(p) || p in saida) throw new Error('já existe: ' + p);
  if (texto.includes('\r\n')) throw new Error('CRLF no pacote: ' + p);
  saida[p] = texto;
  novos += 1;
};
const grava = () => {
  for (const [p, t] of Object.entries(saida)) {
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, t);
  }
};

if (passo !== 'docs') {
  const { novos: n, trocas: t } = JSON.parse(fs.readFileSync('e11/codigo.json', 'utf8'));
  for (const p of n[passo]) novo(p, fs.readFileSync('e11/novos/' + p, 'utf8'));
  for (const { arquivo, de, para } of t[passo]) troca(arquivo, de, para);
  if (passo === 'codigo') {
    // a lista do javadoc contra as anotações do arquivo (escrever-rodada.md, regra 21)
    const T = saida[Object.keys(saida).find((p) => p.endsWith('/TratadorDeErros.java'))];
    const anotadas = (T.match(/^\s*@ExceptionHandler\(/gm) || []).length;
    const listadas = (T.match(/^ \* {3}<li>\{@code /gm) || []).length;
    if (anotadas !== 15 || listadas !== 15) throw new Error(`tratadores: ${anotadas} anotados, ${listadas} na lista`);
    // toda alteração da loja lê pelo cadeado
    const quem = Object.keys(saida).filter((p) => /usecase\/(Definir|Corrigir)\w+Service\.java$/.test(p));
    const semCadeado = quem.filter((p) => saida[p].split('buscarParaAlterar(').length !== 2);
    if (quem.length !== 9 || semCadeado.length) throw new Error('sem cadeado: ' + quem.length + ' ' + semCadeado);
    console.log(`tratadores: ${anotadas} anotados, ${listadas} na lista; alterações da loja com o cadeado: ${quem.length}`);
  }
  grava();
  console.log(`ok, ${passo}: ${novos} arquivos novos, ${trocas} trocas em ${Object.keys(saida).length - novos} arquivos`);
  process.exit(0);
}

// ── os documentos ───────────────────────────────────────────────────────────────────────────────
if (!/^\d{2}\/\d{2}\/\d{4}$/.test(data || '')) throw new Error('passe a data do `date +%d/%m/%Y`');
if (!/^[0-9a-f]{7,40}$/.test(commit || '')) throw new Error('passe o commit de partida');
const AD = 'docs/architecture/decisions/';
const acha = (n) => {
  const f = fs.readdirSync(AD).filter((x) => x.startsWith(`ADR-${n}-`));
  if (f.length !== 1) throw new Error(`ADR-${n}: ${f.length} arquivos`);
  return AD + f[0];
};
const fim = (p, texto) => { saida[p] = ler(p).replace(/\n*$/, '\n') + '\n' + texto; trocas += 1; };
const N92 = 'ADR-092-a-loja-corrige-o-que-o-cadastro-gravou.md';
novo(AD + N92, fs.readFileSync('e11/textos/' + N92, 'utf8').split('<<DATA>>').join(data));
if (saida[AD + N92].includes('<<')) throw new Error('marca sem trocar na 092');

// o índice
const IDX = AD + 'README.md';
const antes = fs.readdirSync(AD).filter((f) => /^ADR-\d{3}-.*\.md$/.test(f)).length;
if (antes !== 90) throw new Error('ADRs antes: ' + antes + ', e não 90');
const doIndice = (n) => {
  const l = ler(IDX).split('\n').filter((x) => x.startsWith(`| ${n} | `));
  if (l.length !== 1) throw new Error(`índice, ${n}: ${l.length}`);
  return l[0];
};
troca(IDX, doIndice('091') + '\n', doIndice('091') + '\n| 092 | A loja corrige o que o cadastro gravou | ✅ aceita · **emenda a 011, a 025, a 029 e a 080** |\n');
troca(IDX, '23/11/2026: a `LANCAR_PEDIDO`, e a dívida de 19/10 paga) |', `23/11/2026: a \`LANCAR_PEDIDO\`, e a dívida de 19/10 paga; ${data}: o papel estreita, no documento — ADR-092) |`);
troca(IDX, '(12/12/2026: a numeração reinicia a cada dia operacional) |', `(12/12/2026: a numeração reinicia a cada dia operacional) · **emendada** (${data}: o fuso só troca com a loja fechada — ADR-092) |`);
troca(IDX, '| 029 | Recuperação do administrador único | ✅ aceita |', `| 029 | Recuperação do administrador único | ✅ aceita · **emendada** (16/11/2026: de onde se lê a origem do pagamento; ${data}: o documento muda, e tem histórico — ADR-092) |`);
troca(IDX, doIndice('080'), doIndice('080').replace(/ \|$/, ` · **emendada** (${data}: as modalidades ganham rota — ADR-092) |`));
troca(IDX, '**Oitenta e oito escritas, duas sem objeto', '**Oitenta e nove escritas, duas sem objeto');

// as emendas
const A11 = acha('011');
troca(A11, 'a `LANCAR_PEDIDO`, e a dívida de 19/10 paga (M3-3)', `a \`LANCAR_PEDIDO\`, e a dívida de 19/10 paga (M3-3) · **emendada em ${data}**: o papel estreita, no\ndocumento da loja (ADR-092)`);
fim(A11, `## Emenda de ${data}, E-11 — o papel estreita a permissão, num lugar só

A emenda de 17/10/2026 diz *"E permissão, não papel"*, porque autorizar por papel seria um segundo critério
no lugar deste. **Continua valendo, e ganha uma exceção que não troca o critério:** ler e trocar o documento da
loja exige a \`CONFIGURAR_LOJA\` **e** o papel de \`ADMINISTRADOR\` (ADR-092, Decisão 2). A permissão sozinha não
basta, e o papel sozinho também não.

A razão é a do papel no \`estabelecimento.md\` §2, impedir escalada: o documento faz parte do cadastro contra o qual a
titularidade se confere, e a recuperação promove a administrador. **É a única rota que pergunta pelo papel para
autorizar.** As operações de equipe já o consultam, no domínio, pela A1, e isso não muda.
`);
const A25 = acha('025');
troca(A25, 'reinicia a cada dia operacional (P-7)', `reinicia a cada dia operacional (P-7) · **emendada em ${data}**: o fuso só troca com a loja\nfechada (ADR-092)`);
fim(A25, `## Emenda de ${data}, E-11 — o fuso só troca com a loja fechada

A §2 diz que o comerciante troca o fuso *"num toque"*, e fala do cadastro. **Depois do cadastro ele troca pela
configuração da loja, e só fora do horário de funcionamento** (ADR-092, Decisão 3; decisão do Rafael, de
27/12/2026). Com uma faixa em curso, a troca moveria o começo e o fim do expediente que está acontecendo. A pausa
não conta como fechada.
`);
const A29 = acha('029');
troca(A29, 'emendada em 16/11/2026: de onde o operador lê a origem do pagamento', `emendada em 16/11/2026: de onde o operador lê a origem do pagamento ·\nemendada em ${data}: o documento muda, e tem histórico (ADR-092)`);
fim(A29, `## Emenda de ${data}, E-11 — o documento muda, e tem histórico

O §3 pede o documento do titular *"batendo com o cadastro"*, e o cadastro da loja passou a ser corrigível
(ADR-092). **Bater com o cadastro de hoje não basta: o operador lê o histórico** (\`troca_de_documento\`, no banco do
\`merchant\`) e confronta também o documento anterior, quem o trocou e quando
(\`docs/operacao/recuperacao-de-acesso.md\` §2).

O telefone da loja também muda, e sem histórico: controlar o número do canal prova menos do que provava, e nunca
prova sozinho.
`);
const A80 = acha('080');
troca(A80, '- **Status:** aceita\n', `- **Status:** aceita · **emendada em ${data}**: as modalidades ganham rota (ADR-092)\n`);
fim(A80, `## Emenda de ${data}, E-11 — as modalidades ganham rota

O §3 e a terceira alternativa se apoiam em que nenhuma rota muda as modalidades da loja. **Agora uma muda**
(ADR-092). **A recusa continua 400:** o corpo contradiz uma configuração que o próprio chamador lê, e quem acabou de
trocar as modalidades relê o mínimo. O que a troca faz com o mínimo e com o desconto está na ADR-092, Decisão 4.

**E quem tira a retirada não guarda desconto morto:** ele volta a zero. Uma loja só de entrega ainda pode gravar um
desconto pela rota desta ADR; a condição do segundo gatilho continua a mesma.
`);

// o domínio e a operação
const DOM = 'docs/dominio/estabelecimento.md';
troca(DOM, 'real é feita pela lista de permissões; o papel existe para impedir escalada.\n', `real é feita pela lista de permissões; o papel existe para impedir escalada.

> **O documento da loja pergunta pelo papel, e pela mesma razão** (E-11, ADR-092). Lê-lo e trocá-lo exige
> \`CONFIGURAR_LOJA\` **e** \`ADMINISTRADOR\`: o documento faz parte do cadastro contra o qual a titularidade se confere (ADR-029
> §3), e quem recupera a loja vira administrador. O papel estreita a permissão; não a substitui.
`);
troca(DOM, `Substituir inteiro é seguro porque ninguém guarda o identificador de uma área: o pedido congela
nome e taxa por valor (ADR-020).
`, `Substituir inteiro é seguro porque ninguém guarda o identificador de uma área: o pedido congela
nome e taxa por valor (ADR-020).

**E o que o cadastro gravou se corrige por mais cinco irmãos** (E-11, ADR-092), cada um com o seu \`GET\`:

| Rota, sob \`.../settings/\` | O que troca | O que mais ela faz |
|---|---|---|
| \`dados-da-loja\` | nome, telefone, endereço e bairro | — |
| \`documento\` | o CPF ou CNPJ — **só o administrador** | grava o que saiu, quem trocou e quando, em \`troca_de_documento\` |
| \`fuso-horario\` | o fuso — **só fora do horário de funcionamento**, e a pausa não conta como fechada; dentro dele é 409 | — |
| \`modalidades\` | o tipo de operação e a matriz de métodos | a modalidade que sai leva o mínimo; a que entra começa em zero; sem retirada, o desconto dela volta a zero |
| \`troco\` | a política de troco | — |

**Toda alteração da loja entra em fila.** A gravação é do agregado inteiro, e o \`buscarParaAlterar\` trava a linha da
loja antes de ler: sem ele, duas alterações simultâneas gravam uma por cima da outra, ou deixam a loja sem modalidade
nenhuma, que a M12 recusa ler de volta. Alteração nova da loja lê por ele.
`);
troca(DOM, "> Governa a configuração da loja inteira — o horário desde a E-4, e o resto da H1.2 quando\n> ganhar rota. ", "> Governa a configuração da loja inteira — o horário desde a E-4, o resto da H1.2 desde a E-9 e a\n> E-11 (ADR-092), e as áreas desde a E-10; a pausa não tem rota. ");
const REC = 'docs/operacao/recuperacao-de-acesso.md';
troca(REC, `Uma prova só do primeiro grupo **não basta**. Um ex-funcionário sabe o CNPJ; um
estranho também.
`, `Uma prova só do primeiro grupo **não basta**. Um ex-funcionário sabe o CNPJ; um
estranho também.

**Antes de aceitar, leia o histórico do documento** (ADR-092). O cadastro é corrigível, e "bate com o cadastro" só
vale se o cadastro não mudou para bater. A tabela \`troca_de_documento\`, no banco do \`merchant\`, tem uma linha por
troca: \`estabelecimento_id\`, \`documento_anterior\`, \`trocado_por\` e \`trocado_em\`. Havendo troca, confronte também o
documento anterior, e registre no pedido que ela existe. O telefone da loja muda sem histórico: ele nunca vale sozinho.
`);
troca('docs/como-subir-local.md', '"begin; delete from abertura_de_expediente where estabelecimento_id', '"begin; delete from troca_de_documento where estabelecimento_id = \'"\'"\'5eed0000-0000-4000-8000-000000000001\'"\'"\'; delete from abertura_de_expediente where estabelecimento_id');
troca('docs/como-subir-local.md', 'A ordem do primeiro comando é a das chaves estrangeiras: a marca d\'água e o vínculo\n', 'A ordem do primeiro comando é a das chaves estrangeiras: o histórico do documento, a marca d\'água e o vínculo\n');

// o marco 1
const M1 = 'docs/marcos/marco-1.md';
const linhaDe = (p, c) => {
  const l = ler(p).split('\n').filter((x) => x.startsWith(`| ${c} | `));
  if (l.length !== 1) throw new Error(`${p}, ${c}: ${l.length}`);
  return l[0];
};
for (const c of ['1.2a', '1.2b', '1.2c', '1.2d']) {
  const l = linhaDe(M1, c);
  if (l.split('| só no cadastro |').length !== 2) throw new Error('só no cadastro: ' + c);
  troca(M1, l, l.replace('| só no cadastro |', c === '1.2d' ? '| no cadastro, e `PUT …/settings/troco` |' : '| no cadastro, e `PUT …/settings/modalidades` |'));
}
const l12i = linhaDe(M1, '1.2i');
if (!l12i.endsWith(' | — | — | nenhum | — |')) throw new Error('a 1.2i mudou: ' + l12i.slice(-40));
troca(M1, l12i, l12i.replace(' | — | — | nenhum | — |', ' | `PUT …/settings/dados-da-loja`, `…/modalidades` e `…/troco`; o documento e o fuso, em `…/documento` e `…/fuso-horario` (ADR-092) | — | em parte: `CadastroDaLojaIT` — "1 · corrige os quatro dados; o GET lê de volta, e o nome novo está na lista de lojas", "8 · tira a retirada: o mínimo dela sai, o desconto zera, o da entrega fica — e a loja é lida de volta" e "10 · troca a política de troco e lê de volta; fundo negativo e campo que falta são 400". A tela: nenhum | — |'));
troca(M1, '17 com teste, 4 deles\nem parte;', '18 com teste, 5 deles\nem parte;');
troca(M1, 'a 2.2d não tem tela; a 1.2i não tem nada (ADR-090). O marco não fecha.', 'a 2.2d e a 1.2i não têm tela. O marco não fecha.');

// ── o razão ─────────────────────────────────────────────────────────────────────────────────────
const D = 'docs/dividas.md';
const sec = saida[AD + N92].split('## Gatilho escrito')[1].trim().split(/\n\s*\n/).map((x) => x.replace(/\s*\n\s*/g, ' ').trim());
if (sec.length !== 2) throw new Error('gatilhos da 092: ' + sec.length);
const mundo = '**Sem comando:** a condição é do mundo, e o repositório não tem onde a registrar; relido em ' + data + ', na E-11.';
const L = [
  [153, sec[0], 'o procedimento manda ler o histórico do documento, e não diz quanto tempo uma troca precisa ter. O telefone da loja não tem histórico. ' + mundo, 'o prazo no `recuperacao-de-acesso.md`, e a decisão sobre o telefone'],
  [154, sec[1], 'a tabela de prazos da ADR-013 não cita o documento da loja nem o histórico dele. **Reverifica com:** `grep -c "troca_de_documento" docs/architecture/decisions/ADR-013-retencao-e-anonimizacao.md` — medido em ' + data + ', na E-11: `0`', 'a linha na tabela da ADR-013 §3, com o prazo e o que acontece depois'],
].map(([n, g, mostra, fecha]) => `| ${n} | ADR-092, seção "Gatilho escrito" | *"${g}"* | ${mostra} | ${fecha} |`);
for (const l of L) if ((l.match(/\|/g) || []).length !== 6) throw new Error('pipe dentro de uma célula: ' + l.slice(0, 8));
if (!fs.existsSync(AD + 'ADR-013-retencao-e-anonimizacao.md')) throw new Error('o nome da ADR-013 mudou');
if (ler(D).split('\n').some((l) => /^\| 15[3-9] \| /.test(l))) throw new Error('já há linha 153 ou adiante');
const linha = (n) => linhaDe(D, String(n));
// a 148 dispara com esta rodada: sai de "Não" e vai a "Disparou e não produziu nada"
const l148 = linha(148);
const c148 = l148.split(' | ');
if (c148.length !== 5) throw new Error('a 148 tem ' + c148.length + ' colunas');
troca(D, l148 + '\n', '');
const l106 = linha(106);
troca(D, l106 + '\n', l106 + '\n' + [c148[0], c148[1], c148[2],
  'a E-11 é a primeira rodada de código depois da R-22, e não traz as conversas nem a medida: elas não dependem do `merchant`, e vêm em pacote próprio. **Reverifica com:** `git ls-files "*.py"` — medido em ' + data + ', na E-11: vazio; `git ls-files "*.mjs"` acha',
  c148[4]].join(' | ') + '\n');
const l152 = linha(152);
troca(D, l152 + '\n', l152 + '\n' + L.join('\n') + '\n');
const uma = (re, rotulo) => {
  const m = ler(D).match(new RegExp(re.source, 'g')) || [];
  if (m.length !== 1) throw new Error(`${rotulo}: ${m.length}`);
  return ler(D).match(re);
};
troca(D, uma(/\. Este arquivo é/, 'a linha 3')[0], ', e na E-11, sobre `' + commit + '` mais a ADR-092 e as emendas de ' + data + ' às ADRs 011, 025, 029 e 080. Este arquivo é');
troca(D, uma(/A conta, em \d{2}\/\d{2}\/\d{4}, na [^:\n]+:/, 'a conta')[0], 'A conta, em ' + data + ', na E-11:');
const soma = (re, n, rotulo) => {
  const m = uma(re, rotulo);
  troca(D, m[0], m[0].replace(m[1], String(Number(m[1]) + n)));
  return Number(m[1]);
};
const r = soma(/\| o recorte estreito devolve \| \*\*(\d+)\*\* \|/, 1, 'o recorte');
const v = soma(/\| \*\*= linhas da tabela vindas do recorte estreito\*\* \| \*\*(\d+)\*\* \|/, 1, 'as vindas');
const c = soma(/\| \*\*= linhas da tabela que contam\*\* \| \*\*(\d+)\*\* \|/, 2, 'as que contam');
troca(D, 'e a pronto para vender — linhas 149 a 151) | **+53** |', 'e a pronto para vender — linhas 149 a 151; e, na E-11, a ADR-092 — linha 154) | **+54** |');
troca(D, uma(/\*\*A tabela tem 152 linhas numeradas:\*\* as (\d+) que contam/, 'as numeradas')[0], '**A tabela tem 154 linhas numeradas:** as ' + (c + 2) + ' que contam');

grava();
console.log(`ok, docs: ${Object.keys(saida).length} arquivos, ${trocas} trocas; recorte ${r} → ${r + 1}; vindas ${v} → ${v + 1}; contam ${c} → ${c + 2}; numeradas 152 → 154`);
