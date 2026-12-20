-- Example reviews shown while the studio has no real ones. They are clearly
-- marked as examples on the website, do not count towards the average
-- rating, and the admin can hide them like any other review.

alter table public.reviews add column is_example boolean not null default false;

insert into public.reviews (display_name, rating, comment, show_public, is_example) values
  ('Example couple', 5, 'The team was calm and kind all day, and every tradition was captured beautifully.', true, true),
  ('Example couple', 5, 'We received our photos on time and they felt just like the day itself.', true, true),
  ('Example couple', 4, 'Easy to book on WhatsApp and very patient with our families.', true, true);
