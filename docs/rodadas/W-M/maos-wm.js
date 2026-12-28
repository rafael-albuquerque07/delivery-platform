// W-M, à mão — roda da raiz, UMA vez, antes do primeiro passo: node wm/maos-wm.js
// O pedido do Rafael para a ADR-094, as três respostas dele de 28/12/2026 (B1, B2 e C3 do
// revisor-de-pacote, com um teste novo) e as correções de texto (C1, C2, C5, C7 e D1).
const fs = require('fs');
const S = 'wm/aplica-wm.mjs';
const G = 'wm/APLICAR-wm-v1-as-telas-do-cardapio-e-o-meio-a-meio.md';
const V = 'wm/novos/frontend/src/painel/MeioAMeioDaSecao.tsx';
const E = 'wm/novos/frontend/src/painel/MeioAMeioDaSecao.test.tsx';
const T = [
  // B1: publicar ou tirar do ar também muda quais combinam
  [V, `  const [geracao, definirGeracao] = useState(0);
`, `  const [geracao, definirGeracao] = useState(0);
  // E publicar ou tirar do ar também: só o que está no cardápio conta.
  const noCardapio = produtos.filter((p) => p.publicacao === 'ATIVO').map((p) => p.id);
`],
  [V, `      <QuaisCombinam key={geracao} estabelecimentoId={estabelecimentoId} secaoId={secao.id} />
`, `      <QuaisCombinam
        key={[geracao, ...noCardapio].join(' ')}
        estabelecimentoId={estabelecimentoId}
        secaoId={secao.id}
      />
`],
  // B2: a borda pelo maior preço (E-14)
  [V, `              adicional soma inteiro, uma vez.
`, `              adicional soma inteiro, uma vez. A borda, se tiver dois preços, soma o maior.
`],
  // C3: o sabor tirado da mistura não conta
  [V, `        Para vender meio a meio, a seção precisa de pelo menos dois sabores no cardápio.
`, `        Para vender meio a meio, a seção precisa de pelo menos dois sabores no cardápio que entrem
        na mistura.
`],
  [V, 'Todos os sabores do cardápio combinam entre si.', 'Todos os sabores que entram na mistura combinam entre si.'],
  // o teste do B1
  [E, 'let recusa: ErroDaApi | null;\n', 'let recusa: ErroDaApi | null;\nlet publicacaoDoCamarao: string;\n'],
  [E, '  recusa = null;\n', "  recusa = null;\n  publicacaoDoCamarao = 'ATIVO';\n"],
  [E, "    if (rota === '/categorias') return", `    if (opcoes?.metodo === 'DELETE') {
      return Promise.resolve({ ...sabor('b', 'Camarão'), estadoDePublicacao: 'INATIVO' });
    }
    if (rota === '/categorias') return`],
  [E, "      conteudo: [sabor('a', 'Calabresa'), sabor('b', 'Camarão')],\n", `      conteudo: [
        sabor('a', 'Calabresa'),
        { ...sabor('b', 'Camarão'), estadoDePublicacao: publicacaoDoCamarao },
      ],
`],
  [E, '<CardapioPorSecao estabelecimentoId="p1" podePublicar={podeAlterar} />', '<CardapioPorSecao estabelecimentoId="p1" podePublicar={podeAlterar} podeTirarDoAr />'],
  [E, `    expect(caixa('Camarão')).toBeChecked();
  });
`, `    expect(caixa('Camarão')).toBeChecked();
  });

  it('10 · publicar ou tirar do ar com o painel aberto refaz a conta de quais combinam', async () => {
    const osDois = conjuntos;
    const soUm = [{ sabores: [{ produtoId: 'a', nome: 'Calabresa' }], escolhas: [] }];
    secao = { ...secao, meioAMeio: 'MEDIA' };
    publicacaoDoCamarao = 'RASCUNHO';
    conjuntos = soUm;
    montar();
    await clicar('Meio a meio de Pizzas');
    expect(await screen.findByText(/pelo menos dois sabores/)).toBeInTheDocument();

    conjuntos = osDois;
    await clicar('Publicar');
    expect(await screen.findByText(/combinam entre si/)).toBeInTheDocument();

    conjuntos = soUm;
    const camarao = screen
      .getAllByRole('listitem')
      .find((li) => li.textContent.includes('Camarão'));
    await userEvent.click(within(camarao!).getByRole('button', { name: 'Tirar do ar' }));
    expect(await screen.findByText(/pelo menos dois sabores/)).toBeInTheDocument();
  });
`],
  // os documentos: o pedido do Rafael, e C1, C2 e C7
  [S, "// o front\nconst PF", `troca(acha('094'), '**Conta o preço, e não a disponibilidade** (escolha da rodada)', '**Conta o preço, e não a disponibilidade** (confirmado pelo Rafael, 28/12/2026)');

// o front
const PF`],
  [S, "troca(PF, '| A exceção do produto no ar vale só para o grupo |'", `troca(PF, 'a tela diz *"Para mudar os\\ngrupos, tire o produto do ar."*', 'a tela diz *"Para criar um\\ngrupo novo, tire o produto do ar."*');
troca(PF, '| a tela da edição, e a rota de remover e de reordenar |', '| a rota de remover e de reordenar |');
troca(PF, '| A exceção do produto no ar vale só para o grupo |'`],
  [S, 'como o §6 faz com o produto publicado.', 'como a ADR-079 (§2) faz com o produto publicado.'],
  // o pacote: as contagens, a M7 e o §9
  [G, '17 casos vermelhos, em três arquivos.**', '18 casos vermelhos, em três arquivos.**'],
  [G, '**8 dos 9**', '**9 dos 10**'],
  [G, 'com 16 testes a mais** — 253, se a\nE-12 e a E-13 deixaram 237.', 'com 17 testes a mais** — de 238 a 255.'],
  [G, '| `MeioAMeioDaSecao`, o 7 |\n', "| `MeioAMeioDaSecao`, o 7 |\n| M7 | `MeioAMeioDaSecao.tsx` | a `key` volta a ser só `geracao` | `MeioAMeioDaSecao`, o 10 |\n"],
  [G, 'As seis já caíram assim no clone.', 'As seis primeiras já caíram assim no clone; a M7 nasceu com o `maos-wm.js`.'],
  [G, '10 arquivos, 30 trocas;', '10 arquivos, 33 trocas;'],
  [G, 'up -d --no-deps --wait', 'up -d --no-deps --force-recreate --wait'],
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
