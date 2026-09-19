-- supabase/migrations/0002_rls.sql
alter table businesses enable row level security;
alter table staff enable row level security;
alter table services enable row level security;
alter table service_staff enable row level security;
alter table service_addons enable row level security;
alter table customers enable row level security;
alter table bookings enable row level security;
alter table booking_addons enable row level security;
alter table notifications_log enable row level security;

-- helper: is the current user staff/owner of a given business?
create or replace function is_business_member(target_business_id uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from businesses b where b.id = target_business_id and b.owner_user_id = auth.uid()
    union
    select 1 from staff s where s.business_id = target_business_id and s.user_id = auth.uid()
  );
$$;

create policy "owner reads own business" on businesses
  for select using (owner_user_id = auth.uid());
create policy "owner updates own business" on businesses
  for update using (owner_user_id = auth.uid());
create policy "owner inserts own business" on businesses
  for insert with check (owner_user_id = auth.uid());

create policy "members read business staff" on staff
  for select using (is_business_member(business_id));
create policy "members write business staff" on staff
  for all using (is_business_member(business_id)) with check (is_business_member(business_id));

create policy "members read business services" on services
  for select using (is_business_member(business_id));
create policy "members write business services" on services
  for all using (is_business_member(business_id)) with check (is_business_member(business_id));

create policy "members read business customers" on customers
  for select using (is_business_member(business_id));
create policy "members write business customers" on customers
  for all using (is_business_member(business_id)) with check (is_business_member(business_id));

create policy "members read business bookings" on bookings
  for select using (is_business_member(business_id));
create policy "members write business bookings" on bookings
  for all using (is_business_member(business_id)) with check (is_business_member(business_id));

create policy "members read notifications" on notifications_log
  for select using (
    exists (select 1 from bookings bk where bk.id = booking_id and is_business_member(bk.business_id))
  );

-- Note: `service_staff`, `service_addons`, `booking_addons` have RLS enabled above but
-- no policies yet (default-deny). The public booking flow (Tasks 13-14) never uses the
-- browser/anon client for writes to these tables — it goes through createAdminClient()
-- server-side with explicit ID checks in code, so RLS does not block guest bookings.
-- Matching member policies for these three tables, following the same is_business_member
-- pattern via their parent's business_id join, are added in Task 22.
