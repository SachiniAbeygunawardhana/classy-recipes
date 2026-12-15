package com.classycooking.cookingrecipes.recipe;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Validates YouTube links and extracts the 11-character video id. */
public final class YouTube {

    public static final String URL_REGEX =
            "^https?://(www\\.|m\\.)?(youtube\\.com/(watch\\?(.*&)?v=|shorts/|embed/|live/)|youtu\\.be/)[A-Za-z0-9_-]{11}([?&#/].*)?$";

    private static final Pattern ID = Pattern.compile(
            "(?:v=|shorts/|embed/|live/|youtu\\.be/)([A-Za-z0-9_-]{11})");

    private YouTube() {
    }

    public static String videoId(String url) {
        if (url == null || !url.matches(URL_REGEX)) {
            return null;
        }
        Matcher m = ID.matcher(url);
        return m.find() ? m.group(1) : null;
    }
}
