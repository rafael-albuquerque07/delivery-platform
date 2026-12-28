import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

import { ErroDaApi } from '../api/cliente';
import { guardar } from '../auth/armazenamento';
import { SessaoProvider } from '../auth/SessaoProvider';
import { CardapioPorSecao } from './CardapioPorSecao';

vi.mock('../api/cliente', async () => {
  const real = await vi.importActual<typeof import('../api/cliente')>('../api/cliente');
  return { ...real, chamar: vi.fn() };
});

const { chamar } = await import('../api/cliente');
const chamarFalso = chamar as unknown as Mock;

const CARDAPIO = '/api/v1/merchants/p1/catalog';
const DA_SECAO = '/categorias/s-piz/meio-a-meio';
type Opcoes = { metodo?: string; corpo?: unknown } | undefined;
type Corpo = { aceita?: boolean; regra?: string; nome?: string };

let secao: Record<string, unknown>;
let conjuntos: unknown[];
let recusa: ErroDaApi | null;
let publicacaoDoCamarao: string;

const sabor = (id: string, nome: string) => ({
  id,
  nome,
  categoriaId: 's-piz',
  ordem: 0,
  precoBase: 40,
  vendavel: true,
  estadoDePublicacao: 'ATIVO',
  aceitaMeioAMeio: true,
});

beforeEach(() => {
  guardar({ token: 't.o.k', expiraEm: Date.now() + 1_800_000 });
  recusa = null;
  publicacaoDoCamarao = 'ATIVO';
  secao = { id: 's-piz', nome: 'Pizzas', ordem: 0, ativa: true };
  conjuntos = [
    {
      sabores: [
        { produtoId: 'a', nome: 'Calabresa' },
        { produtoId: 'b', nome: 'Camarão' },
      ],
      escolhas: [{ grupo: 'Tamanho', opcoes: ['Média', 'Grande'] }],
    },
  ];
  chamarFalso.mockImplementation((caminho: string, opcoes?: Opcoes) => {
    const rota = caminho.slice(CARDAPIO.length);
    const corpo = (opcoes?.corpo ?? {}) as Corpo;
    if (opcoes?.metodo === 'PUT') {
      if (recusa !== null) return Promise.reject(recusa);
      if (rota === DA_SECAO) {
        // O servidor de verdade: ligada sem regra é a média, e desligada não tem regra.
        secao = { ...secao, meioAMeio: corpo.aceita ? (corpo.regra ?? 'MEDIA') : undefined };
        return Promise.resolve(secao);
      }
      if (rota === '/categorias/s-piz') {
        secao = { ...secao, nome: corpo.nome };
        return Promise.resolve(secao);
      }
      return Promise.resolve({ ...sabor('b', 'Camarão'), aceitaMeioAMeio: corpo.aceita });
    }
    if (opcoes?.metodo === 'DELETE') {
      return Promise.resolve({ ...sabor('b', 'Camarão'), estadoDePublicacao: 'INATIVO' });
    }
    if (rota === '/categorias') return Promise.resolve([secao]);
    if (rota === DA_SECAO) return Promise.resolve(conjuntos);
    return Promise.resolve({
      conteudo: [
        sabor('a', 'Calabresa'),
        { ...sabor('b', 'Camarão'), estadoDePublicacao: publicacaoDoCamarao },
      ],
      pagina: 0,
      tamanho: 100,
      total: 2,
    });
  });
});

afterEach(() => {
  cleanup();
  chamarFalso.mockReset();
});

function montar(podeAlterar = true) {
  render(
    <SessaoProvider>
      <CardapioPorSecao estabelecimentoId="p1" podePublicar={podeAlterar} podeTirarDoAr />
    </SessaoProvider>,
  );
}

function chamadas(rota: string, metodo?: string): unknown[] {
  return (chamarFalso.mock.calls as [string, Opcoes][])
    .filter(([caminho, o]) => caminho === CARDAPIO + rota && o?.metodo === metodo)
    .map(([, o]) => o?.corpo);
}

async function clicar(nome: string) {
  await userEvent.click(await screen.findByRole('button', { name: nome }));
}
const caixa = (nome: string) => screen.getByRole<HTMLInputElement>('checkbox', { name: nome });
const LIGAR = 'Vender com dois sabores os produtos desta seção';

