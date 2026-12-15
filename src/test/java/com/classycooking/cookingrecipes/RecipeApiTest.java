package com.classycooking.cookingrecipes;

import com.classycooking.cookingrecipes.importer.RecipeImporter;
import com.classycooking.cookingrecipes.recipe.RecipeRepository;
import com.classycooking.cookingrecipes.recipe.RecipeService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Validator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.support.TransactionTemplate;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class RecipeApiTest {

    static final String VALID = """
            {"title":"Test Cake","category":"CAKES",
             "ingredients":[{"text":"For the base","heading":true},{"text":"1 cup flour","heading":false}],
             "steps":["Mix","Bake"],"tips":["Enjoy"],
             "youtubeUrl":"https://youtu.be/jNQXAC9IVRw"}""";

    @Autowired MockMvc mvc;
    @Autowired RecipeRepository repository;
    @Autowired RecipeImporter importer;
    @Autowired JdbcTemplate jdbc;
    @Autowired ObjectMapper mapper;
    @Autowired Validator validator;
    @Autowired RecipeService service;
    @Autowired TransactionTemplate tx;

    @BeforeEach
    void clean() {
        repository.deleteAll();
        jdbc.update("DELETE FROM import_log");
    }

    @Test
    void anyoneCanReadCategories() throws Exception {
        mvc.perform(get("/api/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(9)))
                .andExpect(jsonPath("$[0].label").value("Mains"));
    }

    @Test
    void pingAnswersWithoutLogin() throws Exception {
        mvc.perform(get("/api/ping"))
                .andExpect(status().isOk())
                .andExpect(content().string("ok"));
    }

    @Test
    void writesNeedLogin() throws Exception {
        mvc.perform(post("/api/recipes").with(csrf()).contentType(MediaType.APPLICATION_JSON).content(VALID))
                .andExpect(status().isUnauthorized());
        mvc.perform(delete("/api/admin/dummy").with(csrf())).andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "OWNER")
    void writesNeedCsrfToken() throws Exception {
        mvc.perform(post("/api/recipes").contentType(MediaType.APPLICATION_JSON).content(VALID))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "OWNER")
    void ownerCanCreateUpdateDelete() throws Exception {
        mvc.perform(post("/api/recipes").with(csrf()).contentType(MediaType.APPLICATION_JSON).content(VALID))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.slug").value("test-cake"))
                .andExpect(jsonPath("$.youtubeId").value("jNQXAC9IVRw"))
                .andExpect(jsonPath("$.ingredients[0].heading").value(true));

        mvc.perform(put("/api/recipes/test-cake").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content(VALID.replace("Test Cake", "Renamed Cake")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Renamed Cake"))
                .andExpect(jsonPath("$.slug").value("test-cake"));

        mvc.perform(get("/api/recipes").param("q", "FLOUR")).andExpect(jsonPath("$", hasSize(1)));
        mvc.perform(get("/api/recipes").param("category", "SOUPS")).andExpect(jsonPath("$", hasSize(0)));

        mvc.perform(delete("/api/recipes/test-cake").with(csrf())).andExpect(status().isNoContent());
        mvc.perform(get("/api/recipes/test-cake")).andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(roles = "OWNER")
    void duplicateTitlesGetUniqueSlugs() throws Exception {
        mvc.perform(post("/api/recipes").with(csrf()).contentType(MediaType.APPLICATION_JSON).content(VALID));
        mvc.perform(post("/api/recipes").with(csrf()).contentType(MediaType.APPLICATION_JSON).content(VALID))
                .andExpect(jsonPath("$.slug").value("test-cake-2"));
    }

    @Test
    @WithMockUser(roles = "OWNER")
    void sinhalaTitleGetsIdSlugAndIsSearchable() throws Exception {
        String body = VALID.replace("Test Cake", "කහ බත්").replace("1 cup flour", "සහල් කෝප්ප 2");
        mvc.perform(post("/api/recipes").with(csrf()).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.slug").value(startsWith("recipe-")))
                .andExpect(jsonPath("$.title").value("කහ බත්"));
        mvc.perform(get("/api/recipes").param("q", "සහල්")).andExpect(jsonPath("$", hasSize(1)));
    }

    @Test
    @WithMockUser(roles = "OWNER")
    void mandatoryFieldsAreValidated() throws Exception {
        mvc.perform(post("/api/recipes").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"\",\"ingredients\":[],\"steps\":[],\"youtubeUrl\":\"https://evil.com/x\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.title").exists())
                .andExpect(jsonPath("$.errors.category").exists())
                .andExpect(jsonPath("$.errors.ingredients").exists())
                .andExpect(jsonPath("$.errors.steps").exists())
                .andExpect(jsonPath("$.errors.youtubeUrl").exists());
    }

    @Test
    void importerLoadsEachFileOnceAndDummiesCanBeTold(@TempDir Path dir) throws Exception {
        Files.writeString(dir.resolve("dummy.json"), """
                {"title":"Sample Soup","category":"SOUPS","ingredients":["water"],"steps":["Boil"],"dummy":true}""");
        Files.createDirectories(dir.resolve("cakes"));
        Files.writeString(dir.resolve("cakes/p01-book.json"), """
                {"title":"Book Cake","category":"CAKES","ingredients":["flour"],"steps":["Bake"],
                 "unclear":["page 1: amount of sugar"]}""");
        RecipeImporter local = new RecipeImporter(dir.toString(), false, mapper, validator, service, repository, jdbc, tx);

        RecipeImporter.Report first = local.importAll();
        assertThat(first.failed()).isEmpty();
        assertThat(first.imported()).containsExactly("cakes/p01-book.json", "dummy.json");

        RecipeImporter.Report second = local.importAll();
        assertThat(second.imported()).isEmpty();

        assertThat(repository.findByDummyTrue()).hasSize(1);
        assertThat(repository.findByNeedsCheckTrueOrderByTitle()).extracting("title").containsExactly("Book Cake");
    }

    @Test
    void realRecipeFilesAllImport() {
        RecipeImporter.Report report = importer.importAll();
        assertThat(report.failed()).isEmpty();
        assertThat(repository.findByDummyTrue()).isEmpty();
    }

    @Test
    void loginRejectsWrongPassword() throws Exception {
        mvc.perform(post("/api/auth/login").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"owner\",\"password\":\"nope\"}"))
                .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/auth/me")).andExpect(jsonPath("$.owner").value(false));
    }
}
