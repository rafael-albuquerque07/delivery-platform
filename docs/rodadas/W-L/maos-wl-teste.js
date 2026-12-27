// W-L — a instabilidade do PainelPage.test.tsx, que já havia no main: a tela desmonta antes de o dublê zerar.
// A mesma forma do HorarioDaSemana.test.tsx (medido na W-G). Só teste.
const fs = require('node:fs');
const P = 'frontend/src/paginas/PainelPage.test.tsx';
let x = fs.readFileSync(P, 'utf8');
const troca = (de, para) => {
  if (x.split(de).length !== 2) throw new Error('não casa uma vez: ' + de.slice(0, 50));
  x = x.replace(de, () => para);
};
const imp = /^import \{ ([^}]*) \} from '@testing-library\/react';$/m.exec(x);
troca(imp[0], `import { cleanup, ${imp[1]} } from '@testing-library/react';`);
troca('afterEach(() => {\n  chamarFalso.mockReset();\n});', `afterEach(() => {
  // A desmontagem antes do reset: um efeito pendente da tela que sai não pode cair no dublê já zerado.
  cleanup();
  chamarFalso.mockReset();
});`);
fs.writeFileSync(P, x);
console.log('ok, maos-teste');

// O mesmo mal no ConvitePage.test.tsx: a frase aparece antes de o aceite sair, e soltar antes disso solta nada.
const C = 'frontend/src/paginas/ConvitePage.test.tsx';
const c = fs.readFileSync(C, 'utf8');
const de = "      soltar({ estabelecimentoId: 'p1', papel: 'COLABORADOR', permissoes: [] });\n";
if (c.split(de).length !== 2) throw new Error('não casa uma vez: ' + C);
fs.writeFileSync(C, c.replace(de, () => `      // A frase aparece um instante antes de o pedido sair; soltar antes dele não soltaria nada.
      await waitFor(() => expect(aceitesPedidos()).toBe(1));
${de}`));
console.log('ok, maos-teste: o convite');
