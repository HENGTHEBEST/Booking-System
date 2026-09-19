import { createAdminClient } from "@/lib/supabase/admin";
import { getIndustryTemplate } from "@/lib/industry-templates";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Service } from "@/lib/types/database";

export default async function BusinessPage({ params }: { params: Promise<{ businessSlug: string }> }) {
  const { businessSlug } = await params;
  const supabase = createAdminClient();
  const { data: business } = await supabase.from("businesses").select("*").eq("slug", businessSlug).single();
  if (!business) notFound();
  const { data: services } = await supabase.from("services").select("*").eq("business_id", business.id);
  const template = getIndustryTemplate(business.industry_template);

  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="font-display text-4xl mb-2">{business.name}</h1>
      <p className="text-muted mb-8">Choose a {template.bookingNoun.toLowerCase()} to get started</p>
      <div className="flex flex-col gap-3">
        {(services as Service[]).map((s) => (
          <Card key={s.id} className="flex justify-between items-center">
            <div>
              <div className="font-medium">{s.name}</div>
              <div className="text-sm text-muted">{s.duration_minutes} min · ${(s.price_cents / 100).toFixed(2)}</div>
            </div>
            <Link href={`/b/${businessSlug}/book?serviceId=${s.id}`}>
              <Button>Book</Button>
            </Link>
          </Card>
        ))}
      </div>
    </main>
  );
}
