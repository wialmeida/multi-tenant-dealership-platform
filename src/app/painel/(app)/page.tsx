import { requireTenantSession } from "@/lib/auth";
import { listTenantVehicles } from "@/lib/queries/vehicles.server";
import { listTenantLeads, listTenantSales } from "@/lib/queries/leads.server";
import { getGoal } from "@/lib/queries/goals.server";
import { daysInStock } from "@/lib/vehicles";
import { STAGES } from "@/lib/leads";
import { PainelView, type AdminExtras, type ParadoItem, type SalePoint } from "./PainelView";

export default async function PainelPage() {
  const session = await requireTenantSession();
  const now = new Date();

  const [vehicles, leads, sales, goal] = await Promise.all([
    listTenantVehicles(session.tenant.id),
    listTenantLeads(session.tenant.id),
    listTenantSales(session.tenant.id),
    getGoal(session.tenant.id, now.getFullYear(), now.getMonth() + 1),
  ]);

  const availableVehicles = vehicles.filter((v) => v.status === "disponivel");
  const semMargemCount = availableVehicles.filter((v) => v.margin_min_price == null).length;

  const withDays = availableVehicles
    .map((v) => ({ v, days: daysInStock(v.acquired_at) }))
    .filter((x) => x.days != null) as { v: (typeof availableVehicles)[number]; days: number }[];

  const giroMedio = withDays.length ? Math.round(withDays.reduce((s, x) => s + x.days, 0) / withDays.length) : null;

  const parados: ParadoItem[] = [...withDays]
    .sort((a, b) => b.days - a.days)
    .slice(0, 6)
    .map(({ v, days }) => ({
      id: v.id,
      title: v.title,
      meta: [v.year, v.km != null ? `${v.km.toLocaleString("pt-BR")} km` : null].filter(Boolean).join(" · "),
      price: v.table_price,
      days,
    }));

  const valeNaVenda = availableVehicles.reduce((sum, v) => sum + (v.margin_min_price ?? v.table_price), 0);

  const funnelCounts = Object.fromEntries(STAGES.map((s) => [s.key, leads.filter((l) => l.stage === s.key).length])) as Record<
    string,
    number
  >;

  const salePoints: SalePoint[] = sales.map((s) => ({ id: s.id, sale_price: s.sale_price, sold_at: s.sold_at }));

  const monthlyTrend = Array.from({ length: 12 }, (_, i) => {
    const count = sales.filter((s) => {
      const d = new Date(s.sold_at);
      return d.getFullYear() === now.getFullYear() && d.getMonth() === i;
    }).length;
    return count;
  });

  let adminExtras: AdminExtras | undefined;
  if (session.role === "administrador") {
    const costByVehicle = new Map(vehicles.map((v) => [v.id, v.cost]));
    const investedTotal = availableVehicles.reduce((sum, v) => sum + (v.cost ?? 0), 0);
    const lucroEsperado = availableVehicles
      .filter((v) => v.margin_min_price != null && v.cost != null)
      .reduce((sum, v) => sum + (v.margin_min_price! - v.cost!), 0);
    const salesWithCost = sales.map((s) => ({
      id: s.id,
      sale_price: s.sale_price,
      sold_at: s.sold_at,
      cost: costByVehicle.get(s.vehicle_id) ?? null,
    }));

    adminExtras = { investedTotal, lucroEsperado, salesWithCost };
  }

  return (
    <PainelView
      tenantName={session.tenant.name}
      role={session.role}
      goalTarget={goal?.target ?? 0}
      goalDone={salePoints.filter((s) => {
        const d = new Date(s.sold_at);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      }).length}
      semMargemCount={semMargemCount}
      totalStockCount={availableVehicles.length}
      giroMedio={giroMedio}
      paradosCount={availableVehicles.filter((v) => (daysInStock(v.acquired_at) ?? 0) >= 90).length}
      parados={parados}
      valeNaVenda={valeNaVenda}
      funnelCounts={funnelCounts}
      salePoints={salePoints}
      monthlyTrend={monthlyTrend}
      adminExtras={adminExtras}
    />
  );
}
