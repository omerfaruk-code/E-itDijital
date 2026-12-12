import fs from "node:fs";
import path from "node:path";
import PDFDocument from "pdfkit";

const ROOT = process.cwd();
const OUT_PUBLIC = path.join(ROOT, "public", "EsitDijital-Arayuz-Entegrasyon.pdf");
const OUT_ARTIFACT =
  "/.aistudio/artifacts/brain/9e01fe5b-cf3d-4327-ab3b-bffba8f19b28/EsitDijital-Arayuz-Entegrasyon.pdf";

const FONTS = {
  sans: "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
  sansBold: "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
  mono: "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
  monoBold: "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",
};

const COLORS = {
  primary: "#0072B2",
  orange: "#E69F00",
  sky: "#56B4E9",
  yellow: "#F0E442",
  green: "#009E73",
  ink: "#0F172A",
  slate: "#334155",
  muted: "#64748B",
  border: "#CBD5E1",
  surface: "#F8FAFC",
  white: "#FFFFFF",
};

const SOURCE_FILES = [
  "src/App.tsx",
  "src/lib/vision.ts",
  "src/lib/contrast.ts",
  "src/components/esit/UploadZone.tsx",
  "src/components/esit/PipelineProgress.tsx",
  "src/components/esit/SplitWorkspace.tsx",
  "src/components/esit/DemoOriginal.tsx",
  "src/components/esit/AccessibleChartRenderer.tsx",
  "src/components/esit/AnalysisInsightsRow.tsx",
  "src/components/esit/ColorBlindFilters.tsx",
  "src/index.css",
  "index.html",
  "package.json",
];

function wrapCodeLine(line: string, maxChars = 84): string[] {
  if (line.length <= maxChars) return [line];
  const chunks: string[] = [];
  let rest = line;
  while (rest.length > maxChars) {
    let cut = rest.lastIndexOf(" ", maxChars);
    if (cut < Math.floor(maxChars * 0.45)) cut = maxChars;
    chunks.push(rest.slice(0, cut));
    rest = "    " + rest.slice(cut).trimStart();
  }
  if (rest.length > 0) chunks.push(rest);
  return chunks;
}

function drawPageChrome(doc: PDFKit.PDFDocument, pageNum: number) {
  const w = doc.page.width;
  const h = doc.page.height;
  const prevBottom = doc.page.margins.bottom;
  doc.save();
  doc.page.margins.bottom = 0;
  doc.rect(0, 0, w, 4).fill(COLORS.primary);
  doc
    .moveTo(46, h - 38)
    .lineTo(w - 46, h - 38)
    .lineWidth(0.5)
    .strokeColor(COLORS.border)
    .stroke();
  doc
    .font("Sans")
    .fontSize(8)
    .fillColor(COLORS.muted)
    .text(
      "EşitDijital • Birleştirilmiş Arayüz ve Backend Entegrasyon Belgesi • 12 Aralık 2026",
      46,
      h - 28,
      { width: w - 140, lineBreak: false },
    );
  doc
    .font("SansBold")
    .fontSize(8)
    .fillColor(COLORS.slate)
    .text(String(pageNum), w - 90, h - 28, {
      width: 44,
      align: "right",
      lineBreak: false,
    });
  doc.page.margins.bottom = prevBottom;
  doc.restore();
}

