"use client";

import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { login } from "@/app/login/actions";
import { createBrowserClient } from "@/lib/supabase/client";
import { SectionBackground } from "@/components/ui/PageBackground";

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

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="group flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 text-sm font-medium text-white shadow-md shadow-zinc-900/10 transition hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
    >
      <span>{pending ? "Signing in…" : "Sign In"}</span>
      {!pending && (
        <span className="material-symbols-outlined text-base transition-transform group-hover:translate-x-1">
          arrow_forward
        </span>
      )}
    </button>
  );
}

export default function LoginCard() {
  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction] = useFormState(login, null);

  const handleGoogleSignIn = async () => {
    const supabase = createBrowserClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  };

  return (
    <SectionBackground pattern={1} tint className="min-h-screen">
      <div className="flex min-h-screen items-center justify-center p-2.5 font-display sm:p-3 lg:p-4">
      <div className="flex w-full max-w-3xl flex-col gap-2.5 overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-2.5 shadow-2xl shadow-zinc-200/70 sm:p-3 lg:flex-row lg:min-h-[500px]">
        <div className="hidden p-1.5 lg:flex lg:w-[38%]">
          <div className="group relative h-full w-full overflow-hidden rounded-2xl bg-zinc-900">
            <Image
              src="/auth/login.png"
              alt="Bookora"
              fill
              className="scale-100 object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </div>
        </div>

        <div className="flex w-full flex-col justify-center px-6 py-6 sm:px-9 sm:py-7 lg:w-[62%] lg:px-10">
          <div className="mx-auto w-full max-w-sm">
            <div className="mb-5 flex items-center justify-between">
              <Link href="/" className="group flex cursor-pointer items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-zinc-900">
                  <span className="font-serif text-xs text-white">B</span>
                </div>
                <span className="text-sm font-bold tracking-tight text-zinc-900">
                  BOOKORA
                </span>
              </Link>
              <Link
                href="/signup"
                className="text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900"
              >
                Don&apos;t have an account? <span className="font-semibold text-zinc-900">Sign up</span>
              </Link>
            </div>

            <div className="mb-5">
              <h1 className="text-xl font-bold tracking-tight text-zinc-900">
                Welcome back
              </h1>
              <p className="mt-1.5 text-sm text-zinc-500">
                Sign in to manage your appointments, calendar, or bookings
              </p>
            </div>

            <form className="space-y-4" action={formAction}>
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-xs font-semibold tracking-wide text-zinc-700"
                >
                  Work or personal email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="name@atelier.com"
                  className="h-11 w-full rounded-lg border border-zinc-300 bg-white px-3.5 text-sm text-zinc-900 shadow-sm outline-none transition-all placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-xs font-semibold tracking-wide text-zinc-700"
                >
                  Password
                </label>
                <div className="relative flex items-center">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••••••"
                    className="h-11 w-full rounded-lg border border-zinc-300 bg-white pl-3.5 pr-10 text-sm tracking-widest text-zinc-900 shadow-sm outline-none transition-all placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                  />
                  <button
                    type="button"
                    aria-label="Toggle password"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 flex items-center justify-center p-1 text-zinc-400 transition-colors hover:text-zinc-700"
                  >
                    <span className="material-symbols-outlined text-lg">
                      {showPassword ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="group inline-flex cursor-pointer select-none items-center gap-1.5">
                  <input
                    type="checkbox"
                    defaultChecked
                    className="h-3.5 w-3.5 rounded border-zinc-300 text-zinc-900 accent-zinc-900 transition-colors focus:ring-zinc-900"
                  />
                  <span className="text-zinc-600 transition-colors group-hover:text-zinc-900">
                    Remember this device
                  </span>
                </label>
                <a
                  href="#"
                  className="font-medium text-zinc-600 transition-colors hover:text-zinc-950 hover:underline"
                >
                  Forgot password?
                </a>
              </div>

              {state?.error && (
                <p className="text-xs text-red-600" role="alert">
                  {state.error}
                </p>
              )}

              <SubmitButton />

              <div className="relative my-4 flex items-center justify-center">
                <div className="w-full border-t border-zinc-200" />
                <span className="absolute bg-white px-3 text-[11px] font-medium uppercase tracking-widest text-zinc-400">
                  or continue with
                </span>
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="flex h-11 w-full items-center justify-center gap-2.5 rounded-lg border border-zinc-200 bg-white text-sm font-medium text-zinc-800 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 active:scale-[0.99]"
              >
                <GoogleIcon />
                <span>Continue with Google</span>
              </button>
            </form>
          </div>
        </div>
      </div>
      </div>
    </SectionBackground>
  );
}
