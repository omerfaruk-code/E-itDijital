import { Check } from "lucide-react";
import { PIPELINE_STAGES } from "../../lib/vision";

export function PipelineProgress({
  stage,
  done,
}: {
  stage: number;
  done: boolean;
}) {
  return (
    <ol className="grid gap-3 sm:grid-cols-3" aria-label="Dönüştürme aşamaları">
      {PIPELINE_STAGES.map((s) => {
        const complete = done || s.id < stage;
        const active = !done && s.id === stage;
        return (
          <li
            key={s.id}
            aria-current={active ? "step" : undefined}
            className={`flex items-start gap-3 rounded-xl border p-3.5 transition-colors ${
              active
                ? "border-primary bg-primary/5"
                : complete
                  ? "border-primary/30 bg-card"
                  : "bg-card"
            }`}
          >
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold ${
                complete
                  ? "bg-primary text-primary-foreground"
                  : active
                    ? "bg-highlight text-highlight-foreground"
                    : "bg-muted text-muted-foreground"
              }`}
            >
              {complete ? (
                <Check className="h-4 w-4" aria-label="tamamlandı" />
              ) : (
                s.id
              )}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">
                Aşama {s.id} · {s.title}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">{s.detail}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
