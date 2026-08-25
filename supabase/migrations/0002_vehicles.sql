-- WAP Motors — Fase 2: estoque (vehicles) + fotos (Storage) + RLS.

create type public.vehicle_status as enum ('disponivel', 'vendido', 'removido');

create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,

  title text not null,
  brand text,
  category text, -- SUV, Sedã, Hatch, Picape, Premium... (usado nos filtros do site)
  year int,
  km int,
  doors int,
  color text,
  gear text, -- Manual | Automático | CVT
  fuel text,

  table_price numeric(12,2) not null, -- preço de venda / tabela (público)
  cost numeric(12,2), -- só administrador — nunca exposto no site nem pro vendedor
  acquired_at date, -- pra calcular giro/dias no estoque

  options text[] not null default '{}',
  premium boolean not null default false, -- entra na coleção "Premium" do site

  status public.vehicle_status not null default 'disponivel',

  margin_min_price numeric(12,2), -- "mínimo à vista" definido pelo administrador; null = "sem margem"
  photo_urls text[] not null default '{}', -- primeira posição = foto de capa

  sold_price numeric(12,2),
  sold_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists vehicles_tenant_id_idx on public.vehicles(tenant_id);
create index if not exists vehicles_tenant_status_idx on public.vehicles(tenant_id, status);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger vehicles_set_updated_at
  before update on public.vehicles
  for each row execute function public.set_updated_at();

alter table public.vehicles enable row level security;

-- Only tenant members (administrador or vendedor) read/write their own tenant's rows.
-- cost/margin_min_price/sold_price masking for the vendedor role happens at the
-- application layer (server components only ever serialize the fields a vendedor
-- is allowed to see) — see src/lib/vehicles.ts.
create policy "vehicles: tenant members can read"
  on public.vehicles for select
  using (tenant_id in (select public.auth_tenant_ids()));

create policy "vehicles: tenant members can insert"
  on public.vehicles for insert
  with check (tenant_id in (select public.auth_tenant_ids()));

create policy "vehicles: tenant members can update"
  on public.vehicles for update
  using (tenant_id in (select public.auth_tenant_ids()))
  with check (tenant_id in (select public.auth_tenant_ids()));

create policy "vehicles: admins can delete"
  on public.vehicles for delete
  using (public.auth_tenant_role(tenant_id) = 'administrador');

-- Public storefront (Car Premium etc.) reads through this view only — it simply
-- has no cost/margin/sold_price columns, so there is no way to leak them here,
-- regardless of which columns a future query happens to select.
create view public.public_vehicles as
  select
    id, tenant_id, title, brand, category, year, km, doors, color, gear, fuel,
    table_price, options, premium, photo_urls, created_at
  from public.vehicles
  where status = 'disponivel';

grant select on public.public_vehicles to anon, authenticated;

-- Storage: fotos dos veículos, em vehicle-photos/{tenant_id}/{vehicle_id}/{arquivo}.
insert into storage.buckets (id, name, public)
values ('vehicle-photos', 'vehicle-photos', true)
on conflict (id) do nothing;

create policy "vehicle-photos: public can read"
  on storage.objects for select
  using (bucket_id = 'vehicle-photos');

create policy "vehicle-photos: tenant members can upload"
  on storage.objects for insert
  with check (
    bucket_id = 'vehicle-photos'
    and (storage.foldername(name))[1]::uuid in (select public.auth_tenant_ids())
  );

create policy "vehicle-photos: tenant members can update"
  on storage.objects for update
  using (
    bucket_id = 'vehicle-photos'
    and (storage.foldername(name))[1]::uuid in (select public.auth_tenant_ids())
  );

create policy "vehicle-photos: tenant members can delete"
  on storage.objects for delete
  using (
    bucket_id = 'vehicle-photos'
    and (storage.foldername(name))[1]::uuid in (select public.auth_tenant_ids())
  );
