// R-26 v3 — roda da raiz do repositório, em dois passos:
//   node r26/aplica-r26.mjs testes
//   node r26/aplica-r26.mjs docs DD/MM/AAAA <commit-dos-testes>
// E um terceiro, para quem mudar a coluna exercida depois, como a N-2: reconta e escreve o Estado dos marcos 1 e 2, e nada mais:
//   node docs/rodadas/R-26/aplica-r26.mjs estado
// Cada troca casa uma vez só, e nada é escrito antes de todas casarem.
import fs from 'node:fs';
const [passo, data, commit] = process.argv.slice(2);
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
const grava = (rotulo) => {
  for (const [p, t] of Object.entries(saida)) fs.writeFileSync(p, t);
  console.log(`ok, ${rotulo}: ${Object.keys(saida).length} arquivos, ${trocas} trocas`);
};

const M1 = 'docs/marcos/marco-1.md';
const M2 = 'docs/marcos/marco-2.md';
// ── o Estado das duas, contado da tabela ────────────────────────────────────────────────────────
const estado = (p) => {
  const t = ler(p).split('\n').filter((l) => /^\| \d\.\d[a-z] \| /.test(l));
  const conta = t.filter((l) => !l.includes('fora da conta')).map((l) => l.replace(/ \|$/, '').split(' | '));
  if (conta.some((x) => x.length !== 6)) throw new Error(p + ': linha que conta sem seis colunas');
  const teste = (x) => (x[4].startsWith('—') ? 0 : x[4].startsWith('em parte') ? 1 : 2);
  const exerc = (x) => (x[5].startsWith('—') ? 0 : x[5].includes('em parte') ? 1 : 2);
  const cheia = conta.filter((x) => x[2] !== '—' && x[3] !== '—' && teste(x) && exerc(x));
  const parte = cheia.filter((x) => teste(x) === 1 || exerc(x) === 1);
  const falta = conta.filter((x) => !cheia.includes(x) || parte.includes(x)).map((x) => x[0].slice(2));
  const de = (n) => (n === 0 ? 'nenhum em parte' : `${n} em parte`);
  const cT = conta.filter((x) => teste(x)).length;
  const cE = conta.filter((x) => exerc(x)).length;
  return `**Estado:** ${conta.length} critérios contam; ${cheia.length} com as quatro colunas, ${de(parte.length)}; ${cT} com teste, ${de(conta.filter((x) => teste(x) === 1).length)}; ${cE} exercidos, ${de(conta.filter((x) => exerc(x) === 1).length)}. `
    + (falta.length ? `O marco não fecha: ${falta.length === 1 ? 'falta' : 'faltam'} ${falta.join(', ')}.` : 'Nenhum critério falta; quem declara o marco fechado é o Rafael, com a auditoria na frente.');
};
const estados = {};
const escreveEstados = () => {
  for (const p of [M1, M2]) {
    const m = ler(p).match(/\*\*Estado:\*\* [\s\S]*?(?=\n\n)/g) || [];
    if (m.length !== 1) throw new Error(p + ': Estado ' + m.length);
    estados[p] = estado(p);
    troca(p, m[0], estados[p]);
  }
};
if (passo === 'estado') {
  escreveEstados();
  grava('estado');
  for (const p of [M1, M2]) console.log(p + '\n  ' + estados[p]);
  process.exit(0);
}

