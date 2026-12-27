// E-11 — os quatro javadocs que o revisor-de-diff achou, depois do aplica-e11.mjs. Só comentário.
const fs = require('node:fs');
const J = 'backend/services/merchant-service/src/main/java/com/deliveryplatform/merchant/';
const T = [
  ['domain/model/Permissao.java', `     * A configuração da loja inteira — o horário de funcionamento desde a E-4, e o que
     * mais da H1.2 ganhar rota (ADR-073 §2). Ampla de propósito: ninguém pediu "pode
`, `     * A configuração da loja inteira — o horário de funcionamento desde a E-4 (ADR-073 §2), o
     * resto da H1.2 desde a E-9 e a E-11 (ADR-092), e as áreas desde a E-10; a pausa não tem rota.
     * O documento pede também o papel de administrador. Ampla de propósito: ninguém pediu "pode
`],
  ['api/error/TratadorDeErros.java', `nulo, ou mais longo do
     * que o DTO aceita: o nome da área de entrega, o bairro e o CEP das condições (ADR-089), e o
     * nome, o endereço e o bairro da loja (E-11).`, `nulo, ou maior do
     * que o DTO aceita: o nome da área de entrega, o bairro e o CEP das condições (ADR-089), e o
     * nome, o endereço, o bairro e o fundo de troco da loja (E-11).`],
  ['application/port/in/ConsultarOperacao.java', ` a leitura do pedido mínimo e do desconto de
 * retirada (ADR-080). Exige {@code CONFIGURAR_LOJA}, como a escrita: quem lê é quem vai trocar.`, ` a leitura do pedido mínimo, do desconto de
 * retirada (ADR-080) e das modalidades (ADR-092). Exige {@code CONFIGURAR_LOJA}, como a escrita:
 * quem lê é quem vai trocar.`],
  ['application/usecase/ConsultarOperacaoService.java', ' * A leitura do pedido mínimo e do desconto de retirada (ADR-080), no molde do\n',
    ' * A leitura do pedido mínimo, do desconto de retirada (ADR-080) e das modalidades (ADR-092), no molde do\n'],
];
const saida = T.map(([f, a, b]) => {
  const x = fs.readFileSync(J + f, 'utf8');
  if (x.split(a).length !== 2) throw new Error('não casa uma vez: ' + f);
  return [J + f, x.replace(a, () => b)];
});
for (const [p, x] of saida) fs.writeFileSync(p, x);
console.log('ok, maos-diff: ' + saida.length + ' javadocs');
