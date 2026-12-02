import { redirect } from "next/navigation";
import { signOut } from "@/app/actions";
import { Wordmark } from "@/components/wordmark";
import { Workbench } from "@/components/workbench";
import { config } from "@/lib/config";
import { usageStatus } from "@/lib/rate-limit";
import { getCurrentUser } from "@/lib/session";
import { listReplies, recentTimestamps } from "@/lib/store";

// A sessão decide o que a página mostra: não há casca estática útil para pré-renderizar.
export const instant = false;

export default async function Home() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [history, timestamps] = await Promise.all([
    listReplies(user.id),
    recentTimestamps(user.id),
  ]);
  const usage = usageStatus(timestamps, config.dailyLimit);

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-ink-2">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Wordmark />
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden max-w-48 truncate text-muted sm:inline" title={user.label}>
              {user.label}
            </span>
            <form action={signOut}>
              <button
                type="submit"
                className="rounded-md px-3 py-1.5 text-muted transition-colors hover:bg-ink-1 hover:text-text"
              >
                Sair
              </button>
            </form>
          </div>
        </div>
      </header>

      {config.aiProvider === "mock" && (
        <p className="border-b border-ink-2 bg-ink-1 px-5 py-2 text-center text-sm text-muted">
          Modo demonstração: as respostas vêm de modelos fixos, sem chamar uma IA.
        </p>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8 sm:py-12">
        <Workbench initialHistory={history} initialUsage={usage} />
      </main>

      <footer className="border-t border-ink-2 px-5 py-5 text-center text-xs text-muted sm:px-8">
        Projeto demonstrativo de portfólio. Use só mensagens fictícias.
      </footer>
    </div>
  );
}