function drawUiDiagram(doc: PDFKit.PDFDocument, x: number, y: number, w: number) {
  doc.save();
  // Outer browser card
  doc
    .roundedRect(x, y, w, 470, 8)
    .fillAndStroke(COLORS.surface, COLORS.border);

  // Header
  doc.rect(x + 1, y + 1, w - 2, 26).fill(COLORS.white);
  doc
    .moveTo(x, y + 27)
    .lineTo(x + w, y + 27)
    .lineWidth(0.6)
    .strokeColor(COLORS.border)
    .stroke();
  doc.roundedRect(x + 12, y + 6, 15, 15, 3).fill(COLORS.primary);
  doc
    .font("SansBold")
    .fontSize(8.5)
    .fillColor(COLORS.ink)
    .text("EşitDijital", x + 32, y + 9, { lineBreak: false });
  doc
    .font("Sans")
    .fontSize(7)
    .fillColor(COLORS.muted)
    .text("Dosya Yükle   ·   Karşılaştırma   ·   Analiz Özeti", x + 150, y + 10, {
      lineBreak: false,
    });
  doc
    .font("Mono")
    .fontSize(6)
    .fillColor(COLORS.muted)
    .text("Demo modu · API anahtarı yok", x + w - 125, y + 10, { lineBreak: false });

  // Hero + UploadZone
  const heroY = y + 32;
  doc.rect(x + 1, heroY, w - 2, 92).fill(COLORS.white);
  doc
    .font("SansBold")
    .fontSize(6.5)
    .fillColor(COLORS.primary)
    .text("Deuteranopia & Protanopia için erişilebilirlik motoru", x + 16, heroY + 10);
  doc
    .font("SansBold")
    .fontSize(12.5)
    .fillColor(COLORS.ink)
    .text("Her öğrenci aynı ders notunu aynı netlikte görsün.", x + 16, heroY + 23, {
      width: 240,
    });
  doc
    .font("Sans")
    .fontSize(6.8)
    .fillColor(COLORS.muted)
    .text(
      "Ekran görüntüsünü veya PDF sayfasını yükle. Kırmızı-yeşil sorunlu alanları Okabe-Ito paleti, desenler ve yapay zekâ açıklamalarıyla yeniden sunuyoruz.",
      x + 16,
      heroY + 56,
      { width: 240 },
    );

  // Upload box on right
  const upX = x + 280;
  const upW = w - 296;
  doc
    .roundedRect(upX, heroY + 10, upW, 72, 6)
    .dash(3, { space: 2 })
    .fillAndStroke(COLORS.surface, COLORS.border)
    .undash();
  doc
    .font("SansBold")
    .fontSize(7.5)
    .fillColor(COLORS.ink)
    .text("Ders notunu buraya sürükle", upX + 10, heroY + 20, {
      width: upW - 20,
      align: "center",
    });
  doc
    .font("Sans")
    .fontSize(6.5)
    .fillColor(COLORS.muted)
    .text("PNG, JPG veya PDF sayfası · en fazla 10 MB", upX + 10, heroY + 33, {
      width: upW - 20,
      align: "center",
    });
  doc.roundedRect(upX + upW / 2 - 36, heroY + 48, 72, 20, 4).fill(COLORS.primary);
  doc
    .font("SansBold")
    .fontSize(7)
    .fillColor(COLORS.white)
    .text("Dosya seç", upX + upW / 2 - 36, heroY + 54, {
      width: 72,
      align: "center",
    });

  // Pipeline 3 stages
  const pipeY = heroY + 100;
  const stageW = (w - 44) / 3;
  const stages = [
    ["1", "Algılama", "Vision + OCR ile izolüminant tarama"],
    ["2", "Yeniden oluşturma", "Okabe-Ito + desenli grafik üretimi"],
    ["3", "Karşılaştırma", "İki panel + sorun + değer tablosu"],
  ];
  stages.forEach(([num, title, sub], idx) => {
    const sx = x + 14 + idx * (stageW + 8);
    doc
      .roundedRect(sx, pipeY, stageW, 34, 5)
      .fillAndStroke(COLORS.white, COLORS.border);
    doc.circle(sx + 14, pipeY + 17, 7).fill(COLORS.primary);
    doc
      .font("SansBold")
      .fontSize(7)
      .fillColor(COLORS.white)
      .text(num, sx + 11.5, pipeY + 13, { lineBreak: false });
    doc
      .font("SansBold")
      .fontSize(7)
      .fillColor(COLORS.ink)
      .text(`Aşama ${num} · ${title}`, sx + 26, pipeY + 7, {
        width: stageW - 32,
        lineBreak: false,
      });
    doc
      .font("Sans")
      .fontSize(5.8)
      .fillColor(COLORS.muted)
      .text(sub, sx + 26, pipeY + 19, { width: stageW - 32 });
  });

  // Toolbar
  const toolY = pipeY + 42;
  doc
    .roundedRect(x + 14, toolY, w - 28, 22, 5)
    .fillAndStroke(COLORS.white, COLORS.border);
  doc
    .font("SansBold")
    .fontSize(6.8)
    .fillColor(COLORS.ink)
    .text("biyoloji-hucre-notu.pdf · Sayfa 1 / 2", x + 22, toolY + 7);
  doc
    .font("Sans")
    .fontSize(6.5)
    .fillColor(COLORS.primary)
    .text(
      "[Yan Yana]  [Sürgülü Karşılaştır]   [Erişilebilir PNG İndir]",
      x + w - 230,
      toolY + 7,
    );

  // Split panels
  const splitY = toolY + 28;
  const panelW = (w - 36) / 2;
  const panelH = 152;

  // Left panel
  doc
    .roundedRect(x + 14, splitY, panelW, panelH, 6)
    .fillAndStroke(COLORS.white, COLORS.border);
  doc
    .font("SansBold")
    .fontSize(7.5)
    .fillColor(COLORS.ink)
    .text("Orijinal Girdi", x + 22, splitY + 8);
  doc
    .font("Sans")
    .fontSize(6)
    .fillColor(COLORS.muted)
    .text("Renk Körü Gözüyle Simüle Et [Deuteranopia / Protanopia]", x + 22, splitY + 19);
  doc
    .roundedRect(x + 22, splitY + 32, panelW - 16, 110, 4)
    .fill("#FBF8F1");
  doc
    .font("SansBold")
    .fontSize(7)
    .fillColor("#333333")
    .text("Hücre Organelleri — 3. Hafta", x + 30, splitY + 40);
  doc.roundedRect(x + 30, splitY + 56, panelW - 32, 16, 2).fill("#C0392B");
  doc
    .font("SansBold")
    .fontSize(6)
    .fillColor("#3BA55C")
    .text("Mitokondri: hücrenin enerji santrali", x + 36, splitY + 61);
  doc.roundedRect(x + 30, splitY + 80, panelW - 32, 16, 2).fill("#D9534F");
  doc
    .font("SansBold")
    .fontSize(6)
    .fillColor("#2ECC71")
    .text("Sınavda çıkar: Ribozom → protein sentezi", x + 36, splitY + 85);

  // Right panel
  const rightX = x + 22 + panelW;
  doc
    .roundedRect(rightX, splitY, panelW, panelH, 6)
    .lineWidth(1.2)
    .fillAndStroke(COLORS.white, COLORS.primary)
    .lineWidth(0.5);
  doc
    .font("SansBold")
    .fontSize(7.5)
    .fillColor(COLORS.ink)
    .text("Erişilebilir Çıktı", rightX + 8, splitY + 8);
  doc.roundedRect(rightX + panelW - 72, splitY + 6, 64, 13, 3).fill(COLORS.yellow);
  doc
    .font("MonoBold")
    .fontSize(5.8)
    .fillColor(COLORS.ink)
    .text("WCAG AAA · 17.8:1", rightX + panelW - 70, splitY + 9.5);
  doc
    .font("Sans")
    .fontSize(6)
    .fillColor(COLORS.muted)
    .text("2 metin düzeltildi · Okabe-Ito + desenler", rightX + 8, splitY + 19);
  doc
    .roundedRect(rightX + 8, splitY + 32, panelW - 16, 110, 4)
    .fill("#FBF8F1");
  doc
    .roundedRect(rightX + 16, splitY + 56, panelW - 32, 16, 2)
    .lineWidth(1)
    .fillAndStroke(COLORS.ink, COLORS.yellow);
  doc
    .font("SansBold")
    .fontSize(6)
    .fillColor(COLORS.white)
    .text("▲ Mitokondri: hücrenin enerji santrali", rightX + 22, splitY + 61);
  doc
    .roundedRect(rightX + 16, splitY + 80, panelW - 32, 16, 2)
    .lineWidth(1)
    .fillAndStroke(COLORS.ink, COLORS.yellow);
  doc
    .font("SansBold")
    .fontSize(6)
    .fillColor(COLORS.white)
    .text("▲ Sınavda çıkar: Ribozom → protein sentezi", rightX + 22, splitY + 85);

  // Bottom 3 Insight Cards (Merged 2nd interface)
  const cardY = splitY + panelH + 10;
  const cardW = (w - 44) / 3;
  const cards = [
    {
      title: "Tespit edilen sorunlar",
      accent: COLORS.orange,
      body: "• Kırmızı zemin üzerine yeşil yazı (1.1:1)\n• Grafik serilerinde kırmızı-yeşil çakışma",
    },
    {
      title: "Grafik açıklaması",
      accent: COLORS.green,
      body: "Yapay zekâ açıklaması, Sesli Dinle (tr-TR) ve Kopyala kontrolleri ile burada görünür.",
    },
    {
      title: "Okunan değerler",
      accent: COLORS.primary,
      body: "Etiket | Seri | Değer tablosu ve tek tıkla CSV İndir dışa aktarma butonu.",
    },
  ];
  cards.forEach((c, idx) => {
    const cx = x + 14 + idx * (cardW + 8);
    doc
      .roundedRect(cx, cardY, cardW, 74, 6)
      .lineWidth(0.7)
      .fillAndStroke(COLORS.white, COLORS.border);
    doc.circle(cx + 12, cardY + 13, 3.5).fill(c.accent);
    doc
      .font("SansBold")
      .fontSize(7.2)
      .fillColor(COLORS.ink)
      .text(c.title, cx + 20, cardY + 9.5, { width: cardW - 28 });
    doc
      .font("Sans")
      .fontSize(6)
      .fillColor(COLORS.muted)
      .text(c.body, cx + 10, cardY + 26, { width: cardW - 20, lineGap: 2 });
  });

  // Mini footer swatches
  const footY = cardY + 84;
  doc
    .font("Sans")
    .fontSize(6)
    .fillColor(COLORS.muted)
    .text("Yalnızca renk körü güvenli Okabe-Ito paleti · min. 4.5:1 kontrast", x + 14, footY);
  const swatches = [COLORS.primary, COLORS.orange, COLORS.sky, COLORS.yellow, COLORS.ink];
  swatches.forEach((col, i) => {
    doc.roundedRect(x + w - 70 + i * 11, footY - 1, 8, 8, 1.5).fill(col);
  });

  doc.restore();
}

