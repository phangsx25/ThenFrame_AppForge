-- Sprint 4: Booking page changes (US13 and the payment enhancement).
-- Only adds columns, so the current website keeps working before and after.
--   price_note: the studio's own note on the agreed price (a discount, an
--   add-on agreed on WhatsApp). Only the admin can read enquiries, and the
--   note is never put in a message to the couple.
--   confirmation_sent_at / reminder_sent_at: when the admin last opened the
--   confirmation or reminder message in WhatsApp for this booking.

alter table public.enquiries
  add column price_note text check (price_note is null or char_length(price_note) <= 300),
  add column confirmation_sent_at timestamptz,
  add column reminder_sent_at timestamptz;
