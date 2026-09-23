import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { getIndustryTemplate } from "@/lib/industry-templates";
import { slugify } from "@/lib/slug";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const intendedRole = searchParams.get("role");

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=oauth`);
  }

  const supabase = await createServerClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    return NextResponse.redirect(`${origin}/login?error=oauth`);
  }

  let role = data.user.user_metadata?.role as string | undefined;

  // First time this Google account has signed in: no role/business set up yet.
  if (!role && intendedRole) {
    const name =
      (data.user.user_metadata?.full_name as string | undefined) ??
      (data.user.user_metadata?.name as string | undefined) ??
      data.user.email ??
      "New account";

    await supabase.auth.updateUser({ data: { role: intendedRole, name } });
    role = intendedRole;

    if (intendedRole === "business") {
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

      const { data: business } = await supabase
        .from("businesses")
        .insert({
          name,
          slug,
          industry_template: "consultant",
          owner_user_id: data.user.id,
        })
        .select()
        .single();

      if (business) {
        const template = getIndustryTemplate("consultant");
        await supabase.from("services").insert(
          template.defaultServices.map((s) => ({
            business_id: business.id,
            name: s.name,
            duration_minutes: s.duration_minutes,
            price_cents: s.price_cents,
          }))
        );
      }
    }
  }

  const destination = role === "customer" ? "/customer/marketplace" : "/dashboard";
  return NextResponse.redirect(`${origin}${destination}`);
}
