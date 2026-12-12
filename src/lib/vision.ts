import { computeContrastRatio } from "./contrast";

/**
 * Aşama 1 – Arayüz veri sözleşmesi ve saf ön yüz önizleme akışı.
 * Backend eklendiğinde analyzeInput() gerçek servis yanıtını bu AnalysisResult
 * şemasına uyarlayarak döndürecektir.
 */

export const OKABE_ITO = {
  blue: "#0072B2",
  orange: "#E69F00",
  sky: "#56B4E9",
  yellow: "#F0E442",
  bluishGreen: "#009E73",
  ink: "#0F172A",
  slate: "#1E293B",
  white: "#FFFFFF",
} as const;

export const SERIES_PALETTE = [
  OKABE_ITO.blue,
  OKABE_ITO.orange,
  OKABE_ITO.sky,
  OKABE_ITO.ink,
];

export const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

/** Yüzde cinsinden (0–100) sınır kutusu, girdinin boyutundan bağımsız. */
export interface BBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface TypeAFinding {
  id: string;
  text: string;
  bbox: BBox;
  originalFg: string;
  originalBg: string;
  contrastBefore: number;
  contrastAfter: number;
  reason?: string;
}

export interface ChartSeries {
  name: string;
  values: number[];
}

export interface TypeBFinding {
  id: string;
  kind: "bar" | "line" | "pie";
  title: string;
  xLabel: string;
  yLabel: string;
  unit: string;
  categories: string[];
  series: ChartSeries[];
}

export interface DetectedIssue {
  id: string;
  title: string;
  detail: string;
  category: "text" | "chart" | "contrast";
  severity: "yüksek" | "orta";
  targetId?: string;
}

export interface ExtractedValueRow {
  label: string;
  series: string;
  value: string;
  unit: string;
  note?: string;
}

export interface AnalysisResult {
  inputName: string;
  mode: "demo" | "live";
  typeA: TypeAFinding[];
  typeB: TypeBFinding[];
  detectedIssues: DetectedIssue[];
  chartExplanation: string;
  extractedValues: ExtractedValueRow[];
  minContrastAfter: number;
  wcagLevel: "AAA" | "AA";
}

export const PIPELINE_STAGES = [
  {
    id: 1,
    title: "Algılama",
    detail: "Vision + OCR ile kırmızı-yeşil izolüminant metin ve grafik serileri aranıyor",
  },
  {
    id: 2,
    title: "Yeniden oluşturma",
    detail: "Yüksek kontrastlı katmanlar, Okabe-Ito paleti ve desenli grafikler üretiliyor",
  },
  {
    id: 3,
    title: "Karşılaştırma ve rapor",
    detail: "İki panelli görünüm, sorun listesi, açıklama ve değer tablosu hazırlanıyor",
  },
] as const;

export const OVERLAY_CONTRAST_RATIO =
  computeContrastRatio(OKABE_ITO.white, OKABE_ITO.ink) ?? 17.85;

export function validateInputFile(file: File): string | null {
  if (file.size > MAX_FILE_BYTES) {
    return `Dosya boyutu 10 MB sınırını aşıyor (${(file.size / (1024 * 1024)).toFixed(1)} MB). Lütfen daha küçük bir dosya seçin.`;
  }
  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  const isImage =
    file.type === "image/png" ||
    file.type === "image/jpeg" ||
    file.type === "image/webp" ||
    /\.(png|jpe?g|webp)$/i.test(file.name);
  if (!isPdf && !isImage) {
    return "Desteklenmeyen dosya türü. Lütfen PNG, JPG veya PDF dosyası yükleyin.";
  }
  return null;
}

const PREVIEW_TYPE_A: TypeAFinding[] = [
  {
    id: "a1",
    text: "Mitokondri: hücrenin enerji santrali (ATP üretimi)",
    bbox: { x: 6, y: 24, w: 88, h: 12 },
    originalFg: "#3BA55C",
    originalBg: "#C0392B",
    contrastBefore: computeContrastRatio("#3BA55C", "#C0392B") ?? 1.1,
    contrastAfter: OVERLAY_CONTRAST_RATIO,
    reason: "Kırmızı zemin üzerinde yeşil metin (Deuteranopia çakışması)",
  },
  {
    id: "a2",
    text: "Sınavda çıkar: Ribozom → protein sentezi",
    bbox: { x: 6, y: 52, w: 66, h: 10 },
    originalFg: "#2ECC71",
    originalBg: "#D9534F",
    contrastBefore: computeContrastRatio("#2ECC71", "#D9534F") ?? 1.3,
    contrastAfter: OVERLAY_CONTRAST_RATIO,
    reason: "Düşük parlaklık farkı nedeniyle okunabilirlik kaybı",
  },
  {
    id: "a3",
    text: "Dikkat: Bitki hücresinde kloroplast bulunur",
    bbox: { x: 6, y: 76, w: 76, h: 10 },
    originalFg: "#27AE60",
    originalBg: "#E74C3C",
    contrastBefore: computeContrastRatio("#27AE60", "#E74C3C") ?? 1.2,
    contrastAfter: OVERLAY_CONTRAST_RATIO,
    reason: "İzolüminant kırmızı-yeşil vurgu kutusu",
  },
];

