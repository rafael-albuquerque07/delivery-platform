# R-18 — a 15.B sem mapa, e o pedido só nasce com o servidor

- **Aplicada em:** 12/12/2026 · **sobre:** `b77b5e5` · **versão do pacote:** v4
- **Commit:** um só — a ADR-016, o `frontend/README.md`, o índice, o `docs/dividas.md` e esta pasta

O `aplica-r18.js` desta pasta é o que rodou, com as decisões abaixo já dentro; o `razao-r18.mjs`
escreveu a linha 138 e o cabeçalho.

## O que se mediu
- §0: só a v4 em `r18/`; os três controles acham (`2`, a proposta, `1`); 13 workflows verdes
- §2: as sete linhas previstas — ADR-016 :9, :23, :63, :64 e `frontend/README.md` :40, :42, :43;
  `razao=1`; nenhum manifest; `sw=1`; o controle acha o `vite.config.ts`; razão 113 · 28 · 137
- script: `ok: 3 arquivos, 3 trocas e 1 emenda`
- regra 15: só a emenda nova (ADR-016:83), que cita o nome para dizer que sai
- razão depois: 114 · 28 · 138 — recorte +1, vindas do recorte 58 → 59, que contam 134 → 135,
  numeradas 137 → 138, segunda passada igual
- passo 12, nesta pasta: `maquina=1`, `token=1`

## Perguntas ao Rafael
| Achado do revisor de pacote | Resposta |
|---|---|
| o gatilho mandava a 15.B decidir *"o push do alerta de pedido novo (H4.1), que o marco 3 entrega só com a fila aberta"*; o `conversa.md`:290 e a ADR-021:72-77 dizem que ninguém constrói push para o operador, e já são a linha 85 do razão; e *"que o marco 3 entrega"* afirma o que a 4.1b não tem | tirar o push do gatilho; a linha 85 continua dona do assunto |
| a P5 resumida sem *"acompanhar o entregador em tempo real"*; a coluna 4 da 138 sem data e sem o service worker; a 138 na seção *Não*, de coluna *O que o fecha* | os três ajustes |

## Só para relatório
- a lista da 15.B, na ADR-016 e no `frontend/README.md`, continua dizendo *"push"*; a emenda não
  responde, e a linha 85 é quem decide
- a introdução do pacote (linhas 22-23) ainda põe a ADR-018 apoiando o *"sem cache"*; a emenda não
- a P5 do pacote (*"nenhum documento escreve a fronteira do offline"*) não trazia comando; a busca do
  revisor por `offline` acha só a proposta fiscal, a ADR-016 e o `frontend/README.md`
- a reverificação da 138 não pega `*.webmanifest`
