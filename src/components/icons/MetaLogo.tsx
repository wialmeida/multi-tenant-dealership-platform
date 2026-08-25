export function MetaLogo({ size = 18 }: { size?: number }) {
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-full font-black text-white"
      style={{
        width: size,
        height: size,
        background: "linear-gradient(135deg, #0064E0, #0081FB)",
        fontSize: size * 0.62,
        lineHeight: 1,
      }}
    >
      ∞
    </span>
  );
}
