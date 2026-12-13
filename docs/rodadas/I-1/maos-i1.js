// I-1 v3 — as decisões do Rafael de 13/12/2026, na aplicação, em três passos:
//   node i1/maos-i1.js pacote    → antes de tudo: o aplica-i1-docs.js recebe também o commit de código,
//                                  e a linha 24 nova cita esse commit no "pago por" (achado 3)
//   node i1/maos-i1.js javadocs  → depois do passo "javadocs": os SecurityConfig do merchant e do catalog (achado 2)
//   node i1/maos-i1.js docs      → depois do aplica-i1-docs.js: como-subir-local, .env.example e subir-local.sh (achado 1)
// Cada troca casa o número de vezes dito, ou nada é escrito.
const fs = require('fs');
const passo = process.argv[2];
const B = 'backend/services/';
const T = {
  pacote: {
    'i1/aplica-i1-docs.js': [
      ['//   node i1/aplica-i1-docs.js DD/MM/AAAA <commit-de-partida>\n',
       '//   node i1/aplica-i1-docs.js DD/MM/AAAA <commit-de-partida> <commit-de-codigo>\n', 1],
      ['const [data, commit] = process.argv.slice(2);\n',
       'const [data, commit, codigo] = process.argv.slice(2);\n', 1],
      ["if (!/^[0-9a-f]{7,40}$/.test(commit || '')) throw new Error('passe o commit de partida');\n",
       "if (!/^[0-9a-f]{7,40}$/.test(commit || '')) throw new Error('passe o commit de partida');\n" +
       "if (!/^[0-9a-f]{7,40}$/.test(codigo || '')) throw new Error('passe o commit de código');\n", 1],
      ["'| a I-1 (`' + commit + '`): `delivery.docs.abertas`", "'| a I-1 (`' + codigo + '`): `delivery.docs.abertas`", 1],
    ],
    'i1/APLICAR-i1-v3-o-identity-declara-as-recusas.md': [
      ['node i1/aplica-i1-docs.js "$(date +%d/%m/%Y)" "$(git rev-parse --short HEAD~1)"\n',
       'node i1/aplica-i1-docs.js "$(date +%d/%m/%Y)" "$(git rev-parse --short HEAD~1)" "$(git rev-parse --short HEAD)"\n', 1],
    ],
  },
  javadocs: {
    [B + 'merchant-service/src/main/java/com/deliveryplatform/merchant/config/SecurityConfig.java']: [
      [' * reencaminhado para {@code /error}, refiltrado, e vira 401 — um 400 por JSON\n' +
       ' * malformado chegaria ao cliente como "não autenticado", e o defeito de quem\n' +
       ' * chama ficaria escondido atrás da política de segurança.\n',
       ' * reencaminhado para {@code /error}, refiltrado, e vira 401 — o 415 de um corpo\n' +
       ' * que não é JSON chegaria ao cliente como "não autenticado", e o defeito de quem\n' +
       ' * chama ficaria escondido atrás da política de segurança. O 400 por JSON malformado\n' +
       ' * não passa mais por ali: sai do {@code TratadorDeErros}, dentro da requisição\n' +
       ' * (ADR-089).\n', 1],
    ],
    [B + 'catalog-service/src/main/java/com/deliveryplatform/catalog/config/SecurityConfig.java']: [
      [' * precisa.</b> Sem ela, todo erro é reencaminhado para {@code /error},\n' +
       ' * refiltrado, e vira 401 — um 403 de autorização chegaria ao cliente como "não\n' +
       ' * autenticado", e a recusa que M7 desenhou com cuidado viraria outra coisa.\n',
       ' * precisa.</b> Sem ela, todo erro que vai ao {@code /error} — o que o Spring\n' +
       ' * recusa por conta própria, como o 415, e a exceção sem tratador — é refiltrado e\n' +
       ' * vira 401, e a resposta chegaria ao cliente como "não autenticado" (medido no\n' +
       ' * {@code identity}, na M3 da I-1). O 403 da autorização não passa por ali: sai do\n' +
       ' * {@code TratadorDeErros}, dentro da requisição.\n', 1],
    ],
  },
  docs: {
    'docs/como-subir-local.md': [
      ['o `identity` responde\n`401`, porque não tem a flag da ADR-050.\n',
       'o `identity` respondia\n`401`, porque não tinha a flag da ADR-050 — que ganhou na I-1 (ADR-050, emenda de\n13/12/2026); em contêiner, não foi medido de novo.\n', 1],
      ['| identity | 8081 | — |\n', '| identity | 8081 | `/swagger-ui.html` |\n', 1],
    ],
    '.env.example': [
      ['# Documentação viva (Swagger UI) do merchant e do catalog, sem token. ADR-050.\n',
       '# Documentação viva (Swagger UI) do identity, do merchant e do catalog, sem token. ADR-050.\n', 1],
    ],
    'scripts/subir-local.sh': [
      ['  # O merchant, e não o identity: a documentação aberta por flag (ADR-050)\n' +
       '  # existe no merchant e no catalog. Fechada, a resposta é 401, não 404.\n',
       '  # O merchant: a documentação aberta por flag (ADR-050) existe no identity\n' +
       '  # (desde a I-1), no merchant e no catalog. Fechada, a resposta é 401, não 404.\n', 1],
    ],
  },
}[passo];
if (!T) throw new Error('passe "pacote", "javadocs" ou "docs"');
const saida = {};
let n = 0;
for (const [f, lista] of Object.entries(T)) {
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes('\r\n')) throw new Error(f + ': CRLF');
  for (const [a, b, vezes] of lista) {
    const k = s.split(a).length - 1;
    if (k !== vezes) throw new Error(`${f}: "${a.slice(0, 60)}" ocorre ${k} vez(es), e não ${vezes}`);
    s = s.split(a).join(b);
    n += k;
  }
  saida[f] = s;
}
for (const [f, s] of Object.entries(saida)) fs.writeFileSync(f, s);
console.log(`ok (${passo}): ${Object.keys(saida).length} arquivos, ${n} trocas`);
