import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { OKABE_ITO, SERIES_PALETTE, type TypeBFinding } from "../../lib/vision";

const DASHES = ["0", "8 5", "2 4", "12 4 2 4"];
const SHAPES = ["circle", "square", "triangle", "diamond"] as const;

function PatternDefs({ id }: { id: string }) {
  return (
    <svg aria-hidden="true" width="0" height="0" className="pointer-events-none absolute h-0 w-0">
      <defs>
        <pattern id={`${id}-p0`} width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill={SERIES_PALETTE[0]} />
        </pattern>
        <pattern
          id={`${id}-p1`}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="8" height="8" fill={SERIES_PALETTE[1]} />
          <line x1="0" y1="0" x2="0" y2="8" stroke={OKABE_ITO.ink} strokeWidth="3" />
        </pattern>
        <pattern id={`${id}-p2`} width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill={SERIES_PALETTE[2]} />
          <circle cx="4" cy="4" r="1.6" fill={OKABE_ITO.ink} />
        </pattern>
        <pattern id={`${id}-p3`} width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill={OKABE_ITO.white} />
          <path d="M0 4h8M4 0v8" stroke={OKABE_ITO.ink} strokeWidth="1.5" />
        </pattern>
      </defs>
    </svg>
  );
}

function Marker({
  cx,
  cy,
  shape,
  color,
}: {
  cx: number | undefined;
  cy: number | undefined;
  shape: (typeof SHAPES)[number];
  color: string;
}) {
  if (cx === undefined || cy === undefined) return null;
  const s = 6;
  const common = { fill: color, stroke: OKABE_ITO.white, strokeWidth: 1.5 };
  if (shape === "square") {
    return <rect x={cx - s} y={cy - s} width={s * 2} height={s * 2} {...common} />;
  }
  if (shape === "triangle") {
    return (
      <polygon
        points={`${cx},${cy - s - 1} ${cx + s + 1},${cy + s} ${cx - s - 1},${cy + s}`}
        {...common}
      />
    );
  }
  if (shape === "diamond") {
    return (
      <polygon
        points={`${cx},${cy - s - 1} ${cx + s + 1},${cy} ${cx},${cy + s + 1} ${cx - s - 1},${cy}`}
        {...common}
      />
    );
  }
  return <circle cx={cx} cy={cy} r={s} {...common} />;
}

const PATTERN_NAMES = ["düz dolgu", "çapraz tarama", "noktalı", "kareli"];
const LINE_NAMES = [
  "düz çizgi · daire",
  "kesikli · kare",
  "noktalı · üçgen",
  "noktalı-kesikli · elmas",
];

