# S-11 — relatório da aplicação

**Pacote:** `APLICAR-s11-v3-a-fonte-entre-aspas-e-a-busca-inteira.md` (v3), aplicado em 13/12/2026.
**Commit de partida:** `ee37279` (a I-1). Um commit só, que leva esta pasta.

Os arquivos desta pasta estão **como rodaram**: o `APLICAR` já com as trocas do passo `pacote` do
`maos-s11.js`; o `aplica-s11.js` como veio. Os originais da v3 ficaram fora do git, em
`_to_delete/s11-como-veio-v3/`, e os da v1 em `_to_delete/s11-como-veio/`.

**O pacote guardado aqui ainda diz** *"Rodada de texto, sem código"*, *"dois arquivos Java, só em
javadoc"* e *"onze"* arquivos fora desta pasta. Com as correções do Rafael, o commit tem **quinze**
arquivos fora desta pasta, **cinco** deles Java — dois `SecurityConfig`, dois `ContratoOpenApiIT` e o
`EquipeControllerIT` —, todos só em javadoc ou comentário. A intro do pacote (:66-68) também descreve o
limite antigo do passo 5; o passo 5 que vale é o que a rodada escreve no `aplicar-rodada.md`. A lista
de arquivos desta pasta, no passo 12, não cita o `maos-s11.js`; ele está aqui pelo passo 5 novo.

## A v1, parada

O `revisor-de-pacote` achou sete pontos (A a G). No A, o Rafael decidiu **ceder o teste**; nos outros
seis pediu a reescrita. A v1 não escreveu nada. Esta aplicação recebeu a v1 e depois a v3.

## §0

- `main` em `ee37279`; só `s11/` fora do git.
- Controles: 1, 0, 0, 1, como o pacote prevê.
- Razão: 118 · 28 · 142.

## §2

Tudo bateu com o pacote:

- as linhas 33, 94, 95, 96, 118, 120, 129, 133, 135 e 138 a 142 do razão existem;
- P11: README :138 e :141, ADR-072 :43, :115 e :148, ADR-071:225, ADR-011:358,
  `metodo-das-rodadas.md`:77, `revisor-de-diff` :54-56 e o *"12"* do relatório da T-1 (:45);
- oito emendas na ADR-084 (S-3 a S-10);
- as frases dos `SecurityConfig`: *"rota pública nenhuma"* e *"única exceção"* no `catalog` (:29-30) e no
  `merchant` (:29, :32); o `permitAll` do `convites/*` no `merchant` (:90);
- os dois comandos da linha 143: `grep -l "^# .*7a"` volta vazio; *"canal"* acha três (036, 075, 083).

**Exceção, achada pelo revisor:** o padrão `medido no {@code identity}` da §2 (:159) nunca casaria. No
`catalog`, a frase está quebrada entre a :37 (*"(medido no"*) e a :38 (*"{@code identity}, na M3"*).
Corrigido pelo A1, abaixo.

Na v1, a busca da regra 20 achava também as linhas 1 e 48 e a dívida da :291; a v3 as declara. O
`revisor-de-pacote` fez a busca da regra 20 para esta rodada (`SecurityConfig` → 1, 24 paga, 48;
ADR-050 → 24, 25; ADR-069 → 71 a 78; ADR-075 → o cabeçalho e o −16), e nenhuma linha dispara.

## O `revisor-de-pacote` na v3, e o que o Rafael decidiu

Sete pontos impediam a aplicação. O Rafael decidiu os sete; os textos são dele, e entraram pelo
`maos-s11.js`, depois do `aplica-s11.js`:

| Achado | O que era | Decisão do Rafael | Passo |
|---|---|---|---|
| A1 | o padrão do parêntese do `catalog`, na §2 e na §4, quebrado entre duas linhas | o fragmento `{@code identity}, na M3` | `pacote` |
| A6 | o comando da regra 15 varre a árvore inteira sem excluir arquivo de segredo | `--exclude=.env --exclude-dir=secrets --exclude=*.pem --exclude=settings.local.json` na regra 15 **e** nas duas buscas da árvore inteira do pacote (§2:141, §4:230) | `pacote`, `regra15` |
| A2 | duas frases do mesmo tipo da G, em testes: `ContratoOpenApiIT` do `catalog` (:32-33) e `EquipeControllerIT` do `merchant` (:232) | trocadas, com os textos dele; o traço da :232 ajustado para manter as 79 colunas | `testes` |
| A3 | a emenda da ADR-072: a paráfrase da R-19, e *"só três se apoiavam no teste antigo"* (a ADR-071 também se apoiava) | *"manteve o gatilho dela, a linha 139, …, e as linhas 140 a 142 a repetiram depois"*; *"Quatro se apoiavam … a da 071"* | `textos` |
| A4 | o passo 5 citava da I-1 só *"dois javadocs e o argumento de um script"* | *"quatro frases em três arquivos, dois javadocs e o argumento de um script"* | `textos` |
| A5 | a regra 19 chamava o parêntese do `catalog` de texto de quem escreve os pacotes, e o relatório da I-1 (:51, :177) o registra como texto do Rafael | o parêntese *"redigido por quem escreve os pacotes e passado ao agente na resposta do Rafael, que o relatório registra como texto dele"* | `textos` |
| A7 | a decisão A existia só na conversa | **confirmada**, na redação do pacote | — |

**A busca da §2, que rodou sem as exclusões, não devolveu linha do `.env`.** Nem a da §4. Medido por
contagem, sem imprimir: `grep … | grep -c '^\./\.env:'` deu 0 nas duas.

