/**
 * Datas sempre no fuso de São Paulo, no servidor e no navegador. Sem fuso fixo, o
 * servidor (UTC) e o navegador escrevem horários diferentes e o React acusa erro de hidratação.
 */
const TIME_ZONE = "America/Sao_Paulo";

const dateTime = new Intl.DateTimeFormat("sv-SE", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const time = new Intl.DateTimeFormat("pt-BR", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** "2026-12-02 20:01" */
export function formatDateTime(iso: string): string {
  return dateTime.format(new Date(iso));
}

/** "20:01" */
export function formatTime(iso: string): string {
  return time.format(new Date(iso));
}
