"use client";

import { useState } from "react";
import { TONES } from "@/lib/reply";
import type { SavedReply } from "@/lib/store";

/** A resposta impressa como uma comanda de papel. */
export function Ticket({
  reply,
  loading,
  fresh,
}: {
  reply: SavedReply | null;
  loading: boolean;
  fresh: boolean;
}) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="ticket rounded-t-lg px-6 pt-6" aria-busy="true">
        <p className="font-mono text-sm">Escrevendo a resposta…</p>
        <div className="mt-5 grid gap-3" aria-hidden>
          {["w-11/12", "w-full", "w-4/5", "w-2/3"].map((w) => (
            <span key={w} className={`printing-line h-3 rounded-sm bg-paper-line ${w}`} />
          ))}
        </div>
      </div>
    );
  }

  if (!reply) {
    return (
      <div className="grid min-h-64 place-content-center rounded-lg border border-dashed border-ink-3 p-8 text-center">
        <p className="font-semibold">A resposta aparece aqui</p>
        <p className="mt-1 text-sm text-muted">Cole uma mensagem ao lado para começar.</p>
      </div>
    );
  }

  const copied = copiedId === reply.id;

  async function copy() {
    if (!reply) return;
    try {
      await navigator.clipboard.writeText(reply.reply);
      setCopiedId(reply.id);
    } catch {
      setCopiedId(null);
      window.getSelection()?.selectAllChildren(document.getElementById(`reply-${reply.id}`)!);
      return;
    }
    setTimeout(() => setCopiedId((id) => (id === reply.id ? null : id)), 2000);
  }

  return (
    <article key={reply.id} className={`ticket rounded-t-lg px-6 pt-5 ${fresh ? "ticket-print" : ""}`}>
      <header className="flex items-baseline justify-between gap-4 font-mono text-xs text-paper-ink/70">
        <span>Resposta em tom {TONES[reply.tone].label.toLowerCase()}</span>
        <time dateTime={reply.createdAt}>
          {new Date(reply.createdAt).toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </time>
      </header>

      <p id={`reply-${reply.id}`} className="ticket-rule mt-4 pt-4 font-mono text-[0.95rem] leading-7 whitespace-pre-wrap">
        {reply.reply}
      </p>

      <div className="ticket-rule mt-5 flex items-center justify-between gap-3 pt-4">
        <span className="font-mono text-xs text-paper-ink/70">
          {reply.provider === "mock" ? "Modelo fixo (demonstração)" : "Gerada por IA. Revise antes de enviar."}
        </span>
        <button
          type="button"
          onClick={copy}
          className="rounded-md bg-paper-ink px-3 py-1.5 text-sm font-semibold text-paper transition-transform active:scale-[0.97] focus-visible:outline-paper-ink"
        >
          {copied ? "Copiada" : "Copiar resposta"}
        </button>
      </div>
    </article>
  );
}
