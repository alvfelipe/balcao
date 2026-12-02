"use client";

import { useActionState, useState } from "react";
import { authWithEmail, enterAsGuest, type AuthState } from "@/app/actions";

const field =
  "w-full rounded-lg border border-ink-3 bg-ink-0 px-4 py-3 placeholder:text-muted/70 focus:border-signal focus:outline-none";

export function LoginForm({ emailEnabled }: { emailEnabled: boolean }) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    authWithEmail,
    undefined,
  );
  const [guestState, guestAction, guestPending] = useActionState<AuthState, FormData>(
    () => enterAsGuest(),
    undefined,
  );

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Experimente agora</h1>
        <p className="mt-1 text-sm text-muted">Sem cadastro. Use só mensagens fictícias.</p>
      </div>

      <form action={guestAction}>
        <button
          type="submit"
          disabled={guestPending}
          className="w-full rounded-lg bg-signal px-6 py-3 font-bold text-signal-ink transition-[background-color,transform] hover:bg-[#f0bf5f] active:scale-[0.98] disabled:opacity-60"
        >
          {guestPending ? "Entrando…" : "Testar sem cadastro"}
        </button>
        {guestState?.error && (
          <p role="alert" className="mt-3 text-sm text-danger">
            {guestState.error}
          </p>
        )}
      </form>

      {emailEnabled && (
        <>
          <div className="flex items-center gap-3 text-sm text-muted">
            <span className="h-px flex-1 bg-ink-3" />
            ou com e-mail
            <span className="h-px flex-1 bg-ink-3" />
          </div>

          <form action={formAction} className="grid gap-4">
            <input type="hidden" name="intent" value={mode} />
            <div className="grid gap-1.5">
              <label htmlFor="email" className="text-sm font-semibold">
                E-mail
              </label>
              <input id="email" name="email" type="email" autoComplete="email" required className={field} />
            </div>
            <div className="grid gap-1.5">
              <label htmlFor="password" className="text-sm font-semibold">
                Senha
              </label>
              <input
                id="password"
                name="password"
                type="password"
                minLength={8}
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                required
                className={field}
              />
            </div>
            {state?.error && (
              <p role="alert" className="text-sm text-danger">
                {state.error}
              </p>
            )}
            {state?.notice && <p className="text-sm text-text">{state.notice}</p>}
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg border border-ink-3 px-6 py-3 font-semibold transition-colors hover:bg-ink-2 disabled:opacity-60"
            >
              {pending ? "Aguarde…" : mode === "signin" ? "Entrar" : "Criar conta"}
            </button>
          </form>

          <p className="text-center text-sm text-muted">
            {mode === "signin" ? "Ainda não tem conta?" : "Já tem conta?"}{" "}
            <button
              type="button"
              onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
              className="font-semibold text-text underline decoration-ink-3 underline-offset-4"
            >
              {mode === "signin" ? "Criar conta" : "Entrar"}
            </button>
          </p>
        </>
      )}
    </div>
  );
}
