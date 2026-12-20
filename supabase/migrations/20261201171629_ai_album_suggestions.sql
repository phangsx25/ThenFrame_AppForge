-- Sprint 3 (US10, US11): AI album suggestions and the AI usage log.

-- Style tags (chosen from a fixed list in the app) and a chosen cover photo.
alter table public.gallery_collections
  add column style_tags text[] not null default '{}'
    check (cardinality(style_tags) <= 20),
  add column cover_photo_id uuid references public.gallery_photos (id) on delete set null;

-- Alt text for each photo, for screen readers and search engines.
alter table public.gallery_photos
  add column alt_text text not null default '' check (char_length(alt_text) <= 300);

-- The cover must be a photo from the same album.
create or replace function public.check_collection_cover()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.cover_photo_id is not null and not exists (
    select 1 from public.gallery_photos p
    where p.id = new.cover_photo_id and p.collection_id = new.id
  ) then
    raise exception 'Cover photo must belong to this album';
  end if;
  return new;
end $$;

create trigger check_collection_cover
  before insert or update of cover_photo_id on public.gallery_collections
  for each row execute function public.check_collection_cover();

-- Every AI request (album suggestions and assistant chats), kept as AI usage
-- evidence. Rows are written by the Edge Functions with the service role.
create table public.ai_runs (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('album', 'chat')),
  collection_id uuid references public.gallery_collections (id) on delete set null,
  model text not null,
  request_summary text not null default '' check (char_length(request_summary) <= 2000),
  suggestion jsonb not null default '{}',
  accepted boolean,
  error text,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);

create index ai_runs_created_at_idx on public.ai_runs (created_at desc);

alter table public.ai_runs enable row level security;

-- Only the admin can read the log and mark a suggestion as accepted.
create policy "Admins read AI runs" on public.ai_runs
  for select to authenticated using ((select public.is_admin()));
create policy "Admins update AI runs" on public.ai_runs
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
