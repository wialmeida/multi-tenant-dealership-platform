import type { CSSProperties, ReactNode } from "react";

export interface StatCardProps {
  label: ReactNode;
  value: ReactNode;
  caption?: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  badgeColor?: string;
  accent?: string;
  /** Small trend chart rendered to the right of the value (mutually exclusive with `icon`). */
  sparkline?: ReactNode;
  style?: CSSProperties;
  children?: ReactNode;
}

/**
 * Metric card — the dashboard's core unit. Small label, big bold value, muted
 * caption, optional watermark icon and a small badge (e.g. "novo").
 */
export function StatCard({
  label,
  value,
  caption,
  icon,
  badge,
  badgeColor = "var(--color-success)",
  accent,
  sparkline,
  style,
  children,
}: StatCardProps) {
  return (
    <div
      style={{
        position: "relative",
        overflow: "hidden",
        background: "var(--surface-card)",
        border: "1px solid var(--border-subtle)",
        borderRadius: "var(--radius-lg)",
        padding: "18px 20px",
        boxShadow: "var(--shadow-card)",
        ...style,
      }}
    >
      {icon && (
        <span
          style={{
            position: "absolute",
            right: 14,
            top: "50%",
            transform: "translateY(-50%)",
            color: "var(--gray-200)",
            opacity: 0.9,
            pointerEvents: "none",
          }}
        >
          {icon}
        </span>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{label}</span>
        {badge && (
          <span
            style={{
              fontSize: 10.5,
              fontWeight: 700,
              color: badgeColor,
              textTransform: "lowercase",
              display: "inline-flex",
              alignItems: "center",
              gap: 2,
            }}
          >
            ▲ {badge}
          </span>
        )}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <div
          style={{
            fontSize: 30,
            fontWeight: 800,
            color: accent || "var(--text-strong)",
            letterSpacing: "-0.02em",
            lineHeight: 1,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {value}
        </div>
        {sparkline && <div style={{ flexShrink: 0 }}>{sparkline}</div>}
      </div>
      {caption && <div style={{ fontSize: 12.5, color: "var(--text-faint)", marginTop: 8 }}>{caption}</div>}
      {children}
    </div>
  );
}
