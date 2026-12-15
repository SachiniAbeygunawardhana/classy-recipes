package com.classycooking.cookingrecipes.importer;

import com.classycooking.cookingrecipes.recipe.RecipeService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/** Owner-only maintenance endpoints (protected by SecurityConfig: non-GET /api/** needs the owner). */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final RecipeImporter importer;
    private final RecipeService service;

    public AdminController(RecipeImporter importer, RecipeService service) {
        this.importer = importer;
        this.service = service;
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
