// W-M, à mão — roda da raiz, depois dos três passos do aplica-wm.mjs, em dois tempos:
//   node wm/maos-wm-2.js teste     (o vermelho)
//   node wm/maos-wm-2.js codigo    (o verde, e a frase da ADR-067)
// As duas respostas do Rafael de 28/12/2026 aos achados 1 e 2 do revisor-de-diff.
const fs = require('fs');
const P = 'frontend/src/painel/FormulariosDeCorrigir';
const A = 'docs/architecture/decisions/ADR-067-o-cardapio-ganha-escrita.md';
const PASSOS = {
  teste: [
    [P + '.test.tsx', /\n\}\);\n$/, `

  it('8 · as seções que não carregam dão um aviso, e o Cancelar fecha', async () => {
    const real = chamarFalso.getMockImplementation()!;
    chamarFalso.mockImplementation((caminho: string, opcoes?: Opcoes): unknown =>
      caminho.endsWith('/categorias')
        ? Promise.reject(new ErroDaApi(500, undefined))
        : real(caminho, opcoes),
    );
    montar();
    await userEvent.click(await screen.findByRole('button', { name: 'Corrigir Calabresa' }));
    expect(await screen.findByText(/Não deu para carregar as seções/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByText(/Não deu para carregar as seções/)).toBeNull();
  });
});
`],
  ],
  codigo: [
    [P + '.tsx', `    return <Aviso tom="erro">Não deu para carregar as seções do cardápio agora.</Aviso>;
`, `    return (
      <div className="my-2 flex flex-col items-start gap-3">
        <Aviso tom="erro">Não deu para carregar as seções do cardápio agora.</Aviso>
        <Botao type="button" variante="discreto" onClick={aoCancelar}>
          Cancelar
        </Botao>
      </div>
    );
`],
    [A, `isso, e a resposta está na ADR-064, emenda desta data.
`, `isso, e a resposta está na ADR-064, emenda desta data.

**O critério do §3 vale para criar, e não para corrigir:** o formulário de corrigir nasce preenchido com o que está gravado, e
recarregar perde só o que se digitou e não se salvou (confirmado pelo Rafael, 28/12/2026).
`],
  ],
};
const T = PASSOS[process.argv[2]];
if (!T) throw new Error('passe o passo: teste ou codigo');
const O = {};
for (const [p, a, b] of T) {
  O[p] ??= fs.readFileSync(p, 'utf8');
  const n = O[p].split(a).length - 1;
  if (n !== 1) throw new Error(`${p}: casou ${n}`);
  O[p] = O[p].replace(a, () => b);
}
for (const p in O) fs.writeFileSync(p, O[p]);
console.log(`ok, maos-2 ${process.argv[2]}: ${T.length} trocas em ${Object.keys(O).length} arquivos`);
