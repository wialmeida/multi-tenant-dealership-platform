"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireTenantSession } from "@/lib/auth";
import type { TenantRole } from "@/lib/auth";
import { listTeamMembers } from "@/lib/queries/team.server";
import type { TeamMember } from "@/lib/team";

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/painel/login");
}

/** Uploads straight to Storage happen client-side (see AccountDialog); this just
 * records the resulting URL on the user's own auth profile. */
export async function updateMyAvatar(avatarUrl: string): Promise<{ error: string | null }> {
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ data: { avatar_url: avatarUrl } });
  if (error) return { error: error.message };

  revalidatePath("/painel", "layout");
  return { error: null };
}

export async function getTeamMembers(): Promise<{ members: TeamMember[]; error: string | null }> {
  const session = await requireTenantSession();
  if (session.role !== "administrador") return { members: [], error: "Só o administrador pode ver a equipe." };

  try {
    const members = await listTeamMembers(session.tenant.id);
    return { members, error: null };
  } catch (err) {
    return { members: [], error: err instanceof Error ? err.message : "Falha ao carregar a equipe." };
  }
}

export async function inviteTeamMember(
  email: string,
  password: string,
  role: TenantRole,
): Promise<{ error: string | null }> {
  const session = await requireTenantSession();
  if (session.role !== "administrador") return { error: "Só o administrador pode criar usuários." };
  if (!email || !password) return { error: "Informe e-mail e senha." };

  const admin = createAdminClient();

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (createError || !created.user) return { error: createError?.message ?? "Falha ao criar usuário." };

  const { error: membershipError } = await admin.from("tenant_users").insert({
    tenant_id: session.tenant.id,
    user_id: created.user.id,
    role,
    email,
  });
  if (membershipError) return { error: membershipError.message };

  revalidatePath("/painel", "layout");
  return { error: null };
}

export async function updateTeamMemberRole(tenantUserId: string, role: TenantRole): Promise<{ error: string | null }> {
  const session = await requireTenantSession();
  if (session.role !== "administrador") return { error: "Só o administrador pode alterar cargos." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("tenant_users")
    .update({ role })
    .eq("id", tenantUserId)
    .eq("tenant_id", session.tenant.id);

  if (error) return { error: error.message };

  revalidatePath("/painel", "layout");
  return { error: null };
}

export async function removeTeamMember(tenantUserId: string): Promise<{ error: string | null }> {
  const session = await requireTenantSession();
  if (session.role !== "administrador") return { error: "Só o administrador pode remover usuários." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("tenant_users")
    .delete()
    .eq("id", tenantUserId)
    .eq("tenant_id", session.tenant.id);

  if (error) return { error: error.message };

  revalidatePath("/painel", "layout");
  return { error: null };
}
