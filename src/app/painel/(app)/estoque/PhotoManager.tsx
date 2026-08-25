"use client";

import { useEffect, useRef, useState } from "react";
import { Plus, X, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { uploadVehiclePhoto } from "@/lib/uploadVehiclePhoto";

interface PhotoItem {
  key: string;
  previewUrl: string;
  url?: string;
  uploading: boolean;
  error?: string;
}

/**
 * Photo picker for a vehicle: uploads straight from the browser to Supabase
 * Storage (see src/lib/uploadVehiclePhoto.ts — Server Actions cap bodies at
 * 1MB, real photos don't fit), shows upload progress per photo, and lets the
 * user reorder or remove them. Position 0 is always the cover photo ("Capa").
 */
export function PhotoManager({
  tenantId,
  initialUrls = [],
  onChange,
  onBusyChange,
}: {
  tenantId: string;
  initialUrls?: string[];
  onChange: (urls: string[]) => void;
  onBusyChange?: (busy: boolean) => void;
}) {
  const folderRef = useRef(crypto.randomUUID());
  const [items, setItems] = useState<PhotoItem[]>(() =>
    initialUrls.map((url) => ({ key: url, previewUrl: url, url, uploading: false })),
  );

  const busy = items.some((i) => i.uploading);
  useEffect(() => {
    onBusyChange?.(busy);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busy]);

  function report(next: PhotoItem[]) {
    onChange(next.filter((i) => i.url).map((i) => i.url!));
  }

  function handleFiles(files: FileList | null) {
    if (!files) return;
    const picked = Array.from(files).map((file) => ({
      key: crypto.randomUUID(),
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    setItems((prev) => [...prev, ...picked.map(({ file: _f, ...rest }) => ({ ...rest, uploading: true }))]);

    picked.forEach(({ key, file }) => {
      uploadVehiclePhoto(tenantId, folderRef.current, file)
        .then((url) => {
          setItems((prev) => {
            const next = prev.map((p) => (p.key === key ? { ...p, url, uploading: false } : p));
            report(next);
            return next;
          });
        })
        .catch(() => {
          setItems((prev) => prev.map((p) => (p.key === key ? { ...p, uploading: false, error: "Falha no envio" } : p)));
        });
    });
  }

  function move(key: string, dir: -1 | 1) {
    setItems((prev) => {
      const idx = prev.findIndex((p) => p.key === key);
      const newIdx = idx + dir;
      if (newIdx < 0 || newIdx >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[newIdx]] = [next[newIdx], next[idx]];
      report(next);
      return next;
    });
  }

  function remove(key: string) {
    setItems((prev) => {
      const next = prev.filter((p) => p.key !== key);
      report(next);
      return next;
    });
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {items.map((item, i) => (
          <div key={item.key} className="relative h-24 w-32 overflow-hidden rounded-md border border-border-subtle">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.previewUrl} alt="" className="h-full w-full object-cover" />

            {i === 0 && (
              <span className="absolute left-1 top-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-white">
                Capa
              </span>
            )}

            {item.uploading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                <Loader2 size={18} className="animate-spin text-white" />
              </div>
            )}
            {item.error && (
              <div className="absolute inset-0 flex items-center justify-center bg-red-900/80 p-1 text-center text-[10px] text-white">
                {item.error}
              </div>
            )}

            <button
              type="button"
              onClick={() => remove(item.key)}
              className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white"
              aria-label="Remover foto"
            >
              <X size={12} />
            </button>

            <div className="absolute bottom-1 left-1 flex gap-1">
              <button
                type="button"
                disabled={i === 0}
                onClick={() => move(item.key, -1)}
                className="flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white disabled:opacity-30"
                aria-label="Mover pra esquerda"
              >
                <ChevronLeft size={12} />
              </button>
              <button
                type="button"
                disabled={i === items.length - 1}
                onClick={() => move(item.key, 1)}
                className="flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white disabled:opacity-30"
                aria-label="Mover pra direita"
              >
                <ChevronRight size={12} />
              </button>
            </div>
          </div>
        ))}

        <label className="flex h-24 w-32 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed border-border-strong text-xs text-text-faint">
          <Plus size={18} />
          Adicionar
          <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
        </label>
      </div>
      <p className="mt-2 text-xs text-text-faint">
        Pelo menos 1 foto. A primeira vira a capa. Use as setas pra reordenar.
      </p>
    </div>
  );
}
