import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export interface SuperAdminSession {
  userId: string;
  email: string;
}

function superAdminEmails(): string[] {
  return (process.env.SUPERADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isSuperAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return superAdminEmails().includes(email.toLowerCase());
}

/**
 * Platform-level admin (the WAP Motors owner) — separate from a tenant's own
 * `administrador` role. Not tied to `tenant_users` at all; just an email
 * allowlist (`SUPERADMIN_EMAILS`), checked against the current Supabase session.
 */
export async function requireSuperAdmin(): Promise<SuperAdminSession> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/superadmin/login");
  if (!isSuperAdminEmail(user.email)) redirect("/painel");

  return { userId: user.id, email: user.email! };
}
