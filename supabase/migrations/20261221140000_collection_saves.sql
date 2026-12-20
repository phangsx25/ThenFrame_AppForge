-- Sprint 3 US12 (Most Loved) and US11 AC5 (save counts for the admin).
-- Saves stay in the visitor's browser; the database only keeps an anonymous
-- count per collection, never who saved it.

create table public.collection_saves (
  collection_id uuid primary key references public.gallery_collections (id) on delete cascade,
  saves integer not null default 0 check (saves >= 0),
  updated_at timestamptz not null default now()
);

alter table public.collection_saves enable row level security;

-- Only the admin reads the table directly (US11 AC5, AC6). Visitors change
-- and read counts through the two functions below.
create policy "Admins read save counts" on public.collection_saves
  for select to authenticated using ((select public.is_admin()));

-- US12 AC1: +1 on save, -1 on unsave, never below 0. Only public
-- collections are counted.
create function public.record_album_save(album_id uuid, saved boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.gallery_collections where id = album_id and visibility = 'public'
  ) then
    return;
  end if;
  if saved then
    insert into public.collection_saves (collection_id, saves) values (album_id, 1)
    on conflict (collection_id) do update
      set saves = public.collection_saves.saves + 1, updated_at = now();
  else
    update public.collection_saves
      set saves = greatest(saves - 1, 0), updated_at = now()
      where collection_id = album_id;
  end if;
end;
$$;

-- US12 AC3: up to 6 public collections with the most saves, highest first.
create function public.most_loved_collections()
returns table (collection_id uuid, saves integer)
language sql
stable
security definer
set search_path = ''
as $$
  select s.collection_id, s.saves
  from public.collection_saves s
  join public.gallery_collections c on c.id = s.collection_id and c.visibility = 'public'
  where s.saves > 0
  order by s.saves desc, c.published_at desc nulls last
  limit 6;
$$;

revoke execute on function public.record_album_save(uuid, boolean) from public;
revoke execute on function public.most_loved_collections() from public;
grant execute on function public.record_album_save(uuid, boolean) to anon, authenticated;
grant execute on function public.most_loved_collections() to anon, authenticated;
