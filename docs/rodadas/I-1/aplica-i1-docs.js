// I-1 v3 — roda da raiz do repositório, depois do commit de código:
//   node i1/aplica-i1-docs.js DD/MM/AAAA <commit-de-partida> <commit-de-codigo>
// As emendas das ADRs 089 e 050, o índice, o comentário do redocly.yaml, o CLAUDE.md, o README e o
// como-subir-local, e o razão: a dívida sem gatilho do contrato do identity marcada paga, a linha 24
// passada de "Não" para "Sim", e o cabeçalho. Nenhuma conta do razão muda.
// Cada troca casa uma vez só, ou nada é escrito.
const fs = require('fs');
const [data, commit, codigo] = process.argv.slice(2);
if (!/^\d{2}\/\d{2}\/\d{4}$/.test(data || '')) throw new Error('passe a data do `date +%d/%m/%Y`');
if (!/^[0-9a-f]{7,40}$/.test(commit || '')) throw new Error('passe o commit de partida');
if (!/^[0-9a-f]{7,40}$/.test(codigo || '')) throw new Error('passe o commit de código');
const dir = 'docs/architecture/decisions';
const achar = (pref) => {
  const l = fs.readdirSync(dir).filter((f) => f.startsWith(pref));
  if (l.length !== 1) throw new Error(pref + ': ' + l.length);
  return dir + '/' + l[0];
};
const a089 = achar('ADR-089-');
const a050 = achar('ADR-050-');

const emenda089 =
  '\n## Emenda de ' + data + ', I-1 — o `identity` declara as recusas\n\n' +
  'O item 5 da Decisão diz que *"O `identity` não declara as recusas das rotas dele"*. Desde a I-1,\n' +
  'as três rotas do `identity` que recusam declaram as recusas no contrato — o código de verificação\n' +
  'e o cadastro, 400; o login, 400 e 401 —, e o `ContratoDeErrosIT` dele prova as duas direções, como\n' +
  'o do `catalog` e o do `merchant` (ADR-053). O JWKS não recusa nada, e não declara nada. O corpo\n' +
  'fica como está.\n' +
  '\n' +
  '**A chave vem junto.** A ADR-053 §1 desliga a resposta genérica do springdoc —\n' +
  '`springdoc.override-with-generic-response: false` — *"nos dois serviços, com o motivo no YAML"*, e\n' +
  'a declaração na rota depende dela: ligada, um `@ResponseStatus` posto num tratador penduraria a\n' +
  'resposta em todas as operações. O `identity` passa a ter a chave, com o mesmo motivo no YAML.\n' +
  '\n' +
  '**A linha 29 do razão não dispara.** Ela espera, pela ADR-053:151, *"O primeiro serviço **sem** rota\n' +
  'autenticada, ou com um esquema de erro diferente — o `conversation`, que recebe webhook com\n' +
  'assinatura no corpo e não token"*. O `identity` já era um serviço sem rota autenticada quando a\n' +
  'ADR-053 foi escrita — o `CadastroController` é de 14/09/2026, e ela de 06/10/2026 —, e a I-1 mostra\n' +
  'que a pergunta dele é a mesma dos outros dois: as recusas são códigos de status, declaradas na rota\n' +
  'e provadas pelo teste. O que a ADR-053 não responde — a recusa de um webhook com assinatura no\n' +
  'corpo — continua esperando o `conversation`.\n';

const emenda050 =
  '\n## Emenda de ' + data + ', I-1 — o `identity` abre a documentação\n\n' +
  'O §1 deixou o `identity` de fora, *"e o motivo é método, não escopo"*: a cadeia de filtros dele era\n' +
  'diferente, e ninguém a tinha aberto. A I-1 abriu o `SecurityConfig` do `identity` para trocar um\n' +
  'comentário que a ADR-089 tinha tornado falso, e, como o §1 manda, a propriedade veio na mesma\n' +
  'passada: `delivery.docs.abertas`, `false` por padrão, com o par de testes do `merchant` — aberta\n' +
  'responde 200 com `openapi`, fechada responde 401. A página do `identity` fica na 8081, publicada em\n' +
  '`127.0.0.1` no compose. O gateway continua sem rota para a documentação.\n';

