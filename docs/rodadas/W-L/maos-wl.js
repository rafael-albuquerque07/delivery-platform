// W-L — as trocas no pacote, antes do aplica-wl.mjs. Roda da raiz: node wl/maos-wl.js
// Cada trecho casa uma vez só, e nada é escrito antes de todos casarem.
// As de 1 a 4a são as respostas do Rafael, de 27/12/2026; as "B" são só de texto, do revisor-de-pacote.
const fs = require('node:fs');
const N = 'wl/novos/frontend/src/';
const APL = 'wl/aplica-wl.mjs';
const saida = {};
let n = 0;
const ler = (p) => (saida[p] ??= fs.readFileSync(p, 'utf8'));
const troca = (p, a, b) => {
  const c = ler(p).split(a).length - 1;
  if (c !== 1) throw new Error(`${p}: casou ${c} — ${a.slice(0, 70)}`);
  saida[p] = saida[p].replace(a, () => b);
  n += 1;
};
const cod = JSON.parse(fs.readFileSync('wl/codigo.json', 'utf8'));
const noPara = (fim, a, b) => {
  const t = cod.trocas.codigo.filter((x) => x.arquivo.endsWith(fim) && x.para.includes(a));
  if (t.length !== 1 || t[0].para.split(a).length !== 2) throw new Error(`codigo.json, ${fim}: ${t.length}`);
  t[0].para = t[0].para.replace(a, () => b);
  n += 1;
};
const nova = (lista, arquivo, de, para) => {
  if (fs.readFileSync(arquivo, 'utf8').split(de).length !== 2) throw new Error('não casa: ' + de.slice(0, 60));
  cod.trocas[lista].push({ arquivo, de, para });
  n += 1;
};

// ── 1 · a senha se esconde ao enviar
const CS = N + 'componentes/CampoDeSenha.tsx';
troca(CS, "import { useState, type ComponentProps } from 'react';", "import { useEffect, useRef, useState, type ComponentProps } from 'react';");
troca(CS, ' * **Nasce escondida, e a escolha não é guardada:** sair da tela e voltar esconde de novo.\n',
  ' * **Nasce escondida, e a escolha não é guardada:** sair da tela e voltar esconde de novo, e enviar o\n * formulário também. O campo ouve o `submit` do formulário em que está, e quem o usa não faz nada. Não é\n * uma `key`: remontar o campo tiraria o foco dele.\n');
troca(CS, '  const [visivel, definirVisivel] = useState(false);\n', `  const [visivel, definirVisivel] = useState(false);
  const olho = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const formulario = olho.current?.form;
    const esconder = () => definirVisivel(false);
    formulario?.addEventListener('submit', esconder);
    return () => formulario?.removeEventListener('submit', esconder);
  }, []);

`);
troca(CS, '        <button\n          type="button"', '        <button\n          ref={olho}\n          type="button"');
troca(N + 'componentes/CampoDeSenha.test.tsx', "    vi.unstubAllGlobals();\n  });\n", `    vi.unstubAllGlobals();
  });

  it('5 · mostrada, a senha se esconde ao enviar, sem perder o que foi digitado', async () => {
    render(
      <form onSubmit={(evento) => evento.preventDefault()}>
        <CampoDeSenha rotulo="Senha" defaultValue="pizza-boa" />
        <button type="submit">Entrar</button>
      </form>,
    );
    await userEvent.click(olho('Mostrar o que foi digitado'));
    expect(senha().type).toBe('text');

    await userEvent.type(senha(), '{Enter}');

    expect(senha().type).toBe('password');
    expect(senha().value).toBe('pizza-boa');
    expect(senha()).toHaveFocus();
  });
`);

// ── 2 · um olho só, no Edge
nova('codigo', 'frontend/src/index.css', '  @apply bg-white text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100;\n}\n',
  `  @apply bg-white text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100;
}

/* O Edge desenha o próprio olho no campo de senha. O que fica é o do CampoDeSenha. */
input[type='password']::-ms-reveal {
  display: none;
}
`);

