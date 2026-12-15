package com.classycooking.cookingrecipes.recipe;

import com.classycooking.cookingrecipes.photo.PhotoInfo;

import java.time.OffsetDateTime;
import java.util.List;

public record RecipeResponse(
        Long id,
        String slug,
        String title,
        Category category,
        String description,
        Integer servings,
        Integer prepMinutes,
        Integer cookMinutes,
        List<RecipeRequest.Ingredient> ingredients,
        List<String> steps,
        List<String> tips,
        String youtubeUrl,
        String youtubeId,
        boolean dummy,
        List<PhotoInfo> photos,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {
    static RecipeResponse from(Recipe r, List<Long> photoIds) {
        return new RecipeResponse(r.getId(), r.getSlug(), r.getTitle(), r.getCategory(), r.getDescription(),
                r.getServings(), r.getPrepMinutes(), r.getCookMinutes(),
                r.getIngredients().stream().map(i -> new RecipeRequest.Ingredient(i.getText(), i.isHeading())).toList(),
                List.copyOf(r.getSteps()), List.copyOf(r.getTips()),
                r.getYoutubeUrl(), YouTube.videoId(r.getYoutubeUrl()), r.isDummy(),
                photoIds.stream().map(PhotoInfo::of).toList(),
                r.getCreatedAt(), r.getUpdatedAt());
    }
}
