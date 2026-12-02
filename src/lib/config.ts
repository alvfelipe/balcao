import "server-only";

/**
 * Configuração lida das variáveis de ambiente. Só roda no servidor:
 * nenhuma chave chega ao navegador.
 */

function positiveInt(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const config = {
  /** "gemini" usa a API do Google; qualquer outro valor usa o modo demonstração. */
  aiProvider: process.env.AI_PROVIDER === "gemini" ? "gemini" : "mock",
  geminiApiKey: process.env.GEMINI_API_KEY ?? "",
  geminiModel: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  /** Respostas permitidas por usuário a cada 24 horas. */
  dailyLimit: positiveInt(process.env.DAILY_REPLY_LIMIT, 10),
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  /** Chave pública do Supabase. A integração da Vercel usa o nome PUBLISHABLE_KEY; o painel antigo, ANON_KEY. */
  supabaseAnonKey:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
} as const;

/** Sem Supabase configurado, o app usa login de demonstração e memória local. */
export const isSupabaseEnabled = Boolean(config.supabaseUrl && config.supabaseAnonKey);
