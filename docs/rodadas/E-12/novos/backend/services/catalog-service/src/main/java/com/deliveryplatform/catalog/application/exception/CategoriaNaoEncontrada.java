package com.deliveryplatform.catalog.application.exception;

/**
 * 404 — a seção que a URL nomeia não é desta loja: inexistente ou de outra, a mesma resposta (ADR-056).
 *
 * <p>Não é o {@code CATEGORIA_NAO_ENCONTRADA} da {@code RegraDoCatalogoViolada}: aquela é a seção que vem
 * no <b>corpo</b> do produto, e é 400 (ADR-066). A mensagem é fixa.
 */
public class CategoriaNaoEncontrada extends RuntimeException {

    private static final long serialVersionUID = 1L;

    public CategoriaNaoEncontrada() {
        super("esta seção não existe mais no cardápio; recarregue a página");
    }
}