O que ficou só para este relatório, do mesmo revisor: a ADR-072:53 e a ADR-083:62 fora da tabela da
emenda (a primeira coberta pelo primeiro parágrafo dela); a ADR-072:7-8 e :129-133, frases quebradas
que a busca não acha; o fragmento *"teste de uma linha"* tem quatro palavras, contra o *"até três"* da
regra 15; a linha 2 da tabela da emenda e o README:141 novo abrigam a instrução de permanência num
cabeçalho que não é o dela; o *"um passo que não existia"* do passo 5 é ambíguo, porque o `lista` da
T-1 e o `docs` e o `javadocs` da I-1 eram passos que o pacote não tinha; o passo 6 não foi emendado
junto; a regra 15 diz que só tira o que não é do repositório, e exclui `rodadas`; o javadoc do
`catalog` mantém *"que um dia será aberto … até lá"*; o `ls s11/APLICAR-*.md` da §0 não diz *"pare"*
se sair outro; o `codigo=1` da §4 não tinha controle — esta aplicação o rodou (abaixo).

## O script

```
razão: linha 143; recorte 118 → 119; vindas 62 → 63; contam 139 → 140; numeradas 142 → 143
regras: 21, de 1 a 21; todas com item no revisor
ok: escrever-rodada.md, revisor-de-pacote.md, aplicar-rodada.md, README das decisões, ADRs 072 e 075, e o razão
```

E o `maos-s11.js`, passo a passo — cada troca casou uma vez só:

```
ok: s11/APLICAR-s11-v3-a-fonte-entre-aspas-e-a-busca-inteira.md (4)
ok: .claude/skills/metodo-delivery-platform/escrever-rodada.md (1)
ok: docs/architecture/decisions/ADR-072-a-secao-que-o-comando-colhe.md (2)
ok: .claude/skills/metodo-delivery-platform/aplicar-rodada.md (1)
ok: .claude/skills/metodo-delivery-platform/escrever-rodada.md (1)
ok: backend/services/catalog-service/src/test/java/.../contract/ContratoOpenApiIT.java (1)
ok: backend/services/merchant-service/src/test/java/.../integration/EquipeControllerIT.java (1)
ok: backend/services/catalog-service/src/test/java/.../contract/ContratoOpenApiIT.java (1)
ok: backend/services/merchant-service/src/test/java/.../contract/ContratoOpenApiIT.java (1)
ok: CLAUDE.md (1)
```

## O razão

| | antes | depois |
|---|---|---|
| recorte estreito | 118 | 119 |
| segunda passada | 28 | 28 |
| linhas numeradas | 142 | 143 (maior 143, distintos 143, faltam nenhum, repetidos nenhum) |

O recorte inclui, antes e depois, três arquivos de `frontend/.tsbuild/` que o git não conhece.

## §4

- **Regra 15**, com as exclusões: **30 linhas**, como o pacote prevê. Toda ocorrência fora de
  `docs/rodadas` está na tabela da emenda da ADR-072, ou é a ADR-075:119-120 que a emenda dela
  responde, ou é texto novo desta rodada (conferido pelo `revisor-de-diff`).
- **`codigo=1`**, com o fragmento do A1. **Controle:** o mesmo fragmento acha 1 linha no
  `SecurityConfig` do `catalog` do `HEAD` (`git show HEAD:… | grep -c`), então a busca acha a forma
  antiga quando ela existe.

## O `revisor-de-diff`

Rodou sobre os treze arquivos de então. Um ponto impedia o commit:

- **O javadoc do método, nos dois `ContratoOpenApiIT`** (`catalog` :81-83, `merchant` :84-86): *"exige
  token como qualquer outra rota, e não por configuração especial: é que aqui não existe rota
  pública"*. Contradizia, no `catalog`, o javadoc da classe que a A2 acabava de escrever, e no
  `merchant`, o `SecurityConfig` novo. A frase está quebrada entre duas linhas, e nenhuma busca da
  rodada a olhava. **O Rafael ditou o texto**, nos dois: *"exige token</b>: a propriedade da
  documentação nasce fechada (ADR-050), e só ela o abre"*. Passo `javadocs`.

E um ponto que era só de relatório, e que o Rafael mandou corrigir aqui:

- **`CLAUDE.md`:450**, *"A cadeia de cada serviço libera `/actuator/health/**` e mais nada"* — falsa
  desde antes desta rodada: o `merchant` libera a leitura do convite, e o `identity` o login, o código
  de verificação, o cadastro e o JWKS. **Texto do Rafael**, passo `claude`. Conferido antes de gravar:
  `identity` `SecurityConfig` :124-130 (os quatro `permitAll`), ADR-037:70 (o JWKS), ADR-042:45-46 (o
  código e o cadastro).

Os dois passos entraram depois da revisão; o diff que ela viu ganhou só esses textos ditados.

**A conta de arquivos:** a pergunta dizia que o `javadocs` deixaria o commit em 13, e a resposta do
Rafael, com o `CLAUDE.md`, em 14. São **15**: o `ContratoOpenApiIT` do `merchant` não estava entre os
treze (o da A2 era o `EquipeControllerIT`). Medido com `git diff --stat`.

O revisor apontou ainda, só para relatório, que *"tem uma rota pública só"* seguido de *"duas
exceções a mais"*, no `SecurityConfig` do `merchant`, é leitura apertada — se sustenta pelo *"a
mais"*.

## Fora do que esta rodada faz

- Nenhuma mudança em Java além de javadoc e comentário; nada foi compilado nesta máquina. Quem
  compila é o pipeline.
- As linhas do razão que a regra 20 achou não disparam.
