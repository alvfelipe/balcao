import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { Wordmark } from "@/components/wordmark";
import { config, isSupabaseEnabled } from "@/lib/config";
import { getCurrentUser } from "@/lib/session";

// A sessão decide o que a página mostra: não há casca estática útil para pré-renderizar.
export const instant = false;

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/");

  return (
    <main className="mx-auto grid w-full max-w-5xl flex-1 content-center items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1fr_24rem] lg:gap-20">
      <div>
        <Wordmark size="lg" />
        <p className="mt-6 max-w-md text-xl leading-relaxed text-text/90 text-pretty">
          Cole a mensagem de um cliente e receba uma resposta pronta no tom da sua loja.
        </p>
        <ul className="mt-8 grid max-w-md gap-3 text-muted">
          <li>Cada conta vê só o próprio histórico.</li>
          <li>
            Até {config.dailyLimit} respostas a cada 24 horas por conta, para manter o custo da IA
            sob controle.
          </li>
          <li>A chave da IA fica no servidor; o navegador nunca a recebe.</li>
        </ul>
      </div>

      <div className="rounded-xl border border-ink-2 bg-ink-1 p-6 sm:p-8">
        <LoginForm emailEnabled={isSupabaseEnabled} />
      </div>
    </main>
  );
}
