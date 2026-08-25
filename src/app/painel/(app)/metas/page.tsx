import { requireTenantSession } from "@/lib/auth";
import { getGoal } from "@/lib/queries/goals.server";
import { listTenantLeads, listTenantSales } from "@/lib/queries/leads.server";
import { MetasView } from "./MetasView";

export default async function MetasPage() {
  const session = await requireTenantSession();
  const now = new Date();

  const [goal, leads, sales] = await Promise.all([
    getGoal(session.tenant.id, now.getFullYear(), now.getMonth() + 1),
    listTenantLeads(session.tenant.id),
    listTenantSales(session.tenant.id),
  ]);

  const salesThisMonth = sales.filter((s) => {
    const d = new Date(s.sold_at);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  return (
    <MetasView
      tenantName={session.tenant.name}
      role={session.role}
      target={goal?.target ?? 0}
      done={salesThisMonth.length}
      leads={leads}
      year={now.getFullYear()}
      month={now.getMonth() + 1}
    />
  );
}
