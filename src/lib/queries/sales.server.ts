import "server-only";
import { createClient } from "@/lib/supabase/server";

/**
 * Records a sale and keeps `vehicles.status/sold_price/sold_at` (denormalized
 * for quick Estoque reads) in sync with the `sales` table (source of truth for
 * Painel/Metas/Relatórios). Both the Estoque "Marcar como vendido" action and
 * the Clientes "mover pra Vendeu" action go through this.
 */
export async function recordSale(params: {
  tenantId: string;
  vehicleId: string;
  leadId?: string | null;
  salePrice: number;
  paymentMethod?: string | null;
}) {
  const supabase = await createClient();
  const soldAt = new Date().toISOString();

  const { error: saleError } = await supabase.from("sales").insert({
    tenant_id: params.tenantId,
    vehicle_id: params.vehicleId,
    lead_id: params.leadId ?? null,
    sale_price: params.salePrice,
    payment_method: params.paymentMethod ?? null,
    sold_at: soldAt,
  });
  if (saleError) throw saleError;

  const { error: vehicleError } = await supabase
    .from("vehicles")
    .update({ status: "vendido", sold_price: params.salePrice, sold_at: soldAt })
    .eq("id", params.vehicleId)
    .eq("tenant_id", params.tenantId);
  if (vehicleError) throw vehicleError;
}
