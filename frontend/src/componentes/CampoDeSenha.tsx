import { useEffect, useRef, useState, type ComponentProps } from 'react';

import { Campo } from './Campo';

/**
 * O campo de senha com o olho: quem digita pode conferir o que escreveu (ADR-090, Decisão 5).
 *
 * **Nasce escondida, e a escolha não é guardada:** sair da tela e voltar esconde de novo, e enviar o
 * formulário também. O campo ouve o `submit` do formulário em que está, e quem o usa não faz nada. Não é
 * uma `key`: remontar o campo tiraria o foco dele.
 *
 * **O corretor e a maiúscula automática ficam desligados.** Mostrada, a senha é um campo de texto
 * comum para o navegador, e o corretor ortográfico avançado manda o texto para fora da máquina. O
 * `autoComplete` de quem usa o campo continua valendo, e é por ele que o gerenciador de senhas o
 * reconhece nas duas formas.
 *
 * O botão é `type="button"`: sem isso, conferir a senha enviaria o formulário.
 */
export function CampoDeSenha(
  props: Omit<
    ComponentProps<typeof Campo>,
    'type' | 'dentro' | 'spellCheck' | 'autoCapitalize' | 'autoCorrect'
  >,
) {
  const [visivel, definirVisivel] = useState(false);
  const olho = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const formulario = olho.current?.form;
    const esconder = () => definirVisivel(false);
    formulario?.addEventListener('submit', esconder);
    return () => formulario?.removeEventListener('submit', esconder);
  }, []);

  return (
    <Campo
      {...props}
      type={visivel ? 'text' : 'password'}
      spellCheck={false}
      autoCapitalize="none"
      autoCorrect="off"
      dentro={
        <button
          ref={olho}
          type="button"
          aria-label={visivel ? 'Esconder o que foi digitado' : 'Mostrar o que foi digitado'}
          onClick={() => definirVisivel((atual) => !atual)}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-md text-slate-500 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 dark:text-slate-400 dark:hover:text-white"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          >
            <path d="M3 12c3-4.6 6-6.5 9-6.5s6 1.9 9 6.5c-3 4.6-6 6.5-9 6.5S6 16.6 3 12Z" />
            <circle cx="12" cy="12" r="2.75" />
            {visivel && <path d="M5 19 19 5" />}
          </svg>
        </button>
      }
    />
  );
}
