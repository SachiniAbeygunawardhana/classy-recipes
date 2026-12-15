package com.classycooking.cookingrecipes.recipe;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface RecipeRepository extends JpaRepository<Recipe, Long> {

    Optional<Recipe> findBySlug(String slug);

    boolean existsBySlug(String slug);

    boolean existsByTitleIgnoreCase(String title);

    @Query("""
            select distinct r from Recipe r left join r.ingredients i
            where (:category is null or r.category = :category)
              and (:pattern is null
                   or lower(r.title) like :pattern escape '\\'
                   or lower(i.text) like :pattern escape '\\')
            order by r.title""")
    List<Recipe> search(@Param("category") Category category, @Param("pattern") String pattern);

    @Query("select r.category, count(r) from Recipe r group by r.category")
    List<Object[]> countByCategory();

    List<Recipe> findByDummyTrue();

    List<Recipe> findByNeedsCheckTrueOrderByTitle();
}
