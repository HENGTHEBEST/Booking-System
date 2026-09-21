import { createCustomerAccount } from "./actions";
import { AuthCard } from "@/components/auth/AuthCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Link from "next/link";

export default function CustomerSignupPage() {
  return (
    <AuthCard imageSrc="/images/auth-hero.jpg" imageAlt="A studio interior">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-ink">
          Create your account
        </h1>
        <p className="text-sm text-muted mt-1">Browse businesses and book appointments.</p>
      </div>
      <form action={createCustomerAccount} className="flex flex-col gap-3.5">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1">
            Full name
          </label>
          <Input name="name" placeholder="e.g. Julian Montgomery" required />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1">
            Email address
          </label>
          <Input name="email" type="email" placeholder="you@example.com" required />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1">
            Phone
          </label>
          <Input name="phone" placeholder="Optional" />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1">
            Password
          </label>
          <Input name="password" type="password" placeholder="Minimum 8 characters" required minLength={8} />
        </div>
        <Button type="submit" className="mt-2">Create account</Button>
      </form>
      <p className="text-xs text-muted text-center mt-6">
        Already have an account?{" "}
        <Link href="/customer/login" className="font-semibold text-ink hover:underline">
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
}
