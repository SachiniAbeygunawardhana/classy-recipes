# Context (overwrite, don't append — keep < 60 lines)

## Status
- Phase: **Architecture review v0.2** — owner answered open questions; waiting for final sign-off. No implementation yet.
- Repo: Spring Boot 3.2.3 skeleton only (`CookingRecipesApplication`). Not a git repo yet.
- Env: Java 17, Node 16 (too old for Vite → build uses frontend-maven-plugin's own Node 20), no global mvn (use `./mvnw`).

## Decisions
- Stack: Spring Boot REST API + React/Vite/TS SPA (PWA), served from one jar.
- DB: PostgreSQL (prod), H2 file (local dev). Flyway migrations.
- Auth: single owner account (env vars), Spring Security session cookie + CSRF. Reads are public.
- Recipe import: Claude transcribes photos → `data/recipes/<category>/<slug>.json` → importer upserts by slug.
- Docs folder = `docs/` (owner said "decos").
- Public read, owner-only write.
- Hosting: Render (app) + Neon (Postgres), free tiers.
- Photos: optional, 0–5/recipe, resized in browser, stored in Postgres behind `PhotoStorage` interface.
- Language: Sinhala + English/mixed; no translation; Noto Sans Sinhala self-hosted; Sinhala-only title → slug `recipe-<id>`.

## Open questions (for owner)
- None.

## Next
1. Owner approves architecture → 2. Scaffold backend + frontend → 3. Dummy recipes → 4. Real recipes from photos.
