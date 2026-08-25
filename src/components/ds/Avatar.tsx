import type { CSSProperties, HTMLAttributes } from "react";

export interface DsAvatarProps extends HTMLAttributes<HTMLSpanElement> {
  name?: string;
  src?: string;
  size?: number;
  tone?: "primary" | "neutral" | "dark";
  style?: CSSProperties;
}

/** Circular initials/photo avatar (named `DsAvatar` to avoid clashing with shadcn's Avatar). */
export function DsAvatar({ name, src, size = 36, tone = "primary", style, ...rest }: DsAvatarProps) {
  const initials = (name || "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  const tones: Record<string, [string, string]> = {
    primary: ["var(--red-100)", "var(--red-600)"],
    neutral: ["var(--gray-200)", "var(--gray-700)"],
    dark: ["var(--gray-800)", "#fff"],
  };
  const [bg, fg] = tones[tone] ?? tones.primary;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        borderRadius: "50%",
        overflow: "hidden",
        background: src ? "transparent" : bg,
        color: fg,
        fontFamily: "var(--font-sans)",
        fontSize: size * 0.38,
        fontWeight: 700,
        flexShrink: 0,
        ...style,
      }}
      {...rest}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        initials
      )}
    </span>
  );
}
