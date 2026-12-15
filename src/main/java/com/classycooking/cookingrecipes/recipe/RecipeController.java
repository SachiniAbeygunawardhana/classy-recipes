package com.classycooking.cookingrecipes.recipe;

import com.classycooking.cookingrecipes.auth.SecurityConfig;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api")
public class RecipeController {

    private final RecipeService service;

    public RecipeController(RecipeService service) {
        this.service = service;
    }

    @GetMapping("/categories")
    public List<CategoryCount> categories() {
        return service.categories();
    }

    @GetMapping("/recipes")
    public List<RecipeSummary> list(@RequestParam(required = false) Category category,
                                    @RequestParam(required = false) String q) {
        return service.search(category, q);
    }

    @GetMapping("/recipes/{slug}")
    public RecipeResponse get(@PathVariable String slug, HttpServletRequest request) {
        return service.get(slug, request.isUserInRole(SecurityConfig.OWNER_ROLE));
    }

    @PostMapping("/recipes")
    public ResponseEntity<RecipeResponse> create(@Valid @RequestBody RecipeRequest request) {
        RecipeResponse created = service.create(request);
        return ResponseEntity.created(URI.create("/api/recipes/" + created.slug())).body(created);
    }

    @PutMapping("/recipes/{slug}")
    public RecipeResponse update(@PathVariable String slug, @Valid @RequestBody RecipeRequest request) {
        return service.update(slug, request);
    }

    /** Owner: the recipe matches the book. Removes it from the "to check" list. */
    @PostMapping("/recipes/{slug}/checked")
    public RecipeResponse markChecked(@PathVariable String slug) {
        return service.markChecked(slug);
    }

    @DeleteMapping("/recipes/{slug}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String slug) {
        service.delete(slug);
    }
}
