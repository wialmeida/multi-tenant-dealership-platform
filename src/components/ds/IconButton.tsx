"use client";

import type { ButtonHTMLAttributes } from "react";

const SIZES = { sm: 30, md: 36, lg: 42 };

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  size?: "sm" | "md" | "lg";
  round?: boolean;
  variant?: "ghost" | "soft" | "outline" | "primary";
  label?: string;
}

/** Square/round icon-only button — topbar actions (bell, help, settings), card menus. */
export function IconButton({
  children,
  size = "md",
  round = false,
  variant = "ghost",
  label,
  style,
  disabled,
  ...rest
}: IconButtonProps) {
  const dim = SIZES[size] || SIZES.md;
  const vr = {
    ghost: { background: "transparent", color: "var(--text-muted)", border: "1px solid transparent" },
    soft: { background: "var(--gray-100)", color: "var(--text-body)", border: "1px solid transparent" },
    outline: { background: "var(--white)", color: "var(--text-body)", border: "1px solid var(--border-strong)" },
    primary: { background: "var(--color-primary)", color: "#fff", border: "1px solid transparent" },
  }[variant];
  return (
    <button
      aria-label={label}
      title={label}
      disabled={disabled}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: dim,
        height: dim,
        borderRadius: round ? "var(--radius-pill)" : "var(--radius-md)",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
        transition: "background var(--dur-fast) var(--ease-out)",
        ...vr,
        ...style,
      }}
      onMouseEnter={(e) => {
        if (!disabled && variant === "ghost") e.currentTarget.style.background = "var(--gray-100)";
      }}
      onMouseLeave={(e) => {
        if (!disabled && variant === "ghost") e.currentTarget.style.background = "transparent";
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
