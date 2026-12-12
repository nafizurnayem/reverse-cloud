-- Save the displayed selection atomically; leave newly added, unseen services alone.
create function public.set_homepage_services(p_listed_ids uuid[], p_selected_ids uuid[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not app.has_permission('content.manage') then
    raise insufficient_privilege using message = 'Content management permission required';
  end if;
  if p_listed_ids is null or p_selected_ids is null
     or array_position(p_listed_ids, null) is not null
     or array_position(p_selected_ids, null) is not null
     or not (p_selected_ids <@ p_listed_ids) then
    raise invalid_parameter_value using message = 'Invalid service selection';
  end if;
  if (select count(*) from public.services where id = any(p_listed_ids))
     <> (select count(distinct id) from unnest(p_listed_ids) as t(id)) then
    raise invalid_parameter_value using message = 'Service list changed; reload before saving';
  end if;
  update public.services
    set show_on_home = (id = any(p_selected_ids))
    where id = any(p_listed_ids)
      and show_on_home is distinct from (id = any(p_selected_ids));
end;
$$;

revoke all on function public.set_homepage_services(uuid[], uuid[]) from public, anon;
grant execute on function public.set_homepage_services(uuid[], uuid[]) to authenticated;
