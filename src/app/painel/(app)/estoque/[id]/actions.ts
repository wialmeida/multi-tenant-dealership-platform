"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireTenantSession } from "@/lib/auth";
import { recordSale } from "@/lib/queries/sales.server";

async function requireAdmin() {
  const session = await requireTenantSession();
  if (session.role !== "administrador") {
    throw new Error("Só o administrador pode fazer isso.");
  }
  return session;
}

export async function setMargin(
  vehicleId: string,
  _prevState: { error: string | null },
  formData: FormData,
): Promise<{ error: string | null }> {
  const session = await requireAdmin();
  const supabase = await createClient();

  const marginRaw = formData.get("margin_min_price");
  const costRaw = formData.get("cost");
  if (!marginRaw) return { error: "Informe o preço mínimo de venda." };

  const { error } = await supabase
    .from("vehicles")
    .update({
      margin_min_price: Number(marginRaw),
      cost: costRaw ? Number(costRaw) : null,
    })
    .eq("id", vehicleId)
    .eq("tenant_id", session.tenant.id);

  if (error) return { error: error.message };

  revalidatePath(`/painel/estoque/${vehicleId}`);
  revalidatePath("/painel/estoque");
  return { error: null };
}

export async function markAsSold(vehicleId: string) {
  const session = await requireAdmin();
  const supabase = await createClient();

  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("margin_min_price, table_price")
    .eq("id", vehicleId)
    .eq("tenant_id", session.tenant.id)
    .maybeSingle();

  await recordSale({
    tenantId: session.tenant.id,
    vehicleId,
    salePrice: vehicle?.margin_min_price ?? vehicle?.table_price ?? 0,
  });

  revalidatePath("/painel/estoque");
  revalidatePath("/painel/clientes");
  redirect("/painel/estoque");
}

export async function updateVehicleFields(
  vehicleId: string,
  formData: FormData,
): Promise<{ error: string | null }> {
  const session = await requireAdmin();
  const supabase = await createClient();

  const title = String(formData.get("title") ?? "").trim();
  const tablePriceRaw = formData.get("table_price");
  if (!title) return { error: "Informe o nome completo do carro." };
  if (!tablePriceRaw) return { error: "Informe o preço de venda." };

  // Photos are uploaded straight from the browser to Storage (see PhotoManager /
  // uploadVehiclePhoto.ts) — this action only ever receives the resulting URLs,
  // already in the order the user arranged them.
  const photoUrls = formData.getAll("photo_urls").map(String);
  const options = formData.getAll("options").map(String);
  const num = (name: string) => {
    const v = formData.get(name);
    return v ? Number(v) : null;
  };
  const str = (name: string) => {
    const v = String(formData.get(name) ?? "").trim();
    return v || null;
  };

  const { error } = await supabase
    .from("vehicles")
    .update({
      title,
      brand: str("brand"),
      category: str("category"),
      year: num("year"),
      km: num("km"),
      doors: num("doors"),
      color: str("color"),
      gear: str("gear"),
      fuel: str("fuel"),
      description: str("description"),
      engine: str("engine"),
      owners_count: num("owners_count"),
      video_url: str("video_url"),
      table_price: Number(tablePriceRaw),
      acquired_at: str("acquired_at"),
      options,
      premium: formData.get("premium") === "true",
      photo_urls: photoUrls,
    })
    .eq("id", vehicleId)
    .eq("tenant_id", session.tenant.id);

  if (error) return { error: error.message };

  revalidatePath(`/painel/estoque/${vehicleId}`);
  revalidatePath("/painel/estoque");
  redirect(`/painel/estoque/${vehicleId}`);
}

export async function removeVehicle(vehicleId: string) {
  const session = await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase
    .from("vehicles")
    .update({ status: "removido" })
    .eq("id", vehicleId)
    .eq("tenant_id", session.tenant.id);

  if (error) throw error;

  revalidatePath("/painel/estoque");
  redirect("/painel/estoque");
}
