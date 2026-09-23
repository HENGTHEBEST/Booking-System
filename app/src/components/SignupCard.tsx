"use client";

import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { createAccount } from "@/app/signup/actions";
import { createBrowserClient } from "@/lib/supabase/client";
import { SectionBackground } from "@/components/ui/PageBackground";

type Role = "business" | "customer";

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
        fill="#EA4335"
      />
    </svg>
  );
}

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="group flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-zinc-900 text-sm font-medium text-white shadow-md transition-all duration-150 hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
    >
      <span>{pending ? "Please wait…" : label}</span>
      {!pending && (
        <span className="material-symbols-outlined text-base transition-transform group-hover:translate-x-1">
          arrow_forward
        </span>
      )}
    </button>
  );
}

export default function SignupCard() {
  const [role, setRole] = useState<Role>("business");
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [state, formAction] = useFormState(createAccount, null);

  const isBusiness = role === "business";

  const handleGoogleSignIn = async () => {
    const supabase = createBrowserClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?role=${role}` },
    });
  };

  return (
    <SectionBackground pattern={2} tint className="min-h-screen">
      <div className="flex min-h-screen items-center justify-center p-2.5 font-display sm:p-3 lg:p-4">
      <div className="flex w-full max-w-3xl flex-col gap-2.5 overflow-hidden rounded-2xl border border-zinc-200/90 bg-white p-2.5 shadow-2xl shadow-zinc-300/60 sm:p-3 lg:flex-row lg:min-h-[500px]">
        <div className="hidden p-1.5 lg:flex lg:w-[38%]">
          <div className="relative h-full w-full overflow-hidden rounded-2xl bg-zinc-900">
            <Image
              src={isBusiness ? "/auth/business-owner.png" : "/auth/customer.png"}
              alt="Bookora"
              fill
              className="object-cover object-center transition-opacity duration-300"
            />
          </div>
        </div>

        <div className="flex w-full flex-col justify-center px-4 py-3 sm:px-6 sm:py-4 lg:w-[62%] lg:px-7">
          <div className="mx-auto w-full max-w-sm">
            <div className="mb-2.5 flex items-center justify-between">
              <Link href="/" className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-md bg-black">
                  <span className="font-serif text-xs text-white">B</span>
                </div>
                <span className="text-sm font-bold uppercase tracking-tight text-zinc-900">
                  BOOKORA
                </span>
              </Link>
              <Link
                href="/login"
                className="text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900"
              >
                Already have an account? <span className="font-semibold text-zinc-900">Sign in</span>
              </Link>
            </div>

            <div className="mb-2.5">
              <h1 className="text-lg font-semibold tracking-tight text-zinc-900">
                Create an account
              </h1>
              <p className="mt-1 text-xs text-zinc-500">
                Join thousands of businesses and discerning customers.
              </p>
            </div>

            <div className="mb-2.5">
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Select Account Type
              </label>
              <div
                role="radiogroup"
                className="grid grid-cols-2 gap-2 rounded-xl border border-zinc-200 bg-zinc-100 p-1.5"
              >
                <button
                  type="button"
                  onClick={() => setRole("business")}
                  className={`relative flex cursor-pointer flex-col items-start rounded-lg border p-2 text-left transition-all duration-200 ${
                    isBusiness
                      ? "border-black bg-zinc-900 text-white shadow-sm"
                      : "border-transparent bg-transparent text-zinc-600 hover:bg-zinc-200/60"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-sm">
                        storefront
                      </span>
                      <span className="text-xs font-semibold tracking-tight">
                        Business Owner
                      </span>
                    </div>
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isBusiness
                          ? "bg-white ring-4 ring-white/20"
                          : "border border-zinc-300"
                      }`}
                    />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setRole("customer")}
                  className={`relative flex cursor-pointer flex-col items-start rounded-lg border p-2 text-left transition-all duration-200 ${
                    !isBusiness
                      ? "border-black bg-zinc-900 text-white shadow-sm"
                      : "border-transparent bg-transparent text-zinc-600 hover:bg-zinc-200/60"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-sm">
                        person
                      </span>
                      <span className="text-xs font-semibold tracking-tight">
                        Client / Customer
                      </span>
                    </div>
                    <span
                      className={`h-2 w-2 rounded-full ${
                        !isBusiness
                          ? "bg-white ring-4 ring-white/20"
                          : "border border-zinc-300"
                      }`}
                    />
                  </div>
                </button>
              </div>
            </div>

            <form className="space-y-1.5" action={formAction}>
              <input type="hidden" name="role" value={role} />
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-zinc-600"
                >
                  {isBusiness ? "Business Name" : "Full Name"}
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  required
                  placeholder={
                    isBusiness ? "e.g. Atelier Noir" : "e.g. Sokha Chan"
                  }
                  className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-xs text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:ring-1 focus:ring-zinc-900"
                />
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-zinc-600"
                >
                  Email Address
                </label>
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-xs text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:ring-1 focus:ring-zinc-900"
                />
              </div>

              {isBusiness && (
                <div>
                  <label
                    htmlFor="industry"
                    className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-zinc-600"
                  >
                    Industry
                  </label>
                  <div className="relative">
                    <select
                      id="industry"
                      name="industry"
                      className="h-9 w-full appearance-none rounded-lg border border-zinc-200 bg-zinc-50 px-3 pr-9 text-xs text-zinc-900 outline-none transition-all focus:border-zinc-900 focus:bg-white focus:ring-1 focus:ring-zinc-900"
                    >
                      <option value="barber">Barber &amp; Hair Salon</option>
                      <option value="clinic">Spa &amp; Wellness</option>
                      <option value="photographer">Photography Studio</option>
                      <option value="consultant">Consulting &amp; Advisory</option>
                    </select>
                    <span className="material-symbols-outlined pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-base text-zinc-400">
                      unfold_more
                    </span>
                  </div>
                </div>
              )}

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label
                    htmlFor="signup-password"
                    className="text-[11px] font-semibold uppercase tracking-wider text-zinc-600"
                  >
                    Password
                  </label>
                  <div className="flex items-center gap-1">
                    <span
                      className={`h-1.5 w-1.5 rounded-full transition-colors ${
                        password.length >= 1 ? "bg-zinc-900" : "bg-zinc-200"
                      }`}
                    />
                    <span
                      className={`h-1.5 w-1.5 rounded-full transition-colors ${
                        password.length >= 4 ? "bg-zinc-900" : "bg-zinc-200"
                      }`}
                    />
                    <span
                      className={`h-1.5 w-1.5 rounded-full transition-colors ${
                        password.length >= 8 ? "bg-zinc-900" : "bg-zinc-200"
                      }`}
                    />
                    <span
                      className={`h-1.5 w-1.5 rounded-full transition-colors ${
                        password.length >= 12 ? "bg-zinc-900" : "bg-zinc-200"
                      }`}
                    />
                  </div>
                </div>
                <div className="relative">
                  <input
                    id="signup-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Minimum 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 pr-9 text-xs text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:ring-1 focus:ring-zinc-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center justify-center p-1 text-zinc-400 transition-colors hover:text-zinc-700 focus:outline-none"
                  >
                    <span className="material-symbols-outlined text-base">
                      {showPassword ? "visibility" : "visibility_off"}
                    </span>
                  </button>
                </div>
              </div>

              {state?.error && (
                <p className="text-xs text-red-600" role="alert">
                  {state.error}
                </p>
              )}

              <SubmitButton
                label={
                  isBusiness
                    ? "Create Business Account"
                    : "Join BOOKORA"
                }
              />

              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white text-xs font-medium text-zinc-800 shadow-sm transition-all hover:bg-zinc-50 active:scale-[0.99]"
              >
                <GoogleIcon />
                <span>Continue with Google</span>
              </button>

              <p className="text-center text-[10px] leading-relaxed text-zinc-400">
                By continuing, you agree to BOOKORA&apos;s{" "}
                <Link
                  href="/terms"
                  className="text-zinc-700 underline underline-offset-2 hover:text-black"
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy"
                  className="text-zinc-700 underline underline-offset-2 hover:text-black"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </form>
          </div>
        </div>
      </div>
      </div>
    </SectionBackground>
  );
}
