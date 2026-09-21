-- supabase/migrations/0003_marketplace.sql
alter table customers add column user_id uuid references auth.users(id);
alter table staff add column bio text;

create index on customers (user_id);

-- Customer self-service RLS: a customer reads/updates only their own
-- business-scoped customer rows (one per business they've used), and reads
-- only bookings that belong to a customer row they own.
create policy "customers read own rows" on customers
  for select using (user_id = auth.uid());
create policy "customers update own rows" on customers
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "customers read own bookings" on bookings
  for select using (
    exists (select 1 from customers c where c.id = customer_id and c.user_id = auth.uid())
  );
