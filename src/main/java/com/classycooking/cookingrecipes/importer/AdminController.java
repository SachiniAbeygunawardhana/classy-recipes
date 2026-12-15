package com.classycooking.cookingrecipes.importer;

import com.classycooking.cookingrecipes.recipe.RecipeService;
import com.classycooking.cookingrecipes.recipe.RecipeSummary;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/** Owner-only maintenance endpoints (protected by SecurityConfig: all of /api/admin/** needs the owner, GET included). */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final RecipeImporter importer;
    private final RecipeService service;

    public AdminController(RecipeImporter importer, RecipeService service) {
        this.importer = importer;
        this.service = service;
    }

    /** Recipes imported from the book that the owner hasn't checked yet. */
    @GetMapping("/to-check")
    public List<RecipeSummary> toCheck() {
        return service.toCheck();
    }

    @PostMapping("/import")
    public RecipeImporter.Report runImport() {
        return importer.importAll();
    }

    @DeleteMapping("/dummy")
    public Map<String, Integer> deleteDummies() {
        return Map.of("deleted", service.deleteDummies());
    }
}
