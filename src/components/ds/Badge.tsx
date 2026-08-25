import type { CSSProperties, HTMLAttributes } from "react";

const TONES = {
  neutral: { solid: ["var(--gray-700)", "#fff"], soft: ["var(--gray-100)", "var(--gray-700)"] },
  success: { solid: ["var(--color-success)", "#fff"], soft: ["var(--green-50)", "var(--green-700)"] },
  warning: { solid: ["var(--amber-400)", "#3d2c00"], soft: ["var(--amber-50)", "var(--amber-700)"] },
  danger: { solid: ["var(--color-primary)", "#fff"], soft: ["var(--red-50)", "var(--color-primary)"] },
  info: { solid: ["var(--stage-lead)", "#fff"], soft: ["#E7EEFE", "var(--stage-lead)"] },
  dark: { solid: ["var(--ink)", "#fff"], soft: ["var(--gray-200)", "var(--gray-900)"] },
} as const;

export interface DsBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: keyof typeof TONES;
  variant?: "solid" | "soft";
  dot?: boolean;
  style?: CSSProperties;
}

/**
 * Status pill (day-count on a car photo, funnel-count, notification dot). Named
 * `DsBadge` to avoid clashing with shadcn's `Badge`; use whichever fits the screen.
 */
export function DsBadge({ children, tone = "neutral", variant = "solid", dot = false, style, ...rest }: DsBadgeProps) {
  const [bg, fg] = TONES[tone][variant];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        height: 22,
        padding: "0 9px",
        borderRadius: "var(--radius-pill)",
        background: bg,
        color: fg,
        fontFamily: "var(--font-sans)",
        fontSize: 11.5,
        fontWeight: 600,
        lineHeight: 1,
        whiteSpace: "nowrap",
        ...style,
      }}
      {...rest}
    >
      {dot && <span style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor" }} />}
      {children}
    </span>
  );
}
