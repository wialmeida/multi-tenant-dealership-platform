import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { TeamMember } from "@/lib/team";

export async function listTeamMembers(tenantId: string): Promise<TeamMember[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tenant_users")
    .select("id, user_id, email, role, created_at")
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data as TeamMember[];
}
