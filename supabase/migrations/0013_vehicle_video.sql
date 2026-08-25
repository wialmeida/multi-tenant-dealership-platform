-- WAP Motors — vídeo do carro (upload direto ou link do YouTube). Uma coluna
-- só: o tipo (YouTube vs. upload) é detectado pelo padrão da própria URL (ver
-- src/lib/video.ts), não precisa de coluna própria — evita duas fontes de
-- verdade pra uma informação derivável.

alter table public.vehicles add column if not exists video_url text;

create or replace view public.public_vehicles as
  select
    id, tenant_id, title, brand, category, year, km, doors, color, gear, fuel,
    table_price, options, premium, photo_urls, created_at,
    description, engine, owners_count, video_url
  from public.vehicles
  where status = 'disponivel';

-- Storage: vídeos dos veículos, bucket separado de vehicle-photos — perfil de
-- tamanho bem diferente, limite de 50MB reforçado aqui (não só no client).
insert into storage.buckets (id, name, public, file_size_limit)
values ('vehicle-videos', 'vehicle-videos', true, 52428800)
on conflict (id) do nothing;

create policy "vehicle-videos: public can read"
  on storage.objects for select
  using (bucket_id = 'vehicle-videos');

create policy "vehicle-videos: tenant members can upload"
  on storage.objects for insert
  with check (
    bucket_id = 'vehicle-videos'
    and (storage.foldername(name))[1]::uuid in (select public.auth_tenant_ids())
  );

create policy "vehicle-videos: tenant members can update"
  on storage.objects for update
  using (
    bucket_id = 'vehicle-videos'
    and (storage.foldername(name))[1]::uuid in (select public.auth_tenant_ids())
  );

create policy "vehicle-videos: tenant members can delete"
  on storage.objects for delete
  using (
    bucket_id = 'vehicle-videos'
    and (storage.foldername(name))[1]::uuid in (select public.auth_tenant_ids())
  );
