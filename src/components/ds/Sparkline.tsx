export interface SparklineProps {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
}

/** Small trend line — the little green squiggle inside a stat card. Purely
 * illustrative of shape/direction, not meant to carry axis/tooltip detail. */
export function Sparkline({ data, width = 96, height = 30, color = "var(--color-success)" }: SparklineProps) {
  if (data.length < 2) return <div style={{ width, height }} />;

  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const stepX = width / (data.length - 1);

  const points = data.map((v, i) => {
    const x = i * stepX;
    const y = height - ((v - min) / range) * (height - 4) - 2;
    return [x, y] as const;
  });

  const linePath = points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L${width},${height} L0,${height} Z`;
  const [lastX, lastY] = points[points.length - 1];

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none">
      <path d={areaPath} fill={color} opacity={0.12} />
      <path d={linePath} stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={lastX} cy={lastY} r={2.5} fill={color} />
    </svg>
  );
}
