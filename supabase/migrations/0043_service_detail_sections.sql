-- Optional per-service content. NULL keeps the existing catalog content until edited.
alter table public.services
  add column deliverables_en jsonb,
  add column deliverables_bn jsonb,
  add column process_en jsonb,
  add column process_bn jsonb;

alter table public.services
  add constraint services_deliverables_en_array check (deliverables_en is null or jsonb_typeof(deliverables_en) = 'array'),
  add constraint services_deliverables_bn_array check (deliverables_bn is null or jsonb_typeof(deliverables_bn) = 'array'),
  add constraint services_process_en_array check (process_en is null or jsonb_typeof(process_en) = 'array'),
  add constraint services_process_bn_array check (process_bn is null or jsonb_typeof(process_bn) = 'array');
