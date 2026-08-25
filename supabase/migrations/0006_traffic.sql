-- WAP Motors — Fase 8: Relatórios (lançamento manual de tráfego pago por semana).
-- A integração real com a Meta Marketing API (OAuth, sincronização automática) fica
-- pra depois — ver HANDOFF.md. Por enquanto o investido por semana é digitado à mão;
-- vendas/lucro/ROI são sempre calculados em cima de `sales` (nunca digitados).

create table if not exists public.traffic_weekly_entries (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  week_start date not null,
  week_end date not null,
  invested numeric(12,2) not null default 0,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  unique (tenant_id, week_start)
);

create trigger traffic_weekly_entries_set_updated_at
  before update on public.traffic_weekly_entries
  for each row execute function public.set_updated_at();

alter table public.traffic_weekly_entries enable row level security;

create policy "traffic_weekly_entries: tenant members can read"
  on public.traffic_weekly_entries for select
  using (tenant_id in (select public.auth_tenant_ids()));

create policy "traffic_weekly_entries: admins can manage"
  on public.traffic_weekly_entries for all
  using (public.auth_tenant_role(tenant_id) = 'administrador')
  with check (public.auth_tenant_role(tenant_id) = 'administrador');
