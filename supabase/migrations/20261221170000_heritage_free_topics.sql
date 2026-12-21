-- US08: the admin can type any heritage topic (not only the four fixed ones).
-- Topics and titles are shown in title case, so the four existing topics are
-- renamed to match.
alter table public.heritage_sections drop constraint heritage_sections_category_check;
alter table public.heritage_sections add constraint heritage_sections_category_check
  check (char_length(btrim(category)) between 1 and 60);

update public.heritage_sections set category = case category
  when 'Before the wedding' then 'Before The Wedding'
  when 'The ceremony' then 'The Ceremony'
  when 'The celebration' then 'The Celebration'
  else category end;

update public.gallery_collections set title = 'Testing' where title = 'testing';
