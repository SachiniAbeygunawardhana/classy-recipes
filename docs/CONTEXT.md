# Context (overwrite, don't append — keep < 60 lines)

## Status
- Architecture v0.2 approved 2026-12-15. Repo: github.com/SachiniAbeygunawardhana/classy-recipes, push to `main` only.
- **M1 + M2 done** (read-only site, redesign, owner login, recipe editor, photos). **M4 done**: live on Render + Neon, UptimeRobot keep-awake set up, backup secret added (2026-12-15). M3 (home-screen extras) optional later.
- Env: Java 17, Maven via `./mvnw`, Node 20 local in `frontend/node` (system Node 16 too old). Docker available.

## Built so far
- Backend (`src/main/java/.../cookingrecipes`): `recipe/` (entity, CRUD+search API, slugs), `auth/` (security, login, rate limit), `importer/` (JSON import, admin endpoints), `web/SpaConfig` (SPA fallback), `common/` (problem-detail errors).
- DB: Flyway V1 (recipe, ingredient/step/tip, import_log), V2 photos, V3 `tried` + `needs_check` + `recipe_check_note`, V4 one-off: delete dummies + re-import untouched book recipes after spelling pass. Local H2 in `.localdb/`.
- API complete for recipes, photos, auth, admin import/dummy delete, to-check. Tests: 24 backend (MockMvc) + 15 frontend (Vitest, `src/*.test.ts`); `./mvnw package` runs both.
- Photos: `photo/` package, `V2__photos.sql`; JDBC `PhotoStorage` (bytea), server re-encodes to JPEG 1600px + 480px thumb, max 5, cached 1 yr. Browser resizes first (`imageResize.ts`).
- Owner UI: `/login`, `/new`, `/recipes/:slug/edit` (`EditRecipePage`, `ListEditor` with reorder/headings/paste-many, `PhotoManager`, `ConfirmDialog`, `SpellCheck`); `auth.tsx` context; header shows Log in when logged out.
- Frontend (`frontend/src`): Home (hero+search, category cards, recently added), Category, Search, Recipe (stats, sticky ingredients on desktop, tick steps, keep-screen-on, print, YouTube).
- Design: no emoji; Playfair Display headings, Inter body, Noto Sans Sinhala; accent #a2482a; per-category tints in `categories.ts`; line icons in `components/Icon.tsx`; recipe image placeholder = title initial on tint (until photos).
- Category display order (enum + `categories.ts`): Mains, Rice, Side Dishes, Soups, Desserts, Snacks, Cakes, Beverages, Other.
- Visual/E2E check: puppeteer-core (installed in scratchpad, not repo) driving installed Edge at 390x844. Plain headless Edge CLI min width is 492px.
- Gotcha: never return a value from a useEffect arrow (newer browsers return a Promise from scrollTo → crash).
- Dummy data: removed (files + V4). `data/recipes/` now holds only the 46 book recipes.

## Decisions
- Public read, owner-only write. Single owner from env (`ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, `REMEMBER_ME_KEY`).
- Hosting: Render (free, Singapore, Docker) + Neon. `config/DatabaseUrlPostProcessor` converts Neon `postgresql://` URL. Owner hash via `java -jar app.jar hash-password` (owner runs it; never ask for the password).
- Photos: optional 0–5/recipe, in Postgres behind `PhotoStorage`.
- Backups: `.github/workflows/backup.yml` weekly pg_dump (postgres:18 image) → Actions artifact, 90 days; needs repo secret `DATABASE_URL`; re-enables itself each run (public repo 60-day pause). Hugging Face ruled out (Docker Spaces need paid plan). Render asks a $1 card check: owner to use a low-limit/virtual card.
- Live: https://classy-recipes.onrender.com. Keep-awake: UptimeRobot → `GET /api/ping` (no DB) every 5 min; also Render health check (`/api/categories` hit the DB). DEPLOY.md §6.
- Slug kept on title edit; Sinhala-only title → `recipe-<id>`.
- Importer: each file once (import_log) + skip if title exists. Non-dummy imports → `needs_check` + `unclear` as notes (owner-only `review` in RecipeResponse, `/to-check` page, CheckPanel "Mark as checked").
- Editor spell check: native browser spellcheck (`textFieldProps` in `lang.ts`: en-GB, off for Sinhala) + "Check spelling & grammar" panel → `spelling/SpellCheckController` → LanguageTool public API (typography rules disabled; recipe words list in `spelling.ts`). Never translates.
- Tried status (public, F-11c): NOT_TRIED red / NEEDS_TWEAKS yellow / FINAL green / null; `tried.ts`, `TriedBadge`, pill choice in editor.
- Book photos: owner puts them in `book-photos/` (gitignored), Claude reads from there. Files named `data/recipes/<cat>/pNN-<slug>.json` (NN = book page). English spelling/grammar corrected (2026-12-15), Sinhala never translated; book "tried/not tested" notes set `tried`.

## Next (milestones in REQUIREMENTS.md §7)
- **M5 in progress**: 46 book recipes (pages 1–54) live, all on the owner's to-check list; dummies removed. Pages 15, 19, 27 not in photos. Next: owner checks the list.
- M3 (optional): PWA (manifest, service worker, offline).
