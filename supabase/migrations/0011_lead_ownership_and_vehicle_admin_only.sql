-- WAP Motors — Fase 10: um vendedor só enxerga (e só edita) os próprios leads,
-- e só o administrador pode cadastrar carro novo. O administrador continua
-- vendo/editando tudo, como sempre.

-- Leads passam a ter um "responsável" (quem criou/está tocando aquele cliente).
-- Leads antigos ficam sem responsável (null) até um administrador reatribuir —
-- eles continuam visíveis pro administrador, só não aparecem pra nenhum vendedor
-- até serem atribuídos.
alter table public.leads add column if not exists assigned_to uuid references auth.users(id) on delete set null;

drop policy if exists "leads: tenant members can read" on public.leads;
create policy "leads: scoped by role"
  on public.leads for select
  using (
    tenant_id in (select public.auth_tenant_ids())
    and (public.auth_tenant_role(tenant_id) = 'administrador' or assigned_to = auth.uid())
  );

drop policy if exists "leads: tenant members can update" on public.leads;
create policy "leads: scoped by role update"
  on public.leads for update
  using (
    tenant_id in (select public.auth_tenant_ids())
    and (public.auth_tenant_role(tenant_id) = 'administrador' or assigned_to = auth.uid())
  )
  with check (
    tenant_id in (select public.auth_tenant_ids())
    and (public.auth_tenant_role(tenant_id) = 'administrador' or assigned_to = auth.uid())
  );

-- Cadastro de carro novo vira exclusivo do administrador (edição/leitura seguem
-- como estavam — essa mudança é só pra criação).
drop policy if exists "vehicles: tenant members can insert" on public.vehicles;
create policy "vehicles: admins can insert"
  on public.vehicles for insert
  with check (public.auth_tenant_role(tenant_id) = 'administrador');