const trocas = {
  [a089]: [
    ['- **Status:** aceita\n', '- **Status:** aceita · **emendada em ' + data + '**: o `identity` declara as recusas (I-1)\n'],
  ],
  [a050]: [
    ['- **Estado:** aceita\n', '- **Estado:** aceita · **emendada em ' + data + '**: o `identity` abre a documentação (I-1)\n'],
  ],
  [dir + '/README.md']: [
    ['| 050 | A documentação viva, e só no seu computador | ✅ aceita |',
     '| 050 | A documentação viva, e só no seu computador | ✅ aceita · **emendada** (' + data + ': o `identity` abre a documentação — I-1) |'],
    ['| 089 | O 400 da forma é um `ProblemDetail`: frase para gente, e os campos à parte | ✅ aceita |',
     '| 089 | O 400 da forma é um `ProblemDetail`: frase para gente, e os campos à parte | ✅ aceita · **emendada** (' + data + ': o `identity` declara as recusas — I-1) |'],
  ],
  ['redocly.yaml']: [
    ['  # O identity é anterior à ADR-053 e não declara as recusas das quatro rotas\n' +
     '  # públicas — e o JWKS não tem recusa nenhuma a declarar. Fica como aviso, e a\n' +
     '  # dívida está no `docs/dividas.md`, em "Dívidas sem gatilho escrito".\n',
     '  # O JWKS do identity não recusa nada — é público, e só responde 200 —, e não tem\n' +
     '  # 4xx a declarar. As outras três rotas do identity declaram as recusas delas desde\n' +
     '  # a I-1 (ADR-053). Fica como aviso por causa do JWKS.\n'],
  ],
  ['CLAUDE.md']: [
    ['`override-with-generic-response: false`, que é como os dois serviços estão,',
     '`override-with-generic-response: false`, que é como os três serviços com rota estão,'],
    ['ADR-050, hoje no `merchant` e no `catalog`.', 'ADR-050, hoje no `identity`, no `merchant` e no `catalog`.'],
  ],
  ['README.md']: [
    ['| merchant-service | `http://127.0.0.1:8082/swagger-ui.html` |\n',
     '| identity-service | `http://127.0.0.1:8081/swagger-ui.html` |\n| merchant-service | `http://127.0.0.1:8082/swagger-ui.html` |\n'],
  ],
  ['docs/como-subir-local.md']: [
    ['**A documentação só existe em dois serviços**, `merchant` (8082) e `catalog`\n(8083),',
     '**A documentação só existe em três serviços**, `identity` (8081), `merchant` (8082)\ne `catalog` (8083),'],
  ],
  ['docs/dividas.md']: [
    ['| O `identity` não declara as recusas das quatro rotas públicas — é anterior à ADR-053, e não tem `ContratoDeErrosIT`. O redocly as acusa como aviso (`operation-4xx-response`), e o JWKS não tem recusa a declarar |',
     '| O `identity` não declara as recusas das quatro rotas públicas — é anterior à ADR-053, e não tem `ContratoDeErrosIT`. O redocly as acusa como aviso (`operation-4xx-response`), e o JWKS não tem recusa a declarar. **Paga na I-1, em ' + data + '**: as três rotas que recusam as declaram, e o `ContratoDeErrosIT` do `identity` prova as duas direções. O aviso do redocly fica, pelo JWKS (ADR-089, emenda de ' + data + ') |'],
  ],
};

