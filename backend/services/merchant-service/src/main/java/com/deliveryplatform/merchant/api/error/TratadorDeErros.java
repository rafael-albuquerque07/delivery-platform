package com.deliveryplatform.merchant.api.error;

import com.deliveryplatform.merchant.application.exception.AcessoNegado;
import com.deliveryplatform.merchant.application.exception.CadastroDeLojaRecusado;
import com.deliveryplatform.merchant.application.exception.CondicoesRecusadas;
import com.deliveryplatform.merchant.application.exception.ConviteRecusado;
import com.deliveryplatform.merchant.application.exception.ConviteSemAutoridade;
import com.deliveryplatform.merchant.application.exception.AreasRecusadas;
import com.deliveryplatform.merchant.application.exception.HorarioRecusado;
import com.deliveryplatform.merchant.application.exception.OperacaoRecusada;
import com.deliveryplatform.merchant.domain.exception.ConviteInvalido;
import com.deliveryplatform.merchant.domain.exception.FusoComALojaNoHorario;
import com.deliveryplatform.merchant.domain.exception.JaPertenceAEquipe;
import com.deliveryplatform.merchant.application.exception.SemExpedientePorHorario;
import org.springframework.http.HttpStatus;
import java.net.URI;
import java.util.List;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

/**
 * Quinze tratadores, e cada um devolve o código que monta no {@code ProblemDetail}:
 *
 * <ul>
 *   <li>{@code AcessoNegado} → 403, o mesmo corpo para os três casos de M7;</li>
 *   <li>{@code SemExpedientePorHorario} → 409 (G-C1, ADR-049 §5);</li>
 *   <li>{@code CadastroDeLojaRecusado} → 400 (ADR-060);</li>
 *   <li>{@code ConviteRecusado} → 400 (ADR-069);</li>
 *   <li>{@code HorarioRecusado} → 400 (ADR-073 §4);</li>
 *   <li>{@code AreasRecusadas} → 400 (ADR-081);</li>
 *   <li>{@code CondicoesRecusadas} → 400 (ADR-087);</li>
 *   <li>{@code OperacaoRecusada} → 400 (ADR-080);</li>
 *   <li>{@code ConviteInvalido} → 404, a mesma frase para os quatro casos (ADR-069 §3);</li>
 *   <li>{@code ConviteSemAutoridade} → 409 (ADR-069 §5);</li>
 *   <li>{@code JaPertenceAEquipe} → 409;</li>
 *   <li>{@code FusoComALojaNoHorario} → 409 (E-11, ADR-092);</li>
 *   <li>{@code MethodArgumentNotValidException} → 400, com a lista dos {@code campos} (T-1, ADR-089);</li>
 *   <li>{@code HttpMessageNotReadableException} → 400 (T-1, ADR-089);</li>
 *   <li>{@code MethodArgumentTypeMismatchException} → 400 (T-1, ADR-089).</li>
 * </ul>
 *
 * <p>Até a I-1 esta frase dizia "Dois tratadores": o arquivo tinha onze antes da T-1, catorze
 * depois, e quinze desde a E-11.
 *
 * <p><b>O contrato não sai daqui.</b> Cada rota declara as próprias recusas em
 * {@code @ApiResponses}, e o {@code ContratoDeErrosIT} prova as duas direções
 * (ADR-053). {@code @ResponseStatus} nestes métodos não mudaria nada: o springdoc
 * o ignora com {@code override-with-generic-response: false}, e em execução quem
 * manda é o status do {@code ProblemDetail}.
 *
 * <p><b>Cada tratador nasce com a rota que o alcança.</b> Quando este arquivo nasceu, o
 * serviço já tinha exceções de domínio escritas e nenhuma alcançável por HTTP. Escrever os
 * tratadores antes das rotas seria escrever blocos que nenhuma requisição executa — a
 * peça-que-nunca-rodou em forma de {@code @ExceptionHandler}, e ainda por cima a mais
 * perigosa: um tratador errado só aparece no dia em que a exceção finalmente acontece, que é
 * o pior dia para descobrir.
 */
@RestControllerAdvice
public class TratadorDeErros {

    /**
     * 403 para os três casos de M7, com o mesmo corpo.
     *
     * <p><b>403 e não 404</b>, mesmo quando a loja não existe: um 404 aqui
     * diria que aquele identificador não é uma loja, e a diferença entre as duas
     * respostas é um scanner de estabelecimentos escrito em códigos de status.
     */
    @ExceptionHandler(AcessoNegado.class)
    public ProblemDetail acessoNegado(AcessoNegado excecao) {
        return ProblemDetail.forStatusAndDetail(
                HttpStatus.FORBIDDEN, "sem acesso a este estabelecimento");
    }

