"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Target, Calendar, Handshake, Phone, Trophy, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { StatCard, ProgressBar, DsAlert } from "@/components/ds";
import { computeGoalPace, MONTH_NAMES } from "@/lib/goals";
import type { Lead } from "@/lib/leads";
import type { TenantRole } from "@/lib/auth";
import { setGoal } from "./actions";

export function MetasView({
  tenantName,
  role,
  target,
  done,
  leads,
  year,
  month,
}: {
  tenantName: string;
  role: TenantRole;
  target: number;
  done: number;
  leads: Lead[];
  year: number;
  month: number;
}) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);

  const pace = computeGoalPace(target, done, new Date());
  const negotiating = leads.filter((l) => l.stage === "neg").length;
  const waitingCallback = leads.filter((l) => l.stage === "call").length;

  const suggestion =
    target === 0
      ? "Defina a meta do mês pra começar a acompanhar o ritmo."
      : pace.remaining === 0
        ? "Meta batida! Bom trabalho."
        : negotiating === 0 && waitingCallback === 0
          ? "Cadastre novos clientes e agende visitas pra encher o funil."
          : "Avance os clientes que já estão em negociação ou ligue de volta pra quem tá esperando.";

  return (
    <div style={{ padding: 32, maxWidth: "var(--container)" }}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-text-strong">Metas</h1>
          <p className="mt-1 text-sm text-text-muted">
            O progresso conta sozinho a partir das vendas registradas em Clientes.
          </p>
        </div>
        <span className="text-sm font-semibold text-text-muted">
          {MONTH_NAMES[month - 1]} {year}
        </span>
      </div>

      {target > 0 && (
        <div className="mt-6">
          <DsAlert
            solid
            gradient={pace.onTrack ? "linear-gradient(90deg, var(--green-700), var(--ink))" : "linear-gradient(90deg, var(--red-700), var(--ink))"}
            icon={<Target size={20} />}
            title={
              pace.remaining === 0
                ? "Meta batida!"
                : `Faltam ${pace.remaining} em ${pace.businessDaysLeft} dias úteis. Precisa de ~${pace.neededPerDay.toFixed(1)}/dia pra bater.`
            }
          >
            {pace.remaining > 0 &&
              `No ritmo atual, você fecha o mês em ~${pace.projectedTotal} venda${pace.projectedTotal === 1 ? "" : "s"}.`}
          </DsAlert>
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Faltam pra meta" value={pace.remaining} icon={<Target size={38} />} />
        <StatCard label="Dias úteis restantes" value={pace.businessDaysLeft} icon={<Calendar size={38} />} />
        <StatCard label="Em negociação" value={negotiating} icon={<Handshake size={38} />} />
        <StatCard label="Aguardando retorno" value={waitingCallback} icon={<Phone size={38} />} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div
          className="relative overflow-hidden rounded-2xl p-6"
          style={{
            background: "linear-gradient(155deg, #1c1a15 0%, var(--ink) 60%)",
            border: "1px solid rgba(245,180,0,.22)",
          }}
        >
          <div
            className="pointer-events-none absolute -right-8 -top-10 h-44 w-44 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(245,180,0,.28), transparent 70%)" }}
          />

          <div className="relative flex items-start justify-between">
            <span className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: "var(--amber-400)" }}>
              {tenantName}
            </span>
            <div
              className="flex h-10 w-10 items-center justify-center rounded-full"
              style={{ background: "rgba(245,180,0,.14)", boxShadow: "0 0 20px rgba(245,180,0,.2)" }}
            >
              <Trophy size={18} style={{ color: "var(--amber-400)" }} />
            </div>
          </div>

          <div className="relative mt-3 flex items-baseline gap-1.5">
            <span className="text-5xl font-extrabold text-white">{done}</span>
            <span className="text-xl font-bold text-white/35">/{target}</span>
          </div>

          <div className="relative mt-4">
            <ProgressBar value={pace.pct} color="linear-gradient(90deg, #E6A700, #F5B400)" track="rgba(255,255,255,.08)" />
          </div>
          <p className="relative mt-3 text-sm font-medium text-white/85">
            {pace.remaining > 0 ? `Faltam ${pace.remaining} venda(s) (${pace.pct}%).` : `Meta batida (${pace.pct}%).`}
          </p>
          <p className="relative mt-1 text-xs text-white/40">Conta automático quando você marca &quot;Vendido&quot; no funil.</p>

          {role === "administrador" && (
            <Button
              variant="secondary"
              className="relative mt-4 border-amber-400/30 bg-transparent text-amber-400 hover:bg-amber-400/10"
              onClick={() => setEditOpen(true)}
            >
              <Pencil size={14} /> Editar meta
            </Button>
          )}
        </div>

        <div className="rounded-lg border border-border-subtle bg-surface-card p-6">
          <h2 className="text-sm font-bold text-text-strong">O que fazer agora</h2>
          <p className="mt-3 text-sm text-text-body">{suggestion}</p>
        </div>
      </div>

      <EditGoalDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        year={year}
        month={month}
        defaultTarget={target}
        onSaved={() => router.refresh()}
      />
    </div>
  );
}

function EditGoalDialog({
  open,
  onOpenChange,
  year,
  month,
  defaultTarget,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  year: number;
  month: number;
  defaultTarget: number;
  onSaved?: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>
            Meta de {MONTH_NAMES[month - 1]} {year}
          </DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            const formData = new FormData(e.currentTarget);
            const value = Number(formData.get("target") ?? 0);
            startTransition(async () => {
              const result = await setGoal(year, month, value);
              if (result.error) {
                setError(result.error);
                return;
              }
              onOpenChange(false);
              onSaved?.();
            });
          }}
          className="flex flex-col gap-4"
        >
          <div>
            <Label htmlFor="target">Quantidade de vendas</Label>
            <Input id="target" name="target" type="number" min={0} defaultValue={defaultTarget || ""} className="mt-1.5" required />
          </div>
          {error && <p className="text-sm text-primary">{error}</p>}
          <DialogFooter>
            <Button type="submit" disabled={pending} className="w-full">
              {pending ? "Salvando..." : "Salvar meta"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
