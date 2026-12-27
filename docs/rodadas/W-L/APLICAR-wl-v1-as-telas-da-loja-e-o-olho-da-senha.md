# W-L v1 — as telas da loja, e o olho da senha

⚠ **Rodada de front, sem back, sem migration e sem contêiner.** A `metodo-delivery-platform` vale: o `revisor-de-pacote`
antes do primeiro comando, o `revisor-de-diff` antes do commit de código.

⚠ **Vem depois da E-11**, que cria as cinco rotas e o contrato delas. **Pode vir antes ou depois da E-12 e da E-13:** ela
não mexe nos arquivos das duas, e não abre linha no razão. Se a E-11 não estiver no `main`, pare.

**A pasta `wl/`** tem este arquivo, o `aplica-wl.mjs`, o `codigo.json` com as trocas literais e os arquivos novos em `novos/`.

**O que a rodada faz:**

1. **Cinco blocos novos na Configuração da loja**, sobre as rotas da E-11: os dados, o documento, o fuso, as modalidades e o
   troco. O documento só aparece para o administrador;
2. **Salvar as modalidades relê o pedido mínimo e o desconto**, que o servidor muda junto, e a tela avisa antes o que sai;
3. **O nome corrigido vai para o seletor de lojas** na hora;
4. **O olho da senha**, no login e no cadastro da conta;
5. **Os rótulos das modalidades num módulo só** (`listasDaLoja.ts`), como a ADR-082 escreveu.

**Decisão do Rafael que ela registra, de 27/12/2026:** o olho da senha vem junto das telas da loja, e não depois. Trocar a
senha com a sessão aberta continua para antes do primeiro lojista (ADR-090, Decisão 5; razão, linha 152).

**O critério:** a **1.2i** ganha a tela. Quem a prova é o `BlocosDoCadastro.test.tsx`, casos 1, 7 e 10. Ela continua sem
passagem: ninguém a andou ainda.

---

## §0 · Antes de tudo

```bash
git fetch -q; git log --oneline -3; git status --short
date +%d/%m/%Y
ls -A wl/
ls wl/APLICAR-*.md
echo "== controles (têm de dar 1, 1 e 1):"
ls docs/architecture/decisions | grep -c "^ADR-092-"
grep -c "^| 1.2i .* | — | em parte: .* A tela: nenhum | — |$" docs/marcos/marco-1.md
grep -c "^| 116 " docs/dividas.md
node scripts/razao.mjs
gh run list --branch main --limit 200 --json workflowName,conclusion,createdAt -q 'group_by(.workflowName)[] | "\(.[0].workflowName) \(.[0].conclusion) \(.[0].createdAt[0:10])"'
```

- O `main` igual ao `origin/main`, com a E-11 dentro. **Anote o hash curto**: é o `<commit-de-partida>` da §7.
- O `git status` mostra só `wl/`, `n2/` e, se ainda não foram aplicadas, `e12/` e `e13/`.
- O `razao.mjs` é o **antes** da §7. Nenhum workflow vermelho.

## §1 · As premissas

Medidas em 27/12/2026 num clone de `0351976` com a E-11 aplicada por cima. **O clone não alcança o Gradle; alcança o npm.**

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | As trocas do `codigo.json` casam uma vez cada | medida: os três passos rodados em duas cópias limpas, uma só com a E-11, outra com a E-11, a E-12 e a E-13 |
| P2 | O front passa | medida: `format`, `lint`, `typecheck`, `build` e a suíte, com o contrato da E-11 **escrito à mão** pelos DTOs dela |
| P3 | Os nomes e os campos do contrato são os dos DTOs | **a §2 confere no contrato de verdade.** É a premissa que pode cair |
| P4 | As telas cabem no celular | olhada: 390 e 900 pixels, com o servidor de mentira |
| P5 | A lista de lojas devolve o `papel` | lida: `tipos.ts`, e o `PainelPage.test.tsx` já o usa |
| P6 | A gravação dos dados devolve o nome gravado | lida: `CadastroDaLojaController`, na E-11 |

## §2 · As medições

```bash
node -e "const s=require('./contracts/openapi/merchant-service.json').components.schemas;for(const n of ['DadosDaLojaRequest','DadosDaLojaResponse','DocumentoRequest','DocumentoResponse','TrocaResponse','FusoHorarioRequest','FusoHorarioResponse','ModalidadesRequest','ModalidadesResponse','PoliticaDeTrocoDaLojaRequest','PoliticaDeTrocoResponse'])console.log(n,s[n]?Object.keys(s[n].properties).join(' '):'NAO EXISTE')"
grep -rln "RETIRADA: 'Retirada'" frontend/src
grep -rn 'type="password"' frontend/src --include=*.tsx
grep -rln "dados-da-loja\|fuso-horario" frontend/src --include=*.ts --include=*.tsx --exclude-dir=generated; echo "tela=$?"
echo "== controle (tem de achar):"; grep -rln "desconto-retirada" frontend/src --include=*.ts
```

- **Nenhum `NAO EXISTE`**, e os campos: `nome telefone enderecoTextual bairro`, nos dois dos dados; `documento`; `documento trocas`;
  `documentoAnterior trocadoPor trocadoEm`; `fusoHorario`, nos dois; `tipoDeOperacao metodosPorModalidade`, nos dois; e
  `fundoMaximoDeTroco aceitaPedidoSemTrocoDisponivel`, nos dois. A ordem não importa. **Se um nome for outro, pare e cole.**
