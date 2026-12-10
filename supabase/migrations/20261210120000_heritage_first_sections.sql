-- Sprint 2 (US07): the first six heritage sections, written by Munif and
-- moved from his draft page into the heritage_sections table so they show
-- under the topic tabs. Photos are still to come (image_url stays empty).

insert into public.heritage_sections
  (category, title, summary, sort_order, source, published, reviewed_by, reviewed_at)
values
  ('Before the wedding', 'Berinai',
   'A pre-wedding tradition involving the application of henna, often associated with celebration and preparation for the wedding.',
   1, 'Written by Munif (ThenFrame team)', true, 'ThenFrame team', '2026-12-10 00:00:00+08'),
  ('The ceremony', 'Akad Nikah',
   'The marriage solemnisation ceremony in which the marriage contract is formally completed according to Islamic practice.',
   1, 'Written by Munif (ThenFrame team)', true, 'ThenFrame team', '2026-12-10 00:00:00+08'),
  ('The celebration', 'Bersanding',
   'A wedding tradition where the bride and groom sit together on a decorated dais called the pelamin as guests offer their congratulations.',
   1, 'Written by Munif (ThenFrame team)', true, 'ThenFrame team', '2026-12-10 00:00:00+08'),
  ('Attire', 'Songket',
   'A traditional woven textile featuring decorative patterns, often worn during important celebrations and wedding ceremonies.',
   1, 'Written by Munif (ThenFrame team)', true, 'ThenFrame team', '2026-12-10 00:00:00+08'),
  ('Attire', 'Baju Kurung',
   'A traditional Malay outfit commonly worn by women. Its designs and styles vary across regions and occasions.',
   2, 'Written by Munif (ThenFrame team)', true, 'ThenFrame team', '2026-12-10 00:00:00+08'),
  ('Attire', 'Baju Melayu',
   'A traditional outfit worn by Malay men, often paired with a sampin and songkok for wedding ceremonies.',
   3, 'Written by Munif (ThenFrame team)', true, 'ThenFrame team', '2026-12-10 00:00:00+08');
