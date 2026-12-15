package com.classycooking.cookingrecipes.photo;

public record PhotoInfo(long id, String url, String thumbUrl) {
    public static PhotoInfo of(long id) {
        return new PhotoInfo(id, "/api/photos/" + id, "/api/photos/" + id + "/thumb");
    }
}
