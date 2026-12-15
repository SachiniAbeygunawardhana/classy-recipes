package com.classycooking.cookingrecipes.importer;

import com.classycooking.cookingrecipes.recipe.Category;
import com.classycooking.cookingrecipes.recipe.RecipeRequest;
import com.classycooking.cookingrecipes.recipe.TriedStatus;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;

/**
 * One recipe file in data/recipes. Ingredient lines starting with "#" are headings.
 * "unclear" lists transcription doubts; they become the notes on the owner's "to check" list.
 * "tried" is optional (NOT_TRIED, NEEDS_TWEAKS, FINAL).
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record RecipeFile(
        String title,
        Category category,
        String description,
        Integer servings,
        Integer prepMinutes,
        Integer cookMinutes,
        List<String> ingredients,
        List<String> steps,
        List<String> tips,
        String youtubeUrl,
        boolean dummy,
        List<String> unclear,
        TriedStatus tried
) {
    RecipeRequest toRequest() {
        List<RecipeRequest.Ingredient> lines = ingredients == null ? List.of() : ingredients.stream()
                .map(s -> s.startsWith("#")
                        ? new RecipeRequest.Ingredient(s.substring(1).strip(), true)
                        : new RecipeRequest.Ingredient(s, false))
                .toList();
        return new RecipeRequest(title, category, description, servings, prepMinutes, cookMinutes,
                lines, steps, tips, youtubeUrl, tried);
    }

    List<String> unclearNotes() {
        return unclear == null ? List.of() : unclear;
    }
}
