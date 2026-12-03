-- Organize the requested service sections into four named product areas.
-- Existing hardware groups and unrelated services are preserved.
with desired_groups(slug, name_en, name_bn, sort_order) as (
  values
    ('product-engineering', 'Product Engineering', 'প্রোডাক্ট ইঞ্জিনিয়ারিং', 0),
    ('ai-data-systems', 'AI & Data Systems', 'এআই ও ডেটা সিস্টেমস', 1),
    ('product-design', 'Product Design', 'প্রোডাক্ট ডিজাইন', 2),
    ('growth-marketing', 'Growth & Marketing', 'গ্রোথ ও মার্কেটিং', 3)
)
insert into public.service_groups (slug, name_en, name_bn, category, sort_order, is_active)
select slug, name_en, name_bn, 'software', sort_order, true
from desired_groups
on conflict (slug) do update
set name_en = excluded.name_en,
    name_bn = excluded.name_bn,
    category = excluded.category,
    sort_order = excluded.sort_order,
    is_active = true;

-- Remove obsolete software groups after adding the replacements.
delete from public.service_groups
where category = 'software'
  and slug not in ('product-engineering', 'ai-data-systems', 'product-design', 'growth-marketing');

with desired_members(group_slug, service_slug, sort_order) as (
  values
    ('product-engineering', 'saas-development', 0),
    ('product-engineering', 'software-development', 1),
    ('ai-data-systems', 'system-management', 0),
    ('ai-data-systems', 'dbm', 1),
    ('ai-data-systems', 'ai-chatbots-agents', 2),
    ('ai-data-systems', 'ai-automation', 3),
    ('ai-data-systems', 'system-architecture-design', 4),
    ('product-design', 'ui-ux-design', 0),
    ('growth-marketing', 'marketing', 0)
)
insert into public.service_group_members (group_id, service_id, sort_order)
select g.id, s.id, dm.sort_order
from desired_members dm
join public.service_groups g on g.slug = dm.group_slug
join public.services s on s.slug = dm.service_slug
where s.is_published = true
  and s.archived_at is null
  and s.category = 'software'
on conflict (service_id) do update
set group_id = excluded.group_id,
    sort_order = excluded.sort_order;

-- Keep each new group's member order aligned with the requested lists.
update public.service_group_members m
set sort_order = dm.sort_order
from public.service_groups g,
     public.services s,
     (values
       ('product-engineering', 'saas-development', 0),
       ('product-engineering', 'software-development', 1),
       ('ai-data-systems', 'system-management', 0),
       ('ai-data-systems', 'dbm', 1),
       ('ai-data-systems', 'ai-chatbots-agents', 2),
       ('ai-data-systems', 'ai-automation', 3),
       ('ai-data-systems', 'system-architecture-design', 4),
       ('product-design', 'ui-ux-design', 0),
       ('growth-marketing', 'marketing', 0)
     ) as dm(group_slug, service_slug, sort_order)
where g.slug = dm.group_slug
  and s.slug = dm.service_slug
  and m.group_id = g.id
  and m.service_id = s.id;
