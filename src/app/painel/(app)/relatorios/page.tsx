import { requireTenantSession } from "@/lib/auth";
import { listTrafficEntries } from "@/lib/queries/traffic.server";
import { listTenantLeads, listTenantSales } from "@/lib/queries/leads.server";
import { listTenantVehicles } from "@/lib/queries/vehicles.server";
import { RelatoriosView } from "./RelatoriosView";

export default async function RelatoriosPage() {
  const session = await requireTenantSession();

  if (session.role !== "administrador") {
    return (
      <div style={{ padding: 32, maxWidth: "var(--container)" }}>
        <h1 className="text-3xl font-extrabold text-text-strong">Relatórios</h1>
        <p className="mt-2 text-sm text-text-muted">Essa área é restrita ao administrador.</p>
      </div>
    );
  }

  const now = new Date();
  const [trafficEntries, leads, sales, vehicles] = await Promise.all([
    listTrafficEntries(session.tenant.id),
    listTenantLeads(session.tenant.id),
    listTenantSales(session.tenant.id),
    listTenantVehicles(session.tenant.id),
  ]);

  const costByVehicle = new Map(vehicles.map((v) => [v.id, v.cost]));
  const titleByVehicle = new Map(vehicles.map((v) => [v.id, v.title]));

  return (
    <RelatoriosView
      tenantName={session.tenant.name}
      initialYear={now.getFullYear()}
      initialMonth={now.getMonth() + 1}
      trafficEntries={trafficEntries}
      leads={leads.map((l) => ({ id: l.id, created_at: l.created_at }))}
      sales={sales.map((s) => ({
        id: s.id,
        vehicle_id: s.vehicle_id,
        vehicle_title: titleByVehicle.get(s.vehicle_id) ?? "Veículo removido",
        sale_price: s.sale_price,
        cost: costByVehicle.get(s.vehicle_id) ?? null,
        sold_at: s.sold_at,
      }))}
    />
  );
}
