import { chamar } from './cliente';
import type { components } from './generated/merchant';

/**
 * Os irmãos do horário sob `/settings`: o pedido mínimo, o desconto de retirada e as áreas de
 * entrega (ADR-080, ADR-081), e os cinco que corrigem o cadastro (ADR-092). Cada um lê e
 * substitui no mesmo caminho, sob `CONFIGURAR_LOJA` — o documento, só para administrador —, e
 * responde com o que ficou gravado. Os tipos são os **gerados** do
 * contrato do `merchant`; a recusa chega como `ErroDaApi`, e quem a transforma em frase é o
 * `fraseDaRecusa`.
 */
export type PedidoMinimo = components['schemas']['PedidoMinimoResponse'];
export type NovoPedidoMinimo = components['schemas']['PedidoMinimoRequest'];
export type DescontoDeRetirada = components['schemas']['DescontoDeRetiradaResponse'];
export type NovoDescontoDeRetirada = components['schemas']['DescontoDeRetiradaRequest'];
export type AreasDeEntrega = components['schemas']['AreasDeEntregaResponse'];
export type NovasAreasDeEntrega = components['schemas']['AreasDeEntregaRequest'];
export type DadosDaLoja = components['schemas']['DadosDaLojaResponse'];
export type NovosDadosDaLoja = components['schemas']['DadosDaLojaRequest'];
export type DocumentoDaLoja = components['schemas']['DocumentoResponse'];
export type NovoDocumento = components['schemas']['DocumentoRequest'];
export type FusoDaLoja = components['schemas']['FusoHorarioResponse'];
export type NovoFuso = components['schemas']['FusoHorarioRequest'];
export type Modalidades = components['schemas']['ModalidadesResponse'];
export type NovasModalidades = components['schemas']['ModalidadesRequest'];
export type Troco = components['schemas']['PoliticaDeTrocoResponse'];
export type NovoTroco = components['schemas']['PoliticaDeTrocoDaLojaRequest'];

function caminhoDaConfiguracao(estabelecimentoId: string, recurso: string): string {
  return `/api/v1/merchants/${estabelecimentoId}/settings/${recurso}`;
}

export const caminhoDoPedidoMinimo = (estabelecimentoId: string) =>
  caminhoDaConfiguracao(estabelecimentoId, 'pedido-minimo');
export const caminhoDoDesconto = (estabelecimentoId: string) =>
  caminhoDaConfiguracao(estabelecimentoId, 'desconto-retirada');
export const caminhoDasAreas = (estabelecimentoId: string) =>
  caminhoDaConfiguracao(estabelecimentoId, 'areas-entrega');
export const caminhoDosDados = (estabelecimentoId: string) =>
  caminhoDaConfiguracao(estabelecimentoId, 'dados-da-loja');
export const caminhoDoDocumento = (estabelecimentoId: string) =>
  caminhoDaConfiguracao(estabelecimentoId, 'documento');
export const caminhoDoFuso = (estabelecimentoId: string) =>
  caminhoDaConfiguracao(estabelecimentoId, 'fuso-horario');
export const caminhoDasModalidades = (estabelecimentoId: string) =>
  caminhoDaConfiguracao(estabelecimentoId, 'modalidades');
export const caminhoDoTroco = (estabelecimentoId: string) =>
  caminhoDaConfiguracao(estabelecimentoId, 'troco');

export function definirPedidoMinimo(
  estabelecimentoId: string,
  corpo: NovoPedidoMinimo,
  token: string,
): Promise<PedidoMinimo> {
  return chamar<PedidoMinimo>(caminhoDoPedidoMinimo(estabelecimentoId), {
    metodo: 'PUT',
    corpo,
    token,
  });
}

export function definirDesconto(
  estabelecimentoId: string,
  corpo: NovoDescontoDeRetirada,
  token: string,
): Promise<DescontoDeRetirada> {
  return chamar<DescontoDeRetirada>(caminhoDoDesconto(estabelecimentoId), {
    metodo: 'PUT',
    corpo,
    token,
  });
}

export function definirAreas(
  estabelecimentoId: string,
  corpo: NovasAreasDeEntrega,
  token: string,
): Promise<AreasDeEntrega> {
  return chamar<AreasDeEntrega>(caminhoDasAreas(estabelecimentoId), {
    metodo: 'PUT',
    corpo,
    token,
  });
}

export function definirDados(
  estabelecimentoId: string,
  corpo: NovosDadosDaLoja,
  token: string,
): Promise<DadosDaLoja> {
  return chamar<DadosDaLoja>(caminhoDosDados(estabelecimentoId), { metodo: 'PUT', corpo, token });
}

export function trocarDocumento(
  estabelecimentoId: string,
  corpo: NovoDocumento,
  token: string,
): Promise<DocumentoDaLoja> {
  return chamar<DocumentoDaLoja>(caminhoDoDocumento(estabelecimentoId), {
    metodo: 'PUT',
    corpo,
    token,
  });
}

export function definirFuso(
  estabelecimentoId: string,
  corpo: NovoFuso,
  token: string,
): Promise<FusoDaLoja> {
  return chamar<FusoDaLoja>(caminhoDoFuso(estabelecimentoId), { metodo: 'PUT', corpo, token });
}

export function definirModalidades(
  estabelecimentoId: string,
  corpo: NovasModalidades,
  token: string,
): Promise<Modalidades> {
  return chamar<Modalidades>(caminhoDasModalidades(estabelecimentoId), {
    metodo: 'PUT',
    corpo,
    token,
  });
}

export function definirTroco(
  estabelecimentoId: string,
  corpo: NovoTroco,
  token: string,
): Promise<Troco> {
  return chamar<Troco>(caminhoDoTroco(estabelecimentoId), { metodo: 'PUT', corpo, token });
}
