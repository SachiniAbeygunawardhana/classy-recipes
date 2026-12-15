# Architecture — Classy Cooking

Status: **Approved v0.2** (2026-12-15). Requirements: [REQUIREMENTS.md](REQUIREMENTS.md).

## 1. Overview
One Spring Boot application serves both the REST API and the built React app. It talks to one PostgreSQL database. The owner logs in through the same app; everyone else can only read.

```mermaid
flowchart LR
  subgraph Clients
    P["📱 Phone browser / installed PWA"]
    D["💻 Desktop browser"]
  end

  subgraph Author["Digitising (outside the app)"]
    B["📖 Recipe book photos"] --> C["Claude transcribes"]
    C --> J["data/recipes/&lt;category&gt;/&lt;slug&gt;.json<br/>(in repo, reviewed by owner)"]
  end

  subgraph Host["Hosting provider (HTTPS)"]
    subgraph App["Spring Boot app — single jar / Docker image"]
      S["Static SPA<br/>React + Vite + TS<br/>+ service worker"]
      SEC["Spring Security<br/>public GET · owner-only writes<br/>session cookie + CSRF"]
      API["REST controllers<br/>/api/recipes · /api/categories · /api/auth"]
      SVC["Service layer<br/>validation · slugs · search"]
      IMP["Recipe importer<br/>each file once"]
      IMG["Photo service<br/>store · serve with cache"]
      REPO["Spring Data JPA"]
      FW["Flyway migrations"]
    end
    DB[("PostgreSQL<br/>(H2 file DB in local dev)")]
  end
  GA["GitHub Actions<br/>weekly pg_dump → artifact (90 days)"] -->|read| DB
  UR["Uptime monitor<br/>GET /api/ping every 5 min"] -->|HTTPS| SEC

  P & D -->|HTTPS| SEC
  SEC --> S
  SEC --> API --> SVC --> REPO --> DB
  FW --> DB
  J --> IMP --> SVC
  API --> IMG --> REPO
  DB -.-> BK
```

### Request flow
- **Read:** browser → `GET /api/...` (no login) → service → DB → JSON. The service worker caches recently viewed recipes for offline reading.
- **Write:** owner logs in (`POST /api/auth/login`) → gets an HttpOnly session cookie + CSRF cookie → `POST/PUT/DELETE /api/recipes` with the `X-XSRF-TOKEN` header. Anyone else gets 401/403.

## 2. Components & choices

| Area | Choice | Why |
|---|---|---|
| Backend | **Spring Boot 3 (Java 17)** — already in this repo | Keeps your existing project; mature validation, security and data access. |
| Frontend | **React + Vite + TypeScript**, mobile-first CSS | Smooth app-like feel on phones (no full page reloads), dynamic editor forms (add/reorder steps), and good PWA tooling. TS catches form/data mistakes early. |
| Packaging | SPA built into the jar's static resources (`frontend-maven-plugin`) | **One** thing to build, run and deploy; same origin means no CORS and simple cookie auth. The plugin downloads its own Node 20, so your Node 16 doesn't need upgrading. |
| Mobile | Responsive layout + **PWA** (manifest + service worker) | Installable on a phone home screen, full-screen, offline reading — without building separate Android/iOS apps. |
| Database | **PostgreSQL** in production, **H2** (file, PostgreSQL mode) locally | Postgres is reliable, free on most hosts, and backed up by them. H2 means you can run locally with no install. |
| Schema | **Flyway** migrations | Schema changes are versioned and repeatable on every environment. |
| Auth | **Spring Security**, one owner account from env vars (`ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH` bcrypt) | Only you edit, so there's no need for a users table, sign-up, or a third-party identity provider. Session cookie (HttpOnly, Secure, SameSite=Lax) + CSRF token is the safest simple option for a same-origin SPA; better than storing tokens in localStorage. Remember-me keeps you logged in on your phone. Login attempts are rate-limited. |
| Photos | Browser resizes to ≤1600px (~250 KB) before upload; stored in Postgres (`recipe_photo`) with a 400px thumbnail; served with long cache headers | No extra service or account: one database holds everything and is backed up together. Free Neon (0.5 GB) holds ~1,500 photos. Storage sits behind a `PhotoStorage` interface, so it can move to Cloudflare R2 (10 GB free) later without touching the rest. |
| Sinhala + English | UTF-8 end to end; self-hosted **Noto Sans Sinhala** with `unicode-range` (downloaded only when Sinhala appears) | Renders correctly on every phone, including older ones without a good Sinhala font. No translation and no language switch: content shows as written. |
| Search | SQL `ILIKE` over title + ingredients | Hundreds of recipes at most — no search engine needed. Works for Sinhala too (matches the characters typed). Can upgrade to Postgres full-text later. |
| Recipe import | JSON files in `data/recipes/` + importer | See §4. Gives a readable, version-controlled copy of the book. |
| Testing | JUnit + Spring Boot Test (API, security, validation); Vitest for frontend logic | Covers the rules that matter most: mandatory fields and owner-only writes. |

