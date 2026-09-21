import { createBusiness } from "./actions";
import { AuthCard } from "@/components/auth/AuthCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Link from "next/link";

const TEMPLATES = [
  { value: "barber", label: "Barber & Hair Salon" },
  { value: "clinic", label: "Clinic" },
  { value: "photographer", label: "Photography Studio" },
  { value: "consultant", label: "Consulting & Advisory" },
] as const;

export default function SignupPage() {
  return (
    <AuthCard imageSrc="/images/auth-hero.jpg" imageAlt="A studio interior">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-ink">
          Create your studio account
        </h1>
        <p className="text-sm text-muted mt-1">Set up your business and start taking bookings.</p>
      </div>
      <form action={createBusiness} className="flex flex-col gap-3.5">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1">
            Studio or brand name
          </label>
          <Input name="name" placeholder="e.g. Atelier Vaneau" required />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1">
            Work email address
          </label>
          <Input name="email" type="email" placeholder="you@yourbusiness.com" required />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1">
            Industry
          </label>
          <select
            name="industry_template"
            required
            className="w-full h-11 rounded border border-border bg-surface px-3.5 text-sm"
          >
            {TEMPLATES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1">
            Password
          </label>
          <Input name="password" type="password" placeholder="Minimum 8 characters" required minLength={8} />
        </div>
        <Button type="submit" className="mt-2">Create studio account</Button>
      </form>
      <p className="text-xs text-muted text-center mt-6">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-ink hover:underline">
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
}
