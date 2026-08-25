"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ChevronLeft, Play } from "lucide-react";
import { isYouTubeUrl, parseYouTubeId, getYouTubeEmbedUrl, getYouTubeThumbnailUrl } from "@/lib/video";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { DsBadge } from "@/components/ds";
import { daysInStock, formatBRL, type Vehicle, type VehicleForSeller } from "@/lib/vehicles";
import type { TenantRole } from "@/lib/auth";
import { markAsSold, removeVehicle } from "./actions";
import { MarginForm } from "./MarginForm";

type DetailVehicle = Vehicle | VehicleForSeller;

function hasCost(v: DetailVehicle): v is Vehicle {
  return "cost" in v;
}

type Slide = { kind: "photo"; url: string } | { kind: "video"; url: string; isYouTube: boolean };

export function VehicleDetail({ vehicle: v, role }: { vehicle: DetailVehicle; role: TenantRole }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [editingMargin, setEditingMargin] = useState(false);
  const [pending, startTransition] = useTransition();
  const isAdmin = role === "administrador";
  const days = daysInStock(v.acquired_at);
  const hasMargin = v.margin_min_price != null;
  const cost = hasCost(v) ? v.cost : null;

  const slides: Slide[] = [
    ...v.photo_urls.map((url): Slide => ({ kind: "photo", url })),
    ...(v.video_url ? [{ kind: "video" as const, url: v.video_url, isYouTube: isYouTubeUrl(v.video_url) }] : []),
  ];
  const activeSlideData: Slide | undefined = slides[activeSlide];

  return (
    <div style={{ padding: 32, maxWidth: "var(--container)" }}>
      <Link href="/painel/estoque" className="inline-flex items-center gap-1 text-sm font-semibold text-text-muted">
        <ChevronLeft size={16} /> Voltar ao estoque
      </Link>

      <div className="mt-3 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-extrabold uppercase text-text-strong">{v.title}</h1>
          <p className="mt-1 text-sm text-text-faint">
            {[v.year, v.km != null ? `${v.km.toLocaleString("pt-BR")} km` : null, v.color, v.gear, v.fuel]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        {days != null && v.status === "disponivel" && <DsBadge tone="neutral" variant="soft">{days} dias no estoque</DsBadge>}
        {v.status === "vendido" && <DsBadge tone="success">Vendido</DsBadge>}
        {v.status === "removido" && <DsBadge tone="dark">Removido</DsBadge>}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <div className="aspect-4/3 w-full overflow-hidden rounded-xl bg-gray-100">
            {activeSlideData?.kind === "photo" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={activeSlideData.url} alt={v.title} className="h-full w-full object-cover" />
            )}
            {activeSlideData?.kind === "video" &&
              (activeSlideData.isYouTube ? (
                <iframe
                  src={getYouTubeEmbedUrl(parseYouTubeId(activeSlideData.url) ?? "")}
                  title={v.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              ) : (
                <video src={activeSlideData.url} controls className="h-full w-full object-cover" />
              ))}
          </div>
          {slides.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {slides.map((slide, i) => (
                <button
                  key={slide.url}
                  onClick={() => setActiveSlide(i)}
                  className="relative h-16 w-20 overflow-hidden rounded-md border"
                  style={{ borderColor: i === activeSlide ? "var(--color-primary)" : "var(--border-subtle)" }}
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

          {v.options.length > 0 && (
            <div className="mt-6">
              <h2 className="text-xs font-bold uppercase tracking-[0.08em] text-text-faint">Opcionais</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {v.options.map((opt) => (
                  <span key={opt} className="rounded-full border border-border-subtle bg-white px-3 py-1.5 text-xs font-medium text-text-body">
                    {opt}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-lg border border-border-subtle bg-surface-card p-4">
            <span className="text-xs font-bold uppercase tracking-[0.08em] text-text-faint">Valor</span>
            <div className="mt-1 text-2xl font-extrabold text-text-strong">{formatBRL(v.table_price)}</div>
          </div>

          {hasMargin && !editingMargin ? (
            <div className="overflow-hidden rounded-lg" style={{ background: "var(--color-success-deep)", color: "#fff" }}>
              <div className="p-4">
                <span className="text-[10px] font-bold uppercase tracking-[0.08em] opacity-85">Preço mínimo de venda</span>
                <div className="mt-1 text-2xl font-extrabold">{formatBRL(v.margin_min_price)}</div>
                <p className="mt-1 text-xs opacity-80">
                  Até {formatBRL(v.table_price - (v.margin_min_price ?? 0))} de desconto. Não feche abaixo sem aprovação.
                </p>
              </div>
              {isAdmin && (
                <div className="flex justify-between gap-4 px-4 py-2.5 text-xs" style={{ background: "rgba(0,0,0,.14)" }}>
                  <span>Desconto {formatBRL(v.table_price - (v.margin_min_price ?? 0))}</span>
                  <span>Custo {formatBRL(cost)}</span>
                  <span className="font-bold">Lucro {formatBRL((v.margin_min_price ?? 0) - (cost ?? 0))}</span>
                </div>
              )}
            </div>
          ) : isAdmin ? (
            <div className="rounded-lg border border-amber-100 bg-amber-50 p-4">
              {!editingMargin && <p className="mb-3 text-sm font-semibold text-amber-700">Defina a margem pra liberar o desconto pro vendedor.</p>}
              <MarginForm
                vehicleId={v.id}
                initialMargin={v.margin_min_price}
                initialCost={cost}
                onSaved={() => setEditingMargin(false)}
              />
            </div>
          ) : (
            <div className="rounded-lg border border-amber-100 bg-amber-50 p-4 text-sm text-amber-700">
              Margem ainda não definida. Fale com o administrador.
            </div>
          )}

          {isAdmin && hasMargin && !editingMargin && (
            <Button variant="secondary" onClick={() => setEditingMargin(true)}>
              Editar margem
            </Button>
          )}

          {isAdmin && (
            <Link href={`/painel/estoque/${v.id}/editar`} className="w-full">
              <Button variant="secondary" className="w-full">
                Editar carro / foto
              </Button>
            </Link>
          )}

          <Link href={`/painel/clientes?carro=${v.id}`} className="w-full">
            <Button className="w-full">Registrar cliente / negociação</Button>
          </Link>

          {isAdmin && v.status === "disponivel" && (
            <AlertDialog>
              <AlertDialogTrigger
                render={
                  <Button variant="secondary" className="w-full border-green-100 bg-green-50 text-green-700 hover:bg-green-100">
                    Marcar como vendido
                  </Button>
                }
              />
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Marcar {v.title} como vendido?</AlertDialogTitle>
                  <AlertDialogDescription>
                    O carro sai do estoque ativo. Isso conta pra meta do mês e pro histórico de vendas.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction disabled={pending} onClick={() => startTransition(() => markAsSold(v.id))}>
                    Confirmar venda
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}

          {isAdmin && v.status !== "removido" && (
            <AlertDialog>
              <AlertDialogTrigger render={<Button variant="destructive" className="w-full">Remover carro</Button>} />
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Remover {v.title} do estoque?</AlertDialogTitle>
                  <AlertDialogDescription>
                    O carro some do estoque e do site. Essa ação não pode ser desfeita por aqui.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction disabled={pending} onClick={() => startTransition(() => removeVehicle(v.id))}>
                    Remover
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>
    </div>
  );
}
