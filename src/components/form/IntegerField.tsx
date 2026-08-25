"use client";

import { useState, type ChangeEvent } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * Plain-integer input with a live BR thousands mask ("60000" → "60.000").
 * Same hidden-input pattern as CurrencyField, so it drops into a FormData
 * submit under `name` with the raw digits (no dots).
 */
export function IntegerField({
  name,
  label,
  suffix,
  defaultValue,
}: {
  name: string;
  label: string;
  suffix?: string;
  defaultValue?: number | null;
}) {
  const [digits, setDigits] = useState(() => (defaultValue != null ? String(defaultValue) : ""));

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    setDigits(e.target.value.replace(/\D/g, ""));
  }

  return (
    <div>
      <Label htmlFor={`${name}-display`}>{label}</Label>
      <div className="relative mt-1.5">
        <Input
          id={`${name}-display`}
          inputMode="numeric"
          className={suffix ? "pr-10" : undefined}
          value={digits ? Number(digits).toLocaleString("pt-BR") : ""}
          onChange={handleChange}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-text-faint">{suffix}</span>
        )}
      </div>
      <input type="hidden" name={name} value={digits} />
    </div>
  );
}
