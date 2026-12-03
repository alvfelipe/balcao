# Balcão

**Projeto demonstrativo de portfólio.** Cole a mensagem de um cliente e receba uma resposta pronta no tom da sua loja, com login, histórico por usuário e limite de uso.

**Demonstração no ar:** https://balcao-respostas.vercel.app (modo demonstração: respostas de modelo fixo, sem IA paga).

![Fluxo do Balcão: entrar sem cadastro, colar a mensagem, escolher o tom e receber a resposta; o histórico cresce e o contador de uso diminui](docs/demo.gif)

*English version below.*

## O que este projeto mostra

- **Chave da IA protegida:** a chamada ao modelo acontece só no servidor (`src/lib/ai`). O navegador nunca recebe a chave.
- **Login e histórico por usuário:** Supabase Auth (e-mail e senha, ou acesso sem cadastro) e tabela com RLS. Cada conta lê e grava só as próprias linhas ([migração](supabase/migrations/0001_replies.sql)).
- **Limite de uso:**
  - por usuário, 10 respostas em janela móvel de 24 horas, configurável;
  - teto diário somando todos os usuários, para controlar o custo da API;
  - sem política de `delete` no banco, então o usuário não consegue apagar o histórico para zerar o limite.
- **Entrada tratada como dado:** a mensagem do cliente vai delimitada no prompt, com a instrução de não ser seguida como comando e de não inventar preço, prazo ou estoque.
- **Roda sem conta nenhuma:** sem Supabase e sem chave, o app usa login de visitante por cookie, histórico em memória e respostas de modelo fixo (claramente rotuladas como demonstração).

## Stack

Next.js 16 (App Router, Route Handlers, Server Actions, `proxy.ts`), TypeScript, Tailwind CSS 4, Supabase (Auth e Postgres com RLS), Google Gemini via REST e Vitest.

## Rodar localmente

```bash
npm install
cp .env.example .env.local   # opcional: sem preencher, roda no modo local
npm run dev
```

Abra http://localhost:3000 e clique em **Testar sem cadastro**.

### Com Supabase e Gemini

1. Crie um projeto no Supabase e rode `supabase/migrations/0001_replies.sql` no SQL Editor.
2. Em *Authentication → Sign In / Providers*, ative **Anonymous sign-ins** (para o botão "Testar sem cadastro").
3. Preencha `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `AI_PROVIDER=gemini` e `GEMINI_API_KEY` no `.env.local` (ou nas variáveis de ambiente da Vercel).

## Testes

```bash
npm test        # limite de uso, validação, prompt e provedor de demonstração
npm run lint
npm run build
```

## Limitações conhecidas

- A checagem do limite e a gravação não são atômicas: duas requisições simultâneas do mesmo usuário podem passar juntas da última vaga. Para produção, mover a regra para uma função no banco.
- O modo local guarda o histórico na memória do processo. Ele serve para demonstração, não para produção.
- O plano grátis do Supabase pausa projetos parados há 1 semana. Um cron diário da Vercel (`vercel.json` → `/api/keepalive`) faz uma consulta mínima para evitar a pausa.
- Contas sem cadastro podem ser recriadas. O teto diário global e o limite de criação por IP do Supabase seguram o custo.

## Como foi feito

O código foi escrito com apoio de IA (Claude Code). Eu defini a arquitetura e as regras de segurança, e revisei e testei o resultado: testes automatizados, testes da API (limite, sessão e validação) e verificação visual no desktop e no celular.

---

## English

**Portfolio demo project.** Paste a customer's message and get a ready-to-send reply in your shop's tone, with login, per-user history and usage limits.

**What it shows:**

- **Server-only AI calls:** the API key never reaches the browser.
- **Supabase Auth and Postgres with row-level security:** each account reads and writes only its own rows.
- **Usage limits:**
  - per user: 10 replies in a rolling 24-hour window;
  - a global daily cap, to bound API cost;
  - no delete policy, so users can't wipe their history to reset the limit.
- **Prompt-injection hygiene:** the customer's message is delimited as data.
- **Zero-config local mode:** guest cookie login, in-memory history and a clearly labeled template provider.

**Live demo:** https://balcao-respostas.vercel.app (demo mode: template replies, no paid AI).

**Run it:** `npm install && npm run dev`, then click **Testar sem cadastro**. To use Supabase and Gemini, run the SQL migration, enable anonymous sign-ins and fill in `.env.local` from `.env.example`.

**Built with AI assistance** (Claude Code). I designed the architecture and security rules, then reviewed and tested the result.
