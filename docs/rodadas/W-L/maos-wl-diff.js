// W-L — o que o revisor-de-diff achou, depois do aplica-wl.mjs. Só texto: um comentário e quatro trechos de docs.
const fs = require('node:fs');
const AD = 'docs/architecture/decisions/';
const T = [
  ['frontend/src/painel/BlocosDoCadastro.tsx', '        // Só aí o servidor muda o mínimo e o desconto (ADR-092, Decisão 4).\n',
    '        // Com as mesmas modalidades, o mínimo não muda; o desconto só zera em loja sem retirada,\n        // onde não vale nada (ADR-092, Decisão 4).\n'],
  [AD + 'ADR-082-a-segunda-tela-da-configurar-loja-e-o-zero-que-nao-e-ausencia.md', `quando uma modalidade entra ou sai**, porque é só aí que o servidor os
  muda. É também só aí que se perde o que estiver digitado e não salvo nesses dois. A tela avisa, antes de salvar, o que sai
  e o que entra.`, `quando uma modalidade entra ou sai**, e é só aí que se perde o que
  estiver digitado e não salvo nesses dois. A tela avisa, antes de salvar, o que sai e o que entra. **Um caso fica sem
  releitura:** numa loja sem retirada que tenha desconto gravado, salvar só o tipo ou a forma de pagar também o zera no
  servidor, e a tela mostra o valor antigo até ser reaberta.`],
  [AD + 'ADR-092-a-loja-corrige-o-que-o-cadastro-gravou.md', 'quando uma modalidade entra ou sai — o caso em que as Consequências pedem a releitura, porque só aí o servidor os muda.',
    'quando uma modalidade entra ou sai, e não a cada gravação, como as Consequências diziam. O caso que fica sem releitura está\nna emenda da ADR-082.'],
  [AD + 'ADR-090-o-que-se-cadastra-se-corrige.md', `**Trocar a senha com a sessão aberta continua** como a Decisão 5 a deixou, antes do primeiro
lojista.`, `**Trocar a senha com a sessão
aberta continua** como a Decisão 5 a deixou, antes do primeiro lojista.`],
  [AD + 'README.md', 'o olho da senha veio com a W-L — W-L)', 'o olho da senha veio com as telas da loja — W-L)'],
];
const saida = T.map(([p, a, b]) => {
  const x = fs.readFileSync(p, 'utf8');
  if (x.split(a).length !== 2) throw new Error('não casa uma vez: ' + p);
  return [p, x.replace(a, () => b)];
});
for (const [p, x] of saida) fs.writeFileSync(p, x);
console.log('ok, maos-diff: ' + saida.length + ' textos');
