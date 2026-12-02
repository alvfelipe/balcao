import "server-only";
import { config } from "@/lib/config";
import { buildPrompt, type ReplyInput } from "@/lib/reply";
import { mockReply } from "./mock";

export type ProviderName = "mock" | "gemini";

export class AiError extends Error {}

/** Gera a resposta no servidor. A chave da API nunca sai daqui. */
export async function generateReply(
  input: ReplyInput,
): Promise<{ text: string; provider: ProviderName }> {
  if (config.aiProvider !== "gemini") {
    return { text: mockReply(input), provider: "mock" };
  }
  if (!config.geminiApiKey) {
    throw new AiError("AI_PROVIDER=gemini, mas GEMINI_API_KEY não foi definida.");
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    config.geminiModel,
  )}:generateContent`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": config.geminiApiKey,
    },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: buildPrompt(input) }] }],
      generationConfig: { maxOutputTokens: 300, temperature: 0.6 },
    }),
    signal: AbortSignal.timeout(20_000),
    cache: "no-store",
  });

  if (!res.ok) {
    // O corpo do erro pode ecoar dados da requisição; registramos só o status.
    console.error(`[ai] Gemini respondeu ${res.status}`);
    throw new AiError(`O provedor de IA respondeu com erro ${res.status}.`);
  }

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? "")
    .join("")
    .trim();
  if (!text) throw new AiError("O provedor de IA não devolveu texto.");

  return { text, provider: "gemini" };
}
