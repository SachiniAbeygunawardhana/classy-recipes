package com.classycooking.cookingrecipes.photo;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.sql.PreparedStatement;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.*;

/** Stores photos in the recipe_photo table (bytea). */
@Repository
public class JdbcPhotoStorage implements PhotoStorage {

    private final JdbcTemplate jdbc;
    private final NamedParameterJdbcTemplate named;

    public JdbcPhotoStorage(JdbcTemplate jdbc, NamedParameterJdbcTemplate named) {
        this.jdbc = jdbc;
        this.named = named;
    }

    @Override
    @Transactional
    public long add(long recipeId, ProcessedImage image) {
        Integer next = jdbc.queryForObject(
                "SELECT COALESCE(MAX(position) + 1, 0) FROM recipe_photo WHERE recipe_id = ?", Integer.class, recipeId);
        KeyHolder keys = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(
                    "INSERT INTO recipe_photo (recipe_id, position, content_type, data, thumbnail, created_at) VALUES (?, ?, ?, ?, ?, ?)",
                    new String[]{"id"});
            ps.setLong(1, recipeId);
            ps.setInt(2, next == null ? 0 : next);
            ps.setString(3, ProcessedImage.CONTENT_TYPE);
            ps.setBytes(4, image.full());
            ps.setBytes(5, image.thumbnail());
            ps.setTimestamp(6, Timestamp.from(Instant.now()));
            return ps;
        }, keys);
        return Objects.requireNonNull(keys.getKey()).longValue();
    }

    @Override
    public List<Long> list(long recipeId) {
        return jdbc.queryForList("SELECT id FROM recipe_photo WHERE recipe_id = ? ORDER BY position, id", Long.class, recipeId);
    }

    @Override
    public Map<Long, Long> covers(Collection<Long> recipeIds) {
        if (recipeIds.isEmpty()) {
            return Map.of();
        }
        Map<Long, Long> covers = new HashMap<>();
        named.query("SELECT recipe_id, id FROM recipe_photo WHERE recipe_id IN (:ids) ORDER BY recipe_id, position, id",
                new MapSqlParameterSource("ids", recipeIds),
                rs -> {
                    covers.putIfAbsent(rs.getLong("recipe_id"), rs.getLong("id"));
                });
        return covers;
    }

    @Override
    public Optional<StoredImage> get(long photoId, boolean thumbnail) {
        String column = thumbnail ? "thumbnail" : "data";
        return jdbc.query("SELECT content_type, " + column + " FROM recipe_photo WHERE id = ?",
                rs -> rs.next() ? Optional.of(new StoredImage(rs.getString(1), rs.getBytes(2))) : Optional.empty(),
                photoId);
    }

    @Override
    public Optional<Long> recipeOf(long photoId) {
        return jdbc.queryForList("SELECT recipe_id FROM recipe_photo WHERE id = ?", Long.class, photoId).stream().findFirst();
    }

    @Override
    @Transactional
    public void delete(long photoId) {
        Optional<Long> recipe = recipeOf(photoId);
        jdbc.update("DELETE FROM recipe_photo WHERE id = ?", photoId);
        recipe.ifPresent(r -> renumber(r, list(r)));
    }

    @Override
    @Transactional
    public void reorder(long recipeId, List<Long> photoIds) {
        if (!new HashSet<>(list(recipeId)).equals(new HashSet<>(photoIds)) || new HashSet<>(photoIds).size() != photoIds.size()) {
            throw new IllegalArgumentException("The list must contain each of the recipe's photos exactly once.");
        }
        renumber(recipeId, photoIds);
    }

    private void renumber(long recipeId, List<Long> orderedIds) {
        for (int i = 0; i < orderedIds.size(); i++) {
            jdbc.update("UPDATE recipe_photo SET position = ? WHERE id = ? AND recipe_id = ?", i, orderedIds.get(i), recipeId);
        }
    }
}
