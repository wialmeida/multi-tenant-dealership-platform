/**
 * Sobe uma imagem local pro bucket público de fotos e seta como logo_url (ou
 * founder_photo_url) de um tenant. Requer SUPABASE_SERVICE_ROLE_KEY.
 *
 * Uso:
 *   npm run upload:logo -- --slug=car-premium --file=carpremiumpoa.png --field=logo_url
 */
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

try {
  process.loadEnvFile(".env.local");
} catch {
  // segue com o que já estiver no ambiente
}

function arg(name: string): string | undefined {
  const found = process.argv.find((a) => a.startsWith(`--${name}=`));
  return found?.slice(name.length + 3);
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) throw new Error("Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY.");

  const slug = arg("slug");
  const file = arg("file");
  const field = arg("field") ?? "logo_url";
  if (!slug || !file) throw new Error("Passe --slug=... e --file=...");

  const admin = createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });

  const { data: tenant, error: tenantError } = await admin.from("tenants").select("id").eq("slug", slug).single();
  if (tenantError || !tenant) throw tenantError ?? new Error("Tenant não encontrado.");

  const bytes = readFileSync(file);
  const ext = file.split(".").pop() || "png";
  const path = `${tenant.id}/branding/${field}-${Date.now()}.${ext}`;

  const { error: uploadError } = await admin.storage
    .from("vehicle-photos")
    .upload(path, bytes, { contentType: `image/${ext === "jpg" ? "jpeg" : ext}`, upsert: true });
  if (uploadError) throw uploadError;

  const { data: pub } = admin.storage.from("vehicle-photos").getPublicUrl(path);

  const { error: updateError } = await admin.from("tenants").update({ [field]: pub.publicUrl }).eq("id", tenant.id);
  if (updateError) throw updateError;

  console.log(`Pronto! ${field} do tenant "${slug}" agora é: ${pub.publicUrl}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
