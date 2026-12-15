package com.classycooking.cookingrecipes.recipe;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.List;

/** Body for creating/updating a recipe. Mandatory: title, category, ingredients, steps. */
public record RecipeRequest(
        @NotBlank(message = "Title is required")
        @Size(max = 120, message = "Title must be at most 120 characters")
        String title,

        @NotNull(message = "Category is required")
        Category category,

        @Size(max = 500, message = "Description must be at most 500 characters")
        String description,

        @Min(value = 1, message = "Servings must be at least 1")
        @Max(value = 100, message = "Servings must be at most 100")
        Integer servings,

        @Min(value = 0, message = "Prep time can't be negative")
        @Max(value = 10000, message = "Prep time is too long")
        Integer prepMinutes,

        @Min(value = 0, message = "Cook time can't be negative")
        @Max(value = 10000, message = "Cook time is too long")
        Integer cookMinutes,

        @NotEmpty(message = "Add at least one ingredient")
        @Size(max = 200, message = "Too many ingredient lines")
        List<@Valid Ingredient> ingredients,

        @NotEmpty(message = "Add at least one step")
        @Size(max = 100, message = "Too many steps")
        List<@NotBlank(message = "Steps can't be empty") @Size(max = 2000, message = "A step must be at most 2000 characters") String> steps,

        @Size(max = 50, message = "Too many tips")
        List<@NotBlank(message = "Tips can't be empty") @Size(max = 1000, message = "A tip must be at most 1000 characters") String> tips,

        @Size(max = 300, message = "YouTube link is too long")
        @Pattern(regexp = YouTube.URL_REGEX, message = "Must be a YouTube link (youtube.com or youtu.be)")
        String youtubeUrl,

        /** Optional; null means "not set". */
        TriedStatus tried
) {
    public record Ingredient(
            @NotBlank(message = "Ingredient lines can't be empty")
            @Size(max = 300, message = "An ingredient line must be at most 300 characters")
            String text,
            boolean heading
    ) {
    }

    @AssertTrue(message = "Add at least one ingredient that isn't a heading")
    @com.fasterxml.jackson.annotation.JsonIgnore
    public boolean isIngredientsHaveNonHeading() {
        return ingredients == null || ingredients.isEmpty()
                || ingredients.stream().anyMatch(i -> i != null && !i.heading());
    }
}
