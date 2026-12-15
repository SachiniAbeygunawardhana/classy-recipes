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
- Categories (fixed): Desserts, Cakes, Beverages, Mains, Rice, Side Dishes, Soups, Snacks, Other.
- Recipes may be Sinhala, English or mixed. Keep UTF-8 everywhere; test UI with Sinhala text.
- Transcribing recipe photos: copy text faithfully in the original language (never translate unless asked); don't invent quantities. Mark unreadable parts `[?]` and list them for the owner.
- Dummy recipes are marked `"dummy": true` so they can be removed in one go.

## Owner's rules
<!-- The owner adds rules here over time. Keep each to one line. -->
