// R-28 — os consertos do pacote, antes de o script rodar: node r28/maos-r28.js
// As quatro respostas do Rafael (02/01/2027) e os consertos de texto do revisor-de-pacote.
// Cada trecho casa uma vez só, e nada é escrito antes de todos casarem.
const fs = require('node:fs');
const S = 'r28/aplica-r28.mjs';
const A = 'r28/ADR-098-uma-regra-e-varias-portas.md';
const AP = 'r28/APLICAR-r28-v1-uma-regra-e-varias-portas.md';
const saida = {};
let n = 0;
const troca = (p, a, b) => {
  saida[p] ??= fs.readFileSync(p, 'utf8');
  const c = saida[p].split(a).length - 1;
  if (c !== 1) throw new Error(`${p}: casou ${c} — ${a.slice(0, 80)}`);
  saida[p] = saida[p].replace(a, () => b);
  n += 1;
};

// ── 1 · o que é do Rafael
troca(A, '*As quatro portas são do Rafael, de 02/01/2027, e as cinco regras também, propostas a ele e aceitas. O detalhe é da rodada.*',
  '*As quatro portas são do Rafael, de 02/01/2027. As cinco regras, o alcance delas e não construir agora foram propostos a ele, e ele os confirmou\nno mesmo dia. O detalhe é da rodada.*');

// ── 2 · o alcance: a regra 1 para toda porta, as outras para quem é de fora
troca(A, '> **Toda porta nova chama a mesma regra, com a mesma permissão. Nenhuma se constrói agora.**',
  '> **Toda porta nova chama a mesma regra, e quem é de fora age com a permissão que a loja deu. Nenhuma porta de terceiros se constrói agora.**');
troca(A, '### 2. Cinco regras\n', `### 2. Cinco regras

**A regra 1 vale para toda porta. As regras 2 a 5 valem para a porta de quem é de fora:** MCP, API e webhook de saída. A integração própria de
um marco segue a regra 1 e o documento dela: a via do entregador leva nome, telefone e endereço, e a nota pode levar o destinatário. A
conversa do cliente, que não tem permissão nenhuma (ADR-054), e a leitura pública do cardápio também ficam fora das regras 2 a 5.
`);
troca(S, 'chamam a mesma regra, com a mesma permissão (ADR-098).', 'chamam a mesma regra de negócio. Quem é de fora e age pela loja entra com a permissão que ela deu (ADR-098).');

// ── 3 · a API para sistema de gestão volta à mesa
troca(A, 'A proposta dos agentes deixou o agente do comerciante no mesmo lugar.\n',
  'A proposta dos agentes deixou o agente do comerciante no mesmo lugar. E a `o-lancamento-os-vales-o-numero-e-a-exportacao.md` dizia que uma\nAPI para sistemas de gestão não é candidata, porque o lojista manda uma planilha ao contador.\n');
troca(A, '**Esperar um comerciante pedir, como estava.**', '**Deixar a API para sistema de gestão fora de vez.** **Não escolhida pelo Rafael:** a pergunta volta no fim do marco 6. O caminho pensado\npara o contador continua sendo a exportação.\n\n**Esperar um comerciante pedir, como estava.**');
troca(S, '// ── o razão ──', `const LV = 'docs/propostas/o-lancamento-os-vales-o-numero-e-a-exportacao.md';
troca(LV, 'não há do outro lado quem a chame.', 'não há do outro lado quem a chame.\\n*Reaberta pela ADR-098: a pergunta volta no fim do marco 6, e até lá a exportação é o caminho.*');
troca(LV, 'sobre o comerciante da persona*.', 'sobre o comerciante da persona*. A ADR-098 a reabre no fim do marco 6.');
troca('docs/propostas/os-agentes-de-terceiros-e-o-canal.md', 'abre a ADR que decide se o produto vira plataforma | ADR-085; razão, linha 128 |', 'abre a ADR que decide se o produto vira plataforma; e o fim do marco 6 abre a da primeira porta | ADR-085 e ADR-098; razão, linhas 128 e 165 |');

// ── o razão ──`);

