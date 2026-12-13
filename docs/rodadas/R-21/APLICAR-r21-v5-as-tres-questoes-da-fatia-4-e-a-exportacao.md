# R-21 v5 — as três questões que a fatia 4 decide, e a exportação do fechamento, guardadas com gatilho

**A v5 é a v4 com os pontos que o agente deixou só para o relatório da v3 parada**, conferidos nas
fontes abertas, para o revisor não parar neles. *Nenhuma decisão mudou, e o razão é o mesmo.*

- **o custo dos vales** lista também o `metodoLiquidado` da `Liquidacao` (ADR-009:91, `pedido.md`:304)
  e as fórmulas do fechamento por método (`liquidacao.md`:141 a :143);
- **o "segundo consumidor":** a ADR-025 já lista o `order` entre os que usam o dia operacional (:40).
  A proposta passa a dizer que o `order` recebe o dia do `merchant`, como o `catalog`; e que o javadoc
  da `ExpedienteCorrenteResponse` envelhece junto com o título do §6 da ADR-046;
- **o marco 3:** nenhum pedido termina antes do marco 4 (ADR-086 §4), e números de dias diferentes
  convivem na fila em qualquer opção — a proposta passa a dizer;
- **o `(F.1)`** sai, com a emenda da ADR-046 citada pelas linhas; a regra do `id` de outra loja cita a
  M7 do `catalogo.md` e a ADR-088 §5, e não a ADR-056, que é de identificador na URL;
- **três razões de corte** da §6 ficam marcadas como juízo de quem escreveu, e o template pago cita o
  `conversa.md`:272;
- **as buscas de fato negativo** ganham controle; a lista esperada do `contador` inclui a proposta da
  R-20; a linha 142 reverifica também o `contador`; o comentário do script e a ordem das premissas.

**A v4 era a v3 com os quatro pontos que o revisor de pacote achou**, conferidos nas fontes abertas. Os
quatro são meus. *Nenhuma decisão do Rafael mudou, e o razão é o mesmo da v3.*

- **a busca da regra 15** procurava o nome antigo da proposta, *"os-tres-candidatos-da-fatia-4"* —
  voltaria vazia sem medir nada. Passa ao nome de hoje;
- **a ADR-057:** a v3 chamava a opção A de *"a idempotência por chave natural da ADR-057, levada à
  rota"*, e punha a ADR-057 no pedido do canal. A ADR-057 dispensa o registro só quando o efeito é
  comparar, *"e não quando o efeito é acrescentar"*, e *"sem consultar nada que registre que ela já
  passou"* (:29 a :36) — criar pedido é acrescentar, e a A consulta o pedido gravado. As duas
  citações saem;
- **a loja sem horário:** a v3 dizia que a chamada ao `expediente-corrente` *"não cria um modo de
  falha novo"*. Cria: a rota responde 409 à loja sem horário (ADR-049 §5), que pode lançar pedido. E a
  ADR-025 já recusou *"Dia operacional = expediente"*, em parte porque *"um pedido de balcão fora do
  horário não teria onde cair"* (:259 a :262) — a v3 não citava. O custo da A e o candidato passam a
  dizer isso;
- **a fonte da falha fechada:** a v3 citava o *"Falha fechada nas duas"* do `pedido.md`, que fala da
  operação da loja e do tipo de operação, não das condições. Passa à ADR-034:94, *"Em todos os três:
  falha fechada"*.

**A v3 foi parada antes de escrever.** Ela, a v1 e a v2 não se guardam.

**A v3 era a v2 com duas frases de custo** — a segunda, sobre a chamada ao `merchant`, corrigida na v4 —, de uma revisão que o Rafael trouxe e me deixou
arbitrar. *Nenhuma decisão mudou, e o razão é o mesmo da v2.*

- **a largura da coluna:** a opção A dos vales diz que a tabela nova do `order` escolhe a largura
  com folga, e que a do `merchant` só cresce se um nome passar de 16;
- **a chamada ao `merchant`, na questão do número:** ela não cria modo de falha novo — o lançamento
  já depende do `merchant`, na hora e sem cache, e falha fechado —, e **o expediente não vem do
  front**: a revisão sugeria mandá-lo da tela, e o `catalogo.md` já recusa data escolhida pelo
  cliente.

**Da mesma revisão, ficou como estava:** a resposta ao lançamento repetido e a ao `id` de outra loja
já estão na opção A da v2 — o status de cada resposta é da ADR; a unicidade continua pelo `id`
global, e não por loja e `id`, porque o `id` do pedido vai em evento e em URL; e a exportação a
partir do fechamento imutável já está na v2.

