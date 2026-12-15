package com.classycooking.cookingrecipes.recipe;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

/** One ingredient line, or a group heading such as "For the icing". */
@Embeddable
public class IngredientLine {

    @Column(name = "text", nullable = false, length = 300)
    private String text;

    @Column(name = "is_heading", nullable = false)
    private boolean heading;

    protected IngredientLine() {
    }

    public IngredientLine(String text, boolean heading) {
        this.text = text;
        this.heading = heading;
    }

    public String getText() {
        return text;
    }

    public boolean isHeading() {
        return heading;
    }
}
