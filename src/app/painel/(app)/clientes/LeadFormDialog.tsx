"use client";

import { useState, useTransition } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { STAGES, type Lead, type LeadStage } from "@/lib/leads";
import { formatBRL, type Vehicle } from "@/lib/vehicles";
import { createLead, updateLead } from "./actions";

const NONE = "__none__";

export function LeadFormDialog({
  open,
  onOpenChange,
  vehicles,
  lead,
  defaultVehicleId,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vehicles: Vehicle[];
  lead?: Lead;
  defaultVehicleId?: string;
  onSaved?: () => void;
}) {
  const isEdit = !!lead;
  const [vehicleId, setVehicleId] = useState(lead?.vehicle_id ?? defaultVehicleId ?? NONE);
  const [stage, setStage] = useState<LeadStage>(lead?.stage ?? "lead");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(form: HTMLFormElement) {
    const formData = new FormData(form);
    formData.set("vehicle_id", vehicleId === NONE ? "" : vehicleId);
    if (!isEdit) formData.set("stage", stage);

    startTransition(async () => {
      const result = isEdit ? await updateLead(lead!.id, formData) : await createLead(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      onOpenChange(false);
      onSaved?.();
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Editar cliente" : "Novo cliente"}</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            handleSubmit(e.currentTarget);
          }}
          className="flex flex-col gap-4"
        >
          <div>
            <Label htmlFor="name">Nome do cliente *</Label>
            <Input id="name" name="name" defaultValue={lead?.name} className="mt-1.5" required />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="phone">Telefone</Label>
              <Input id="phone" name="phone" placeholder="(16) 99999-0000" defaultValue={lead?.phone ?? ""} className="mt-1.5" />
            </div>
            {!isEdit && (
              <div>
                <Label>Etapa</Label>
                <Select value={stage} onValueChange={(v) => setStage((v as LeadStage) ?? "lead")}>
                  <SelectTrigger className="mt-1.5 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STAGES.filter((s) => s.key !== "won").map((s) => (
                      <SelectItem key={s.key} value={s.key}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <div>
            <Label>Veículo de interesse</Label>
            <Select value={vehicleId} onValueChange={(v) => setVehicleId(v ?? NONE)}>
              <SelectTrigger className="mt-1.5 w-full">
                <SelectValue placeholder="Nenhum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>Nenhum</SelectItem>
                {vehicles.map((v) => (
                  <SelectItem key={v.id} value={v.id}>
                    {v.title} · {formatBRL(v.table_price)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="note">Observações da negociação</Label>
            <Textarea id="note" name="note" defaultValue={lead?.note ?? ""} className="mt-1.5" rows={2} />
          </div>

          <div>
            <Label className="text-xs text-text-faint">Datas (opcional)</Label>
            <div className="mt-1.5 grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="conversation_at" className="text-xs font-normal text-text-muted">
                  Conversamos em
                </Label>
                <Input id="conversation_at" name="conversation_at" type="date" defaultValue={lead?.conversation_at ?? ""} className="mt-1" />
              </div>
              <div>
                <Label htmlFor="visit_at" className="text-xs font-normal text-text-muted">
                  Visita agendada para
                </Label>
                <Input id="visit_at" name="visit_at" type="date" defaultValue={lead?.visit_at ?? ""} className="mt-1" />
              </div>
              <div>
                <Label htmlFor="visit_time" className="text-xs font-normal text-text-muted">
                  Horário da visita
                </Label>
                <Input id="visit_time" name="visit_time" type="time" defaultValue={lead?.visit_time ?? ""} className="mt-1" />
              </div>
              <div>
                <Label htmlFor="came_at" className="text-xs font-normal text-text-muted">
                  Veio à loja em
                </Label>
                <Input id="came_at" name="came_at" type="date" defaultValue={lead?.came_at ?? ""} className="mt-1" />
              </div>
              <div>
                <Label htmlFor="follow_up_at" className="text-xs font-normal text-text-muted">
                  Retornar em
                </Label>
                <Input id="follow_up_at" name="follow_up_at" type="date" defaultValue={lead?.follow_up_at ?? ""} className="mt-1" />
              </div>
            </div>
          </div>

          {error && <p className="text-sm text-primary">{error}</p>}

          <DialogFooter>
            <Button type="submit" disabled={pending} className="w-full">
              {pending ? "Salvando..." : isEdit ? "Salvar alterações" : "Salvar cliente"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
