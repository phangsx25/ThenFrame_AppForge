-- Sprint 2 (US05, refinement 4 Dec 2026): customers choose the service they
-- need and, optionally, a package and add-ons from the studio's package page.
-- Earlier enquiries have no service type, so the column allows null;
-- submit_enquiry requires it for every new enquiry. Package and add-on names
-- are kept as text with their price, plus the estimated total; the studio
-- confirms the final price.

alter table public.enquiries
  add column service_type text
    check (service_type in ('Photography', 'Videography', 'Combo Photo & Video')),
  add column packages text[] not null default '{}' check (cardinality(packages) <= 2),
  add column add_ons text[] not null default '{}' check (cardinality(add_ons) <= 10),
  add column estimated_total numeric(10, 2)
    check (estimated_total is null or estimated_total between 0 and 100000);

drop function public.submit_enquiry(text, text, text, text, text, text, text, text, uuid[]);

create function public.submit_enquiry(
  p_name text, p_phone text, p_email text, p_event_type text, p_event_dates text,
  p_venue text, p_heard_from text, p_message text, p_reference_albums uuid[],
  p_service_type text, p_packages text[] default '{}', p_add_ons text[] default '{}',
  p_estimated_total numeric default null
) returns text
language plpgsql security definer set search_path = '' as $$
declare
  albums uuid[];
  ref text;
begin
  -- Basic flood guard: at most 3 enquiries from one phone number per 10 minutes.
  if (select count(*) from public.enquiries
      where regexp_replace(phone, '[^0-9]', '', 'g') = regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g')
        and created_at > now() - interval '10 minutes') >= 3 then
    raise exception 'Too many enquiries. Please message the studio on WhatsApp.';
  end if;
  if coalesce(p_service_type, '') not in ('Photography', 'Videography', 'Combo Photo & Video') then
    raise exception 'Choose the service you need.';
  end if;
  if exists (select 1 from unnest(coalesce(p_packages, '{}') || coalesce(p_add_ons, '{}')) as item
             where char_length(item) > 120) then
    raise exception 'Package details are too long.';
  end if;
  select coalesce(array_agg(c.id), '{}') into albums
  from public.gallery_collections c
  where c.id = any(coalesce(p_reference_albums, '{}')) and c.visibility = 'public';
  if cardinality(albums) > 20 then
    raise exception 'Choose at most 20 reference albums.';
  end if;
  insert into public.enquiries (name, phone, email, service_type, event_type, event_dates, venue, heard_from, message,
                                reference_albums, packages, add_ons, estimated_total)
  values (btrim(p_name), btrim(p_phone), lower(btrim(p_email)), p_service_type, btrim(p_event_type), btrim(p_event_dates),
          btrim(p_venue), btrim(p_heard_from), coalesce(p_message, ''), albums,
          coalesce(p_packages, '{}'), coalesce(p_add_ons, '{}'), p_estimated_total)
  returning reference into ref;
  return ref;
end $$;

revoke all on function public.submit_enquiry(text, text, text, text, text, text, text, text, uuid[], text, text[], text[], numeric) from public;
grant execute on function public.submit_enquiry(text, text, text, text, text, text, text, text, uuid[], text, text[], text[], numeric) to anon, authenticated;