### Alternatives considered (briefly)
- **Thymeleaf server-rendered pages** — one language, but the dynamic editor and app-like phone experience are harder. Rejected.
- **Separate frontend host (e.g. Vercel) + API host** — two deployments, CORS and cross-site cookies. Rejected for a personal app.
- **Firebase/Supabase instead of Spring** — less code, but discards the existing project and ties you to a vendor. Rejected.

## 3. Data model

```mermaid
erDiagram
  RECIPE ||--|{ INGREDIENT : has
  RECIPE ||--|{ STEP : has
  RECIPE ||--o{ TIP : has
  RECIPE ||--o{ RECIPE_PHOTO : has
  RECIPE {
    bigint id PK
    varchar slug UK "from title, used in URL"
    varchar title "required"
    varchar category "enum, required"
    text description "optional"
    int servings "optional"
    int prep_minutes "optional"
    int cook_minutes "optional"
    varchar youtube_url "optional, validated"
    boolean dummy "true for test data"
    varchar tried "NOT_TRIED, NEEDS_TWEAKS, FINAL or null; public"
    boolean needs_check "owner's to-check list; true for book imports"
    timestamp created_at
    timestamp updated_at
  }
  INGREDIENT {
    bigint recipe_id FK
    int position
    varchar text "e.g. 2 cups flour"
    boolean is_heading "e.g. For the icing"
  }
  STEP {
    bigint recipe_id FK
    int position
    text text
  }
  TIP {
    bigint recipe_id FK
    int position
    text text
  }
  RECIPE_PHOTO {
    bigint id PK
    bigint recipe_id FK
    int position "0 = cover"
    varchar content_type
    bytea data "max 1600px"
    bytea thumbnail "400px"
    timestamp created_at
  }
  RECIPE ||--o{ RECIPE_CHECK_NOTE : has
  RECIPE_CHECK_NOTE {
    bigint recipe_id FK
    int position
    varchar text "Claude's [?] note; cleared when checked"
  }
```

- **Category is an enum**, not a table: the list is fixed (`MAINS, RICE, SIDE_DISHES, SOUPS, DESSERTS, SNACKS, CAKES, BEVERAGES, OTHER`, in display order). Adding one later is a one-line change plus a migration.
- **Slugs:** made from the title's Latin letters (`butter-cake`). If a title is only Sinhala, the slug is `recipe-<id>`, so URLs stay short and shareable.
- **Ingredients are free-text lines**, not split into quantity/unit/name. Handwritten recipes are irregular ("a pinch", "salt to taste"); forcing structure would lose information. Headings group lines.

