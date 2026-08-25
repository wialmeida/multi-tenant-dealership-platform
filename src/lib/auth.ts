import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type TenantRole = "administrador" | "vendedor";

export interface Tenant {
  id: string;
  slug: string;
  name: string;
  primary_color: string;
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
  gallery_photo_urls: string[];
}

export interface TenantSession {
  userId: string;
  email: string | null;
  avatarUrl: string | null;
  role: TenantRole;
  tenant: Tenant;
}

/**
 * Loads the current user's tenant membership. Redirects to /painel/login if
 * there's no session or no membership (e.g. a user was removed from the tenant).
 * v1 assumes one membership per user — revisit if a person runs multiple lojas.
 */
export async function requireTenantSession(): Promise<TenantSession> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/painel/login");

  const { data: membership, error } = await supabase
    .from("tenant_users")
    .select("role, tenant:tenants(*)")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !membership || !membership.tenant) {
    redirect("/painel/login");
  }

  return {
    userId: user.id,
    email: user.email ?? null,
    avatarUrl: (user.user_metadata?.avatar_url as string | undefined) ?? null,
    role: membership.role as TenantRole,
    tenant: membership.tenant as unknown as Tenant,
  };
}
