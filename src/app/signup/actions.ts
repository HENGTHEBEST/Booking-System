"use server";

import { createServerClient } from "@/lib/supabase/server";
import { getIndustryTemplate } from "@/lib/industry-templates";
import { slugify } from "@/lib/slug";
import type { IndustryTemplate } from "@/lib/types/database";
import { redirect } from "next/navigation";
import type { AuthActionState } from "@/components/auth/AuthForm";

export async function createAccount(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const role = String(formData.get("role") ?? "business");
  const name = String(formData.get("name") ?? "");
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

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

  const industry_template = String(formData.get("industry_template") ?? "") as IndustryTemplate;

  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { role: "business" } },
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