    /**
     * 409 para a loja que não abre por horário — ADR-049 §5.
     *
     * <p>Nasce com a rota que o alcança, o {@code expediente-corrente}. É
     * <i>estado do mundo</i>, não erro do chamador: a loja existe, e o que não
     * existe é um expediente para carimbar.
     */
    @ExceptionHandler(SemExpedientePorHorario.class)
    public ProblemDetail semExpedientePorHorario(SemExpedientePorHorario excecao) {
        return ProblemDetail.forStatusAndDetail(
                HttpStatus.CONFLICT, "a loja não abre por horário");
    }

    /**
     * 400 para a loja que o agregado recusa (ADR-060), ao nascer ou ao ser corrigida (ADR-092).
     * Nasce de um ponto só — o {@code CadastroDeLojaRecusado.recusando}, em volta de cada
     * construção —, e por isso é tipo próprio e não {@code IllegalArgumentException}: um tratador
     * desse tipo transformaria em 400 todo defeito que o lançasse.
     *
     * <p><b>O {@code detail} é escrito aqui, por motivo — nunca
     * {@code excecao.getMessage()}</b> (W-E). A tela o mostra como veio (ADR-055), e a
     * mensagem do agregado carrega código de invariante — <i>"(M12)"</i> — e às vezes o
     * valor digitado. Ela fica na causa, para o log. É o que o tratador do telefone do
     * {@code identity} já fazia, com a razão escrita no javadoc dele.
     */
    @ExceptionHandler(CadastroDeLojaRecusado.class)
    public ProblemDetail cadastroDeLojaRecusado(CadastroDeLojaRecusado excecao) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, fraseDe(excecao.motivo()));
    }

    /**
     * 400 para o convite que o agregado recusa (ADR-069). A frase é daqui, por motivo,
     * e não diz quais permissões faltam: o nome do enum é técnico, e a tela que oferece
     * as caixas é a mesma que sabe quais o autor tem.
     */
    @ExceptionHandler(ConviteRecusado.class)
    public ProblemDetail conviteRecusado(ConviteRecusado excecao) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, fraseDe(excecao.motivo()));
    }

    /**
     * 400 para o horário que o domínio recusa (ADR-073 §4) — as duas recusas que existem,
     * e só elas. A frase é daqui, por motivo; a mensagem do domínio, com a faixa como ela
     * chegou, fica na causa.
     */
    @ExceptionHandler(HorarioRecusado.class)
    public ProblemDetail horarioRecusado(HorarioRecusado excecao) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, fraseDe(excecao.motivo()));
    }

    /**
     * 400 para as áreas de entrega que o domínio recusa (ADR-081) — CEP, E3 e faixa repetida, M9
     * e M10. A frase é daqui, por motivo; a mensagem do domínio, com o nome e a faixa como
     * chegaram, fica na causa.
     */
    @ExceptionHandler(AreasRecusadas.class)
    public ProblemDetail areasRecusadas(AreasRecusadas excecao) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, fraseDe(excecao.motivo()));
    }

    /**
     * 400 para as condições do pedido que não têm como ser respondidas (ADR-087): entrega sem
     * endereço, ou CEP que não é CEP. A frase é daqui, por motivo; a do domínio fica na causa.
     */
    @ExceptionHandler(CondicoesRecusadas.class)
    public ProblemDetail condicoesRecusadas(CondicoesRecusadas excecao) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, fraseDe(excecao.motivo()));
    }

    /**
     * 400 para o pedido mínimo ou o desconto que o domínio recusa (ADR-080) — M17 e M15. A
     * frase é daqui, por motivo; a mensagem do domínio, com os valores como chegaram, fica na
     * causa.
     */
    @ExceptionHandler(OperacaoRecusada.class)
    public ProblemDetail operacaoRecusada(OperacaoRecusada excecao) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, fraseDe(excecao.motivo()));
    }

    /**
     * 404 para o convite que não vale: inexistente, expirado, aceito ou cancelado — a
     * mesma frase nos quatro (ADR-069 §3). Distinguir contaria a quem tenta tokens no escuro
     * quais já existiram. A frase diz o que fazer, e não por quê.
     */
    @ExceptionHandler(ConviteInvalido.class)
    public ProblemDetail conviteInvalido(ConviteInvalido excecao) {
        return semToken(ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND,
                "este convite não vale mais; peça outro a quem te convidou"));
    }

    /**
     * 409: o token conferiu, mas quem convidou não pode mais conceder o que ofereceu (A2 no
     * aceite, ADR-069 §5). Não conta nada a quem adivinha — só chega aqui quem tem o token.
     */
    @ExceptionHandler(ConviteSemAutoridade.class)
    public ProblemDetail conviteSemAutoridade(ConviteSemAutoridade excecao) {
        return semToken(ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT,
                "quem te convidou não pode mais conceder este acesso; peça um novo convite"));
    }

    /** 409: quem aceita já está na equipe. A única resposta que evita pedir outro convite. */
    @ExceptionHandler(JaPertenceAEquipe.class)
    public ProblemDetail jaPertenceAEquipe(JaPertenceAEquipe excecao) {
        return semToken(ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT,
                "você já faz parte da equipe desta loja"));
    }

    /**
     * 409: trocar o fuso com a loja no horário de funcionamento (ADR-092). O mesmo pedido passa
     * depois que ela fechar, e a frase diz isso.
     */
    @ExceptionHandler(FusoComALojaNoHorario.class)
    public ProblemDetail fusoComALojaNoHorario(FusoComALojaNoHorario excecao) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT,
                "a loja está no horário de funcionamento; troque o fuso depois que ela fechar");
    }

    /**
     * O {@code instance} fixo, e não o caminho do pedido. Sem isto o Spring o preenche com a
     * URI — e a URI do convite <b>contém o token</b>: toda recusa o ecoaria no corpo, um lugar
     * a mais onde a credencial aparece (ADR-069 §1). Medido na E-2, ao escrever o teste.
     */
    private static ProblemDetail semToken(ProblemDetail problema) {
        problema.setInstance(URI.create("/api/v1/convites"));
        return problema;
    }

    static String fraseDe(ConviteRecusado.Motivo motivo) {
        return switch (motivo) {
            case TELEFONE -> "telefone inválido";
            case PERMISSAO_QUE_NAO_TEM -> "você só pode oferecer permissões que você mesmo tem";
        };
    }

    static String fraseDe(CadastroDeLojaRecusado.Motivo motivo) {
        return switch (motivo) {
            case DOCUMENTO -> "documento inválido: informe um CPF ou um CNPJ";
            case TELEFONE -> "telefone inválido";
            case FUSO_HORARIO -> "fuso horário inválido";
            case TEXTO_OBRIGATORIO -> "nome, endereço e bairro são obrigatórios";
            case MODALIDADE_SEM_FORMA_DE_PAGAR ->
                    "escolha ao menos uma modalidade, e uma forma de pagar para cada uma";
            case FUNDO_DE_TROCO_NEGATIVO -> "o fundo máximo de troco não pode ser negativo";
        };
    }

    static String fraseDe(HorarioRecusado.Motivo motivo) {
        return switch (motivo) {
            case INICIO_IGUAL_AO_FIM -> "uma faixa de horário não pode terminar na mesma hora em que começa";
            case FAIXA_REPETIDA -> "a mesma faixa de horário aparece duas vezes no mesmo dia";
        };
    }

    static String fraseDe(AreasRecusadas.Motivo motivo) {
        return switch (motivo) {
            case CEP_INVALIDO -> "um CEP precisa ter oito dígitos, e a faixa começa antes de terminar";
            case AREA_INVALIDA -> "a taxa de uma área não pode ser negativa, e a mesma faixa de CEP "
                    + "não se repete na mesma área";
            case AREAS_EM_CONFLITO -> "duas áreas não podem ter o mesmo nome, e as faixas de CEP de "
                    + "áreas ativas não podem se cruzar";
        };
    }

    static String fraseDe(CondicoesRecusadas.Motivo motivo) {
        return switch (motivo) {
            case ENDERECO_AUSENTE -> "para entrega, informe o bairro ou o CEP";
            case CEP_INVALIDO -> "um CEP precisa ter oito dígitos";
        };
    }

    static String fraseDe(OperacaoRecusada.Motivo motivo) {
        return switch (motivo) {
            case PEDIDO_MINIMO -> "informe um pedido mínimo para cada modalidade que a loja aceita, "
                    + "e só para elas — zero ou mais, e zero é sem mínimo";
            case DESCONTO_NEGATIVO -> "o desconto de retirada não pode ser negativo";
        };
    }

    /**
     * 400: o corpo veio fora da forma do DTO — campo ausente, em branco, nulo, ou maior do
     * que o DTO aceita: o nome da área de entrega, o bairro e o CEP das condições (ADR-089), e o
     * nome, o endereço, o bairro e o fundo de troco da loja (E-11).
     *
     * <p>O {@code detail} é para gente, porque a tela o mostra como veio (ADR-055). Os nomes dos
     * campos recusados vão na propriedade {@code campos}, para quem chama a API sem tela. O valor
     * recebido não volta nunca: pode ser telefone ou documento.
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

    /**
     * 400: um identificador do endereço não converte — a loja que não é UUID
     * (ADR-089). A frase é fixa e não repete o que veio.
     */
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ProblemDetail identificadorInvalido(MethodArgumentTypeMismatchException excecao) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST,
                "o endereço desta requisição tem um identificador inválido; recarregue a página");
    }
}
