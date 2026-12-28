import type { NovoProduto } from '../api/cardapio';

export type ModoDeControle = NovoProduto['modoDeControle'];

/** Os modos vêm do contrato; o rótulo é daqui. O `Record` exige do typecheck todos eles. */
export const MODOS: Record<ModoDeControle, string> = {
  QUALITATIVO: 'Pode acabar no dia — uma pizza, um sabor',
  SEM_CONTROLE: 'Não acaba — um refrigerante em lata',
};