## 4. Recipe import (from the book)
1. You send photos; Claude writes one file per recipe:
   ```json
   {
     "title": "Butter Cake", "category": "CAKES",
     "ingredients": ["250g butter", "# For the icing", "200g icing sugar"],
     "steps": ["Preheat oven to 180°C.", "Cream butter and sugar."],
     "tips": ["Use room-temperature eggs."],
     "youtubeUrl": null, "dummy": false, "tried": null,
     "unclear": ["Step 3: '[?] minutes'"]
   }
   ```
   (`#` marks a heading. `unclear` becomes the recipe's check notes. `tried` is optional.)
2. Non-dummy imports get `needs_check = true` and appear on the owner's **To check** list (`/to-check`). The owner compares each one with the book, fixes it in the editor, then taps **Mark as checked**, which clears the flag and the notes. The notes are only in `RecipeResponse.review`, which is sent only to the owner. Recipes the owner types in are never on the list.
3. The importer (runs at startup when `app.import.on-startup=true`, or via an owner-only `POST /api/admin/import`) imports **each file once**: imported files are recorded in `import_log`, and a file whose title already exists is skipped. So edits or deletions made on the website are never undone. File path = `data/recipes/<category>/<name>.json`.
4. `DELETE /api/admin/dummy` (owner only) removes all dummy recipes.

## 5. API (v1)
| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/categories` | public | Categories with recipe counts |
| GET | `/api/recipes?category=&q=` | public | List / search (summary fields) |
| GET | `/api/recipes/{slug}` | public | Full recipe (plus `review` for the owner) |
| POST | `/api/recipes/{slug}/checked` | owner | Take off the "to check" list, clear notes |
| GET | `/api/admin/to-check` | owner | Recipes still to check (all of `/api/admin/**` is owner-only, GET included) |
| GET | `/api/ping` | public | Health check / keep-awake, no DB |
| POST | `/api/recipes` | owner | Create |
| PUT | `/api/recipes/{slug}` | owner | Update |
| DELETE | `/api/recipes/{slug}` | owner | Delete |
| GET | `/api/photos/{id}` · `/api/photos/{id}/thumb` | public | Photo / thumbnail (cached 1 year) |
| POST | `/api/recipes/{slug}/photos` | owner | Upload a photo (multipart, ≤ 5 MB) |
| PUT | `/api/recipes/{slug}/photos/order` | owner | Reorder / choose cover |
| DELETE | `/api/photos/{id}` | owner | Delete a photo |
| POST | `/api/auth/login` · `/api/auth/logout` | — | Session login/logout |
| GET | `/api/auth/me` | — | Is the current user the owner? (UI shows/hides edit buttons) |
| POST/DELETE | `/api/admin/import` · `/api/admin/dummy` | owner | Import files / remove dummy data |
| POST | `/api/admin/spellcheck` | owner | Editor spelling & grammar suggestions: forwards the English text to the LanguageTool public API (`SPELLCHECK_URL`, en-GB, ~20 req/min free) |

Validation errors return `400` with per-field messages (RFC 7807 problem details).

## 6. Project layout
```
cooking-recipes/
├─ CLAUDE.md                 guidelines for Claude
├─ docs/                     CONTEXT, REQUIREMENTS, ARCHITECTURE
├─ data/recipes/<category>/  recipe JSON files (source copy of the book)
├─ frontend/                 React + Vite + TS app (PWA)
├─ src/main/java/com/classycooking/cookingrecipes/
│  ├─ recipe/                entity, repository, service, controller, DTOs
│  ├─ auth/                  security config, login endpoints
│  └─ importer/              JSON importer
├─ src/main/resources/db/migration/   Flyway SQL
└─ pom.xml                   builds frontend + backend into one jar
```

## 7. Deployment
Build: `Dockerfile` (multi-stage: JDK + Maven + Node build → JRE runtime, non-root, ~350 MB, ~180 MB RAM). Render builds it from `main` using `render.yaml`. Config through env vars: `DATABASE_URL` (Neon `postgresql://` string accepted as is), `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH` (`java -jar app.jar hash-password`), `REMEMBER_ME_KEY`. Step-by-step: [DEPLOY.md](DEPLOY.md).

**Backups:** `.github/workflows/backup.yml` runs weekly and on demand. It runs `pg_dump --format=custom` from the `postgres:18` image (works with older servers), checks the file with `pg_restore --list`, and uploads it as an Actions artifact kept 90 days. Needs repo secret `DATABASE_URL`. Public repos pause scheduled workflows after 60 days without commits, so each run re-enables its own workflow through the API (no commits, so no redeploys). Restore: `pg_restore --no-owner` into an empty database, then point `DATABASE_URL` at it. Signed-in GitHub users can download a public repo's artifacts; acceptable because the DB holds only public content (no passwords or sessions).

**Keep-awake:** Render free instances sleep after 15 min idle and then show Render's wake-up page. An external uptime monitor (UptimeRobot) calls `GET /api/ping` every 5 min. `/api/ping` never touches the database, so Neon still suspends when nobody uses the site. It is also Render's health check path, because `/api/categories` would query the DB on every check. One always-on service uses ~744 of the 750 free instance hours a month, so this works for one free service only.

| Option | Cost | Notes |
|---|---|---|
| **Render (web service) + Neon (Postgres)** — ✅ *chosen* | Free tiers | Easiest; sleeps when idle unless pinged (see Keep-awake). Neon keeps data; weekly off-site backups via GitHub Actions. Render needs a card for a $1 verification. |
| Fly.io / Railway + their Postgres | ~US$5/month | Always on, faster. |
| Your own VPS + Docker Compose | ~US$5/month | Most control; you manage updates and backups. |

## 8. Security summary
- Only `GET` endpoints and static files are public; everything else needs the owner session.
- Password never in the repo: bcrypt hash in an env var. HTTPS enforced by the host.
- CSRF protection on all writes; session cookie HttpOnly + Secure + SameSite=Lax.
- Rate limit on login (e.g. 5 attempts / minute / IP).
- All input validated server-side (lengths, required fields, YouTube URL whitelist); React escapes output, so recipe text can't inject scripts.
- YouTube embeds use `youtube-nocookie.com`.
- Spell check: only recipe text the owner asks to check is sent to LanguageTool (by the server, so the page CSP stays self-only); Sinhala-only fields are not sent.
- Photo uploads: type checked from file content (not the name), max 5 MB, re-encoded on the server so nothing hidden is stored.
