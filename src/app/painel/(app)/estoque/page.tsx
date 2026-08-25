import { requireTenantSession } from "@/lib/auth";
import { listTenantVehicles } from "@/lib/queries/vehicles.server";
import { maskVehicleForRole } from "@/lib/vehicles";
import { EstoqueGrid } from "./EstoqueGrid";

export default async function EstoquePage() {
  const session = await requireTenantSession();
  const vehicles = await listTenantVehicles(session.tenant.id);
  const masked = vehicles.map((v) => maskVehicleForRole(v, session.role));

  return <EstoqueGrid vehicles={masked} role={session.role} />;
}
