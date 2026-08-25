"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PiggyBank, TrendingUp, AlertTriangle, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { StatCard, Chip, DsAlert, ProgressBar, Sparkline } from "@/components/ds";
import { formatBRL } from "@/lib/vehicles";
import { STAGES } from "@/lib/leads";
import { computeGoalPace, MONTH_NAMES } from "@/lib/goals";
import type { TenantRole } from "@/lib/auth";

export interface SalePoint {
  id: string;
  sale_price: number;
  sold_at: string;
}

export interface ParadoItem {
  id: string;
  title: string;
  meta: string;
  price: number;
  days: number;
}

export interface AdminExtras {
  investedTotal: number;
  lucroEsperado: number;
  salesWithCost: { id: string; sale_price: number; sold_at: string; cost: number | null }[];
}

type Period = "today" | "yesterday" | "week" | "month" | "year" | "custom";

const PERIODS: { key: Period; label: string }[] = [
  { key: "today", label: "Hoje" },
  { key: "yesterday", label: "Ontem" },
  { key: "week", label: "Semana" },
  { key: "month", label: "Mês" },
  { key: "year", label: "Ano" },
  { key: "custom", label: "Personalizado" },
];

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function inPeriod(dateStr: string, period: Period, from: string, to: string): boolean {
  const d = new Date(dateStr);
  const now = new Date();
  const today0 = startOfDay(now);

  if (period === "today") return startOfDay(d).getTime() === today0.getTime();
  if (period === "yesterday") {
    const y = new Date(today0);
    y.setDate(y.getDate() - 1);
    return startOfDay(d).getTime() === y.getTime();
  }
  if (period === "week") {
    const weekAgo = new Date(today0);
    weekAgo.setDate(weekAgo.getDate() - 6);
    return d >= weekAgo && d <= now;
  }
  if (period === "month") return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  if (period === "year") return d.getFullYear() === now.getFullYear();
  if (period === "custom") {
    if (!from || !to) return true;
    const fromD = new Date(from);
    const toD = new Date(to);
    toD.setHours(23, 59, 59, 999);
    return d >= fromD && d <= toD;
  }
  return true;
}

/** Buckets values by day for the last `days` days — feeds the stat card sparklines
 * with a real (if modest) recent-momentum trend, independent of the period filter. */
function lastNDaysBuckets(points: { sold_at: string; value: number }[], days = 8): number[] {
  const today = startOfDay(new Date());
  const keys: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    keys.push(d.toISOString().slice(0, 10));
  }
  const totals = new Map(keys.map((k) => [k, 0]));
  for (const p of points) {
    const key = p.sold_at.slice(0, 10);
    if (totals.has(key)) totals.set(key, (totals.get(key) ?? 0) + p.value);
  }
  return keys.map((k) => totals.get(k) ?? 0);
}

