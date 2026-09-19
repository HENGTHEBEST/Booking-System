export type IndustryTemplate = "barber" | "clinic" | "photographer" | "consultant";
export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled" | "no_show";
export type PaymentStatus = "unpaid" | "deposit_paid" | "paid";

export interface Business {
  id: string;
  slug: string;
  name: string;
  industry_template: IndustryTemplate;
  logo_url: string | null;
  timezone: string;
  opening_hours: Record<string, { start: string; end: string } | null>;
  booking_policy: string | null;
  cancellation_policy: string | null;
  owner_user_id: string;
  created_at: string;
}

export interface Staff {
  id: string;
  business_id: string;
  user_id: string | null;
  name: string;
  role: string | null;
  photo_url: string | null;
  working_hours: Record<string, { start: string; end: string } | null>;
  breaks: Array<{ day: string; start: string; end: string }>;
  days_off: string[];
  telegram_chat_id: string | null;
  telegram_invite_token: string;
  created_at: string;
}

export interface Service {
  id: string;
  business_id: string;
  name: string;
  description: string | null;
  price_cents: number;
  duration_minutes: number;
  buffer_minutes: number;
  deposit_cents: number;
  is_online: boolean;
  created_at: string;
}

export interface Customer {
  id: string;
  business_id: string;
  name: string;
  email: string;
  phone: string | null;
  notes: string | null;
  custom_fields: Record<string, string>;
  created_at: string;
}

export interface Booking {
  id: string;
  business_id: string;
  service_id: string;
  staff_id: string;
  customer_id: string;
  start_at: string;
  end_at: string;
  status: BookingStatus;
  payment_status: PaymentStatus;
  notes: string | null;
  created_at: string;
}

export type Database = Record<string, unknown>;
