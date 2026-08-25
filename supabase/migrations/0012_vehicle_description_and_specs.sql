-- WAP Motors — ficha técnica mais completa (motor, nº de donos) e descrição
-- livre editável pelo lojista pro site público. Tração/direção não ganham
-- coluna própria — já existem como tags dentro de options[] (ver
-- docs/superpowers/specs/2026-08-08-vehicle-detail-page-enhancements-design.md).

alter table public.vehicles add column if not exists description text;
alter table public.vehicles add column if not exists engine text; -- ex.: "1.2 Turbo"
alter table public.vehicles add column if not exists owners_count smallint; -- nº de donos

-- Recria a view com os 3 campos novos — nenhum é sensível, mesma regra dos
-- demais campos de especificação que já passam por aqui (ver 0002_vehicles.sql).
create or replace view public.public_vehicles as
  select
    id, tenant_id, title, brand, category, year, km, doors, color, gear, fuel,
    table_price, options, premium, photo_urls, created_at,
    description, engine, owners_count
  from public.vehicles
  where status = 'disponivel';
