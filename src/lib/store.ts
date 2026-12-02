import "server-only";
import { isSupabaseEnabled } from "@/lib/config";
import { WINDOW_MS } from "@/lib/rate-limit";
import type { Tone } from "@/lib/reply";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type SavedReply = {
  id: string;
  customerMessage: string;
  tone: Tone;
  business: string;
  reply: string;
  provider: string;
  createdAt: string;
};

type NewReply = Omit<SavedReply, "id" | "createdAt">;

type Row = {
  id: string;
  customer_message: string;
  tone: Tone;
  business: string;
  reply: string;
  provider: string;
  created_at: string;
};

const fromRow = (r: Row): SavedReply => ({
  id: r.id,
  customerMessage: r.customer_message,
  tone: r.tone,
  business: r.business,
  reply: r.reply,
  provider: r.provider,
  createdAt: r.created_at,
});

// ---- Modo local: memória do processo (some ao reiniciar o servidor) ----

type MemoryDb = Map<string, SavedReply[]>;
const globalForDb = globalThis as unknown as { __balcaoDb?: MemoryDb };
const memory: MemoryDb = (globalForDb.__balcaoDb ??= new Map());

function memoryAll(): SavedReply[] {
  return [...memory.values()].flat();
}

// ---- API usada pelas rotas ----

export async function listReplies(userId: string, limit = 30): Promise<SavedReply[]> {
  if (!isSupabaseEnabled) {
    return [...(memory.get(userId) ?? [])]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit);
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("replies")
    .select("id, customer_message, tone, business, reply, provider, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`Falha ao ler o histórico: ${error.message}`);
  return (data as Row[]).map(fromRow);
}

/** Datas das respostas do usuário nas últimas 24 h, para o limite de uso. */
export async function recentTimestamps(userId: string, now = new Date()): Promise<Date[]> {
  const since = new Date(now.getTime() - WINDOW_MS).toISOString();
  if (!isSupabaseEnabled) {
    return (memory.get(userId) ?? [])
      .filter((r) => r.createdAt > since)
      .map((r) => new Date(r.createdAt));
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("replies")
    .select("created_at")
    .eq("user_id", userId)
    .gt("created_at", since);
  if (error) throw new Error(`Falha ao ler o uso: ${error.message}`);
  return (data as { created_at: string }[]).map((r) => new Date(r.created_at));
}

/** Total de respostas de todos os usuários nas últimas 24 h (teto de custo do app). */
export async function globalCountLast24h(now = new Date()): Promise<number> {
  if (!isSupabaseEnabled) {
    const since = new Date(now.getTime() - WINDOW_MS).toISOString();
    return memoryAll().filter((r) => r.createdAt > since).length;
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("replies_last_24h_total");
  if (error) throw new Error(`Falha ao ler o uso total: ${error.message}`);
  return Number(data ?? 0);
}

export async function saveReply(userId: string, reply: NewReply): Promise<SavedReply> {
  if (!isSupabaseEnabled) {
    const saved: SavedReply = {
      ...reply,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    memory.set(userId, [...(memory.get(userId) ?? []), saved]);
    return saved;
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("replies")
    .insert({
      user_id: userId,
      customer_message: reply.customerMessage,
      tone: reply.tone,
      business: reply.business,
      reply: reply.reply,
      provider: reply.provider,
    })
    .select("id, customer_message, tone, business, reply, provider, created_at")
    .single();
  if (error) throw new Error(`Falha ao salvar: ${error.message}`);
  return fromRow(data as Row);
}
