import type { Permissao } from './tipos';

/**
 * As seções do painel e a tabela que liga cada permissão à sua tela — fora do
 * arquivo do componente, pelo mesmo motivo que tirou o contexto da sessão do
 * provider na W-A: o fast refresh só recarrega módulo que exporta apenas
 * componentes. O porquê da tabela está no javadoc do `MenuDoPainel`.
 */
export type Secao = 'cardapio' | 'disponibilidade' | 'equipe' | 'configuracao';

const ITENS: Record<Permissao, { rotulo: string; secao: Secao | null }> = {
  VER_PRODUTO: { rotulo: 'Cardápio', secao: 'cardapio' },
  CRIAR_PRODUTO: { rotulo: 'Novo produto', secao: null },
  ALTERAR_PRODUTO: { rotulo: 'Disponibilidade', secao: 'disponibilidade' },
  DESATIVAR_PRODUTO: { rotulo: 'Despublicar', secao: null },
  VER_PEDIDO: { rotulo: 'Pedidos', secao: null },
  ALTERAR_STATUS: { rotulo: 'Andamento', secao: null },
  VER_VENDAS: { rotulo: 'Vendas', secao: null },
  VER_ENTREGA: { rotulo: 'Entregas', secao: null },
  GERENCIAR_EQUIPE: { rotulo: 'Equipe', secao: 'equipe' },
  GERENCIAR_JORNADA: { rotulo: 'Jornada', secao: null },
  // O menu nomeia a permissão desde a segunda tela dela (ADR-074, gatilho; ADR-082).
  CONFIGURAR_LOJA: { rotulo: 'Configuração da loja', secao: 'configuracao' },
  // Sem seção, como a GERENCIAR_JORNADA: a tela de lançar é da fatia 6 (ADR-086).
  LANCAR_PEDIDO: { rotulo: 'Lançar pedido', secao: null },
  // A mesma seção da ALTERAR_PRODUTO: quem só marca chega à tela que marca (ADR-093).
  MARCAR_DISPONIBILIDADE: { rotulo: 'Disponibilidade', secao: 'disponibilidade' },
};

export function secoesDe(permissoes: Permissao[]): { rotulo: string; secao: Secao }[] {
  // Uma linha por seção, e não por permissão: a ALTERAR_PRODUTO e a MARCAR_DISPONIBILIDADE levam à
  // mesma tela, e duas linhas iguais colidiriam na `key` do React — chave repetida é silenciosa até
  // virar item fantasma numa re-renderização.
  const porSecao = new Map<Secao, { rotulo: string; secao: Secao }>();
  for (const permissao of permissoes) {
    const item = ITENS[permissao];
    if (item?.secao && !porSecao.has(item.secao)) {
      porSecao.set(item.secao, { rotulo: item.rotulo, secao: item.secao });
    }
  }
  return [...porSecao.values()];
}
