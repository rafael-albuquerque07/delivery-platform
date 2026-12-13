package com.deliveryplatform.identity.api.error;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.deliveryplatform.identity.application.exception.CadastroRecusado;
import com.deliveryplatform.identity.application.exception.CredenciaisInvalidas;
import com.deliveryplatform.identity.domain.exception.TelefoneInvalido;

import java.util.List;

/**
 * Corpo idêntico para todo motivo de recusa.
 *
 * <p>Nenhuma das três exceções carrega qual dos casos ocorreu, e este tratador
 * não teria como diferenciá-los nem se quisesse — que é o desenho. Erro de
 * formato do corpo (JSON quebrado, campo ausente) continua sendo 400, pelos dois
 * tratadores do fim (ADR-089): requisição malformada não é tentativa de
 * login nem de cadastro, e devolver 401/400-de-recusa para ela esconderia um
 * defeito do cliente atrás da política de indistinguibilidade.
 */
@RestControllerAdvice
public class TratadorDeErros {

    @ExceptionHandler(CredenciaisInvalidas.class)
    public ProblemDetail credenciaisInvalidas(CredenciaisInvalidas excecao) {
        return ProblemDetail.forStatusAndDetail(
                HttpStatus.UNAUTHORIZED, "telefone ou senha inválidos");
    }

    /**
     * 400, não 401: cadastro não é uma tentativa de autenticação — é o cliente
     * pedindo algo que não pode ser concedido com o que ele mandou (ADR-042
     * §5).
     */
    @ExceptionHandler(CadastroRecusado.class)
    public ProblemDetail cadastroRecusado(CadastroRecusado excecao) {
        return ProblemDetail.forStatusAndDetail(
                HttpStatus.BAD_REQUEST, "código de verificação inválido ou expirado");
    }

    /**
     * A exceção deliberada da ADR-042 §5: telefone que não normaliza é 400, não
     * a recusa genérica. Um número malformado não podia estar cadastrado de
     * forma nenhuma, então responder como se fosse uma tentativa de cadastro
     * esconderia um erro do cliente atrás de uma política que existe para
     * outra coisa. No login (ADR-037 §7) o mesmo caso vira 401, porque lá a
     * indistinguibilidade é o próprio ponto — aqui não é.
     *
     * <p>Mensagem fixa, não {@code excecao.getMessage()}: a exceção carrega o
     * valor recebido, e ecoar exceção de domínio direto na borda é como um
     * detalhe interno vaza pra API sem ninguém decidir isso.
     */
    @ExceptionHandler(TelefoneInvalido.class)
    public ProblemDetail telefoneInvalido(TelefoneInvalido excecao) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "telefone inválido");
    }

    /**
     * 400: o corpo veio fora da forma do DTO — campo ausente, em branco, nulo, ou fora do
     * tamanho que o {@code SignupRequest} aceita no nome e na senha (ADR-089).
     *
     * <p>O {@code detail} é para gente, porque a tela o mostra como veio (ADR-055). Os nomes dos
     * campos recusados vão na propriedade {@code campos}, para quem chama a API sem tela. O valor
     * recebido não volta nunca: pode ser telefone ou senha.
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail corpoForaDaForma(MethodArgumentNotValidException excecao) {
        List<String> campos = excecao.getBindingResult().getFieldErrors().stream()
                .map(FieldError::getField)
                .distinct()
                .sorted()
                .toList();
        ProblemDetail problema = ProblemDetail.forStatusAndDetail(
                HttpStatus.BAD_REQUEST, "confira os campos e tente de novo");
        problema.setProperty("campos", campos);
        return problema;
    }

    /**
     * 400: o corpo não se lê como o JSON desta rota — quebrado, ausente, ou com um valor que não
     * converte (ADR-089). A mensagem do conversor não sai: ela cita o trecho recebido.
     */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ProblemDetail corpoIlegivel(HttpMessageNotReadableException excecao) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST,
                "não foi possível ler a requisição; recarregue a página e tente de novo");
    }
}
