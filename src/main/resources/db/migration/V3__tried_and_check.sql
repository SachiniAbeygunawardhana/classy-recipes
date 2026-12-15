-- Tried status (public): NULL = not set, NOT_TRIED, NEEDS_TWEAKS, FINAL.
ALTER TABLE recipe ADD COLUMN tried VARCHAR(20);

-- Owner's "to check" list: recipes imported from the book wait here until the owner confirms them.
ALTER TABLE recipe ADD COLUMN needs_check BOOLEAN DEFAULT FALSE NOT NULL;

-- Transcription doubts for the owner (the "[?]" parts), cleared when the recipe is marked as checked.
CREATE TABLE recipe_check_note (
    recipe_id   BIGINT         NOT NULL REFERENCES recipe (id) ON DELETE CASCADE,
    position    INTEGER        NOT NULL,
    text        VARCHAR(1000)  NOT NULL,
    PRIMARY KEY (recipe_id, position)
);
