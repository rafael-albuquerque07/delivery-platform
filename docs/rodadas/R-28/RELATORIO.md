# R-28 — uma regra por trás, e várias portas: MCP, API, webhook e integração própria

- **Aplicada em:** 02/01/2027 · **sobre:** `e09de47` · **versão do pacote:** v1, com o `maos-r28.js`
- **Commits:** um, o que traz esta pasta

## O que se mediu
- §0: `main` igual ao `origin/main`; controles 1, 1 e 0; razão 131 · 28 · 164; workflows verdes.
- §2: nenhum `modelcontextprotocol` em código; cinco controladores sob `/internal/`. Nenhum gatilho disparou.
- As duas citações do MCP foram lidas nas páginas oficiais em 02/01/2027, e estão exatas.
- Regra 15: as seis linhas previstas, e ficam. **A busca do pacote não achava a proposta que dizia o contrário**: a `o-lancamento-os-vales…`, §5 e §6.

## O que mudou
- **Nova:** ADR-098, no índice (noventa e cinco escritas). **Emenda:** ADR-085.
- `PRD.md` §12, a proposta dos agentes, a `o-lancamento-os-vales…` e o `dividas.md`.
- **`maos-r28.js`, 21 trocas nos três arquivos do pacote:** as respostas abaixo; a loja sem acesso é 403 (ADR-056); a maquininha saiu, porque não tem
  integração em marco nenhum; o Pix online é do marco 8; o pedido de entrega se encerra a partir do 6 (ADR-095); e como a conexão se guarda entrou
  no que a ADR não decide.

## Perguntas ao Rafael
| Pergunta | Resposta |
|---|---|
| As cinco regras, e não construir agora: o pacote dizia que ele aceitou, sem a fala dele | confirma tudo |
| As regras valiam para toda porta, contra a via do entregador, o canal e a ADR-054 | a 1 vale para todas; da 2 à 5, só para quem é de fora |
| Uma proposta diz que API para sistema de gestão não é candidata | a pergunta reabre no fim do marco 6 |
| Quem confirma a escrita que vem de fora | uma pessoa da loja com a permissão, no painel |

## Previsões × resultado
| A previsão | O que saiu |
|---|---|
| 6 arquivos, 15 trocas | 7 e 18, pelo `maos-` |
| razão 132 · 28 · 165 | igual |

## Defeitos achados
- **Do pacote, pelo `revisor-de-pacote`:** as quatro perguntas e os textos do `maos-r28.js`.
- **Que já estivessem no `main`:** nenhum.

## O razão
| | antes | depois |
|---|---|---|
| recorte · segunda passada · numeradas | 131 · 28 · 164 | 132 · 28 · 165 |

## A linha no `MEDIDAS.md`
| R-28 | 02/01/2027 | v1 | não | 4 · 1 | zero |
