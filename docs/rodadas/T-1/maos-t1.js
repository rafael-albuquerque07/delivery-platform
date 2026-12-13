// T-1 — as decisões do Rafael de 12/12/2026, na aplicação, em três passos:
//   node t1/maos-t1.js pacote   → antes de tudo: a frase do 400 da forma sem "obrigatórios",
//                                  a emenda da ADR-060 nas Consequências, e a ADR-089 (ADR-037 §7, sem futuro)
//   node t1/maos-t1.js codigo   → depois do passo "tratadores": o javadoc do catalog e o CadastroDeLojaPage.tsx
//   node t1/maos-t1.js lista    → depois do revisor-de-diff: os três novos na lista do javadoc do catalog
//   node t1/maos-t1.js docs     → depois do aplica-t1-docs.js: o CLAUDE.md e a linha do dividas.md
// Cada troca casa o número de vezes dito, ou nada é escrito.
const fs = require('fs');
const passo = process.argv[2];
const ADR = 't1/ADR-089-o-400-da-forma-e-um-problemdetail.md';
const T = {
  pacote: {
    't1/aplica-t1-codigo.js': [
      ["const FRASE_FORMA = 'confira os campos obrigatórios e tente de novo';", "const FRASE_FORMA = 'confira os campos e tente de novo';", 1],
    ],
    't1/aplica-t1-docs.js': [
      ['campos obrigatórios e', 'campos e', 2],
      ['A Decisão acima diz que o 400 da forma', 'As Consequências acima dizem que o 400 da forma', 1],
      ['O `/signup`, que a Decisão cita, faz igual.', 'O `/signup`, que as Consequências citam, faz igual.', 1],
    ],
    [ADR]: [
      ['campos obrigatórios', 'campos', 2],
      ['ADR-042 (a recusa\n  indistinguível do login)', 'ADR-037 §7 (a recusa\n  indistinguível do login)', 1],
      ['O `identity` não declara as recusas das rotas dele — é a rodada seguinte.', 'O `identity` não declara as recusas das rotas dele.', 1],
      ['- Quem chama a API sem tela — o canal do 7a, um teste — sabe o que corrigir', '- Quem chama a API sem tela sabe o que corrigir', 1],
    ],
  },
  codigo: {
    'backend/services/catalog-service/src/main/java/com/deliveryplatform/catalog/api/error/TratadorDeErros.java': [
      [' * Dez tratadores, e cada um', ' * Treze tratadores, e cada um', 1],
    ],
    'frontend/src/paginas/CadastroDeLojaPage.tsx': [
      [' * 400 sem `detail`, não uma regra a mais aqui.', ' * 400 com a frase do corpo ilegível (ADR-089), não uma regra a mais aqui.', 1],
    ],
  },
  lista: {
    'backend/services/catalog-service/src/main/java/com/deliveryplatform/catalog/api/error/TratadorDeErros.java': [
      [' *   <li>{@code ExpedienteIndisponivel} → 503 (G-C2).</li>\n',
       ' *   <li>{@code ExpedienteIndisponivel} → 503 (G-C2);</li>\n'
       + ' *   <li>{@code MethodArgumentNotValidException} → 400, com a lista dos {@code campos} (T-1, ADR-089);</li>\n'
       + ' *   <li>{@code HttpMessageNotReadableException} → 400 (T-1, ADR-089);</li>\n'
       + ' *   <li>{@code MethodArgumentTypeMismatchException} → 400 (T-1, ADR-089).</li>\n', 1],
    ],
  },
  docs: {
    'CLAUDE.md': [
      ['inclusive o 401 e o 400 de identificador malformado, que não passam por tratador nenhum',
       'inclusive o 401, que não passa por tratador nenhum, e o 400 de identificador malformado, que no `catalog` e no `merchant` sai do `identificadorInvalido` (ADR-089)', 1],
    ],
    'docs/dividas.md': [
      ['Uma divergência com o domínio vira 400 sem `detail` |', 'Uma divergência com o domínio vira 400 com a frase do corpo ilegível (ADR-089) |', 1],
    ],
  },
}[passo];
if (!T) throw new Error('passe "pacote", "codigo", "lista" ou "docs"');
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