**A v2 é a v1 com duas decisões do Rafael de 12/12/2026**, tiradas de um adendo à análise que ele
trouxe:

- **o cartão:** se o vale sai do `CARTAO` por ter prazo e taxa próprios, débito e crédito também
  têm — a questão dos vales passa a pesar a divisão do `CARTAO`, com o custo que o vale não tem: o
  `CARTAO` já está gravado nas lojas;
- **a exportação do fechamento ao contador:** uma seção nova e um **segundo gatilho**, preso ao que
  o repositório já espera — o formato do extrato exportável da H7.2 (`PRD.md`:274), que o
  `liquidacao.md` §10 deixa em aberto, ou o fechamento de caixa da loja, o que vier antes. Linha
  **142** no razão.

**Do mesmo adendo, ficou de fora:** a chave do lançamento *"pela ADR-057"* — a ADR-057 é de
consumidor de evento, como a v1 já diz —; a frase de que o método declarado *"resolve 100% da
conciliação"* — o declarado não é o liquidado (ADR-009), e a proposta passa a dizer isso —; e um
código curto além do número do dia, que entra na lista do que fica de fora, com o motivo. A
proposta muda de nome, porque deixou de ser só da fatia 4.

⚠ **A pasta `r21/` tem de ter este arquivo, `APLICAR-r21-v5-as-tres-questoes-da-fatia-4-e-a-exportacao.md`,
e nenhum outro `APLICAR-`**: se uma versão anterior também estiver lá, pare.

---


**O Rafael pediu em 12/12/2026**, depois de comparar a integração de caixa da Stebby com sistemas
brasileiros de retaguarda e frente de loja, para guardar a análise de três questões que ficaram sem
decisão:

1. **o lançamento repetido** — o toque duplo, ou a resposta perdida na rede do balcão, não pode
   criar dois pedidos nem gastar número;
2. **os vales** — vale-refeição e vale-alimentação não estão entre os métodos declarados, e o
   fechamento os somaria ao cartão;
3. **o número do pedido depois das 04:00** — a emenda da P-7 reinicia o número a cada dia
   operacional, e lida pelo instante põe dois *"#1"* na mesma fila nas lojas que atravessam a hora
   de corte (o relatório da P-7 achou).

As três tocam a primeira migration do `order` e o contrato da rota de lançar, que a fatia 4
escreve. **O que esta rodada faz:** põe a análise em `docs/propostas/`, como a R-17, com **dois
gatilhos** — a primeira rodada que desenhar a fatia 4, e a primeira que desenhar o formato do
extrato ou o fechamento da loja — e as linhas **141** e **142** no razão. Cada questão tem opções e
um candidato; **nenhuma está decidida**.

**Conferida contra o repositório em `b77b5e5`.** Na conferência, uma frase minha da conversa caiu:
eu tinha dito que a ADR-057 talvez cobrisse o lançamento repetido. Ela cobre os **consumidores de
evento**, não rota HTTP — a proposta diz isso.

⚠ **Proposta, não ADR**: não entra no índice das decisões e não decide nada. ⚠ **Texto. Nenhum
código.** ⚠ **A `metodo-delivery-platform` vale** — o revisor roda antes do primeiro comando.

⚠ **Esta rodada vem DEPOIS da R-18, da R-19 e da R-20**, que escrevem as linhas 138, 139 e 140 do
razão. O script recusa rodar sem a 140.


---

## §0 · Antes de tudo

```bash
git log --oneline -5; git status --short
date +%d/%m/%Y
ls -A r21/ r21/proposta/
ls r21/APLICAR-*.md
echo "== controle da S-8 (tem de dar 1):"; grep -c "^17\. " .claude/skills/metodo-delivery-platform/escrever-rodada.md
echo "== controles (têm de dar 1 cada — a R-18, a R-19 e a R-20):"
grep -c "^| 138 " docs/dividas.md; grep -c "^| 139 " docs/dividas.md; grep -c "^| 140 " docs/dividas.md
grep -c "^| 141 " docs/dividas.md; grep -c "^| 142 " docs/dividas.md
ls docs/propostas/
```

