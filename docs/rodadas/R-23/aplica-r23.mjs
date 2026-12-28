// R-23 v1 — roda da raiz do repositório, uma vez, DEPOIS da W-M:
//   node r23/aplica-r23.mjs DD/MM/AAAA <commit-de-partida>
// Cada troca casa uma vez só, e nada é escrito antes de todas casarem.
import fs from 'node:fs';
const [data, commit] = process.argv.slice(2);
const saida = {};
let trocas = 0;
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
const grava = () => {
  for (const [p, t] of Object.entries(saida)) {
    fs.writeFileSync(p, t);
  }
};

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
const linhaDe = (p, c) => {
  const l = ler(p).split('\n').filter((x) => x.startsWith(`| ${c} | `));
  if (l.length !== 1) throw new Error(`${p}, ${c}: ${l.length}`);
  return l[0];
};
const IDX = AD + 'README.md';
const emenda = (n, titulo, corpo) => {
  const p = acha(n);
  const s = ler(p).split('\n').filter((x) => /^(- )?\*\*Status:\*\* /.test(x));
  if (s.length !== 1) throw new Error('Status da ' + n + ': ' + s.length);
  troca(p, s[0] + '\n', s[0] + ' · **emendada em ' + data + '**: ' + titulo + ' (R-23)\n');
  fim(p, '## Emenda de ' + data + ', R-23 — ' + titulo + '\n\n' + corpo);
  troca(IDX, linhaDe(IDX, n), linhaDe(IDX, n).replace(/ \|$/, ` · **emendada** (${data}: ${titulo} — R-23) |`));
};

emenda('091', 'o cartão online cai na conta do lojista, como o Pix', `**Decisão do Rafael, de 28/12/2026: o cartão segue a mesma regra do Pix.** No pagamento online do marco 8, o crédito e o débito caem
sempre na conta do lojista no provedor, e nunca na da plataforma. A Decisão 4 falava só do Pix.

**Vale também a outra metade dela, nas palavras do Rafael:** *"A plataforma só registra, até um advogado ler o art. 22."* É o da
LC 214/2025. Criar a cobrança do
cartão em nome do lojista levanta a mesma dúvida que criar a do Pix, e a pergunta 5 da proposta fiscal passa a citar os dois.

**Com isso, a plataforma não custodia pagamento nenhum**, na porta nem online. A P1 do PRD diz *"na maioria das transações"*: continua
verdadeira, e não muda aqui. O valor \`PLATAFORMA\` do \`responsavelCustodia\` (ADR-009) fica sem caso que o use.

**O que não muda:** o cartão na maquininha do lojista e o Pix na entrega, do marco 4.
`);
emenda('030', 'o marco 8 também não custodia', `**A tabela do Contexto dizia "sim" na coluna "Custodiado?"** para o pedido pago online, e deixou de valer: o Pix e o cartão online caem
na conta do lojista (ADR-091, Decisão 4 e emenda desta data). **Nenhum dos quatro caminhos é de dinheiro que a plataforma custodiou.**

**O que separa o estorno do registro deixa de ser a custódia.** O \`ESTORNO_PSP\` continua a ser do pagamento online,
e o dinheiro que volta sai da conta do lojista. O Pix na entrega também passa por um provedor, e no marco 4 a devolução dele continua
\`FORA_DO_SISTEMA\` (Decisão 5). **Se o sistema pode comandar o estorno, o marco 8 decide**, depois da mesma leitura do art. 22:
até ela, a plataforma só registra. **Nas Decisões 2 e 5**, o *"o sistema comanda, o provedor executa"* e o *"a execução, no
marco 8"* passam a depender dessa decisão. As Decisões 1, 3, 4 e 6 não mudam, e o registro continua nascendo completo no marco 4.
`);

// o domínio
const PG = 'docs/dominio/pagamento.md';
troca(PG, `| | Dinheiro que a plataforma custodiou | Dinheiro que a plataforma nunca teve |
|---|---|---|
| Quando ocorre | Pix online, cartão — **marco 8** | tudo o que é pago na porta — **marco 4** |
| Quem devolve | o PSP, comandado daqui | o comerciante, por fora |
| O que o sistema faz | **estorna** e registra | **registra que é devido** |
`, `| | Dinheiro que passou pelo provedor, online | Dinheiro pago na porta |
|---|---|---|
| Quando ocorre | Pix online, cartão — **marco 8** | **marco 4** |
| Onde caiu | na conta do comerciante (ADR-091) | na conta dele, no caixa da loja ou na mão do entregador |
| Quem devolve | o comerciante, por fora; ou o PSP, comandado daqui, **só se o marco 8 o decidir** (ADR-030, emenda da R-23) | o comerciante, por fora |
| O que o sistema faz | **registra que é devido**; se puder comandar, também **estorna** | **registra que é devido** |
`);
troca(PG, `> No marco 4 não há um único caso em que a plataforma possa estornar, porque
> não há um único caso em que ela tenha recebido.
`, `> No marco 4 a plataforma não estorna nada, nem o Pix da porta, que também
> passa por um provedor: ela só registra (ADR-030 §5). No marco 8 ela também não
> recebe o dinheiro; o que pode mudar é ela comandar a devolução, da conta do
> comerciante.
`);

troca(PG, '| Quando termina | confirmação do PSP |', '| Quando termina | alguém marca como paga; no estorno, a confirmação do PSP |');
troca(PG, 'e o único com estorno de verdade | 8 |', 'e o único que pode ter estorno, se o marco 8 o decidir (§5) | 8 |');
troca(PG, 'Cartão, cobrança antecipada e estorno real\n  crescem aqui sem tocar no pedido', 'Cartão, cobrança antecipada e, se o marco 8\n  o decidir (§5), o estorno crescem aqui sem tocar no pedido');
troca('docs/dominio/pedido.md', '`ESTORNO_PSP` entra no marco 8.', '`ESTORNO_PSP` é\ndo marco 8, se ele decidir que o sistema comanda o estorno (ADR-030, emenda da R-23).');

// a armadilha
troca('CLAUDE.md', 'e só existe onde a plataforma custodiou o valor — cartão e Pix online, marco 8. No marco 4', 'e só existe no pagamento online — cartão e Pix, marco 8 —, com o dinheiro saindo da conta do lojista: a plataforma não custodia nenhum dos dois (ADR-091) e só registra, até um advogado ler o art. 22; se o sistema comanda o estorno, o marco 8 decide. No marco 4');

// as propostas
troca('docs/propostas/emissao-fiscal-onde-mora-o-certificado.md', 'e o marco 8, para o pagamento online.', 'e o marco 8, para o pagamento online. **E se gerar\n   a do cartão**, crédito ou débito, que também cai na conta do lojista (ADR-091, emenda da R-23)? **E se\n   comandar o estorno**, com o dinheiro saindo da conta dele?');
troca('docs/propostas/pronto-para-vender.md', 'O Pix cai na conta do lojista, e a', 'O Pix e o cartão caem na conta do lojista, e a');

// o cabeçalho do razão
troca('docs/dividas.md', '. Este arquivo é', ', e na R-23, sobre `' + commit + '` mais as emendas de ' + data + ' às ADRs 030 e 091. Este arquivo é');

grava();
console.log(`ok: ${Object.keys(saida).length} arquivos, ${trocas} trocas; nenhuma linha no razão`);
