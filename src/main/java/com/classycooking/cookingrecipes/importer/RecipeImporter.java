package com.classycooking.cookingrecipes.importer;

import com.classycooking.cookingrecipes.recipe.RecipeRepository;
import com.classycooking.cookingrecipes.recipe.RecipeRequest;
import com.classycooking.cookingrecipes.recipe.RecipeService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Imports data/recipes/**&#47;*.json. Each file is imported once (tracked in import_log), so a recipe
 * deleted or edited on the website is never brought back or overwritten. A file whose title already
 * exists is skipped too.
 */
@Component
public class RecipeImporter {

    public record Report(List<String> imported, List<String> skipped, List<String> failed) {
    }

    private static final Logger log = LoggerFactory.getLogger(RecipeImporter.class);

    private final Path dir;
    private final boolean onStartup;
    private final ObjectMapper mapper;
    private final Validator validator;
    private final RecipeService service;
    private final RecipeRepository repository;
    private final JdbcTemplate jdbc;
    private final TransactionTemplate tx;

    public RecipeImporter(@Value("${app.import.dir}") String dir,
                          @Value("${app.import.on-startup}") boolean onStartup,
                          ObjectMapper mapper, Validator validator, RecipeService service,
                          RecipeRepository repository, JdbcTemplate jdbc, TransactionTemplate tx) {
        this.dir = Path.of(dir);
        this.onStartup = onStartup;
        this.mapper = mapper;
        this.validator = validator;
        this.service = service;
        this.repository = repository;
        this.jdbc = jdbc;
        this.tx = tx;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void importOnStartup() {
        if (onStartup) {
            Report r = importAll();
            log.info("Recipe import: {} imported, {} skipped, {} failed {}",
                    r.imported().size(), r.skipped().size(), r.failed().size(), r.failed());
        }
    }

    public synchronized Report importAll() {
        List<String> imported = new ArrayList<>(), skipped = new ArrayList<>(), failed = new ArrayList<>();
        if (!Files.isDirectory(dir)) {
            return new Report(imported, skipped, failed);
        }
        List<Path> files;
        try (Stream<Path> walk = Files.walk(dir)) {
            files = walk.filter(p -> p.toString().endsWith(".json")).sorted().toList();
        } catch (IOException e) {
            failed.add(dir + ": " + e.getMessage());
            return new Report(imported, skipped, failed);
        }
        for (Path file : files) {
            String key = dir.relativize(file).toString().replace('\\', '/');
            try {
                if (alreadyImported(key)) {
                    skipped.add(key);
                    continue;
                }
                RecipeFile rf = mapper.readValue(file.toFile(), RecipeFile.class);
                RecipeRequest req = rf.toRequest();
                Set<ConstraintViolation<RecipeRequest>> errors = validator.validate(req);
                if (!errors.isEmpty()) {
                    failed.add(key + ": " + errors.stream()
                            .map(v -> v.getPropertyPath() + " " + v.getMessage()).collect(Collectors.joining("; ")));
                    continue;
                }
                tx.executeWithoutResult(status -> {
                    if (repository.existsByTitleIgnoreCase(req.title().strip())) {
                        skipped.add(key + " (title exists)");
                    } else {
                        // Real recipes from the book wait on the owner's "to check" list; dummies don't.
                        service.create(req, rf.dummy(), !rf.dummy(), rf.unclearNotes());
                        imported.add(key);
                    }
                    jdbc.update("INSERT INTO import_log (source_key, imported_at) VALUES (?, ?)", key, OffsetDateTime.now());
                });
            } catch (Exception e) {
                failed.add(key + ": " + e.getMessage());
            }
        }
        return new Report(imported, skipped, failed);
    }

    private boolean alreadyImported(String key) {
        Integer n = jdbc.queryForObject("SELECT COUNT(*) FROM import_log WHERE source_key = ?", Integer.class, key);
        return n != null && n > 0;
    }
}
