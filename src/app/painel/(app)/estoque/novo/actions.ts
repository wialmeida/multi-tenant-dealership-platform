"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireTenantSession } from "@/lib/auth";

export async function createVehicle(formData: FormData): Promise<{ error: string | null }> {
  const session = await requireTenantSession();
  if (session.role !== "administrador") return { error: "Só o administrador pode adicionar carros." };

  const supabase = await createClient();

  const title = String(formData.get("title") ?? "").trim();
  const tablePriceRaw = formData.get("table_price");
  if (!title) return { error: "Informe o nome completo do carro." };
  if (!tablePriceRaw) return { error: "Informe o preço de venda." };

  // Photos are uploaded straight from the browser to Storage (see PhotoManager /
  // uploadVehiclePhoto.ts) — this action only ever receives the resulting URLs.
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

  const { data: vehicle, error } = await supabase
    .from("vehicles")
    .insert({
      tenant_id: session.tenant.id,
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
      cost: num("cost"),
      acquired_at: str("acquired_at"),
      options,
      premium: formData.get("premium") === "true",
      photo_urls: photoUrls,
    })
    .select("id")
    .single();

  if (error || !vehicle) return { error: `Falha ao salvar o carro: ${error?.message}` };

  redirect(`/painel/estoque/${vehicle.id}`);
}
