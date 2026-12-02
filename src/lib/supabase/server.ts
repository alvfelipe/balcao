import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { config } from "@/lib/config";

/**
 * Cliente do Supabase com a sessão do usuário (cookies). Todas as consultas
 * passam pelas regras de RLS do banco: cada usuário só enxerga as próprias linhas.
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  return createServerClient(config.supabaseUrl, config.supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Chamado de um Server Component: o proxy.ts renova a sessão nesse caso.
        }
      },
    },
  });
}
