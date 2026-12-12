import { useEffect, useRef, useState } from "react";
import { ScanEye, Sparkles } from "lucide-react";
import { UploadZone } from "./components/esit/UploadZone";
import { SplitWorkspace } from "./components/esit/SplitWorkspace";
import { PipelineProgress } from "./components/esit/PipelineProgress";
import { ColorBlindFilters } from "./components/esit/ColorBlindFilters";
import { AnalysisInsightsRow } from "./components/esit/AnalysisInsightsRow";
import {
  analyzeInput,
  validateInputFile,
  type AnalysisResult,
} from "./lib/vision";

export default function App() {
  const [stage, setStage] = useState(0);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const onFile = async (file: File) => {
    const validationError = validateInputFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    const isImage = file.type.startsWith("image/") || /\.(png|jpe?g|webp)$/i.test(file.name);
    const nextUrl = isImage ? URL.createObjectURL(file) : null;
    if (nextUrl) {
      objectUrlRef.current = nextUrl;
    }

    setError(null);
    setRunning(true);
    setResult(null);
    setHighlightedId(null);
    setImageUrl(nextUrl);
    setFileName(file.name);
    setStage(1);

    document.getElementById("workspace")?.scrollIntoView({ behavior: "smooth" });

    try {
      const preview = await analyzeInput(
        { fileName: file.name, hasImage: Boolean(nextUrl) },
        setStage,
        controller.signal,
      );
      setResult(preview);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setError("Önizleme hazırlanırken beklenmeyen bir hata oluştu.");
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <ColorBlindFilters />

      {/* Tek satırlı üst gezinme çubuğu */}
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
          <a
            href="/"
            className="flex items-center gap-2.5 font-display text-xl font-bold text-foreground whitespace-nowrap shrink-0"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ScanEye className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              Eşit<span className="text-primary">Dijital</span>
            </span>
          </a>

          <nav
            aria-label="Sayfa bölümleri"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground"
          >
            <a
              href="#yukleme"
              className="hover:text-foreground transition-colors whitespace-nowrap shrink-0"
            >
              Dosya Yükle
            </a>
            <a
              href="#workspace"
              className="hover:text-foreground transition-colors whitespace-nowrap shrink-0"
            >
              Karşılaştırma
            </a>
            <a
              href="#analiz-ozeti"
              className="hover:text-foreground transition-colors whitespace-nowrap shrink-0"
            >
              Analiz Özeti
            </a>
          </nav>

          <span className="rounded-full border px-3 py-1 font-mono text-xs text-muted-foreground whitespace-nowrap shrink-0">
            Demo modu · API anahtarı yok
          </span>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero ve Yükleme Alanı */}
        <section id="yukleme" className="grid-paper border-b">
          <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 lg:grid-cols-[1.15fr_1fr] lg:items-center">
            <div>
              <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-highlight px-3 py-1 text-xs font-semibold text-highlight-foreground">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Deuteranopia &amp; Protanopia için</span>
              </p>
              <h1 className="max-w-2xl text-3xl font-bold leading-tight text-balance md:text-5xl">
                Her öğrenci aynı ders notunu{" "}
                <span className="text-primary">aynı netlikte</span> görsün.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
                Ekran görüntüsünü veya PDF sayfasını yükle. Kırmızı-yeşil yüzünden
                okunamayan yazıları ve ayırt edilemeyen grafikleri bulup Okabe-Ito
                paleti, desenler ve yapay zekâ açıklamalarıyla yeniden çiziyoruz.
              </p>
            </div>
            <UploadZone
              onFile={(f) => void onFile(f)}
              disabled={running}
              errorMessage={error}
            />
          </div>
        </section>

        {/* Tek Ekranda Birleştirilmiş Çalışma Alanı + Analiz Kartları */}
        <section
          id="workspace"
          className="mx-auto max-w-7xl space-y-6 px-6 py-9"
        >
          {(running || result) && (
            <PipelineProgress stage={stage} done={!running && !!result} />
          )}

          <SplitWorkspace
            result={result}
            imageUrl={imageUrl}
            fileName={fileName}
            running={running}
            highlightedId={highlightedId}
          />

          <div id="analiz-ozeti" className="pt-2">
            <AnalysisInsightsRow
              result={result}
              running={running}
              highlightedId={highlightedId}
              onSelectTarget={setHighlightedId}
            />
          </div>
        </section>
      </main>

      <footer className="border-t bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5 text-xs text-muted-foreground">
          <span>
            Yalnızca renk körü güvenli Okabe-Ito paleti · min. 4.5:1 kontrast
          </span>
          <span className="flex items-center gap-1.5" aria-label="Okabe-Ito paleti">
            {[
              { cls: "bg-primary", name: "Mavi #0072B2" },
              { cls: "bg-accent", name: "Turuncu #E69F00" },
              { cls: "bg-sky", name: "Gök Mavisi #56B4E9" },
              { cls: "bg-highlight", name: "Sarı #F0E442" },
              { cls: "bg-ink", name: "Koyu Mürekkep #0F172A" },
            ].map((c) => (
              <span
                key={c.cls}
                title={c.name}
                className={`h-4 w-4 rounded ${c.cls}`}
              />
            ))}
          </span>
        </div>
      </footer>
    </div>
  );
}
