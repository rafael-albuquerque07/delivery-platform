# R-23 — o cartão online cai na conta do lojista

- **Aplicada em:** 28/12/2026 · **sobre:** `742eb21` · **versão do pacote:** v1, com as trocas do `maos-r23.js`
- **Commits:** um só, o que traz esta pasta

## O que se mediu
- §0: `main` igual ao `origin/main`; controles 1, 1 e 0; razão 127 · 28 · 157; nenhum workflow vermelho. A `r24/` apareceu na raiz durante a rodada, fora do git.
- §2: um arquivo Java no `payment-service`; a lista das frases de custódia é a que o pacote descreve; as linhas 129, 130, 134 e 151 do razão não disparam.
- Busca da regra 15: uma linha, a emenda da ADR-030. Uma segunda busca, por *"estorno de verdade"*, *"estorno real"* e *"entra no marco 8"*, deu vazio.

## O que mudou
- Emendas das ADRs 030 e 091, com o índice; `pagamento.md` e `pedido.md`; a armadilha da devolução no `CLAUDE.md`; a pergunta 5 da proposta fiscal; `pronto-para-vender.md`; o cabeçalho do razão.
- Nenhum código, migration ou contêiner.

## Perguntas ao Rafael
Nenhuma na aplicação. A decisão veio com o pedido, em 28/12/2026: *"no pagamento online do marco 8, o cartão de crédito e de débito cai sempre na conta do lojista, como o Pix. A plataforma só registra, até um advogado ler o art. 22."*

## Previsões × resultado
| A previsão | O que saiu |
|---|---|
| 8 arquivos, 12 trocas | 9 e 16: quatro frases que davam o estorno como certo, no `pagamento.md` e no `pedido.md` |
| busca da regra 15: uma linha | uma |
| razão sem mudança | sem mudança |

## Defeitos achados
Os sete são do `revisor-de-pacote`, todos de texto, consertados pelo `maos-r23.js`:
- a emenda da ADR-030 dizia que as Decisões 1 a 6 não mudam, e a 2 e a 5 davam o estorno como certo;
- a tabela do `pagamento.md` §5 punha o estorno como regra e o registro como exceção;
- quatro frases antigas davam o estorno como certo;
- a armadilha do `CLAUDE.md` não trazia a ressalva;
- a emenda da ADR-091 não dizia que *"só registra"* também é do Rafael;
- ela adiava, sem gatilho, a decisão sobre o valor `PLATAFORMA` do `responsavelCustodia`; a frase saiu;
- a pergunta 5 ao advogado não falava do estorno, que depende da mesma leitura.

**Fica como está:** a ADR-030, no corpo, diz que três dos quatro caminhos nunca tocam o provedor, e o webhook do Pix toca. Já era assim; a emenda diz o certo.

## O razão
| | antes | depois |
|---|---|---|
| recorte estreito | 127 | 127 |
| segunda passada | 28 | 28 |
| numeradas | 157 | 157 |
