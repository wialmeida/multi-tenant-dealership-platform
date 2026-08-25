# Portfolio Engineering Prep Report

**Project:** `multi-tenant-dealership-platform` (Multi-Tenant Dealership Platform / WAP Motors — Car Premium)
**Scope:** `D:\Portfolio\multi-tenant-dealership-platform` only. `D:\Projeto` was not read or modified.
**Date:** 2026-08-25

Three deliverables were completed: a professional English README, a strategic automated test suite, and a GitHub Actions CI workflow — plus the supporting review (image safety, internal-doc cleanup, secret scan) needed to make the folder safe to publish.

---

## README

Rewrote `README.md` from scratch (previously unedited `create-next-app` boilerplate) as an engineering case study in English, following the requested structure: Overview, The Problem, The Solution, My Contribution, Key Features, Architecture (Mermaid), Tech Stack, Multi-Tenant Architecture, Row-Level Security, Database & Data Model (Mermaid ER diagram), Authentication & Authorization, Public Storefront, REST API, Storage, Workflow Example, Screenshots, Project Structure, Running Locally, Environment Variables, Testing, CI, Security & Privacy, Portfolio Edition disclaimer, and About the Developer.

Every technical claim was verified against the current codebase (migrations, `src/lib/*`, route handlers) rather than taken from `HANDOFF.md`'s narrative — e.g. the RLS policy count, the 13-migration list, the exact masked/omitted fields, and the API's request/response shapes were all re-derived from source. No feature, metric, or architecture claim was invented.

Word count: ~2,940 words including two Mermaid diagrams, 3 tables, and a project-structure tree (~2,440 words of prose). This is above the requested 1,500–2,300-word target — the requested section list is extensive (over 20 required sections/subsections plus two diagrams), and further trimming began cutting substantive technical content rather than filler, so the tradeoff was made in favor of completeness over hitting the word count exactly.

## Architecture

One Mermaid flowchart in the README (`## Architecture`) showing the two public entry points (storefront visitor, external site via the public API) and the two authenticated entry points (dealership staff, superadmin) converging through the edge proxy / API-key resolution into a shared Supabase layer (Postgres + RLS, Storage). Derived from `src/proxy.ts`, `src/lib/apiAuth.ts`, `src/lib/auth.ts`, and `src/lib/superadmin.ts`.

## Database

One Mermaid ER diagram (`## Database & Data Model`) covering `tenants`, `tenant_users`, `vehicles`, `leads`, `sales`, `goals`, and `traffic_weekly_entries`, with admin-only columns (`cost`, `margin_min_price`) explicitly annotated. Built from `supabase/migrations/0001`–`0013` (13 files, read in full) rather than assumed from the app code.

## Multi-Tenancy

Documented the three different tenant-resolution paths (subdomain for the storefront, session membership for the admin panel, API key for the public API) and the superadmin's deliberate exclusion from the `tenant_users` model — all verified against `src/lib/tenant.ts`, `src/lib/auth.ts`, and `src/lib/superadmin.ts`. The `administrador`-vs-`vendedor` masking rule (`maskVehicleForRole()` in `src/lib/vehicles.ts`) is called out both in the README and covered directly by tests, since it's the single most safety-critical piece of business logic in the app.

## RLS

Counted policies directly from the migrations (`grep -c "create policy"` across all 13 files ≈ 36 policies) rather than estimating, and documented the two `security definer` helper functions (`auth_tenant_ids()`, `auth_tenant_role()`) they're built on, plus the Storage bucket policy that scopes uploads by tenant-prefixed path. The README explicitly avoids claiming the RLS layer is proven correct by the test suite — it isn't (see Testing) — and flags that gap as a named future improvement rather than glossing over it.

## Testing

No test runner existed before this work. **Vitest** was chosen (added as a dev dependency; nothing else in the stack forced a particular choice) for its speed, native ESM/TypeScript support, and zero-config compatibility with the `@/` path alias already used throughout the app.

**6 test files, 32 tests, `npm test` / `npm run test:watch`:**

| File | Focus | Tests |
| --- | --- | --- |
| `src/lib/vehicles.test.ts` | `administrador`-vs-`vendedor` masking rule, stock-age/currency formatting | 5 |
| `src/lib/authorization.test.ts` | Subdomain tenant resolution, cross-tenant isolation, superadmin allowlist | 7 |
| `src/lib/goals.test.ts` | Monthly goal-pacing math, incl. zero-target edge case | 4 |
| `src/lib/leads-agenda.test.ts` | CRM stage labels, agenda-event derivation/sorting | 5 |
| `src/app/api/v1/api-routes.test.ts` | Public REST API: 401/400/404/500, tenant-scoped queries, API-key format | 9 |
| `src/lib/uploadVehiclePhoto.test.ts` | Supabase Storage boundary (mocked): tenant-scoped path, error propagation | 2 |

All Supabase-touching code (`@/lib/apiAuth`, `@/lib/queries/public.server`, `@/lib/supabase/admin`, `@/lib/supabase/client`) is mocked with `vi.mock`; **no test connects to a real database, hits a real API, or performs a real upload.** The `server-only` marker package (which throws outside the Next.js RSC bundler) is resolved to a local no-op stub via a Vitest alias (`vitest.config.mts`) rather than by modifying any source file.

No `src/` production code was changed to make it testable — the codebase's existing pure-function design (`maskVehicleForRole`, `computeGoalPace`, `resolveTenantSlugFromHost`, etc.) and its route-handler pattern (plain exported `GET`/`POST` functions) were already unit-testable as written.

