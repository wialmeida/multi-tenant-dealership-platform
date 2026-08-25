"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { PublicVehicle } from "@/lib/vehicles";

function formatPrice(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

export function SearchOverlay({
  open,
  onOpenChange,
  vehicles,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vehicles: PublicVehicle[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState<string | null>(null);

  const brands = useMemo(() => {
    const set = new Set<string>();
    vehicles.forEach((v) => v.brand && set.add(v.brand));
    return Array.from(set).sort();
  }, [vehicles]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vehicles.filter((v) => {
      if (brand && v.brand !== brand) return false;
      if (!q) return true;
      const haystack = `${v.title} ${v.brand ?? ""} ${v.year ?? ""}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [vehicles, query, brand]);

  function goTo(id: string) {
    onOpenChange(false);
    router.push(`/carros/${id}`);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) {
          setQuery("");
          setBrand(null);
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[80vh] w-full max-w-[calc(100%-2rem)] flex-col overflow-hidden rounded-2xl border-0 p-0 ring-white/10 sm:max-w-2xl"
        style={{ background: "#0e0e10" }}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
          <Search size={18} className="shrink-0 text-white/50" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por marca, modelo ou ano..."
            className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
          />
          <span className="hidden shrink-0 rounded-md border border-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-white/40 sm:inline">
            ESC
          </span>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Fechar busca"
            className="shrink-0 text-white/50 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {brands.length > 0 && (
          <div className="flex flex-wrap gap-2 px-5 pt-4">
            {brands.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBrand(brand === b ? null : b)}
                className="rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
                style={
                  brand === b
                    ? { background: "#fff", color: "#0e0e10" }
                    : { background: "rgba(255,255,255,.08)", color: "rgba(255,255,255,.7)" }
                }
              >
                {b}
              </button>
            ))}
          </div>
        )}

        <p className="px-5 pt-4 text-xs font-semibold uppercase tracking-[0.1em] text-white/40">
          {filtered.length} veículo{filtered.length === 1 ? "" : "s"} no estoque
        </p>

        <div className="mt-2 flex-1 overflow-y-auto px-2 pb-3">
          {filtered.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-white/50">Nenhum veículo encontrado.</p>
          ) : (
            filtered.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => goTo(v.id)}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-white/5"
              >
                <div className="h-12 w-16 shrink-0 overflow-hidden rounded-md bg-white/10">
                  {v.photo_urls[0] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={v.photo_urls[0]} alt="" className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">{v.title}</p>
                  <p className="text-xs text-white/50">
                    {v.year} · {v.km?.toLocaleString("pt-BR")} km
                  </p>
                </div>
                <p className="shrink-0 text-sm font-bold text-white">{formatPrice(v.table_price)}</p>
              </button>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
