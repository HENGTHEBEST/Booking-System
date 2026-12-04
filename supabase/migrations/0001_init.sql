-- supabase/migrations/0001_init.sql
create extension if not exists "uuid-ossp";

create table businesses (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  name text not null,
  industry_template text not null check (industry_template in ('barber','clinic','photographer','consultant')),
  logo_url text,
  timezone text not null default 'UTC',
  opening_hours jsonb not null default '{}'::jsonb,
  booking_policy text,
  cancellation_policy text,
  owner_user_id uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table staff (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references businesses(id) on delete cascade,
  user_id uuid references auth.users(id),
  name text not null,
  role text,
  photo_url text,
  working_hours jsonb not null default '{}'::jsonb,
  breaks jsonb not null default '[]'::jsonb,
  days_off jsonb not null default '[]'::jsonb,
  telegram_chat_id text,
  telegram_invite_token uuid default uuid_generate_v4(),
  created_at timestamptz not null default now()
);

create table services (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null,
  description text,
  price_cents integer not null default 0,
  duration_minutes integer not null,
  buffer_minutes integer not null default 0,
  deposit_cents integer not null default 0,
  is_online boolean not null default false,
  created_at timestamptz not null default now()
);

create table service_staff (
  service_id uuid not null references services(id) on delete cascade,
  staff_id uuid not null references staff(id) on delete cascade,
  primary key (service_id, staff_id)
);

create table service_addons (
  id uuid primary key default uuid_generate_v4(),
  service_id uuid not null references services(id) on delete cascade,
  name text not null,
  price_cents integer not null default 0
);

create table customers (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null,
  email text not null,
  phone text,
  notes text,
  custom_fields jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (business_id, email)
);

create table bookings (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references businesses(id) on delete cascade,
  service_id uuid not null references services(id),
  staff_id uuid not null references staff(id),
  customer_id uuid not null references customers(id),
  start_at timestamptz not null,
  end_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending','confirmed','completed','cancelled','no_show')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','deposit_paid','paid')),
  notes text,
  created_at timestamptz not null default now(),
  unique (staff_id, start_at)
);

create table booking_addons (
  booking_id uuid not null references bookings(id) on delete cascade,
  addon_id uuid not null references service_addons(id),
  primary key (booking_id, addon_id)
);

create table notifications_log (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid not null references bookings(id) on delete cascade,
  channel text not null check (channel in ('email','telegram')),
  type text not null check (type in ('confirmation','reminder_24h','reminder_2h','followup','staff_alert')),
  sent_at timestamptz not null default now(),
  status text not null default 'sent'
);

create index on bookings (business_id, start_at);
create index on bookings (staff_id, start_at);
create index on customers (business_id, email);
create index on notifications_log (booking_id, type);
