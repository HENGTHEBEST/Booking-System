import { createAdminClient } from "@/lib/supabase/admin";
import { getIndustryTemplate } from "@/lib/industry-templates";
import { filterBusinesses } from "./filter";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { clsx } from "clsx";
import Link from "next/link";
import type { Business, IndustryTemplate, Service } from "@/lib/types/database";
import { Reveal } from "@/components/motion/Reveal";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";
import { SectionBackground } from "@/components/ui/PageBackground";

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
  const [{ data: businesses }, { data: services }] = await Promise.all([
    supabase.from("businesses").select("*"),
    supabase.from("services").select("*"),
  ]);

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
    <SectionBackground pattern={2} className="min-h-[calc(100vh-73px)]">
    <div className="mx-auto max-w-5xl px-4 py-12">
      <Reveal>
        <span className="text-[11px] uppercase tracking-widest text-muted font-semibold">Marketplace</span>
        <h1 className="font-display text-4xl mt-2 mb-2">Find a business</h1>
        <p className="text-muted mb-8">Browse every business on Bookora and book a time.</p>
      </Reveal>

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
                  : "!bg-cream-surface text-muted border-border/60 hover:text-ink"
              )}
            >
              {t.label}
            </Link>
          ))}
        </div>
        <Button type="submit" variant="secondary" className="self-start">Search</Button>
      </form>

      <p className="text-xs text-muted mb-4">{filtered.length} businesses</p>

      <StaggerGroup immediate className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filtered.map((b) => {
          const businessServices = servicesByBusiness.get(b.id) ?? [];
          const template = getIndustryTemplate(b.industry_template);
          return (
            <StaggerItem key={b.id}>
              <Card className="!bg-cream-surface border-border/60 flex flex-col gap-0 overflow-hidden p-0 hover-lift h-full">
                <div className="relative h-36 bg-cream">
                  {b.cover_image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element -- arbitrary owner-provided URL
                    <img src={b.cover_image_url} alt={b.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-cream to-border" />
                  )}
                </div>
                <div className="flex flex-col gap-3 p-5">
                  <div>
                    <span className="inline-block text-[10px] uppercase tracking-wider font-semibold bg-cream text-muted px-2 py-0.5 rounded-full mb-2">
                      {template.label}
                    </span>
                    <div className="font-display font-semibold text-lg">{b.name}</div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {businessServices.slice(0, 3).map((s) => (
                      <span key={s.id} className="text-[11px] bg-cream text-muted px-2 py-1 rounded">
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
                </div>
              </Card>
            </StaggerItem>
          );
        })}
        {filtered.length === 0 && <p className="text-sm text-muted">No businesses match your search.</p>}
      </StaggerGroup>
    </div>
    </SectionBackground>
  );
}
