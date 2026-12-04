import type { IndustryTemplate } from "@/lib/types/database";

export interface IndustryTemplateConfig {
  label: string;
  bookingNoun: string; // "Appointment" | "Session" | "Meeting"
  customFieldLabels: string[];
  defaultServices: Array<{
    name: string;
    duration_minutes: number;
    price_cents: number;
  }>;
}

const templates: Record<IndustryTemplate, IndustryTemplateConfig> = {
  barber: {
    label: "Barber / Salon",
    bookingNoun: "Appointment",
    customFieldLabels: ["Hair style", "Beard preference"],
    defaultServices: [
      { name: "Haircut", duration_minutes: 45, price_cents: 1500 },
      { name: "Beard Trim", duration_minutes: 15, price_cents: 500 },
    ],
  },
  clinic: {
    label: "Clinic",
    bookingNoun: "Appointment",
    customFieldLabels: ["Consultation topic"],
    defaultServices: [
      { name: "General Consultation", duration_minutes: 30, price_cents: 3000 },
    ],
  },
  photographer: {
    label: "Photographer",
    bookingNoun: "Session",
    customFieldLabels: ["Shoot type", "Location preference", "Package"],
    defaultServices: [
      { name: "Portrait Session", duration_minutes: 120, price_cents: 15000 },
    ],
  },
  consultant: {
    label: "Consultant",
    bookingNoun: "Meeting",
    customFieldLabels: ["Company", "Industry", "Topic"],
    defaultServices: [
      { name: "Business Consultation", duration_minutes: 60, price_cents: 8000 },
    ],
  },
};

export function getIndustryTemplate(template: IndustryTemplate): IndustryTemplateConfig {
  return templates[template];
}
