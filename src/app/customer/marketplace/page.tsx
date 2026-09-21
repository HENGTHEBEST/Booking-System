import { createAdminClient } from "@/lib/supabase/admin";
import { getIndustryTemplate } from "@/lib/industry-templates";
import { filterBusinesses } from "./filter";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { clsx } from "clsx";
import Link from "next/link";
import type { Business, IndustryTemplate, Service } from "@/lib/types/database";

const TEMPLATES: Array<{ value: IndustryTemplate | "all"; label: string }> = [
  { value: "all", label: "All types" },
  { value: "barber", label: "Barber & Salon" },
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
      <span className="text-[11px] uppercase tracking-widest text-muted font-semibold">Marketplace</span>
      <h1 className="font-display text-4xl mt-2 mb-2">Find a business</h1>
      <p className="text-muted mb-8">Browse every business on Aptly and book a time.</p>

      <form className="flex flex-col gap-3 mb-8">
        <Input name="q" defaultValue={q} placeholder="Search by name…" />
        <div className="flex flex-wrap gap-2">
          {TEMPLATES.map((t) => (
            <Link
              key={t.value}
              href={`?type=${t.value}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              className={clsx(
                "text-xs px-3 py-1.5 rounded-full border font-medium transition-colors",
                type === t.value
                  ? "bg-ink text-white border-ink"
                  : "bg-surface text-muted border-border hover:text-ink"
              )}
            >
              {t.label}
            </Link>
          ))}
        </div>
        <Button type="submit" variant="secondary" className="self-start">Search</Button>
      </form>

      <p className="text-xs text-muted mb-4">{filtered.length} businesses</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filtered.map((b) => {
          const businessServices = servicesByBusiness.get(b.id) ?? [];
          const template = getIndustryTemplate(b.industry_template);
          return (
            <Card key={b.id} className="flex flex-col gap-3">
              <div>
                <span className="inline-block text-[10px] uppercase tracking-wider font-semibold bg-surface2 text-muted px-2 py-0.5 rounded-full mb-2">
                  {template.label}
                </span>
                <div className="font-display font-semibold text-lg">{b.name}</div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {businessServices.slice(0, 3).map((s) => (
                  <span key={s.id} className="text-[11px] bg-surface2 text-muted px-2 py-1 rounded">
                    {s.name}
                  </span>
                ))}
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-muted">{businessServices.length} services available</span>
                <Link href={`/customer/shops/${b.slug}`}>
                  <Button>View shop</Button>
                </Link>
              </div>
            </Card>
          );
        })}
        {filtered.length === 0 && <p className="text-sm text-muted">No businesses match your search.</p>}
      </div>
    </div>
  );
}
