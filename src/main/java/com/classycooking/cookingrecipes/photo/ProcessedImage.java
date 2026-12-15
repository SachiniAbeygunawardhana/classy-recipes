package com.classycooking.cookingrecipes.photo;

/** A re-encoded image and its thumbnail, both JPEG. */
public record ProcessedImage(byte[] full, byte[] thumbnail) {
    public static final String CONTENT_TYPE = "image/jpeg";
}