const saida = {};
for (const [f, lista] of Object.entries(trocas)) {
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes('\r\n')) throw new Error(f + ': CRLF');
  for (const [a, b] of lista) {
    const k = s.split(a).length - 1;
    if (k !== 1) throw new Error(`${f}: "${a.slice(0, 60)}" ocorre ${k} vez(es)`);
    s = s.replace(a, () => b);
  }
  if (f === a089) s = s.replace(/\n*$/, '\n') + emenda089;
  if (f === a050) s = s.replace(/\n*$/, '\n') + emenda050;
  saida[f] = s;
}

// o cabeçalho do razão: a linha 3 e a frase da conta citam a I-1. Nenhum número muda.
let d = saida['docs/dividas.md'];
const uma = (re, rotulo) => {
  const m = d.match(new RegExp(re.source, re.flags + 'g')) || [];
  if (m.length !== 1) throw new Error(`${rotulo}: ${m.length} ocorrência(s)`);
  return d.match(re);
};
const m3 = uma(/\. Este arquivo é/, 'fim da frase da linha 3');
d = d.replace(m3[0], () => ', e na I-1, sobre `' + commit + '` mais a emenda de ' + data + ' à ADR-089, que paga a dívida sem gatilho do contrato do `identity`. Este arquivo é');
const mc = uma(/A conta, em \d{2}\/\d{2}\/\d{4}, na [^:\n]+:/, 'a frase da conta');
d = d.replace(mc[0], () => 'A conta, em ' + data + ', na I-1:');

// a linha 24 sai da seção "Não" e entra no fim da "Sim": a I-1 abriu o SecurityConfig do identity, e a
// propriedade veio junto. O número fica; a linha não é apagada (ADR-072 §3).
const l24 = uma(/^\| 24 \| ADR-050:42 \|[^\n]*\n/m, 'a linha 24');
const naoIni = d.indexOf('\n## Não\n'), naoFim = d.indexOf('\n## ', naoIni + 1);
if (!(l24.index > naoIni && l24.index < naoFim)) throw new Error('a linha 24 não está na seção "Não"');
d = d.replace(l24[0], '');
const nova24 =
  '| 24 | ADR-050:42 | *"quem abrir o `SecurityConfig` do `identity` para qualquer outra coisa acrescenta a propriedade na mesma passada."* ' +
  '| a I-1 abriu o `SecurityConfig` do `identity` para trocar o comentário do dispatch de erro, que a ADR-089 tornou falso, e a propriedade veio junto ' +
  '**Reverifica com:** `grep -c "DELIVERY_DOCS_ABERTAS" backend/services/identity-service/src/main/resources/application.yml` — medido em ' + data + ', na I-1: `1`. ' +
  '| a I-1 (`' + codigo + '`): `delivery.docs.abertas` no `identity`, com o `DocumentacaoAbertaIT` e o `DocumentacaoFechadaIT`; ADR-050, emenda de ' + data + ' |\n';
if ((nova24.match(/\|/g) || []).length !== 6) throw new Error('a linha 24 nova não tem seis barras');
const l115 = uma(/^\| 115 \| ADR-081[^\n]*\n/m, 'a linha 115');
const simIni = d.indexOf('\n## Sim — disparou, e a dívida foi paga\n'), simFim = d.indexOf('\n## ', simIni + 1);
if (!(l115.index > simIni && l115.index < simFim)) throw new Error('a linha 115 não é a última da seção "Sim"');
if (d.slice(l115.index + l115[0].length, simFim).trim() !== '') throw new Error('há algo depois da linha 115 na seção "Sim"');
d = d.replace(l115[0], () => l115[0] + nova24);
saida['docs/dividas.md'] = d;

for (const [f, s] of Object.entries(saida)) fs.writeFileSync(f, s);
console.log('ok: emendas das ADRs 089 e 050, índice, redocly.yaml, CLAUDE.md, README, como-subir-local; o razão — a dívida sem gatilho do identity paga, a linha 24 em "Sim"; nenhuma conta muda');
