import { requireTenantSession } from "@/lib/auth";
import { listTenantLeads, listTenantSales } from "@/lib/queries/leads.server";
import { listTenantVehicles } from "@/lib/queries/vehicles.server";
import { ClientesBoard } from "./ClientesBoard";

export default async function ClientesPage({
  searchParams,
}: {
  searchParams: Promise<{ carro?: string; novo?: string }>;
}) {
  const session = await requireTenantSession();
  const { carro, novo } = await searchParams;

  const [leads, sales, vehicles] = await Promise.all([
    listTenantLeads(session.tenant.id),
    listTenantSales(session.tenant.id),
    listTenantVehicles(session.tenant.id),
  ]);

  return (
    <ClientesBoard
      leads={leads}
      sales={sales}
      vehicles={vehicles}
      role={session.role}
      openNewWithVehicleId={carro}
      openNew={novo === "1"}
    />
  );
}