// ── os testes da recusa por permissão (2.1c) ────────────────────────────────────────────────────
if (passo === 'testes') {
  const P = 'frontend/src/painel/';
  const GENERICO = "'sem acesso a este estabelecimento'";
  troca(P + 'ConvidarParaEquipe.test.tsx', "  it('a recusa sai quando um campo muda', async () => {", `  it('2.1c · no 403, diz que falta permissão, e não o texto genérico do servidor', async () => {
    chamarFalso.mockRejectedValue(new ErroDaApi(403, ${GENERICO}));

    montar();
    await preencherEEnviar();

    expect((await screen.findByRole('alert')).textContent).toBe(
      'Você não tem permissão para convidar nesta loja.',
    );
  });

  it('a recusa sai quando um campo muda', async () => {`);
  troca(P + 'NovoProduto.test.tsx', "  it('C14 · a loja sem seção não é um beco", `  it('2.1c · no 403, diz que falta permissão, e o que foi digitado não se perde', async () => {
    servidor([PIZZAS], () =>
      Promise.reject(new ErroDaApi(403, ${GENERICO})),
    );

    montar();
    await preencher();
    await userEvent.click(screen.getByRole('button', { name: 'Criar produto' }));

    expect((await screen.findByRole('alert')).textContent).toBe(
      'Você não tem permissão para criar produto nesta loja.',
    );
    expect(screen.getByLabelText('Nome')).toHaveValue('Coca-Cola lata');
  });

  it('C14 · a loja sem seção não é um beco`);
  const C = P + 'CardapioPorSecao.test.tsx';
  troca(C, "  it('D17 · o produto publicado não tem botão", `  it('2.1c · no 403 ao criar a seção, diz que falta permissão', async () => {
    servidor([PIZZAS], []);
    montarComEscrita();
    await userEvent.type(await screen.findByLabelText('Nova seção'), 'Bebidas');
    chamarFalso.mockRejectedValue(new ErroDaApi(403, ${GENERICO}));
    await userEvent.click(screen.getByRole('button', { name: 'Criar seção' }));

    expect(
      await screen.findByText('Você não tem permissão para criar seção nesta loja.'),
    ).toBeInTheDocument();
    expect(screen.queryByText(${GENERICO})).toBeNull();
  });

  it('2.1c · no 403 ao publicar, diz que falta permissão, ao lado do produto', async () => {
    servidor(
      [PIZZAS],
      [produto('1', 'Margherita', 's-piz', 0, { estadoDePublicacao: 'RASCUNHO', vendavel: false })],
      () => Promise.reject(new ErroDaApi(403, ${GENERICO})),
    );

    montarComEscrita();
    const linha = (await screen.findByText('Margherita')).closest('li') as HTMLElement;
    await userEvent.click(within(linha).getByRole('button', { name: 'Publicar' }));

    expect((await within(linha).findByRole('alert')).textContent).toBe(
      'Você não tem permissão para publicar nesta loja.',
    );
  });

  it('D17 · o produto publicado não tem botão`);
  grava('testes');
  process.exit(0);
}
if (passo !== 'docs') throw new Error('o passo é "testes", "docs" ou "estado"');

// ── os documentos ───────────────────────────────────────────────────────────────────────────────
if (!/^\d{2}\/\d{2}\/\d{4}$/.test(data || '')) throw new Error('passe a data do `date +%d/%m/%Y`');
if (!/^[0-9a-f]{7,40}$/.test(commit || '')) throw new Error('passe o commit dos testes');
if (!fs.readFileSync('frontend/src/painel/NovoProduto.test.tsx', 'utf8').includes('2.1c · no 403')) throw new Error('rode o passo dos testes antes');
const AD = 'docs/architecture/decisions/';
const IDX = AD + 'README.md';
const PRD = 'docs/PRD.md';
const linhaDe = (p, c) => {
  const l = ler(p).split('\n').filter((x) => x.startsWith(`| ${c} | `));
  if (l.length !== 1) throw new Error(`${p}, ${c}: ${l.length}`);
  return l[0];
};
const emenda = (n, titulo, corpo) => {
  const f = fs.readdirSync(AD).filter((x) => x.startsWith(`ADR-${n}-`));
  if (f.length !== 1) throw new Error(`ADR-${n}: ${f.length} arquivos`);
  const p = AD + f[0];
  const s = ler(p).split('\n').filter((x) => /^(- )?\*\*Status:\*\* /.test(x));
  if (s.length !== 1) throw new Error('Status da ' + n + ': ' + s.length);
  troca(p, s[0] + '\n', s[0] + ' · **emendada em ' + data + '**: ' + titulo + ' (R-26)\n');
  saida[p] = saida[p].replace(/\n*$/, '\n') + '\n## Emenda de ' + data + ', R-26 — ' + titulo + '\n\n' + corpo;
  trocas += 1;
  troca(IDX, linhaDe(IDX, n), linhaDe(IDX, n).replace(/ \|$/, ` · **emendada** (${data}: ${titulo} — R-26) |`));
};
/** Troca células de uma linha da tabela do marco, sem tocar na última: a coluna exercida é da N-2. */
const celulas = (p, c, muda) => {
  const l = linhaDe(p, c);
  const x = l.split(' | ');
  if (x.length !== 6) throw new Error(`${p}, ${c}: ${x.length} colunas`);
  const ultima = x[5];
  muda(x);
  if (x[5] !== ultima) throw new Error(c + ': a coluna exercida não é desta rodada');
  troca(p, l, x.join(' | '));
};

