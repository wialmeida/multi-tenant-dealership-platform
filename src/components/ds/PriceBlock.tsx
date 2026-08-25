import type { CSSProperties, ReactNode } from "react";

export interface PriceBlockProps {
  label?: string;
  price: ReactNode;
  discount?: ReactNode;
  cost?: ReactNode;
  profit?: ReactNode;
  footer?: boolean;
  style?: CSSProperties;
}

/**
 * The signature green "minimum sale price" block. Label + big price, an optional
 * discount pill, and an optional admin cost/profit footer row (hidden for the
 * `vendedor` role at the call site).
 */
export function PriceBlock({
  label = "Mínimo à vista",
  price,
  discount,
  cost,
  profit,
  footer = true,
  style,
}: PriceBlockProps) {
  return (
    <div
      style={{
        background: "var(--color-success-deep)",
        color: "#fff",
        borderRadius: "var(--radius-md)",
        overflow: "hidden",
        ...style,
      }}
    >
      <div style={{ padding: "10px 12px 12px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              opacity: 0.85,
            }}
          >
            {label}
          </span>
          {discount && (
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                background: "rgba(255,255,255,.2)",
                borderRadius: "var(--radius-pill)",
                padding: "2px 8px",
              }}
            >
              −{discount}
            </span>
          )}
        </div>
        <div
          style={{
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: "-0.01em",
            fontVariantNumeric: "tabular-nums",
            marginTop: 4,
          }}
        >
          {price}
        </div>
      </div>
      {footer && (cost || profit) && (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "8px 12px",
            background: "rgba(0,0,0,.14)",
            fontSize: 12,
          }}
        >
          {cost && <span style={{ opacity: 0.9 }}>Custo {cost}</span>}
          {profit && <span style={{ fontWeight: 700 }}>Lucro {profit}</span>}
        </div>
      )}
    </div>
  );
}
