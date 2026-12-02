"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { UsageStatus } from "@/lib/rate-limit";
import { LIMITS, TONES, type Tone } from "@/lib/reply";
import type { SavedReply } from "@/lib/store";
import { Ticket } from "./ticket";
import { UsageMeter } from "./usage-meter";

const EXAMPLE =
  "Oi, boa tarde! Comprei um vaso semana passada e chegou com uma rachadura. Dá pra trocar?";

type Status = "idle" | "loading" | "error";

export function Workbench({
  initialHistory,
  initialUsage,
}: {
  initialHistory: SavedReply[];
  initialUsage: UsageStatus;
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [business, setBusiness] = useState("");
  const [tone, setTone] = useState<Tone>("cordial");
  const [history, setHistory] = useState(initialHistory);
  const [usage, setUsage] = useState(initialUsage);
  const [current, setCurrent] = useState<SavedReply | null>(initialHistory[0] ?? null);
  const [fresh, setFresh] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const tooLong = message.length > LIMITS.messageMax;
  const canSubmit =
    status !== "loading" && usage.allowed && message.trim().length >= LIMITS.messageMin && !tooLong;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setStatus("loading");
    setError("");
    try {
      const res = await fetch("/api/replies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerMessage: message, business, tone }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.usage) setUsage(data.usage);
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (!res.ok) {
        setError(data.error ?? "Algo falhou ao gerar a resposta. Tente de novo.");
        setStatus("error");
        return;
      }
      const saved = data.reply as SavedReply;
      setHistory((h) => [saved, ...h]);
      setCurrent(saved);
      setFresh(true);
      setStatus("idle");
    } catch {
      setError("Sem conexão com o servidor. Confira a internet e tente de novo.");
      setStatus("error");
    }
  }

  function openFromHistory(item: SavedReply) {
    setCurrent(item);
    setFresh(false);
    setMessage(item.customerMessage);
    setBusiness(item.business);
    setTone(item.tone);
  }

  return (
    <div className="grid gap-12">
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-14">
        <form onSubmit={onSubmit} className="grid gap-7" noValidate>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              Responda o cliente sem começar do zero
            </h1>
            <p className="mt-3 max-w-prose text-muted">
              Cole a mensagem que chegou, diga como é a sua loja e escolha o tom. Você revisa e
              envia.
            </p>
          </div>

          <div className="grid gap-2">
            <div className="flex items-baseline justify-between gap-3">
              <label htmlFor="message" className="font-semibold">
                Mensagem do cliente
              </label>
              <button
                type="button"
                onClick={() => setMessage(EXAMPLE)}
                className="text-sm text-muted underline decoration-ink-3 underline-offset-4 transition-colors hover:text-text"
              >
                Usar um exemplo
              </button>
            </div>
            <textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={6}
              placeholder="Cole aqui o que o cliente escreveu no WhatsApp, Instagram ou e-mail."
              aria-describedby="message-count"
              aria-invalid={tooLong}
              className="resize-y rounded-lg border border-ink-3 bg-ink-1 px-4 py-3 leading-relaxed placeholder:text-muted/70 focus:border-signal focus:outline-none"
            />
            <p
              id="message-count"
              className={`text-right text-xs tabular-nums ${tooLong ? "text-danger" : "text-muted"}`}
            >
              {message.length} / {LIMITS.messageMax}
            </p>
          </div>

          <div className="grid gap-2">
            <label htmlFor="business" className="font-semibold">
              Sua loja <span className="font-normal text-muted">(opcional)</span>
            </label>
            <input
              id="business"
              value={business}
              onChange={(e) => setBusiness(e.target.value)}
              maxLength={LIMITS.businessMax}
              placeholder="Ex.: loja de cerâmica artesanal em Campinas"
              className="rounded-lg border border-ink-3 bg-ink-1 px-4 py-3 placeholder:text-muted/70 focus:border-signal focus:outline-none"
            />
          </div>

          <fieldset className="grid gap-2">
            <legend className="mb-2 font-semibold">Tom da resposta</legend>
            <div className="grid grid-cols-3 gap-1 rounded-lg border border-ink-3 bg-ink-1 p-1">
              {(Object.keys(TONES) as Tone[]).map((key) => (
                <label
                  key={key}
                  className="cursor-pointer rounded-md px-3 py-2 text-center text-sm transition-colors has-checked:bg-ink-3 has-checked:text-text has-focus-visible:outline-2 has-focus-visible:outline-signal text-muted hover:text-text"
                >
                  <input
                    type="radio"
                    name="tone"
                    value={key}
                    checked={tone === key}
                    onChange={() => setTone(key)}
                    className="sr-only"
                  />
                  <span className="block font-semibold">{TONES[key].label}</span>
                  <span className="hidden text-xs opacity-80 sm:block">{TONES[key].hint}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:flex sm:items-center sm:justify-between">
            <button
              type="submit"
              disabled={!canSubmit}
              className="rounded-lg bg-signal px-6 py-3 font-bold text-signal-ink transition-[background-color,transform] hover:bg-[#f0bf5f] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-ink-2 disabled:text-muted"
            >
              {status === "loading" ? "Escrevendo…" : "Escrever resposta"}
            </button>
            <UsageMeter usage={usage} />
          </div>

          {status === "error" && (
            <p role="alert" className="rounded-lg border border-danger/40 px-4 py-3 text-sm text-danger">
              {error}
            </p>
          )}
        </form>

        <section aria-label="Resposta" aria-live="polite" className="lg:sticky lg:top-8">
          <Ticket reply={current} loading={status === "loading"} fresh={fresh} />
        </section>
      </div>

      <section aria-labelledby="history-title" className="grid gap-4">
        <h2 id="history-title" className="text-lg font-bold">
          Respostas anteriores
        </h2>
        {history.length === 0 ? (
          <p className="text-muted">
            As respostas que você gerar ficam guardadas aqui, só para a sua conta.
          </p>
        ) : (
          <ul className="divide-y divide-ink-2 border-y border-ink-2">
            {history.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => openFromHistory(item)}
                  aria-current={current?.id === item.id}
                  className="grid w-full gap-1 px-2 py-3 text-left transition-colors hover:bg-ink-1 aria-[current=true]:bg-ink-1 sm:grid-cols-[9rem_6rem_minmax(0,1fr)] sm:gap-4"
                >
                  <time dateTime={item.createdAt} className="text-sm tabular-nums text-muted">
                    {formatDate(item.createdAt)}
                  </time>
                  <span className="text-sm text-muted">{TONES[item.tone].label}</span>
                  <span className="truncate">{item.customerMessage}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export function formatDate(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
