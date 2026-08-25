"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireTenantSession } from "@/lib/auth";

export async function setGoal(year: number, month: number, target: number): Promise<{ error: string | null }> {
  const session = await requireTenantSession();
  if (session.role !== "administrador") return { error: "Só o administrador pode editar a meta." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("goals")
    .upsert(
      { tenant_id: session.tenant.id, year, month, target },
      { onConflict: "tenant_id,year,month" },
    );

  if (error) return { error: error.message };

  revalidatePath("/painel/metas");
  revalidatePath("/painel");
  return { error: null };
}
