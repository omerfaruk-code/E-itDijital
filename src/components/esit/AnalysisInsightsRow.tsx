import { useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  FileSpreadsheet,
  Scale,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { AnalysisResult } from "../../lib/vision";

interface AnalysisInsightsRowProps {
  result: AnalysisResult | null;
  running: boolean;
  highlightedId: string | null;
  onSelectTarget: (targetId: string | null) => void;
}

export function AnalysisInsightsRow({
  result,
  running,
  highlightedId,
  onSelectTarget,
}: AnalysisInsightsRowProps) {
  const [speaking, setSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);

  const toggleSpeech = () => {
    if (!result?.chartExplanation || typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(result.chartExplanation);
    utterance.lang = "tr-TR";
    utterance.rate = 0.98;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const copyExplanation = async () => {
    if (!result?.chartExplanation) return;
    try {
      await navigator.clipboard.writeText(result.chartExplanation);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const downloadCsv = () => {
    if (!result || result.extractedValues.length === 0) return;
    const header = ["Etiket", "Seri / Alan", "Değer", "Birim", "Not"];
    const rows = result.extractedValues.map((r) => [
      r.label,
      r.series,
      r.value,
      r.unit,
      r.note ?? "",
    ]);
    const csvContent = [header, ...rows]
      .map((line) =>
        line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "okunan-degerler.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      aria-label="Yapay zekâ analiz detayları"
      className="grid gap-5 lg:grid-cols-3"
    >
      {/* Kart 1: Tespit edilen sorunlar */}
      <article className="flex flex-col rounded-2xl border bg-card p-5 shadow-panel">
        <header className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 font-display text-base font-semibold text-foreground">
            <AlertTriangle
              className="h-4.5 w-4.5 shrink-0 text-accent"
              aria-hidden="true"
            />
            Tespit edilen sorunlar
          </h3>
          {result && (
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {result.detectedIssues.length} bulgu
            </span>
          )}
        </header>

        <div className="mt-3 flex-1 text-sm">
          {running ? (
            <p className="text-muted-foreground">
              Kırmızı-yeşil renk çakışmaları ve düşük kontrastlı alanlar taranıyor...
            </p>
          ) : !result ? (
            <p className="text-muted-foreground">
              Analiz sonrası burada listelenecek.
            </p>
          ) : result.detectedIssues.length === 0 ? (
            <p className="text-muted-foreground">
              Bu sayfada kritik kırmızı-yeşil renk körlüğü veya kontrast sorunu tespit edilmedi.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {result.detectedIssues.map((issue) => {
                const isSelected = Boolean(
                  issue.targetId && highlightedId === issue.targetId,
                );
                return (
                  <li key={issue.id}>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectTarget(
                          issue.targetId
                            ? isSelected
                              ? null
                              : issue.targetId
                            : null,
                        )
                      }
                      className={`w-full rounded-lg border p-3 text-left transition-colors ${
                        isSelected
                          ? "border-primary bg-primary/5"
                          : "border-border/80 bg-muted/40 hover:bg-muted/70"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-foreground">
                          {issue.title}
                        </span>
                        <span className="font-mono text-[11px] font-medium text-muted-foreground shrink-0">
                          {issue.severity === "yüksek" ? "▲ Yüksek" : "● Orta"}
                        </span>
                      </div>
                      {issue.detail && (
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          {issue.detail}
                        </p>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </article>

      {/* Kart 2: Grafik açıklaması */}
      <article className="flex flex-col rounded-2xl border bg-card p-5 shadow-panel">
        <header className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 font-display text-base font-semibold text-foreground">
            <Sparkles
              className="h-4.5 w-4.5 shrink-0 text-bluish-green"
              aria-hidden="true"
            />
            Grafik açıklaması
          </h3>
          {result && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleSpeech}
                className="inline-flex items-center gap-1 rounded-md border bg-card px-2 py-1 text-xs font-medium text-foreground hover:bg-muted whitespace-nowrap shrink-0"
                title={speaking ? "Sesli okumayı durdur" : "Açıklamayı sesli dinle"}
              >
                {speaking ? (
                  <VolumeX className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                )}
                {speaking ? "Durdur" : "Dinle"}
              </button>
              <button
                type="button"
                onClick={copyExplanation}
                className="inline-flex items-center gap-1 rounded-md border bg-card px-2 py-1 text-xs font-medium text-foreground hover:bg-muted whitespace-nowrap shrink-0"
                title="Açıklamayı panoya kopyala"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-bluish-green" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {copied ? "Kopyalandı" : "Kopyala"}
              </button>
            </div>
          )}
        </header>

        <div className="mt-3 flex-1 text-sm leading-relaxed">
          {running ? (
            <p className="text-muted-foreground">
              Yapay zekâ görseldeki eğilimleri ve temel kavramları özetliyor...
            </p>
          ) : !result ? (
            <p className="text-muted-foreground">
              Yapay zekâ açıklaması hazır olduğunda burada görünecek.
            </p>
          ) : (
            <p className="text-foreground/90 whitespace-pre-line">
              {result.chartExplanation}
            </p>
          )}
        </div>
      </article>

      {/* Kart 3: Okunan değerler */}
      <article className="flex flex-col rounded-2xl border bg-card p-5 shadow-panel">
        <header className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 font-display text-base font-semibold text-foreground">
            <Scale
              className="h-4.5 w-4.5 shrink-0 text-primary"
              aria-hidden="true"
            />
            Okunan değerler
          </h3>
          {result && result.extractedValues.length > 0 && (
            <button
              type="button"
              onClick={downloadCsv}
              className="inline-flex items-center gap-1 rounded-md border bg-card px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              CSV İndir
            </button>
          )}
        </header>

        <div className="mt-3 flex-1 text-sm">
          {running ? (
            <p className="text-muted-foreground">
              Sayısal değerler ve yapısal veriler tabloya aktarılıyor...
            </p>
          ) : !result ? (
            <p className="text-muted-foreground">
              Yapay zekânın okuduğu değerler burada tablo olarak görünecek.
            </p>
          ) : result.extractedValues.length === 0 ? (
            <p className="text-muted-foreground">
              Bu sayfada tabloya aktarılacak sayısal grafik veya veri serisi bulunamadı.
            </p>
          ) : (
            <div className="max-h-64 overflow-auto rounded-lg border">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="sticky top-0 bg-muted text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Etiket</th>
                    <th className="px-3 py-2 font-semibold">Seri / Alan</th>
                    <th className="px-3 py-2 text-right font-semibold">Değer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {result.extractedValues.map((row, idx) => (
                    <tr key={`${row.label}-${row.series}-${idx}`} className="hover:bg-muted/40">
                      <td className="px-3 py-2 font-medium text-foreground">
                        {row.label}
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">{row.series}</td>
                      <td className="px-3 py-2 text-right font-mono font-semibold text-foreground tabular-nums whitespace-nowrap">
                        {row.value}
                        {row.unit ? ` ${row.unit}` : ""}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </article>
    </section>
  );
}
