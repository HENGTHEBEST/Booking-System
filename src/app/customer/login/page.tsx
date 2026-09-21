import { customerLogin } from "./actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";

export default function CustomerLoginPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-3xl mb-6">Log in</h1>
      <Card>
        <form action={customerLogin} className="flex flex-col gap-4">
          <Input name="email" type="email" placeholder="Email" required />
          <Input name="password" type="password" placeholder="Password" required />
          <Button type="submit">Log in</Button>
        </form>
      </Card>
    </main>
  );
}
