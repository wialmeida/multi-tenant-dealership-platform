"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import type { TouchEvent } from "react";
import Link from "next/link";
import { Calendar, Gauge, Cog, Fuel, Palette, DoorOpen, CheckCircle2, ChevronLeft, ChevronRight, Play } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { formatBRL, type PublicVehicle } from "@/lib/vehicles";
import { isYouTubeUrl, parseYouTubeId, getYouTubeEmbedUrl, getYouTubeThumbnailUrl } from "@/lib/video";
import type { Tenant } from "@/lib/auth";
import { SiteVehicleCard } from "../../SiteVehicleCard";

const SPEC_ICONS = [
  { key: "year", label: "Ano", Icon: Calendar },
  { key: "km", label: "Quilometragem", Icon: Gauge },
  { key: "gear", label: "Câmbio", Icon: Cog },
  { key: "fuel", label: "Combustível", Icon: Fuel },
  { key: "color", label: "Cor", Icon: Palette },
  { key: "doors", label: "Portas", Icon: DoorOpen },
] as const;

export function CarDetail({ vehicle: v, others, tenant }: { vehicle: PublicVehicle; others: PublicVehicle[]; tenant: Tenant }) {
  const [active, setActive] = useState(0);

  type Slide = { kind: "photo"; url: string } | { kind: "video"; url: string; isYouTube: boolean };

  const slides: Slide[] = useMemo(
    () => [
      ...v.photo_urls.map((url): Slide => ({ kind: "photo", url })),
      ...(v.video_url ? [{ kind: "video" as const, url: v.video_url, isYouTube: isYouTubeUrl(v.video_url) }] : []),
    ],
    [v.photo_urls, v.video_url],
  );
  const activeSlide: Slide | undefined = slides[active];
  const touchStartX = useRef<number | null>(null);

  const goTo = useCallback(
    (dir: 1 | -1) => {
      setActive((prev) => (prev + dir + slides.length) % slides.length);
    },
    [slides.length],
  );

  useEffect(() => {
    if (slides.length <= 1) return;
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      if (e.key === "ArrowLeft") goTo(-1);
      if (e.key === "ArrowRight") goTo(1);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [slides.length, goTo]);

  function handleTouchStart(e: TouchEvent) {
    touchStartX.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e: TouchEvent) {
    if (touchStartX.current == null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 45) return;
    goTo(delta < 0 ? 1 : -1);
  }

  const specs: Record<string, string> = {
    year: v.year != null ? String(v.year) : "—",
    km: v.km != null ? `${v.km.toLocaleString("pt-BR")} km` : "—",
    gear: v.gear ?? "—",
    fuel: v.fuel ?? "—",
    color: v.color ?? "—",
    doors: v.doors != null ? `${v.doors} portas` : "—",
  };

  const autoDescription = [
    `${v.title}${v.year ? `, ${v.year}` : ""}, usado${v.km != null ? `, ${v.km.toLocaleString("pt-BR")} km` : ""}${v.color ? `, na cor ${v.color}` : ""}.`,
    [v.gear && `Câmbio ${v.gear.toLowerCase()}`, v.fuel && `combustível ${v.fuel.toLowerCase()}`].filter(Boolean).join(", "),
  ]
    .filter(Boolean)
    .join(" ");

  const description = v.description?.trim() ? v.description.trim() : autoDescription;

  const specRows: { label: string; value: string | null }[] = [
    { label: "Marca", value: v.brand },
    { label: "Categoria", value: v.category },
    { label: "Ano", value: v.year != null ? String(v.year) : null },
    { label: "Quilometragem", value: v.km != null ? `${v.km.toLocaleString("pt-BR")} km` : null },
    { label: "Câmbio", value: v.gear },
    { label: "Combustível", value: v.fuel },
    { label: "Motor", value: v.engine },
    { label: "Tração", value: v.options.includes("4x4 / AWD / Tração integral") ? "4x4 / AWD / Tração integral" : null },
    { label: "Direção", value: v.options.find((o) => o === "Direção elétrica" || o === "Direção hidráulica") ?? null },
    { label: "Cor", value: v.color },
    { label: "Portas", value: v.doors != null ? `${v.doors} portas` : null },
    { label: "Nº de donos", value: v.owners_count != null ? String(v.owners_count) : null },
  ].filter((row) => row.value != null);

  return (
    <div className="mx-auto max-w-(--container) px-6 py-8 lg:px-10">
      <p className="text-sm text-text-faint">
        <Link href="/">Início</Link> / <Link href="/carros">Nossos carros</Link> / {v.title}
      </p>

      <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <div
            className="relative aspect-4/3 w-full overflow-hidden rounded-xl bg-gray-100"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {activeSlide?.kind === "photo" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={activeSlide.url} alt={v.title} className="h-full w-full object-cover" />
            )}
            {activeSlide?.kind === "video" &&
              (activeSlide.isYouTube ? (
                <iframe
                  src={getYouTubeEmbedUrl(parseYouTubeId(activeSlide.url) ?? "")}
                  title={v.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              ) : (
                <video src={activeSlide.url} controls className="h-full w-full object-cover" />
              ))}
            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => goTo(-1)}
                  aria-label="Foto anterior"
                  className="absolute top-1/2 left-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/70"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  onClick={() => goTo(1)}
                  aria-label="Próxima foto"
                  className="absolute top-1/2 right-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/70"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}
          </div>
          {slides.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {slides.map((slide, i) => (
                <button
                  key={slide.url}
                  onClick={() => setActive(i)}
                  className="relative h-16 w-20 overflow-hidden rounded-md border"
                  style={{ borderColor: i === active ? "var(--color-primary)" : "var(--border-subtle)" }}
                >
                  {slide.kind === "photo" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={slide.url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <>
                      {slide.isYouTube ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={getYouTubeThumbnailUrl(parseYouTubeId(slide.url) ?? "")}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full bg-gray-800" />
                      )}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <Play size={16} className="text-white" fill="white" />
                      </div>
                    </>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.08em] text-primary">
              {v.brand ?? v.category} {v.year ? `· ${v.year}` : ""}
            </span>
            <h1 className="mt-1 font-display text-2xl font-extrabold text-text-strong">{v.title}</h1>
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-[0.08em] text-text-faint">Valor</span>
            <div className="mt-1 text-3xl font-extrabold text-text-strong">{formatBRL(v.table_price)}</div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {SPEC_ICONS.map(({ key, label, Icon }) => (
              <div key={key} className="rounded-lg border border-border-subtle bg-surface-card p-3">
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-md"
                  style={{ background: "var(--red-50)", color: "var(--color-primary)" }}
                >
                  <Icon size={16} />
                </div>
                <div className="mt-2 text-[11px] uppercase tracking-[0.06em] text-text-faint">{label}</div>
                <div className="text-sm font-semibold text-text-strong">{specs[key]}</div>
              </div>
            ))}
          </div>

          {tenant.whatsapp_number && (
            <a
              href={`https://wa.me/${tenant.whatsapp_number}?text=${encodeURIComponent(`Olá! Tenho interesse no ${v.title}.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ size: "lg" })}
              style={{ background: "var(--whatsapp)", borderColor: "transparent" }}
            >
              Falar com um vendedor
            </a>
          )}

          <div className="flex flex-wrap gap-4 text-xs font-medium text-text-muted">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-green-600" /> Procedência verificada
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-green-600" /> Documentação completa
            </span>
          </div>
        </div>
      </div>

      {v.options.length > 0 && (
        <div className="mt-12">
          <h2 className="font-display text-xl font-bold text-text-strong">Equipamentos e opcionais</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {v.options.map((opt) => (
              <span key={opt} className="rounded-full border border-border-subtle bg-white px-3 py-1.5 text-xs font-medium text-text-body">
                {opt}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-12">
        <h2 className="font-display text-xl font-bold text-text-strong">Descrição</h2>
        <p className="mt-3 max-w-3xl whitespace-pre-line text-text-body">{description}</p>
      </div>

      {specRows.length > 0 && (
        <div className="mt-12">
          <h2 className="font-display text-xl font-bold text-text-strong">Ficha técnica</h2>
          <dl className="mt-4 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
            {specRows.map((row) => (
              <div key={row.label} className="flex items-center justify-between border-b border-border-subtle py-2.5 text-sm">
                <dt className="text-text-faint">{row.label}</dt>
                <dd className="font-semibold text-text-strong">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {others.length > 0 && (
        <div className="mt-14">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-text-strong">Outros carros disponíveis</h2>
            <Link href="/carros" className="text-sm font-semibold text-primary">
              Ver todos
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((o) => (
              <SiteVehicleCard key={o.id} vehicle={o} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