export function PainelView({
  tenantName,
  role,
  goalTarget,
  goalDone,
  semMargemCount,
  totalStockCount,
  giroMedio,
  paradosCount,
  parados,
  valeNaVenda,
  funnelCounts,
  salePoints,
  monthlyTrend,
  adminExtras,
}: {
  tenantName: string;
  role: TenantRole;
  goalTarget: number;
  goalDone: number;
  semMargemCount: number;
  totalStockCount: number;
  giroMedio: number | null;
  paradosCount: number;
  parados: ParadoItem[];
  valeNaVenda: number;
  funnelCounts: Record<string, number>;
  salePoints: SalePoint[];
  monthlyTrend: number[];
  adminExtras?: AdminExtras;
}) {
  const [period, setPeriod] = useState<Period>("month");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");

  const isAdmin = role === "administrador";
  const now = new Date();
  const pace = goalTarget > 0 ? computeGoalPace(goalTarget, goalDone, now) : null;

  const filteredSales = useMemo(
    () => salePoints.filter((s) => inPeriod(s.sold_at, period, customFrom, customTo)),
    [salePoints, period, customFrom, customTo],
  );
  const filteredSalesWithCost = useMemo(
    () => adminExtras?.salesWithCost.filter((s) => inPeriod(s.sold_at, period, customFrom, customTo)) ?? [],
    [adminExtras, period, customFrom, customTo],
  );

  const faturamento = filteredSales.reduce((s, v) => s + v.sale_price, 0);
  const ticketMedio = filteredSales.length ? faturamento / filteredSales.length : 0;
  const lucro = filteredSalesWithCost.reduce((s, v) => s + (v.sale_price - (v.cost ?? 0)), 0);
  const margemPct = faturamento > 0 ? Math.round((lucro / faturamento) * 100) : 0;

  const faturamentoSpark = useMemo(
    () => lastNDaysBuckets(salePoints.map((s) => ({ sold_at: s.sold_at, value: s.sale_price }))),
    [salePoints],
  );
  const vendasSpark = useMemo(
    () => lastNDaysBuckets(salePoints.map((s) => ({ sold_at: s.sold_at, value: 1 }))),
    [salePoints],
  );
  const lucroSpark = useMemo(
    () =>
      lastNDaysBuckets(
        (adminExtras?.salesWithCost ?? []).map((s) => ({ sold_at: s.sold_at, value: s.sale_price - (s.cost ?? 0) })),
      ),
    [adminExtras],
  );

  // Funil agora — simplificado em 3 estágios (como no print original): total de
  // clientes ativos no funil, quantos estão aguardando retorno e quantos em negociação.
  const funnelLeadsTotal = STAGES.filter((s) => !["won", "lost"].includes(s.key)).reduce(
    (sum, s) => sum + (funnelCounts[s.key] ?? 0),
    0,
  );
  const funnelStages3 = [
    { label: "Leads", count: funnelLeadsTotal },
    { label: "Aguardando retorno", count: funnelCounts["call"] ?? 0 },
    { label: "Em negociação", count: funnelCounts["neg"] ?? 0 },
  ];

  const trendMax = Math.max(1, ...monthlyTrend);
  const monthShort = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

  return (
    <div style={{ padding: 32, maxWidth: "var(--container)" }}>
      <h1 className="text-3xl font-extrabold text-text-strong">Painel</h1>
      <p className="mt-1 text-sm text-text-muted">{tenantName}</p>

      {pace && (
        <div className="mt-4">
          <DsAlert
            solid
            gradient="linear-gradient(90deg, var(--red-700), var(--ink))"
            title={`Meta de ${MONTH_NAMES[now.getMonth()]}`}
            action={
              <div className="text-right">
                <div className="text-2xl font-extrabold">{pace.pct}%</div>
                <div className="text-xs opacity-70">da meta</div>
              </div>
            }
          >
            <div className="mt-1 flex items-center gap-3">
              <span>
                {goalDone} de {goalTarget} vendas
              </span>
              <div className="w-40">
                <ProgressBar value={pace.pct} color="#fff" track="rgba(255,255,255,.25)" height={6} />
              </div>
            </div>
          </DsAlert>
        </div>
      )}

      {semMargemCount > 0 && (
        <div className="mt-4">
          <DsAlert
            tone="warning"
            icon={<AlertTriangle size={16} />}
            title={`${semMargemCount} veículo${semMargemCount === 1 ? "" : "s"} sem desconto liberado`}
            action={
              <Link href="/painel/estoque" className="text-sm font-semibold text-primary">
                Resolver agora
              </Link>
            }
          >
            O vendedor não consegue oferecer desconto até você definir a margem desses veículos.
          </DsAlert>
        </div>
      )}

      <div className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-text-strong">Visão de vendas</h2>
          <div className="flex flex-wrap gap-2">
            {PERIODS.map((p) => (
              <Chip key={p.key} size="sm" active={period === p.key} onClick={() => setPeriod(p.key)}>
                {p.label}
              </Chip>
            ))}
          </div>
        </div>

        {period === "custom" && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Input type="date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} className="w-auto" />
            <span className="text-sm text-text-faint">até</span>
            <Input type="date" value={customTo} onChange={(e) => setCustomTo(e.target.value)} className="w-auto" />
          </div>
        )}

        <div className={`mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 ${isAdmin ? "lg:grid-cols-3" : ""}`}>
          {isAdmin && (
            <StatCard
              label="Lucro"
              value={formatBRL(lucro)}
              badge={faturamento > 0 ? `margem ${margemPct}%` : undefined}
              caption={`${filteredSales.length} venda${filteredSales.length === 1 ? "" : "s"} no período`}
              sparkline={<Sparkline data={lucroSpark} />}
            />
          )}
          <StatCard
            label="Faturamento"
            value={formatBRL(faturamento)}
            caption={filteredSales.length ? `Ticket médio ${formatBRL(ticketMedio)} por venda` : "Nenhuma venda no período"}
            sparkline={<Sparkline data={faturamentoSpark} />}
          />
          <StatCard
            label="Vendas"
            value={filteredSales.length}
            caption="carros vendidos no período"
            sparkline={<Sparkline data={vendasSpark} />}
          />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {isAdmin && adminExtras && (
          <div className="rounded-lg border border-border-subtle bg-surface-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-muted">Investido no estoque</span>
              <PiggyBank size={28} className="text-gray-200" />
            </div>
            <div className="mt-1 text-2xl font-extrabold text-text-strong">{formatBRL(adminExtras.investedTotal)}</div>
            <p className="mt-1 text-xs text-text-faint">investido nos carros com custo definido</p>
            <div className="mt-4 flex justify-between border-t border-border-subtle pt-3 text-sm">
              <div>
                <div className="text-xs text-text-faint">Vale na venda</div>
                <div className="font-semibold text-text-strong">{formatBRL(valeNaVenda)}</div>
                <div className="text-xs text-text-faint">os {totalStockCount} do pátio</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-text-faint">Lucro esperado</div>
                <div className="font-semibold text-green-700">{formatBRL(adminExtras.lucroEsperado)}</div>
                <div className="text-xs text-text-faint">se vender com a margem atual</div>
              </div>
            </div>
            {semMargemCount > 0 && <p className="mt-3 text-xs text-amber-600">{semMargemCount} carros sem margem</p>}
          </div>
        )}

        <div className="rounded-lg border border-border-subtle bg-surface-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-muted">Funil agora</span>
            <span className="text-xs text-text-faint">{funnelLeadsTotal} cliente(s) em aberto</span>
          </div>
          <FunnelChart stages={funnelStages3} />
          <Link href="/painel/clientes" className="mt-1 inline-block text-sm font-semibold text-primary">
            Abrir funil
          </Link>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-border-subtle bg-surface-card p-5">
          <span className="text-sm text-text-muted">Giro do estoque</span>
          <p className="text-xs text-text-faint">Saúde dos carros em pátio hoje</p>
          <div className="mt-4 flex flex-col items-center">
            <div className="text-4xl font-extrabold text-text-strong">{giroMedio != null ? `${giroMedio}d` : "—"}</div>
            <p className="mt-1 text-xs text-text-faint">giro médio do estoque</p>
          </div>
          <div className="mt-4 rounded-md bg-gray-50 p-3 text-center text-xs text-text-muted">
            {paradosCount} carro{paradosCount === 1 ? "" : "s"} parado{paradosCount === 1 ? "" : "s"} há mais de 90 dias
          </div>
        </div>

        <div className="rounded-lg border border-border-subtle bg-surface-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-muted">Carros parados há mais tempo</span>
            <Link href="/painel/estoque" className="text-xs font-semibold text-primary">
              Ver estoque
            </Link>
          </div>
          <div className="mt-3 flex flex-col divide-y divide-border-subtle">
            {parados.length === 0 && <p className="py-3 text-xs text-text-faint">Nenhum carro disponível no momento.</p>}
            {parados.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3 py-2.5">
                <span className="w-4 shrink-0 text-xs font-bold text-text-faint">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-text-strong">{p.title}</div>
                  <div className="text-xs text-text-faint">{p.meta}</div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-sm font-semibold text-text-strong">{formatBRL(p.price)}</div>
                  <div className="text-xs text-text-faint">{p.days}d</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-lg border border-border-subtle bg-surface-card p-5">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm text-text-muted">Tendência do ano</span>
            <p className="text-xs text-text-faint">vendas mês a mês</p>
          </div>
          <div className="flex items-center gap-1 text-xs text-text-faint">
            <TrendingUp size={14} /> Vendas no ano
          </div>
        </div>
        <div className="mt-6 flex h-32 items-end gap-2">
          {monthlyTrend.map((count, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
              <div
                className="w-full rounded-t"
                style={{
                  height: `${Math.max(4, (count / trendMax) * 100)}px`,
                  background: count > 0 ? "var(--color-success)" : "var(--gray-100)",
                }}
                title={`${count} venda(s)`}
              />
              <span className="text-[10px] text-text-faint">{monthShort[i]}</span>
            </div>
          ))}
        </div>
      </div>

      {!isAdmin && (
        <p className="mt-4 flex items-center gap-1.5 text-xs text-text-faint">
          <Clock size={12} /> Custo, lucro e investido no estoque são visíveis só pro administrador.
        </p>
      )}
    </div>
  );
}

