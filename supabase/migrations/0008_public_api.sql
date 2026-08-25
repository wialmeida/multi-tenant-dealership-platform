-- WAP Motors — Fase 9: chave de API por tenant, pra sites sob medida se
-- integrarem (estoque + leads) sem precisar rodar este mesmo codebase.

alter table public.tenants add column if not exists api_key text;

-- Backfill tenants criados antes desta migração (ex: Car Premium) com uma
-- chave aleatória. Reaproveita gen_random_uuid(), já usado em 0001_tenants.sql,
-- então não depende de nenhuma extensão adicional.
update public.tenants
set api_key = 'wap_live_' || replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '')
where api_key is null;

alter table public.tenants alter column api_key set not null;
alter table public.tenants add constraint tenants_api_key_key unique (api_key);