const PREVIEW_TYPE_B: TypeBFinding[] = [
  {
    id: "b1",
    kind: "bar",
    title: "Yıllık Enflasyon Karşılaştırması (2021–2025)",
    xLabel: "Yıl",
    yLabel: "Yıllık değişim",
    unit: "%",
    categories: ["2021", "2022", "2023", "2024", "2025"],
    series: [
      { name: "TÜFE", values: [36.1, 64.3, 64.8, 44.4, 31.2] },
      { name: "ÜFE", values: [79.9, 97.7, 44.2, 28.5, 24.1] },
    ],
  },
];

const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = window.setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });

/**
 * Şu anlık saf arayüz önizleme modunda çalışır (backend bağlantısı yok).
 * Gerçek backend bağlandığında burası API isteği atıp AnalysisResult döndürecektir.
 */
export async function analyzeInput(
  input: { fileName: string; hasImage: boolean },
  onStage: (stage: number) => void,
  signal?: AbortSignal,
): Promise<AnalysisResult> {
  for (const s of PIPELINE_STAGES) {
    onStage(s.id);
    await wait(520, signal);
  }

  return {
    inputName: input.fileName,
    mode: "demo",
    typeA: PREVIEW_TYPE_A,
    typeB: PREVIEW_TYPE_B,
    detectedIssues: [
      {
        id: "iss-1",
        title: "Kırmızı zemin üzerinde yeşil metin vurguları",
        detail:
          "3 önemli tanım kutusu kırmızı-yeşil izolüminant renklerle yazılmış (kontrast 1.1:1 – 1.3:1). Koyu mürekkep zemin ve yüksek kontrastlı sarı kenarlıkla yeniden oluşturuldu.",
        category: "text",
        severity: "yüksek",
        targetId: "a1",
      },
      {
        id: "iss-2",
        title: "Sınav uyarısı ve tanım rozetinde düşük kontrast",
        detail:
          "Deuteranopia ve Protanopia altında gövde metniyle birleşen vurgu kutuları ▲ işaretiyle ayrıştırıldı.",
        category: "contrast",
        severity: "yüksek",
        targetId: "a2",
      },
      {
        id: "iss-3",
        title: "Grafik serileri yalnızca kırmızı-yeşil ile ayrılmış",
        detail:
          "TÜFE ve ÜFE sütunları yalnızca renge dayalıydı; Okabe-Ito mavi/turuncu paleti, çapraz tarama deseni ve doğrudan etiketlerle yeniden çizildi.",
        category: "chart",
        severity: "orta",
        targetId: "b1",
      },
    ],
    chartExplanation:
      "Arayüz Önizleme Özeti: Seçilen örnekte üç kritik ders tanımı kırmızı-yeşil zemin nedeniyle okunamaz durumdadır. Grafik bölümünde ise ÜFE 2022 yılında %97,7 ile zirveye ulaşmış, 2023 sonrasında %24,1 seviyesine gerilemiştir. Tüm bileşenler Okabe-Ito paleti, desenler ve yüksek kontrastlı katmanlarla erişilebilir hale getirildi.\n\nNot: Şu an ön yüz önizleme modundasınız; backend bağlandığında yüklenen dosyanın gerçek analizi burada görünecektir.",
    extractedValues: [
      { label: "2021", series: "TÜFE", value: "36.1", unit: "%" },
      { label: "2021", series: "ÜFE", value: "79.9", unit: "%" },
      { label: "2022", series: "TÜFE", value: "64.3", unit: "%" },
      { label: "2022", series: "ÜFE", value: "97.7", unit: "%", note: "Zirve" },
      { label: "2023", series: "TÜFE", value: "64.8", unit: "%" },
      { label: "2023", series: "ÜFE", value: "44.2", unit: "%" },
      { label: "2024", series: "TÜFE", value: "44.4", unit: "%" },
      { label: "2024", series: "ÜFE", value: "28.5", unit: "%" },
      { label: "2025", series: "TÜFE", value: "31.2", unit: "%" },
      { label: "2025", series: "ÜFE", value: "24.1", unit: "%" },
    ],
    minContrastAfter: OVERLAY_CONTRAST_RATIO,
    wcagLevel: "AAA",
  };
}
