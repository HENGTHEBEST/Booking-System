import { createBusiness } from "./actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";

const TEMPLATES = [
  { value: "barber", label: "Barber / Salon" },
  { value: "clinic", label: "Clinic" },
  { value: "photographer", label: "Photographer" },
  { value: "consultant", label: "Consultant" },
] as const;

export default function SignupPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-3xl mb-6">Set up your business</h1>
      <Card>
        <form action={createBusiness} className="flex flex-col gap-4">
          <Input name="name" placeholder="Business name" required />
          <select name="industry_template" required className="rounded border border-border px-3 py-2 text-sm">
            {TEMPLATES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          <Input name="email" type="email" placeholder="Email" required />
          <Input name="password" type="password" placeholder="Password" required minLength={8} />
          <Button type="submit">Create business</Button>
        </form>
      </Card>
    </main>
  );
}
