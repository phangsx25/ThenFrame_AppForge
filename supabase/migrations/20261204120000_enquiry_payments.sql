-- Sprint 2 (US06): simple payment record for each booking. The studio still
-- takes payment outside the website; the admin types in the total price, the
-- deposit received and whether the booking is unpaid, part paid or fully paid.

alter table public.enquiries
  add column total_price numeric(10, 2) check (total_price is null or total_price >= 0),
  add column deposit_paid numeric(10, 2) not null default 0 check (deposit_paid >= 0),
  add column payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'deposit', 'paid')),
  add constraint enquiries_deposit_within_total
    check (total_price is null or deposit_paid <= total_price),
  -- "Deposit paid" and "Fully paid" only make sense once a price is set.
  add constraint enquiries_payment_needs_price
    check (payment_status = 'unpaid' or total_price is not null);
