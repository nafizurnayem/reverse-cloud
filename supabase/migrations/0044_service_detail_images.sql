-- Detail-page gallery is independent of the service listing image.
alter table public.services
  add column detail_image_urls jsonb not null default '[]'::jsonb;

alter table public.services
  add constraint services_detail_image_urls_array
  check (jsonb_typeof(detail_image_urls) = 'array');
