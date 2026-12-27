// E-12, à mão — roda da raiz, UMA vez, antes do primeiro passo: node e12/maos-e12.js
// Põe no pacote as três respostas do Rafael, de 27/12/2026, e as correções de texto do revisor-de-pacote.
// Cada troca casa uma vez só, e nada é escrito antes de todas casarem.
const fs = require('fs');
const saida = {};
const ler = (p) => (saida[p] ??= fs.readFileSync(p, 'utf8'));
const troca = (p, a, b) => {
  const n = ler(p).split(a).length - 1;
  if (n !== 1) throw new Error(`${p}: casou ${n} — ${a.slice(0, 80)}`);
  saida[p] = saida[p].replace(a, () => b);
};
const CAT = 'backend/services/catalog-service/src/';
const MAIN = CAT + 'main/java/com/deliveryplatform/catalog/';
const TST = CAT + 'test/java/com/deliveryplatform/catalog/';
const MER = 'backend/services/merchant-service/src/main/java/com/deliveryplatform/merchant/';
const FR = 'frontend/src/painel/';
const J = JSON.parse(fs.readFileSync('e12/codigo.json', 'utf8'));
const mais = (passo, arquivo, de, para) => {
  const n = fs.readFileSync(arquivo, 'utf8').split(de).length - 1;
  if (n !== 1) throw new Error(`${arquivo}: casou ${n} — ${de.slice(0, 80)}`);
  J.trocas[passo].push({ arquivo, de, para });
};

// 1 · a frase do 404 da seção é escrita no tratador
const t7 = J.trocas.codigo.filter((t) => t.para.includes('categoriaNaoEncontrada('));
const VELHO = '        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, excecao.getMessage());\n';
const DOC = 'A mensagem da exceção é fixa, como a\n     * do produto. A seção';
if (t7.length !== 1 || !t7[0].para.includes(DOC)) throw new Error('o tratador da seção mudou');
t7[0].de += VELHO;
t7[0].para = t7[0].para.replace(DOC, () => 'A frase é escrita aqui, e é\n     * fixa. A seção')
  + '        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND,\n'
  + '                "esta seção não existe mais no cardápio; recarregue a página");\n';

// 2 · a frase do preço zero serve a publicar e a corrigir
mais('codigo', MAIN + 'api/error/TratadorDeErros.java',
  `"» está com preço zero e não vai ao "
                    + "cardápio; ponha o preço e publique de novo";`,
  `"» está com preço zero, e o "
                    + "cardápio não aceita preço zero; ponha o preço e tente de novo";`);
for (const f of ['integration/PublicacaoDeProdutoIT.java', 'unit/ErroDoCatalogoTest.java']) {
  mais('testes', TST + f,
    `«Pizza doce» está com preço zero e não vai ao cardápio; "
                        + "ponha o preço e publique de novo"`,
    `«Pizza doce» está com preço zero, e o cardápio não aceita preço zero; "
                        + "ponha o preço e tente de novo"`);
}
mais('codigo', FR + 'CardapioPorSecao.test.tsx',
  '«Pizza doce» está com preço zero e não vai ao cardápio; ponha o preço e publique de novo',
  '«Pizza doce» está com preço zero, e o cardápio não aceita preço zero; ponha o preço e tente de novo');

// 3 · quem recebe uma permissão do cardápio recebe junto a de vê-lo
const CONV = FR + 'ConvidarParaEquipe.tsx';
mais('codigo', CONV, `const ORDEM = Object.keys(ROTULOS) as PermissaoDoConvite[];
`, `const ORDEM = Object.keys(ROTULOS) as PermissaoDoConvite[];

/** As que se exercem na lista do cardápio, que exige \`VER_PRODUTO\` (ADR-093, Decisão 4). */
const PEDEM_VER_O_CARDAPIO: readonly PermissaoDoConvite[] = [
  'CRIAR_PRODUTO',
  'ALTERAR_PRODUTO',
  'MARCAR_DISPONIBILIDADE',
  'DESATIVAR_PRODUTO',
];
`);
mais('codigo', CONV, ` * servidor (A2), e a frase dele vai à tela como veio.
 */`, ` * servidor (A2), e a frase dele vai à tela como veio.
 *
 * **Marcar uma das quatro que mexem no cardápio marca "Ver o cardápio" junto**, se quem
 * convida a tem: sem ela, a lista responde 403 a quem foi convidado para marcar o que
 * acabou (ADR-093). É sugestão, e não regra: quem convida desmarca, se quiser, e desmarcar
 * a primeira não desmarca a segunda.
 */`);
