/**
 * O telefone, o documento e a data como uma pessoa os lê. Só a forma: o servidor aceita a máscara de
 * volta (ADR-092), e o que não tem o tamanho esperado aparece como veio.
 */
export function telefoneLegivel(e164: string | undefined): string {
  const partes = /^\+55(\d{2})(\d{4,5})(\d{4})$/.exec(e164 ?? '');
  return partes === null ? (e164 ?? '') : `(${partes[1]}) ${partes[2]}-${partes[3]}`;
}

export function documentoLegivel(digitos: string | undefined): string {
  const texto = digitos ?? '';
  if (/^\d{11}$/.test(texto)) {
    return texto.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }
  if (/^\d{14}$/.test(texto)) {
    return texto.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  }
  return texto;
}

const DATA = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

export function dataLegivel(instante: string | undefined): string {
  return instante === undefined ? '' : DATA.format(new Date(instante));
}
