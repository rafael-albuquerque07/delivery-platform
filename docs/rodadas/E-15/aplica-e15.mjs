// E-15 v1 — roda da raiz do repositório, uma vez: node e15/aplica-e15.mjs
// Um teste novo no MeioAMeioTest. Cada trecho casa uma vez só, e nada é escrito antes de todos casarem.
import fs from 'node:fs';
const P = 'backend/services/catalog-service/src/test/java/com/deliveryplatform/catalog/unit/MeioAMeioTest.java';
let t = fs.readFileSync(P, 'utf8');
if (t.includes('\r\n')) throw new Error('CRLF em ' + P);
if (t.includes('borda_esgotada_so_no_outro')) throw new Error('o teste já está lá');
const antes = (marca, texto) => {
  const n = t.split(marca).length - 1;
  if (n !== 1) throw new Error(`casou ${n} — ${marca.slice(0, 80)}`);
  t = t.replace(marca, () => texto + marca);
};
antes('import com.deliveryplatform.catalog.domain.exception.RegraDoCatalogoViolada;\n', 'import com.deliveryplatform.catalog.domain.exception.OpcoesIndisponiveis;\n');
antes('import com.deliveryplatform.catalog.domain.model.GrupoDeOpcoes;\n', 'import com.deliveryplatform.catalog.domain.model.Disponibilidade;\n');
antes(`    @Test
    @DisplayName("tirar o queijo de uma metade desconta meio queijo;`, `    @Test
    @DisplayName("a borda que acabou só no outro sabor é vendida, e pelo mesmo valor; dita no sabor em que acabou, cai")
    void borda_esgotada_so_no_outro() {
        Produto atum = pizza(pizzas.getId(), "Atum", "60.00", "25.00", "7.00", "Tamanho", "Grande");
        GrupoDeOpcoes borda = atum.getGruposDeOpcoes().get(1);
        UUID catupiry = borda.opcoes().get(0).id();
        atum.corrigirOpcao(borda.id(), catupiry, "Catupiry", Precos.reais("10.00"));
        atum.marcarOpcao(borda.id(), catupiry, Disponibilidade.esgotadoIndeterminado(null, null));

        assertThat(MeioAMeio.juntar(RegraDoMeioAMeio.MEDIA, List.of(calabresa, atum),
                List.of(cotar(calabresa, 1, "Grande", "Catupiry"), cotar(atum, 1, "Grande"))).precoUnitario())
                .as("10, o maior preço, e não os 8 da calabresa").isEqualTo(Precos.reais("80.00"));
        assertThatThrownBy(() -> cotar(atum, 1, "Grande", "Catupiry")).isInstanceOf(OpcoesIndisponiveis.class);
    }

`);
fs.writeFileSync(P, t);
console.log('ok: 1 teste novo e 2 imports em 1 arquivo');
