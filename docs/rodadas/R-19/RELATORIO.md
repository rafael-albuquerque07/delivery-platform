# R-19 — relatório da aplicação

**Aplicada em 12/12/2026, sobre `e1e7006` (a R-18).** Pacote: `APLICAR-r19-v6-o-cardapio-por-link.md`,
com o script `razao-r19.mjs`, os dois nesta pasta como rodaram.

## As versões que não se guardam

| Versão | Até onde foi | Por que parou |
|---|---|---|
| v3 | §0 e §2 rodados, nada escrito | o revisor de pacote achou a vitrine posta no 7a sem citar a ADR-075 §1 e :131; a leitura dada como passando pela porta interna da ADR-018, que pede portador (ADR-068:34, ADR-088:76 a :79, linha 48); e o *"nativo"* que faltava no `PRD.md`:339. O Rafael mandou parar e pedir versão nova, com o segundo título (*"Vitrine"*) na linha 139 e o Muse Image marcado como fato externo |
| v4 | não chegou à aplicação | a v5 a substituiu antes de ser entregue para aplicar |
| v5 | §0 e §2 rodados, nada escrito | o revisor achou três frases que as fontes não dizem: a leitura do cardápio para o canal **não tem rota** (ADR-068, emenda de 22/11, :159 e :160) e o que existe da porta é a cotação (ADR-088:27); a ADR-075 deixa aberta a pergunta *"O recorte da §1 está certo?"* (:108, :132), e não declara o recorte fechado; e a ADR-054:118 e :119 deixa dois ramos abertos, sem identidade de serviço dada como certa. E, menor, a rota pública do convite é da ADR-069 §2. O Rafael mandou parar e pedir a v6, com o menor incluído |

## §0

- `main` em `e1e7006`; árvore só com `r19/`; data 12/12/2026.
- `r19/` com só `APLICAR-r19-v6-o-cardapio-por-link.md`, a proposta e o script.
- `docs/propostas/`: `emissao-fiscal-onde-mora-o-certificado.md` e `o-que-falta-para-operar-como-saas.md`.
- `grep -c "^| 138 "` → `1`; `grep -c "^| 139 "` → `0`.
- `gh run list`: os treze workflows, nenhum vermelho (`frontend` e `security` em 12/12/2026, os outros antes).
- `node scripts/razao.mjs` (o antes): recorte **114**, dos quais 3 em arquivo que o git não conhece (os três `frontend/.tsbuild/`); segunda passada **28**; **138** linhas numeradas, sem falta nem repetida.

## §2

Cada linha disse o que a §1 diz. Nenhuma mudou de lugar.

- `PRD.md`:9 (*"não é o cardápio digital nem o rastreamento no mapa"*), :11 (*"Não somos um marketplace."*), :336 (marketplace e comparação entre lojas), :339 (*"Aplicativo nativo para consumidor"*), :290 e :291 (número próprio, lista interativa com botões), :154, :157 e :162 (as três *"Entra a partir do 7a"*).
- ADR-006:44, *"Não existe carrinho"*; `premissas-do-front.md`:27, a P4 contra carrinho e checkout em passos.
- `dividas.md`: a linha 16 em :159 e a 69 em :205; a 48 em :189.
- ADR-018:129 e :130, *"cache curto no Redis para o catálogo público"*.
- ADR-070:89, §4; `premissas-do-front.md`:66, a página do convite fora do `ExigeSessao`.
- `SecurityConfig` do gateway:95, o `GET` de `/api/v1/convites/*` com `permitAll`.
- ADR-012:92 a :97, o gatilho *"o primeiro ambiente exposto à internet"*.
- Títulos de ADR: `link=1`; o controle acha três com *cardápio* (065, 067, 078); `vitrine=1`.
- `conversa.md`:326, *"Vitrine, não contrato"*; :160, `PRICE_CHANGED`.
- ADR-075:44 a :52, o recorte sem vitrine; :108, a pergunta 1; :131 e :132, a emenda que mantém as perguntas abertas.
- ADR-068:160, *"…cardápio para o canal segue sem rota"*; ADR-088:27, a cotação em `/internal/merchants/{estabelecimentoId}/catalog/quote`.
- ADR-054:118 e :119, os dois ramos.
- ADR-069:67, *"### 2. A página do convite é pública, e diz o mínimo que convence"*.
- `grep -rn "RequestRateLimiter" backend/infra/gateway/src` → `limite=1`; o controle acha **5** `permitAll` no `SecurityConfig`.
- `## Não` em :153, `## Dívidas sem gatilho escrito` em :270, a 138 em :261.

