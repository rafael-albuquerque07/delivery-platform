import type { ReactNode } from 'react';

import { fraseDaRecusa } from '../api/cardapio';
import type { Recurso } from '../api/useRecurso';
import { Aviso } from '../componentes/Aviso';

/** Um bloco da configuração: o título, o que ele é, e a leitura do sub-recurso dele (ADR-082 §1). */
export function Bloco<T>({
  titulo,
  descricao,
  recurso,
  carregando,
  semPermissao,
  falha,
  children,
}: {
  titulo: string;
  descricao: string;
  recurso: Recurso<T>;
  carregando: string;
  semPermissao: string;
  falha: string;
  children: (dados: T) => ReactNode;
}) {
  const frase =
    recurso.estado === 'erro' ? fraseDaRecusa(recurso.erro, { 403: semPermissao }, falha) : null;
  return (
    <section className="flex flex-col gap-4">
      <header>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">{titulo}</h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{descricao}</p>
      </header>
      {recurso.estado === 'carregando' && (
        <p className="text-sm text-slate-600 dark:text-slate-400">{carregando}</p>
      )}
      {frase !== null && <Aviso tom="erro">{frase}</Aviso>}
      {recurso.estado === 'pronto' && children(recurso.dados)}
    </section>
  );
}