// ── 4 · quem confirma
troca(A, 'e o que mexe em preço, pedido ou dinheiro pede a confirmação de uma pessoa.',
  'e o que mexe em preço, pedido ou dinheiro pede a confirmação de\n   uma pessoa da loja com a permissão, no painel. O pedido do cliente continua a nascer do botão do canal (`conversa.md`, V3).');

// ── 5 · só texto
troca(A, 'Recurso de outra loja é 404, como no painel.', 'Loja sem acesso é 403, e recurso que não é da loja é 404, como no painel (ADR-056).');
troca(A, 'Marcar o que acabou dá o mesmo resultado pelo painel, pela conversa, pela API ou pelo MCP.', 'Cotar um pedido dá o mesmo resultado pelo painel, pela conversa, pela API ou pelo MCP.');
troca(A, '| **MCP** | um programa de IA, que lê', '| **MCP** | um programa de IA de quem é da loja, que lê');
troca(A, 'impressora, maquininha, provedor da nota, provedor do Pix, WhatsApp | desenhadas, cada uma no seu marco |', 'impressora, provedor da nota, provedor do Pix, WhatsApp | nenhuma em código; cada uma tem o seu marco |');
troca(A, 'o Pix é do marco 4, o WhatsApp é', 'o Pix na entrega é do marco 4, e o online, do 8; o WhatsApp é');
troca(A, '| encerrar e registrar o pagamento | marco 4 |', '| encerrar e registrar o pagamento | marco 4; o pedido de entrega, marco 6 (ADR-095) |');
troca(A, 'antes do marco 3 não há pedido, e antes do 6 não há venda. A porta mostraria só o cardápio.', 'antes do marco 3 não há pedido, e antes do 6 não há a leitura das vendas. A porta mostraria só o cadastro e o\ncardápio.');
troca(A, 'É a mesma pergunta que a ADR-054 deixou\naberta para o canal.', 'É vizinha da pergunta que a ADR-054 deixou\naberta para o canal, e não a mesma: lá não há pessoa do outro lado, e aqui há uma que autorizou.');
troca(A, 'Os eventos com sufixo `V1` mudam quando os nossos serviços precisam, e um terceiro que os lesse', 'Os eventos com sufixo `V1` evoluem no ritmo dos nossos serviços (ADR-027), e um terceiro que os lesse');
troca(A, 'se alguma porta se cobra à parte; e qual das\nquatro vem primeiro.', 'se alguma porta se cobra à parte; qual das\nquatro vem primeiro; e como a conexão se guarda — como mais um membro, que é o que a proposta dos agentes diz, ou como coisa própria —, com\no que acontece a ela quando quem a criou sai da loja.');
troca(AP, 'ok: 6 arquivos, 15 trocas;', 'ok: 7 arquivos, 18 trocas;');
troca(AP, '| a proposta dos agentes, §3 | o lugar 1 aponta as duas linhas do razão e a ADR-098 |', '| a proposta dos agentes, §1 e §3 | apontam as duas linhas do razão e a ADR-098 |\n| a proposta `o-lancamento-os-vales…`, §5 e §6 | a API para sistema de gestão volta à mesa no fim do marco 6 |');
troca(AP, 'A **48**, a **118** e a **121** esperam o canal, o segredo por loja e o ambiente exposto, e a ADR-098\n  só as cita.', 'A **48**, a **118** e a **121** esperam a rota interna sem portador, o segredo por loja e o ambiente exposto. A ADR-098\n  cita as duas últimas.');

for (const [p, t] of Object.entries(saida)) fs.writeFileSync(p, t);
console.log(`ok: ${Object.keys(saida).length} arquivos, ${n} trocas`);
