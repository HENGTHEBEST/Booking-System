import { createAdminClient } from "@/lib/supabase/admin";
import { getIndustryTemplate } from "@/lib/industry-templates";
import { filterBusinesses } from "./filter";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Link from "next/link";
import type { Business, IndustryTemplate, Service } from "@/lib/types/database";

const TEMPLATES: Array<{ value: IndustryTemplate | "all"; label: string }> = [
  { value: "all", label: "All types" },
  { value: "barber", label: "Barber / Salon" },
  { value: "clinic", label: "Clinic" },
  { value: "photographer", label: "Photographer" },
  { value: "consultant", label: "Consultant" },
];

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>;
}) {
  const { q = "", type = "all" } = await searchParams;
  const supabase = createAdminClient();
  const { data: businesses } = await supabase.from("businesses").select("*");
  const { data: services } = await supabase.from("services").select("*");

  const servicesByBusiness = new Map<string, Service[]>();
  for (const s of (services as Service[] | null) ?? []) {
    servicesByBusiness.set(s.business_id, [...(servicesByBusiness.get(s.business_id) ?? []), s]);
  }

  const filtered = filterBusinesses(
    (businesses as Business[] | null) ?? [],
    q,
    type as IndustryTemplate | "all"
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="font-display text-4xl mb-2">Find a business</h1>
      <p className="text-muted mb-8">Browse every business on Aptly and book a time.</p>

      <form className="flex flex-wrap gap-3 mb-8">
        <Input name="q" defaultValue={q} placeholder="Search by name" className="max-w-xs" />
        <select name="type" defaultValue={type} className="rounded border border-border px-3 py-2 text-sm">
          {TEMPLATES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
        <Button type="submit" variant="secondary">Filter</Button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filtered.map((b) => {
          const businessServices = servicesByBusiness.get(b.id) ?? [];
          const template = getIndustryTemplate(b.industry_template);
          return (
            <Card key={b.id} className="flex flex-col gap-2">
              <div className="font-medium text-lg">{b.name}</div>
              <div className="text-sm text-muted">{template.label}</div>
              <div className="text-sm text-muted">{businessServices.length} services available</div>
              <Link href={`/customer/shops/${b.slug}`}>
                <Button className="mt-2">View shop</Button>
              </Link>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
