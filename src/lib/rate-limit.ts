/** Limite de uso por usuário em janela móvel de 24 horas. Função pura, testável. */

export const WINDOW_MS = 24 * 60 * 60 * 1000;

export type UsageStatus = {
  used: number;
  limit: number;
  remaining: number;
  allowed: boolean;
  /** Quando a próxima resposta volta a ficar disponível (ISO), se o limite acabou. */
  resetsAt: string | null;
};

/**
 * @param timestamps datas de criação das respostas do usuário nas últimas 24 h (qualquer ordem)
 */
export function usageStatus(timestamps: Date[], limit: number, now = new Date()): UsageStatus {
  const since = now.getTime() - WINDOW_MS;
  const inWindow = timestamps
    .map((d) => d.getTime())
    .filter((t) => t > since)
    .sort((a, b) => a - b);

  const used = inWindow.length;
  const remaining = Math.max(0, limit - used);
  const allowed = remaining > 0;
  // A vaga que libera primeiro é a da resposta mais antiga que ainda conta no limite.
  const oldestBlocking = inWindow[used - limit];
  const resetsAt =
    allowed || oldestBlocking === undefined
      ? null
      : new Date(oldestBlocking + WINDOW_MS).toISOString();

  return { used, limit, remaining, allowed, resetsAt };
}
