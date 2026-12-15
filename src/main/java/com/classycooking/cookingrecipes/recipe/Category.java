package com.classycooking.cookingrecipes.recipe;

/** Fixed recipe categories, in display order. */
public enum Category {
    MAINS("Mains"),
    RICE("Rice"),
    SIDE_DISHES("Side Dishes"),
    SOUPS("Soups"),
    DESSERTS("Desserts"),
    SNACKS("Snacks"),
    CAKES("Cakes"),
    BEVERAGES("Beverages"),
    OTHER("Other");

    private final String label;

    Category(String label) {
        this.label = label;
    }

    public String label() {
        return label;
    }
}
