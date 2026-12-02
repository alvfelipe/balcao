import "server-only";
import { cookies } from "next/headers";
import { isSupabaseEnabled } from "@/lib/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type CurrentUser = {
  id: string;
  /** Nome exibido na barra: e-mail ou "Visitante". */
  label: string;
  isGuest: boolean;
};

export const DEMO_COOKIE = "balcao_demo";

/** Usuário da requisição atual, validado no servidor. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (isSupabaseEnabled) {
    const supabase = await createSupabaseServerClient();
    // getUser() confere o token no servidor de autenticação; não confia só no cookie.
    const { data } = await supabase.auth.getUser();
    if (!data.user) return null;
    return {
      id: data.user.id,
      label: data.user.email ?? "Visitante",
      isGuest: data.user.is_anonymous ?? !data.user.email,
    };
  }

  // Modo local, sem Supabase: um identificador aleatório num cookie httpOnly.
  const id = (await cookies()).get(DEMO_COOKIE)?.value;
  if (!id || !/^[0-9a-f-]{36}$/.test(id)) return null;
  return { id, label: "Visitante", isGuest: true };
}