// ── o marco 1 ───────────────────────────────────────────────────────────────────────────────────
const MINIMO = 'Pedido mínimo por modalidade, com zero valendo como "sem mínimo"; o que ele conta e a recusa são da H4.5';
troca(PRD, '- Pedido mínimo por modalidade, sobre o valor dos itens — sem a taxa de entrega —, com zero valendo como "sem mínimo"\n', `- ${MINIMO}\n`);
celulas(M1, '1.2h', (x) => {
  if (!x[4].startsWith('em parte: `PedidoMinimoEDescontoIT`')) throw new Error('a 1.2h mudou');
  x[1] = MINIMO;
  x[4] = x[4].slice('em parte: '.length).split('. A metade *"sobre o valor dos itens')[0];
  if (x[4].includes('metade') || !x[4].endsWith('(M17)"')) throw new Error('a 1.2h não cortou onde devia');
});
celulas(M1, '2.1a', (x) => {
  if (!x[4].startsWith('em parte: `ConviteIT`')) throw new Error('a 2.1a mudou');
  x[4] = x[4].slice('em parte: '.length).split('. O ver apenas aquela loja é a 2.2d')[0]
    + '; e o ver apenas aquela loja: `MinhasLojasControllerIT` — "a pessoa A não vê a loja da pessoa B"';
});
celulas(M1, '2.1c', (x) => {
  if (!x[4].startsWith('em parte: `ConvidarIT`')) throw new Error('a 2.1c mudou');
  x[4] = x[4].split('. `ConvidarParaEquipe`, `NovoProduto`')[0]
    + '; `ConvidarParaEquipe.test.tsx` — "2.1c · no 403, diz que falta permissão, e não o texto genérico do servidor"; `NovoProduto.test.tsx` — "2.1c · no 403, diz que falta permissão, e o que foi digitado não se perde"; `CardapioPorSecao.test.tsx` — "2.1c · no 403 ao criar a seção, diz que falta permissão" e "2.1c · no 403 ao publicar, diz que falta permissão, ao lado do produto". Falta teste da recusa ao tirar do ar, no `CardapioPorSecao` e no `ProdutoAberto`; nas outras escritas do `ProdutoAberto`; no `FormulariosDeCorrigir`; no `BlocosDoCadastro`; nas gravações da `ConfiguracaoDaLoja`; na do meio a meio da seção (`MeioAMeioDaSecao`); e ao abrir o `CardapioPorSecao`, o `ProdutoAberto` e o `HorarioDaSemana`. E o `NovoProduto`, sem a permissão de ver o cardápio, mostra a frase genérica (R-26)';
  if (x[4].includes('sem teste que o exerça')) throw new Error('a 2.1c não cortou onde devia');
});
celulas(M1, '2.2d', (x) => {
  if (x[3] !== '—') throw new Error('a 2.2d já tem tela');
  x[3] = 'todas as de `/painel/lojas/{id}`, sob a `LojaDoPainel`';
  x[4] += '; `PainelPage.test.tsx` — "C13 · loja de outra pessoa: o 403 vira recusa genérica, sem dizer se a loja existe"';
});
// ── o marco 2 ───────────────────────────────────────────────────────────────────────────────────
celulas(M2, '3.2b', (x) => {
  if (x[3] !== '—') throw new Error('a 3.2b já tem tela');
  x[3] = '`ListaDeProdutos` e `ProdutoAberto`, que mostram o estado que voltou';
});
// ── o Estado das duas ───────────────────────────────────────────────────────────────────────────
escreveEstados();

// ── o README ────────────────────────────────────────────────────────────────────────────────────
const R = 'README.md';
const bloco = ler(R).match(/\*\*Estado: 19\/10\/2026, em `5208ae6`\.\*\*[\s\S]*?(?=\n\nO `identity` cadastra)/g) || [];
if (bloco.length !== 1) throw new Error('README, o Estado: ' + bloco.length);
troca(R, bloco[0], `**Estado: ${data}, em \`${commit}\`.** O \`PRD.md\` §10 define cada marco por uma coluna, *"o comerciante
consegue"*, e a conta se faz critério por critério, com rota, tela, teste e uma pessoa que viu funcionar. As tabelas
estão em [\`docs/marcos/\`](docs/marcos), e o que a pessoa viu, em
[\`docs/operacao/passagem-humana.md\`](docs/operacao/passagem-humana.md).

- **Marco 1, *cadastrar a loja e o time*:** [a tabela](docs/marcos/marco-1.md) diz o que falta.
- **Marco 2, *publicar o cardápio e marcar o que acabou*:** [a tabela](docs/marcos/marco-2.md) diz o que falta.
- **Marco 3, *receber e acompanhar pedidos*:** começou pelas peças que o pedido vai chamar
  ([a tabela](docs/marcos/marco-3.md)). O pedido não tem código.`);