describe('A seção: o nome e o meio a meio', () => {
  it('1 · renomeia a seção no título dela, sem reler o cardápio', async () => {
    montar();
    await clicar('Renomear Pizzas');
    fireEvent.change(screen.getByLabelText('Nome da seção'), {
      target: { value: 'Pizzas salgadas' },
    });
    await clicar('Salvar');

    expect(await screen.findByRole('heading', { name: 'Pizzas salgadas' })).toBeInTheDocument();
    expect(chamadas('/categorias/s-piz', 'PUT')).toEqual([{ nome: 'Pizzas salgadas' }]);
    expect(chamadas('/categorias')).toHaveLength(1);
    expect(screen.getByText('Calabresa')).toBeInTheDocument();
  });

  it('2 · liga o meio a meio: a média já vem escolhida, e o título passa a dizer que está ligado', async () => {
    montar();
    await clicar('Meio a meio de Pizzas');
    expect(screen.queryByRole('radio')).toBeNull();

    await userEvent.click(caixa(LIGAR));
    expect(screen.getByRole('radio', { name: 'A média dos dois sabores' })).toBeChecked();
    expect(screen.queryByRole('note')).toBeNull();
    await clicar('Salvar meio a meio');

    expect(await screen.findByText('Meio a meio salvo.')).toBeInTheDocument();
    expect(chamadas(DA_SECAO, 'PUT')).toEqual([{ aceita: true, regra: 'MEDIA' }]);
    expect(screen.getByRole('button', { name: 'Meio a meio de Pizzas' })).toHaveTextContent(
      'Meio a meio: ligado',
    );
  });

  it('3 · escolher a mais cara mostra o aviso dos Procons antes de salvar, e não impede', async () => {
    montar();
    await clicar('Meio a meio de Pizzas');
    await userEvent.click(caixa(LIGAR));
    await userEvent.click(screen.getByRole('radio', { name: 'O preço do sabor mais caro' }));

    expect(screen.getByRole('note')).toHaveTextContent(/Procons que consideram abusivo/);
    expect(chamadas(DA_SECAO, 'PUT')).toHaveLength(0);
    await clicar('Salvar meio a meio');
    await screen.findByText('Meio a meio salvo.');
    expect(chamadas(DA_SECAO, 'PUT')).toEqual([{ aceita: true, regra: 'MAIS_CARA' }]);
  });

  it('4 · desligar não manda regra, e religar começa da média', async () => {
    secao = { ...secao, meioAMeio: 'MAIS_CARA' };
    montar();
    await clicar('Meio a meio de Pizzas');
    await userEvent.click(caixa(LIGAR));
    await clicar('Salvar meio a meio');
    await screen.findByText('Meio a meio salvo.');
    expect(chamadas(DA_SECAO, 'PUT')).toEqual([{ aceita: false }]);

    await userEvent.click(caixa(LIGAR));
    expect(screen.getByRole('radio', { name: 'A média dos dois sabores' })).toBeChecked();
  });

  it('5 · tira um sabor da mistura no toque: ele vira "só inteira", e a conta de quais combinam é refeita', async () => {
    secao = { ...secao, meioAMeio: 'MEDIA' };
    montar();
    await clicar('Meio a meio de Pizzas');
    expect(await screen.findByText(/combinam entre si/)).toBeInTheDocument();
    expect(screen.queryByText('só inteira')).toBeNull();

    await userEvent.click(caixa('Camarão'));

    expect(await screen.findByText('só inteira')).toBeInTheDocument();
    expect(caixa('Camarão')).not.toBeChecked();
    expect(chamadas('/produtos/b/meio-a-meio', 'PUT')).toEqual([{ aceita: false }]);
    await waitFor(() => expect(chamadas(DA_SECAO)).toHaveLength(2));
  });

  it('6 · mostra os que não combinam, com o tamanho de cada conjunto — como o servidor os separou', async () => {
    conjuntos = [
      {
        sabores: [{ produtoId: 'a', nome: 'Calabresa' }],
        escolhas: [{ grupo: 'Tamanho', opcoes: ['Média', 'Grande'] }],
      },
      {
        sabores: [{ produtoId: 'b', nome: 'Camarão' }],
        escolhas: [{ grupo: 'Tamanho', opcoes: ['M', 'G'] }],
      },
    ];
    montar();
    await clicar('Meio a meio de Pizzas');

    const lista = within(await screen.findByRole('list', { name: 'Sabores que combinam' }));
    expect(lista.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Calabresa — Tamanho: Média, Grande',
      'Camarão — Tamanho: M, G',
    ]);
  });

  it('7 · com um sabor só no cardápio, diz que faltam dois — e não que todos combinam', async () => {
    conjuntos = [{ sabores: [{ produtoId: 'a', nome: 'Calabresa' }], escolhas: [] }];
    montar();
    await clicar('Meio a meio de Pizzas');

    expect(await screen.findByText(/pelo menos dois sabores no cardápio/)).toBeInTheDocument();
    expect(screen.queryByText(/combinam entre si/)).toBeNull();
  });

  it('8 · sem ALTERAR_PRODUTO, nem renomear nem meio a meio aparecem', async () => {
    montar(false);
    await screen.findByText('Calabresa');

    expect(screen.queryByRole('button', { name: /Renomear|Meio a meio/ })).toBeNull();
  });

  it('9 · a recusa de tirar um sabor aparece ao lado dele, e a caixa continua marcada', async () => {
    secao = { ...secao, meioAMeio: 'MEDIA' };
    montar();
    await clicar('Meio a meio de Pizzas');
    recusa = new ErroDaApi(403, undefined);

    await userEvent.click(caixa('Camarão'));

    expect((await screen.findByRole('alert')).textContent).toBe(
      'Você não tem permissão para mudar este produto.',
    );
    expect(caixa('Camarão')).toBeChecked();
  });

  it('10 · publicar ou tirar do ar com o painel aberto refaz a conta de quais combinam', async () => {
    const osDois = conjuntos;
    const soUm = [{ sabores: [{ produtoId: 'a', nome: 'Calabresa' }], escolhas: [] }];
    secao = { ...secao, meioAMeio: 'MEDIA' };
    publicacaoDoCamarao = 'RASCUNHO';
    conjuntos = soUm;
    montar();
    await clicar('Meio a meio de Pizzas');
    expect(await screen.findByText(/pelo menos dois sabores/)).toBeInTheDocument();

    conjuntos = osDois;
    await clicar('Publicar');
    expect(await screen.findByText(/combinam entre si/)).toBeInTheDocument();

    conjuntos = soUm;
    const camarao = screen
      .getAllByRole('listitem')
      .find((li) => li.textContent.includes('Camarão'));
    await userEvent.click(within(camarao!).getByRole('button', { name: 'Tirar do ar' }));
    expect(await screen.findByText(/pelo menos dois sabores/)).toBeInTheDocument();
  });
});
