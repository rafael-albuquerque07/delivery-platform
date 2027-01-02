# ADR-091 — Vende-se completo: o atendente e o fiscal vêm antes da primeira venda

- **Status:** aceita · **emendada em 28/12/2026**: o cartão online cai na conta do lojista, como o Pix (R-23) · **emendada em 02/01/2027**: a maquininha ligada entra no marco 8, e não segura a venda (R-29)
- **Data:** 27/12/2026
- **Rodada:** R-22
- **Relacionada:** ADR-083 (a primeira porta é o painel, e o canal vem logo depois), ADR-075 (o 7a), ADR-013 (o dado da
  conversa e o provedor); PRD §9, §10 e §10.1; H9.1 a H9.3 e H10.1; as propostas `pronto-para-vender.md`,
  `o-harness-do-assistente.md` e `emissao-fiscal-onde-mora-o-certificado.md`

## Contexto

O PRD diz, no §10.1, que *"Ao fim do marco 6 existe produto completo"* e que *"Nenhum marco posterior é necessário
para que isso funcione"*, sob o título *"Ponto de parada com produto vendável"*. **E a ordem punha o marco 8 antes do
9**, pelos números.

**Em 26/12/2026 o Rafael decidiu** que não vende por partes: no dia da primeira venda, o atendente com interpretação
automática e a emissão fiscal têm de estar funcionando.

## Decisão

> **A primeira venda espera o atendente do marco 9 e a emissão fiscal do marco 8, nesta ordem. O pagamento online, que
> também é do marco 8, não a segura.**

*A segunda frase é do Rafael, de 27/12/2026.*

**A ordem de construção:** 1 · 2 · 3 · 7a · 4 · 5 · 6 · 7b · 9 · 8, a nota · **venda** · 10 · 11. O pagamento online do 8
não tem lugar marcado nesta ordem: o Rafael o decide na rodada que o desenhar. *Os números não mudam*, pelo
motivo da ADR-075 §2.

1. **O 9 antes do 8.** O leiaute do documento fiscal está mudando — *"Quatro versões da nota técnica em três
   meses"*, diz a proposta fiscal, no D2 —, e o que se constrói por último se refaz menos. *A ordem entre os dois foi
   confirmada pelo Rafael em 26/12/2026.*
2. **O que o 9 e a nota pedem dos outros marcos vem no marco do outro**, e não no fim: a lista está em
   `docs/propostas/pronto-para-vender.md`.
3. **O fiscal não espera mais o primeiro lojista pagante.** O §3-B da proposta fiscal mantinha o projeto sem emitir
   nota de verdade até ele, que traria o CNPJ e o contador. Agora os dois precisam vir antes. As regras R3 a R6 dela
   continuam: nenhum certificado de lojista guardado, emitir é configuração da loja, o Pix é do lojista, nenhum XML à
   mão.
4. **No pagamento online do marco 8, o Pix cai na conta do lojista, e a plataforma só registra**, até um advogado ler o
   art. 22 da LC 214/2025, o que a proposta fiscal recomenda *"antes de o marco 8 ser desenhado"* (D4). *Decisão do
   Rafael, de 27/12/2026.* Era a regra R5 da proposta, e deixa de ser só dela. O Pix na entrega, do marco 4, com o QR
   dinâmico da H5.3, não muda por esta ADR.

**O que esta ADR não decide:** o modelo, se ele se treina, onde se hospeda, o provedor fiscal e quem é a loja do
piloto. Estão na proposta, com gatilho.

## Consequências

**O §10.1 continua verdadeiro para a operação** — ao fim do marco 6, a loja trabalha —, e deixa de dizer quando se
vende.

**A receita e a primeira reclamação de um lojista chegam mais tarde.** É o preço maior desta decisão: três marcos a
mais sem ninguém pagando. O que a proposta sugere contra isso é um piloto sem cobrança, com uma loja, a partir do
marco 6.

**O produto passa a depender de gente antes de vender:** um contador e um advogado, que o projeto não tem
(proposta fiscal, §3-B).

**O critério posterior na ordem muda de lado.** A regra 2 do `fechar-marco.md` e o §10 do PRD anotam o que *"entra a
partir do marco N"* pela ordem de construção. Nenhum critério de hoje depende da ordem entre o 8 e o 9.

## Alternativas consideradas

**Vender ao fim do marco 6 ou do 7a, e o resto depois.** Receita e uso real mais cedo. **Não escolhida pelo Rafael em
26/12/2026.**

**Vender com a emissão fiscal simulada.** **Não escolhida:** a nota é parte do que ele chama de funcional.

**Renumerar os marcos.** Recusada pela ADR-075 §2: cada referência a *"marco N"* envelheceria.

## Gatilho escrito

**Nenhum.** O que esta decisão adia tem gatilho na proposta `pronto-para-vender.md`. A leitura do art. 22 se abre com a
loja do piloto (razão, linha 151): a resposta diz se a Decisão 4 continua, e se o QR do marco 4, que também cria a
cobrança, pode ser usado por uma loja de verdade.

## Emenda de 28/12/2026, R-23 — o cartão online cai na conta do lojista, como o Pix

**Decisão do Rafael, de 28/12/2026: o cartão segue a mesma regra do Pix.** No pagamento online do marco 8, o crédito e o débito caem
sempre na conta do lojista no provedor, e nunca na da plataforma. A Decisão 4 falava só do Pix.

**Vale também a outra metade dela, nas palavras do Rafael:** *"A plataforma só registra, até um advogado ler o art. 22."* É o da
LC 214/2025. Criar a cobrança do
cartão em nome do lojista levanta a mesma dúvida que criar a do Pix, e a pergunta 5 da proposta fiscal passa a citar os dois.

**Com isso, a plataforma não custodia pagamento nenhum**, na porta nem online. A P1 do PRD diz *"na maioria das transações"*: continua
verdadeira, e não muda aqui. O valor `PLATAFORMA` do `responsavelCustodia` (ADR-009) fica sem caso que o use.

**O que não muda:** o cartão na maquininha do lojista e o Pix na entrega, do marco 4.

## Emenda de 02/01/2027, R-29 — a maquininha ligada entra no marco 8, e não segura a venda

O marco 8 ganha a maquininha ligada ao sistema (ADR-099), ao lado do pagamento online e da nota. **Como o pagamento online, ela não
segura a primeira venda.** O dinheiro cai na conta do lojista, como nas outras duas formas.

Também como ele, não tem lugar marcado na ordem.

**A loja do piloto é do Simples Nacional ou MEI.** *Decisão do Rafael, de 02/01/2027.* Em Pernambuco, pela leitura de quem escreveu a ADR-099, a
que não é precisaria do pagamento ligado à nota para receber no balcão, na mesa ou na retirada, e aí a maquininha ligada seguraria a venda. O
contador confirma a dispensa, com as perguntas que a proposta fiscal lista, quando a loja do piloto aceitar (linha 151 do razão).
