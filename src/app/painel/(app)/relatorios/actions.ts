"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireTenantSession } from "@/lib/auth";

export async function setWeeklyInvestment(
  weekStart: string,
  weekEnd: string,
  invested: number,
): Promise<{ error: string | null }> {
  const session = await requireTenantSession();
  if (session.role !== "administrador") return { error: "Só o administrador pode lançar o investido." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("traffic_weekly_entries")
    .upsert(
      { tenant_id: session.tenant.id, week_start: weekStart, week_end: weekEnd, invested },
      { onConflict: "tenant_id,week_start" },
    );

  if (error) return { error: error.message };

  revalidatePath("/painel/relatorios");
  return { error: null };
}
