import { requireTenantSession } from "@/lib/auth";
import { countAvailableVehicles, countVehiclesWithoutMargin } from "@/lib/queries/vehicles.server";
import { listTenantLeads } from "@/lib/queries/leads.server";
import { PainelShell } from "./PainelShell";

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireTenantSession();
  const [estoqueCount, semMargemCount, leads] = await Promise.all([
    countAvailableVehicles(session.tenant.id),
    countVehiclesWithoutMargin(session.tenant.id),
    listTenantLeads(session.tenant.id),
  ]);

  const today = new Date();
  const overdueCount = leads.filter(
    (l) => l.follow_up_at && new Date(l.follow_up_at) < today && l.stage !== "won" && l.stage !== "lost",
  ).length;

  return (
    <PainelShell
      tenantName={session.tenant.name}
      logoUrl={session.tenant.logo_url}
      userEmail={session.email}
      userId={session.userId}
      avatarUrl={session.avatarUrl}
      role={session.role}
      estoqueCount={estoqueCount}
      semMargemCount={semMargemCount}
      overdueCount={overdueCount}
    >
      {children}
    </PainelShell>
  );
}
