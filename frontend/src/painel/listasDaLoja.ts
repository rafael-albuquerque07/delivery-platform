import type { NovaLoja } from '../api/estabelecimentos';

/**
 * As listas dos formulários da loja — o cadastro e a configuração leem daqui (W-L). Até ela, os
 * rótulos das modalidades moravam em duas telas, e a terceira os trouxe para cá, como a ADR-082
 * escreveu.
 */
export type TipoDeOperacao = NovaLoja['tipoDeOperacao'];
export type FormaDePagar = NovaLoja['metodosPorModalidade'][string][number];
export type Fuso = NovaLoja['identificacao']['fusoHorario'];

/**
 * **As listas saem do contrato pelo typecheck** — o precedente do
 * `ESTADOS`/`ROTULO` da `disponibilidade.ts`. Cada `Record` abaixo é indexado pelo tipo
 * gerado: uma zona, um tipo de operação ou uma forma de pagar a mais ou a menos no
 * contrato, e o `typecheck` cai aqui. As opções em tempo de execução são as chaves dele.
 *
 * Por que não o `--enum-values` do `openapi-typescript`, que exportaria os arrays
 * prontos: medido na W-E, ele gera para os valores do mapa `metodosPorModalidade` um
 * array com tipo errado, e o arquivo gerado deixa de compilar.
 */
export const ROTULO_DO_FUSO: Record<Fuso, string> = {
  'America/Araguaina': 'Araguaína',
  'America/Bahia': 'Bahia',
  'America/Belem': 'Belém',
  'America/Boa_Vista': 'Boa Vista',
  'America/Campo_Grande': 'Campo Grande',
  'America/Cuiaba': 'Cuiabá',
  'America/Eirunepe': 'Eirunepé',
  'America/Fortaleza': 'Fortaleza',
  'America/Maceio': 'Maceió',
  'America/Manaus': 'Manaus',
  'America/Noronha': 'Fernando de Noronha',
  'America/Porto_Velho': 'Porto Velho',
  'America/Recife': 'Recife',
  'America/Rio_Branco': 'Rio Branco',
  'America/Santarem': 'Santarém',
  'America/Sao_Paulo': 'São Paulo (horário de Brasília)',
};

/**
 * As modalidades **não** estão no contrato: o mapa `metodosPorModalidade` é declarado
 * com chave `string`, e só as formas de pagar vêm como enum (medido na W-E). Das listas
 * deste arquivo, é a única que a tela escreve — e uma divergência com o domínio vira 400 com a
 * frase do corpo ilegível (ADR-089), não uma regra a mais aqui. Está no `dividas.md`.
 */
export const MODALIDADES = ['ENTREGA', 'RETIRADA'] as const;
export type Modalidade = (typeof MODALIDADES)[number];

const ROTULO_DA_MODALIDADE: Record<string, string> = { ENTREGA: 'Entrega', RETIRADA: 'Retirada' };

/** A modalidade que a tela não conhece aparece com o nome que veio (`premissas-do-front.md` §4.1). */
export function rotuloDaModalidade(chave: string): string {
  return ROTULO_DA_MODALIDADE[chave] ?? chave;
}

/** As conhecidas primeiro, na ordem da lista; as outras depois, por nome. */
export function emOrdem(chaves: string[]): string[] {
  const conhecidas = MODALIDADES.filter((chave) => chaves.includes(chave));
  const outras = chaves.filter((chave) => !(MODALIDADES as readonly string[]).includes(chave));
  return [...conhecidas, ...outras.sort()];
}

/** O `Record` prende os rótulos ao contrato: um valor novo regerado derruba o typecheck. */
export const ROTULO_DO_TIPO: Record<TipoDeOperacao, string> = {
  PRODUCAO: 'Produção (cozinha)',
  SEPARACAO: 'Separação (balcão)',
  MISTA: 'Mista',
};

export const ROTULO_DA_FORMA: Record<FormaDePagar, string> = {
  DINHEIRO: 'Dinheiro',
  CARTAO: 'Cartão',
  PIX: 'Pix',
};

export const ZONAS = Object.keys(ROTULO_DO_FUSO) as Fuso[];
export const TIPOS_DE_OPERACAO = Object.keys(ROTULO_DO_TIPO) as TipoDeOperacao[];
export const FORMAS_DE_PAGAR = Object.keys(ROTULO_DA_FORMA) as FormaDePagar[];
