import { notFound } from "next/navigation";
import { requireTenantSession } from "@/lib/auth";
import { getVehicle } from "@/lib/queries/vehicles.server";
import { maskVehicleForRole } from "@/lib/vehicles";
import { VehicleDetail } from "./VehicleDetail";

export default async function VehicleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireTenantSession();
  const vehicle = await getVehicle(session.tenant.id, id);
  if (!vehicle) notFound();

  const masked = maskVehicleForRole(vehicle, session.role);
  return <VehicleDetail vehicle={masked} role={session.role} />;
}
