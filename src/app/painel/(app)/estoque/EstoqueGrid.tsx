"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import { StatCard, SearchBar, Chip, VehicleCard, DsBadge, PriceBlock, DsAlert } from "@/components/ds";
import { buttonVariants } from "@/components/ui/button";
import { daysInStock, formatBRL, type Vehicle, type VehicleForSeller } from "@/lib/vehicles";
import type { TenantRole } from "@/lib/auth";

type GridVehicle = Vehicle | VehicleForSeller;

function hasCost(v: GridVehicle): v is Vehicle {
  return "cost" in v;
}

type Filter = "todos" | "sem-margem" | "girar" | "preparacao";

export function EstoqueGrid({ vehicles, role }: { vehicles: GridVehicle[]; role: TenantRole }) {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("todos");
  const [query, setQuery] = useState("");

  const active = useMemo(() => vehicles.filter((v) => v.status !== "vendido"), [vehicles]);

  const semMargem = active.filter((v) => v.margin_min_price == null);
  const girar = active.filter((v) => (daysInStock(v.acquired_at) ?? 0) >= 90);
  const preparacao = active.filter((v) => v.photo_urls.length === 0);

  const byFilter = {
    todos: active,
    "sem-margem": semMargem,
    girar,
    preparacao,
  }[filter];

  const list = query.trim()
    ? byFilter.filter((v) =>
        `${v.title} ${v.brand ?? ""} ${v.year ?? ""} ${v.color ?? ""}`.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : byFilter;

  return (
    <div style={{ padding: 32, maxWidth: "var(--container)" }}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-text-strong">Estoque</h1>
          <p className="mt-1 text-sm text-text-muted">{active.length} veículos no pátio</p>
        </div>
        {role === "administrador" && (
          <Link href="/painel/estoque/novo" className={buttonVariants()}>
            Adicionar carro
          </Link>
        )}
      </div>

      <div className="mt-6 grid grid-cols-3 gap-4">
        <StatCard label="Disponíveis" value={active.length} icon={<CheckCircle2 size={40} />} />
        <StatCard label="Sem margem" value={semMargem.length} icon={<AlertTriangle size={40} />} />
        <StatCard label="Parados +90d" value={girar.length} icon={<Clock size={40} />} />
      </div>

      <div className="mt-6">
        <SearchBar placeholder="Buscar modelo, ano, cor..." value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Chip active={filter === "todos"} onClick={() => setFilter("todos")}>
          Todos ({active.length})
        </Chip>
        <Chip active={filter === "sem-margem"} onClick={() => setFilter("sem-margem")}>
          Sem margem ({semMargem.length})
        </Chip>
        <Chip active={filter === "girar"} onClick={() => setFilter("girar")}>
          Girar (+90d) ({girar.length})
        </Chip>
        <Chip active={filter === "preparacao"} onClick={() => setFilter("preparacao")}>
          Em preparação ({preparacao.length})
        </Chip>
      </div>

      {semMargem.length > 0 && (
        <div className="mt-4">
          <DsAlert
            tone="warning"
            title={`${semMargem.length} ${semMargem.length === 1 ? "carro" : "carros"} sem margem definida`}
            action={
              <button onClick={() => setFilter("sem-margem")} className="text-sm font-semibold text-primary">
                Ver
              </button>
            }
          >
            Defina a margem pra liberar o desconto pro vendedor.
          </DsAlert>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((v) => {
          const days = daysInStock(v.acquired_at);
          const hasMargin = v.margin_min_price != null;
          return (
            <VehicleCard
              key={v.id}
              onClick={() => router.push(`/painel/estoque/${v.id}`)}
              image={v.photo_urls[0]}
              attention={!hasMargin}
              badge={
                days != null ? (
                  <DsBadge tone="success" dot>
                    {days} dias
                  </DsBadge>
                ) : undefined
              }
              title={v.title}
              meta={[v.year, v.km != null ? `${v.km.toLocaleString("pt-BR")} km` : null, v.color].filter(Boolean).join(" · ")}
              tablePrice={formatBRL(v.table_price)}
              footer={
                hasMargin ? (
                  <PriceBlock
                    price={formatBRL(v.margin_min_price)}
                    discount={formatBRL(v.table_price - (v.margin_min_price ?? 0))}
                    cost={role === "administrador" && hasCost(v) ? formatBRL(v.cost) : undefined}
                    profit={
                      role === "administrador" && hasCost(v) && v.cost != null
                        ? formatBRL((v.margin_min_price ?? 0) - v.cost)
                        : undefined
                    }
                  />
                ) : (
                  <span
                    style={{
                      display: "block",
                      textAlign: "center",
                      padding: "10px",
                      borderRadius: "var(--radius-md)",
                      background: "var(--amber-50)",
                      color: "var(--amber-700)",
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    Definir margem
                  </span>
                )
              }
            />
          );
        })}
      </div>

      {list.length === 0 && <p className="mt-10 text-center text-sm text-text-muted">Nenhum veículo encontrado.</p>}
    </div>
  );
}
