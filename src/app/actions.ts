"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isSupabaseEnabled } from "@/lib/config";
import { DEMO_COOKIE } from "@/lib/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AuthState = { error?: string; notice?: string } | undefined;

const DEMO_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
};

/** "Testar sem cadastro": login anônimo no Supabase ou cookie local no modo demonstração. */
export async function enterAsGuest(): Promise<AuthState> {
  if (isSupabaseEnabled) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signInAnonymously();
    if (error) {
      return { error: "O acesso sem cadastro está indisponível agora. Entre com e-mail e senha." };
    }
  } else {
    (await cookies()).set(DEMO_COOKIE, crypto.randomUUID(), DEMO_COOKIE_OPTIONS);
  }
  redirect("/");
}

function readCredentials(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Digite um e-mail válido." } as const;
  if (password.length < 8) return { error: "A senha precisa ter pelo menos 8 caracteres." } as const;
  return { email, password } as const;
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseEnabled) return { error: "Login por e-mail precisa do Supabase configurado." };
  const creds = readCredentials(formData);
  if ("error" in creds) return { error: creds.error };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword(creds);
  if (error) return { error: "E-mail ou senha incorretos." };
  redirect("/");
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseEnabled) return { error: "Cadastro precisa do Supabase configurado." };
  const creds = readCredentials(formData);
  if ("error" in creds) return { error: creds.error };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp(creds);
  if (error) return { error: "Não foi possível criar a conta. Confira o e-mail ou tente outra senha." };
  if (!data.session) {
    return { notice: "Conta criada. Abra o link que enviamos para o seu e-mail e depois entre." };
  }
  redirect("/");
}

export async function signOut() {
  if (isSupabaseEnabled) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  } else {
    (await cookies()).delete(DEMO_COOKIE);
  }
  redirect("/login");
}

/** Um só ponto de entrada para o formulário, que alterna entre entrar e criar conta. */
export async function authWithEmail(prev: AuthState, formData: FormData): Promise<AuthState> {
  return formData.get("intent") === "signup" ? signUp(prev, formData) : signIn(prev, formData);
}
