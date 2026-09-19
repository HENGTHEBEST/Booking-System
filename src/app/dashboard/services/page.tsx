import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { createService, deleteService } from "./actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import type { Service } from "@/lib/types/database";

export default async function ServicesPage() {
  const business = await getCurrentBusiness();
  const supabase = await createServerClient();
  const { data: services } = await supabase
    .from("services")
    .select("*")
    .eq("business_id", business!.id)
    .order("created_at");

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl">Services</h1>
      <div className="grid grid-cols-2 gap-4">
        {(services as Service[] | null)?.map((s) => (
          <Card key={s.id} className="flex justify-between items-start">
            <div>
              <div className="font-medium">{s.name}</div>
              <div className="text-sm text-muted">
                {s.duration_minutes} min · ${(s.price_cents / 100).toFixed(2)}
              </div>
            </div>
            <form action={deleteService.bind(null, s.id)}>
              <Button variant="ghost" type="submit">Remove</Button>
            </form>
          </Card>
        ))}
      </div>
      <Card>
        <form action={createService} className="grid grid-cols-2 gap-3">
          <Input name="name" placeholder="Service name" required />
          <Input name="duration_minutes" type="number" placeholder="Duration (min)" required />
          <Input name="price" type="number" step="0.01" placeholder="Price ($)" required />
          <Input name="buffer_minutes" type="number" placeholder="Buffer (min)" />
          <Input name="deposit" type="number" step="0.01" placeholder="Deposit ($)" />
          <Button type="submit">Add service</Button>
        </form>
      </Card>
    </div>
  );
}
