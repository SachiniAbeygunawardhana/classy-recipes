# CLAUDE.md — Guidelines for Claude

## Session start (do this first, nothing more)
1. Read `docs/CONTEXT.md` (current state, ~1 screen). Do NOT read other docs unless the task needs them.
2. Open `docs/REQUIREMENTS.md` / `docs/ARCHITECTURE.md` only when working on scope or design.

## Keeping context cheap
- `docs/CONTEXT.md` is the single source of "where are we". Keep it under ~60 lines.
- Update it at the end of any task that changes state: **overwrite** stale lines, never append a log.
- Terse bullets, no prose, no history. Decisions go in one line each; details live in the other docs.
- Don't duplicate content across docs — link instead.

## Project rules
- Docs live in `docs/`. Recipe source data lives in `data/recipes/` (see ARCHITECTURE.md §Recipe import).
- Backend: Spring Boot (Java 17, Maven wrapper `./mvnw`). Frontend: `frontend/` (React + Vite + TS).
- Mobile-first UI: design for ~375px width first, then scale up.
- Only the owner may create/edit/delete recipes. Every write endpoint must require auth.
- Mandatory recipe fields: title, category, ingredients (≥1), steps (≥1). Optional: tips, YouTube link.
- Categories (fixed, in display order): Mains, Rice, Side Dishes, Soups, Desserts, Snacks, Cakes, Beverages, Other.
- Recipes may be Sinhala, English or mixed. Keep UTF-8 everywhere; test UI with Sinhala text.
- Transcribing recipe photos: copy text faithfully in the original language (never translate unless asked); don't invent quantities. Mark unreadable parts `[?]` and list them for the owner.
- Dummy recipes are marked `"dummy": true` so they can be removed in one go.

## Commands
- Backend tests only: `./mvnw -Dskip.installnodenpm -Dskip.npm test`
- Full build (SPA + jar, tests): `./mvnw package` → `java -jar target/cooking-recipes-0.0.1-SNAPSHOT.jar` (http://localhost:8080)
- Frontend dev: `cd frontend && PATH="$PWD/node:$PATH" npm run dev` (needs backend on :8080). System Node 16 is too old; use `frontend/node`.
- No ADMIN_PASSWORD_HASH locally → temporary owner password is printed in the startup log.
- Git: commit and push straight to `main` (no branches). Pushing to `main` redeploys the live site (Render).
- Docker image: `docker build -t classy-cooking .` (same as Render). Deploy steps: `docs/DEPLOY.md`.

## Owner's rules
<!-- The owner adds rules here over time. Keep each to one line. -->
