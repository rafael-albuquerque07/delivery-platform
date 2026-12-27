import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

import { ErroDaApi } from '../api/cliente';
import { guardar } from '../auth/armazenamento';
import { SessaoProvider } from '../auth/SessaoProvider';
import { ConfiguracaoDaLoja } from './ConfiguracaoDaLoja';

vi.mock('../api/cliente', async () => {
  const real = await vi.importActual<typeof import('../api/cliente')>('../api/cliente');
  return { ...real, chamar: vi.fn() };
});

const { chamar } = await import('../api/cliente');
const chamarFalso = chamar as unknown as Mock;

const BASE = '/api/v1/merchants/p1/settings';
type Opcoes = { metodo?: string; corpo?: unknown } | undefined;

/** O servidor de mentira guarda o que cada `PUT` mandou, e o `GET` seguinte lê de volta. */
let gravado: Record<string, unknown>;
let recusas: Record<string, ErroDaApi>;

beforeEach(() => {
  guardar({ token: 't.o.k', expiraEm: Date.now() + 1_800_000 });
  recusas = {};
  gravado = {
    horario: { horarioDeFuncionamento: {} },
    'pedido-minimo': { pedidoMinimoPorModalidade: { ENTREGA: 20, RETIRADA: 15 } },
    'desconto-retirada': { descontoDeRetirada: 5 },
    'areas-entrega': { areasDeEntrega: [] },
    'dados-da-loja': {
      nome: 'Cantina da Marli',
      telefone: '+5581987654321',
      enderecoTextual: 'Rua das Flores, 100',
      bairro: 'Centro',
    },
    documento: { documento: '12345678909', trocas: [] },
    'fuso-horario': { fusoHorario: 'America/Recife' },
    modalidades: {
      tipoDeOperacao: 'PRODUCAO',
      metodosPorModalidade: { ENTREGA: ['DINHEIRO', 'PIX'], RETIRADA: ['PIX'] },
    },
    troco: { fundoMaximoDeTroco: 50, aceitaPedidoSemTrocoDisponivel: false },
  };
  chamarFalso.mockImplementation((caminho: string, opcoes?: Opcoes) => {
    const recurso = caminho.slice(BASE.length + 1);
    if (opcoes?.metodo === 'PUT') {
      const recusa = recusas[recurso];
      if (recusa !== undefined) return Promise.reject(recusa);
      gravado[recurso] = opcoes.corpo;
    }
    return Promise.resolve(gravado[recurso]);
  });
});

afterEach(() => {
  cleanup();
  chamarFalso.mockReset();
});

function montar(administrador = true) {
  const aoRenomear = vi.fn();
  render(
    <SessaoProvider>
      <ConfiguracaoDaLoja
        estabelecimentoId="p1"
        administrador={administrador}
        aoRenomear={aoRenomear}
      />
    </SessaoProvider>,
  );
  return aoRenomear;
}

function chamadas(recurso: string, metodo?: string): unknown[] {
  return (chamarFalso.mock.calls as [string, Opcoes][])
    .filter(([caminho, o]) => caminho === `${BASE}/${recurso}` && o?.metodo === metodo)
    .map(([, o]) => o?.corpo);
}

function digitar(rotulo: string, valor: string) {
  fireEvent.change(screen.getByLabelText(rotulo), { target: { value: valor } });
}

async function clicar(nome: string) {
  await userEvent.click(screen.getByRole('button', { name: nome }));
}

const campo = (rotulo: string) => screen.getByLabelText<HTMLInputElement>(rotulo);

