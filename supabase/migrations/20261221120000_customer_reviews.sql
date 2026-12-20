-- Sprint 3 US10 (customer reviews) and US11 (admin hides reviews).
-- Couples submit a review without an account and choose whether it is shown
-- on the website. Visitors only read public reviews the admin has not
-- hidden; the admin reads every review and can hide or unhide it.

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  display_name text not null check (char_length(btrim(display_name)) between 1 and 60),
  rating smallint not null check (rating between 1 and 5),
  comment text not null check (char_length(btrim(comment)) between 1 and 500),
  show_public boolean not null default false,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);

create index reviews_created_at_idx on public.reviews (created_at desc);

alter table public.reviews enable row level security;

create policy "Anyone reads public reviews" on public.reviews
  for select to anon, authenticated using (show_public and not hidden);
create policy "Admins read all reviews" on public.reviews
  for select to authenticated using ((select public.is_admin()));
create policy "Anyone submits a review" on public.reviews
  for insert to anon, authenticated with check (not hidden);
create policy "Admins update reviews" on public.reviews
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- New reviews always start visible-as-chosen with the server's time, and the
-- whole site takes at most 20 reviews an hour to slow down spam.
create function public.prepare_review() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.reviews where created_at > now() - interval '1 hour') >= 20 then
    raise exception 'Too many reviews right now. Please try again later.';
  end if;
  new.display_name := btrim(new.display_name);
  new.comment := btrim(new.comment);
  new.hidden := false;
  new.created_at := now();
  return new;
end;
$$;

create trigger reviews_prepare before insert on public.reviews
  for each row execute function public.prepare_review();

-- The admin may only change whether a review is hidden.
create function public.keep_review_text() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.display_name := old.display_name;
  new.rating := old.rating;
  new.comment := old.comment;
  new.show_public := old.show_public;
  new.created_at := old.created_at;
  return new;
end;
$$;

create trigger reviews_keep_text before update on public.reviews
  for each row execute function public.keep_review_text();

revoke delete on public.reviews from anon, authenticated;
