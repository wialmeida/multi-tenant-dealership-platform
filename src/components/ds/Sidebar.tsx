"use client";

import type { CSSProperties, ReactNode } from "react";

export interface SidebarItem {
  label: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  active?: boolean;
  onClick?: () => void;
}

export interface SidebarProps {
  logo?: ReactNode;
  action?: ReactNode;
  items?: SidebarItem[];
  footer?: ReactNode;
  width?: string;
  style?: CSSProperties;
}

/**
 * WAP Motors left navigation. White, fixed-width, tenant logo on top, a prominent
 * red primary action, then icon+label items. Active item = red text on a red-50 pill.
 */
export function Sidebar({ logo, action, items = [], footer, width = "var(--sidebar-w)", style }: SidebarProps) {
  return (
    <nav
      style={{
        width,
        minWidth: width,
        height: "100%",
        boxSizing: "border-box",
        background: "var(--white)",
        borderRight: "1px solid var(--border-subtle)",
        display: "flex",
        flexDirection: "column",
        padding: "16px 14px",
        gap: 14,
        ...style,
      }}
    >
      {logo && (
        <div style={{ padding: "4px 6px 6px", display: "flex", justifyContent: "center" }}>{logo}</div>
      )}
      {action}
      <div style={{ display: "flex", flexDirection: "column", gap: 2, marginTop: 4 }}>
        {items.map((it, i) => {
          const active = it.active;
          return (
            <button
              key={i}
              onClick={it.onClick}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                width: "100%",
                border: "none",
                padding: "10px 12px",
                borderRadius: "var(--radius-md)",
                cursor: "pointer",
                background: active ? "var(--red-50)" : "transparent",
                color: active ? "var(--color-primary)" : "var(--text-body)",
                fontFamily: "var(--font-sans)",
                fontSize: 14,
                fontWeight: active ? 600 : 500,
                textAlign: "left",
                transition: "background var(--dur-fast)",
              }}
              onMouseEnter={(e) => {
                if (!active) e.currentTarget.style.background = "var(--gray-50)";
              }}
              onMouseLeave={(e) => {
                if (!active) e.currentTarget.style.background = "transparent";
              }}
            >
              <span style={{ display: "flex", width: 18, justifyContent: "center", flexShrink: 0 }}>{it.icon}</span>
              <span style={{ flex: 1 }}>{it.label}</span>
              {it.badge != null && (
                <span
                  style={{
                    minWidth: 20,
                    height: 20,
                    padding: "0 6px",
                    borderRadius: "var(--radius-pill)",
                    background: active ? "var(--white)" : "var(--gray-200)",
                    color: "var(--text-body)",
                    fontSize: 11,
                    fontWeight: 700,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {it.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {footer && <div style={{ marginTop: "auto", paddingTop: 12, fontSize: 12.5, color: "var(--text-faint)" }}>{footer}</div>}
    </nav>
  );
}
