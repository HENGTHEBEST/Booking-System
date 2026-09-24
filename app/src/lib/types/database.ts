export type IndustryTemplate = "barber" | "clinic" | "photographer" | "consultant";
export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled" | "no_show";
export type PaymentStatus = "unpaid" | "deposit_paid" | "paid";
export type NotificationChannel = "email" | "telegram";
export type NotificationType =
  | "confirmation"
  | "reminder_24h"
  | "reminder_2h"
  | "followup"
  | "staff_alert";

export type Business = {
  id: string;
  slug: string;
  name: string;
  industry_template: IndustryTemplate;
  logo_url: string | null;
  cover_image_url: string | null;
  timezone: string;
  opening_hours: Record<string, { start: string; end: string } | null>;
  booking_policy: string | null;
  cancellation_policy: string | null;
  owner_user_id: string;
  created_at: string;
}

export type Staff = {
  id: string;
  business_id: string;
  user_id: string | null;
  name: string;
  role: string | null;
  photo_url: string | null;
  bio: string | null;
  working_hours: Record<string, { start: string; end: string } | null>;
  breaks: Array<{ day: string; start: string; end: string }>;
  days_off: string[];
  telegram_chat_id: string | null;
  telegram_invite_token: string;
  created_at: string;
}

export type Service = {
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

export type ServiceStaff = {
  service_id: string;
  staff_id: string;
}

export type ServiceAddon = {
  id: string;
  service_id: string;
  name: string;
  price_cents: number;
}

export type Customer = {
  id: string;
  business_id: string;
  name: string;
  email: string;
  phone: string | null;
  notes: string | null;
  custom_fields: Record<string, string>;
  user_id: string | null;
  created_at: string;
}

export type Booking = {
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

export type TimeBlockKind = "block" | "break" | "time_off";

/** Non-booking time the business owns: blocked time, staff breaks, time off.
 *  A null staff_id blocks the whole business. */
export type TimeBlock = {
  id: string;
  business_id: string;
  staff_id: string | null;
  kind: TimeBlockKind;
  title: string | null;
  start_at: string;
  end_at: string;
  created_at: string;
}

export type BookingAddon = {
  booking_id: string;
  addon_id: string;
}

export type NotificationLog = {
  id: string;
  booking_id: string;
  channel: NotificationChannel;
  type: NotificationType;
  sent_at: string;
  status: string;
}

// Supabase's generic client expects a Database type shaped as
// { [schema]: { Tables: { [table]: { Row, Insert, Update, Relationships } }, Views, Functions } }
// to infer query/insert/update payloads (see @supabase/postgrest-js's GenericTable/
// GenericSchema). Insert/Update make columns with a database default (id, created_at,
// and any column with `default`/nullable in the migration) optional; every other
// column stays required on insert.
type WithDefaults<Row, DefaultKeys extends keyof Row> = Omit<Row, DefaultKeys> &
  Partial<Pick<Row, DefaultKeys>>;

type Table<Row, Insert> = {
  Row: Row;
  Insert: Insert;
  Update: Partial<Row>;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      businesses: Table<
        Business,
        WithDefaults<
          Business,
          | "id"
          | "created_at"
          | "logo_url"
          | "cover_image_url"
          | "timezone"
          | "opening_hours"
          | "booking_policy"
          | "cancellation_policy"
        >
      >;
      staff: Table<
        Staff,
        WithDefaults<
          Staff,
          | "id"
          | "created_at"
          | "user_id"
          | "role"
          | "photo_url"
          | "bio"
          | "working_hours"
          | "breaks"
          | "days_off"
          | "telegram_chat_id"
          | "telegram_invite_token"
        >
      >;
      services: Table<
        Service,
        WithDefaults<
          Service,
          "id" | "created_at" | "description" | "price_cents" | "buffer_minutes" | "deposit_cents" | "is_online"
        >
      >;
      service_staff: Table<ServiceStaff, ServiceStaff>;
      service_addons: Table<ServiceAddon, WithDefaults<ServiceAddon, "id" | "price_cents">>;
      customers: Table<
        Customer,
        WithDefaults<Customer, "id" | "created_at" | "phone" | "notes" | "custom_fields" | "user_id">
      >;
      bookings: Table<Booking, WithDefaults<Booking, "id" | "created_at" | "status" | "payment_status" | "notes">>;
      time_blocks: Table<TimeBlock, WithDefaults<TimeBlock, "id" | "created_at" | "kind" | "title" | "staff_id">>;
      booking_addons: Table<BookingAddon, BookingAddon>;
      notifications_log: Table<NotificationLog, WithDefaults<NotificationLog, "id" | "sent_at" | "status">>;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
