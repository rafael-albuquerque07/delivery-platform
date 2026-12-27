import { useState } from 'react';

import { fraseDaRecusa } from '../api/cardapio';
import { useSessao } from '../auth/useSessao';

/** O estado de uma gravação: enviando, a recusa que voltou, e o "salvo". */
export function useGravacao(fraseDo403: string, falha: string) {
  const token = useSessao().sessao?.token;
  const [enviando, definirEnviando] = useState(false);
  const [recusa, definirRecusa] = useState<string | null>(null);
  const [salvo, definirSalvo] = useState(false);

  async function gravar<R>(enviar: (token: string) => Promise<R>, aoGravar: (r: R) => void) {
    if (token === undefined) return;
    definirEnviando(true);
    definirRecusa(null);
    definirSalvo(false);
    try {
      aoGravar(await enviar(token));
      definirSalvo(true);
    } catch (erro) {
      const frase = fraseDaRecusa(erro, { 403: fraseDo403 }, falha);
      if (frase !== null) definirRecusa(frase);
    } finally {
      definirEnviando(false);
    }
  }

  /** O campo mudou: o "salvo" e a recusa deixam de valer (ADR-067 §5). */
  function mexeu() {
    definirSalvo(false);
    definirRecusa(null);
  }

  return { enviando, recusa, salvo, gravar, mexeu };
}
