# R-29 — a maquininha em duas etapas: à mão no marco 4, ligada no marco 8

- **Aplicada em:** 02/01/2027 · **sobre:** `6e1905c` · **versão do pacote:** v1, com o `maos-r29.js`
- **Commits:** um, o que traz esta pasta

## O que se mediu
- §0: `main` igual ao `origin/main`; controles 1, 1 e 0; razão 132 · 28 · 165; workflows verdes.
- §2: um arquivo no `payment`, a `*Application`; `CARTAO` no enum. Nenhum gatilho disparou: a rodada acrescenta histórias e não desenha marco, e as
  linhas 129 e 159 continuam esperando.
- **As fontes de fora foram reabertas.** As citações da Stone e da Sefaz-PE estão exatas. **Duas coisas mudaram a ADR:** o aviso do Mercado Pago está
  na página oficial dele, e o exemplo traz débito ou crédito e a bandeira; e a regra da Sefaz-PE alcança também a retirada (item 2.6) e *"outro instrumento
  de pagamento eletrônico"*.
- Regra 15: as linhas previstas ficam. Alargada para `maquininha`, na árvore toda, achou duas frases, no `PRD.md` §10 e na `pronto-para-vender.md`, e as
  duas mudaram.

## O que mudou
- **Nova:** ADR-099, no índice (noventa e seis escritas). **Emendas:** ADRs 009, 086, 091, 095 e 098.
- `PRD.md` (H5.5, H5.6, H5.1, §10), `README.md`, os quatro documentos de domínio, três propostas e o `dividas.md`.
- **`maos-r29.js`, 34 trocas nos três arquivos do pacote:** as respostas abaixo; "nenhum marco tratava da maquininha" era falso, porque o registro à mão
  já era do marco 4; a gorjeta no cartão entra no saldo do entregador, e a nota do `liquidacao.md` dizia o contrário; a linha 159 não fala da maquininha;
  o método também está no contrato e no front; a mesa, na H5.5; e a pergunta nova ao contador, na proposta fiscal.

## Perguntas ao Rafael
| Pergunta | Resposta |
|---|---|
| Um vale ou dois: o pacote não mostrava que dois foram oferecidos, e a proposta os recomendava | um só |
| A loja fora do Simples precisaria da maquininha ligada para a nota, e aí ela seguraria a venda | a loja do piloto é do Simples ou MEI |
| Juntar sempre o aviso tardio ao registro à mão esconderia dinheiro que entrou duas vezes | juntar só a mesma operação; senão, os dois e a devolução |
| A troca do `CARTAO` entra antes da fatia 4, e a ADR-086 não sabia | antes da fatia 4, com a emenda |

## Previsões × resultado
| A previsão | O que saiu |
|---|---|
| 14 arquivos, 35 trocas | 17 e 43, pelo `maos-` |
| razão 133 · 28 · 166 | igual |

## Defeitos achados
- **Do pacote, pelo `revisor-de-pacote` e pelas fontes reabertas:** as quatro perguntas e os textos do `maos-r29.js`.
- **Que já estivessem no `main`:** nenhum.

## Fica à vista
**O MEI está dispensado da NFC-e em Pernambuco** (`pronto-para-vender.md`, §5). Com um piloto MEI, o passo 4 dela, emitir nota de verdade, não se exerce
naquela loja. Não foi mudado: a escolha entre Simples e MEI é do Rafael.

## O razão
| | antes | depois |
|---|---|---|
| recorte · segunda passada · numeradas | 132 · 28 · 165 | 133 · 28 · 166 |

## A linha no `MEDIDAS.md`
| R-29 | 02/01/2027 | v1 | não | 4 · 1 | zero |
