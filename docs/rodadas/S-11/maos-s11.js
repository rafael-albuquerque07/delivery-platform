// S-11 v3 — as correções do Rafael na aplicação (passo 5 do aplicar-rodada.md).
// Uso: node s11/maos-s11.js <passo>   — passos: pacote, regra15, textos, testes, javadocs, claude
// Cada troca casa uma vez só; se não casar, o script para sem gravar o arquivo.
'use strict';
const fs = require('fs');

const EXCL = ' --exclude=.env --exclude-dir=secrets --exclude=*.pem --exclude=settings.local.json';

function troca(arquivo, pares) {
  let t = fs.readFileSync(arquivo, 'utf8');
  for (const [velho, novo] of pares) {
    const n = t.split(velho).length - 1;
    if (n !== 1) { console.error(`PARE: ${arquivo}: "${velho.slice(0, 70)}" casa ${n} vezes`); process.exit(1); }
    t = t.replace(velho, () => novo);
  }
  fs.writeFileSync(arquivo, t);
  console.log(`ok: ${arquivo} (${pares.length})`);
}

const passos = {
  // A1 e A6: as buscas da árvore inteira do próprio pacote ganham as exclusões; o fragmento do
  // parêntese do catalog passa a ser o que cabe numa linha.
  pacote() {
    const f = 's11/APLICAR-s11-v3-a-fonte-entre-aspas-e-a-busca-inteira.md';
    troca(f, [
      ['grep -rIn -i "não seja nós" . --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=build --exclude-dir=.gradle --exclude-dir=.tsbuild --exclude-dir=.tsbuild-node --exclude-dir=rodadas --exclude-dir=_to_delete --exclude-dir=s11 |',
       'grep -rIn -i "não seja nós" . --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=build --exclude-dir=.gradle --exclude-dir=.tsbuild --exclude-dir=.tsbuild-node --exclude-dir=rodadas --exclude-dir=_to_delete --exclude-dir=s11' + EXCL + ' |'],
      ['nós decidimos" . --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=build --exclude-dir=.gradle --exclude-dir=.tsbuild --exclude-dir=.tsbuild-node --exclude-dir=rodadas --exclude-dir=_to_delete --exclude-dir=s11 |',
       'nós decidimos" . --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=build --exclude-dir=.gradle --exclude-dir=.tsbuild --exclude-dir=.tsbuild-node --exclude-dir=rodadas --exclude-dir=_to_delete --exclude-dir=s11' + EXCL + ' |'],
      ['única exceção\\|medido no {@code identity}" backend/', 'única exceção\\|{@code identity}, na M3" backend/'],
      ['"única exceção — probe\\|medido no {@code identity}, na M3" backend', '"única exceção — probe\\|{@code identity}, na M3" backend'],
    ]);
  },
  // A6: o comando da regra 15 não imprime linha de arquivo de segredo.
  regra15() {
    troca('.claude/skills/metodo-delivery-platform/escrever-rodada.md', [
      ['--exclude-dir=_to_delete --exclude-dir=<a pasta do pacote>', '--exclude-dir=_to_delete --exclude-dir=<a pasta do pacote>' + EXCL],
    ]);
  },
  // A3, A4 e A5: os textos do Rafael.
  textos() {
    troca('docs/architecture/decisions/ADR-072-a-secao-que-o-comando-colhe.md', [
      ['Na R-19, o Rafael manteve a forma nas linhas 135 e 138\n(`docs/rodadas/R-19/RELATORIO.md`, *"Fora do que esta rodada faz"*), e as linhas 139 a 142 a\nrepetiram depois.',
       'Na R-19, o Rafael manteve o gatilho dela, a linha\n139, na forma das linhas 135 e 138 (`docs/rodadas/R-19/RELATORIO.md`, *"Fora do que esta rodada\nfaz"*), e as linhas 140 a 142 a repetiram depois.'],
      ['Só três se apoiavam no teste antigo: a desta ADR, a da 075 e a\nda 083, todas abaixo.',
       'Quatro se apoiavam no teste antigo: a desta ADR, a da 071, a da\n075 e a da 083, todas abaixo.'],
    ]);
    troca('.claude/skills/metodo-delivery-platform/aplicar-rodada.md', [
      ['e a I-1, dois javadocs e o argumento de um script.',
       'e a I-1, quatro frases em três arquivos, dois\n   javadocs e o argumento de um script.'],
    ]);
    troca('.claude/skills/metodo-delivery-platform/escrever-rodada.md', [
      ['e na I-1 um texto\n    de quem escreve os pacotes, ditado ao agente na\n    aplicação, estendeu ao `catalog` uma medição feita sem token no `identity` — o `revisor-de-diff`\n    o apontou, e a S-11 o conserta no `SecurityConfig` do `catalog`.',
       'e na I-1 o parêntese\n    do `SecurityConfig` do `catalog` — redigido por quem escreve os pacotes e passado ao agente na\n    resposta do Rafael, que o relatório registra como texto dele — estendeu ao `catalog` uma medição\n    feita sem token no `identity`; o `revisor-de-diff` o apontou, e a S-11 o conserta.'],
    ]);
  },
  // A2: as duas frases dos testes.
  testes() {
    troca('backend/services/catalog-service/src/test/java/com/deliveryplatform/catalog/contract/ContratoOpenApiIT.java', [
      [' * {@code /v3/api-docs} deste serviço também exige token: aqui, como lá, não\n * existe rota pública.\n',
       ' * {@code /v3/api-docs} deste serviço também exige token, como lá: a propriedade\n * da documentação nasce fechada (ADR-050).\n'],
    ]);
    troca('backend/services/merchant-service/src/test/java/com/deliveryplatform/merchant/integration/EquipeControllerIT.java', [
      ['    // ── o actuator, que é a única exceção ───────────────────────────────────\n',
       '    // ── o actuator, uma das exceções sem token ──────────────────────────────\n'],
    ]);
  },
  // O achado do revisor-de-diff: o javadoc do método, nos dois ContratoOpenApiIT, com o texto do Rafael.
  javadocs() {
    const velho =
      '     * <b>O {@code /v3/api-docs} deste serviço exige token como qualquer outra\n' +
      '     * rota</b>, e não por configuração especial: é que aqui não existe rota\n' +
      '     * pública. A ADR-039 §4 já queria isso —';
    const novo =
      '     * <b>O {@code /v3/api-docs} deste serviço exige token</b>: a propriedade da\n' +
      '     * documentação nasce fechada (ADR-050), e só ela o abre. A ADR-039 §4 já queria isso —';
    for (const s of ['catalog', 'merchant']) {
      troca(`backend/services/${s}-service/src/test/java/com/deliveryplatform/${s}/contract/ContratoOpenApiIT.java`, [[velho, novo]]);
    }
  },
  // O CLAUDE.md:450, com o texto do Rafael; o resto da linha fica.
  claude() {
    troca('CLAUDE.md', [
      ['A cadeia de cada serviço libera `/actuator/health/**` e mais nada.',
       'A cadeia de cada serviço libera `/actuator/health/**`, e além dele só o que tem dono escrito: no identity, o login, o cadastro, o código de verificação e o JWKS (ADR-037 §1, ADR-042); no merchant, a leitura do convite (ADR-069 §2).'],
    ]);
  },
};

const p = process.argv[2];
if (!passos[p]) { console.error('passos: ' + Object.keys(passos).join(', ')); process.exit(2); }
passos[p]();
