package com.classycooking.cookingrecipes.importer;

import com.classycooking.cookingrecipes.recipe.Category;
import com.classycooking.cookingrecipes.recipe.RecipeRequest;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;

/**
 * One recipe file in data/recipes. Ingredient lines starting with "#" are headings.
 * "unclear" lists transcription doubts for the owner; it is not imported.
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
        List<String> unclear
) {
    RecipeRequest toRequest() {
        List<RecipeRequest.Ingredient> lines = ingredients == null ? List.of() : ingredients.stream()
                .map(s -> s.startsWith("#")
                        ? new RecipeRequest.Ingredient(s.substring(1).strip(), true)
                        : new RecipeRequest.Ingredient(s, false))
                .toList();
        return new RecipeRequest(title, category, description, servings, prepMinutes, cookMinutes,
                lines, steps, tips, youtubeUrl);
    }
}
