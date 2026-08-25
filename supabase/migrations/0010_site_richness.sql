-- WAP Motors — campos de conteúdo pro site público ficar mais completo,
-- espelhando o que existe no site de referência (Belloni Motors): horário de
-- funcionamento, redes sociais no rodapé, e galeria de fotos do showroom pra
-- seção "Entre no showroom".

alter table public.tenants add column if not exists hours_weekdays text;
alter table public.tenants add column if not exists hours_saturday text;
alter table public.tenants add column if not exists instagram_url text;
alter table public.tenants add column if not exists facebook_url text;
alter table public.tenants add column if not exists linkedin_url text;
alter table public.tenants add column if not exists google_reviews_url text;
alter table public.tenants add column if not exists gallery_photo_urls text[] not null default '{}';
