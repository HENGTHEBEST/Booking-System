import { login } from "./actions";
import { AuthCard } from "@/components/auth/AuthCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Link from "next/link";

export default function LoginPage() {
  return (
    <AuthCard imageSrc="/images/auth-hero.jpg" imageAlt="A studio interior">
      <div className="mb-7">
        <h1 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-ink">
          Welcome back
        </h1>
        <p className="text-sm text-muted mt-1.5">Sign in to manage your appointments and calendar.</p>
      </div>
      <form action={login} className="flex flex-col gap-4">
        <div>
          <label className="block text-xs font-semibold text-ink tracking-wide mb-1.5">
            Work email
          </label>
          <Input name="email" type="email" placeholder="you@yourbusiness.com" required />
        </div>
        <div>
          <label className="block text-xs font-semibold text-ink tracking-wide mb-1.5">
            Password
          </label>
          <Input name="password" type="password" placeholder="••••••••" required />
        </div>
        <Button type="submit" className="mt-2">Sign in</Button>
      </form>
      <p className="text-center text-xs text-muted mt-6">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-semibold text-ink hover:underline">
          Sign up
        </Link>
      </p>
    </AuthCard>
  );
}