troca(R, 'O erro está nomeado na ADR-060 e no registro do marco 1.\n', `O erro está nomeado na ADR-060 e no registro do marco 1. **E até ${data} ele dizia que o marco 2 estava
*"cumprido, no navegador, em 15/10"*:** aquela passagem não deixou registro.
`);

// ── o caixa da loja: a seção certa, e o dono ────────────────────────────────────────────────────
troca('docs/dominio/liquidacao.md', 'estabelecimento, que consolidaria os dois, está no §9 e não tem dono.', 'estabelecimento, que consolidaria os dois, está no §10: é deste serviço, e vem depois do marco 6, salvo se a rodada dele decidir o contrário (ADR-096).');
troca(PRD, '`docs/dominio/liquidacao.md` §10 e não tem dono.', '`docs/dominio/liquidacao.md` §10: é do `settlement-service`, e vem depois do marco 6, salvo se a rodada dele decidir o contrário (ADR-096).');

// ── quem paga a Meta ────────────────────────────────────────────────────────────────────────────
troca(PRD, '- O plano precisa comportar esse custo com margem, ou repassá-lo de forma transparente por faixa de volume.\n', '- O plano precisa comportar esse custo com margem, ou repassá-lo de forma transparente por faixa de volume. **Quem paga a Meta, a loja direto ou a assinatura, é decisão da rodada do 7a** (Rafael, 31/12/2026; ADR-075, emenda da R-26).\n');

// ── a ADR-075: as perguntas 1 e 3 crescem ───────────────────────────────────────────────────────
emenda('075', 'o link que monta o pedido entra na pergunta 1, e quem paga a Meta na 3', `**A pergunta 1, sobre o recorte, ganha uma resposta parcial.** O Rafael decidiu em 31/12/2026 que o 7a tem duas portas, a conversa e
um link em que o cliente monta o pedido pelas fotos e o confirma na conversa. O desenho está em
\`docs/propostas/o-cardapio-por-link.md\`, §2.1. **A ADR do 7a emenda a ADR-006:** a montagem no link começa antes de haver conversa, e
a ADR-006 diz que sem conversa não há rascunho.

**A pergunta 3, sobre o custo, ganha uma metade: quem paga a Meta.** O Rafael deixou para o 7a, com estes fatos, lidos entre 29 e
31/12/2026:

| Mensagens da loja por pedido | 20 pedidos por dia | 50 pedidos por dia |
|---|---|---|
| 3 | R$ 28 por mês | R$ 123 por mês |
| 6, a estimativa do PRD §9 | R$ 91 | R$ 280 |
| 10 | R$ 175 | R$ 490 |

*A conta: 30 dias, as 1.000 primeiras mensagens do mês grátis por número, e R$ 0,035 em cada uma das outras. As grátis vêm de fonte de
terceiros (\`docs/propostas/pronto-para-vender.md\`). O PRD §9 diz R$ 360 com 6 mensagens e 50 pedidos porque conta R$ 0,04 em todas,
sem as grátis. O número de mensagens por pedido nunca foi medido.*

- a Meta [cobra as mensagens de serviço desde 01/10/2026](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/non-template-messages);
  o que o cliente escreve é grátis;
- há sistema concorrente em que [a loja paga a Meta direto](https://ajuda.cardapioweb.com/automacao/food-marketing-campanhas-via-whatsapp/integracao-oficial-com-a-meta),
  e é dessa página o preço de R$ 0,035: a tabela da Meta em reais não foi aberta;
- **falta confirmar** se a Meta aceita o cartão da loja no tipo de integração que este projeto usar.
`);

// ── a ADR-086: o que se grava desde o primeiro pedido ───────────────────────────────────────────
emenda('086', 'a fatia 4 grava desde o primeiro pedido o que as métricas vão ler', `**O que não se grava no primeiro pedido não se reconstrói depois.** A fatia 4 guarda, em cada mudança
de estado, **a hora e quem a fez**: o cliente, uma pessoa da loja, com o usuário, ou o sistema. *Decisão do Rafael, de 02/01/2027.*

Isso responde quanto cada etapa demorou. Quantos pedidos passaram pelo canal sem ninguém intervir, que é a métrica do PRD §8.1, quem
responde é a conversa. As métricas do fechamento são do marco 6.

**Não é o histórico de alteração de preço e de cadastro**, que espera o primeiro lojista pagante (razão, linha 119).
`);

