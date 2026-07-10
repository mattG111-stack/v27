import type { MonthlySales } from "@/lib/db";

/**
 * Monthly sales chart — pure SVG, rendered on the server, no libraries.
 * X axis: last 12 months. Y axis: dollars. Blue bars = income (sold for),
 * green bars = profit.
 */
export default function SalesChart({ data }: { data: MonthlySales[] }) {
  const W = 760;
  const H = 280;
  const PAD_L = 64;
  const PAD_B = 34;
  const PAD_T = 16;
  const plotW = W - PAD_L - 12;
  const plotH = H - PAD_T - PAD_B;

  const maxVal = Math.max(1, ...data.map((d) => Math.max(d.income, d.profit)));
  // Round the axis top up to a tidy number.
  const pow = Math.pow(10, Math.max(0, String(Math.ceil(maxVal)).length - 1));
  const top = Math.ceil(maxVal / pow) * pow;

  const y = (v: number) => PAD_T + plotH - (v / top) * plotH;
  const slot = plotW / data.length;
  const barW = Math.min(16, slot * 0.28);

  const fmt = (n: number) =>
    n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${Math.round(n)}`;

  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
    v: top * f,
    yy: y(top * f),
  }));

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="Monthly income and profit chart"
      className="w-full h-auto"
    >
      {/* gridlines + y labels */}
      {gridLines.map((g) => (
        <g key={g.v}>
          <line
            x1={PAD_L}
            x2={W - 12}
            y1={g.yy}
            y2={g.yy}
            stroke="#ECEFF3"
            strokeWidth={1}
          />
          <text
            x={PAD_L - 8}
            y={g.yy + 4}
            textAnchor="end"
            fontSize={11}
            fill="#8593A0"
            fontFamily="inherit"
          >
            {fmt(g.v)}
          </text>
        </g>
      ))}

      {/* bars */}
      {data.map((d, i) => {
        const cx = PAD_L + slot * i + slot / 2;
        return (
          <g key={d.month}>
            <rect
              x={cx - barW - 1.5}
              y={y(d.income)}
              width={barW}
              height={Math.max(0, PAD_T + plotH - y(d.income))}
              rx={3}
              fill="#1A5BE8"
            />
            <rect
              x={cx + 1.5}
              y={y(Math.max(0, d.profit))}
              width={barW}
              height={Math.max(0, PAD_T + plotH - y(Math.max(0, d.profit)))}
              rx={3}
              fill="#16A34A"
            />
            <text
              x={cx}
              y={H - 14}
              textAnchor="middle"
              fontSize={11}
              fill="#6A7787"
              fontFamily="inherit"
            >
              {d.label}
            </text>
          </g>
        );
      })}

      {/* axes */}
      <line
        x1={PAD_L}
        x2={W - 12}
        y1={PAD_T + plotH}
        y2={PAD_T + plotH}
        stroke="#C7CFD6"
        strokeWidth={1.5}
      />
      <line
        x1={PAD_L}
        x2={PAD_L}
        y1={PAD_T}
        y2={PAD_T + plotH}
        stroke="#C7CFD6"
        strokeWidth={1.5}
      />
    </svg>
  );
}
