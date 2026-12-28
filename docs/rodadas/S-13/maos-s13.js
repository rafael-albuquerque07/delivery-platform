// S-13, à mão — roda da raiz, UMA vez, antes do script: node s13/maos-s13.js
// As seis respostas do Rafael de 28/12/2026 sobre como as medidas se contam (B1 a B6 do
// revisor-de-pacote), e as correções de texto dele (C1 a C4 e a frase da ADR-084).
const fs = require('fs');
const M = 's13/MEDIDAS.md';
const S = 's13/aplica-s13.mjs';
const G = 's13/APLICAR-s13-v1-cada-rodada-deixa-as-suas-medidas.md';
const T = [
  // C1: rodada de medição não tem commit próprio
  [M, 'escrita no commit dela (`aplicar-rodada.md`, passo 12). Nasceu', 'escrita no commit que traz a pasta dela (`aplicar-rodada.md`, passo 12): o da rodada ou, se ela for de\nmedição, o da que vem logo depois. Nasceu'],
  // B4: a regra mecânica
  [M, '**sim** só se for a `v1` e nenhum `maos-` tiver mudado o que o pacote faz ou diz. Um conserto de texto já é **não** |',
    '**sim** só se for a `v1` e não houver nenhum `maos-` na pasta da rodada. Qualquer `maos-` é **não**, até o de um conserto de texto |'],
  // B3: a parada
  [M, 'e quantas vezes a rodada parou à espera dele. Confirmação que veio junto do pedido não é parada |',
    'e quantas vezes a rodada parou à espera dele, com uma pergunta ou com várias juntas. Contam o comando recusado que voltou para ele rodar e as versões que pararam, se o relatório as registra. Confirmação que veio junto do pedido não é parada |'],
  // B1, B5 e C4: o registro, quem achou, e a forma de escrever
  [M, 'os que já estavam no `main` quando a rodada começou **e que nenhum relatório anterior registrava**. Para cada um: a rodada de origem, se der para saber, e quem achou — **pessoa**, revisor, teste ou quem escreve. **Zero** é resposta válida |',
    'os que já estavam no `main` quando a rodada começou **e que nada no repositório registrava**: nem relatório, nem razão, nem ADR, nem documento. Para cada um: a rodada de origem, se der para saber, e quem achou — **pessoa**, revisor, teste, pipeline, quem escreve o pacote ou quem aplica. Escreve-se o número e, entre parênteses, cada um: `2 (E-11, pessoa; —, teste)`. **Zero** é resposta válida |'],
  // C2, B2 e B6
  [M, '`—` é *não medido*. As duas últimas contas não foram reconstruídas para as rodadas de antes da S-13.\n',
    `\`—\` é *não medido*. As paradas e os defeitos que tinham passado não foram reconstruídos para as rodadas de antes da S-13.

**Defeito** é o que se comporta errado, em código, teste ou script; a frase falsa num documento em vigor; e a tela que confunde,
engana ou trava quem usa, mesmo que o código faça o que foi pedido. **Não é defeito** o caso sem teste, nem o limite aceito.

**O defeito conta na rodada que o achou**, mesmo que outra o tenha consertado e registrado antes. É o caso da N-2, que ficou aberta
enquanto outras passaram na frente: a linha dela separa os achados de 13/12/2026 dos da passagem nova, e o que aparecer nas duas
conta uma vez só, na de 13/12.

*O Rafael fechou estas contas em 28/12/2026, na S-13.*
`],
  // C3
  [M, 'passou pelo teste, pelos dois\nrevisores e pela pipeline.', 'nem teste, nem revisor, nem\npipeline o tinha apontado antes dela.'],
  // C1, no passo 12 e no relatório
  [S, "que o git ignora. Não se apaga.\n`, `    do", "que o git ignora. Não se apaga.\n    Rodada de medição não tem commit: a pasta dela entra em \\`docs/rodadas/\\` no commit da rodada que\n`, `    do"],
  [S, "que o git ignora. Não se apaga.\n`);", "que o git ignora. Não se apaga.\n    Rodada de medição não tem commit: a pasta e a linha dela entram em \\`docs/rodadas/\\` no commit da rodada que\n`);"],
  [S, '**por último, a linha que a rodada escreveu no', '**por último, a linha da rodada no'],
  // a frase da ADR-084
  [S, 'e nenhum número que dissesse se elas funcionam.', 'e nenhuma conta por rodada que mostrasse se elas funcionam.'],
  // o pacote
  [G, 'nove, dez ou onze, com a R-23, a R-24 e a N-2', 'dez, com a R-23 e a R-24'],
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
