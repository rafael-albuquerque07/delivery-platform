// R-23, à mão — roda da raiz, UMA vez, antes do script: node r23/maos-r23.js
// As sete correções de texto do revisor-de-pacote (C1 a C7). Nenhuma muda a decisão do Rafael.
const fs = require('fs');
const S = 'r23/aplica-r23.mjs';
const G = 'r23/APLICAR-r23-v1-o-cartao-cai-na-conta-do-lojista.md';
const T = [
  // C1: a emenda da ADR-030 dizia que as Decisões 2 e 5 não mudam
  [S, 'até ela, a plataforma só registra. As Decisões 1 a 6 não mudam, e o registro continua nascendo completo no marco 4.\n',
    `até ela, a plataforma só registra. **Nas Decisões 2 e 5**, o *"o sistema comanda, o provedor executa"* e o *"a execução, no
marco 8"* passam a depender dessa decisão. As Decisões 1, 3, 4 e 6 não mudam, e o registro continua nascendo completo no marco 4.
`],
  // C2: na tabela do pagamento.md §5, registrar é a regra, e estornar é a exceção
  [S, '| na conta dele, ou na mão do entregador |', '| na conta dele, no caixa da loja ou na mão do entregador |'],
  [S, '| Quem devolve | o PSP, comandado daqui, **se o marco 8 o decidir** (ADR-030, emenda da R-23) |', '| Quem devolve | o comerciante, por fora; ou o PSP, comandado daqui, **só se o marco 8 o decidir** (ADR-030, emenda da R-23) |'],
  [S, '| O que o sistema faz | **estorna** e registra; se não puder comandar, só **registra que é devido** |', '| O que o sistema faz | **registra que é devido**; se puder comandar, também **estorna** |'],
  // C2 e C3: quatro frases que davam o estorno como certo
  [S, "\n// a armadilha\n", `
troca(PG, '| Quando termina | confirmação do PSP |', '| Quando termina | alguém marca como paga; no estorno, a confirmação do PSP |');
troca(PG, 'e o único com estorno de verdade | 8 |', 'e o único que pode ter estorno, se o marco 8 o decidir (§5) | 8 |');
troca(PG, 'Cartão, cobrança antecipada e estorno real\\n  crescem aqui sem tocar no pedido', 'Cartão, cobrança antecipada e, se o marco 8\\n  o decidir (§5), o estorno crescem aqui sem tocar no pedido');
troca('docs/dominio/pedido.md', '\`ESTORNO_PSP\` entra no marco 8.', '\`ESTORNO_PSP\` é\\ndo marco 8, se ele decidir que o sistema comanda o estorno (ADR-030, emenda da R-23).');

// a armadilha
`],
  // C4: a armadilha do CLAUDE.md, com a ressalva
  [S, 'a plataforma não custodia nenhum dos dois (ADR-091). No marco 4', 'a plataforma não custodia nenhum dos dois (ADR-091) e só registra, até um advogado ler o art. 22; se o sistema comanda o estorno, o marco 8 decide. No marco 4'],
  // C5: as palavras são do Rafael
  [S, '**Vale também a outra metade dela:** a plataforma só registra, até um advogado ler o art. 22 da LC 214/2025. Criar',
    '**Vale também a outra metade dela, nas palavras do Rafael:** *"A plataforma só registra, até um advogado ler o art. 22."* É o da\nLC 214/2025. Criar'],
  // C6: decisão adiada sem gatilho
  [S, 'fica sem caso que o use, e a rodada que\nconstruir a \\`Liquidacao\\` decide se ele nasce.', 'fica sem caso que o use.'],
  // C7: o advogado também responde pelo estorno
  [S, 'na conta do lojista (ADR-091, emenda da R-23)?', 'na conta do lojista (ADR-091, emenda da R-23)? **E se\\n   comandar o estorno**, com o dinheiro saindo da conta dele?'],
  // o pacote
  [G, 'ok: 8 arquivos, 12 trocas;', 'ok: 9 arquivos, 16 trocas;'],
  [G, '| `pagamento.md` §5 | a tabela dos dois dinheiros, e a citação sobre o estorno |', '| `pagamento.md` §5, §6 e o fim; `pedido.md` | a tabela dos dois dinheiros, a citação, e as frases que davam o estorno como certo |'],
];
const O = {};
for (const [p, a, b] of T) {
  O[p] ??= fs.readFileSync(p, 'utf8');
  const n = O[p].split(a).length - 1;
  if (n !== 1) throw new Error(`${p}: casou ${n} — ${a.slice(0, 70)}`);
  O[p] = O[p].replace(a, () => b);
}
for (const p in O) fs.writeFileSync(p, O[p]);
console.log(`ok, maos: ${T.length} trocas em ${Object.keys(O).length} arquivos do pacote`);
