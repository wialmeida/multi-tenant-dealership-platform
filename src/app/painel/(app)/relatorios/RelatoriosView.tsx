"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Megaphone, CheckCircle2, TrendingUp, Percent } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/ds";
import { MetaLogo } from "@/components/icons/MetaLogo";
import { formatBRL } from "@/lib/vehicles";
import { splitMonthIntoWeeks, formatWeekRangeBR, type TrafficWeeklyEntry } from "@/lib/traffic";
import { setWeeklyInvestment } from "./actions";

const MONTH_NAMES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

interface SaleRow {
  id: string;
  vehicle_id: string;
  vehicle_title: string;
  sale_price: number;
  cost: number | null;
  sold_at: string;
}

function inRange(dateStr: string, start: string, end: string) {
  const d = dateStr.slice(0, 10);
  return d >= start && d <= end;
}

function pct(n: number) {
  return `${n >= 0 ? "" : "-"}${Math.abs(n).toFixed(0)}%`;
}

export function RelatoriosView({
  tenantName,
  initialYear,
  initialMonth,
  trafficEntries,
  leads,
  sales,
}: {
  tenantName: string;
  initialYear: number;
  initialMonth: number;
  trafficEntries: TrafficWeeklyEntry[];
  leads: { id: string; created_at: string }[];
  sales: SaleRow[];
}) {
  const router = useRouter();
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);

  const weeks = useMemo(() => splitMonthIntoWeeks(year, month), [year, month]);
  const entryByStart = useMemo(() => new Map(trafficEntries.map((e) => [e.week_start, e.invested])), [trafficEntries]);

  const rows = weeks.map((w) => {
    const invested = entryByStart.get(w.start) ?? 0;
    const leadsCount = leads.filter((l) => inRange(l.created_at, w.start, w.end)).length;
    const weekSales = sales.filter((s) => inRange(s.sold_at, w.start, w.end));
    const vendas = weekSales.length;
    const lucro = weekSales.reduce((s, sale) => s + (sale.sale_price - (sale.cost ?? 0)), 0);
    const custoLead = leadsCount > 0 ? invested / leadsCount : null;
    const conversao = leadsCount > 0 ? (vendas / leadsCount) * 100 : null;
    const custoVenda = vendas > 0 ? invested / vendas : null;
    const roi = invested > 0 ? ((lucro - invested) / invested) * 100 : null;
    return { week: w, invested, leadsCount, vendas, lucro, custoLead, conversao, custoVenda, roi };
  });

  const totals = rows.reduce(
    (acc, r) => ({
      invested: acc.invested + r.invested,
      leadsCount: acc.leadsCount + r.leadsCount,
      vendas: acc.vendas + r.vendas,
      lucro: acc.lucro + r.lucro,
    }),
    { invested: 0, leadsCount: 0, vendas: 0, lucro: 0 },
  );
  const totalRoi = totals.invested > 0 ? ((totals.lucro - totals.invested) / totals.invested) * 100 : null;

  const monthSales = sales.filter((s) => inRange(s.sold_at, weeks[0].start, weeks[3].end));

  const todayISO = new Date().toISOString().slice(0, 10);
  const currentRow = rows.find((r) => todayISO >= r.week.start && todayISO <= r.week.end);

  function goMonth(delta: number) {
    const d = new Date(year, month - 1 + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth() + 1);
  }

  function handleSyncMeta() {
    toast.info("Integração com a Meta Ads ainda não configurada", {
      description: "Cadastre um app no Meta for Developers e adicione as credenciais pra ativar a sincronização automática.",
    });
  }

  return (
    <div style={{ padding: 32, maxWidth: "var(--container)" }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-text-strong">Relatórios</h1>
          <p className="mt-1 text-sm text-text-muted">Tráfego pago — {tenantName}</p>
        </div>
        <Button onClick={handleSyncMeta} className="bg-blue-600 hover:bg-blue-700">
          <MetaLogo size={16} /> Sincronizar Meta
        </Button>
      </div>

      <div className="mt-4 flex items-center justify-center gap-2">
        <button onClick={() => goMonth(-1)} className="flex h-8 w-8 items-center justify-center rounded-md border border-border-subtle" aria-label="Mês anterior">
          <ChevronLeft size={16} />
        </button>
        <span className="w-36 text-center font-semibold text-text-strong">
          {MONTH_NAMES[month - 1]} {year}
        </span>
        <button onClick={() => goMonth(1)} className="flex h-8 w-8 items-center justify-center rounded-md border border-border-subtle" aria-label="Próximo mês">
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="mt-6 rounded-lg p-6" style={{ background: "var(--ink)" }}>
        <span className="text-sm font-semibold text-white">
          Custo de tráfego por carro · esta semana{currentRow ? ` (${formatWeekRangeBR(currentRow.week)})` : ""}
        </span>
        <div className="mt-2 text-3xl font-extrabold text-white">
          {currentRow && currentRow.custoVenda != null ? formatBRL(currentRow.custoVenda) : "—"}
        </div>
        {currentRow && currentRow.vendas === 0 && (
          <p className="mt-2 text-sm text-white/50">Nenhuma venda registrada nesta semana ainda.</p>
        )}
        {!currentRow && <p className="mt-2 text-sm text-white/50">Navegue até o mês atual pra ver o custo desta semana.</p>}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Investido no tráfego" value={formatBRL(totals.invested)} icon={<Megaphone size={38} />} />
        <StatCard label="Carros vendidos" value={totals.vendas} icon={<CheckCircle2 size={38} />} />
        <StatCard label="Lucro" value={formatBRL(totals.lucro)} accent="var(--color-success)" icon={<TrendingUp size={38} />} />
        <StatCard label="ROI" value={totalRoi != null ? pct(totalRoi) : "—"} icon={<Percent size={38} />} />
      </div>

      <div className="mt-6 overflow-x-auto rounded-lg border border-border-subtle bg-surface-card">
        <table className="w-full min-w-[820px] text-sm">
          <thead>
            <tr className="border-b border-border-subtle text-left text-xs text-text-faint">
              <th className="px-4 py-3 font-medium">Período</th>
              <th className="px-4 py-3 font-medium">Investido</th>
              <th className="px-4 py-3 font-medium">Leads</th>
              <th className="px-4 py-3 font-medium">Custo/lead</th>
              <th className="px-4 py-3 font-medium">Vendas</th>
              <th className="px-4 py-3 font-medium">Conversão</th>
              <th className="px-4 py-3 font-medium">Custo/venda</th>
              <th className="px-4 py-3 font-medium">Lucro</th>
              <th className="px-4 py-3 font-medium">ROI</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.week.start} className="border-b border-border-subtle last:border-0">
                <td className="px-4 py-3 text-text-strong">{formatWeekRangeBR(r.week)}</td>
                <td className="px-4 py-2">
                  <InvestedInput
                    weekStart={r.week.start}
                    weekEnd={r.week.end}
                    initial={r.invested}
                    onSaved={() => router.refresh()}
                  />
                </td>
                <td className="px-4 py-3 text-text-body">{r.leadsCount || "—"}</td>
                <td className="px-4 py-3 text-text-body">{r.custoLead != null ? formatBRL(r.custoLead) : "—"}</td>
                <td className="px-4 py-3 text-text-body">{r.vendas || "—"}</td>
                <td className="px-4 py-3 text-text-body">{r.conversao != null ? `${r.conversao.toFixed(0)}%` : "—"}</td>
                <td className="px-4 py-3 text-text-body">{r.custoVenda != null ? formatBRL(r.custoVenda) : "—"}</td>
                <td className="px-4 py-3 text-text-body">{r.vendas > 0 ? formatBRL(r.lucro) : "—"}</td>
                <td className="px-4 py-3 font-medium" style={{ color: r.roi != null && r.roi < 0 ? "var(--color-primary)" : "var(--green-700)" }}>
                  {r.roi != null ? pct(r.roi) : "—"}
                </td>
              </tr>
            ))}
            <tr className="bg-gray-50 font-semibold text-text-strong">
              <td className="px-4 py-3">Total do mês</td>
              <td className="px-4 py-3">{formatBRL(totals.invested)}</td>
              <td className="px-4 py-3">{totals.leadsCount}</td>
              <td className="px-4 py-3">—</td>
              <td className="px-4 py-3">{totals.vendas}</td>
              <td className="px-4 py-3">—</td>
              <td className="px-4 py-3">—</td>
              <td className="px-4 py-3">{formatBRL(totals.lucro)}</td>
              <td className="px-4 py-3">{totalRoi != null ? pct(totalRoi) : "—"}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-6">
        <h2 className="text-lg font-bold text-text-strong">Custo de tráfego por carro</h2>
        <p className="mt-1 text-xs text-text-faint">
          Investido da semana dividido pelas vendas da mesma semana — uma estimativa, já que os leads ainda não têm origem
          rastreada por anúncio.
        </p>
        <div className="mt-3 overflow-x-auto rounded-lg border border-border-subtle bg-surface-card">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-left text-xs text-text-faint">
                <th className="px-4 py-3 font-medium">Carro</th>
                <th className="px-4 py-3 font-medium">Vendido em</th>
                <th className="px-4 py-3 font-medium">Valor</th>
                <th className="px-4 py-3 font-medium">Custo de tráfego (estimado)</th>
              </tr>
            </thead>
            <tbody>
              {monthSales.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-xs text-text-faint">
                    Nenhuma venda nesse mês.
                  </td>
                </tr>
              )}
              {monthSales.map((s) => {
                const week = weeks.find((w) => inRange(s.sold_at, w.start, w.end));
                const row = rows.find((r) => r.week === week);
                const attributed = row && row.vendas > 0 ? row.invested / row.vendas : 0;
                return (
                  <tr key={s.id} className="border-b border-border-subtle last:border-0">
                    <td className="px-4 py-3 text-text-strong">{s.vehicle_title}</td>
                    <td className="px-4 py-3 text-text-faint">{s.sold_at.slice(8, 10)}/{s.sold_at.slice(5, 7)}</td>
                    <td className="px-4 py-3 text-text-body">{formatBRL(s.sale_price)}</td>
                    <td className="px-4 py-3 text-text-body">{formatBRL(attributed)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function InvestedInput({
  weekStart,
  weekEnd,
  initial,
  onSaved,
}: {
  weekStart: string;
  weekEnd: string;
  initial: number;
  onSaved?: () => void;
}) {
  const [digits, setDigits] = useState(initial ? String(Math.round(initial * 100)) : "");
  const [saving, setSaving] = useState(false);
  const amount = digits ? Number(digits) / 100 : 0;
  const display = digits ? amount.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "";

  async function save() {
    if (amount === initial) return;
    setSaving(true);
    await setWeeklyInvestment(weekStart, weekEnd, amount);
    setSaving(false);
    onSaved?.();
  }

  return (
    <div className="relative w-32">
      <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-xs text-text-faint">R$</span>
      <input
        inputMode="decimal"
        value={display}
        placeholder="0,00"
        onChange={(e) => setDigits(e.target.value.replace(/\D/g, ""))}
        onBlur={save}
        disabled={saving}
        className="h-8 w-full rounded-md border border-border-subtle bg-white pl-7 pr-2 text-sm outline-none focus:border-primary"
      />
    </div>
  );
}
