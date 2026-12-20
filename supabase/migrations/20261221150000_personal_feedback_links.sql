-- Sprint 3 US10/US11: personal feedback links. Each booking gets its own
-- random link code when the admin sends it. The link works once and expires
-- 30 days after it was sent. Reviews can only be submitted with a valid code.

alter table public.enquiries
  add column feedback_token uuid,
  add column feedback_sent_at timestamptz,
  add column feedback_used_at timestamptz;

create unique index enquiries_feedback_token_idx on public.enquiries (feedback_token)
  where feedback_token is not null;

alter table public.reviews
  add column enquiry_id uuid references public.enquiries (id) on delete set null;

create unique index reviews_enquiry_idx on public.reviews (enquiry_id)
  where enquiry_id is not null;

-- Reviews are now only added through submit_review below.
revoke insert on public.reviews from anon, authenticated;

-- The admin creates (or renews) a booking's link. A new link replaces the
-- old one and is valid for another 30 days.
create function public.admin_create_feedback_link(p_enquiry uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_token uuid := gen_random_uuid();
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Only the studio admin can send feedback links.';
  end if;
  update public.enquiries
    set feedback_token = v_token, feedback_sent_at = now()
    where id = p_enquiry
      and status in ('booked', 'completed')
      and feedback_used_at is null;
  if not found then
    raise exception 'This booking has already left a review or is not booked yet.';
  end if;
  return v_token;
end;
$$;

-- What the review form shows for a link: valid, used, expired or invalid.
create function public.feedback_link_status(p_token uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select case
      when e.feedback_used_at is not null then 'used'
      when e.feedback_sent_at < now() - interval '30 days' then 'expired'
      else 'valid'
    end
    from public.enquiries e
    where e.feedback_token = p_token
  ), 'invalid');
$$;

create function public.submit_review(
  p_token uuid,
  p_display_name text,
  p_rating integer,
  p_comment text,
  p_show_public boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_enquiry public.enquiries%rowtype;
begin
  select * into v_enquiry from public.enquiries
    where feedback_token = p_token
    for update;
  if not found then
    raise exception 'This feedback link is not valid.';
  end if;
  if v_enquiry.feedback_used_at is not null then
    raise exception 'A review has already been sent with this link.';
  end if;
  if v_enquiry.feedback_sent_at < now() - interval '30 days' then
    raise exception 'This feedback link has expired. Please contact the studio.';
  end if;
  insert into public.reviews (display_name, rating, comment, show_public, enquiry_id)
    values (p_display_name, p_rating, p_comment, coalesce(p_show_public, false), v_enquiry.id);
  update public.enquiries set feedback_used_at = now() where id = v_enquiry.id;
end;
$$;

revoke execute on function public.admin_create_feedback_link(uuid) from public;
revoke execute on function public.feedback_link_status(uuid) from public;
revoke execute on function public.submit_review(uuid, text, integer, text, boolean) from public;
grant execute on function public.admin_create_feedback_link(uuid) to authenticated;
grant execute on function public.feedback_link_status(uuid) to anon, authenticated;
grant execute on function public.submit_review(uuid, text, integer, text, boolean) to anon, authenticated;
