-- WAP Motors — Fase 5: Clientes (funil de leads) + vendas.

create type public.lead_stage as enum ('lead', 'visit', 'neg', 'call', 'won', 'lost');

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,

  name text not null,
  phone text,
  stage public.lead_stage not null default 'lead',
  vehicle_id uuid references public.vehicles(id) on delete set null,
  note text,

  conversation_at date,
  visit_at date,
  visit_time time,
  came_at date,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists leads_tenant_id_idx on public.leads(tenant_id);
create index if not exists leads_tenant_stage_idx on public.leads(tenant_id, stage);
create index if not exists leads_vehicle_id_idx on public.leads(vehicle_id);

create trigger leads_set_updated_at
  before update on public.leads
  for each row execute function public.set_updated_at();

alter table public.leads enable row level security;

create policy "leads: tenant members can read"
  on public.leads for select
  using (tenant_id in (select public.auth_tenant_ids()));

create policy "leads: tenant members can insert"
  on public.leads for insert
  with check (tenant_id in (select public.auth_tenant_ids()));

create policy "leads: tenant members can update"
  on public.leads for update
  using (tenant_id in (select public.auth_tenant_ids()))
  with check (tenant_id in (select public.auth_tenant_ids()));

create policy "leads: admins can delete"
  on public.leads for delete
  using (public.auth_tenant_role(tenant_id) = 'administrador');

-- One row per vehicle sold. Source of truth for Painel/Metas/Relatórios;
-- vehicles.status/sold_at/sold_price stay as a denormalized convenience so
-- Estoque screens don't need to join sales for a simple "is this sold" check.
create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  vehicle_id uuid not null references public.vehicles(id) on delete restrict,
  lead_id uuid references public.leads(id) on delete set null,

  sale_price numeric(12,2) not null,
  payment_method text,
  sold_at timestamptz not null default now(),

  created_at timestamptz not null default now()
);

create index if not exists sales_tenant_id_idx on public.sales(tenant_id);
create index if not exists sales_tenant_sold_at_idx on public.sales(tenant_id, sold_at);

alter table public.sales enable row level security;

create policy "sales: tenant members can read"
  on public.sales for select
  using (tenant_id in (select public.auth_tenant_ids()));

create policy "sales: tenant members can insert"
  on public.sales for insert
  with check (tenant_id in (select public.auth_tenant_ids()));

create policy "sales: admins can update"
  on public.sales for update
  using (public.auth_tenant_role(tenant_id) = 'administrador')
  with check (public.auth_tenant_role(tenant_id) = 'administrador');

create policy "sales: admins can delete"
  on public.sales for delete
  using (public.auth_tenant_role(tenant_id) = 'administrador');
