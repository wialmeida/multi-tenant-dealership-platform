import type { TenantRole } from "@/lib/auth";

export interface TeamMember {
  id: string; // tenant_users.id
  user_id: string;
  email: string | null;
  role: TenantRole;
  created_at: string;
}