async function generate() {
  fs.mkdirSync(path.dirname(OUT_PUBLIC), { recursive: true });

  const doc = new PDFDocument({
    size: "A4",
    margins: { top: 44, bottom: 48, left: 46, right: 46 },
    autoFirstPage: true,
    info: {
      Title: "EşitDijital — Birleştirilmiş Arayüz ve Backend Entegrasyon Belgesi",
      Author: "EşitDijital",
      Subject: "Renk körleri için erişilebilir ders notları arayüzü ve kaynak kodları",
    },
  });

  doc.registerFont("Sans", FONTS.sans);
  doc.registerFont("SansBold", FONTS.sansBold);
  doc.registerFont("Mono", FONTS.mono);
  doc.registerFont("MonoBold", FONTS.monoBold);

  const chunks: Buffer[] = [];
  doc.on("data", (c: Buffer) => chunks.push(c));

  let pageNumber = 1;
  drawPageChrome(doc, pageNumber);

  // Page 1: Title + Overview + Merged Single-Screen Visual Diagram
  doc
    .font("SansBold")
    .fontSize(20)
    .fillColor(COLORS.ink)
    .text("EşitDijital — Birleştirilmiş Arayüz", 46, 42);
  doc
    .font("Sans")
    .fontSize(10)
    .fillColor(COLORS.muted)
    .text(
      "Tek ekranda karşılaştırma çalışma alanı + yapay zekâ analiz kartları ve tam kaynak kodları",
      46,
      68,
    );

  doc
    .font("Sans")
    .fontSize(9.5)
    .fillColor(COLORS.slate)
    .text(
      "Kapsam: Yalnızca kırmızı-yeşil renk körlüğü (Deuteranopia ve Protanopia). Bu belge saf ön yüz arayüzünü ve tek ekranda birleştirilen çalışma alanı + 3 analiz kartını (Tespit edilen sorunlar, Grafik açıklaması, Okunan değerler) içerir. İki demo düğmesi kaldırılmıştır ve tekrar eklenmemelidir; gerçek dosya işleme backend entegrasyonu ile bağlanacaktır.",
      46,
      90,
      { width: doc.page.width - 92, lineGap: 3 },
    );

  drawUiDiagram(doc, 46, 152, doc.page.width - 92);

  doc
    .font("Sans")
    .fontSize(8.5)
    .fillColor(COLORS.muted)
    .text(
      "Eklenen kullanılabilir arayüz özellikleri: (1) 10 MB dosya/tür doğrulaması, (2) Yan Yana / Sürgülü Karşılaştırma modu, (3) Gerçek WCAG 2.1 kontrast hesabı, (4) Erişilebilir PNG dışa aktarma, (5) Sütun/çizgi/pasta grafiği + Okabe-Ito desen desteği, (6) Türkçe sesli okuma (Web Speech API), açıklama kopyalama ve Okunan Değerler CSV indirme.",
      46,
      636,
      { width: doc.page.width - 92, lineGap: 3 },
    );

  // Page 2: Backend Bağlantı Rehberi
  doc.addPage();
  pageNumber += 1;
  drawPageChrome(doc, pageNumber);

  doc
    .font("SansBold")
    .fontSize(18)
    .fillColor(COLORS.ink)
    .text("Backend Bağlantı Rehberi & Veri Sözleşmesi", 46, 44);
  doc
    .font("Sans")
    .fontSize(9.5)
    .fillColor(COLORS.muted)
    .text(
      "Saf ön yüz arayüzünü backend projenize bağlarken kullanacağınız akış, şema ve kurallar.",
      46,
      68,
    );

  const guideBlocks = [
    {
      heading: "1. Mevcut Ön Yüz Akışı (Önizleme Modu)",
      body: "UploadZone → App.tsx / onFile → validateInputFile (PNG/JPG/PDF, maks. 10 MB) → analyzeInput() (şu an yerel zamanlı önizleme döndürür) → SplitWorkspace + AnalysisInsightsRow. Görseller için tarayıcıda URL oluşturulur; PDF için DemoOriginal çizilir.",
    },
    {
      heading: "2. Önerilen Backend İstek Akışı",
      body: "Backend bağlandığında onFile seçilen File nesnesini FormData veya base64 JSON olarak backend'e göndermeli, analyzeInput() örnek veri yerine gerçek servis yanıtını AnalysisResult biçimine uyarlamalıdır. Çok sayfalı PDF sayfa görselleri imageUrl üzerinden panellere aktarılabilir.",
    },
    {
      heading: "3. AnalysisResult Yanıt Sözleşmesi (src/lib/vision.ts)",
      body: '{ inputName: string, mode: "demo" | "live", typeA: TypeAFinding[], typeB: TypeBFinding[], detectedIssues: DetectedIssue[], chartExplanation: string, extractedValues: ExtractedValueRow[], minContrastAfter: number, wcagLevel: "AAA" | "AA" }',
      mono: true,
    },
    {
      heading: "4. Tip A & Tip B Koordinat ve Grafik Kuralları",
      body: "• TypeAFinding.bbox değerleri piksel değil, görsel boyutundan bağımsız 0–100 arası yüzdelerdir (x, y, w, h).\n• TypeBFinding.kind değeri 'bar' | 'line' | 'pie' olarak desteklenir; Okabe-Ito paleti + SVG desenler + doğrudan etiketlerle çizilir.\n• contrastBefore değeri originalFg ve originalBg hex kodlarından WCAG 2.1 formülü ile hesaplanmalıdır.",
    },
    {
      heading: "5. Kapsam ve Hata Yönetimi Kuralları",
      body: "• Yalnızca kırmızı-yeşil renk körlüğü (Deuteranopia & Protanopia) kapsamını ve Türkçe metinleri koruyun; iki demo düğmesini geri eklemeyin.\n• Gizli API anahtarlarını tarayıcı koduna koymayın; backend hata durumlarında Türkçe mesaj ve temiz yükleme durumu gösterin.",
    },
  ];

  let cursorY = 96;
  for (const block of guideBlocks) {
    doc
      .font("SansBold")
      .fontSize(10.5)
      .fillColor(COLORS.primary)
      .text(block.heading, 46, cursorY, { width: doc.page.width - 92 });
    cursorY = doc.y + 4;
    if (block.mono) {
      const boxHeight = doc.heightOfString(block.body, {
        width: doc.page.width - 112,
      }) + 16;
      doc
        .roundedRect(46, cursorY, doc.page.width - 92, boxHeight, 5)
        .fillAndStroke(COLORS.surface, COLORS.border);
      doc
        .font("Mono")
        .fontSize(8)
        .fillColor(COLORS.ink)
        .text(block.body, 56, cursorY + 8, {
          width: doc.page.width - 112,
          lineGap: 2,
        });
      cursorY = cursorY + boxHeight + 14;
    } else {
      doc
        .font("Sans")
        .fontSize(9.2)
        .fillColor(COLORS.slate)
        .text(block.body, 46, cursorY, {
          width: doc.page.width - 92,
          lineGap: 3,
        });
      cursorY = doc.y + 14;
    }
  }

  // Source Code Pages
  const pageBottomLimit = doc.page.height - 56;
  const lineH = 10.5;

  for (const relPath of SOURCE_FILES) {
    const absPath = path.join(ROOT, relPath);
    if (!fs.existsSync(absPath)) continue;
    const rawLines = fs.readFileSync(absPath, "utf8").split(/\r?\n/);

    doc.addPage();
    pageNumber += 1;
    drawPageChrome(doc, pageNumber);

    let filePart = 1;
    const drawFileHeader = (part: number) => {
      doc
        .font("SansBold")
        .fontSize(15)
        .fillColor(COLORS.ink)
        .text("Kaynak kodu", 46, 40);
      doc
        .font("MonoBold")
        .fontSize(9)
        .fillColor(COLORS.primary)
        .text(`${relPath} • bölüm ${part}`, 46, 60);
      return 80;
    };

    let y = drawFileHeader(filePart);

    rawLines.forEach((rawLine, idx) => {
      const wrapped = wrapCodeLine(rawLine, 84);
      wrapped.forEach((chunk, wIdx) => {
        if (y + lineH > pageBottomLimit) {
          doc.addPage();
          pageNumber += 1;
          filePart += 1;
          drawPageChrome(doc, pageNumber);
          y = drawFileHeader(filePart);
        }
        const lnLabel = wIdx === 0 ? String(idx + 1).padStart(3, " ") : "   ";
        doc
          .font("Mono")
          .fontSize(7.5)
          .fillColor(COLORS.muted)
          .text(lnLabel, 46, y, { width: 22, align: "right", lineBreak: false });
        doc
          .font("Mono")
          .fontSize(7.5)
          .fillColor(COLORS.ink)
          .text(chunk || " ", 74, y, {
            width: doc.page.width - 120,
            lineBreak: false,
          });
        y += lineH;
      });
    });
  }

  const finished = new Promise<Buffer>((resolve) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
  });

  doc.end();
  const pdfBuffer = await finished;

  fs.writeFileSync(OUT_PUBLIC, pdfBuffer);
  if (fs.existsSync(path.dirname(OUT_ARTIFACT))) {
    fs.writeFileSync(OUT_ARTIFACT, pdfBuffer);
  }
  console.log(
    `PDF oluşturuldu: ${OUT_PUBLIC} (${pageNumber} sayfa, ${(pdfBuffer.length / 1024).toFixed(1)} KB)`,
  );
}

generate().catch((err) => {
  console.error(err);
  process.exit(1);
});