// ── a proposta do cardápio por link ─────────────────────────────────────────────────────────────
const L = 'docs/propostas/o-cardapio-por-link.md';
troca(L, '- **Status:** **proposta. Não é ADR, não está no índice, não vale como decisão** — salvo as duas\n  escolhas do Rafael na §2, que a ADR do 7a lê como decididas.\n', '- **Status:** **proposta. Não é ADR, não está no índice, não vale como decisão** — salvo as\n  escolhas do Rafael na §2 e na §2.1, que a ADR do 7a lê como decididas. **A §2.1, de 31/12/2026, troca a forma da §2**\n');
troca(L, '## 3. A alternativa recusada\n', `### 2.1 · O que o Rafael trocou em 31/12/2026: o cliente monta no link e confirma na conversa

**O que o fez reabrir:** as telas de uma loja do bairro, num sistema concorrente, com o link na página dela no Instagram. O cliente
escolhe pelas fotos e fecha ali mesmo. Na forma da §2, ele veria as fotos e repetiria tudo na conversa.

**A forma nova, em três passos:**

1. **Na página**, o cliente escolhe os itens e as opções, a entrega ou a retirada, o bairro, que já mostra a taxa, e a forma de pagar.
   Sem cadastro.
2. **Ele toca em enviar**, e o WhatsApp abre com o nome da loja e **um código curto**, e nunca com os itens ou o preço. A mensagem não sai sozinha: ele
   aperta enviar.
3. **Na conversa**, o sistema lê o código, pede o endereço ou oferece o de sempre, refaz a cotação e manda o resumo com o botão de
   confirmar. O pedido continua nascendo do toque no botão (\`conversa.md\` §5).

**São duas portas para o mesmo pedido.** Quem começa na página pode perguntar na conversa sem perder a escolha, quem começa na conversa
pode abrir o link com o que já escolheu, e quem não quiser link nenhum fecha tudo na conversa. *Ter robô e link não é diferença, porque
o concorrente tem os dois. A diferença é o pedido ser um só.*

**O pedido montado e não enviado ganha um lembrete, já no 7a** (Rafael, 31/12/2026), depois de 5 minutos:

| De onde o cliente veio | O lembrete | O que custa |
|---|---|---|
| da conversa, que lhe mandou o link | uma mensagem livre, dentro da janela de 24 horas | R$ 0,035 |
| de fora, sem dizer o número | a própria página, quando ele voltar: *"continue de onde parou"* | nada |
| de fora, e deu o número com permissão | um modelo aprovado pela Meta | cerca de R$ 0,32, por fonte de terceiros |

- **O número se pede quando o primeiro item entra no pedido**, e não na abertura nem no fim (Rafael, 31/12/2026). Na abertura, quem só
  queria olhar pode desistir, e não há pedido para lembrar; no fim, perde-se quem parou no meio. *Não se achou dado que compare os três
  momentos: a medição dos montados e não enviados é que confirma ou corrige.*
- **O número é opcional, e o campo é a permissão:** *"Quer que a gente guarde seu pedido e te lembre no WhatsApp?"*, com um *"Agora
  não"* ao lado. A
  [política da Meta](https://whatsappbusiness.com/pt-pt/policy/) exige a permissão **antes** do primeiro contato, e a
  [página de preços](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) dá o lembrete de carrinho como
  exemplo de *marketing*. *A LGPD, sobre esse número, é pergunta para o advogado.*
- **Um lembrete por pedido, e nenhum com a loja fechada.** É regra de tempo. Um modelo que aprenda quem lembrar pede um histórico que só
  a loja em uso produz.

**O que a página mostra a mais:** o logo, a capa e os destaques da loja; *"fechada, abre às 18h"* desde o começo; e, na opção sem foto,
só o nome e o preço.

**Os dois riscos:**

- **o WhatsApp não abrir de dentro do Instagram.** O Rafael testou num iPhone, em 31/12/2026, e abriu; o Android não foi testado. Se não
  abrir, a página mostra o código e o número da loja;
- **o cliente montar e não enviar.** Mede-se quantos montam, quantos enviam e quantos confirmam. Se muitos pararem no meio, fechar tudo
  na página volta à mesa.

**O que a ADR do 7a resolve a mais:**

- **a ADR-006 ganha emenda:** a montagem existe antes da conversa. Ela guarda só identificadores, sem nome nem endereço, com prazo curto,
  e vira o rascunho quando a mensagem chega. O número do lembrete, se vier, é dado pessoal e tem prazo próprio (ADR-013);
- **o resumo cabe em 1.024 caracteres** na
  [mensagem com botão](https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/interactive-reply-buttons-messages);
  pedido grande pede duas mensagens;
- **o consumo no local continua fora do canal** (ADR-096, Decisão 5);
- **o código não escolhe a loja:** ela continua vindo do número de destino (\`conversa.md\`, V6), e o código de uma montagem de outra
  loja responde como inexistente;
- **a P4 e a H8.1**, que põe a forma de pagamento *"na própria conversa"*, ganham emenda, ou a razão escrita de não mudarem;
- **o \`CLAUDE.md\`, a ADR-021 e o \`premissas-do-front.md\`** dizem que não há carrinho, e mudam na mesma alteração;
- **a página passa a gravar.** A §4 só previa leitura: o limite de taxa vale também para a escrita, e a montagem pode ter um telefone;
- **a base legal do número** (ADR-013 §2), e como ele é alcançado e apagado sem um \`contatoId\` (ADR-013 §6);
- **o endereço de sempre** depende da H9.3, do marco 9;
- **o lembrete de R$ 0,32** quase consome sozinho a meta do PRD §8.1, de menos de R$ 0,35 de canal por pedido.

## 3. A alternativa recusada

> **Reaberta em parte em 31/12/2026 (§2.1).** Montar no link passa a valer. **Mandar os itens e o preço dentro da mensagem continua
> recusado:** a mensagem leva só o nome da loja e o código, e quem precifica é a cotação.
`);
troca(L, '- **O botão:** abre a conversa com o número da loja no canal. **O cuidado:** a mensagem que ele\n  preenche, se preencher, leva só o nome da loja — nunca itens, ou volta a ser a forma recusada da §3.\n', '- **O botão:** abre a conversa com o número da loja no canal. **O cuidado:** a mensagem que ele\n  preenche leva só o nome da loja e o código da montagem (§2.1) — nunca itens, ou volta a ser a forma recusada da §3.\n');

