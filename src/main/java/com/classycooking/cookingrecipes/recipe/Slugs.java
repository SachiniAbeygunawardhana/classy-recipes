package com.classycooking.cookingrecipes.recipe;

import java.text.Normalizer;
import java.util.Locale;

/** Builds URL slugs from titles. Titles without Latin letters/digits (e.g. Sinhala only) give "". */
public final class Slugs {

    private Slugs() {
    }

    public static String fromTitle(String title) {
        String s = Normalizer.normalize(title == null ? "" : title, Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "")
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-+|-+$)", "");
        if (s.length() > 100) {
            s = s.substring(0, 100).replaceAll("-+$", "");
        }
        return s;
    }
}