// ── 3 · a recusa sai quando o campo muda (ADR-067 §5)
troca(N + 'painel/useGravacao.ts', '  return { enviando, recusa, salvo, gravar, mexeu: () => definirSalvo(false) };', `  /** O campo mudou: o "salvo" e a recusa deixam de valer (ADR-067 §5). */
  function mexeu() {
    definirSalvo(false);
    definirRecusa(null);
  }

  return { enviando, recusa, salvo, gravar, mexeu };`);
nova('codigo', 'frontend/src/painel/HorarioDaSemana.tsx', '    definirSalvo(false);\n    definirConfirmandoVazio(false);\n  }\n',
  '    definirSalvo(false);\n    definirRecusa(null);\n    definirConfirmandoVazio(false);\n  }\n');
nova('testes', 'frontend/src/painel/HorarioDaSemana.test.tsx', "    expect(screen.queryByText('Horário salvo.')).toBeNull();\n  });\n});\n", `    expect(screen.queryByText('Horário salvo.')).toBeNull();
  });

  it('17 · a recusa sai quando uma faixa muda (ADR-067 §5)', async () => {
    servidor(SEXTA, () => Promise.reject(new ErroDaApi(400, 'faixa repetida')));
    montar();
    await screen.findByRole('button', { name: 'Salvar horário' });
    await salvar();
    await screen.findByRole('alert');

    digitar('Sexta-feira, faixa 1: fecha às', '22:30');

    expect(screen.queryByRole('alert')).toBeNull();
  });
});
`);

// ── 4a · relê só quando uma modalidade entra ou sai
troca(N + 'painel/BlocosDoCadastro.tsx', '        aoSalvar();\n', '        // Só aí o servidor muda o mínimo e o desconto (ADR-092, Decisão 4).\n        if (saem.length > 0 || entram.length > 0) aoSalvar();\n');
troca(N + 'painel/BlocosDoCadastro.test.tsx', `      { fundoMaximoDeTroco: 80.5, aceitaPedidoSemTrocoDisponivel: true },
    ]);
  });
`, `      { fundoMaximoDeTroco: 80.5, aceitaPedidoSemTrocoDisponivel: true },
    ]);
  });

  it('11 · a recusa sai quando o campo muda (ADR-067 §5)', async () => {
    recusas['dados-da-loja'] = new ErroDaApi(400, 'telefone inválido');
    montar();
    await screen.findByLabelText('Nome da loja');
    await clicar('Salvar dados');
    await screen.findByRole('alert');

    digitar('Telefone da loja', '(81) 98765-0000');

    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('12 · mudar só a forma de pagar mantém o mínimo digitado, e não relê', async () => {
    montar();
    const entrega = within(
      await screen.findByRole('group', { name: 'Formas de pagar na entrega' }),
    );
    await screen.findByLabelText('Pedido mínimo na entrega');
    await screen.findByLabelText('Desconto de retirada');
    digitar('Pedido mínimo na entrega', '35');

    await userEvent.click(entrega.getByRole('checkbox', { name: 'Cartão' }));
    await clicar('Salvar modalidades');

    expect(await screen.findByText('Modalidades salvas.')).toBeInTheDocument();
    expect(campo('Pedido mínimo na entrega').value).toBe('35');
    expect(chamadas('pedido-minimo')).toHaveLength(1);
    expect(chamadas('desconto-retirada')).toHaveLength(1);
  });
`);
noPara('/ConfiguracaoDaLoja.tsx', `<h2>Salvar as modalidades relê o mínimo e o desconto</h2>
 *
 * O servidor muda os dois junto: o mínimo da modalidade que saiu, e o desconto quando a retirada
 * sai (ADR-092, Decisão 4). A \`key\` remonta os dois blocos, e o que se lia neles deixa de valer.`, `<h2>A modalidade que entra ou sai relê o mínimo e o desconto</h2>
 *
 * O servidor muda os dois junto: o mínimo da modalidade que entrou ou saiu, e o desconto quando a
 * retirada sai (ADR-092, Decisão 4). A \`key\` remonta os dois blocos, e o que estava digitado neles
 * se perde. Mudar só o tipo ou a forma de pagar não os relê, e o digitado fica.`);
