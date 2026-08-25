-- WAP Motors — gestão de equipe: e-mail espelhado em tenant_users (pra listar a
-- equipe sem precisar de acesso admin a auth.users a cada leitura) + bucket de
-- avatars (foto do usuário).

alter table public.tenant_users add column if not exists email text;

-- Backfill best-effort pra linhas já existentes (ex.: quem já rodou seed:tenant
-- antes desta migration). Sem isso o e-mail fica null até o próximo update.
update public.tenant_users tu
set email = u.email
from auth.users u
where tu.user_id = u.id and tu.email is null;

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "avatars: public can read"
  on storage.objects for select
  using (bucket_id = 'avatars');

-- Cada usuário só escreve na própria pasta: avatars/{user_id}/...
create policy "avatars: user can upload own"
  on storage.objects for insert
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "avatars: user can update own"
  on storage.objects for update
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "avatars: user can delete own"
  on storage.objects for delete
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
