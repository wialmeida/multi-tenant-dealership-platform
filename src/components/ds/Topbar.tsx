"use client";

import type { CSSProperties, ReactNode } from "react";

export interface TopbarUser {
  name: ReactNode;
  role: ReactNode;
  avatar?: ReactNode;
  onLogout?: () => void;
}

export interface TopbarProps {
  search?: ReactNode;
  actions?: ReactNode;
  user?: TopbarUser;
  /** Overrides the default avatar+name+"Sair" block with a custom trigger (e.g. a full DropdownMenu). */
  userMenu?: ReactNode;
  height?: string;
  style?: CSSProperties;
}

/** WAP Motors top bar — search on the left, utility icons + user identity on the right. */
export function Topbar({ search, actions, user, userMenu, height = "var(--topbar-h)", style }: TopbarProps) {
  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        height,
        padding: "0 22px",
        background: "var(--white)",
        borderBottom: "1px solid var(--border-subtle)",
        ...style,
      }}
    >
      <div style={{ flex: 1, maxWidth: 420 }}>{search}</div>
      <div style={{ flex: 1 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>{actions}</div>
      {userMenu}
      {!userMenu && user && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, paddingLeft: 10 }}>
          {user.avatar}
          <div style={{ lineHeight: 1.2 }}>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--text-strong)" }}>{user.name}</div>
            <div style={{ fontSize: 12, color: "var(--text-faint)" }}>{user.role}</div>
          </div>
          {user.onLogout && (
            <button
              onClick={user.onLogout}
              style={{
                border: "none",
                background: "transparent",
                cursor: "pointer",
                marginLeft: 6,
                fontFamily: "var(--font-sans)",
                fontSize: 13,
                color: "var(--text-muted)",
              }}
            >
              Sair
            </button>
          )}
        </div>
      )}
    </header>
  );
}