- O `main` em **`c33368d`** (a R-20).
- O `ls r21/APLICAR-*.md` mostra **só** `r21/APLICAR-r21-v5-as-tres-questoes-da-fatia-4-e-a-exportacao.md`.
- O controle da S-8 dá **`1`**; os três do razão, **`1`** cada; os da 141 e da 142, **`0`**. **Se algum
  falhar, a rodada anterior não foi aplicada: pare.**
- `docs/propostas/` tem **quatro** arquivos: os dois que já havia (a emissão fiscal e o SaaS) e os
  da R-19 e da R-20. *Nenhum* `o-lancamento-os-vales-o-numero-e-a-exportacao.md`.
- O `git status` só pode mostrar `r21/`.
- **O commit de partida** é o primeiro do `git log`: o script da §3.2 o lê com `git rev-parse --short
  HEAD`, antes do commit da rodada, e o escreve na linha 3 do razão.

---

## §1 · As premissas

**Medidas num clone de `b77b5e5`.** O script da §3.2 rodou nesse clone, sobre um razão com as
linhas 138 a 140 simuladas: as linhas 141 e 142 entraram, o recorte subiu **1**, os segundos
gatilhos **1**, a segunda passada ficou em **28**. A §2 reconfere na sua máquina.

| # | O que este pacote supõe | Situação |
|---|---|---|
| P1 | A ADR-057 decide a idempotência dos consumidores de evento, não de rota HTTP; e o critério dela é comparar, *"e não quando o efeito é acrescentar"* | ADR-057, o Contexto (:12 a :20) e a Decisão (:29 a :36) |
| P2 | Nenhuma rota recebe chave de idempotência; os ids nascem no agregado, no servidor | a busca da §2; `UUID.randomUUID()` em `Produto`, `Categoria` e `Usuario` |
| P3 | A H4.5 exige um ato explícito de confirmação | `PRD.md`:206 e :207 |
| P4 | O `MetodoPagamento` tem três valores; a coluna é `VARCHAR(16)`; o contrato do `merchant` os lista em dois lugares | o enum; `V1__cria_estabelecimento.sql`:51; `merchant-service.json`:988 e :1099 |
| P5 | Nenhum documento cita vale-refeição nem vale-alimentação | a busca da §2 |
| P6 | A dor do PRD é saber quanto entrou, por qual método, e com quem está o dinheiro | `PRD.md`:9 e :39 |
| P7 | O número reinicia a cada dia operacional; o dia vira às 04:00; o expediente é o dia do início da faixa | `pedido.md`:42; ADR-025 §3 (linha 98); ADR-046, emenda *"o turno que atravessa a hora de corte"* (linha 218) |
| P8 | O `merchant` já responde o expediente corrente; com a loja fechada, o da próxima abertura | ADR-046:312; ADR-049 §1 (linha 48) |
| P9 | O §6 da ADR-046 diz que o dia operacional tem um consumidor só | ADR-046:155 |
| P10 | As guardas da T01 não pedem a loja aberta | `pedido.md`:128 |
| P11 | A plataforma não é intermediária do dinheiro da entrega | `pagamento.md`:15 e :16 |
| P12 | O teto de 3,6%, o repasse em 15 dias, o arranjo aberto em maio de 2026, a interoperabilidade em novembro de 2026 e as liminares de fevereiro de 2026 | Decreto nº 12.712/2025, pela Agência Brasil (12/11/2025), pelo ConJur (27/02/2026) e pelas perguntas e respostas do MTE (maio de 2026) — **fonte externa, não medida no repositório** |
| P13 | A H7.2 pede um extrato exportável ao entregador, no marco 6 | `PRD.md`:274 e :399 |
| P14 | O `liquidacao.md` §10 deixa em aberto o formato do extrato e põe o fechamento de caixa da loja num marco depois do 6, no `settlement-service` | `liquidacao.md`:433 a :440 |
| P15 | Nenhum documento fala em entregar o fechamento ao contador | `contador` aparece no sentido de contagem (`conversa.md`, ADR-048) e, na proposta fiscal, como quem responde as perguntas fiscais — o do projeto e o do lojista (R4, linha 165) |
| P16 | O `MetodoPagamento` não separa débito de crédito | o enum, na P4 |
| P17 | As consultas que o pedido congela são síncronas, sem cache, e falham fechado; e o `catalogo.md` recusa data escolhida pelo cliente | ADR-034:94; `pedido.md`:178 a :181; `catalogo.md`:196 a :199 |
| P18 | O `expediente-corrente` responde 409 à loja sem horário; a ADR-025 recusou *"Dia operacional = expediente"*, entre outros motivos pelo pedido de balcão fora do horário | ADR-049 §5 (:95 a :104); ADR-025:259 a :262 |
| P19 | O V8 manda processar o webhook de forma idempotente | `conversa.md`:441 |

