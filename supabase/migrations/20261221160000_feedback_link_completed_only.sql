-- US11: feedback links can only be created for completed bookings.
create or replace function public.admin_create_feedback_link(p_enquiry uuid)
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
      and status = 'completed'
      and feedback_used_at is null;
  if not found then
    raise exception 'This booking has already left a review or is not completed yet.';
  end if;
  return v_token;
end;
$$;
