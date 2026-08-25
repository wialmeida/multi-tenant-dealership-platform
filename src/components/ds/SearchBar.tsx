"use client";

import { useState, type InputHTMLAttributes, type ReactNode } from "react";

export interface SearchBarProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  icon?: ReactNode;
  size?: "sm" | "md" | "lg";
  pill?: boolean;
}

/** Rounded search field with a leading icon — the CRM topbar and listing search. */
export function SearchBar({
  placeholder = "Buscar…",
  icon,
  size = "md",
  pill = false,
  style,
  ...rest
}: SearchBarProps) {
  const [focus, setFocus] = useState(false);
  const h = size === "lg" ? 52 : size === "sm" ? 38 : 44;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        height: h,
        padding: "0 16px",
        background: "var(--white)",
        border: `1px solid ${focus ? "var(--color-primary)" : "var(--border-subtle)"}`,
        borderRadius: pill ? "var(--radius-pill)" : "var(--radius-md)",
        boxShadow: focus ? "var(--shadow-ring)" : "var(--shadow-sm)",
        transition: "border-color var(--dur-fast), box-shadow var(--dur-fast)",
        ...style,
      }}
    >
      <span style={{ color: "var(--text-faint)", display: "flex" }}>
        {icon || (
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        )}
      </span>
      <input
        placeholder={placeholder}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        style={{
          flex: 1,
          border: "none",
          outline: "none",
          background: "transparent",
          fontFamily: "var(--font-sans)",
          fontSize: 14,
          color: "var(--text-strong)",
        }}
        {...rest}
      />
    </div>
  );
}