**Future Integration Test Candidate:** the ~36 RLS policies themselves need a real Postgres instance to verify (e.g. `supabase start` + a seeded two-tenant fixture, asserting cross-tenant `select`s return zero rows). This is out of scope for the current mocked/unit suite and is documented as such in the README rather than silently skipped.

## CI

Added `.github/workflows/ci.yml` (workflow name `CI`), triggered on `push`/`pull_request` to `main`, with `permissions: contents: read`. Pipeline: checkout → `actions/setup-node@v4` (Node 20, npm cache) → `npm ci` → `npx tsc --noEmit` → `npm run lint` → `npm test` → `npm run build`.

Node 20 was chosen because `node_modules/next/package.json` declares `"engines": { "node": ">=20.9.0" }` — verified directly rather than assumed. No deploy step of any kind is configured (no Vercel/Coolify/Supabase migration step), per instructions. **No placeholder environment variables were needed**: `npm run build` was verified to succeed with zero environment variables present (every data-dependent route is server-rendered on demand, not statically prerendered against real data), so the workflow requires no `env:`/`secrets:` block at all.

## Image Review

Every non-SVG image asset in the repository root and the `SISTEMA/`/`Site/` folders was opened and visually reviewed (not assumed safe from filenames or the prior validation report alone):

| Asset | Finding | Action |
| --- | --- | --- |
| `fotominha.jpeg` | Personal portrait photo of a real person | **Excluded** (gitignored) |
| `fachada.jpeg` | AI/stock-style storefront image; `HANDOFF.md` confirms the *real* facade photo was uploaded via this same path (`tenants.hero_image_url`) | **Excluded** (gitignored) |
| `carpremiumpoa.png` | Real "Car Premium" business logo, uploaded to production per `HANDOFF.md`; unused by any code in this repo | **Excluded** (gitignored) |
| `transferir.png` | Generic AI-generated stock image, unrelated to the app, unused by any code | **Excluded** (gitignored) |
| `logo.png` | Superseded "WAP Motors" logo; the app actually uses `public/wap-motors-logo.png` | **Excluded** (gitignored) |
| `SISTEMA/CRM1.png`–`CRM13.png` | Confirmed by direct inspection: these are frames from a **screen-recording video with a live webcam overlay showing a real person's face** (not a clean design mockup) | **Excluded** (gitignored) |
| `Site/Site 1.png`–`Site 3.png` | Public-site design reference containing a photo of a purported "founder" and a storefront photo, of unclear/real provenance | **Excluded** (gitignored) |
| `public/wap-motors-logo.png` | Fictional-brand logo, no faces, actively used by `src/app/painel/login/page.tsx` and `src/app/superadmin/login/page.tsx` | **Kept** |
| `public/fundodelogin-boomerang.mp4` | Abstract login-page background video, actively used by the same two login pages | **Kept** |

Confirmed via `grep` that none of the six excluded root-level images are referenced anywhere in `src/` — they were loose, unused assets, not part of the running application. The README's Screenshots section explains the exclusion and leaves a discreet `TODO` for clean, synthetic-data screenshots rather than fabricating any.

Nothing was deleted — everything above was added to `.gitignore` (reversible; the files remain on disk) rather than removed, so no local files were lost.

## Internal Documentation Cleanup

| File/Folder | Disposition | Reason |
| --- | --- | --- |
| `HANDOFF.md` | Gitignored | AI-session continuity doc, informal Portuguese, references the real private GitHub repo and personal deployment workflow — not written for a public audience, and now superseded by `README.md` |
| `COMO-COMECAR.md` | Gitignored | Non-technical "getting started" guide written for the business owner, not a portfolio audience |
| `docs/superpowers/` (plans + specs) | Gitignored | Internal feature-planning documents from AI-assisted development sessions |
| `docs/API.md` | **Kept** | Genuinely useful public API reference; linked from the README's REST API section |
| `CLAUDE.md` | Kept, edited | Removed its "read `HANDOFF.md` first" pointer (now gitignored) and replaced it with a pointer to `README.md` / this report |
| `AGENTS.md` | Kept, edited | Same `HANDOFF.md` reference removed, plus a dangling pointer to the now-excluded `SISTEMA/`/`Site/` screenshots removed |

`CLAUDE.md`/`AGENTS.md` were kept deliberately: they're genuine, useful engineering documentation (Next.js 16 breaking-change notes, architecture summary) that shows real engineering practice, and neither contained anything internal-only once the two dangling references above were fixed.

## Security Recheck

- No `.git` directory anywhere in the tree.
- `.env` / `.env.local` present locally but already correctly gitignored (`.env.*` with a `!.env.example` exception) — not modified, not read for this task, not referenced in any new file.
- Grepped all tracked-candidate files (`*.ts`, `*.tsx`, `*.md`, `*.json`, `*.sql`, excluding `node_modules`/`.next`) for common secret patterns (`sk_live`, populated `SUPABASE_SERVICE_ROLE_KEY=`, `service_role` JWTs). One hit, in `COMO-COMECAR.md` (now gitignored regardless) — confirmed to be instructional placeholder text (`cole_aqui_a_chave_service_role`), not a real credential.
- No personal photos ship in the published tree (see Image Review above).
- No production URLs, real phone numbers, or real customer data found in any file that remains un-ignored.

## Final Validation

| Check | Result |
| --- | --- |
| Install | PASS |
| Type Check | PASS |
| Lint | PASS (0 errors, 3 pre-existing warnings, unrelated to this work) |
| Tests | PASS (32/32) |
| Build | PASS (verified both with and without any environment variables present) |

## Publication Readiness

- README ready? **YES**
- Tests ready? **YES**
- CI ready? **YES**
- Security clean? **YES**
- Ready for Git initialization? **YES**
- `.git` absent? **YES**
