import { describe, expect, it } from "vitest";
import { formatDateTime, formatTime } from "@/lib/format";

describe("formatação no fuso de São Paulo", () => {
  // 23:01 UTC = 20:01 em São Paulo (UTC-3), independente do fuso da máquina.
  const iso = "2026-12-02T23:01:00.000Z";

  it("data e hora", () => expect(formatDateTime(iso)).toBe("2026-12-02 20:01"));
  it("só a hora", () => expect(formatTime(iso)).toBe("20:01"));
  it("vira o dia no fuso certo", () =>
    expect(formatDateTime("2026-12-03T01:30:00.000Z")).toBe("2026-12-02 22:30"));
});
