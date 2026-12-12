import { useRef, useState } from "react";
import { AlertCircle, FileImage, UploadCloud } from "lucide-react";

export function UploadZone({
  onFile,
  disabled,
  errorMessage,
}: {
  onFile: (file: File) => void;
  disabled?: boolean;
  errorMessage?: string | null;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  const handle = (files: FileList | null) => {
    const f = files?.[0];
    if (f) {
      onFile(f);
    }
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          if (!disabled) handle(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-7 text-center transition-colors ${
          over ? "border-primary bg-primary/5" : "border-border bg-card shadow-panel"
        }`}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <UploadCloud className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <p className="font-display text-lg font-semibold text-foreground">
            Ders notunu buraya sürükle
          </p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            PNG, JPG veya PDF sayfası · en fazla 10 MB
          </p>
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={disabled}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          <FileImage className="h-4 w-4" aria-hidden="true" />
          {disabled ? "Hazırlanıyor..." : "Dosya seç"}
        </button>
        <p className="text-[11px] text-muted-foreground">
          Arayüz önizleme modu · Gerçek dosya analizi backend sonrası bağlanacaktır
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,application/pdf"
          className="sr-only"
          aria-label="Görsel veya PDF yükle"
          onChange={(e) => handle(e.target.files)}
        />
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-accent bg-accent/15 px-3.5 py-2.5 text-xs text-foreground"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
}
