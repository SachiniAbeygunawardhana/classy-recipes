package com.classycooking.cookingrecipes.recipe;

/** Whether the owner has cooked a recipe yet. Shown to everyone; null means "not set". */
public enum TriedStatus {
    NOT_TRIED,
    NEEDS_TWEAKS,
    FINAL
}
