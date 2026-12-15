package com.classycooking.cookingrecipes.recipe;

import com.classycooking.cookingrecipes.common.NotFoundException;
import com.classycooking.cookingrecipes.photo.PhotoStorage;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.EnumMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class RecipeService {

    private final RecipeRepository repository;
    private final PhotoStorage photos;

    public RecipeService(RecipeRepository repository, PhotoStorage photos) {
        this.repository = repository;
        this.photos = photos;
    }

    public List<CategoryCount> categories() {
        Map<Category, Long> counts = new EnumMap<>(Category.class);
        for (Object[] row : repository.countByCategory()) {
            counts.put((Category) row[0], (Long) row[1]);
        }
        return Arrays.stream(Category.values())
                .map(c -> new CategoryCount(c, c.label(), counts.getOrDefault(c, 0L)))
                .toList();
    }

    public List<RecipeSummary> search(Category category, String query) {
        String pattern = null;
        if (query != null && !query.isBlank()) {
            String escaped = query.strip().toLowerCase(Locale.ROOT)
                    .replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
            pattern = "%" + escaped + "%";
        }
        return summaries(repository.search(category, pattern));
    }

    private List<RecipeSummary> summaries(List<Recipe> found) {
        Map<Long, Long> covers = photos.covers(found.stream().map(Recipe::getId).toList());
        return found.stream().map(r -> RecipeSummary.from(r, covers.get(r.getId()))).toList();
    }

    public RecipeResponse get(String slug, boolean owner) {
        Recipe recipe = find(slug);
        return RecipeResponse.from(recipe, photos.list(recipe.getId()), owner);
    }

    /** Owner-only: recipes imported from the book that still have to be checked. */
    public List<RecipeSummary> toCheck() {
        return summaries(repository.findByNeedsCheckTrueOrderByTitle());
    }

    @Transactional
    public RecipeResponse create(RecipeRequest request) {
        return response(create(request, false, false, List.of()));
    }

    /**
     * Creates a recipe. The slug comes from the title; Sinhala-only titles get "recipe-<id>".
     * Recipes transcribed from the book start on the owner's "to check" list, with the transcription doubts as notes.
     */
    @Transactional
    public Recipe create(RecipeRequest request, boolean dummy, boolean needsCheck, List<String> checkNotes) {
        Recipe recipe = new Recipe();
        apply(recipe, request);
        recipe.setDummy(dummy);
        recipe.setNeedsCheck(needsCheck);
        checkNotes.stream().filter(n -> n != null && !n.isBlank()).forEach(n -> recipe.getCheckNotes().add(n.strip()));
        String base = Slugs.fromTitle(request.title());
        recipe.setSlug(base.isEmpty() ? "tmp-" + UUID.randomUUID() : uniqueSlug(base));
        repository.saveAndFlush(recipe);
        if (base.isEmpty()) {
            recipe.setSlug("recipe-" + recipe.getId());
        }
        return recipe;
    }

    /** Updates a recipe. The slug is kept so shared links keep working. */
    @Transactional
    public RecipeResponse update(String slug, RecipeRequest request) {
        Recipe recipe = find(slug);
        apply(recipe, request);
        return response(repository.saveAndFlush(recipe));
    }

    /** Owner confirmed the recipe matches the book: it leaves the "to check" list and its notes are cleared. */
    @Transactional
    public RecipeResponse markChecked(String slug) {
        Recipe recipe = find(slug);
        recipe.setNeedsCheck(false);
        recipe.getCheckNotes().clear();
        return response(repository.saveAndFlush(recipe));
    }

    @Transactional
    public void delete(String slug) {
        repository.delete(find(slug));
    }

    @Transactional
    public int deleteDummies() {
        List<Recipe> dummies = repository.findByDummyTrue();
        repository.deleteAll(dummies);
        return dummies.size();
    }

    private RecipeResponse response(Recipe recipe) {
        return RecipeResponse.from(recipe, photos.list(recipe.getId()), true);
    }

    private Recipe find(String slug) {
        return repository.findBySlug(slug)
                .orElseThrow(() -> new NotFoundException("Recipe not found: " + slug));
    }

    private String uniqueSlug(String base) {
        String slug = base;
        for (int n = 2; repository.existsBySlug(slug); n++) {
            slug = base + "-" + n;
        }
        return slug;
    }

    private static void apply(Recipe r, RecipeRequest req) {
        r.setTitle(req.title().strip());
        r.setCategory(req.category());
        r.setDescription(blankToNull(req.description()));
        r.setServings(req.servings());
        r.setPrepMinutes(req.prepMinutes());
        r.setCookMinutes(req.cookMinutes());
        r.setYoutubeUrl(blankToNull(req.youtubeUrl()));
        r.setTried(req.tried());
        r.getIngredients().clear();
        req.ingredients().forEach(i -> r.getIngredients().add(new IngredientLine(i.text().strip(), i.heading())));
        r.getSteps().clear();
        req.steps().forEach(s -> r.getSteps().add(s.strip()));
        r.getTips().clear();
        if (req.tips() != null) {
            req.tips().forEach(t -> r.getTips().add(t.strip()));
        }
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.strip();
    }
}
