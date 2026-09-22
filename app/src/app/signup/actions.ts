"use server";

import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { getIndustryTemplate } from "@/lib/industry-templates";
import type { IndustryTemplate } from "@/lib/types/database";
import { slugify } from "@/lib/slug";

export type AuthActionState = { error: string } | null;

export async function createAccount(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const role = String(formData.get("role") ?? "business");
  const name = String(formData.get("fullName") ?? "");
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  if (!name || !email || !password) {
    return { error: "Please fill in all required fields." };
  }

  const supabase = await createServerClient();

  if (role === "customer") {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { role: "customer", name } },
    });
    if (error) return { error: error.message };
    redirect("/customer/marketplace");
  }

  const industry_template = String(formData.get("industry") ?? "barber") as IndustryTemplate;

  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { role: "business", name } },
  });
  if (signUpError || !signUpData.user) {
    return { error: signUpError?.message ?? "Sign-up failed" };
  }

  const baseSlug = slugify(name);
  let slug = baseSlug;
  let suffix = 1;
  while (true) {
    const { data: existing } = await supabase
      .from("businesses")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();
    if (!existing) break;
    slug = `${baseSlug}-${++suffix}`;
  }

  const { data: business, error: businessError } = await supabase
    .from("businesses")
    .insert({
      name,
      slug,
      industry_template,
      owner_user_id: signUpData.user.id,
    })
    .select()
    .single();
  if (businessError || !business) {
    return { error: businessError?.message ?? "Could not create business" };
  }

  const template = getIndustryTemplate(industry_template);
  await supabase.from("services").insert(
    template.defaultServices.map((s) => ({
      business_id: business.id,
      name: s.name,
      duration_minutes: s.duration_minutes,
      price_cents: s.price_cents,
    }))
  );

  redirect("/dashboard");
}