---

## §2 · As medições

```bash
sed -n 12,20p docs/architecture/decisions/ADR-057-*.md; sed -n 29,36p docs/architecture/decisions/ADR-057-*.md
sed -n 95,104p docs/architecture/decisions/ADR-049-*.md; sed -n 259,262p docs/architecture/decisions/ADR-025-*.md
sed -n 94p docs/architecture/decisions/ADR-034-*.md; sed -n 441p docs/dominio/conversa.md
grep -rln -i "idempotency" backend contracts --include=*.java --include=*.json; echo "idem=$?"
echo "== controle (tem de achar):"; grep -rln -i "idempot" docs/architecture/decisions | head -2
grep -rln "@RequestHeader" backend/services/*/src/main --include=*.java; echo "cabecalho=$?"
echo "== controle (tem de achar):"; grep -rln "@PathVariable" backend/services/*/src/main --include=*.java | head -2
grep -rln "UUID.randomUUID" backend/services/catalog-service/src/main/java/com/deliveryplatform/catalog/domain backend/services/identity-service/src/main/java/com/deliveryplatform/identity/domain
sed -n 206,207p docs/PRD.md | cut -c1-160
cat backend/services/merchant-service/src/main/java/com/deliveryplatform/merchant/domain/model/MetodoPagamento.java | grep -v "^ \*\|^/\*\*\|^$"
sed -n 51p backend/services/merchant-service/src/main/resources/db/migration/V1__cria_estabelecimento.sql
grep -n "DINHEIRO" contracts/openapi/merchant-service.json
grep -rn -i "vale-refei\|vale refei\|vale-alimenta\|vale alimenta" docs CLAUDE.md --include=*.md --exclude-dir=rodadas; echo "vales=$?"
echo "== controle (tem de achar):"; grep -rln -i "maquininha" docs/dominio | head -2
sed -n 91p docs/architecture/decisions/ADR-009-*.md; sed -n 304p docs/dominio/pedido.md; sed -n 141,143p docs/dominio/liquidacao.md; sed -n 40p docs/architecture/decisions/ADR-025-*.md; sed -n 72p docs/architecture/decisions/ADR-086-*.md; sed -n 272p docs/dominio/conversa.md | cut -c1-100
sed -n 9p docs/PRD.md | cut -c1-140; sed -n 39p docs/PRD.md | cut -c1-140
sed -n 42p docs/dominio/pedido.md; sed -n 98p docs/architecture/decisions/ADR-025-*.md
sed -n 218p docs/architecture/decisions/ADR-046-*.md; sed -n 312p docs/architecture/decisions/ADR-046-*.md; sed -n 155p docs/architecture/decisions/ADR-046-*.md
sed -n 48p docs/architecture/decisions/ADR-049-*.md
sed -n 128p docs/dominio/pedido.md | cut -c1-200
sed -n 15,16p docs/dominio/pagamento.md
sed -n 274p docs/PRD.md; sed -n 399p docs/PRD.md | cut -c1-120
sed -n 433,440p docs/dominio/liquidacao.md
grep -rn -i "contador" docs/dominio docs/PRD.md docs/architecture/decisions docs/propostas | cut -c1-120
sed -n 61,62p docs/PRD.md | cut -c1-120
sed -n 178,186p docs/dominio/pedido.md; sed -n 196,199p docs/dominio/catalogo.md
find backend/services/order-service/src/main -name "*.java"
node scripts/razao.mjs
```

- O Contexto da ADR-057 fala da `processed_messages` e dos consumidores. `idem=1` e `cabecalho=1`:
  nenhum código nem contrato fala de chave de idempotência, e nenhuma rota lê cabeçalho. O
  `UUID.randomUUID` acha os agregados do `catalog` e do `identity` — `Produto`, `Categoria`,
  `Usuario` entre eles.
- O enum com **três** valores; a coluna `VARCHAR(16)`; **duas** linhas no contrato. `vales=1`.
- Cada linha citada diz o que a P correspondente diz. ⚠ **Se alguma tiver mudado de lugar, troque o
  número na proposta e diga no relatório. Se tiver mudado de sentido, pare.**
