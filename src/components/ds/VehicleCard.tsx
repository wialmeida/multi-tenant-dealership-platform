"use client";

import type { CSSProperties, ReactNode } from "react";

export interface VehicleCardProps {
  image?: string;
  title: ReactNode;
  meta?: ReactNode;
  tablePrice?: ReactNode;
  badge?: ReactNode;
  photoCount?: number;
  attention?: boolean;
  footer?: ReactNode;
  onClick?: () => void;
  style?: CSSProperties;
}

/**
 * Vehicle card for inventory (Estoque) and listings (site). Photo with day/photo
 * badges, title, meta line, a "TABELA" price, and a flexible footer slot (min-price
 * block, "Definir margem" button, or "Ver detalhes" link). `attention` gives the
 * amber "sem margem" treatment.
 */
export function VehicleCard({
  image,
  title,
  meta,
  tablePrice,
  badge,
  photoCount,
  attention = false,
  footer,
  onClick,
  style,
}: VehicleCardProps) {
  return (
    <div
      onClick={onClick}
      className={`cursor-pointer transition-[box-shadow,transform] duration-(--dur-base) hover:-translate-y-0.5 ${
        attention ? "shadow-none" : "shadow-(--shadow-card)"
      } hover:shadow-(--shadow-md)`}
      style={{
        display: "flex",
        flexDirection: "column",
        background: "var(--surface-card)",
        border: `1px solid ${attention ? "var(--amber-100)" : "var(--border-subtle)"}`,
        borderRadius: "var(--radius-xl)",
        overflow: "hidden",
        outline: attention ? "2px solid var(--amber-400)" : "none",
        outlineOffset: "-2px",
        ...style,
      }}
    >
      <div style={{ position: "relative", aspectRatio: "4 / 3", background: "var(--gray-100)", overflow: "hidden" }}>
        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={typeof title === "string" ? title : ""} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        )}
        {badge && <div style={{ position: "absolute", top: 10, left: 10 }}>{badge}</div>}
        {photoCount != null && (
          <div
            style={{
              position: "absolute",
              bottom: 10,
              right: 10,
              display: "flex",
              alignItems: "center",
              gap: 4,
              background: "rgba(0,0,0,.6)",
              color: "#fff",
              borderRadius: "var(--radius-pill)",
              padding: "3px 8px",
              fontSize: 11,
              fontWeight: 600,
            }}
          >
            ▦ {photoCount}
          </div>
        )}
      </div>
      <div style={{ padding: "14px 16px 16px", display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: 15, color: "var(--text-strong)", lineHeight: 1.25 }}>{title}</div>
        {meta && <div style={{ fontSize: 12.5, color: "var(--text-faint)" }}>{meta}</div>}
        {tablePrice && (
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginTop: 2 }}>
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 600,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "var(--text-faint)",
              }}
            >
              Tabela
            </span>
            <span style={{ fontSize: 17, fontWeight: 700, color: "var(--text-strong)", fontVariantNumeric: "tabular-nums" }}>
              {tablePrice}
            </span>
          </div>
        )}
        {footer && <div style={{ marginTop: "auto" }}>{footer}</div>}
      </div>
    </div>
  );
}
