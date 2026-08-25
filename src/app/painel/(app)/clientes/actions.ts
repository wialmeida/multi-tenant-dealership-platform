"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireTenantSession } from "@/lib/auth";
import { recordSale } from "@/lib/queries/sales.server";
import type { LeadStage } from "@/lib/leads";

function str(formData: FormData, name: string): string | null {
  const v = String(formData.get(name) ?? "").trim();
  return v || null;
}

export async function createLead(formData: FormData): Promise<{ error: string | null }> {
  const session = await requireTenantSession();
  const supabase = await createClient();

  const name = str(formData, "name");
  if (!name) return { error: "Informe o nome do cliente." };

  const stage = (str(formData, "stage") as LeadStage | null) ?? "lead";

  const { error } = await supabase.from("leads").insert({
    tenant_id: session.tenant.id,
    name,
    phone: str(formData, "phone"),
    stage,
    vehicle_id: str(formData, "vehicle_id"),
    note: str(formData, "note"),
    conversation_at: str(formData, "conversation_at"),
    visit_at: str(formData, "visit_at"),
    visit_time: str(formData, "visit_time"),
    came_at: str(formData, "came_at"),
    follow_up_at: str(formData, "follow_up_at"),
    assigned_to: session.userId,
  });

  if (error) return { error: error.message };

  revalidatePath("/painel/clientes");
  revalidatePath("/painel/agenda");
  return { error: null };
}

export async function updateLead(leadId: string, formData: FormData): Promise<{ error: string | null }> {
  const session = await requireTenantSession();
  const supabase = await createClient();

  const name = str(formData, "name");
  if (!name) return { error: "Informe o nome do cliente." };

  const { error } = await supabase
    .from("leads")
    .update({
      name,
      phone: str(formData, "phone"),
      vehicle_id: str(formData, "vehicle_id"),
      note: str(formData, "note"),
      conversation_at: str(formData, "conversation_at"),
      visit_at: str(formData, "visit_at"),
      visit_time: str(formData, "visit_time"),
      came_at: str(formData, "came_at"),
      follow_up_at: str(formData, "follow_up_at"),
    })
    .eq("id", leadId)
    .eq("tenant_id", session.tenant.id);

  if (error) return { error: error.message };

  revalidatePath("/painel/clientes");
  revalidatePath("/painel/agenda");
  return { error: null };
}

/** Simple stage move — used for every column except "won" (that one needs sale details, see markLeadWon). */
export async function moveLeadStage(leadId: string, stage: LeadStage): Promise<{ error: string | null }> {
  if (stage === "won") return { error: "Use a confirmação de venda pra mover pra Vendeu." };

  const session = await requireTenantSession();
  const supabase = await createClient();

  const { error } = await supabase
    .from("leads")
    .update({ stage })
    .eq("id", leadId)
    .eq("tenant_id", session.tenant.id);

  if (error) return { error: error.message };

  revalidatePath("/painel/clientes");
  return { error: null };
}

export async function markLeadWon(
  leadId: string,
  params: { vehicleId: string; salePrice: number; paymentMethod?: string | null },
): Promise<{ error: string | null }> {
  const session = await requireTenantSession();
  if (session.role !== "administrador") return { error: "Só o administrador pode registrar uma venda." };

  try {
    await recordSale({
      tenantId: session.tenant.id,
      vehicleId: params.vehicleId,
      leadId,
      salePrice: params.salePrice,
      paymentMethod: params.paymentMethod,
    });
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Falha ao registrar a venda." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("leads")
    .update({ stage: "won", vehicle_id: params.vehicleId })
    .eq("id", leadId)
    .eq("tenant_id", session.tenant.id);

  if (error) return { error: error.message };

  revalidatePath("/painel/clientes");
  revalidatePath("/painel/estoque");
  return { error: null };
}
