import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export interface TenantSummary {
  id: string;
  slug: string;
  name: string;
  created_at: string;
  vehicle_count: number;
  admin_email: string | null;
  api_key: string;
  logo_url: string | null;
  hero_image_url: string | null;
  whatsapp_number: string | null;
  address: string | null;
  founder_name: string | null;
  founder_photo_url: string | null;
  founder_quote: string | null;
  hours_weekdays: string | null;
  hours_saturday: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  linkedin_url: string | null;
  google_reviews_url: string | null;
}

/** Only ever call this from a `/superadmin` route (already gated by
 * requireSuperAdmin) — it bypasses RLS to see every tenant on the platform. */
export async function listAllTenants(): Promise<TenantSummary[]> {
  const admin = createAdminClient();

  const { data: tenants, error } = await admin.from("tenants").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  if (!tenants) return [];

  const [{ data: vehicles }, { data: members }] = await Promise.all([
    admin.from("vehicles").select("tenant_id").neq("status", "removido"),
    admin.from("tenant_users").select("tenant_id, email, role"),
  ]);

  const vehicleCountByTenant = new Map<string, number>();
  for (const v of vehicles ?? []) {
    vehicleCountByTenant.set(v.tenant_id, (vehicleCountByTenant.get(v.tenant_id) ?? 0) + 1);
  }

  const adminEmailByTenant = new Map<string, string>();
  for (const m of members ?? []) {
    if (m.role === "administrador" && m.email && !adminEmailByTenant.has(m.tenant_id)) {
      adminEmailByTenant.set(m.tenant_id, m.email);
    }
  }

  return tenants.map((t) => ({
    id: t.id,
    slug: t.slug,
    name: t.name,
    created_at: t.created_at,
    vehicle_count: vehicleCountByTenant.get(t.id) ?? 0,
    admin_email: adminEmailByTenant.get(t.id) ?? null,
    api_key: t.api_key,
    logo_url: t.logo_url,
    hero_image_url: t.hero_image_url,
    whatsapp_number: t.whatsapp_number,
    address: t.address,
    founder_name: t.founder_name,
    founder_photo_url: t.founder_photo_url,
    founder_quote: t.founder_quote,
    hours_weekdays: t.hours_weekdays,
    hours_saturday: t.hours_saturday,
    instagram_url: t.instagram_url,
    facebook_url: t.facebook_url,
    linkedin_url: t.linkedin_url,
    google_reviews_url: t.google_reviews_url,
  }));
}