describe('BlocosDoCadastro', () => {
  it('1 · corrige os quatro dados: manda os quatro, mostra o que voltou, e o nome vai para o painel', async () => {
    const aoRenomear = montar();
    await screen.findByLabelText('Nome da loja');
    expect(campo('Telefone da loja').value).toBe('(81) 98765-4321');

    digitar('Nome da loja', 'Cantina do Zé');
    digitar('Bairro', 'Boa Vista');
    await clicar('Salvar dados');

    expect(await screen.findByText('Dados da loja salvos.')).toBeInTheDocument();
    expect(chamadas('dados-da-loja', 'PUT')).toEqual([
      {
        nome: 'Cantina do Zé',
        telefone: '(81) 98765-4321',
        enderecoTextual: 'Rua das Flores, 100',
        bairro: 'Boa Vista',
      },
    ]);
    expect(aoRenomear).toHaveBeenCalledExactlyOnceWith('Cantina do Zé');
  });

  it('2 · a recusa dos dados aparece como veio, o digitado fica, e o painel não muda o nome', async () => {
    recusas['dados-da-loja'] = new ErroDaApi(400, 'telefone inválido');
    const aoRenomear = montar();
    await screen.findByLabelText('Nome da loja');

    digitar('Telefone da loja', '123');
    await clicar('Salvar dados');

    expect((await screen.findByRole('alert')).textContent).toBe('telefone inválido');
    expect(campo('Telefone da loja').value).toBe('123');
    expect(aoRenomear).not.toHaveBeenCalled();
  });

  it('3 · troca o documento, e o que saiu aparece com a data', async () => {
    montar();
    await screen.findByLabelText('CPF ou CNPJ da loja');
    expect(campo('CPF ou CNPJ da loja').value).toBe('123.456.789-09');
    expect(screen.queryByRole('list', { name: 'Documentos anteriores' })).toBeNull();

    chamarFalso.mockResolvedValueOnce({
      documento: '11222333000181',
      trocas: [
        {
          documentoAnterior: '12345678909',
          trocadoPor: 'd5b0d5a0-0000-4000-8000-000000000001',
          trocadoEm: '2026-12-27T15:30:00Z',
        },
      ],
    });
    digitar('CPF ou CNPJ da loja', '11.222.333/0001-81');
    await clicar('Salvar documento');

    expect(await screen.findByText('Documento salvo.')).toBeInTheDocument();
    expect(chamadas('documento', 'PUT')).toEqual([{ documento: '11.222.333/0001-81' }]);
    expect(campo('CPF ou CNPJ da loja').value).toBe('11.222.333/0001-81');
    const antigos = within(screen.getByRole('list', { name: 'Documentos anteriores' }));
    expect(antigos.getByRole('listitem')).toHaveTextContent(/^123\.456\.789-09 até 27\/12\/2026/);
    // Quem trocou vem como identificador, e identificador não diz nada a ninguém.
    expect(screen.queryByText(/d5b0d5a0/)).toBeNull();
  });

  it('4 · quem não é administrador não vê o bloco do documento, e a tela não o pede', async () => {
    montar(false);
    await screen.findByLabelText('Nome da loja');

    expect(screen.queryByText('CPF ou CNPJ')).toBeNull();
    expect(chamadas('documento')).toHaveLength(0);
  });

  it('5 · troca o fuso; com a loja no horário, a frase do 409 aparece como veio', async () => {
    const frase = 'a loja está no horário de funcionamento; troque o fuso depois que ela fechar';
    recusas['fuso-horario'] = new ErroDaApi(409, frase);
    montar();
    const seletor = await screen.findByLabelText('Fuso horário da loja');

    await userEvent.selectOptions(seletor, 'Manaus');
    await clicar('Salvar fuso');
    expect((await screen.findByRole('alert')).textContent).toBe(frase);

    recusas = {};
    await clicar('Salvar fuso');
    expect(await screen.findByText('Fuso horário salvo.')).toBeInTheDocument();
    expect(gravado['fuso-horario']).toEqual({ fusoHorario: 'America/Manaus' });
  });

  it('6 · um fuso que a lista não conhece continua escolhido, e não vira o primeiro dela', async () => {
    gravado['fuso-horario'] = { fusoHorario: 'America/Nova_Zona' };
    montar();

    const seletor = await screen.findByLabelText<HTMLSelectElement>('Fuso horário da loja');
    expect(seletor.value).toBe('America/Nova_Zona');
  });

  it('7 · tirar a retirada avisa antes; ao salvar, o mínimo e o desconto são lidos de novo', async () => {
    montar();
    const retirada = within(
      await screen.findByRole('group', { name: 'Formas de pagar na retirada' }),
    );
    await screen.findByLabelText('Pedido mínimo na retirada');
    expect(screen.queryByText(/deixa de aceitar/)).toBeNull();

    await userEvent.click(retirada.getByRole('checkbox', { name: 'Pix' }));
    expect(screen.getByText(/deixa de aceitar retirada.*volta a zero/)).toBeInTheDocument();

    // O que o servidor faz junto com as modalidades (ADR-092, Decisão 4).
    gravado['pedido-minimo'] = { pedidoMinimoPorModalidade: { ENTREGA: 20 } };
    gravado['desconto-retirada'] = { descontoDeRetirada: 0 };
    await clicar('Salvar modalidades');

    expect(await screen.findByText('Modalidades salvas.')).toBeInTheDocument();
    expect(chamadas('modalidades', 'PUT')).toEqual([
      { tipoDeOperacao: 'PRODUCAO', metodosPorModalidade: { ENTREGA: ['DINHEIRO', 'PIX'] } },
    ]);
    expect(await screen.findByText('sem desconto')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByLabelText('Pedido mínimo na retirada')).toBeNull());
    expect(chamadas('pedido-minimo')).toHaveLength(2);
    expect(chamadas('desconto-retirada')).toHaveLength(2);
    expect(screen.queryByText(/deixa de aceitar/)).toBeNull();
  });

  it('8 · uma modalidade que a tela não conhece aparece, e não some ao salvar', async () => {
    gravado['modalidades'] = {
      tipoDeOperacao: 'MISTA',
      metodosPorModalidade: { ENTREGA: ['PIX'], MESA: ['CARTAO'] },
    };
    montar();
    await screen.findByRole('group', { name: 'Formas de pagar na mesa' });

    await clicar('Salvar modalidades');

    await screen.findByText('Modalidades salvas.');
    expect(chamadas('modalidades', 'PUT')).toEqual([
      { tipoDeOperacao: 'MISTA', metodosPorModalidade: { ENTREGA: ['PIX'], MESA: ['CARTAO'] } },
    ]);
  });

  it('9 · a matriz vazia vai ao servidor, e a recusa dele aparece como veio (M12)', async () => {
    const frase = 'escolha ao menos uma modalidade, e uma forma de pagar para cada uma';
    recusas['modalidades'] = new ErroDaApi(400, frase);
    gravado['modalidades'] = {
      tipoDeOperacao: 'PRODUCAO',
      metodosPorModalidade: { ENTREGA: ['PIX'] },
    };
    montar();
    const entrega = within(
      await screen.findByRole('group', { name: 'Formas de pagar na entrega' }),
    );

    await userEvent.click(entrega.getByRole('checkbox', { name: 'Pix' }));
    await clicar('Salvar modalidades');

    expect((await screen.findByRole('alert')).textContent).toBe(frase);
    expect(chamadas('modalidades', 'PUT')).toEqual([
      { tipoDeOperacao: 'PRODUCAO', metodosPorModalidade: {} },
    ]);
  });

  it('10 · corrige o troco, com a vírgula', async () => {
    montar();
    await screen.findByLabelText('Fundo máximo de troco (R$)');

    digitar('Fundo máximo de troco (R$)', '80,50');
    await userEvent.click(
      screen.getByRole('checkbox', { name: 'Aceitar pedido mesmo sem troco disponível' }),
    );
    await clicar('Salvar troco');

    expect(await screen.findByText('Troco salvo.')).toBeInTheDocument();
    expect(chamadas('troco', 'PUT')).toEqual([
      { fundoMaximoDeTroco: 80.5, aceitaPedidoSemTrocoDisponivel: true },
    ]);
  });

  it('11 · a recusa sai quando o campo muda (ADR-067 §5)', async () => {
    recusas['dados-da-loja'] = new ErroDaApi(400, 'telefone inválido');
    montar();
    await screen.findByLabelText('Nome da loja');
    await clicar('Salvar dados');
    await screen.findByRole('alert');

    digitar('Telefone da loja', '(81) 98765-0000');

    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('12 · mudar só a forma de pagar mantém o mínimo digitado, e não relê', async () => {
    montar();
    const entrega = within(
      await screen.findByRole('group', { name: 'Formas de pagar na entrega' }),
    );
    await screen.findByLabelText('Pedido mínimo na entrega');
    await screen.findByLabelText('Desconto de retirada');
    digitar('Pedido mínimo na entrega', '35');

    await userEvent.click(entrega.getByRole('checkbox', { name: 'Cartão' }));
    await clicar('Salvar modalidades');

    expect(await screen.findByText('Modalidades salvas.')).toBeInTheDocument();
    expect(campo('Pedido mínimo na entrega').value).toBe('35');
    expect(chamadas('pedido-minimo')).toHaveLength(1);
    expect(chamadas('desconto-retirada')).toHaveLength(1);
  });
});
