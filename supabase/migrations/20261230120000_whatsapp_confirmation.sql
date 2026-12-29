-- Sprint 4 defect fix: an enquiry was saved as "new" as soon as the visitor
-- pressed "Send on WhatsApp", even if they never pressed send in WhatsApp.
--
-- Now a submitted enquiry waits as 'pending' ("Waiting for WhatsApp") until
--   1. the visitor taps "I've sent it on WhatsApp" (confirm_enquiry_sent), or
--   2. the admin sees the message in WhatsApp and marks it received (pending -> new).
-- Rules:
--   - Phone numbers are compared in one format (012-345 6789 = +60 12-345 6789).
--   - A new enquiry replaces an older pending one from the same number (latest kept).
--     Enquiries already new, booked, completed or declined are never removed.
--   - At most 3 enquiries a day from one number.
--   - Pending enquiries do not hold a date and are deleted, with the visitor's
--     details, 48 hours after they were sent if nobody confirmed them.

-- One format for phone numbers: digits only, Malaysian 0xx written as 60xx.
create or replace function public.phone_key(p_phone text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when d like '0%' then '6' || d
    else d
  end
  from (select regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g') as d) as digits;
$$;

alter table public.enquiries
  add column phone_key text generated always as (public.phone_key(phone)) stored,
  add column customer_confirmed_at timestamptz;

create index enquiries_phone_key_idx on public.enquiries (phone_key);

alter table public.enquiries drop constraint if exists enquiries_status_check;
alter table public.enquiries
  add constraint enquiries_status_check
    check (status in ('pending', 'new', 'booked', 'completed', 'declined'));
alter table public.enquiries alter column status set default 'pending';

-- Every submission, kept for one day, so the daily limit still counts
-- enquiries that a newer one replaced.
create table public.enquiry_attempts (
  id bigint generated always as identity primary key,
  phone_key text not null,
  created_at timestamptz not null default now()
);
create index enquiry_attempts_phone_idx on public.enquiry_attempts (phone_key, created_at desc);
alter table public.enquiry_attempts enable row level security;
-- No policies: only the security-definer functions below read or write it.

-- Removes pending enquiries nobody confirmed within 48 hours, and old attempts.
create or replace function public.expire_pending_enquiries()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  removed integer;
begin
  delete from public.enquiries
  where status = 'pending' and created_at < now() - interval '48 hours';
  get diagnostics removed = row_count;
  delete from public.enquiry_attempts where created_at < now() - interval '1 day';
  return removed;
end $$;

revoke all on function public.expire_pending_enquiries() from public;
grant execute on function public.expire_pending_enquiries() to anon, authenticated;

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
  perform public.expire_pending_enquiries();
  if (select count(*) from public.enquiry_attempts a
      where a.phone_key = key and a.created_at > now() - interval '1 day') >= 3 then
    raise exception 'Too many enquiries from this number today. Please message the studio on WhatsApp.';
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
  insert into public.enquiry_attempts (phone_key) values (key);
  -- The latest enquiry from this number replaces any it sent before that
  -- was never confirmed.
  delete from public.enquiries e where e.phone_key = key and e.status = 'pending';
  insert into public.enquiries (name, phone, email, service_type, event_type, event_dates, venue, heard_from, message,
                                reference_albums, packages, add_ons, estimated_total, status)
  values (btrim(p_name), btrim(p_phone), lower(btrim(p_email)), p_service_type, btrim(p_event_type), btrim(p_event_dates),
          btrim(p_venue), btrim(p_heard_from), coalesce(p_message, ''), albums,
          coalesce(p_packages, '{}'), coalesce(p_add_ons, '{}'), p_estimated_total, 'pending')
  returning reference into ref;
  return ref;
end $$;

revoke all on function public.submit_enquiry(text, text, text, text, text, text, text, text, uuid[], text, text[], text[], numeric) from public;
grant execute on function public.submit_enquiry(text, text, text, text, text, text, text, text, uuid[], text, text[], text[], numeric) to anon, authenticated;

-- The visitor taps "I've sent it on WhatsApp". The reference and the same
-- phone number must match, so nobody can confirm someone else's enquiry.
create or replace function public.confirm_enquiry_sent(p_reference text, p_phone text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.enquiries
  set status = 'new', customer_confirmed_at = now()
  where reference = p_reference
    and phone_key = public.phone_key(p_phone)
    and status = 'pending'
    and created_at > now() - interval '48 hours';
  return found;
end $$;

revoke all on function public.confirm_enquiry_sent(text, text) from public;
grant execute on function public.confirm_enquiry_sent(text, text) to anon, authenticated;