- Dois arquivos com os rótulos, e dois campos de senha: o `EntrarPage` e o `CadastrarPage`.
- `tela=1`, e o controle acha.
- **O que as linhas do razão pedem:** a **116** dispara — esta seria a terceira tela que rotula uma modalidade — e é paga aqui. A **152** tem um dos
  dois itens feito. A **117** continua de pé, com mais blocos.

## §3 · Os testes primeiro — o vermelho

```bash
node wl/aplica-wl.mjs testes
cd frontend
npm test -- --maxWorkers=2
cd ..
```

O script diz `ok, testes: 2 arquivos novos, 3 trocas em 2 arquivos`. **A previsão, medida no clone:** três arquivos vermelhos.

- `BlocosDoCadastro.test.tsx`, os **10** casos;
- `PainelPage.test.tsx`, o **19** e o **20**; os outros 17, verdes;
- `CampoDeSenha.test.tsx` **não carrega**, porque o componente não existe.

São **12** casos vermelhos, e os de antes, verdes.

## §4 · O código — o verde

```bash
node wl/aplica-wl.mjs codigo
cd frontend
npm run format && npm run lint && npm run tipos:conferir && npm run typecheck && npm test -- --maxWorkers=2 && npm run build
cd ..
git status --short frontend/
```

O script diz `ok, codigo: 7 arquivos novos, 23 trocas em 9 arquivos`. **A previsão: os seis passos verdes, com 16 testes a mais do que antes da
rodada** — 232 depois da E-11, ou 233 se a E-12 já entrou.

**Se o `typecheck` cair num tipo do contrato**, a P3 caiu: pare e cole a mensagem, sem consertar com `as`.

**O que ler no diff:** o `BlocosDoCadastro.tsx`, a `key` dos dois blocos no `ConfiguracaoDaLoja.tsx`, o `CampoDeSenha.tsx` e o
`renomearLoja` do `PainelPage.tsx`. O `Bloco.tsx`, o `useGravacao.ts`, o `numeros.ts` e a maior parte do `listasDaLoja.ts` são código que
mudou de arquivo.

## §5 · As mutações

Cada uma com o arquivo copiado para `_to_delete/` antes, e restaurado da cópia depois, com `diff` vazio. O comando é `npm test -- --maxWorkers=2`.

| # | Onde | A troca | O que cai, e só isso |
|---|---|---|---|
| M1 | `ConfiguracaoDaLoja.tsx` | sai a `key` do `BlocoDoDesconto` | `BlocosDoCadastro`, o 7 |
| M2 | `CampoDeSenha.tsx` | sai o `type="button"` do olho | `CampoDeSenha`, o 2 |
| M3 | `LojaDoPainel.tsx` | `administrador={loja?.papel === 'ADMINISTRADOR'}` vira `administrador` | `PainelPage`, o 20 |
| M4 | `BlocosDoCadastro.tsx` | sai o `...Object.keys(matriz)` das linhas | `BlocosDoCadastro`, o 8 |
| M5 | `BlocosDoCadastro.tsx` | sai a linha do `aoRenomear(voltou.nome)` | `BlocosDoCadastro`, o 1; `PainelPage`, o 19 |
| M6 | `CampoDeSenha.tsx` | sai o `spellCheck={false}` | `CampoDeSenha`, o 3 |

As seis já caíram assim no clone.

## §6 · A tela, por alto

**Nenhum contêiner se reconstrói aqui**, e por isso as cinco rotas novas respondem 404 na pilha local. O que dá para ver é o olho: `npm run dev`,
`/entrar`, digitar uma senha qualquer e tocar no olho. **Quem anda as telas da loja é o Rafael**, na passagem única da N-2, depois das telas do
cardápio.

## §7 · Os documentos e o razão

```bash
node wl/aplica-wl.mjs docs "$(date +%d/%m/%Y)" <commit-de-partida>
node scripts/razao.mjs
git diff --stat -- docs/
grep -rIn "do .CadastroDeLojaPage.; e\|campo mascarado\|a 1.2i não têm tela\|ficam em duas telas\|escritos em duas telas" docs frontend/src --exclude-dir=rodadas --exclude-dir=node_modules | cut -c1-200
```

O script diz `ok, docs: 7 arquivos, 17 trocas; nenhuma linha nova no razão`.

| Arquivo | O que muda |
|---|---|
| ADRs 082, 090 e 092, e o índice | uma emenda cada: os nove blocos e o módulo dos rótulos; o olho; as rotas com tela |
| `premissas-do-front.md` | onde mora a lista de fusos; a regra da senha mostrada |
| `marco-1.md` | a **1.2i** com a tela e os testes dela; o estado |
| `dividas.md` | a **116** passa a *"Sim"*; a **117** e a **152** mudam o que mostram |

- **O razão, depois, tem os mesmos números do §0:** o recorte, a segunda passada e as numeradas.
- **A busca da regra 15 dá uma linha, e ela fica:** o corpo da ADR-082, que diz que os rótulos *"ficam em duas telas"*, e que a emenda corrige.

## §8 · O relatório e os commits

**O relatório**, que vira o `docs/rodadas/W-L/RELATORIO.md`: o §0; a §2, com os campos do contrato; o vermelho; os seis passos; as mutações, previsto e
obtido; os testes do front, em número, antes e depois; a resposta do `revisor-de-diff`; o razão, antes e depois; a busca da regra 15.

**Dois commits:**

```
feat(frontend): as telas para corrigir a loja — dados, documento, fuso, modalidades e troco —, e o olho da senha
```

com `frontend/`; e

```
docs: as emendas das ADRs 082, 090 e 092, a 1.2i com tela, e o razão
```

com `docs/`, **e `docs/rodadas/W-L/`**. Depois, `git push`, e a pipeline: `frontend` verde.