/** Horizontal funnel silhouette (wide → narrow, left to right) built from one
 * continuous SVG polygon — each stage tapers into the next instead of sitting in
 * separate equal-height bars, closer to a real funnel chart than a bar list. */
function FunnelChart({ stages }: { stages: { label: string; count: number }[] }) {
  const width = 300;
  const height = 84;
  const midY = height / 2;
  const maxH = height - 6;
  const minH = 10;
  const max = Math.max(1, ...stages.map((s) => s.count));
  const first = stages[0]?.count || 1;

  const heights = stages.map((s) => Math.max(minH, (s.count / max) * maxH));
  const segW = width / stages.length;

  const top: [number, number][] = heights.map((h, i) => [i * segW, midY - h / 2]);
  top.push([width, midY - Math.max(minH, heights[heights.length - 1] * 0.4) / 2]);
  const bottom: [number, number][] = heights.map((h, i) => [i * segW, midY + h / 2]);
  bottom.push([width, midY + Math.max(minH, heights[heights.length - 1] * 0.4) / 2]);

  const points = [...top, ...[...bottom].reverse()].map(([x, y]) => `${x},${y}`).join(" ");

  return (
    <div className="mt-2">
      <svg width="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" style={{ height: 84 }}>
        <defs>
          <linearGradient id="funnel-gradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--green-500)" stopOpacity={0.9} />
            <stop offset="100%" stopColor="var(--green-400)" stopOpacity={0.35} />
          </linearGradient>
        </defs>
        <polygon points={points} fill="url(#funnel-gradient)" />
      </svg>
      <div className="mt-2 grid gap-2" style={{ gridTemplateColumns: `repeat(${stages.length}, 1fr)` }}>
        {stages.map((s) => (
          <div key={s.label} className="text-center">
            <div className="text-sm font-extrabold text-text-strong">{s.count}</div>
            <span
              className="mt-0.5 inline-block rounded-full px-1.5 py-0.5 text-[10px] font-bold text-white"
              style={{ background: "var(--gray-800)" }}
            >
              {first > 0 ? Math.round((s.count / first) * 100) : 0}%
            </span>
            <div className="mt-0.5 truncate text-[11px] text-text-faint">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
