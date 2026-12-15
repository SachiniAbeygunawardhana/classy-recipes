package com.classycooking.cookingrecipes.photo;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/** Where photo bytes live. Postgres today; can be swapped for object storage (e.g. Cloudflare R2) later. */
public interface PhotoStorage {

    record StoredImage(String contentType, byte[] bytes) {
    }

    long add(long recipeId, ProcessedImage image);

    /** Photo ids of a recipe, cover first. */
    List<Long> list(long recipeId);

    /** Cover photo id per recipe, for the given recipes that have photos. */
    Map<Long, Long> covers(Collection<Long> recipeIds);

    Optional<StoredImage> get(long photoId, boolean thumbnail);

    /** Recipe id the photo belongs to. */
    Optional<Long> recipeOf(long photoId);

    void delete(long photoId);

    /** Sets the order; ids must be exactly the recipe's photos. */
    void reorder(long recipeId, List<Long> photoIds);
}
