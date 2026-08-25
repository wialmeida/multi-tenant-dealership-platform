"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { CurrencyField } from "@/components/form/CurrencyField";
import { setMargin } from "./actions";

export function MarginForm({
  vehicleId,
  initialMargin,
  initialCost,
  onSaved,
}: {
  vehicleId: string;
  initialMargin?: number | null;
  initialCost?: number | null;
  onSaved?: () => void;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        const formData = new FormData(e.currentTarget);
        startTransition(async () => {
          const result = await setMargin(vehicleId, { error: null }, formData);
          if (result.error) {
            setError(result.error);
            return;
          }
          router.refresh();
          onSaved?.();
        });
      }}
      className="flex flex-col gap-3"
    >
      <CurrencyField name="margin_min_price" label="Preço mínimo de venda (à vista) *" defaultValue={initialMargin} />
      <CurrencyField name="cost" label="Custo" defaultValue={initialCost} />
      {error && <p className="text-sm text-primary">{error}</p>}
      <Button type="submit" disabled={pending} className="mt-1">
        {pending ? "Salvando..." : "Salvar margem"}
      </Button>
    </form>
  );
}
