"use client";

import type { CSSProperties, ReactNode } from "react";

export interface LeadCardTag {
  label: ReactNode;
  tone?: "green" | "blue" | "neutral";
}

export interface LeadCardProps {
  name: ReactNode;
  phone?: ReactNode;
  car?: ReactNode;
  /** Vehicle cover photo — shown next to `car` as a small thumbnail when present. */
  carImage?: string;
  note?: ReactNode;
  sale?: ReactNode;
  tags?: LeadCardTag[];
  dates?: ReactNode[];
  accent?: string;
  onWhats?: () => void;
  onEdit?: () => void;
  onMenu?: () => void;
  /** Overrides the default "···" button with a custom trigger (e.g. a full DropdownMenu). */
  menu?: ReactNode;
  style?: CSSProperties;
}

/**
 * Funnel (Kanban) customer card. Name, phone, car of interest, a free note, small
 * date pills, and a WhatsApp + Editar action row. `accent` tints the top edge to the
 * stage color; `sale` shows a green sold line.
 */
export function LeadCard({
  name,
  phone,
  car,
  carImage,
  note,
  sale,
  tags = [],
  dates = [],
  accent,
  onWhats,
  onEdit,
  onMenu,
  menu,
  style,
}: LeadCardProps) {
  return (
    <div
      style={{
        background: "var(--surface-card)",
        border: "1px solid var(--border-subtle)",
        borderTop: accent ? `3px solid ${accent}` : "1px solid var(--border-subtle)",
        borderRadius: "var(--radius-md)",
        padding: "12px 13px",
        boxShadow: "var(--shadow-sm)",
        display: "flex",
        flexDirection: "column",
        gap: 8,
        ...style,
      }}
    >
      <div>
        <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--text-strong)", lineHeight: 1.25 }}>{name}</div>
        {phone && <div style={{ fontSize: 12, color: "var(--text-faint)", fontVariantNumeric: "tabular-nums" }}>{phone}</div>}
      </div>
      {car && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: "var(--text-body)" }}>
          {carImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={carImage}
              alt=""
              style={{
                width: 44,
                height: 34,
                borderRadius: "var(--radius-xs)",
                objectFit: "cover",
                flexShrink: 0,
                border: "1px solid var(--border-subtle)",
              }}
            />
          ) : (
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              style={{ color: "var(--text-faint)", flexShrink: 0 }}
            >
              <path d="M5 13 6.5 8.5A2 2 0 0 1 8.4 7h7.2a2 2 0 0 1 1.9 1.5L19 13" />
              <path d="M3 13h18v4H3zM6.5 17v1.5M17.5 17v1.5" />
            </svg>
          )}
          <span style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
            {car}
          </span>
        </div>
      )}
      {sale && <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--green-700)" }}>{sale}</div>}
      {note && <div style={{ fontSize: 11.5, color: "var(--text-muted)", lineHeight: 1.35 }}>{note}</div>}
      {tags.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {tags.map((t, i) => (
            <span
              key={i}
              style={{
                fontSize: 10.5,
                fontWeight: 600,
                padding: "2px 7px",
                borderRadius: "var(--radius-xs)",
                background: t.tone === "green" ? "var(--green-50)" : t.tone === "blue" ? "#E7EEFE" : "var(--gray-100)",
                color: t.tone === "green" ? "var(--green-700)" : t.tone === "blue" ? "var(--stage-lead)" : "var(--gray-600)",
              }}
            >
              {t.label}
            </span>
          ))}
        </div>
      )}
      {dates.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {dates.map((d, i) => (
            <span key={i} style={{ fontSize: 10.5, fontWeight: 600, padding: "2px 7px", borderRadius: "var(--radius-xs)", background: "var(--gray-100)", color: "var(--text-muted)" }}>
              {d}
            </span>
          ))}
        </div>
      )}
      {(onWhats || onEdit || onMenu || menu) && (
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
          {onWhats && (
            <button
              onClick={onWhats}
              aria-label="WhatsApp"
              style={{
                width: 30,
                height: 30,
                borderRadius: "var(--radius-sm)",
                border: "none",
                cursor: "pointer",
                background: "var(--whatsapp)",
                color: "#fff",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .3-3.4-.7-2.9-1.2-4.7-4.2-4.8-4.4-.2-.2-1.2-1.5-1.2-2.9 0-1.4.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6c-.2.2-.3.4-.1.7.2.3.9 1.4 1.9 2.2 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1l.9-1c.2-.3.4-.2.7-.1l2 .9c.3.2.5.2.5.4.1.1.1.9-.1 1.5Z" />
              </svg>
            </button>
          )}
          {onEdit && (
            <button
              onClick={onEdit}
              style={{
                height: 30,
                padding: "0 12px",
                borderRadius: "var(--radius-sm)",
                cursor: "pointer",
                background: "var(--white)",
                border: "1px solid var(--border-strong)",
                fontFamily: "var(--font-sans)",
                fontSize: 12.5,
                fontWeight: 600,
                color: "var(--text-body)",
              }}
            >
              Editar
            </button>
          )}
          {menu
            ? menu
            : onMenu && (
                <button
                  onClick={onMenu}
                  aria-label="Mais"
                  style={{
                    height: 30,
                    padding: "0 10px",
                    borderRadius: "var(--radius-sm)",
                    cursor: "pointer",
                    background: "var(--white)",
                    border: "1px solid var(--border-strong)",
                    color: "var(--text-muted)",
                  }}
                >
                  ···
                </button>
              )}
        </div>
      )}
    </div>
  );
}
