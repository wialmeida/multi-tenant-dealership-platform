<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

This is a sanitized portfolio edition of a production application — see `README.md` for the product
narrative and `PORTFOLIO_ENGINEERING_PREP_REPORT.md` for what was changed for publication. This file
only covers commands and code architecture.

## Concrete Next.js 16 / React 19 breaking changes hit in this repo

- `middleware.ts` is deprecated in favor of **`proxy.ts`** exporting a `proxy()` function (this
  repo already uses `src/proxy.ts`, not `middleware.ts`).
- Dynamic route `params` (and `searchParams`) are **`Promise`**s — always `await params` in
  `page.tsx`.
- Turbopack is the default bundler for `next build`/`next dev`.
- shadcn/ui here was scaffolded with the **`base-nova`** preset, built on **`@base-ui/react`**, not
  Radix. Polymorphic composition uses **`render={<Element/>}`**, not `asChild` — e.g.
  `<AlertDialogTrigger render={<Button>...</Button>} />`. Don't reach for Radix APIs or `asChild`.

## Commands

```bash
npm run dev              # dev server (Turbopack)
npm run build             # production build — run this after non-trivial changes, it catches most type/lint issues
npm run lint              # eslint
npm run seed:tenant -- --slug=car-premium --name="Car Premium" --email=... --password=...
                           # provisions a tenant + administrador user directly against Supabase
                           # (requires NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in env)
```

No test runner is configured yet. There is no local Supabase — migrations in
`supabase/migrations/*.sql` are applied by hand (SQL editor or `supabase db push`) against whatever
project is configured in `.env.local` (see `.env.example`).

## Architecture

One Next.js app serves **two surfaces** that share the same database and vehicle data:

- **`src/app/(site)/`** — the public storefront ("Car Premium"). Route group with no path prefix:
  `/`, `/carros`, `/carros/[id]`. Tenant is resolved per-request from the `Host` header via
  `resolveTenantSlugFromHost()` in `src/lib/tenant.ts` (falls back to
  `NEXT_PUBLIC_DEFAULT_TENANT_SLUG` in dev). Every query here goes through the `public_vehicles`
  Postgres **view** (`src/lib/queries/public.server.ts`), which physically excludes
  `cost`/`margin_min_price`/`sold_price` — there is no column to leak by accident.
- **`src/app/painel/`** — the WAP Motors admin (multi-tenant SaaS panel). `painel/login` is a
  standalone route (no shell). Everything else lives in the **`painel/(app)`** route group, whose
  `layout.tsx` calls `requireTenantSession()` (`src/lib/auth.ts`) — resolves the logged-in user's
  tenant + role, or redirects to login. `src/proxy.ts` additionally gates `/painel/*` at the edge
  and refreshes the Supabase session cookie every request.

**Multi-tenancy is row-level, not infra-level**: one `tenants` row per loja, `tenant_users` maps
`auth.users` to a tenant with a `role` (`administrador` | `vendedor`). Every tenant-scoped table has
RLS keyed off `public.auth_tenant_ids()` / `public.auth_tenant_role(tenant_id)` (security-definer
SQL functions in `supabase/migrations/0001_tenants.sql` — reuse them in new migrations).

**The `administrador`-vs-`vendedor` masking rule** (a vendedor must never see cost/margin/profit)
is enforced at the **application layer**: `maskVehicleForRole()` in `src/lib/vehicles.ts` strips
`cost`/`sold_price` before a `Vehicle` is passed from a Server Component to a Client Component. Any
new admin-only field must be added to `VehicleForSeller`'s omission list and stripped the same way
— RLS here only gates rows (which tenant), never columns.

**Supabase client layers** (`src/lib/supabase/`): `client.ts` (browser), `server.ts` (Server
Components/Actions, cookie-based), `middleware.ts` (session refresh, used from `src/proxy.ts`).
Server Components fetch through `src/lib/queries/*.server.ts` (marked `import "server-only"`) —
keep DB access out of client components; they receive already-fetched, already-masked props.

**Design tokens**: `src/app/tokens.css` holds the full token set (colors, type scale, spacing,
radii, shadows), ported from the "RevendCar Design System" Claude Design project the user owns
(only reachable via Claude's `DesignSync` MCP tool, so treat `tokens.css` + `src/components/ds/` as
the authoritative already-ported source rather than trying to re-fetch it). `src/app/globals.css`
maps those tokens into Tailwind v4's `@theme inline` namespace and remaps shadcn's neutral
`:root` variables (`--primary`, `--radius`, etc.) onto the brand tokens — don't reintroduce
shadcn's default neutral palette.

**`src/components/ds/`** are hand-ported presentational components (Sidebar, Topbar, StatCard,
VehicleCard, LeadCard, PriceBlock, Chip, SearchBar, `DsAlert`, `DsBadge`, `DsAvatar`, ProgressBar,
IconButton) matching the original design pixel-for-pixel, exported from `src/components/ds/index.ts`.
`src/components/ui/` is standard shadcn. Prefer `ds/` for domain-specific pieces (vehicle/lead
cards, the CRM shell) and `ui/` for generic primitives (Input, Select, Dialog, Switch).

**Server Actions** live next to the routes that use them (`actions.ts` per route folder). Mutation
pattern used throughout: client component builds a `FormData` (including any `File`s) and calls the
action directly inside `useTransition` (not via `<form action={...}>`) whenever the UI needs custom
widgets (chip multi-select, shadcn `Select`, file previews) — see `NovoCarroForm.tsx` /
`EditarCarroForm.tsx`. Simple actions (login) use `useActionState` with `<form action={formAction}>`.