// ── a proposta dos agentes ──────────────────────────────────────────────────────────────────────
troca('docs/propostas/os-agentes-de-terceiros-e-o-canal.md', '\n## 3. Os três lugares\n', '\n' + fs.readFileSync('r26/agentes-2-2.md', 'utf8').replace(/\n*$/, '\n') + '\n## 3. Os três lugares\n');

// ── o que o texto novo deixaria velho ───────────────────────────────────────────────────────────
const AG = 'docs/propostas/os-agentes-de-terceiros-e-o-canal.md';
troca(AG, 'Tudo desta seção foi lido em 24/12/2026 e muda depressa.', 'Tudo desta seção foi lido em 24/12/2026, salvo a §2.2, de 28/12/2026, e muda depressa.');
troca(AG, 'que envia se o cliente mandar, e isso não foi exercido.', 'que envia se o cliente mandar, e isso não foi exercido. *Respondido em parte em 28/12/2026 (§2.2).*');
troca(L, 'com a forma e o momento da §2 já decididos', 'com a forma e o momento da §2 e da §2.1 já decididos');
troca('docs/dividas.md', 'com a forma e o momento da §2 já decididos', 'com a forma e o momento da §2 e da §2.1 já decididos');
troca('docs/dominio/conversa.md', '> fonte oficial antes do marco 7**.', '> fonte oficial antes do marco 7** — a ADR-075, na emenda da R-26, traz o que se leu depois.');
troca(M1, 'pelo `auditor-de-marco` na A-1; exercida,', 'pelo `auditor-de-marco` na A-1; a tela da 2.2d e os testes da 2.1a, 2.1c e 2.2d, na R-26; exercida,');
troca(M2, 'pelo `auditor-de-marco` na A-1; exercida,', 'pelo `auditor-de-marco` na A-1; a tela da 3.2b, na R-26; exercida,');

// ── o cabeçalho do razão ────────────────────────────────────────────────────────────────────────
troca('docs/dividas.md', '. Este arquivo é', ', e na R-26, sobre `' + commit + '` mais as emendas de ' + data + ' às ADRs 075 e 086. Este arquivo é');

grava('docs');
for (const p of [M1, M2]) console.log(p + '\n  ' + estados[p]);
