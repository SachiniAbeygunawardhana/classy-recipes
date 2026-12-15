package com.classycooking.cookingrecipes.photo;

import com.classycooking.cookingrecipes.common.BadRequestException;
import com.classycooking.cookingrecipes.common.NotFoundException;
import com.classycooking.cookingrecipes.recipe.Recipe;
import com.classycooking.cookingrecipes.recipe.RecipeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PhotoService {

    public static final int MAX_PHOTOS = 5;

    private final PhotoStorage storage;
    private final ImageProcessor processor;
    private final RecipeRepository recipes;

    public PhotoService(PhotoStorage storage, ImageProcessor processor, RecipeRepository recipes) {
        this.storage = storage;
        this.processor = processor;
        this.recipes = recipes;
    }

    @Transactional
    public PhotoInfo upload(String slug, byte[] bytes) {
        Recipe recipe = recipe(slug);
        if (storage.list(recipe.getId()).size() >= MAX_PHOTOS) {
            throw new BadRequestException("A recipe can have at most " + MAX_PHOTOS + " photos.");
        }
        if (bytes == null || bytes.length == 0) {
            throw new BadRequestException("The file is empty.");
        }
        ProcessedImage image;
        try {
            image = processor.process(bytes);
        } catch (ImageProcessor.InvalidImageException e) {
            throw new BadRequestException(e.getMessage());
        }
        return PhotoInfo.of(storage.add(recipe.getId(), image));
    }

    @Transactional
    public List<PhotoInfo> reorder(String slug, List<Long> ids) {
        Recipe recipe = recipe(slug);
        try {
            storage.reorder(recipe.getId(), ids);
        } catch (IllegalArgumentException e) {
            throw new BadRequestException(e.getMessage());
        }
        return storage.list(recipe.getId()).stream().map(PhotoInfo::of).toList();
    }

    @Transactional
    public void delete(long photoId) {
        if (storage.recipeOf(photoId).isEmpty()) {
            throw new NotFoundException("Photo not found");
        }
        storage.delete(photoId);
    }

    public PhotoStorage.StoredImage get(long photoId, boolean thumbnail) {
        return storage.get(photoId, thumbnail).orElseThrow(() -> new NotFoundException("Photo not found"));
    }

    private Recipe recipe(String slug) {
        return recipes.findBySlug(slug).orElseThrow(() -> new NotFoundException("Recipe not found: " + slug));
    }
}
