-- Histórico de respostas geradas. Cada usuário só lê e grava as próprias linhas (RLS).

create table if not exists public.replies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  customer_message text not null check (char_length(customer_message) between 3 and 1500),
  tone text not null check (tone in ('cordial', 'caloroso', 'direto')),
  business text not null default '' check (char_length(business) <= 200),
  reply text not null,
  provider text not null,
  created_at timestamptz not null default now()
);

create index if not exists replies_user_created_idx
  on public.replies (user_id, created_at desc);

alter table public.replies enable row level security;

create policy "Ler as próprias respostas"
  on public.replies for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Gravar as próprias respostas"
  on public.replies for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- Sem política de update ou delete: o usuário não consegue apagar linhas para zerar o limite.

-- Total de respostas nas últimas 24 h, de todos os usuários. Expõe só um número,
-- usado pelo app como teto de custo da API de IA.
create or replace function public.replies_last_24h_total()
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select count(*) from public.replies where created_at > now() - interval '24 hours';
$$;

revoke all on function public.replies_last_24h_total() from public, anon;
grant execute on function public.replies_last_24h_total() to authenticated;
