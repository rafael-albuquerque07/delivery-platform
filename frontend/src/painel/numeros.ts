/** Texto do formulário para o número do contrato — leitura, não conta. Vazio vira `NaN`. */
export function numeroDe(texto: string): number {
  return texto.trim() === '' ? Number.NaN : Number(texto.replace(',', '.'));
}

export function textoDe(valor: number | undefined): string {
  return valor === undefined ? '' : String(valor).replace('.', ',');
}
