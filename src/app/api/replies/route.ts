import { AiError, generateReply } from "@/lib/ai";
import { config } from "@/lib/config";
import { usageStatus } from "@/lib/rate-limit";
import { validateReplyInput } from "@/lib/reply";
import { getCurrentUser } from "@/lib/session";
import { globalCountLast24h, recentTimestamps, saveReply } from "@/lib/store";

/** Teto de respostas por dia somando todos os usuários: limita o custo da API. */
const GLOBAL_DAILY_CAP = Number(process.env.GLOBAL_DAILY_REPLY_CAP) || 300;

function error(status: number, message: string, extra: Record<string, unknown> = {}) {
  return Response.json({ error: message, ...extra }, { status });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return error(401, "Sua sessão expirou. Entre de novo para continuar.");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return error(400, "Não foi possível ler o pedido.");
  }

  const parsed = validateReplyInput(body);
  if (!parsed.ok) return error(422, parsed.error);

  const usage = usageStatus(await recentTimestamps(user.id), config.dailyLimit);
  if (!usage.allowed) {
    return error(429, "Você usou todas as respostas das últimas 24 horas.", { usage });
  }
  if ((await globalCountLast24h()) >= GLOBAL_DAILY_CAP) {
    return error(503, "O app atingiu o limite diário de demonstração. Tente amanhã.");
  }

  try {
    const { text, provider } = await generateReply(parsed.value);
    const saved = await saveReply(user.id, { ...parsed.value, reply: text, provider });
    const after = usageStatus(
      [...(await recentTimestamps(user.id))],
      config.dailyLimit,
    );
    return Response.json({ reply: saved, usage: after }, { status: 201 });
  } catch (e) {
    if (e instanceof AiError) {
      console.error("[api/replies]", e.message);
      return error(502, "A IA não respondeu agora. Tente de novo em alguns segundos.");
    }
    console.error("[api/replies]", e);
    return error(500, "Algo falhou ao gerar a resposta. Tente de novo.");
  }
}
