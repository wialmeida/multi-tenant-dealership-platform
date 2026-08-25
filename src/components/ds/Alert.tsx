import type { CSSProperties, ReactNode } from "react";

const TONES = {
  warning: { bg: "var(--amber-50)", border: "var(--amber-100)", icon: "var(--amber-500)", title: "var(--gray-900)", text: "var(--gray-700)" },
  danger: { bg: "var(--red-50)", border: "var(--red-100)", icon: "var(--color-primary)", title: "var(--red-700)", text: "var(--gray-700)" },
  info: { bg: "#EEF3FE", border: "#D9E4FD", icon: "var(--stage-lead)", title: "var(--gray-900)", text: "var(--gray-700)" },
  success: { bg: "var(--green-50)", border: "var(--green-100)", icon: "var(--green-600)", title: "var(--green-700)", text: "var(--gray-700)" },
} as const;

export interface DsAlertProps {
  tone?: keyof typeof TONES;
  icon?: ReactNode | null;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  solid?: boolean;
  gradient?: string;
  style?: CSSProperties;
}

/**
 * Inline banner (named `DsAlert` to avoid clashing with shadcn's Alert). The amber
 * "sem margem" banner is the signature use. Pass `solid` + `gradient` for the dark-red
 * goal hero seen on Painel/Metas.
 */
export function DsAlert({ tone = "warning", icon, title, children, action, solid = false, gradient, style }: DsAlertProps) {
  if (solid) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "18px 22px",
          borderRadius: "var(--radius-lg)",
          color: "#fff",
          background: gradient || "linear-gradient(90deg, var(--red-700), var(--ink))",
          ...style,
        }}
      >
        {icon && <span style={{ display: "flex", flexShrink: 0 }}>{icon}</span>}
        <div style={{ flex: 1 }}>
          {title && <div style={{ fontWeight: 700, fontSize: 15 }}>{title}</div>}
          {children && <div style={{ fontSize: 13, opacity: 0.85, marginTop: 3 }}>{children}</div>}
        </div>
        {action}
      </div>
    );
  }
  const t = TONES[tone];
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "14px 16px",
        background: t.bg,
        border: `1px solid ${t.border}`,
        borderRadius: "var(--radius-md)",
        ...style,
      }}
    >
      {icon !== null && (
        <span
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            width: 30,
            height: 30,
            borderRadius: "50%",
            background: `color-mix(in srgb, ${t.icon} 18%, transparent)`,
            color: t.icon,
          }}
        >
          {icon || (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
            </svg>
          )}
        </span>
      )}
      <div style={{ flex: 1 }}>
        {title && <div style={{ fontWeight: 600, fontSize: 14, color: t.title }}>{title}</div>}
        {children && <div style={{ fontSize: 13, color: t.text, marginTop: title ? 2 : 0 }}>{children}</div>}
      </div>
      {action}
    </div>
  );
}
