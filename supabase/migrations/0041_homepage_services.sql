-- Homepage selection is independent from publication and service groups.
-- Existing and new services are unselected until an editor chooses them.
alter table public.services
  add column show_on_home boolean not null default false;

comment on column public.services.show_on_home is
  'Show on homepage when published and not archived. Does not affect /services or navigation.';
