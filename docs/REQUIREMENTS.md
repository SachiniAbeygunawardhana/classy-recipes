# Product Requirements — Classy Cooking (Personal Recipe Website)

| | |
|---|---|
| Owner | Project owner (sole editor) |
| Status | Draft v0.2 — 2026-12-15 (open questions resolved) |
| Related | [ARCHITECTURE.md](ARCHITECTURE.md), [CONTEXT.md](CONTEXT.md) |

## 1. Problem & goal
The owner keeps recipes in a handwritten recipe book. It can't be searched, is hard to use on a phone in the kitchen, and has one copy that can be lost or damaged.

**Goal:** a fast, mobile-friendly website that holds the whole recipe book, is easy to browse and search while cooking, and that only the owner can edit.

## 2. Users
| Persona | Needs | Permissions |
|---|---|---|
| **Owner** | Add/edit/delete recipes, digitise the book, cook from a phone | Full read/write |
| **Visitor** (family/friends, optional) | Browse and read recipes from a shared link | Read only |

## 3. Scope
### In scope (v1)
- Recipe browsing by category, recipe detail page, search.
- Owner login; create, edit, delete recipes from the website (phone or desktop).
- Getting the existing book in: owner sends photos → Claude transcribes → recipes are imported.
- Dummy recipes first, to build and test with before real data.
- Responsive, installable on a phone home screen (PWA).
- Optional food photos per recipe.
- Recipes in Sinhala, English, or both mixed.

### Out of scope (v1) — candidates for later
- Multiple editors, comments, ratings, or public sign-up.
- Meal planning, shopping lists, nutrition, serving-size scaling.
- Automatic OCR inside the app (Claude does transcription outside the app).

## 4. Functional requirements
Priority: **M** = must, **S** = should, **C** = could.

### 4.1 Categories
| ID | Requirement | P |
|---|---|---|
| F-1 | Fixed categories, shown in this order: Mains, Rice, Side Dishes, Soups, Desserts, Snacks, Cakes, Beverages, Other. | M |
| F-2 | Each recipe belongs to exactly one category. | M |
| F-3 | Home page shows every category with its recipe count; tapping one lists its recipes. | M |

### 4.2 Recipe content
| ID | Field | Rules | P |
|---|---|---|---|
| F-4 | Title | Required, 1–120 chars, unique (used to build the URL). | M |
| F-5 | Category | Required, one of F-1. | M |
| F-6 | Ingredients | Required, ≥1 line, kept in order. A line may be a group heading (e.g. "For the icing"). | M |
| F-7 | Steps | Required, ≥1 step, kept in order and shown numbered. | M |
| F-8 | Tips | Optional, list of short notes. Section hidden when empty. | M |
| F-9 | YouTube link | Optional. Must be a valid youtube.com / youtu.be URL. Shown as an embedded player plus a link. Section hidden when empty. | M |
| F-10 | Short description, servings, prep time, cook time | Optional. | S |
| F-11 | Created / updated dates | Set by the system. | S |
| F-11a | Photos | Optional, 0–5 per recipe; the first one is the cover shown in lists. JPEG/PNG/WebP/HEIC, resized before upload. Recipes without photos show a category placeholder. | M |
| F-11b | Language | Any text field may be Sinhala, English or mixed. It is shown and searched exactly as written; the site's own labels stay in English. | M |
| F-11c | Tried status | Optional, set by the owner in the editor: Not tried yet (red), Tried, needs tweaks (yellow), Tried & finalized (green), or not set. Shown to everyone on the recipe page and on recipe cards, as a coloured dot plus text (never colour alone). | M |

### 4.3 Browsing & reading
| ID | Requirement | P |
|---|---|---|
| F-12 | Search recipes by title and ingredient text, across all categories or within one. | M |
| F-13 | Recipe page readable on a phone without zooming; large text, high contrast. | M |
| F-14 | Tick off ingredients and steps while cooking (kept only on that device). | S |
| F-15 | Keep the screen awake on a recipe page while cooking (Wake Lock API where supported). | C |
| F-16 | Each recipe has a stable, shareable URL (`/recipes/<slug>`). | M |
| F-17 | Print-friendly recipe layout. | C |

### 4.4 Editing (owner only)
| ID | Requirement | P |
|---|---|---|
| F-18 | Owner logs in with username + password. No public sign-up. | M |
| F-19 | Create, edit and delete recipes through a form that works on a phone. | M |
| F-20 | Add, remove and reorder ingredient lines, steps and tips in the form. | M |
| F-21 | The form validates mandatory fields before saving and shows clear errors. | M |
| F-22 | Delete asks for confirmation. | M |
| F-23 | Edit buttons are hidden for anyone not logged in; the server rejects any write that is not from the owner, whatever the UI shows. | M |
| F-24 | Login stays active on the owner's phone (remember-me, ~30 days) and can be ended with Log out. | S |

