package com.classycooking.cookingrecipes;

import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The editor's spell check: owner only, forwarded to a (fake) LanguageTool server. */
@SpringBootTest
@AutoConfigureMockMvc
class SpellCheckTest {

    static final AtomicReference<String> lastBody = new AtomicReference<>();
    static final HttpServer fake = start();

    static HttpServer start() {
        try {
            HttpServer s = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
            s.createContext("/v2/check", ex -> {
                lastBody.set(URLDecoder.decode(new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8), StandardCharsets.UTF_8));
                byte[] json = """
                        {"matches":[{"message":"Possible spelling mistake found.","offset":4,"length":6,
                          "replacements":[{"value":"vanilla"},{"value":"Manila"}],
                          "rule":{"id":"MORFOLOGIK_RULE_EN_GB","issueType":"misspelling"}}]}"""
                        .getBytes(StandardCharsets.UTF_8);
                ex.getResponseHeaders().add("Content-Type", "application/json");
                ex.sendResponseHeaders(200, json.length);
                ex.getResponseBody().write(json);
                ex.close();
            });
            s.start();
            return s;
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }

    @DynamicPropertySource
    static void props(DynamicPropertyRegistry r) {
        r.add("app.spellcheck.url", () -> "http://127.0.0.1:" + fake.getAddress().getPort() + "/v2/check");
    }

    @AfterAll
    static void stop() {
        fake.stop(0);
    }

    @Autowired MockMvc mvc;

    @Test
    void visitorsCannotUseIt() throws Exception {
        mvc.perform(post("/api/admin/spellcheck").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"text\":\"Add vanila\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "OWNER")
    void ownerGetsSuggestions() throws Exception {
        mvc.perform(post("/api/admin/spellcheck").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"text\":\"Add vanila\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].offset").value(4))
                .andExpect(jsonPath("$[0].length").value(6))
                .andExpect(jsonPath("$[0].type").value("misspelling"))
                .andExpect(jsonPath("$[0].replacements[0]").value("vanilla"));
        assertThat(lastBody.get()).contains("text=Add vanila").contains("language=en-GB").contains("disabledRules=");
    }
}
