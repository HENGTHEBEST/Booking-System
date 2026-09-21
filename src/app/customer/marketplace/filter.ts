import type { Business, IndustryTemplate } from "@/lib/types/database";

export function filterBusinesses(
  businesses: Business[],
  query: string,
  industryFilter: IndustryTemplate | "all"
): Business[] {
  return businesses.filter((b) => {
    const matchesIndustry = industryFilter === "all" || b.industry_template === industryFilter;
    const matchesQuery = query.trim() === "" || b.name.toLowerCase().includes(query.trim().toLowerCase());
    return matchesIndustry && matchesQuery;
  });
}
