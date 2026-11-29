-- 0038_service_categories
-- Adds 'category' column to services and service_groups to partition into Software vs Hardware.

alter table public.services
  add column if not exists category text not null default 'software'
  check (category in ('software', 'hardware'));

create index if not exists services_category_idx on public.services (category);

alter table public.service_groups
  add column if not exists category text not null default 'software'
  check (category in ('software', 'hardware'));

create index if not exists service_groups_category_idx on public.service_groups (category);

-- Ensure pcb and any hardware services or groups are categorized as hardware
update public.services
  set category = 'hardware'
  where slug = 'pcb' or name_en ilike '%pcb%' or name_en ilike '%hardware%';

update public.service_groups
  set category = 'hardware'
  where slug = 'pcb' or name_en ilike '%5%' or name_en ilike '%hardware%';
