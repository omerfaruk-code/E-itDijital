import { useState } from "react";
import {
  Columns2,
  Download,
  Eye,
  EyeOff,
  Loader2,
  SlidersHorizontal,
  Wand2,
} from "lucide-react";
import { OKABE_ITO, type AnalysisResult } from "../../lib/vision";
import { AccessibleChartRenderer } from "./AccessibleChartRenderer";
import { DemoOriginal } from "./DemoOriginal";

type Sim = "deuteranopia" | "protanopia";
type ViewMode = "split" | "slider";

interface SplitWorkspaceProps {
  result: AnalysisResult | null;
  imageUrl: string | null;
  fileName: string | null;
  running: boolean;
  highlightedId: string | null;
}

export function SplitWorkspace({
  result,
  imageUrl,
  fileName,
  running,
  highlightedId,
}: SplitWorkspaceProps) {
  const [simOn, setSimOn] = useState(false);
  const [sim, setSim] = useState<Sim>("deuteranopia");
  const [showOverlays, setShowOverlays] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [sliderPos, setSliderPos] = useState(50);
  const [exporting, setExporting] = useState(false);

  const exportAccessiblePng = async () => {
    if (!imageUrl || !result) return;
    setExporting(true);
    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Görsel dışa aktarılamadı."));
        img.src = imageUrl;
      });

      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth || 1200;
      canvas.height = img.naturalHeight || 900;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      for (const f of result.typeA) {
        const x = (f.bbox.x / 100) * canvas.width;
        const y = (f.bbox.y / 100) * canvas.height;
        const w = (f.bbox.w / 100) * canvas.width;
        const h = Math.max((f.bbox.h / 100) * canvas.height, 34);

        ctx.fillStyle = OKABE_ITO.ink;
        ctx.strokeStyle = OKABE_ITO.yellow;
        ctx.lineWidth = Math.max(2, canvas.width * 0.0025);
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 8);
        ctx.fill();
        ctx.stroke();

        const fontSize = Math.max(14, Math.min(24, Math.round(h * 0.48)));
        ctx.font = `700 ${fontSize}px "IBM Plex Sans", sans-serif`;
        ctx.textBaseline = "middle";
        ctx.fillStyle = OKABE_ITO.yellow;
        ctx.fillText("▲", x + 12, y + h / 2);

        ctx.fillStyle = OKABE_ITO.white;
        ctx.fillText(f.text, x + 12 + fontSize * 1.15, y + h / 2, Math.max(40, w - 32));
      }

      const link = document.createElement("a");
      const safeName = (result.inputName || "esitdijital-cikti")
        .replace(/[^\w\-.]+/g, "-")
        .replace(/-+/g, "-");
      link.download = `erisilebilir-${safeName}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setExporting(false);
    }
  };

  if (!imageUrl && !running && !result) {
    return (
      <div className="grid gap-6 lg:grid-cols-2">
        {[
          {
            title: "Orijinal Girdi",
            desc: "Bir PNG, JPG veya PDF dosyası seçin",
          },
          {
            title: "Erişilebilir Çıktı",
            desc: "Okabe-Ito paleti ve desenlerle dönüşüm burada görünecek",
          },
        ].map((panel) => (
          <div
            key={panel.title}
            className="flex aspect-[4/3] flex-col items-center justify-center rounded-2xl border border-dashed bg-card p-6 text-center"
          >
            <p className="font-display text-lg font-semibold text-foreground">
              {panel.title}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{panel.desc}</p>
          </div>
        ))}
      </div>
    );
  }

  const renderOriginalNoteCanvas = () => {
    if (imageUrl) {
      return (
        <img
          src={imageUrl}
          alt={`Seçilen orijinal: ${result?.inputName ?? fileName ?? "Ders notu"}`}
          className="block w-full rounded-lg border border-border/60 bg-white object-contain"
          referrerPolicy="no-referrer"
        />
      );
    }
    if (result) {
      return <DemoOriginal result={result} />;
    }
    return (
      <div className="flex aspect-[4/3] items-center justify-center rounded-lg border border-dashed bg-muted/40 text-sm text-muted-foreground">
        Önizleme hazırlanıyor...
      </div>
    );
  };

  const renderAccessibleOverlays = () => {
    const baseMedia = imageUrl ? (
      <img
        src={imageUrl}
        alt={`Erişilebilir katman zemini: ${result?.inputName ?? fileName ?? "Ders notu"}`}
        className="block w-full rounded-lg border border-border/60 bg-white object-contain"
        referrerPolicy="no-referrer"
      />
    ) : result ? (
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-border/60 bg-[#FBF8F1] font-serif">
        <p className="absolute left-[6%] top-[7%] text-lg font-bold text-[#333] sm:text-xl">
          Hücre Organelleri — 3. Hafta
        </p>
        <p className="absolute left-[6%] top-[15%] text-xs text-[#555]">
          Ders notu · Biyoloji 101
        </p>
        <p className="absolute left-[6%] top-[40%] w-[85%] text-xs leading-relaxed text-[#444]">
          Hücre zarı seçici geçirgendir. Organeller zarla çevrili yapılardır ve
          her birinin kendine özgü görevi vardır.
        </p>
        <p className="absolute left-[6%] top-[65%] w-[85%] text-xs leading-relaxed text-[#444]">
          Hayvan ve bitki hücreleri arasındaki farklar sınavda sık sorulur.
        </p>
      </div>
    ) : null;

    return (
      <div className="relative overflow-hidden rounded-lg">
        {baseMedia}
        {showOverlays &&
          result?.typeA.map((f) => {
            const isHighlighted = highlightedId === f.id;
            return (
              <div
                key={f.id}
                className={`absolute flex items-center gap-2 rounded-md border-2 bg-ink px-2.5 py-1 text-xs font-bold text-ink-foreground shadow-md transition-transform sm:text-sm ${
                  isHighlighted
                    ? "z-20 scale-[1.02] border-sky ring-2 ring-highlight"
                    : "z-10 border-highlight"
                }`}
                style={{
                  left: `${f.bbox.x}%`,
                  top: `${f.bbox.y}%`,
                  width: `${f.bbox.w}%`,
                  minHeight: `${f.bbox.h}%`,
                  textShadow: "0 0 3px #0F172A, 0 0 6px #0F172A",
                }}
                title={`${f.text} (Önceki kontrast ${f.contrastBefore.toFixed(1)}:1 → Yeni ${f.contrastAfter.toFixed(1)}:1)`}
              >
                <span className="shrink-0 text-highlight" aria-hidden="true">
                  ▲
                </span>
                <span className="leading-snug">{f.text}</span>
              </div>
            );
          })}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Üst Çalışma Alanı Araç Çubuğu: Görünüm modu & dışa aktarma */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span className="font-medium text-foreground truncate max-w-[280px]">
            {result?.inputName ?? fileName ?? "Belge"}
          </span>
          {result?.mode === "demo" && (
            <span className="border-l pl-3 font-mono text-[11px] text-muted-foreground">
              Önizleme verisi
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-lg bg-muted p-0.5"
            role="group"
            aria-label="Karşılaştırma görünüm modu"
          >
            <button
              type="button"
              onClick={() => setViewMode("split")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === "split"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
              Yan Yana
            </button>
            <button
              type="button"
              disabled={!result}
              onClick={() => setViewMode("slider")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 ${
                viewMode === "slider"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Sürgülü Karşılaştır
            </button>
          </div>

          {result && imageUrl && (
            <button
              type="button"
              onClick={exportAccessiblePng}
              disabled={exporting}
              className="inline-flex items-center gap-1.5 rounded-lg border bg-card px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              {exporting ? "Hazırlanıyor..." : "Erişilebilir PNG İndir"}
            </button>
          )}
        </div>
      </div>

      {viewMode === "slider" && result ? (
        <section className="rounded-2xl border bg-card p-4 shadow-panel space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-muted-foreground">
              <strong className="text-foreground">Sol:</strong>{" "}
              {simOn ? `Simüle Orijinal (${sim})` : "Orijinal Girdi"} ·{" "}
              <strong className="text-primary">Sağ:</strong> Erişilebilir Çıktı (WCAG{" "}
              {result.wcagLevel})
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-foreground">
              <span>Karşılaştırma Konumu</span>
              <input
                type="range"
                min={5}
                max={95}
                value={sliderPos}
                onChange={(e) => setSliderPos(Number(e.target.value))}
                className="w-36 accent-primary"
                aria-label="Önce ve sonra karşılaştırma sürgüsü"
              />
              <span className="font-mono tabular-nums">{sliderPos}%</span>
            </label>
          </div>

          <div className="relative overflow-hidden rounded-xl border bg-muted/20">
            {/* Sağ katman: Erişilebilir Çıktı */}
            <div className="w-full">{renderAccessibleOverlays()}</div>

            {/* Sol katman: Orijinal (kırpılmış) */}
            <div
              className="pointer-events-none absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
            >
              <div
                className="h-full w-full"
                style={simOn ? { filter: `url(#sim-${sim})` } : undefined}
              >
                {renderOriginalNoteCanvas()}
              </div>
            </div>

            {/* Ayırıcı çizgi */}
            <div
              className="pointer-events-none absolute top-0 bottom-0 z-30 w-0.5 bg-highlight shadow-[0_0_0_1px_#0F172A]"
              style={{ left: `${sliderPos}%` }}
            />
          </div>

          {result.typeB.length > 0 && (
            <div className="grid gap-4 pt-2 lg:grid-cols-2">
              {result.typeB.map((c) => (
                <AccessibleChartRenderer
                  key={c.id}
                  chart={c}
                  highlighted={highlightedId === c.id}
                />
              ))}
            </div>
          )}
        </section>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2 items-stretch">
          {/* Sol Panel – Orijinal Girdi */}
          <section
            aria-labelledby="left-title"
            className="flex flex-col rounded-2xl border bg-card shadow-panel"
          >
            <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b p-4">
              <div className="min-w-0">
                <h2
                  id="left-title"
                  className="flex items-center gap-2 font-display text-lg font-semibold text-foreground"
                >
                  <Eye className="h-5 w-5 shrink-0" aria-hidden="true" />
                  Orijinal Girdi
                </h2>
                <p className="truncate text-xs text-muted-foreground">
                  {result?.inputName ?? fileName}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={simOn}
                onClick={() => setSimOn((prev) => !prev)}
                className={`inline-flex min-h-9 items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  simOn
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-card text-foreground hover:bg-muted"
                }`}
              >
                <span>Renk Körü Gözüyle Simüle Et</span>
                <span className="font-mono text-[11px] opacity-90">
                  {simOn ? "AÇIK" : "KAPALI"}
                </span>
              </button>
            </header>

            {simOn && (
              <div
                role="radiogroup"
                aria-label="Simülasyon tipi"
                className="flex flex-wrap items-center gap-2 border-b bg-muted/40 px-4 py-2.5"
              >
                <span className="text-xs text-muted-foreground">Simülasyon:</span>
                {(["deuteranopia", "protanopia"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="radio"
                    aria-checked={sim === t}
                    onClick={() => setSim(t)}
                    className={`rounded-md border px-3 py-1 text-xs font-medium capitalize transition-colors ${
                      sim === t
                        ? "border-primary bg-primary text-primary-foreground"
                        : "bg-card text-foreground hover:bg-muted"
                    }`}
                  >
                    {t === "deuteranopia"
                      ? "Deuteranopia (Yeşil Zayıflığı)"
                      : "Protanopia (Kırmızı Zayıflığı)"}
                  </button>
                ))}
              </div>
            )}

            <div
              className="flex-1 p-4"
              style={simOn ? { filter: `url(#sim-${sim})` } : undefined}
            >
              {renderOriginalNoteCanvas()}
            </div>
          </section>

          {/* Sağ Panel – Erişilebilir Çıktı */}
          <section
            aria-labelledby="right-title"
            className="flex flex-col rounded-2xl border-2 border-primary bg-card shadow-panel"
          >
            <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b p-4">
              <div className="min-w-0">
                <h2
                  id="right-title"
                  className="flex items-center gap-2 font-display text-lg font-semibold text-foreground"
                >
                  <Wand2 className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                  Erişilebilir Çıktı
                </h2>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {result
                    ? `${result.typeA.length} metin düzeltildi · ${result.typeB.length} grafik yeniden çizildi`
                    : "Önizleme tamamlandığında sonuçlar burada görünecek"}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {result && result.typeA.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowOverlays((prev) => !prev)}
                    className="inline-flex min-h-8 items-center gap-1.5 rounded-md border bg-card px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted whitespace-nowrap shrink-0"
                  >
                    {showOverlays ? (
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {showOverlays ? "Katmanı Gizle" : "Katmanı Göster"}
                  </button>
                )}
                {result && (
                  <span className="rounded-md bg-highlight px-2.5 py-1 font-mono text-xs font-bold text-highlight-foreground tabular-nums whitespace-nowrap shrink-0">
                    WCAG {result.wcagLevel} · {result.minContrastAfter.toFixed(1)}:1
                  </span>
                )}
              </div>
            </header>

            <div className="flex-1 space-y-4 p-4">
              {running ? (
                <div className="flex aspect-[4/3] flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-muted/20 p-6 text-center">
                  <Loader2
                    className="h-7 w-7 animate-spin text-primary"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-display text-sm font-semibold text-foreground">
                      Arayüz önizlemesi hazırlanıyor
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Kırmızı-yeşil sorunlu alanlar ve Okabe-Ito grafik düzeni oluşturuluyor...
                    </p>
                  </div>
                </div>
              ) : result ? (
                <>
                  {result.typeA.length > 0 && renderAccessibleOverlays()}

                  {result.typeB.map((c) => (
                    <AccessibleChartRenderer
                      key={c.id}
                      chart={c}
                      highlighted={highlightedId === c.id}
                    />
                  ))}

                  {result.typeA.length > 0 && (
                    <ul
                      className="space-y-2 text-xs"
                      aria-label="Kontrast iyileştirme raporu"
                    >
                      {result.typeA.map((f) => (
                        <li
                          key={f.id}
                          className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg border p-2.5 transition-colors ${
                            highlightedId === f.id
                              ? "border-primary bg-primary/5"
                              : "border-transparent bg-muted"
                          }`}
                        >
                          <span className="min-w-0 truncate font-medium text-foreground">
                            Tip A · “{f.text}”
                          </span>
                          <span className="font-mono font-semibold text-foreground tabular-nums whitespace-nowrap">
                            {f.contrastBefore.toFixed(1)}:1 →{" "}
                            {f.contrastAfter.toFixed(1)}:1
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center rounded-xl border border-dashed bg-muted/20 p-6 text-center text-sm text-muted-foreground">
                  Önizleme için bir dosya seçin.
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
