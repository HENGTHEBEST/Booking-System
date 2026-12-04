import { createServerClient } from "@/lib/supabase/server";
import { getCurrentCustomer } from "@/lib/current-customer";
import { updateCustomerAccount } from "./actions";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { SectionBackground } from "@/components/ui/PageBackground";

export default async function AccountSettingsPage() {
  const supabase = await createServerClient();
  const { data: userData } = await supabase.auth.getUser();
  const customer = await getCurrentCustomer();

  // Fall back to the auth user's own metadata when there's no per-business
  // `customers` row yet (that row is only created at a customer's first
  // booking) — otherwise a brand-new account would see a blank form.
  const name = customer?.name ?? (userData.user?.user_metadata?.name as string | undefined) ?? "";
  const phone = customer?.phone ?? (userData.user?.user_metadata?.phone as string | undefined) ?? "";
  const email = customer?.email ?? userData.user?.email ?? "";

  return (
    <SectionBackground pattern={4} className="min-h-[calc(100vh-73px)]">
      <div className="mx-auto max-w-md px-4 py-12">
        <h1 className="font-display text-2xl mb-6">Account settings</h1>
        <Card className="!bg-cream-surface border-border/60">
          <form action={updateCustomerAccount} className="flex flex-col gap-3">
            <Input name="name" placeholder="Full name" defaultValue={name} required />
            <Input name="phone" placeholder="Phone" defaultValue={phone} />
            <Input value={email} disabled />
            <Button type="submit">Save changes</Button>
          </form>
        </Card>
      </div>
    </SectionBackground>
  );
}
