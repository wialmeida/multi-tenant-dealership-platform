import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { requireTenantSession } from "@/lib/auth";
import { NovoCarroForm } from "./NovoCarroForm";

export default async function NovoCarroPage() {
  const session = await requireTenantSession();
  if (session.role !== "administrador") redirect("/painel/estoque");

  return (
    <div style={{ padding: 32, maxWidth: "var(--container)" }}>
      <Link href="/painel/estoque" className="inline-flex items-center gap-1 text-sm font-semibold text-text-muted">
        <ChevronLeft size={16} /> Voltar ao estoque
      </Link>
      <h1 className="mt-3 text-3xl font-extrabold text-text-strong">Adicionar carro</h1>
      <div className="mt-6 max-w-4xl">
        <NovoCarroForm tenantId={session.tenant.id} />
      </div>
    </div>
  );
}
