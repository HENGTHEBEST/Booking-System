import { createCustomerAccount } from "./actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";

export default function CustomerSignupPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-3xl mb-6">Create your account</h1>
      <Card>
        <form action={createCustomerAccount} className="flex flex-col gap-4">
          <Input name="name" placeholder="Full name" required />
          <Input name="email" type="email" placeholder="Email" required />
          <Input name="phone" placeholder="Phone" />
          <Input name="password" type="password" placeholder="Password" required minLength={8} />
          <Button type="submit">Create account</Button>
        </form>
      </Card>
    </main>
  );
}