## A revisão do pacote (v6), e a decisão do Rafael

O revisor de pacote achou **um** ponto que mudava o texto:

- **A proposta §4, "A página":** *"a segunda página pública deste front, como a do convite"*. O
  `frontend/src/App.tsx` tem três rotas fora do `ExigeSessao` — `/entrar` (:29), `/cadastrar` (:30)
  e `/convite/:token` (:32) —, e a ADR-070:136 diz que a do convite é *"a primeira tela deste front
  sem sessão que não é login nem cadastro"*.
- **O Rafael escolheu corrigir aqui.** A frase ficou: *"a segunda página sem sessão deste front que
  não é login nem cadastro, depois da do convite (a tela, ADR-070:136)"*. É a única diferença entre
  `r19/proposta/` e `docs/propostas/o-cardapio-por-link.md`, além da data.

Só relatório, sem mudança:

- a frase *"A leitura do cardápio para o canal segue sem rota"* começa no fim da ADR-068:159 e acaba
  na :160 — a proposta cita só a :160;
- o *"com o token do portador"* está na ADR-088:76 e :77; a :27 traz a URL;
- *"A rota da leitura nasce com o 7a"* tem fonte que a proposta não cita: a ADR-075:78 e :86 põe a
  porta do cardápio de quem compra entre o que vem junto com o canal, e o `docs/dominio/catalogo.md`:263
  e :264 diz que a leitura entra pela porta interna da ADR-018 — se a ADR do 7a escolher outra leitura,
  é frase que ela emenda;
- *"que a conversa precisa para cotar"* pende de *"a contradição"*; o sentido é a resolução dela. E a
  coluna 5 da linha 48 diz *"identidade de serviço"*, enquanto a proposta não escolhe ramo;
- o pacote cita *"os defeitos 170 e 171 da R-18"*, números que não estão no repositório — o conteúdo
  é o nome da coluna 5 da seção *"Não"*, *"O que o fecha"*;
- o `RequestRateLimiter` só pega o filtro do Spring Cloud Gateway; a linha 121 do razão mede a mesma
  falta com `grep -rn -i "rate.\?limit" backend/infra/gateway/src/main`.

## §3

- §3.1: a proposta copiada, `<<DATA>>` trocado por 12/12/2026; `grep -c "<<"` → `0`. Depois, a troca
  da frase da §4 decidida pelo Rafael, casando uma vez só.
- §3.2: `node r19/razao-r19.mjs 12/12/2026 e1e7006` →
  `ok: linha 139; recorte 114 → 115; vindas 59 → 60; contam 135 → 136; numeradas 138 → 139`.

A linha 139, como ficou (em `docs/dividas.md`:262):

- *Onde:* `docs/propostas/o-cardapio-por-link.md`, seção "Gatilho escrito"
- *O gatilho, copiado:* o parágrafo da seção, entre aspas e em itálico
- *O que se procurou:* nenhuma ADR decide o cardápio por link, com os três comandos de título, medido
  em 12/12/2026, na R-19: link vazio, vitrine vazio, cardápio acha três
- *O que o fecha:* a proposta vira ADR, com a forma e o momento já decididos, ou é recusada

O cabeçalho: a linha 3 ganhou *"e na R-19, sobre `e1e7006` mais a proposta do cardápio por link"*; a
frase da conta passou a *"A conta, em 12/12/2026, na R-19:"*.

A regra 15: `grep -rn "o-cardapio-por-link" docs --exclude-dir=rodadas` acha **só** `docs/dividas.md:262`.

## §4 · O razão

| | antes | depois |
|---|---|---|
| o recorte estreito devolve | 114 | **115** |
| linhas vindas do recorte | 59 | **60** |
| segundos gatilhos dentro de uma seção | — | sem mudança |
| linhas que contam | 135 | **136** |
| linhas numeradas | 138 | **139** |
| a segunda passada | 28 | **28** |

A linha *"dessas, em arquivo que o git não conhece"* deu 4 antes do `git add`, com a proposta, como a
§4 previa.

## Fora do que esta rodada faz

A contradição entre o gatilho *"a primeira rodada que desenhar o 7a"* e o teste do `README.md` das
decisões (:152 e :153) é do método, como o pacote diz; o Rafael manteve o gatilho na forma das linhas
135 e 138.
