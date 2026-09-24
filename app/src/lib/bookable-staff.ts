import type { Staff, ServiceStaff } from "@/lib/types/database";
import type { SupabaseClient } from "@supabase/supabase-js";

export function pickBookableStaff(
  allStaff: Staff[],
  serviceId: string,
  serviceStaffLinks: ServiceStaff[]
): Staff[] {
  const linksForService = serviceStaffLinks.filter((l) => l.service_id === serviceId);
  if (linksForService.length === 0) return allStaff;
  const allowedIds = new Set(linksForService.map((l) => l.staff_id));
  return allStaff.filter((s) => allowedIds.has(s.id));
}

/**
 * Resolves which staff can be booked for a service, via the same "no explicit
 * links = anyone on the team can do it" fallback as pickBookableStaff, rather
 * than an inner join that returns nobody until service_staff rows exist.
 */
export async function fetchBookableStaff(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- admin client is untyped at call sites
  supabase: SupabaseClient<any>,
  businessId: string,
  serviceId: string,
  onlyStaffId?: string | null
): Promise<Staff[]> {
  const [{ data: allStaff }, { data: links }] = await Promise.all([
    supabase.from("staff").select("*").eq("business_id", businessId),
    supabase.from("service_staff").select("*").eq("service_id", serviceId),
  ]);

  const bookable = pickBookableStaff(
    (allStaff as Staff[] | null) ?? [],
    serviceId,
    (links as ServiceStaff[] | null) ?? []
  );
  return onlyStaffId ? bookable.filter((s) => s.id === onlyStaffId) : bookable;
}