mais('codigo', CONV, `    definirMarcadas((atual) =>
      atual.includes(permissao) ? atual.filter((uma) => uma !== permissao) : [...atual, permissao],
    );
`, `    definirMarcadas((atual) => {
      if (atual.includes(permissao)) return atual.filter((uma) => uma !== permissao);
      const levaVer =
        PEDEM_VER_O_CARDAPIO.includes(permissao) &&
        oferecidas.includes('VER_PRODUTO') &&
        !atual.includes('VER_PRODUTO');
      return levaVer ? [...atual, permissao, 'VER_PRODUTO'] : [...atual, permissao];
    });
`);
mais('codigo', FR + 'ConvidarParaEquipe.test.tsx', `  /** A string inteira: "contém o token" não separa uma origem errada de uma certa. */
`, `  it('E-12 · marcar só "Marcar o que acabou" manda também a de ver o cardápio', async () => {
    chamarFalso.mockResolvedValue({ token: TOKEN, expiraEm: '2026-10-22T12:00:00Z' });

    render(
      <SessaoProvider>
        <ConvidarParaEquipe
          estabelecimentoId="p1"
          minhasPermissoes={['VER_PRODUTO', 'ALTERAR_PRODUTO', 'MARCAR_DISPONIBILIDADE']}
          origem={ORIGEM}
        />
      </SessaoProvider>,
    );
    await userEvent.type(
      screen.getByLabelText('Telefone de quem você vai convidar'),
      '(81) 98765-4321',
    );
    await userEvent.click(
      screen.getByRole('checkbox', { name: 'Marcar o que acabou, sem alterar preço' }),
    );
    expect(screen.getByRole('checkbox', { name: 'Ver o cardápio' })).toBeChecked();
    await userEvent.click(screen.getByRole('button', { name: 'Criar convite' }));

    await waitFor(() => expect(chamarFalso).toHaveBeenCalled());
    const [, opcoes] = chamarFalso.mock.calls[0] as Chamada;
    expect(opcoes?.corpo).toEqual({
      telefone: '(81) 98765-4321',
      permissoes: ['MARCAR_DISPONIBILIDADE', 'VER_PRODUTO'],
    });
  });

  /** A string inteira: "contém o token" não separa uma origem errada de uma certa. */
`);

// as correções de texto do revisor (B1, B3, B4, B5 e B7); a B2 e a B6 ficam para a E-13
mais('codigo', MAIN + 'infrastructure/persistence/repository/CategoriaRepositorioMongo.java',
  ` * transações concorrentes. A categoria só nasce, e ninguém a grava duas vezes. Quando
 * renomear ganhar rota, a tradução vem junto.
`, ` * transações concorrentes. Renomear a categoria (E-12, ADR-093) grava fora de transação, e
 * aí quem recusa a gravação concorrente é o {@code @Version}, que sai como 409.
`);
mais('codigo', TST + 'integration/CategoriaRepositorioIT.java',
  `     * versão velha é recusada. Hoje nenhuma rota regrava categoria; o teste prova que a
     * guarda já está lá quando renomear ganhar rota.
`, `     * versão velha é recusada. Desde a E-12, renomear regrava a categoria (ADR-093), e é
     * esta guarda que recusa a gravação concorrente.
`);
mais('codigo', MER + 'domain/model/Permissao.java',
  ' * As permissões de H2.1, mais três (', ' * As permissões de H2.1, mais quatro (');
const S = 'e12/aplica-e12.mjs';
troca(S, "const PF = 'docs/front/premissas-do-front.md';\n", `troca(FOTO, '| **Produto criado não se corrige**, e a rodada do cardápio muda isso | ADR-090 |', '| **Produto criado se corrige**, no cardápio e fora dele | ADR-093 |');
const PF = 'docs/front/premissas-do-front.md';
troca(PF, '— cada um com gatilho no \`dividas.md\` | a rota de cada um |', '— estes dois com gatilho no \`dividas.md\` | a tela da edição, e a rota de remover e de reordenar |');
`);

// a decisão 3, na ADR
troca('e12/textos/ADR-093-o-cardapio-se-corrige-e-marcar-nao-e-alterar.md', `
à mesma seção.
`, `
à mesma seção.

**Decisão do Rafael, de 27/12/2026: no convite, marcar uma permissão que mexe no cardápio marca "Ver o cardápio" junto.**
São quatro: \`CRIAR_PRODUTO\`, \`ALTERAR_PRODUTO\`, \`MARCAR_DISPONIBILIDADE\` e \`DESATIVAR_PRODUTO\`. A lista do cardápio exige
\`VER_PRODUTO\`, e o atendente convidado só para marcar abriria a seção e leria que não tem permissão. A tela só a marca se
quem convida a tem (A2), quem convida pode desmarcar, e desmarcar a primeira não desmarca a de ver. No servidor nada
muda: são duas permissões, e a rota aceita uma sem a outra.
`);

// as contagens do pacote
const A = fs.readdirSync('e12').filter((f) => f.startsWith('APLICAR-')).map((f) => 'e12/' + f);
if (A.length !== 1) throw new Error('APLICAR: ' + A.length);
const nt = J.trocas.testes; const nc = J.trocas.codigo;
const arq = (t) => new Set(t.map((x) => x.arquivo)).size;
troca(A[0], '1 arquivos novos, 5 trocas em 1 arquivos', `1 arquivos novos, ${nt.length} trocas em ${arq(nt)} arquivos`);
troca(A[0], '13 arquivos novos, 36 trocas em 19 arquivos', `13 arquivos novos, ${nc.length} trocas em ${arq(nc)} arquivos`);
troca(A[0], 'ok, docs: 13 arquivos, 37 trocas;', 'ok, docs: 13 arquivos, 39 trocas;');
troca(A[0], 'Os seis passam, com **217** testes.', 'Os seis passam, com **238** testes.');
saida['e12/codigo.json'] = JSON.stringify(J, null, 1) + '\n';
for (const [p, t] of Object.entries(saida)) fs.writeFileSync(p, t);
console.log(`ok, maos: ${Object.keys(saida).length} arquivos do pacote; testes ${nt.length} em ${arq(nt)}; codigo ${nc.length} em ${arq(nc)}`);
