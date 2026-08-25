"use client";

import { useMemo, useState } from "react";
import { SearchBar, Chip } from "@/components/ds";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { PublicVehicle } from "@/lib/vehicles";
import { SiteVehicleCard } from "../SiteVehicleCard";

const QUICK_FILTERS: { label: string; test: (v: PublicVehicle) => boolean }[] = [
  { label: "Todos", test: () => true },
  { label: "SUVs", test: (v) => v.category === "SUV" },
  { label: "Sedãs", test: (v) => v.category === "Sedã" },
  { label: "Hatches", test: (v) => v.category === "Hatch" },
  { label: "Premium", test: (v) => v.premium },
  { label: "Automáticos", test: (v) => v.gear === "Automático" },
  { label: "Até R$ 60 mil", test: (v) => v.table_price <= 60000 },
];

const ANY = "__any__";

export function CarrosListing({ vehicles }: { vehicles: PublicVehicle[] }) {
  const [quick, setQuick] = useState("Todos");
  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState(ANY);
  const [gear, setGear] = useState(ANY);
  const [fuel, setFuel] = useState(ANY);

  const brands = useMemo(
    () => Array.from(new Set(vehicles.map((v) => v.brand).filter(Boolean))) as string[],
    [vehicles],
  );
  const gears = useMemo(() => Array.from(new Set(vehicles.map((v) => v.gear).filter(Boolean))) as string[], [vehicles]);
  const fuels = useMemo(() => Array.from(new Set(vehicles.map((v) => v.fuel).filter(Boolean))) as string[], [vehicles]);

  const quickTest = QUICK_FILTERS.find((f) => f.label === quick)?.test ?? (() => true);

  const filtered = vehicles.filter((v) => {
    if (!quickTest(v)) return false;
    if (brand !== ANY && v.brand !== brand) return false;
    if (gear !== ANY && v.gear !== gear) return false;
    if (fuel !== ANY && v.fuel !== fuel) return false;
    if (query.trim()) {
      const haystack = `${v.title} ${v.brand ?? ""} ${v.year ?? ""} ${v.color ?? ""}`.toLowerCase();
      if (!haystack.includes(query.trim().toLowerCase())) return false;
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-(--container) px-6 py-10 lg:px-10">
      <span className="text-xs font-bold uppercase tracking-[0.14em] text-text-faint">— Nossos carros</span>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl font-extrabold text-text-strong">Encontre o seu próximo carro</h1>
        <p className="max-w-sm text-sm text-text-muted">
          Seminovos selecionados e revisados. Filtre por marca, categoria, preço e mais. Qualquer dúvida é só chamar
          no WhatsApp.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {QUICK_FILTERS.map((f) => (
          <Chip key={f.label} active={quick === f.label} onClick={() => setQuick(f.label)}>
            {f.label}
          </Chip>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="flex flex-col gap-4">
          <h2 className="font-semibold text-text-strong">Filtros</h2>

          <div>
            <span className="text-xs font-medium text-text-muted">Marca</span>
            <Select value={brand} onValueChange={(v) => setBrand(v ?? ANY)}>
              <SelectTrigger className="mt-1.5 w-full">
                <SelectValue placeholder="Todas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ANY}>Todas</SelectItem>
                {brands.map((b) => (
                  <SelectItem key={b} value={b}>
                    {b}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <span className="text-xs font-medium text-text-muted">Câmbio</span>
            <Select value={gear} onValueChange={(v) => setGear(v ?? ANY)}>
              <SelectTrigger className="mt-1.5 w-full">
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ANY}>Todos</SelectItem>
                {gears.map((g) => (
                  <SelectItem key={g} value={g}>
                    {g}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <span className="text-xs font-medium text-text-muted">Combustível</span>
            <Select value={fuel} onValueChange={(v) => setFuel(v ?? ANY)}>
              <SelectTrigger className="mt-1.5 w-full">
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ANY}>Todos</SelectItem>
                {fuels.map((f) => (
                  <SelectItem key={f} value={f}>
                    {f}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </aside>

        <div>
          <div className="flex items-center gap-3">
            <SearchBar placeholder="Buscar marca ou modelo..." value={query} onChange={(e) => setQuery(e.target.value)} />
            <span className="whitespace-nowrap text-sm text-text-muted">{filtered.length} veículos</span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((v) => (
              <SiteVehicleCard key={v.id} vehicle={v} />
            ))}
          </div>

          {filtered.length === 0 && <p className="mt-10 text-center text-sm text-text-muted">Nenhum veículo encontrado com esses filtros.</p>}
        </div>
      </div>
    </div>
  );
}
