package com.classycooking.cookingrecipes.spelling;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/**
 * Spelling and grammar suggestions for the recipe editor, from LanguageTool (owner only: under /api/admin).
 * The browser sends English text; the server forwards it so the page needs no third-party connection.
 */
@RestController
@RequestMapping("/api/admin")
public class SpellCheckController {

    public record CheckRequest(@NotNull @Size(max = 18000, message = "Too much text to check at once") String text) {
    }

    public record Issue(int offset, int length, String message, String rule, String type, List<String> replacements) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    record LtResponse(List<LtMatch> matches) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    record LtMatch(String message, int offset, int length, List<LtValue> replacements, LtRule rule) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    record LtValue(String value) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    record LtRule(String id, String issueType) {
    }

    /** Typography rules that only add noise for short recipe lines (ranges, arrows, lowercase ingredient lines). */
    static final String DISABLED_RULES = String.join(",", "HYPHEN_TO_EN", "DASH_RULE", "EN_QUOTES", "UPPERCASE_SENTENCE_START",
            "WHITESPACE_RULE", "PUNCTUATION_PARAGRAPH_END", "MULTIPLICATION_SIGN", "ARROWS", "PLUS_MINUS", "EN_UNPAIRED_BRACKETS");

    private static final Logger log = LoggerFactory.getLogger(SpellCheckController.class);

    private final RestClient client;
    private final String language;

    public SpellCheckController(@Value("${app.spellcheck.url:https://api.languagetool.org/v2/check}") String url,
                                @Value("${app.spellcheck.language:en-GB}") String language) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5_000);
        factory.setReadTimeout(15_000);
        this.client = RestClient.builder().baseUrl(url).requestFactory(factory).build();
        this.language = language;
    }

    @PostMapping("/spellcheck")
    public List<Issue> check(@Valid @RequestBody CheckRequest req) {
        if (req.text().isBlank()) {
            return List.of();
        }
        LinkedMultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("text", req.text());
        form.add("language", language);
        form.add("disabledRules", DISABLED_RULES);
        LtResponse res;
        try {
            res = client.post()
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(form)
                    .retrieve()
                    .body(LtResponse.class);
        } catch (Exception e) {
            log.warn("Spell check failed: {}", e.toString());
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "The spelling checker isn't available right now. Please try again in a minute.");
        }
        if (res == null || res.matches() == null) {
            return List.of();
        }
        return res.matches().stream()
                .map(m -> new Issue(m.offset(), m.length(), m.message(),
                        m.rule() == null ? "" : m.rule().id(),
                        m.rule() == null ? "" : m.rule().issueType(),
                        m.replacements() == null ? List.of()
                                : m.replacements().stream().map(LtValue::value).limit(4).toList()))
                .toList();
    }
}
