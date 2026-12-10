-- Sprint 2 (US07): Malay wedding heritage guide. Visitors read published
-- sections without logging in; only admins add, edit and publish. A section
-- can only be published once it names its source and who checked it (AC7).

create table public.heritage_sections (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('Before the wedding', 'The ceremony', 'The celebration', 'Attire')),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  summary text not null check (char_length(btrim(summary)) between 1 and 300),
  body text not null default '' check (char_length(body) <= 3000),
  image_url text check (image_url is null or image_url ~ '^https://'),
  sort_order integer not null default 0,
  source text not null default '' check (char_length(source) <= 500),
  published boolean not null default false,
  reviewed_by text check (reviewed_by is null or char_length(btrim(reviewed_by)) between 1 and 120),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint heritage_published_needs_review check (
    not published or (btrim(source) <> '' and reviewed_by is not null and reviewed_at is not null)
  )
);

create index heritage_sections_order_idx on public.heritage_sections (category, sort_order);

alter table public.heritage_sections enable row level security;

create policy "Anyone reads published heritage" on public.heritage_sections
  for select to anon, authenticated using (published);
create policy "Admins read all heritage" on public.heritage_sections
  for select to authenticated using ((select public.is_admin()));
create policy "Admins add heritage" on public.heritage_sections
  for insert to authenticated with check ((select public.is_admin()));
create policy "Admins update heritage" on public.heritage_sections
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins delete heritage" on public.heritage_sections
  for delete to authenticated using ((select public.is_admin()));

create or replace function public.touch_heritage_section()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger touch_heritage_section before update on public.heritage_sections
  for each row execute function public.touch_heritage_section();

-- No content is added here: the team writes and checks each section (tasks
-- #91–#95) and an admin publishes it.
