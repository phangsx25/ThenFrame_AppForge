-- Sprint 2 (US05, US06): guest booking enquiries tracked from enquiry to delivery.
-- A new table so the earlier account-based booking tables stay untouched.
-- Flow: new -> booked -> completed, or new -> declined.

create sequence if not exists public.enquiry_reference_seq;

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique
    default 'TF-' || lpad(nextval('public.enquiry_reference_seq')::text, 4, '0'),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  phone text not null check (
    phone ~ '^[+()0-9[:space:].-]{7,30}$'
    and char_length(regexp_replace(phone, '[^0-9]', '', 'g')) >= 7
  ),
  email text not null check (
    char_length(email) <= 254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  ),
  event_type text not null check (char_length(btrim(event_type)) between 1 and 80),
  event_dates text not null check (char_length(btrim(event_dates)) between 1 and 200),
  venue text not null check (char_length(btrim(venue)) between 1 and 200),
  heard_from text not null check (char_length(btrim(heard_from)) between 1 and 80),
  message text not null default '' check (char_length(message) <= 2000),
  reference_albums uuid[] not null default '{}'
    check (cardinality(reference_albums) <= 20),
  status text not null default 'new'
    check (status in ('new', 'booked', 'completed', 'declined')),
  shoot_date date,
  booking_notes text not null default '' check (char_length(booking_notes) <= 1000),
  drive_link text check (drive_link is null or drive_link ~ '^https://'),
  delivered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- A booking needs a shoot date; a completed booking needs its delivery link.
  check (status not in ('booked', 'completed') or shoot_date is not null),
  check (status <> 'completed' or (drive_link is not null and delivered_at is not null))
);

create index enquiries_created_at_idx on public.enquiries (created_at desc);
create index enquiries_shoot_date_idx on public.enquiries (shoot_date) where status in ('booked', 'completed');

alter table public.enquiries enable row level security;

-- Only the studio admin can read and update enquiries. Visitors never read them.
create policy "Admins read enquiries" on public.enquiries
  for select to authenticated using ((select public.is_admin()));
create policy "Admins update enquiries" on public.enquiries
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create or replace function public.touch_enquiry()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  -- Visitors' details and the reference never change after submission.
  if new.reference <> old.reference or new.created_at <> old.created_at then
    raise exception 'Enquiry reference cannot change';
  end if;
  if new.status = 'completed' and old.status <> 'completed' then
    new.delivered_at := coalesce(new.delivered_at, now());
  end if;
  return new;
end $$;

create trigger touch_enquiry before update on public.enquiries
  for each row execute function public.touch_enquiry();

-- Guests submit through this function only: it validates input, keeps only
-- public reference albums, always starts at 'new', and returns the reference.
create or replace function public.submit_enquiry(
  p_name text, p_phone text, p_email text, p_event_type text, p_event_dates text,
  p_venue text, p_heard_from text, p_message text, p_reference_albums uuid[]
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
  select coalesce(array_agg(c.id), '{}') into albums
  from public.gallery_collections c
  where c.id = any(coalesce(p_reference_albums, '{}')) and c.visibility = 'public';
  if cardinality(albums) > 20 then
    raise exception 'Choose at most 20 reference albums.';
  end if;
  insert into public.enquiries (name, phone, email, event_type, event_dates, venue, heard_from, message, reference_albums)
  values (btrim(p_name), btrim(p_phone), lower(btrim(p_email)), btrim(p_event_type), btrim(p_event_dates),
          btrim(p_venue), btrim(p_heard_from), coalesce(p_message, ''), albums)
  returning reference into ref;
  return ref;
end $$;

revoke all on function public.submit_enquiry(text, text, text, text, text, text, text, text, uuid[]) from public;
grant execute on function public.submit_enquiry(text, text, text, text, text, text, text, text, uuid[]) to anon, authenticated;
