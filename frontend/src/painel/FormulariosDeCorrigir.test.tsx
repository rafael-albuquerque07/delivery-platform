import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

import { ErroDaApi } from '../api/cliente';
import { guardar } from '../auth/armazenamento';
import { SessaoProvider } from '../auth/SessaoProvider';
import { ProdutoAberto } from './ProdutoAberto';

vi.mock('../api/cliente', async () => {
  const real = await vi.importActual<typeof import('../api/cliente')>('../api/cliente');
  return { ...real, chamar: vi.fn() };
});

const { chamar } = await import('../api/cliente');
const chamarFalso = chamar as unknown as Mock;

const CARDAPIO = '/api/v1/merchants/loja-1/catalog';
type Opcoes = { metodo?: string; corpo?: unknown } | undefined;

let produto: Record<string, unknown>;
let recusa: ErroDaApi | null;

beforeEach(() => {
  guardar({ token: 't.o.k', expiraEm: Date.now() + 1_800_000 });
  recusa = null;
  produto = {
    id: 'p-1',
    nome: 'Calabresa',
    descricao: 'Com cebola',
    precoBase: 38,
    categoriaId: 's-piz',
    modoDeControle: 'QUALITATIVO',
    estadoDePublicacao: 'ATIVO',
    disponibilidade: 'DISPONIVEL',
    vendavel: true,
    gruposDeOpcoes: [
      {
        id: 'g-tam',
        nome: 'Tamanho',
        minEscolhas: 1,
        maxEscolhas: 1,
        ordem: 0,
        opcoes: [
          { id: 'o-med', nome: 'Média', acrescimo: 0, ordem: 0, disponibilidade: 'DISPONIVEL' },
          { id: 'o-gra', nome: 'Grande', acrescimo: 15.5, ordem: 1, disponibilidade: 'DISPONIVEL' },
        ],
      },
    ],
  };
  chamarFalso.mockImplementation((caminho: string, opcoes?: Opcoes) => {
    if (opcoes?.metodo === 'PUT') {
      return recusa === null ? Promise.resolve(produto) : Promise.reject(recusa);
    }
    if (caminho.endsWith('/categorias')) {
      return Promise.resolve([
        { id: 's-beb', nome: 'Bebidas', ordem: 0 },
        { id: 's-piz', nome: 'Pizzas', ordem: 1 },
      ]);
    }
    return Promise.resolve(produto);
  });
});

afterEach(() => {
  cleanup();
  chamarFalso.mockReset();
});

function montar(podeMontar = true) {
  render(
    <SessaoProvider>
      <ProdutoAberto
        estabelecimentoId="loja-1"
        produtoId="p-1"
        podeMarcar={false}
        podeMontar={podeMontar}
        aoVoltar={() => {}}
      />
    </SessaoProvider>,
  );
}

function puts(): [string, unknown][] {
  return (chamarFalso.mock.calls as [string, Opcoes][])
    .filter(([, o]) => o?.metodo === 'PUT')
    .map(([caminho, o]) => [caminho.slice(CARDAPIO.length), o?.corpo]);
}

async function abrir(nome: string): Promise<HTMLElement> {
  await userEvent.click(await screen.findByRole('button', { name: nome }));
  return screen.findByRole('form', { name: nome });
}

const campo = (tela: HTMLElement, rotulo: string) =>
  within(tela).getByLabelText<HTMLInputElement>(rotulo);
const digitar = (tela: HTMLElement, rotulo: string, value: string) =>
  fireEvent.change(campo(tela, rotulo), { target: { value } });
const salvar = (tela: HTMLElement) =>
  userEvent.click(within(tela).getByRole('button', { name: 'Salvar' }));

