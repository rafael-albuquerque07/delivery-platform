import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import { SessaoProvider } from '../auth/SessaoProvider';
import { CadastrarPage } from '../paginas/CadastrarPage';
import { EntrarPage } from '../paginas/EntrarPage';
import { CampoDeSenha } from './CampoDeSenha';

const senha = () => screen.getByLabelText<HTMLInputElement>('Senha');
const olho = (nome: string) => screen.getByRole('button', { name: nome });

describe('CampoDeSenha · o olho', () => {
  it('1 · nasce escondida; o olho mostra, e o segundo toque esconde — sem perder o que foi digitado', async () => {
    render(<CampoDeSenha rotulo="Senha" defaultValue="pizza-boa" />);
    expect(senha().type).toBe('password');

    await userEvent.click(olho('Mostrar o que foi digitado'));
    expect(senha().type).toBe('text');
    expect(senha().value).toBe('pizza-boa');

    await userEvent.click(olho('Esconder o que foi digitado'));
    expect(senha().type).toBe('password');
  });

  it('2 · conferir a senha não envia o formulário', async () => {
    const enviar = vi.fn();
    render(
      <form onSubmit={enviar}>
        <CampoDeSenha rotulo="Senha" />
      </form>,
    );

    await userEvent.click(olho('Mostrar o que foi digitado'));

    expect(enviar).not.toHaveBeenCalled();
  });

  it('3 · mostrada, a senha não passa pelo corretor, e o gerenciador de senhas ainda a reconhece', async () => {
    render(<CampoDeSenha rotulo="Senha" autoComplete="current-password" />);

    await userEvent.click(olho('Mostrar o que foi digitado'));

    expect(senha()).toHaveAttribute('spellcheck', 'false');
    expect(senha()).toHaveAttribute('autocapitalize', 'none');
    expect(senha()).toHaveAttribute('autocomplete', 'current-password');
  });

  it('4 · o olho está no login e no cadastro da conta', async () => {
    const tela = render(
      <MemoryRouter>
        <SessaoProvider>
          <EntrarPage />
        </SessaoProvider>
      </MemoryRouter>,
    );
    expect(senha().type).toBe('password');
    expect(olho('Mostrar o que foi digitado')).toBeInTheDocument();
    tela.unmount();

    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response(null, { status: 202 }))),
    );
    render(
      <MemoryRouter>
        <SessaoProvider>
          <CadastrarPage />
        </SessaoProvider>
      </MemoryRouter>,
    );
    await userEvent.type(screen.getByLabelText('Telefone'), '81999990000');
    await userEvent.click(screen.getByRole('button', { name: 'Pedir código' }));
    await screen.findByLabelText('Código de verificação');
    expect(senha().type).toBe('password');
    expect(olho('Mostrar o que foi digitado')).toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  it('5 · mostrada, a senha se esconde ao enviar, sem perder o que foi digitado', async () => {
    render(
      <form onSubmit={(evento) => evento.preventDefault()}>
        <CampoDeSenha rotulo="Senha" defaultValue="pizza-boa" />
        <button type="submit">Entrar</button>
      </form>,
    );
    await userEvent.click(olho('Mostrar o que foi digitado'));
    expect(senha().type).toBe('text');

    await userEvent.type(senha(), '{Enter}');

    expect(senha().type).toBe('password');
    expect(senha().value).toBe('pizza-boa');
    expect(senha()).toHaveFocus();
  });
});
