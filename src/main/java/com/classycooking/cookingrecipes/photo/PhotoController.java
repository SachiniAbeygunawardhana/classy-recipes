package com.classycooking.cookingrecipes.photo;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api")
public class PhotoController {

    private final PhotoService service;

    public PhotoController(PhotoService service) {
        this.service = service;
    }

    @GetMapping("/photos/{id}")
    public ResponseEntity<byte[]> photo(@PathVariable long id) {
        return image(service.get(id, false));
    }

    @GetMapping("/photos/{id}/thumb")
    public ResponseEntity<byte[]> thumbnail(@PathVariable long id) {
        return image(service.get(id, true));
    }

    @PostMapping(path = "/recipes/{slug}/photos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public PhotoInfo upload(@PathVariable String slug, @RequestParam("file") MultipartFile file) throws IOException {
        return service.upload(slug, file.getBytes());
    }

    @PutMapping("/recipes/{slug}/photos/order")
    public List<PhotoInfo> reorder(@PathVariable String slug, @RequestBody List<Long> ids) {
        return service.reorder(slug, ids);
    }

    @DeleteMapping("/photos/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable long id) {
        service.delete(id);
    }

    /** Photo ids are never reused and photos are never modified in place, so they can be cached for a year. */
    private static ResponseEntity<byte[]> image(PhotoStorage.StoredImage img) {
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(img.contentType()))
                .cacheControl(CacheControl.maxAge(365, TimeUnit.DAYS).cachePublic().immutable())
                .header("X-Content-Type-Options", "nosniff")
                .body(img.bytes());
    }
}
