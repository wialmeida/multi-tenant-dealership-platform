-- WAP Motors — Fase 7: Metas (goals) + campo de retorno em leads (usado pela Agenda/Fase 6
-- e pelo stat "Retornos atrasados" de Clientes).

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  year int not null,
  month int not null check (month between 1 and 12),
  target int not null check (target >= 0),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  unique (tenant_id, year, month)
);

create trigger goals_set_updated_at
  before update on public.goals
  for each row execute function public.set_updated_at();

alter table public.goals enable row level security;

create policy "goals: tenant members can read"
  on public.goals for select
  using (tenant_id in (select public.auth_tenant_ids()));

create policy "goals: admins can manage"
  on public.goals for all
  using (public.auth_tenant_role(tenant_id) = 'administrador')
  with check (public.auth_tenant_role(tenant_id) = 'administrador');

-- "Quando retornar esse cliente" — separado de visit_at (visita agendada na loja).
-- Alimenta a Agenda (Fase 6) e o stat "Retornos atrasados" de Clientes.
alter table public.leads add column if not exists follow_up_at date;
