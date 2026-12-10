-- Customers cannot pick a date the studio has already booked.
-- booked_dates() lets the contact form show which dates are taken without
-- exposing any enquiry details; the trigger refuses a new enquiry on a
-- booked date even if the form check is skipped.

create or replace function public.booked_dates()
returns table (day date)
language sql
stable
security definer
set search_path = ''
as $$
  select distinct e.shoot_date
  from public.enquiries e
  where e.status in ('booked', 'completed')
    and e.shoot_date >= current_date
  order by 1;
$$;

revoke all on function public.booked_dates() from public;
grant execute on function public.booked_dates() to anon, authenticated;

create or replace function public.refuse_booked_date()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.event_dates ~ '^\d{4}-\d{2}-\d{2}$' and exists (
    select 1 from public.enquiries e
    where e.status in ('booked', 'completed')
      and e.shoot_date = new.event_dates::date
  ) then
    raise exception 'This date is already booked. Please choose another date.'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger enquiries_refuse_booked_date
  before insert on public.enquiries
  for each row execute function public.refuse_booked_date();
