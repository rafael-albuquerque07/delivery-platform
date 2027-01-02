# R-27 — a tela Vendas: as cinco perguntas do lojista

- **Aplicada em:** 02/01/2027 · **sobre:** `6f16437` · **versão do pacote:** v1, com o `maos-r27.js`
- **Commits:** um, o que traz esta pasta

## O que se mediu
- §0: `main` igual ao `origin/main`; controles 1, 0 e 1; razão 130 · 28 · 162; workflows verdes.
- §2: `VER_VENDAS` só no enum, em **três** javadocs (o pacote dizia dois), no rótulo do convite, na linha do menu e em teste. Nenhuma rota, nenhuma tela.
- Nenhum gatilho disparou. A linha 160 espera o desenho do fechamento do marco 6, que esta rodada não faz.
- Regra 15, com fragmentos a mais que os do pacote: a ADR-025 dizia *"Quatro lugares, e só quatro"*, e ganhou emenda. As outras ficam.

## O que mudou
- **Nova:** ADR-097, no índice (noventa e quatro escritas). **Emenda:** ADR-025.
- `PRD.md` (H7.4 e o §10), `README.md`, `estabelecimento.md`, `catalogo.md`, `pedido.md`, `revisao-juridica.md`, `legitimo-interesse.md`, `dividas.md`.
- **`maos-r27.js`, 30 trocas nos três arquivos do pacote:** as respostas abaixo; quanto falta receber, na H7.4; a comparação da semana e do mês; o
  alcance do fechamento (H7.3); o piloto como sugestão; e uma frase sem fonte, sobre concorrentes, que saiu.

## Perguntas ao Rafael
| Pergunta | Resposta |
|---|---|
| Contar os clientes que pararam já mede cada pessoa, fora das duas hipóteses da ADR-013 | o número também espera o advogado |
| Nenhum serviço guarda quando a loja esteve aberta | a tela mostra vezes e horas |
| A venda conta quando o pedido nasceu, ou quando foi encerrado | quando nasceu, com o dia vindo do `merchant` |
| Lucro por produto e comparação com outras lojas no PRD §7 | só na ADR |

## Previsões × resultado
| A previsão | O que saiu |
|---|---|
| 8 arquivos, 18 trocas | 11 e 23, pelo `maos-` |
| razão 131 · 28 · 164 | igual |

## Defeitos achados
- **Do pacote, pelo `revisor-de-pacote`:** as quatro perguntas e os textos do `maos-r27.js`.
- **Que já estivessem no `main`:** nenhum.

## O razão
| | antes | depois |
|---|---|---|
| recorte · segunda passada · numeradas | 130 · 28 · 162 | 131 · 28 · 164 |

## A linha no `MEDIDAS.md`
| R-27 | 02/01/2027 | v1 | não | 4 · 1 | zero |
