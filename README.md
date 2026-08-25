# Multi-Tenant Dealership Platform

Full-stack dealership management platform with public storefronts, CRM, inventory, sales workflows, reporting, tenant isolation and secure data access.

`Production Application` · `Full-Stack` · `Multi-Tenant` · `Portfolio Edition` · `End-to-End Development`

[![CI](https://github.com/wialmeida/multi-tenant-dealership-platform/actions/workflows/ci.yml/badge.svg)](https://github.com/wialmeida/multi-tenant-dealership-platform/actions/workflows/ci.yml)

---

## Overview

A SaaS platform for used-car dealerships (revendas): a single Next.js application serves **any number of independent dealerships**, each with its own login, inventory, customers, and sales pipeline, while also rendering a **public storefront** for each dealership's shoppers — one codebase, one PostgreSQL database.

The repository ships two products sharing one data layer:

- **The platform** — a multi-tenant admin panel where staff manage inventory, work leads through a sales funnel, schedule visits/follow-ups, track monthly targets, and review sales/profit/ad-spend reporting.
- **A public storefront** — a customer-facing site for one dealership (the first tenant provisioned) that reads live inventory from the same database with no access to admin-only financial fields.

It's technically interesting less for any single feature and more for how the pieces connect: row-level tenant isolation enforced in Postgres rather than application code, a role-based data-masking rule enforced at the server boundary rather than trusted to the UI, and a public REST API that lets a dealership run a fully custom storefront against the same backend without touching the admin surface.

## The Problem

Independent dealerships typically juggle disconnected tools: inventory in a spreadsheet, leads in WhatsApp or a notebook, no shared view of what's actually for sale versus already promised, and no way to publish current inventory publicly without re-entering it. Staff need visibility into stock and customers; the owner also needs margins, targets, and ad spend — without exposing that to every salesperson. And a platform serving multiple dealerships has to guarantee one dealership's data is never visible to another.

## The Solution

The platform centralizes inventory, CRM, scheduling, targets, and reporting behind one authenticated admin panel per dealership (`/painel`), backed by a single database with row-level tenant isolation, and publishes a subset of that inventory to a public storefront — or to any external site a dealership builds, via a versioned REST API — without ever exposing cost, margin, or sale price outside the `administrador` role.

## My Contribution

Built end-to-end, solo: product/UX design (ported from a Claude-generated design system into production components pixel-for-pixel), the Next.js frontend (admin panel and storefront), the Postgres schema and its 13 migrations, Row-Level Security policy design, Supabase Auth for two independent login surfaces (tenant staff and platform superadmin), a versioned public REST API with per-tenant API-key auth, direct-to-Supabase-Storage uploads for vehicle photos/video, and the reporting/goal-pacing business logic.

## Key Features

### Multi-Tenant Architecture
Any number of dealerships run on one deployment. Tenant resolution happens per-request from the subdomain; every tenant-scoped table carries a `tenant_id` and is protected by Postgres RLS, not just application-level filtering.

### Public Storefront
Home, listings, and vehicle detail, reading inventory through a Postgres view that physically excludes cost/margin/sale-price columns — nothing to leak by forgetting to omit it.

### CRM & Customers
A drag-and-drop sales funnel (Lead → Visit → Negotiating → Callback → Won → Lost) with scheduled visits/follow-ups, and a "mark as won" flow that always records the sale as an auditable row rather than a status flip.

### Inventory Management
Vehicle CRUD with browser-direct photo/video uploads to Supabase Storage (bypassing the server-action body-size limit), live BRL currency/km input masking, drag-to-reorder photos, and per-vehicle margin/minimum-price configuration.

### Sales Management
A `sales` table is the single source of truth for every completed sale — dashboard, goal-pacing, and reports are all derived from it, never from hand-entered totals.

### Reports & Goals
Monthly sales targets with business-day-aware pacing (needed-per-day, projected total, on/off track), plus a weekly ad-spend ledger computing an estimated cost-per-vehicle-sold metric.

### Authentication & Authorization
Supabase Auth backs three separate login surfaces with server-side session/role resolution on every request and edge-level route protection — never a client-side-only redirect.

### Superadmin
A platform-owner console, separate from any tenant, for provisioning new dealerships and managing per-tenant API keys — gated by an email allowlist, not a database role, since a superadmin has no tenant.

### Public API
A versioned (`/api/v1`) REST API, authenticated by a per-tenant API key, letting a dealership run a fully custom storefront or integration against its own data without touching the admin panel.

## Architecture

```mermaid
flowchart TD
    Visitor["Public visitor"] --> Storefront["Public storefront (site) route group"]
    ExternalSite["External site (dealership's own build)"] --> PublicAPI["Public REST API — /api/v1"]
    Staff["Dealership staff"] --> Proxy
    Owner["Platform owner (superadmin)"] --> Proxy

    Proxy["Edge proxy (src/proxy.ts)\nsession refresh + route gating"] --> Panel["Admin panel — /painel"]
    Proxy --> SuperAdmin["Superadmin console — /superadmin"]

    Storefront --> ServerLayer["Server Components / Server Actions\n(role + tenant resolution)"]
    Panel --> ServerLayer
    SuperAdmin --> AdminClient["Service-role client\n(bypasses RLS, gated by allowlist)"]
    PublicAPI --> ApiKeyAuth["API-key → tenant resolution"]

    ServerLayer --> Supabase[("Supabase")]
    ApiKeyAuth --> Supabase
    AdminClient --> Supabase

    Supabase --> Postgres[("PostgreSQL + Row-Level Security")]
    Supabase --> Storage[("Supabase Storage\nvehicle photos & video")]
```

## Tech Stack

| Area | Technologies |
| --- | --- |
| Language | TypeScript (strict mode) |
| Frontend | Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS v4, shadcn/ui (`base-nova` preset on `@base-ui/react`) |
| Backend | Next.js Server Actions & Route Handlers, edge middleware (`proxy.ts`) for auth gating and session refresh |
| Database | PostgreSQL (Supabase-hosted), 13 versioned SQL migrations |
| Auth | Supabase Auth (`@supabase/ssr`, cookie-based sessions) |
| Storage | Supabase Storage (browser-direct uploads, RLS-scoped by tenant) |
| Security | Row-Level Security, server-side role-based field masking, per-tenant API keys |
| API | Versioned REST API (`/api/v1`), Bearer API-key auth |
| Tooling | Vitest, ESLint, GitHub Actions |

## Multi-Tenant Architecture

Tenancy is **row-level, not infrastructure-level**: every dealership is a row in a `tenants` table, and every tenant-scoped table (`vehicles`, `leads`, `sales`, `goals`, `traffic_weekly_entries`, …) carries a `tenant_id` foreign key. One database, one deployment, for every dealership on the platform.

A request is attributed to a tenant differently depending on which surface it hits:

- **Public storefront** — resolved from the request's `Host` header (`resolveTenantSlugFromHost()`), matching the leading subdomain (`car-premium.example.app` → `car-premium`), falling back to a configured default in dev or when no subdomain matches.
- **Admin panel** — resolved from the logged-in user's session: `tenant_users` maps a Supabase Auth user to exactly one tenant and a `role` (`administrador` | `vendedor`). `requireTenantSession()` loads that membership on every protected page and redirects to login if it's missing; `src/proxy.ts` additionally gates every `/painel/*` request at the edge before the React tree renders.
- **Public API** — resolved from a per-tenant API key sent as a Bearer token; it's the only tenant context an external caller gets, and it can't be overridden by anything in the request body (see [REST API](#rest-api)).

The platform superadmin sits outside this model: not a `tenant_users` role, since a superadmin by definition doesn't belong to one dealership, but an email allowlist (`SUPERADMIN_EMAILS`) checked against the same Supabase session — and the only part of the app that intentionally uses a service-role client to bypass RLS, since provisioning a *new* tenant requires writing data no tenant-scoped policy would allow.

A narrower rule sits inside tenant boundaries: `vendedor` accounts can see everything about a vehicle except cost, sale price, and margin — enforced by stripping those fields from the object on the server (`maskVehicleForRole()`) before it reaches a client component, not by hiding them in the UI.

## Row-Level Security

Every tenant-scoped table has RLS enabled, backed by two `security definer` SQL functions defined once and reused everywhere: `auth_tenant_ids()` (which tenants the current user belongs to) and `auth_tenant_role(tenant_id)` (their role within one). Across the 13 migrations, this pattern backs roughly three dozen policies on `tenants`, `tenant_users`, `vehicles`, `leads`, `sales`, `goals`, and `traffic_weekly_entries`, scoping `select`/`insert`/`update`/`delete` to rows the user's tenant membership permits, with admin-only policies (e.g. editing cost/margin) additionally checking `auth_tenant_role(...) = 'administrador'`.

RLS is why a bug in a Server Component's `.eq("tenant_id", ...)` filter degrades to "no rows" rather than "another dealership's customer list" — the database enforces the boundary regardless of whether every query remembered to ask for it. Storage follows the same idea: `vehicle-photos` bucket policies require the first path segment of an uploaded object's key to match one of the caller's own tenant IDs, so a signed-in user cannot write into another tenant's folder.

This isn't a claim of bulletproof security — the automated tests exercise the *application-layer* logic that decides what to query and how to mask it (see [Testing](#testing)), not the Postgres policies themselves, which need a real Postgres instance to verify end-to-end. That gap is called out below as a Future Integration Test Candidate.

## Database & Data Model

```mermaid
erDiagram
    TENANTS ||--o{ TENANT_USERS : "has staff"
    TENANTS ||--o{ VEHICLES : "owns inventory"
    TENANTS ||--o{ LEADS : "owns pipeline"
    TENANTS ||--o{ SALES : "owns sales"
    TENANTS ||--o{ GOALS : "sets targets"
    TENANTS ||--o{ TRAFFIC_WEEKLY_ENTRIES : "logs ad spend"
    VEHICLES ||--o{ SALES : "sold as"
    LEADS ||--o{ SALES : "converts to"
    LEADS }o--o{ VEHICLES : "interested in"

    TENANTS {
        uuid id
        text slug
        text name
        text api_key
        text logo_url
        text whatsapp_number
    }
    TENANT_USERS {
        uuid tenant_id
        uuid user_id
        enum role
    }
    VEHICLES {
        uuid id
        uuid tenant_id
        text title
        numeric table_price
        numeric cost "admin-only"
        numeric margin_min_price "admin-only"
        enum status
    }
    LEADS {
        uuid id
        uuid tenant_id
        text name
        enum stage
        date visit_at
        date follow_up_at
    }
    SALES {
        uuid id
        uuid tenant_id
        uuid vehicle_id
        uuid lead_id
        numeric sale_price
        timestamptz sold_at
    }
    GOALS {
        uuid tenant_id
        int year
        int month
        int target
    }
    TRAFFIC_WEEKLY_ENTRIES {
        uuid tenant_id
        date week_start
        numeric amount_spent
    }
```

The schema is built up across 13 incremental migrations — starting with `tenants`/`tenant_users` and the RLS helper functions, then `vehicles` (plus the `public_vehicles` view the storefront reads), `leads`/`sales`, `goals`, `traffic_weekly_entries`, and later columns (vehicle specs, video, API keys, storefront content) as the product grew. `sales` is deliberately its own table rather than a `status = 'vendido'` flag on `vehicles`: every sale is an auditable row, and it's the one source every dashboard/report/goal number is computed from.

## Authentication & Authorization

Supabase Auth backs every login surface, but three surfaces are kept deliberately separate:

- **`/painel/login`** — dealership staff. `requireTenantSession()` resolves the caller's `tenant_users` membership + role server-side; no membership means an immediate redirect, even for a validly authenticated Supabase user.
- **`/superadmin/login`** — the platform owner. Gated by `requireSuperAdmin()`, checked against the `SUPERADMIN_EMAILS` allowlist rather than any database role.
- **The public storefront** — no authentication; every read goes through the tenant-scoped, cost-excluding `public_vehicles` view.

`src/proxy.ts` (this codebase's Next.js 16 equivalent of middleware) refreshes the Supabase session cookie and blocks unauthenticated hits to `/painel/*` and `/superadmin/*` at the edge, before a protected page's React tree runs — route protection isn't left to a client-side redirect.

## Public Storefront

The storefront (`src/app/(site)/`) is a route group with no path prefix — Home, a filterable listing page, vehicle detail — rendered per-tenant from the resolved subdomain. Every query goes through `public_vehicles`, a Postgres view that physically omits `cost`, `margin_min_price`, and `sold_price`: nothing to leak by accident, since the columns aren't there. That's a stronger guarantee than the `administrador`/`vendedor` masking rule used inside the admin panel, which operates on data that *does* include those fields and strips them in application code.

## REST API

A small, versioned public API (`/api/v1`, documented in [`docs/API.md`](docs/API.md)) lets a dealership build a fully custom storefront instead of using the bundled one, without giving that external site any access to the admin panel:

- `GET /api/v1/vehicles` — the tenant's available inventory (no financial fields).
- `GET /api/v1/vehicles/:id` — a single vehicle; `404` if it doesn't exist for that tenant's key.
- `POST /api/v1/leads` — captures a lead straight into the CRM funnel.

Every request authenticates via `Authorization: Bearer <api_key>`, a token generated per tenant (`wap_live_` + 64 hex characters) and regenerable from the superadmin console. The key is the *only* tenant context a caller has — scoping comes from resolving it server-side, never from a `tenant_id` an external caller could put in a request body (`POST /api/v1/leads` explicitly ignores any such field). A missing/unrecognized key gets `401` before any query runs; a malformed body or missing field gets `400`; a database failure gets `500` rather than a silent success. CORS is wide open (`*`) by design, since the API key is meant to be the access control, not the origin.

## Storage

Vehicle photos and video upload to Supabase Storage directly from the browser rather than through a Server Action, whose request-body cap sits well below what a real photo set needs. The upload path is namespaced `tenant_id/vehicle_id/uuid.ext`, and Storage's own RLS policies (see [Row-Level Security](#row-level-security)) require that first segment to match one of the caller's own tenants — the authorization boundary holds even though the upload never touches the Next.js server.

## Workflow Example

A vehicle's path through the system, end to end:

```
Staff adds a vehicle (tenant-scoped insert, RLS-enforced)
  → photos/video uploaded directly to Supabase Storage (tenant-namespaced path)
  → vehicle appears in Estoque and, once priced, on the public storefront (public_vehicles view)
  → a storefront visitor (or external site via the public API) submits an inquiry
  → POST /api/v1/leads creates a Lead in the CRM funnel
  → staff moves the lead through the funnel (Visit → Negotiating → Won)
  → marking a deal "Won" writes a Sales row and syncs the vehicle's status/sold_price/sold_at
  → the dashboard, Goals pacing, and Reports all update, computed from that Sales row
```

## Screenshots

_Not included in this edition._ The available UI captures either contain a real person's face (a webcam overlay from a screen recording) or a real business's storefront photo, and were excluded rather than published — see [Security & Privacy](#security--privacy-privacy). `TODO`: replace with clean, synthetic-data screenshots.

## Project Structure

```
src/
  app/
    (site)/            # public storefront — no path prefix (/, /carros, /carros/[id])
    api/v1/             # public REST API (vehicles, leads)
    painel/
      login/            # tenant staff login (standalone route)
      (app)/             # authenticated admin panel — estoque, clientes, agenda, metas, relatorios
    superadmin/
      login/
      (app)/             # platform-owner console — tenant provisioning, API keys
  components/
    ds/                 # hand-ported design-system components (Sidebar, VehicleCard, LeadCard, ...)
    ui/                 # shadcn primitives
    form/               # currency/integer input masking
  lib/
    supabase/           # client/server/admin/middleware Supabase client layers
    queries/*.server.ts # server-only data-fetch layer (one file per domain)
    auth.ts, tenant.ts, superadmin.ts, vehicles.ts, leads.ts, goals.ts, agenda.ts, ...
  proxy.ts              # edge auth gating + session refresh (Next.js 16 middleware equivalent)
supabase/migrations/     # 13 versioned SQL migrations (schema + RLS policies)
docs/API.md              # public REST API reference
scripts/                 # tenant/user provisioning CLI scripts
```

## Running Locally

```bash
npm install
cp .env.example .env.local   # fill in a Supabase project's URL/keys
# apply supabase/migrations/*.sql, in order, against that project
npm run seed:tenant -- --slug=car-premium --name="Car Premium" --email=admin@example.com --password=...
npm run dev
```

```bash
npm run build     # production build (Turbopack)
npm run lint       # ESLint
npm test           # Vitest — unit/boundary test suite (see Testing)
```

## Environment Variables

See [`.env.example`](.env.example) for the full list. No values are provided — every deployment needs its own Supabase project.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public (RLS-respecting) Supabase client key |
| `SUPABASE_SERVICE_ROLE_KEY` | Service-role key — server-only, bypasses RLS (superadmin + admin-only mutations) |
| `NEXT_PUBLIC_DEFAULT_TENANT_SLUG` | Fallback tenant when a request's subdomain doesn't match a known tenant (local dev) |
| `SUPERADMIN_EMAILS` | Comma-separated allowlist for `/superadmin` access |
| `META_APP_ID` / `META_APP_SECRET` / `META_REDIRECT_URI` | Reserved for a planned Meta Ads reporting integration (not yet implemented) |

## Testing

Automated tests use **Vitest**, focused on what's worth protecting with a fast, database-free suite: authorization/tenant-isolation logic, the `administrador`-vs-`vendedor` masking rule, goal-pacing/CRM business logic, and the public API's auth/validation/tenant-scoping behavior — every Supabase call is mocked.

- **32 tests across 6 files**, run with `npm test` (`npm run test:watch` for watch mode).
- **Multi-tenancy & authorization** — subdomain-to-tenant resolution never leaks across tenants, reserved subdomains fall back safely, the superadmin allowlist is case-insensitive and rejects non-members.
- **Business logic** — the cost/sold-price masking rule, monthly goal-pacing math (incl. a zero-target edge case), CRM stage labels, agenda-event derivation from lead dates.
- **REST API boundary** — every route's `401`/`400`/`404`/`500` paths, and the most security-relevant case: `POST /api/v1/leads` always inserts under the API-key-resolved tenant even if the request body supplies a different `tenant_id`.
- **Storage boundary** — Supabase Storage mocked; asserts the upload path is tenant-namespaced and a Storage error is thrown, not swallowed.
- **Future Integration Test Candidate** — the RLS policies themselves (roughly three dozen, across 13 migrations) are only verifiable against a real Postgres instance; today they're covered by design review and the application-layer tests above, not an automated policy-level test. A follow-up would spin up local Supabase/Postgres in CI and assert cross-tenant `select`s return zero rows.

## CI

GitHub Actions (`.github/workflows/ci.yml`) runs on every push and pull request to `main`: checkout → Node 20 → `npm ci` → type check (`tsc --noEmit`) → lint (`ESLint`) → test (`Vitest`) → build (`next build`). The build and test suite both run without any environment variables configured — every data-dependent route is server-rendered on demand rather than statically prerendered against a real database, so no Supabase project (real or placeholder) is required to validate the pipeline.

## Security & Privacy

Secrets are never committed — `.env.local` is gitignored, `.env.example` documents variable names only. Tenant isolation is enforced at the database layer (RLS), not just in application queries, and the `administrador`/`vendedor` financial-data boundary is enforced server-side before data reaches a client component.

A design-reference screenshot set and several personal/business photo assets from the original project were reviewed and excluded rather than published, since they contain a real person's face or a real business's storefront (full review in [`PORTFOLIO_ENGINEERING_PREP_REPORT.md`](PORTFOLIO_ENGINEERING_PREP_REPORT.md)). Internal AI-assisted-development planning docs were excluded for the same reason — written for a development handoff, not a public audience.

## Portfolio Edition

This repository is a sanitized portfolio edition of a production application developed for a real business environment. Credentials, personal data, confidential operational information, and production-specific assets have been removed or replaced with synthetic examples. The operational production repository and environment remain separate from this public version.

## About the Developer

**William de Almeida**
Full-Stack Software Developer

Portfolio: https://meu-porfolio.vercel.app/
GitHub: https://github.com/wialmeida
