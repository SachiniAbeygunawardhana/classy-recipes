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
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** The owner's "to check" list for recipes from the book, and the public tried status. */
@SpringBootTest
@AutoConfigureMockMvc
class ReviewAndTriedTest {

    static final String BOOK_RECIPE = """
            {"title":"පරිප්පු","category":"SIDE_DISHES",
             "ingredients":["පරිප්පු 250g","ලුණු [?]"],"steps":["හොඳින් තම්බන්න."],
             "unclear":["Ingredient 2: salt amount unreadable"]}""";

    @Autowired MockMvc mvc;
    @Autowired RecipeRepository repository;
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

    private String importBookRecipe(Path dir) throws Exception {
        Files.writeString(dir.resolve("parippu.json"), BOOK_RECIPE);
        RecipeImporter importer = new RecipeImporter(dir.toString(), false, mapper, validator, service, repository, jdbc, tx);
        RecipeImporter.Report report = importer.importAll();
        assertThat(report.failed()).isEmpty();
        assertThat(report.imported()).hasSize(1);
        return repository.findAll().get(0).getSlug();
    }

    @Test
    void bookRecipesWaitOnTheOwnersListUntilChecked(@TempDir Path dir) throws Exception {
        String slug = importBookRecipe(dir);
        var owner = user("owner").roles("OWNER");

        // Visitors see the recipe but not the review data, and can't open the list.
        mvc.perform(get("/api/recipes/" + slug))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.review").doesNotExist());
        mvc.perform(get("/api/admin/to-check")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/recipes/" + slug + "/checked").with(csrf())).andExpect(status().isUnauthorized());

        // The owner sees it on the list, with the transcription doubts.
        mvc.perform(get("/api/admin/to-check").with(owner))
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].title").value("පරිප්පු"));
        mvc.perform(get("/api/recipes/" + slug).with(owner))
                .andExpect(jsonPath("$.review.needsCheck").value(true))
                .andExpect(jsonPath("$.review.notes[0]").value("Ingredient 2: salt amount unreadable"));

        // Editing doesn't take it off the list; only "Mark as checked" does.
        mvc.perform(put("/api/recipes/" + slug).with(owner).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"පරිප්පු","category":"SIDE_DISHES",
                                 "ingredients":[{"text":"පරිප්පු 250g","heading":false}],"steps":["තම්බන්න."]}"""))
                .andExpect(jsonPath("$.review.needsCheck").value(true));

        mvc.perform(post("/api/recipes/" + slug + "/checked").with(owner).with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.review.needsCheck").value(false))
                .andExpect(jsonPath("$.review.notes", hasSize(0)));
        mvc.perform(get("/api/admin/to-check").with(owner)).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    @WithMockUser(roles = "OWNER")
    void ownerTypedRecipesDontNeedChecking() throws Exception {
        mvc.perform(post("/api/recipes").with(csrf()).contentType(MediaType.APPLICATION_JSON).content(RecipeApiTest.VALID))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.review.needsCheck").value(false));
        mvc.perform(get("/api/admin/to-check")).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    @WithMockUser(roles = "OWNER")
    void triedStatusIsSavedAndShownToEveryone() throws Exception {
        String body = RecipeApiTest.VALID.replace("\"youtubeUrl\"", "\"tried\":\"NOT_TRIED\",\"youtubeUrl\"");
        mvc.perform(post("/api/recipes").with(csrf()).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(jsonPath("$.tried").value("NOT_TRIED"));

        mvc.perform(put("/api/recipes/test-cake").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content(body.replace("NOT_TRIED", "FINAL")))
                .andExpect(jsonPath("$.tried").value("FINAL"));

        mvc.perform(get("/api/recipes").with(user("visitor").roles())).andExpect(jsonPath("$[0].tried").value("FINAL"));
        mvc.perform(get("/api/recipes/test-cake").with(user("visitor").roles()))
                .andExpect(jsonPath("$.tried").value("FINAL"))
                .andExpect(jsonPath("$.review").doesNotExist());

        // Leaving it out clears it ("not set").
        mvc.perform(put("/api/recipes/test-cake").with(csrf()).contentType(MediaType.APPLICATION_JSON).content(RecipeApiTest.VALID))
                .andExpect(jsonPath("$.tried").doesNotExist());
    }
}
