import type { CSSProperties } from "react";

export interface ProgressBarProps {
  value?: number;
  color?: string;
  track?: string;
  height?: number;
  style?: CSSProperties;
}

/** Thin rounded progress track — goal ("Meta") completion. */
export function ProgressBar({
  value = 0,
  color = "var(--color-primary)",
  track = "var(--gray-200)",
  height = 10,
  style,
}: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div
      style={{
        width: "100%",
        height,
        background: track,
        borderRadius: "var(--radius-pill)",
        overflow: "hidden",
        ...style,
      }}
    >
      <div
        style={{
          width: `${pct}%`,
          height: "100%",
          background: color,
          borderRadius: "var(--radius-pill)",
          transition: "width var(--dur-slow) var(--ease-out)",
        }}
      />
    </div>
  );
}
