import { createAdminClient } from "@/lib/supabase/admin";
import { getIndustryTemplate } from "@/lib/industry-templates";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Service, Staff } from "@/lib/types/database";
import { Reveal } from "@/components/motion/Reveal";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";
import { SectionBackground } from "@/components/ui/PageBackground";

export default async function ShopPage({ params }: { params: Promise<{ businessSlug: string }> }) {
  const { businessSlug } = await params;
  const supabase = createAdminClient();
  const { data: business } = await supabase.from("businesses").select("*").eq("slug", businessSlug).maybeSingle();
  if (!business) notFound();
  const [{ data: services }, { data: staff }] = await Promise.all([
    supabase.from("services").select("*").eq("business_id", business.id),
    supabase.from("staff").select("*").eq("business_id", business.id),
  ]);
  const template = getIndustryTemplate(business.industry_template);

  return (
    <SectionBackground pattern={3} className="min-h-[calc(100vh-73px)]">
    <main className="mx-auto max-w-2xl px-4 pb-16">
      <Reveal className="relative h-56 -mx-4 sm:mx-0 sm:rounded-md overflow-hidden bg-surface2 mb-6">
        {business.cover_image_url ? (
          // eslint-disable-next-line @next/next/no-img-element -- arbitrary owner-provided URL
          <img src={business.cover_image_url} alt={business.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-surface2 to-border" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="absolute bottom-4 left-4 sm:left-6 text-white">
          <span className="block text-[11px] uppercase tracking-widest font-semibold opacity-80">
            {template.label}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl mt-0.5">{business.name}</h1>
        </div>
      </Reveal>

      <Reveal delay={0.15} className="px-4 sm:px-0">
        <Link href="/customer/marketplace" className="text-xs text-muted hover:underline">
          ← Marketplace
        </Link>
        <p className="text-muted mt-3 mb-4">Choose a {template.bookingNoun.toLowerCase()} to get started</p>
        {business.cancellation_policy && (
          <p className="text-sm text-muted bg-cream-surface/80 border border-border/60 rounded p-3 mb-6">
            {business.cancellation_policy}
          </p>
        )}

        {((staff as Staff[] | null) ?? []).length > 0 && (
          <div className="flex items-center gap-2 mb-8">
            <span className="text-xs text-muted uppercase tracking-wider font-semibold">Staff</span>
            <div className="flex -space-x-2">
              {((staff as Staff[] | null) ?? []).slice(0, 5).map((s) =>
                s.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element -- arbitrary owner-provided URL
                  <img
                    key={s.id}
                    src={s.photo_url}
                    alt={s.name}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-surface"
                  />
                ) : (
                  <div
                    key={s.id}
                    className="w-8 h-8 rounded-full bg-ink text-white flex items-center justify-center text-xs font-semibold ring-2 ring-surface"
                  >
                    {s.name.slice(0, 1).toUpperCase()}
                  </div>
                )
              )}
            </div>
          </div>
        )}

        <StaggerGroup className="flex flex-col gap-3">
          {(services as Service[] | null)?.map((s) => (
            <StaggerItem key={s.id}>
              <Card className="!bg-cream-surface border-border/60 flex justify-between items-center hover-lift">
                <div>
                  <div className="font-medium">{s.name}</div>
                  {s.description && <div className="text-sm text-muted">{s.description}</div>}
                  <div className="text-sm text-muted">{s.duration_minutes} min · ${(s.price_cents / 100).toFixed(2)}</div>
                </div>
                <Link href={`/customer/shops/${businessSlug}/book?serviceId=${s.id}`}>
                  <Button>Book</Button>
                </Link>
              </Card>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </Reveal>
    </main>
    </SectionBackground>
  );
}
