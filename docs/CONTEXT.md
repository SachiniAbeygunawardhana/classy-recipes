# Context (overwrite, don't append — keep < 60 lines)

## Status
- Architecture v0.2 approved 2026-12-15. Repo: github.com/SachiniAbeygunawardhana/classy-recipes, push to `main` only.
- **M1 done** + redesign (editorial look) + category order changed. Next: **M2 owner editing UI**.
- Env: Java 17, Maven via `./mvnw`, Node 20 local in `frontend/node` (system Node 16 too old). Docker available.

## Built so far
- Backend (`src/main/java/.../cookingrecipes`): `recipe/` (entity, CRUD+search API, slugs), `auth/` (security, login, rate limit), `importer/` (JSON import, admin endpoints), `web/SpaConfig` (SPA fallback), `common/` (problem-detail errors).
- DB: Flyway `V1__recipes.sql` (recipe, ingredient/step/tip tables, import_log). Local H2 in `.localdb/`.
- API complete for recipes, auth, admin import/dummy delete. 10 MockMvc tests pass.
- Frontend (`frontend/src`): Home (hero+search, category cards, recently added), Category, Search, Recipe (stats, sticky ingredients on desktop, tick steps, keep-screen-on, print, YouTube).
- Design: no emoji; Playfair Display headings, Inter body, Noto Sans Sinhala; accent #a2482a; per-category tints in `categories.ts`; line icons in `components/Icon.tsx`; recipe image placeholder = title initial on tint (until photos).
- Category display order (enum + `categories.ts`): Mains, Rice, Side Dishes, Soups, Desserts, Snacks, Cakes, Beverages, Other.
- Visual check: headless Edge min viewport is 492px → screenshot phones via a 390px same-origin iframe.
- Dummy data: 10 files in `data/recipes/` (2 Sinhala-only, 1 mixed), all `dummy: true`.

## Decisions
- Public read, owner-only write. Single owner from env (`ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, `REMEMBER_ME_KEY`).
- Hosting: Render + Neon. Prod profile `prod` reads `DATABASE_URL` (jdbc form), `DATABASE_USERNAME`, `DATABASE_PASSWORD`.
- Photos: optional 0–5/recipe, in Postgres behind `PhotoStorage` (not built yet).
- Slug kept on title edit; Sinhala-only title → `recipe-<id>`.
- Importer: each file once (import_log) + skip if title exists.

## Next (milestones in REQUIREMENTS.md §7)
- M2: login page, create/edit/delete form (reorder lines), photos (V2 migration), frontend tests (Vitest).
- M3: PWA (manifest, service worker, offline), polish. M4: Dockerfile + Render/Neon deploy. M5: real recipes.
