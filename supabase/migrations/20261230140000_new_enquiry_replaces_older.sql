-- Sprint 4: a new enquiry replaces an older one from the same phone number.
--   - When a customer sends the form again, any of their enquiries that are
--     still New (the studio has not booked or declined them) are deleted and
--     the new one is kept. Booked, completed and declined enquiries are never
--     touched, so a couple's earlier booking stays.
--   - Phone numbers are compared in one format: digits only, a Malaysian
--     012-... number counted the same as +60 12-....
--   - The flood guard (at most 3 sends from one number in 10 minutes) now
--     counts sends in enquiry_attempts, because the replaced enquiries are gone.
--   - Nothing is deleted on a timer: an enquiry stays New until the studio
--     acts on it or the same customer sends a new one.

create or replace function public.phone_key(p_phone text)
returns text
language sql immutable set search_path = '' as $$
  select case when d like '0%' then '6' || d else d end
  from (select regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g') as d) as digits;
$$;

-- One row per form send, kept for a day, used only by the flood guard.
create table public.enquiry_attempts (
  id bigint generated always as identity primary key,
  phone_key text not null,
  created_at timestamptz not null default now()
);
create index enquiry_attempts_phone_idx on public.enquiry_attempts (phone_key, created_at desc);
alter table public.enquiry_attempts enable row level security;
-- No policies: only submit_enquiry (security definer) reads or writes it.

create or replace function public.submit_enquiry(
  p_name text, p_phone text, p_email text, p_event_type text, p_event_dates text,
  p_venue text, p_heard_from text, p_message text, p_reference_albums uuid[],
  p_service_type text, p_packages text[] default '{}', p_add_ons text[] default '{}',
  p_estimated_total numeric default null
) returns text
language plpgsql security definer set search_path = '' as $$
declare
  albums uuid[];
  ref text;
  key text := public.phone_key(p_phone);
begin
  -- Basic flood guard: at most 3 enquiries from one phone number per 10 minutes.
  if (select count(*) from public.enquiry_attempts a
      where a.phone_key = key and a.created_at > now() - interval '10 minutes') >= 3 then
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

  delete from public.enquiry_attempts where created_at < now() - interval '1 day';
  insert into public.enquiry_attempts (phone_key) values (key);

  -- The latest enquiry from this number replaces its older New ones.
  delete from public.enquiries e where e.status = 'new' and public.phone_key(e.phone) = key;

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
revoke all on function public.phone_key(text) from public;
