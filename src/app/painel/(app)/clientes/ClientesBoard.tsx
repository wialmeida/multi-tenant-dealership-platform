"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Users, Handshake, Clock, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { StatCard, LeadCard } from "@/components/ds";
import { STAGES, formatDateBR, type Lead, type LeadStage, type Sale } from "@/lib/leads";
import { formatBRL, type Vehicle } from "@/lib/vehicles";
import type { TenantRole } from "@/lib/auth";
import { LeadFormDialog } from "./LeadFormDialog";
import { MarkWonDialog } from "./MarkWonDialog";
import { moveLeadStage } from "./actions";

export function ClientesBoard({
  leads,
  sales,
  vehicles,
  role,
  openNewWithVehicleId,
  openNew,
}: {
  leads: Lead[];
  sales: Sale[];
  vehicles: Vehicle[];
  role: TenantRole;
  openNewWithVehicleId?: string;
  openNew?: boolean;
}) {
  const router = useRouter();
  const [newOpen, setNewOpen] = useState(Boolean(openNew || openNewWithVehicleId));
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [wonLead, setWonLead] = useState<Lead | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<LeadStage | null>(null);

  const vehicleById = useMemo(() => new Map(vehicles.map((v) => [v.id, v])), [vehicles]);
  const leadById = useMemo(() => new Map(leads.map((l) => [l.id, l])), [leads]);
  const saleByLeadId = useMemo(() => new Map(sales.filter((s) => s.lead_id).map((s) => [s.lead_id as string, s])), [sales]);
  const availableVehicles = useMemo(() => vehicles.filter((v) => v.status === "disponivel"), [vehicles]);

  const now = new Date();
  const activeLeads = leads.filter((l) => l.stage !== "won" && l.stage !== "lost");
  const negotiating = leads.filter((l) => l.stage === "neg");
  const overdue = activeLeads.filter((l) => l.follow_up_at && new Date(l.follow_up_at) < now);
  const salesThisMonth = sales.filter((s) => {
    const d = new Date(s.sold_at);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  function refresh() {
    router.refresh();
  }

  async function handleMove(lead: Lead, stage: LeadStage) {
    if (stage === lead.stage) return;
    if (stage === "won") {
      setWonLead(lead);
      return;
    }
    await moveLeadStage(lead.id, stage);
    refresh();
  }

  function handleDrop(stage: LeadStage) {
    setDragOverStage(null);
    const lead = draggingId ? leadById.get(draggingId) : null;
    setDraggingId(null);
    if (!lead) return;
    if (stage !== "won" && role !== "administrador" && lead.stage === "won") return;
    handleMove(lead, stage);
  }

  function waLink(phone: string) {
    const digits = phone.replace(/\D/g, "");
    const full = digits.startsWith("55") ? digits : `55${digits}`;
    return `https://wa.me/${full}`;
  }

  return (
    <div style={{ padding: "32px 24px", maxWidth: 1800 }}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-text-strong">Clientes</h1>
          <p className="mt-1 text-sm text-text-muted">
            Arraste os cards entre as etapas, ou use o botão &quot;Mover&quot; em cada card.
          </p>
        </div>
        <Button onClick={() => setNewOpen(true)}>
          <Plus size={16} /> Novo cliente
        </Button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Clientes ativos" value={activeLeads.length} icon={<Users size={38} />} />
        <StatCard label="Em negociação" value={negotiating.length} icon={<Handshake size={38} />} />
        <StatCard
          label="Retornos atrasados"
          value={overdue.length}
          accent={overdue.length > 0 ? "var(--color-primary)" : undefined}
          icon={<Clock size={38} />}
        />
        <StatCard label="Vendas no mês" value={salesThisMonth.length} accent="var(--color-success)" icon={<CheckCircle2 size={38} />} />
      </div>

      <div className="mt-8 flex gap-3 overflow-x-auto pb-2">
        {STAGES.map((stage) => {
          const stageLeads = leads.filter((l) => l.stage === stage.key);
          const isDragOver = dragOverStage === stage.key;
          return (
            <div
              key={stage.key}
              className="w-72 shrink-0 lg:w-auto lg:min-w-0 lg:flex-1"
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOverStage !== stage.key) setDragOverStage(stage.key);
              }}
              onDragLeave={() => setDragOverStage((prev) => (prev === stage.key ? null : prev))}
              onDrop={(e) => {
                e.preventDefault();
                handleDrop(stage.key);
              }}
            >
              <div className="flex items-center gap-1.5 rounded-lg px-2.5 py-2" style={{ background: stage.color, color: "#fff" }}>
                <span className="truncate text-xs font-bold">{stage.label}</span>
                <span className="ml-auto shrink-0 rounded-full bg-black/20 px-1.5 py-0.5 text-[11px] font-bold">
                  {stageLeads.length}
                </span>
              </div>

              <div
                className="mt-3 flex min-h-20 flex-col gap-3 rounded-lg p-1 transition-colors"
                style={{ background: isDragOver ? "var(--gray-100)" : "transparent", outline: isDragOver ? `2px dashed ${stage.color}` : "none" }}
              >
                {stageLeads.map((lead) => {
                  const vehicle = lead.vehicle_id ? vehicleById.get(lead.vehicle_id) : undefined;
                  const sale = saleByLeadId.get(lead.id);
                  const dates = [
                    lead.conversation_at && `Conversa ${formatDateBR(lead.conversation_at)}`,
                    lead.visit_at && `Visita ${formatDateBR(lead.visit_at)}`,
                    lead.came_at && `Veio ${formatDateBR(lead.came_at)}`,
                    lead.follow_up_at && `Retornar ${formatDateBR(lead.follow_up_at)}`,
                  ].filter((d): d is string => Boolean(d));

                  const moveTargets = STAGES.filter((s) => s.key !== lead.stage && (s.key !== "won" || role === "administrador"));

                  return (
                    <div
                      key={lead.id}
                      draggable
                      onDragStart={(e) => {
                        setDraggingId(lead.id);
                        e.dataTransfer.effectAllowed = "move";
                      }}
                      onDragEnd={() => {
                        setDraggingId(null);
                        setDragOverStage(null);
                      }}
                      style={{ cursor: "grab", opacity: draggingId === lead.id ? 0.4 : 1 }}
                    >
                      <LeadCard
                        name={lead.name}
                        phone={lead.phone ?? undefined}
                        car={vehicle?.title}
                        carImage={vehicle?.photo_urls[0]}
                        note={lead.note ?? undefined}
                        sale={
                          sale
                            ? `Vendido por ${formatBRL(sale.sale_price)}${sale.payment_method ? ` · ${sale.payment_method}` : ""}`
                            : undefined
                        }
                        dates={dates}
                        accent={stage.color}
                        onWhats={lead.phone ? () => window.open(waLink(lead.phone!), "_blank") : undefined}
                        onEdit={() => setEditingLead(lead)}
                        menu={
                          moveTargets.length > 0 ? (
                            <DropdownMenu>
                              <DropdownMenuTrigger
                                render={
                                  <button
                                    aria-label="Mover"
                                    style={{
                                      height: 30,
                                      padding: "0 10px",
                                      borderRadius: "var(--radius-sm)",
                                      cursor: "pointer",
                                      background: "var(--white)",
                                      border: "1px solid var(--border-strong)",
                                      color: "var(--text-muted)",
                                      fontSize: 12.5,
                                      fontWeight: 600,
                                    }}
                                  >
                                    Mover
                                  </button>
                                }
                              />
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Mover pra</DropdownMenuLabel>
                                {moveTargets.map((s) => (
                                  <DropdownMenuItem key={s.key} onClick={() => handleMove(lead, s.key)}>
                                    {s.label}
                                  </DropdownMenuItem>
                                ))}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          ) : undefined
                        }
                      />
                    </div>
                  );
                })}
                {stageLeads.length === 0 && (
                  <p className="rounded-lg border border-dashed border-border-subtle p-3 text-center text-[11px] text-text-faint">
                    Nenhum cliente aqui
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <LeadFormDialog
        key={editingLead ? `edit-${editingLead.id}` : "new"}
        open={newOpen || !!editingLead}
        onOpenChange={(open) => {
          if (!open) {
            setNewOpen(false);
            setEditingLead(null);
          }
        }}
        vehicles={availableVehicles}
        lead={editingLead ?? undefined}
        defaultVehicleId={openNewWithVehicleId}
        onSaved={refresh}
      />

      {wonLead && (
        <MarkWonDialog
          key={wonLead.id}
          open={!!wonLead}
          onOpenChange={(open) => !open && setWonLead(null)}
          lead={wonLead}
          vehicles={availableVehicles}
          onSaved={refresh}
        />
      )}
    </div>
  );
}
