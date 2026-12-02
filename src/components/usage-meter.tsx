import type { UsageStatus } from "@/lib/rate-limit";

/** Quantas respostas ainda cabem nas últimas 24 h, em segmentos. */
export function UsageMeter({ usage }: { usage: UsageStatus }) {
  const segments = Math.min(usage.limit, 20);
  const filled = Math.round((usage.remaining / usage.limit) * segments);
  const resetTime = usage.resetsAt
    ? new Date(usage.resetsAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
    : null;

  return (
    <div className="grid gap-1.5 text-sm sm:justify-items-end">
      <div aria-hidden className="flex gap-1">
        {Array.from({ length: segments }, (_, i) => (
          <span
            key={i}
            className={`h-2 w-3 rounded-sm ${i < filled ? "bg-signal" : "bg-ink-3"}`}
          />
        ))}
      </div>
      <p className={usage.allowed ? "text-muted" : "text-danger"}>
        {usage.allowed
          ? `Restam ${usage.remaining} de ${usage.limit} respostas nas últimas 24 h`
          : `Limite atingido. A próxima libera às ${resetTime ?? "—"}.`}
      </p>
    </div>
  );
}
