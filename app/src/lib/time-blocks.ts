import type { SupabaseClient } from "@supabase/supabase-js";
import type { TimeBlock } from "@/lib/types/database";

/**
 * Time blocks overlapping [fromISO, toISO). Resolves to an empty list — rather
 * than throwing — when the table is absent, so a deployment that has not run
 * 0005_time_blocks.sql yet still serves a working calendar and booking flow.
 */
export async function fetchTimeBlocks(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- admin client is untyped at call sites
  supabase: SupabaseClient<any>,
  businessId: string,
  fromISO: string,
  toISO: string
): Promise<TimeBlock[]> {
  const { data, error } = await supabase
    .from("time_blocks")
    .select("*")
    .eq("business_id", businessId)
    .lt("start_at", toISO)
    .gt("end_at", fromISO)
    .order("start_at");

  if (error) return [];
  return (data as TimeBlock[] | null) ?? [];
}

/** Same, for a single "YYYY-MM-DD" day. */
export async function fetchTimeBlocksForDay(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- admin client is untyped at call sites
  supabase: SupabaseClient<any>,
  businessId: string,
  date: string
): Promise<TimeBlock[]> {
  return fetchTimeBlocks(supabase, businessId, `${date}T00:00:00Z`, `${date}T23:59:59Z`);
}
