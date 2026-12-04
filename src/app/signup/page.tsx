"use client";
import { useState } from "react";
import { createAccount } from "./actions";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthForm } from "@/components/auth/AuthForm";
import { Input } from "@/components/ui/Input";
import { clsx } from "clsx";
import Link from "next/link";

const TEMPLATES = [
  { value: "barber", label: "Barber & Hair Salon" },
  { value: "clinic", label: "Clinic" },
  { value: "photographer", label: "Photography Studio" },
  { value: "consultant", label: "Consulting & Advisory" },
] as const;

type Role = "business" | "customer";

export default function SignupPage() {
  const [role, setRole] = useState<Role>("business");

  return (
    <AuthCard imageSrc="/images/auth-hero.jpg" imageAlt="A studio interior">
      <div className="mb-5">
        <h1 className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-ink">
          Create an account
        </h1>
        <p className="text-sm text-muted mt-1">Join independent businesses and the customers who book them.</p>
      </div>

      <div className="mb-6">
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-2">
          Select account type
        </label>
        <div className="grid grid-cols-2 gap-2.5 p-1.5 bg-surface2 rounded-md border border-border" role="radiogroup">
          <button
            type="button"
            onClick={() => setRole("business")}
            className={clsx(
              "relative flex flex-col items-start p-3 text-left rounded transition-colors",
              role === "business" ? "bg-ink text-white" : "text-ink hover:bg-surface"
            )}
          >
            <span className="text-xs font-semibold tracking-tight">Studio Owner</span>
            <p className={clsx("text-[10px] leading-tight mt-0.5", role === "business" ? "text-white/70" : "text-muted")}>
              Accept bookings, roster staff &amp; manage your schedule
            </p>
          </button>
          <button
            type="button"
            onClick={() => setRole("customer")}
            className={clsx(
              "relative flex flex-col items-start p-3 text-left rounded transition-colors",
              role === "customer" ? "bg-ink text-white" : "text-ink hover:bg-surface"
            )}
          >
            <span className="text-xs font-semibold tracking-tight">Client / Patron</span>
            <p className={clsx("text-[10px] leading-tight mt-0.5", role === "customer" ? "text-white/70" : "text-muted")}>
              Discover businesses &amp; book appointments
            </p>
          </button>
        </div>
      </div>

      <AuthForm
        action={createAccount}
        submitLabel={role === "business" ? "Create studio account" : "Join as a client"}
        key={role}
      >
        <input type="hidden" name="role" value={role} />
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1">
            {role === "business" ? "Studio or brand name" : "Full name"}
          </label>
          <Input
            name="name"
            placeholder={role === "business" ? "e.g. Atelier Vaneau" : "e.g. Julian Montgomery"}
            required
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1">
            Email address
          </label>
          <Input
            name="email"
            type="email"
            placeholder={role === "business" ? "you@yourbusiness.com" : "you@example.com"}
            required
          />
        </div>
        {role === "business" && (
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
        )}
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1">
            Password
          </label>
          <Input name="password" type="password" placeholder="Minimum 8 characters" required minLength={8} />
        </div>
      </AuthForm>

      <p className="text-xs text-muted text-center mt-6">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-ink hover:underline">
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
}
