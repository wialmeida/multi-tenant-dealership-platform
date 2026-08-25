-- WAP Motors — Fase 1: tenants (lojas) + membership + RLS.
-- Aplicar via Supabase CLI (`supabase db push`) ou colar no SQL editor do projeto.

create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  primary_color text not null default '#E01E2B',
  logo_url text,
  whatsapp_number text,
  address text,
  founder_name text,
  founder_photo_url text,
  founder_quote text,
  created_at timestamptz not null default now()
);

create type public.tenant_role as enum ('administrador', 'vendedor');

create table if not exists public.tenant_users (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.tenant_role not null default 'vendedor',
  created_at timestamptz not null default now(),
  unique (tenant_id, user_id)
);

create index if not exists tenant_users_user_id_idx on public.tenant_users(user_id);
create index if not exists tenant_users_tenant_id_idx on public.tenant_users(tenant_id);

-- Helpers reused by every tenant-scoped table added in later migrations (Estoque,
-- Clientes, Agenda, Metas, Relatórios).
create or replace function public.auth_tenant_ids()
returns setof uuid
language sql
security definer
stable
set search_path = public
as $$
  select tenant_id from public.tenant_users where user_id = auth.uid();
$$;

create or replace function public.auth_tenant_role(p_tenant_id uuid)
returns public.tenant_role
language sql
security definer
stable
set search_path = public
as $$
  select role from public.tenant_users
  where tenant_id = p_tenant_id and user_id = auth.uid()
  limit 1;
$$;

alter table public.tenants enable row level security;
alter table public.tenant_users enable row level security;

-- Members can read their own tenant's row. Provisioning new tenants (v1) is manual,
-- done with the Supabase service role — not exposed to end users.
create policy "tenants: members can read their tenant"
  on public.tenants for select
  using (id in (select public.auth_tenant_ids()));

create policy "tenants: admins can update their tenant"
  on public.tenants for update
  using (public.auth_tenant_role(id) = 'administrador')
  with check (public.auth_tenant_role(id) = 'administrador');

-- Members can see their teammates within the same tenant.
create policy "tenant_users: members can read teammates"
  on public.tenant_users for select
  using (tenant_id in (select public.auth_tenant_ids()));

-- Only an administrador can invite/manage teammates in their own tenant.
create policy "tenant_users: admins manage teammates"
  on public.tenant_users for all
  using (public.auth_tenant_role(tenant_id) = 'administrador')
  with check (public.auth_tenant_role(tenant_id) = 'administrador');
