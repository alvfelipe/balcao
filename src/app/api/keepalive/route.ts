import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";
import { config, isSupabaseEnabled } from "@/lib/config";

/**
 * Chamado uma vez por dia pelo cron da Vercel (vercel.json). Faz uma consulta mínima
 * para o projeto grátis do Supabase não ser pausado por inatividade.
 * Usa só a chave pública: o RLS devolve zero linhas, mas a consulta chega ao banco.
 */
export async function GET() {
  await connection(); // roda a cada chamada; sem isso a resposta seria pré-renderizada
  if (!isSupabaseEnabled) return Response.json({ ok: true, supabase: false });

  const supabase = createClient(config.supabaseUrl, config.supabaseAnonKey, {
    auth: { persistSession: false },
  });
  const { error } = await supabase.from("replies").select("id", { head: true }).limit(1);
  if (error) {
    console.error("[keepalive]", error.message);
    return Response.json({ ok: false }, { status: 502 });
  }
  return Response.json({ ok: true, supabase: true });
}
