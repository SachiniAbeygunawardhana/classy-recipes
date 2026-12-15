-- One-off clean-up (2026-12-15):
-- 1. Remove the dummy recipes.
-- 2. Re-import the book recipes after the spelling/grammar pass: for each book recipe the owner has not
--    touched yet, forget its import and delete it, so the corrected file in data/recipes is imported again
--    on this startup. Recipes the owner already edited, checked or added photos to are left alone.

DELETE FROM import_log WHERE source_key = 'beverages/p03-iced-coffee.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Iced Coffee') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'beverages/p18-rose-syrup.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Rose Syrup') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'beverages/p25-falooda.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Falooda') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'beverages/p44-masala-tea.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Masala Tea') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'cakes/p12-chocolate-cake.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Chocolate Cake') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'cakes/p12-vanila-cake.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Vanila Cake') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'cakes/p23-ganache.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Ganache') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'cakes/p26-brownies.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Brownies') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'cakes/p37-lava-cake.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Lava Cake') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'cakes/p40-gateau.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Gateau') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'cakes/p41-whipping-cream.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Whipping Cream') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'cakes/p42-apple-compote.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Apple Compote') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'cakes/p42-sugar-syrup.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Sugar Syrup') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'cakes/p43-decorating.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Decorating (apple compote layer cake)') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'cakes/p46-sri-lankan-bakery-style-gateaux-sponge.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Sri Lankan Bakery Style Gateaux Sponge') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'cakes/p50-tres-leches.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Tres Leches') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'cakes/p53-sponge-roll.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Sponge Roll') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'desserts/p16-creamy-pudding.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Creamy Pudding') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'desserts/p17-chocolate-fudge.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Chocolate Fudge') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'desserts/p31-bread-pudding.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Bread Pudding') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'desserts/p35-broken-glass-pudding.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Broken Glass Pudding') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'desserts/p36-marie-pudding.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Marie Pudding') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'desserts/p51-tiramisu.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Tiramisu') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'mains/p04-pizza.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Pizza') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'mains/p07-baked-fish.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Baked Fish') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'mains/p09-baked-chicken-chinese.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Baked Chicken (Chinese)') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'mains/p11-pasta-spicy.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Pasta - spicy') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'mains/p13-chicken-pot-pie.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Chicken Pot Pie') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'mains/p24-shrimp-pasta-in-tomato-base.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Shrimp Pasta in tomato base') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'mains/p30-salmon.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Salmon') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'mains/p34-devilled-chicken.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Devilled Chicken') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'mains/p39-roasted-chicken.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Roasted Chicken') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'rice/p10-yellow-rice.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Yellow Rice') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'rice/p22-biriyani.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Biriyani') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'side-dishes/p08-pasta-salad.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Pasta Salad') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'side-dishes/p29-brinjal-pehi.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Brinjal Pehi') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'side-dishes/p29-kathurumurunga-mallum.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('කතුරුමුරුංගා කොළ මැල්ලුම') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'snacks/p01-baked-patties.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Baked Patties') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'snacks/p20-konda-kavum.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('කොණ්ඩ කැවුම්') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'snacks/p28-sri-lankan-pancake.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Sri Lankan Pancake') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'snacks/p30-kokis.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('කොකිස්') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'snacks/p32-bread-rolls.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Bread Rolls') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'snacks/p38-cutlets-in-airfryer.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Cutlets in Airfryer') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'snacks/p38-helapa.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Helapa') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'snacks/p45-sweet-corn.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Sweet Corn') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
DELETE FROM import_log WHERE source_key = 'soups/p14-chicken-broth.json'
  AND EXISTS (SELECT 1 FROM recipe r WHERE r.dummy = FALSE AND LOWER(r.title) = LOWER('Chicken Broth') AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));

DELETE FROM recipe r WHERE r.dummy = TRUE
  OR (LOWER(r.title) IN (LOWER('Iced Coffee'), LOWER('Rose Syrup'), LOWER('Falooda'), LOWER('Masala Tea'), LOWER('Chocolate Cake'), LOWER('Vanila Cake'), LOWER('Ganache'), LOWER('Brownies'), LOWER('Lava Cake'), LOWER('Gateau'), LOWER('Whipping Cream'), LOWER('Apple Compote'), LOWER('Sugar Syrup'), LOWER('Decorating (apple compote layer cake)'), LOWER('Sri Lankan Bakery Style Gateaux Sponge'), LOWER('Tres Leches'), LOWER('Sponge Roll'), LOWER('Creamy Pudding'), LOWER('Chocolate Fudge'), LOWER('Bread Pudding'), LOWER('Broken Glass Pudding'), LOWER('Marie Pudding'), LOWER('Tiramisu'), LOWER('Pizza'), LOWER('Baked Fish'), LOWER('Baked Chicken (Chinese)'), LOWER('Pasta - spicy'), LOWER('Chicken Pot Pie'), LOWER('Shrimp Pasta in tomato base'), LOWER('Salmon'), LOWER('Devilled Chicken'), LOWER('Roasted Chicken'), LOWER('Yellow Rice'), LOWER('Biriyani'), LOWER('Pasta Salad'), LOWER('Brinjal Pehi'), LOWER('කතුරුමුරුංගා කොළ මැල්ලුම'), LOWER('Baked Patties'), LOWER('කොණ්ඩ කැවුම්'), LOWER('Sri Lankan Pancake'), LOWER('කොකිස්'), LOWER('Bread Rolls'), LOWER('Cutlets in Airfryer'), LOWER('Helapa'), LOWER('Sweet Corn'), LOWER('Chicken Broth'))
      AND r.dummy = FALSE AND r.needs_check = TRUE
      AND r.updated_at <= r.created_at + INTERVAL '1' SECOND
      AND NOT EXISTS (SELECT 1 FROM recipe_photo p WHERE p.recipe_id = r.id));
