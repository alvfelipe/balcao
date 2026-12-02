import { describe, expect, it } from "vitest";
import { usageStatus, WINDOW_MS } from "@/lib/rate-limit";

const now = new Date("2026-12-02T12:00:00Z");
const ago = (ms: number) => new Date(now.getTime() - ms);
const HOUR = 60 * 60 * 1000;

describe("usageStatus", () => {
  it("libera quando não há uso", () => {
    expect(usageStatus([], 10, now)).toMatchObject({ used: 0, remaining: 10, allowed: true, resetsAt: null });
  });

  it("ignora respostas com mais de 24 h", () => {
    const old = [ago(WINDOW_MS + 1), ago(WINDOW_MS)];
    expect(usageStatus(old, 2, now)).toMatchObject({ used: 0, allowed: true });
  });

  it("bloqueia no limite e diz quando a primeira vaga volta", () => {
    const ts = [ago(1 * HOUR), ago(5 * HOUR), ago(3 * HOUR)];
    const s = usageStatus(ts, 3, now);
    expect(s.allowed).toBe(false);
    expect(s.remaining).toBe(0);
    // A mais antiga (5 h atrás) sai da janela em 19 h.
    expect(s.resetsAt).toBe(new Date(now.getTime() + 19 * HOUR).toISOString());
  });

  it("acima do limite, espera sair o suficiente para sobrar uma vaga", () => {
    const ts = [ago(1 * HOUR), ago(2 * HOUR), ago(3 * HOUR), ago(4 * HOUR)];
    const s = usageStatus(ts, 2, now);
    // 4 usadas, limite 2: precisam sair 3 (as de 4 h, 3 h e 2 h); a de 2 h sai em 22 h.
    expect(s.resetsAt).toBe(new Date(now.getTime() + 22 * HOUR).toISOString());
  });
});