describe('Corrigir o cardápio', () => {
  it('1 · o produto abre preenchido, manda os cinco campos, e a tela relê', async () => {
    montar();
    const tela = await abrir('Corrigir Calabresa');
    expect(campo(tela, 'Preço').value).toBe('38');
    expect(campo(tela, 'Seção').value).toBe('s-piz');
    expect(within(tela).getByText(/Este produto está no cardápio/)).toBeInTheDocument();

    digitar(tela, 'Nome', 'Calabresa acebolada');
    digitar(tela, 'Preço', '42,50');
    digitar(tela, 'Descrição (opcional)', '');
    await userEvent.selectOptions(within(tela).getByLabelText('Seção'), 'Bebidas');
    produto = { ...produto, nome: 'Calabresa acebolada', precoBase: 42.5 };
    await salvar(tela);

    expect(await screen.findByRole('heading', { name: 'Calabresa acebolada' })).toBeInTheDocument();
    expect(screen.getByText('R$ 42,50')).toBeInTheDocument();
    expect(screen.queryByRole('form', { name: /^Corrigir/ })).toBeNull();
    expect(puts()).toEqual([
      [
        '/produtos/p-1',
        {
          categoriaId: 's-beb',
          nome: 'Calabresa acebolada',
          descricao: '',
          precoBase: 42.5,
          modoDeControle: 'QUALITATIVO',
        },
      ],
    ]);
  });

  it('2 · a recusa aparece como veio, o digitado fica, e ela sai quando o campo muda', async () => {
    const frase = 'para publicar, «Calabresa» precisa de preço maior que zero';
    recusa = new ErroDaApi(400, frase);
    montar();
    const tela = await abrir('Corrigir Calabresa');

    digitar(tela, 'Preço', '0');
    await salvar(tela);
    expect((await within(tela).findByRole('alert')).textContent).toBe(frase);
    expect(campo(tela, 'Preço').value).toBe('0');

    digitar(tela, 'Preço', '38');
    expect(within(tela).queryByRole('alert')).toBeNull();
  });

  it('3 · corrige o nome e os limites do grupo, com o produto no ar', async () => {
    montar();
    const tela = await abrir('Corrigir Tamanho');
    expect(campo(tela, 'Mínimo de escolhas').value).toBe('1');

    digitar(tela, 'Nome do grupo', 'Tamanhos');
    digitar(tela, 'Máximo de escolhas', '2');
    await salvar(tela);

    await screen.findByRole('button', { name: 'Corrigir Tamanho' });
    expect(puts()).toEqual([
      ['/produtos/p-1/grupos/g-tam', { nome: 'Tamanhos', minEscolhas: 1, maxEscolhas: 2 }],
    ]);
  });

  it('4 · muda o preço de um tamanho só: o PUT vai à opção certa', async () => {
    montar();
    const tela = await abrir('Corrigir Grande');
    expect(campo(tela, 'Acréscimo').value).toBe('15,5');

    digitar(tela, 'Acréscimo', '18');
    await salvar(tela);

    await screen.findByRole('button', { name: 'Corrigir Grande' });
    expect(puts()).toEqual([
      ['/produtos/p-1/grupos/g-tam/opcoes/o-gra', { nome: 'Grande', acrescimo: 18 }],
    ]);
  });

  it('5 · um formulário por vez, e cancelar fecha sem mandar nada', async () => {
    montar();
    await abrir('Corrigir Tamanho');
    const opcao = await abrir('Corrigir Média');
    expect(screen.queryByRole('form', { name: 'Corrigir Tamanho' })).toBeNull();

    await userEvent.click(within(opcao).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('form', { name: /^Corrigir/ })).toBeNull();
    expect(puts()).toHaveLength(0);
  });

  it('6 · sem ALTERAR_PRODUTO não há o que corrigir, e a descrição aparece para todos', async () => {
    montar(false);

    expect(await screen.findByText('Com cebola')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Corrigir/ })).toBeNull();
  });

  it('7 · o produto cuja seção não existe mais pede uma, e não troca pela primeira', async () => {
    produto = { ...produto, categoriaId: 's-sumiu' };
    montar();
    const tela = await abrir('Corrigir Calabresa');

    expect(campo(tela, 'Seção').value).toBe('s-sumiu');
    expect(within(tela).getByRole('option', { name: 'Escolha a seção' })).toBeInTheDocument();
  });

  it('8 · as seções que não carregam dão um aviso, e o Cancelar fecha', async () => {
    const real = chamarFalso.getMockImplementation()!;
    chamarFalso.mockImplementation((caminho: string, opcoes?: Opcoes): unknown =>
      caminho.endsWith('/categorias')
        ? Promise.reject(new ErroDaApi(500, undefined))
        : real(caminho, opcoes),
    );
    montar();
    await userEvent.click(await screen.findByRole('button', { name: 'Corrigir Calabresa' }));
    expect(await screen.findByText(/Não deu para carregar as seções/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByText(/Não deu para carregar as seções/)).toBeNull();
  });
});
