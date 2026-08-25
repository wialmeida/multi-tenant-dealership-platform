import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Vehicle } from "@/lib/vehicles";

export async function listTenantVehicles(tenantId: string): Promise<Vehicle[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vehicles")
    .select("*")
    .eq("tenant_id", tenantId)
    .neq("status", "removido")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as Vehicle[];
}

export async function countAvailableVehicles(tenantId: string): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("vehicles")
    .select("id", { count: "exact", head: true })
    .eq("tenant_id", tenantId)
    .eq("status", "disponivel");

  if (error) throw error;
  return count ?? 0;
}

export async function countVehiclesWithoutMargin(tenantId: string): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("vehicles")
    .select("id", { count: "exact", head: true })
    .eq("tenant_id", tenantId)
    .eq("status", "disponivel")
    .is("margin_min_price", null);

  if (error) throw error;
  return count ?? 0;
}

export async function getVehicle(tenantId: string, vehicleId: string): Promise<Vehicle | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vehicles")
    .select("*")
    .eq("tenant_id", tenantId)
    .eq("id", vehicleId)
    .maybeSingle();

  if (error) throw error;
  return data as Vehicle | null;
}
