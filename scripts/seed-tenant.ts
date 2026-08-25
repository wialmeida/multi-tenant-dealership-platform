/**
 * Provisiona um tenant + usuário administrador manualmente (v1 do WAP Motors não
 * tem cadastro self-service de lojas). Requer as migrations em supabase/migrations
 * já aplicadas e as variáveis SUPABASE_SERVICE_ROLE_KEY / NEXT_PUBLIC_SUPABASE_URL.
 *
 * Uso:
 *   npm run seed:tenant -- --slug=car-premium --name="Car Premium" \
 *     --email=admin@carpremium.com --password=troque-esta-senha
 */
import { createClient } from "@supabase/supabase-js";

try {
  process.loadEnvFile(".env.local");
} catch {
  // .env.local ausente — segue com o que já estiver no ambiente.
}

function arg(name: string): string | undefined {
  const found = process.argv.find((a) => a.startsWith(`--${name}=`));
  return found?.slice(name.length + 3);
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error("Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no ambiente (.env.local).");
  }

  const slug = arg("slug") ?? "car-premium";
  const name = arg("name") ?? "Car Premium";
  const email = arg("email");
  const password = arg("password");
  if (!email || !password) {
    throw new Error("Passe --email=... e --password=... do usuário administrador.");
  }

  const admin = createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  console.log(`Criando tenant "${name}" (${slug})...`);
  const { data: tenant, error: tenantError } = await admin
    .from("tenants")
    .insert({ slug, name })
    .select()
    .single();
  if (tenantError) throw tenantError;

  console.log(`Criando usuário ${email}...`);
  const { data: userRes, error: userError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (userError) throw userError;

  console.log("Vinculando usuário ao tenant como administrador...");
  const { error: membershipError } = await admin.from("tenant_users").insert({
    tenant_id: tenant.id,
    user_id: userRes.user.id,
    role: "administrador",
    email,
  });
  if (membershipError) throw membershipError;

  console.log(`Pronto! Tenant "${name}" criado e ${email} é administrador. Login em /painel/login.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