- O `contador` acha o sentido de contagem (`conversa.md`:177 e :183, ADR-048:138 e :151) e, na
  proposta fiscal, o contador do projeto e o do lojista (:10, :102, :153, :165, :183, :190, :204,
  :249), e a proposta do harness (R-20), no contador do G2 (:32, :77, :78): **nenhum** fala em entregar o fechamento
  ao contador. *Outro sentido: pare e diga.*
- O `find` do `order` acha **um** arquivo, a classe de aplicação: é o comando da linha 141.
- A saída do `razao.mjs` é o **antes** da §4.

---

## §3 · O que se escreve

### §3.1 · A proposta

```bash
cp r21/proposta/o-lancamento-os-vales-o-numero-e-a-exportacao.md docs/propostas/
sed -i "s|<<DATA>>|$(date +%d/%m/%Y)|" docs/propostas/o-lancamento-os-vales-o-numero-e-a-exportacao.md
grep -c "<<" docs/propostas/o-lancamento-os-vales-o-numero-e-a-exportacao.md
```

O último comando tem de dar **`0`**. **Não mude o texto**, salvo um número de linha que a §2 achar
em outro lugar. Se discordar de alguma frase, diga no relatório: o conserto é outra rodada.

### §3.2 · O razão — as linhas 141 e 142, pelo script

```bash
node r21/razao-r21.mjs "$(date +%d/%m/%Y)" "$(git rev-parse --short HEAD)"
grep -n "^| 14[12] " docs/dividas.md | cut -c1-200
```

**Leia o script antes de rodar.** Ele lê os dois gatilhos da seção da proposta, escreve as linhas
141 e 142 depois da 140, no formato de cinco colunas da R-17, e acompanha o cabeçalho: a linha 3
ganha *"e na R-21, sobre `<commit>` mais a proposta do lançamento, dos vales, do número e da
exportação"*; a frase *"A conta, em …, na …:"* passa a esta data e à R-21; o recorte e as vindas
do recorte sobem **1**; a célula dos segundos gatilhos ganha *"e, na R-21, … — linha 142"* e sobe
**1**; as que contam e a frase das numeradas sobem **2**. Cada troca casa uma vez só, ou nada é
escrito; e ele **para** se a 140 não existir, se a 141 ou a 142 já existir, ou se a frase das
numeradas não disser 140.

⚠ **Nenhum `|` dentro das células** — o script confere. ⚠ **A proposta não usa as formas da segunda
passada**, e só a linha do título da seção tem as palavras que o recorte procura.

---

## §4 · O razão — **previsão**

| | o que a R-20 deixou | depois | por quê |
|---|---|---|---|
| o recorte estreito devolve | *N* | **N + 1** | a seção de gatilhos da proposta |
| linhas vindas do recorte | *V* | **V + 1** | a linha 141 |
| segundos gatilhos dentro de uma seção | *S* | **S + 1** | o segundo gatilho, a linha 142 |
| linhas que contam | *C* | **C + 2** | |
| linhas numeradas | *140* | **142** | |
| a segunda passada | *P* | **P** | |

*Se a R-18, a R-19 e a R-20 saíram como previstas: o recorte 116 → 117 na sua máquina, as vindas
61 → 62, os segundos +47 → +48, as que contam 137 → 139, as numeradas 140 → 142, e a segunda
passada 28.* ⚠ **A previsão é em diferença: +1, +1, +1, +2, +2, 0. Se qualquer diferença sair
outra, pare.**

E a regra 15:

```bash
grep -rn "o-lancamento-os-vales-o-numero-e-a-exportacao" docs --exclude-dir=rodadas | cut -c1-120
```

Tem de achar **só** as linhas 141 e 142 do razão: a proposta não cita o próprio nome.

---

## §5 · O relatório e o commit

**O relatório:** o §0, com o commit de partida; as saídas da §2; as linhas 141 e 142 como ficaram; a conta do
razão antes e depois; a busca da regra 15.

**O passo 12:** a pasta `docs/rodadas/R-21/`, com o pacote, o script e o `RELATORIO.md`, e as duas
conferências de caminho de máquina e de token.

**Um commit**, com a proposta, o `docs/dividas.md` e a pasta da rodada:

```
docs: as três questões que a fatia 4 decide antes do primeiro pedido, e a exportação do fechamento, com dois gatilhos no razão
```

Confira com `git diff --cached --name-only` — **duas linhas fora de `docs/rodadas/R-21/`**: a
proposta e o `docs/dividas.md`. E `git push`. A pasta `r21/` vai para `_to_delete/r21-aplicada`.