### 4.5 Digitising the recipe book
| ID | Requirement | P |
|---|---|---|
| F-25 | Owner sends recipe photos to Claude; Claude writes one structured file per recipe in `data/recipes/`. | M |
| F-26 | Transcription is faithful: no invented quantities. Unreadable words are marked `[?]` and listed for the owner to confirm. | M |
| F-27 | An importer loads those files into the database; re-running it doesn't create duplicates. | M |
| F-28 | Dummy recipes are flagged and can all be removed at once. | M |
| F-28a | Recipes are transcribed in the language they're written in; Claude never translates unless asked. | M |
| F-28b | "To check" list (owner only): every recipe imported from the book starts on it, with Claude's `[?]` notes. Each recipe shows those notes and a "Mark as checked" button that removes it from the list and offers the next one. Editing doesn't take a recipe off the list. Visitors never see the list or the notes. | M |
| F-28c | Owner keeps the book photos in `book-photos/` on the laptop (ignored by Git, never published), copied to a personal cloud drive as a backup of the book itself. | S |

## 5. Non-functional requirements
| ID | Area | Requirement |
|---|---|---|
| N-1 | Mobile | Mobile-first layout, works from 360px width up; touch targets ≥ 44px. |
| N-2 | Installable | PWA: home-screen icon, opens full-screen, recently viewed recipes readable offline. |
| N-3 | Performance | Recipe page usable in < 2s on a mid-range phone over 4G. |
| N-4 | Security | HTTPS only. Password stored as a bcrypt hash, never in the repo. All writes need an authenticated session and a CSRF token. Login rate-limited. |
| N-5 | Data safety | Automatic weekly backup of the whole database (recipes + photos), stored outside the database host and kept ≥ 90 days. It needs no action from the owner, keeps running through months without commits, and restores to any Postgres. Failures notify the owner. The database host's short restore history and the `data/recipes/` files are extra copies. |
| N-6 | Accessibility | WCAG 2.1 AA basics: semantic HTML, labels on form fields, contrast, keyboard use. |
| N-7 | Cost | Runs on free or very low-cost hosting (personal project). |
| N-8 | Maintainability | One deployable unit; automated tests for the API and validation rules. |
| N-9 | Browsers | Latest Chrome, Safari (iOS), Edge, Firefox. |
| N-10 | Sinhala | Sinhala text renders correctly on all supported browsers (bundled Noto Sans Sinhala font, downloaded only when Sinhala text is on the page). |
| N-11 | Availability | Visitors never see the host's "waking up" page or logs: the site stays awake on the free plan without keeping the database awake (free compute hours). |

## 6. Success measures
- All recipes from the book are on the site, each checked by the owner.
- The owner can find any recipe in under 10 seconds on a phone.
- The owner can add a new recipe from a phone in under 3 minutes.

## 7. Milestones
| # | Milestone | Done when |
|---|---|---|
| M0 | Requirements + architecture approved | Owner signs off this document and ARCHITECTURE.md |
| M1 | Read-only site with dummy recipes | Categories, list, detail, search work on a phone |
| M2 | Owner editing | Login, create/edit/delete, validation |
| M3 | PWA + polish | Installable, offline reading, cooking mode |
| M4 | Deployed | Live on HTTPS with backups |
| M5 | Book digitised | All real recipes imported and checked; dummy recipes removed |

## 8. Risks & assumptions
| Risk / assumption | Mitigation |
|---|---|
| Handwriting may be hard to read | `[?]` markers + owner review list per batch |
| Free hosting sleeps when idle (slow first load, host's wake-up page) | External uptime monitor pings a DB-free endpoint every 5 min (N-11); PWA cache later |
| A free service loses data or changes its terms | Weekly off-site backups (N-5); the dump restores to any Postgres host |
| Single owner account; lost password | Reset by changing an environment variable on the host |
| Sinhala handwriting is harder to transcribe accurately | Same `[?]` review; owner checks every Sinhala recipe |
| Photos fill the free database (0.5 GB) | Photos resized to ~250 KB → room for ~1,500; storage can move to object storage later |

## 9. Decisions (were open questions)
1. **Visibility:** anyone can read recipes; only the owner edits.
2. **Hosting:** Render + Neon (free tiers), as recommended in ARCHITECTURE.md §7.
3. **Photos:** optional per recipe, added whenever available (F-11a).
4. **Language:** Sinhala and English (F-11b, F-28a, N-10).
