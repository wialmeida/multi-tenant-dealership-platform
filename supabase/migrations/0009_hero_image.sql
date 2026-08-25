-- WAP Motors — foto real da fachada/showroom pra hero section da Home do site
-- público, no lugar do gradiente escuro liso usado como placeholder.

alter table public.tenants add column if not exists hero_image_url text;
