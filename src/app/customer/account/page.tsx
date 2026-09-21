import { getCurrentCustomer } from "@/lib/current-customer";
import { updateCustomerAccount } from "./actions";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default async function AccountSettingsPage() {
  const customer = await getCurrentCustomer();

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="font-display text-2xl mb-6">Account settings</h1>
      <Card>
        <form action={updateCustomerAccount} className="flex flex-col gap-3">
          <Input name="name" placeholder="Full name" defaultValue={customer?.name} required />
          <Input name="phone" placeholder="Phone" defaultValue={customer?.phone ?? ""} />
          <Input value={customer?.email ?? ""} disabled />
          <Button type="submit">Save changes</Button>
        </form>
      </Card>
    </div>
  );
}
