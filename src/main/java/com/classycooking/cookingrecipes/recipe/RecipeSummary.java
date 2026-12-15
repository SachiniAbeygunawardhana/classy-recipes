package com.classycooking.cookingrecipes.recipe;

/** Lightweight recipe info for lists and search results. */
public record RecipeSummary(
        Long id,
        String slug,
        String title,
        Category category,
        String description,
        Integer totalMinutes,
        boolean hasVideo,
        String coverUrl,
        TriedStatus tried
) {
    static RecipeSummary from(Recipe r, Long coverPhotoId) {
        Integer total = (r.getPrepMinutes() == null && r.getCookMinutes() == null) ? null
                : (r.getPrepMinutes() == null ? 0 : r.getPrepMinutes()) + (r.getCookMinutes() == null ? 0 : r.getCookMinutes());
        return new RecipeSummary(r.getId(), r.getSlug(), r.getTitle(), r.getCategory(), r.getDescription(),
                total, r.getYoutubeUrl() != null,
                coverPhotoId == null ? null : "/api/photos/" + coverPhotoId + "/thumb",
                r.getTried());
    }
}
