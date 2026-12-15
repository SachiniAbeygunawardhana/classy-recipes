package com.classycooking.cookingrecipes.recipe;

/** Fixed recipe categories, in display order. */
public enum Category {
    DESSERTS("Desserts"),
    CAKES("Cakes"),
    BEVERAGES("Beverages"),
    MAINS("Mains"),
    RICE("Rice"),
    SIDE_DISHES("Side Dishes"),
    SOUPS("Soups"),
    SNACKS("Snacks"),
    OTHER("Other");

    private final String label;

    Category(String label) {
        this.label = label;
    }

    public String label() {
        return label;
    }
}
