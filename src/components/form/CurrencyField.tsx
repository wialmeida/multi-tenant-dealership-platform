"use client";

import { useState, type ChangeEvent } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function digitsToAmount(digits: string): number {
  const clean = digits.replace(/\D/g, "");
  if (!clean) return 0;
  return Number(clean) / 100;
}

function amountToBRL(amount: number): string {
  return amount.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/**
 * Money input with a live BR mask (digits typed fill in from the cents up, like
 * a POS terminal: "150000" → "1.500,00"). Renders a visible masked text field
 * plus a hidden input carrying the real numeric value under `name`, so it drops
 * straight into a native `FormData` submit.
 */
export function CurrencyField({
  name,
  label,
  hint,
  defaultValue,
}: {
  name: string;
  label: string;
  hint?: string;
  defaultValue?: number | null;
}) {
  const [digits, setDigits] = useState(() => (defaultValue ? String(Math.round(defaultValue * 100)) : ""));
  const amount = digitsToAmount(digits);

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    setDigits(e.target.value.replace(/\D/g, ""));
  }

  return (
    <div>
      <Label htmlFor={`${name}-display`}>{label}</Label>
      {hint && <p className="mb-1.5 text-xs text-text-faint">{hint}</p>}
      <div className="relative mt-1.5">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-text-faint">R$</span>
        <Input
          id={`${name}-display`}
          inputMode="decimal"
          placeholder="0,00"
          className="pl-9"
          value={digits ? amountToBRL(amount) : ""}
          onChange={handleChange}
        />
      </div>
      <input type="hidden" name={name} value={digits ? String(amount) : ""} />
    </div>
  );
}
