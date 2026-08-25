import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Tenant } from "@/lib/auth";
import type { PublicVehicle } from "@/lib/vehicles";

/** Memoized per-request — the layout and the page both need the tenant. */
export const getTenantBySlug = cache(async (slug: string): Promise<Tenant | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("tenants").select("*").eq("slug", slug).maybeSingle();
  if (error) throw error;
  return data as Tenant | null;
});

export async function listPublicVehicles(tenantId: string): Promise<PublicVehicle[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("public_vehicles")
    .select("*")
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as PublicVehicle[];
}

export async function getPublicVehicle(tenantId: string, vehicleId: string): Promise<PublicVehicle | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("public_vehicles")
    .select("*")
    .eq("tenant_id", tenantId)
    .eq("id", vehicleId)
    .maybeSingle();

  if (error) throw error;
  return data as PublicVehicle | null;
}