export function AccessibleChartRenderer({
  chart,
  highlighted,
}: {
  chart: TypeBFinding;
  highlighted?: boolean;
}) {
  const data = chart.categories.map((c, i) => {
    const row: Record<string, string | number> = { category: c };
    chart.series.forEach((s) => {
      row[s.name] = s.values[i] ?? 0;
    });
    return row;
  });

  const pieData =
    chart.kind === "pie"
      ? chart.categories.map((c, i) => ({
          name: c,
          value: chart.series[0]?.values[i] ?? 0,
        }))
      : [];

  const fmt = (v: unknown) => `${String(v)}${chart.unit}`;
  const last = data.length - 1;

  return (
    <figure
      className={`rounded-xl border bg-card p-4 transition-shadow ${
        highlighted ? "ring-2 ring-highlight" : ""
      }`}
    >
      <figcaption className="mb-1 font-display text-base font-semibold text-foreground">
        {chart.title}
      </figcaption>
      <p className="mb-3 text-xs text-muted-foreground">
        {chart.kind === "pie"
          ? chart.categories
              .map(
                (cat, i) => `${cat}: ${PATTERN_NAMES[i % PATTERN_NAMES.length]}`,
              )
              .join(" · ")
          : chart.series
              .map(
                (s, i) =>
                  `${s.name}: ${
                    chart.kind === "line"
                      ? LINE_NAMES[i % LINE_NAMES.length]
                      : PATTERN_NAMES[i % PATTERN_NAMES.length]
                  }`,
              )
              .join(" · ")}
      </p>
      <PatternDefs id={chart.id} />
      <div className="h-64 w-full">
        <ResponsiveContainer>
          {chart.kind === "line" ? (
            <LineChart data={data} margin={{ top: 16, right: 64, left: 0, bottom: 4 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis dataKey="category" tick={{ fill: OKABE_ITO.ink, fontSize: 12 }} />
              <YAxis tick={{ fill: OKABE_ITO.ink, fontSize: 12 }} tickFormatter={fmt} />
              <Tooltip formatter={fmt} />
              {chart.series.map((s, i) => {
                const color =
                  SERIES_PALETTE[i % SERIES_PALETTE.length] ?? OKABE_ITO.blue;
                const shape = SHAPES[i % SHAPES.length] ?? "circle";
                return (
                  <Line
                    key={s.name}
                    dataKey={s.name}
                    stroke={color}
                    strokeWidth={3}
                    strokeDasharray={DASHES[i % DASHES.length]}
                    isAnimationActive={false}
                    dot={(p: { cx?: number; cy?: number; index?: number }) => (
                      <Marker
                        key={`${s.name}-${p.index ?? 0}`}
                        cx={p.cx}
                        cy={p.cy}
                        shape={shape}
                        color={color}
                      />
                    )}
                  >
                    <LabelList
                      dataKey={s.name}
                      content={(p) => {
                        const { x, y, index } = p as {
                          x?: number;
                          y?: number;
                          index?: number;
                        };
                        if (index !== last || x === undefined || y === undefined) {
                          return null;
                        }
                        return (
                          <text
                            x={Number(x) + 10}
                            y={Number(y) + 4}
                            fill={OKABE_ITO.ink}
                            fontSize={12}
                            fontWeight={700}
                          >
                            {s.name}
                          </text>
                        );
                      }}
                    />
                  </Line>
                );
              })}
            </LineChart>
          ) : chart.kind === "pie" ? (
            <PieChart>
              <Tooltip formatter={fmt} />
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={84}
                isAnimationActive={false}
                stroke={OKABE_ITO.ink}
                strokeWidth={1.5}
                label={({ name, value }) => `${name}: ${value}${chart.unit}`}
              >
                {pieData.map((entry, idx) => (
                  <Cell
                    key={entry.name}
                    fill={`url(#${chart.id}-p${idx % 4})`}
                  />
                ))}
              </Pie>
            </PieChart>
          ) : (
            <BarChart data={data} margin={{ top: 22, right: 8, left: 0, bottom: 4 }}>
              <CartesianGrid
                stroke="var(--border)"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis dataKey="category" tick={{ fill: OKABE_ITO.ink, fontSize: 12 }} />
              <YAxis tick={{ fill: OKABE_ITO.ink, fontSize: 12 }} tickFormatter={fmt} />
              <Tooltip formatter={fmt} cursor={{ fill: "var(--muted)" }} />
              {chart.series.map((s, i) => (
                <Bar
                  key={s.name}
                  dataKey={s.name}
                  fill={`url(#${chart.id}-p${i % 4})`}
                  stroke={OKABE_ITO.ink}
                  strokeWidth={1}
                  isAnimationActive={false}
                >
                  <LabelList
                    dataKey={s.name}
                    position="top"
                    fill={OKABE_ITO.ink}
                    fontSize={10}
                    fontWeight={600}
                    formatter={(v: unknown) => `${s.name} ${String(v)}`}
                  />
                </Bar>
              ))}
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
      <p className="mt-2 text-xs text-muted-foreground tabular-nums">
        {chart.kind === "pie"
          ? `Dilim birimi: ${chart.unit || "%"}`
          : `X: ${chart.xLabel} · Y: ${chart.yLabel}${chart.unit ? ` (${chart.unit})` : ""}`}
      </p>
    </figure>
  );
}
