import type { Staff, ServiceStaff } from "@/lib/types/database";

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
