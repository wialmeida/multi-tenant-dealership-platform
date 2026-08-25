"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireSuperAdmin } from "@/lib/superadmin";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { generateApiKey } from "@/lib/apiKey";

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export async function createTenant(formData: FormData): Promise<{ error: string | null }> {
  await requireSuperAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim().toLowerCase();
  const adminEmail = String(formData.get("admin_email") ?? "").trim();
  const adminPassword = String(formData.get("admin_password") ?? "");

  if (!name) return { error: "Informe o nome da loja." };
  if (!SLUG_PATTERN.test(slug)) {
    return { error: "O identificador (subdomínio) só pode ter letras minúsculas, números e hífen. Ex: revenda-xyz." };
  }
  if (!adminEmail || !adminPassword) return { error: "Informe e-mail e senha do administrador da loja." };
  if (adminPassword.length < 6) return { error: "A senha precisa ter pelo menos 6 caracteres." };

  const admin = createAdminClient();

  const { data: tenant, error: tenantError } = await admin
    .from("tenants")
    .insert({ name, slug, api_key: generateApiKey() })
    .select("id")
    .single();

  if (tenantError) {
    if (tenantError.code === "23505") return { error: `Já existe uma loja com o identificador "${slug}".` };
    return { error: tenantError.message };
  }

  const { data: userRes, error: userError } = await admin.auth.admin.createUser({
    email: adminEmail,
    password: adminPassword,
    email_confirm: true,
  });
  if (userError || !userRes.user) {
    await admin.from("tenants").delete().eq("id", tenant.id);
    return { error: userError?.message ?? "Falha ao criar o login do administrador." };
  }

  const { error: membershipError } = await admin.from("tenant_users").insert({
    tenant_id: tenant.id,
    user_id: userRes.user.id,
    role: "administrador",
    email: adminEmail,
  });
  if (membershipError) return { error: membershipError.message };

  revalidatePath("/superadmin");
  return { error: null };
}

const BRANDING_TEXT_FIELDS = [
  "name",
  "whatsapp_number",
  "address",
  "hours_weekdays",
  "hours_saturday",
  "instagram_url",
  "facebook_url",
  "linkedin_url",
  "google_reviews_url",
  "founder_name",
  "founder_quote",
] as const;

const BRANDING_IMAGE_FIELDS = ["logo_url", "hero_image_url", "founder_photo_url"] as const;

function emptyToNull(value: FormDataEntryValue | null): string | null {
  const trimmed = String(value ?? "").trim();
  return trimmed || null;
}

export async function updateTenantBranding(tenantId: string, formData: FormData): Promise<{ error: string | null }> {
  await requireSuperAdmin();

  const admin = createAdminClient();
  const updates: Record<string, string | null> = {};

  for (const field of BRANDING_TEXT_FIELDS) {
    updates[field] = emptyToNull(formData.get(field));
  }
  if (!updates.name) return { error: "Informe o nome da loja." };

  for (const field of BRANDING_IMAGE_FIELDS) {
    const file = formData.get(field);
    if (file instanceof File && file.size > 0) {
      const ext = file.name.split(".").pop() || "png";
      const path = `${tenantId}/branding/${field}-${Date.now()}.${ext}`;
      const bytes = new Uint8Array(await file.arrayBuffer());

      const { error: uploadError } = await admin.storage
        .from("vehicle-photos")
        .upload(path, bytes, { contentType: file.type || `image/${ext}`, upsert: true });
      if (uploadError) return { error: uploadError.message };

      const { data: pub } = admin.storage.from("vehicle-photos").getPublicUrl(path);
      updates[field] = pub.publicUrl;
    }
  }

  const { error } = await admin.from("tenants").update(updates).eq("id", tenantId);
  if (error) return { error: error.message };

  revalidatePath("/superadmin");
  return { error: null };
}

export async function regenerateApiKey(tenantId: string): Promise<{ error: string | null; apiKey: string | null }> {
  await requireSuperAdmin();

  const admin = createAdminClient();
  const newKey = generateApiKey();

  const { error } = await admin.from("tenants").update({ api_key: newKey }).eq("id", tenantId);
  if (error) return { error: error.message, apiKey: null };

  revalidatePath("/superadmin");
  return { error: null, apiKey: newKey };
}

export async function superAdminSignOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/superadmin/login");
}
