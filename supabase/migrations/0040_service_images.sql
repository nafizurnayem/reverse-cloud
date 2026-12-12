-- Separate service artwork from icons/logos. Existing rows retain legacy artwork.
alter table public.services add column image_url text;
comment on column public.services.image_url is 'Public R2 URL of admin-uploaded service artwork; null uses legacy slug artwork.';
