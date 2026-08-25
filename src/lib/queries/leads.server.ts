import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Lead, Sale } from "@/lib/leads";

export async function listTenantLeads(tenantId: string): Promise<Lead[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as Lead[];
}

export async function listTenantSales(tenantId: string): Promise<Sale[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("sales")
    .select("*")
    .eq("tenant_id", tenantId)
    .order("sold_at", { ascending: false });

  if (error) throw error;
  return data as Sale[];
}
