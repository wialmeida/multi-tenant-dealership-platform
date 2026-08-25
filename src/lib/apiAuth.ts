import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Resolves the tenant identified by the request's `Authorization: Bearer <api_key>`
 * header. Returns null on any missing/malformed header or unknown key — callers
 * must treat null as "respond 401", never as "no tenant restriction".
 */
export async function resolveTenantFromRequest(request: Request): Promise<{ id: string; name: string } | null> {
  const authHeader = request.headers.get("authorization") ?? "";
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;

  const apiKey = match[1].trim();
  if (!apiKey) return null;

  const admin = createAdminClient();
  const { data, error } = await admin.from("tenants").select("id, name").eq("api_key", apiKey).maybeSingle();
  if (error || !data) return null;

  return data;
}
