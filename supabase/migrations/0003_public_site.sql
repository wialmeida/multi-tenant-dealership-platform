-- WAP Motors — Fase 3: libera leitura pública (anon) dos dados de branding do
-- tenant. A tabela tenants só tem campos de marca/contato (sem custo, margem ou
-- qualquer dado sensível), então expor a linha inteira pro visitante do site é seguro.
create policy "tenants: public can read for the storefront"
  on public.tenants for select
  to anon
  using (true);
