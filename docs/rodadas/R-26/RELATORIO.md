# R-26 — as pontas dos marcos 1 e 2, e o link em que o cliente monta o pedido

- **Aplicada em:** 02/01/2027 · **sobre:** `6aaa868` · **versão do pacote:** v3, com o `maos-r26.js`. A v1 e a v2 não foram aplicadas
- **Commits:** `e5ca3b4`, os testes, e o commit que traz esta pasta

## O que se mediu
- §0: `main` igual ao `origin/main`; controles 1 e 0; nenhuma linha da N-2 no `passagem-humana.md`; razão 130 · 28 · 162; workflows verdes.
- §2: as linhas 139, 143 e 144 do razão esperam a rodada que desenhar o 7a, e não disparam.
- Front: os seis passos verdes, **256 → 260** testes. A primeira execução da suíte foi cortada por um limite de tempo meu; a segunda foi inteira.
- **As quatro mutações**, sobre os 115 testes que alcançam as três telas: cada uma derrubou só o teste previsto.
- Regra 15: oito linhas, e todas ficam. Os dois Estados, conferidos com a tabela critério por critério, batem.

## O que mudou
- **Testes:** `ConvidarParaEquipe`, `NovoProduto` e `CardapioPorSecao` (dois).
- **Documentos:** 12 arquivos, 31 trocas; emendas nas ADRs 075 e 086.
- **Estado do marco 1:** antes, 5 com as quatro colunas e 4 com teste em parte; depois, 6 e 2. **Do marco 2:** as contas ficam, e a 3.2b ganha a tela. Nenhum fecha.
- **`maos-r26.js`, 14 trocas em três arquivos do pacote:** as respostas abaixo; a origem dos R$ 360 e das mensagens grátis, na ADR-075; a ressalva da
  ADR-096 no caixa da loja; e as frases que o texto novo deixaria velhas na proposta dos agentes, no gatilho do cardápio por link, na linha
  139 do razão, no `conversa.md` e no cabeçalho das duas tabelas.

## Perguntas ao Rafael
| Pergunta | Resposta |
|---|---|
| A ADR-086 dizia que a hora e o autor mostram os pedidos que ninguém tocou, e a conta daria zero | é decisão, com o texto corrigido |
| A 2.1c ficava coberta com quatro testes, e há outras telas sem teste e um defeito | continua em parte, com a lista |
| A §2.1 do link não citava regras que ela toca, a V6 entre elas | entram todas no que a ADR do 7a resolve |
| Em que conversa apareceu o aviso do Muse | fora da conversa com a loja |

## Previsões × resultado
| A previsão | O que saiu |
|---|---|
| testes: 3 arquivos, 3 trocas; 260 testes | igual |
| documentos: 11 arquivos, 24 trocas | 12 e 31, pelo `maos-` |
| razão 130 · 28 · 162 | igual |

## Defeitos achados
- **Já estava no `main`, e fica para outra rodada:** quem abre o `NovoProduto` sem a permissão de ver o cardápio lê *"Não deu para carregar as seções do
  cardápio agora."*, e não a recusa clara que a 2.1c pede. Está na linha da 2.1c.
- **Do pacote, pelo `revisor-de-pacote`:** as quatro perguntas e os textos do `maos-r26.js`. **Pelo `revisor-de-diff`:** nada que impeça; a lista da 2.1c estava
  incompleta, e foi completada.
- **Não conferido:** as páginas da Meta e do concorrente, e os preços, que são de quem escreveu o pacote.

## O razão
| | antes | depois |
|---|---|---|
| recorte · segunda passada · numeradas | 130 · 28 · 162 | 130 · 28 · 162 |

## A linha no `MEDIDAS.md`
| R-26 | 02/01/2027 | v3 | não | 4 · 1 | 1 (W-F, revisor) |
