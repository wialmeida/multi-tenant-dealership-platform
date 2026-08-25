import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { TrafficWeeklyEntry } from "@/lib/traffic";

export async function listTrafficEntries(tenantId: string): Promise<TrafficWeeklyEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("traffic_weekly_entries")
    .select("*")
    .eq("tenant_id", tenantId)
    .order("week_start", { ascending: true });

  if (error) throw error;
  return data as TrafficWeeklyEntry[];
}
