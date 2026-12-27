# R-22 — o que se cadastra se corrige, a ordem até a venda, e três propostas

- **Aplicada em:** 27/12/2026 · **sobre:** `6d63e3c` · **versão do pacote:** v2
- **Commits:** um só, o que traz esta pasta

**A v1 parou antes de escrever:** o `revisor-de-pacote` achou seis bloqueantes, e o Rafael respondeu com a v2. **A v2 trouxe
três novos, todos na ADR-091**, corrigidos com o sim do Rafael pelo `maos-r22.js`, que rodou antes do `aplica-r22.mjs`.
O `textos/ADR-091-…` desta pasta já está com as três trocas. O revisor não passou de novo depois delas, por decisão do
Rafael. A rodada passou na frente da N-2, que segue aberta.

## O que se mediu

- §0: `main` igual ao `origin/main`; só `n2/` e `r22/` fora do git; linha 143 existe, 144 não; seis fontes; a última
  execução de cada workflow no `main` é `success`.
- §2: três `@PutMapping` no `catalog`, quatro no `merchant`; `identity=1`, `cpf=1`, `assistido=1`; nenhum `.py`; 88 linhas
  no índice; uma rota interna no `catalog`. Os controles acharam.
- As contas de custo da `pronto-para-vender.md` foram refeitas e fecham. Os endereços das fontes não foram abertos.

## O que mudou

- **Novos:** ADR-090, ADR-091 e as propostas `os-agentes-de-terceiros-e-o-canal`, `o-cardapio-por-foto`, `pronto-para-vender`.
- **Mudados:** `fechar-marco.md`, o `README.md` da raiz, `PRD.md`, `dividas.md`, `marco-1.md`, `marco-2.md`, ADR-077, o
  índice das decisões e a proposta fiscal.

## Perguntas ao Rafael

| Pergunta | Resposta, de 27/12/2026 |
|---|---|
| A primeira venda espera também o pagamento online? | Não: espera o atendente e a nota fiscal |
| O Pix fica com o lojista, e a plataforma só registra? | Sim, até um advogado ler o art. 22 |
| As duas mudanças no PRD sobre agentes pessoais? | Aprovadas |
| Essa regra do Pix vale também para o marco 4? | Não: só para o pagamento online do marco 8; o QR do marco 4 fica como está |
| As três trocas na ADR-091 — a ordem, a Decisão 4 e o gatilho? | Sim, com o texto do gatilho escrito por ele |

## Previsões × resultado

| A previsão | O que saiu |
|---|---|
| 14 arquivos, 38 trocas | igual, mais as 3 do `maos-r22.js` |
| regra 15: onze linhas | onze, nos sete arquivos previstos |

## Defeitos achados

**A pergunta 5 da proposta fiscal cita só o marco 8** (`emissao-fiscal-onde-mora-o-certificado.md`, *"se no marco 8 gerar a
cobrança do Pix em nome do lojista?"*), **e o marco 4 também cria a cobrança** (`pagamento.md`, passo 1: *"cria a cobrança no
PSP"*). A pergunta ao advogado precisa alcançar os dois. O gatilho da ADR-091 já diz isso; a proposta não foi tocada.

**Os 16 não bloqueantes da v1.** A v2 resolveu só parte do 2:

1. A busca da regra 15 é estreita: não acha `liquidacao.md`:437, *"ampliam o alcance"* no PRD e no README, a ADR-086:32, nem as
   frases da permissão (`PRD.md`:141, `estabelecimento.md`:114, `catalogo.md`:194, ADR-065:100).
2. Linhas 51 e 100 do razão sem menção; a 57 e a 58 a v2 passou a citar.
3. A 106 vai para "Disparou e não produziu nada", mas a ADR-090 decide parte do que ela pedia.
4. Trabalho futuro fora de gatilho: a emenda da ADR-077, a ADR-090, a `pronto-para-vender.md` e a emenda fiscal. **A pergunta
   sobre o documento e o fuso da loja não tem linha no razão.**
5. A proposta dos agentes cita *"ficar com o relacionamento"*; o `PRD.md`:31 diz *"ficarem"*, e fala de marketplaces.
6. A ADR-091 cita o §10.1 do PRD sem as emendas de 18/10 e 17/11.
7. Frases universais sem comando: ADR-091 (a ordem entre o 8 e o 9), `o-cardapio-por-foto.md` (o meio a meio) e as linhas 150 e
   152 do razão.
8. O gatilho da ADR-090 é prazo, e não condição: *"Antes dela entram…"*.
9. A `pronto-para-vender.md` escolhe Python sem decisão registrada.
10. A mesma proposta afirma *"sem valor mínimo"* na nota de entrega, e a emenda fiscal pergunta *"de qualquer valor?"*.
11. O pacote se apoia na `n2/`, que está fora do git, e as datas do pedido divergem: 13/12 aqui, 24/12 no relatório da N-2.
12. `o-cardapio-por-link.md` e `o-lancamento-…` citam linhas do PRD que esta rodada empurrou.
13. As premissas P4 a P6 não dizem quando foram medidas.
14. A 1.2i no `marco-1.md` não traz *"o documento e o fuso têm regra própria"*, que o PRD traz.
15. *"emenda a 077"* é forma nova no índice das decisões.
16. O controle da busca por CPF olha outra pasta, e não a da busca.

**Os novos da v2:** o §0 não traz o nome inteiro da versão; o pacote diz que as seis fontes foram relidas em 27/12, e a [3] e a
[4] são de 26/12; o preço das mensagens contradiz o PRD §9 sem emenda; a 3.1h conta no marco 2 e a linha 57 segue aberta; e a
emenda citada na proposta dos agentes não traz o endereço que o PRD ganhou.

## O razão

| | antes | depois |
|---|---|---|
| recorte estreito | 119 | 124 |
| vindas do recorte | 63 | 67 |
| contam | 140 | 149 |
| numeradas | 143 | 152, sem buraco |
| segunda passada | 28 | 28 |
