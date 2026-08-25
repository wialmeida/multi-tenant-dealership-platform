import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Goal } from "@/lib/goals";

export async function getGoal(tenantId: string, year: number, month: number): Promise<Goal | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("goals")
    .select("*")
    .eq("tenant_id", tenantId)
    .eq("year", year)
    .eq("month", month)
    .maybeSingle();

  if (error) throw error;
  return data as Goal | null;
}
