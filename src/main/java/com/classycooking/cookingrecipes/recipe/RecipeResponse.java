package com.classycooking.cookingrecipes.recipe;

import com.classycooking.cookingrecipes.photo.PhotoInfo;
import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.OffsetDateTime;
import java.util.List;

/** Full recipe. {@code review} is only filled in for the owner; visitors never see it. */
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
        TriedStatus tried,
        @JsonInclude(JsonInclude.Include.NON_NULL) Review review,
        List<PhotoInfo> photos,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {
    /** Owner-only: whether the recipe still has to be checked against the book, and the transcription doubts. */
    public record Review(boolean needsCheck, List<String> notes) {
    }

    static RecipeResponse from(Recipe r, List<Long> photoIds, boolean owner) {
        return new RecipeResponse(r.getId(), r.getSlug(), r.getTitle(), r.getCategory(), r.getDescription(),
                r.getServings(), r.getPrepMinutes(), r.getCookMinutes(),
                r.getIngredients().stream().map(i -> new RecipeRequest.Ingredient(i.getText(), i.isHeading())).toList(),
                List.copyOf(r.getSteps()), List.copyOf(r.getTips()),
                r.getYoutubeUrl(), YouTube.videoId(r.getYoutubeUrl()), r.isDummy(),
                r.getTried(),
                owner ? new Review(r.isNeedsCheck(), List.copyOf(r.getCheckNotes())) : null,
                photoIds.stream().map(PhotoInfo::of).toList(),
                r.getCreatedAt(), r.getUpdatedAt());
    }
}
