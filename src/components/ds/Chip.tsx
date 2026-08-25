"use client";

import { type ButtonHTMLAttributes } from "react";

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  dot?: boolean;
  size?: "sm" | "md" | "lg";
}

/**
 * Toggleable pill. Filter tabs (Todos/SUVs), option toggles (opcionais), and static
 * equipment chips with a leading dot. Active = solid red fill with white text.
 */
export function Chip({ children, active = false, dot = false, size = "md", style, ...rest }: ChipProps) {
  const h = size === "sm" ? 28 : size === "lg" ? 40 : 34;
  return (
    <button
      type="button"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 7,
        height: h,
        padding: "0 15px",
        borderRadius: "var(--radius-pill)",
        fontFamily: "var(--font-sans)",
        fontSize: size === "sm" ? 12.5 : 13.5,
        fontWeight: 500,
        cursor: "pointer",
        whiteSpace: "nowrap",
        background: active ? "var(--color-primary)" : "var(--white)",
        color: active ? "#fff" : "var(--text-body)",
        border: `1px solid ${active ? "var(--color-primary)" : "var(--border-subtle)"}`,
        transition: "background var(--dur-fast) var(--ease-out), border-color var(--dur-fast)",
        ...style,
      }}
      onMouseEnter={(e) => {
        if (!active) e.currentTarget.style.background = "var(--gray-50)";
      }}
      onMouseLeave={(e) => {
        if (!active) e.currentTarget.style.background = "var(--white)";
      }}
      {...rest}
    >
      {dot && (
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: active ? "#fff" : "var(--color-success)",
          }}
        />
      )}
      {children}
    </button>
  );
}
