"use client";

import { useState, useTransition } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CurrencyField } from "@/components/form/CurrencyField";
import { PAYMENT_METHODS, type Lead } from "@/lib/leads";
import { formatBRL, type Vehicle } from "@/lib/vehicles";
import { markLeadWon } from "./actions";

export function MarkWonDialog({
  open,
  onOpenChange,
  lead,
  vehicles,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lead: Lead | null;
  vehicles: Vehicle[];
  onSaved?: () => void;
}) {
  // Caller mounts this with `key={lead.id}` so state resets cleanly per lead.
  const [vehicleId, setVehicleId] = useState<string>(lead?.vehicle_id ?? "");
  const [paymentMethod, setPaymentMethod] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(form: HTMLFormElement) {
    if (!lead) return;
    if (!vehicleId) {
      setError("Selecione o veículo vendido.");
      return;
    }
    const formData = new FormData(form);
    const salePriceRaw = formData.get("sale_price");
    if (!salePriceRaw) {
      setError("Informe o valor da venda.");
      return;
    }

    startTransition(async () => {
      const result = await markLeadWon(lead.id, {
        vehicleId,
        salePrice: Number(salePriceRaw),
        paymentMethod: paymentMethod || null,
      });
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
          <DialogTitle>Marcar {lead?.name} como vendido</DialogTitle>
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
            <Label>Veículo vendido *</Label>
            <Select value={vehicleId} onValueChange={(v) => setVehicleId(v ?? "")}>
              <SelectTrigger className="mt-1.5 w-full">
                <SelectValue placeholder="Selecionar" />
              </SelectTrigger>
              <SelectContent>
                {vehicles.map((v) => (
                  <SelectItem key={v.id} value={v.id}>
                    {v.title} · {formatBRL(v.table_price)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <CurrencyField name="sale_price" label="Vendido por *" />

          <div>
            <Label>Forma de pagamento</Label>
            <Select value={paymentMethod} onValueChange={(v) => setPaymentMethod(v ?? "")}>
              <SelectTrigger className="mt-1.5 w-full">
                <SelectValue placeholder="Selecionar" />
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_METHODS.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {error && <p className="text-sm text-primary">{error}</p>}

          <DialogFooter>
            <Button type="submit" disabled={pending} className="w-full bg-green-600 hover:bg-green-700">
              {pending ? "Salvando..." : "Confirmar venda"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
