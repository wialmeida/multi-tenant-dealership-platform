import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { requireTenantSession } from "@/lib/auth";
import { getVehicle } from "@/lib/queries/vehicles.server";
import { EditarCarroForm } from "./EditarCarroForm";

export default async function EditarCarroPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireTenantSession();
  if (session.role !== "administrador") redirect(`/painel/estoque/${id}`);

  const vehicle = await getVehicle(session.tenant.id, id);
  if (!vehicle) notFound();

  return (
    <div style={{ padding: 32, maxWidth: "var(--container)" }}>
      <Link href={`/painel/estoque/${id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-text-muted">
        <ChevronLeft size={16} /> Voltar ao carro
      </Link>
      <h1 className="mt-3 text-3xl font-extrabold text-text-strong">Editar carro</h1>
      <div className="mt-6 max-w-4xl">
        <EditarCarroForm vehicle={vehicle} />
      </div>
    </div>
  );
}