troca(APL, `- **Salvar as modalidades relê o mínimo e o desconto**, que o servidor muda junto. O que estiver digitado e não salvo nesses
  dois se perde. A tela avisa, antes de salvar, o que sai e o que entra.`, `- **Salvar as modalidades relê o mínimo e o desconto quando uma modalidade entra ou sai**, porque é só aí que o servidor os
  muda. É também só aí que se perde o que estiver digitado e não salvo nesses dois. A tela avisa, antes de salvar, o que sai
  e o que entra.
- **A recusa sai da tela quando o campo muda**, como a ADR-067 §5 manda, em todos os blocos, o do horário entre eles.`);
troca(APL, `está feito: ela nasce escondida, o olho a mostra, e a escolha não é guardada. Mostrada, ela não passa pelo corretor
ortográfico do navegador.`, `está feito: ela nasce escondida, o olho a mostra, a escolha não é guardada, e enviar o formulário a esconde de novo.
Mostrada, ela não passa pelo corretor ortográfico do navegador.`);
troca(APL, `e a tela relê o mínimo e o desconto
depois das modalidades, como as Consequências pedem.`, `e a tela relê o mínimo e o desconto
quando uma modalidade entra ou sai — o caso em que as Consequências pedem a releitura, porque só aí o servidor os muda.`);

// ── B1 a B5 · só texto
troca(N + 'painel/listasDaLoja.ts', `(medido na W-E). Esta é a
 * única lista que o front escreve — e uma divergência com o domínio vira 400 com a frase do
 * corpo ilegível (ADR-089), não uma regra a mais aqui. Está no \`dividas.md\`.`, `(medido na W-E). Das listas
 * deste arquivo, é a única que a tela escreve — e uma divergência com o domínio vira 400 com a
 * frase do corpo ilegível (ADR-089), não uma regra a mais aqui. Está no \`dividas.md\`.`);
troca(APL, '// as emendas\n', `// as emendas
for (const [q, texto] of [['082', 'a seção tem nove blocos, e os rótulos, um módulo'], ['090', 'o olho da senha veio com as telas da loja'], ['092', 'as cinco rotas têm tela']]) {
  troca(acha(q), '- **Status:** aceita\\n', \`- **Status:** aceita · **emendada em \${data}**: \${texto} (W-L)\\n\`);
}
`);
troca(APL, 'esta seria a terceira cópia, e o §4 já não vale nessa parte.', `esta seria a terceira cópia, e o §4 já não vale nessa parte. **E o
bloco das modalidades mostra as duas conhecidas mesmo quando a leitura não as traz**, porque é nele que a loja volta a
aceitar uma. No pedido mínimo, o §4 vale como está.`);
troca(APL, "const c116 = celulas(116);\n", `const F4 = 'disparou e foi resolvido sem o TanStack Query nem decisão escrita |';
troca(D, F4, F4.slice(0, -2) + '. Na W-L, mais dois casos, resolvidos à mão: o nome da loja vai para a lista já lida (\`renomearLoja\`), e a modalidade que entra ou sai remonta o mínimo e o desconto (ADR-082, emenda da W-L) |');
const c116 = celulas(116);
`);
troca(APL, "const l = linhaDe(M1, '1.2i');\n", "troca(M1, 'e `PUT …/settings/modalidades` | `CadastroDeLojaPage` |', 'e `PUT …/settings/modalidades` | `CadastroDeLojaPage`, `ConfiguracaoDaLoja` |');\nconst l = linhaDe(M1, '1.2i');\n");

for (const [p, t] of Object.entries(saida)) fs.writeFileSync(p, t);
fs.writeFileSync('wl/codigo.json', JSON.stringify(cod, null, 1) + '\n');
console.log(`ok, maos: ${n} trocas em ${Object.keys(saida).length + 1} arquivos do pacote`);
