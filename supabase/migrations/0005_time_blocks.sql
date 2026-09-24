-- supabase/migrations/0005_time_blocks.sql
-- Non-booking time the business owns: blocked time, staff breaks, time off.
-- These occupy the schedule and are subtracted from customer-facing availability.

create table time_blocks (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references businesses(id) on delete cascade,
  staff_id uuid references staff(id) on delete cascade,
  kind text not null default 'block' check (kind in ('block','break','time_off')),
  title text,
  start_at timestamptz not null,
  end_at timestamptz not null,
  created_at timestamptz not null default now(),
  check (end_at > start_at)
);

create index on time_blocks (business_id, start_at);
create index on time_blocks (staff_id, start_at);

alter table time_blocks enable row level security;

create policy "members read business time_blocks" on time_blocks
  for select using (is_business_member(business_id));
create policy "members write business time_blocks" on time_blocks
  for all using (is_business_member(business_id)) with check (is_business_member(business_id));
