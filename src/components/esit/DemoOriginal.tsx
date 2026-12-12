import type { AnalysisResult } from "../../lib/vision";

/**
 * Arayüz önizleme modunda "Orijinal Girdi" panelini (sorunlu kırmızı-yeşil
 * ders notu ve grafiği) çizer. Gerçek görsel yüklendiğinde yerine görsel gösterilir.
 */
export function DemoOriginal({ result }: { result: AnalysisResult }) {
  const hasText = result.typeA.length > 0;
  const bar = result.typeB.find((c) => c.kind === "bar");

  if (!hasText && bar) {
    return <ChartOriginal bar={bar} />;
  }

  return (
    <div className="space-y-4">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-border/60 bg-[#FBF8F1] font-serif">
        <p className="absolute left-[6%] top-[7%] text-lg font-bold text-[#333] sm:text-xl">
          Hücre Organelleri — 3. Hafta
        </p>
        <p className="absolute left-[6%] top-[15%] text-xs text-[#555]">
          Ders notu · Biyoloji 101
        </p>
        {result.typeA.map((f) => (
          <div
            key={f.id}
            className="absolute flex items-center rounded px-3 text-xs font-semibold sm:text-sm"
            style={{
              left: `${f.bbox.x}%`,
              top: `${f.bbox.y}%`,
              width: `${f.bbox.w}%`,
              minHeight: `${f.bbox.h}%`,
              background: f.originalBg,
              color: f.originalFg,
            }}
          >
            {f.text}
          </div>
        ))}
        <p className="absolute left-[6%] top-[40%] w-[85%] text-xs leading-relaxed text-[#444]">
          Hücre zarı seçici geçirgendir. Organeller zarla çevrili yapılardır ve
          her birinin kendine özgü görevi vardır.
        </p>
        <p className="absolute left-[6%] top-[65%] w-[85%] text-xs leading-relaxed text-[#444]">
          Hayvan ve bitki hücreleri arasındaki farklar sınavda sık sorulur.
        </p>
      </div>

      {bar && <ChartOriginal bar={bar} />}
    </div>
  );
}

function ChartOriginal({
  bar,
}: {
  bar: AnalysisResult["typeB"][number];
}) {
  const max = Math.max(1, ...bar.series.flatMap((s) => s.values));
  const colors = ["#D62828", "#2A9D3F"];

  return (
    <div className="rounded-lg border border-border/60 bg-white p-4 text-[#333]">
      <p className="text-center text-sm font-bold">{bar.title}</p>
      <svg
        viewBox="0 0 400 240"
        className="mt-2 w-full"
        role="img"
        aria-label="Orijinal kırmızı-yeşil sütun grafiği"
      >
        <line x1="30" y1="210" x2="390" y2="210" stroke="#999" />
        {bar.categories.map((c, i) => (
          <g key={c}>
            {bar.series.map((s, j) => {
              const v = s.values[i] ?? 0;
              const h = (v / max) * 180;
              return (
                <rect
                  key={s.name}
                  x={40 + i * 70 + j * 24}
                  y={210 - h}
                  width="22"
                  height={h}
                  fill={colors[j % colors.length]}
                />
              );
            })}
            <text
              x={64 + i * 70}
              y="226"
              fontSize="10"
              textAnchor="middle"
              fill="#666"
            >
              {c}
            </text>
          </g>
        ))}
      </svg>
      <div className="mt-1 flex justify-center gap-4 text-[10px]">
        {bar.series.map((s, j) => (
          <span key={s.name} className="flex items-center gap-1">
            <span
              className="h-2 w-2"
              style={{ background: colors[j % colors.length] }}
            />
            {s.name}
          </span>
        ))}
      </div>
    </div>
  );
}
