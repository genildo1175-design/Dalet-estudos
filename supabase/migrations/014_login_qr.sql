-- 014_login_qr.sql — Login por QR code do Dalet Estudos.
-- ORDEM: rodar este SQL ANTES de publicar o código do login por
-- QR (api/conta/login-qr.ts, Conta e ADM). Sem esta tabela, o
-- servidor responde erro honesto e nenhum código é criado.
-- Idempotente: rodar de novo não apaga código, não reativa
-- código usado/cancelado e não muda validade nenhuma.
-- Segurança: a tabela guarda só o HASH (SHA-256) do código
-- temporário. O código em si aparece uma vez no QR da tela de
-- quem gerou; senha e token de sessão nunca entram aqui.
-- Nenhum conteúdo privado é tocado: nada de anotação, oração,
-- favorito ou leitura de ninguém.
-- Esperado na PRIMEIRA vez, na conferência do final:
-- codigos = 0, pendentes = 0, politicas_publicas = 0.
-- (Rodando de novo depois do uso, codigos/pendentes mostram o
-- estado real; politicas_publicas continua 0.)

create table if not exists public.dalet_login_qr (
  id uuid primary key default gen_random_uuid(),
  -- SHA-256 em hexadecimal do código aleatório de 32 bytes.
  codigo_hash text not null unique
    check (codigo_hash ~ '^[0-9a-f]{64}$'),
  tipo text not null
    check (tipo in ('outro-aparelho', 'convite')),
  -- Quem vai entrar. Num convite novo a conta Auth pode ainda
  -- não existir, por isso user_id pode nascer vazio e é ligado
  -- quando a pessoa confirma. Apagar a conta apaga os códigos.
  user_id uuid references auth.users (id) on delete cascade,
  -- Quem gerou: o próprio usuário (outro aparelho) ou o dono
  -- (convite no ADM). Serve para status e cancelamento.
  gerado_por uuid references auth.users (id) on delete cascade,
  gerador_aparelho_id text,
  email text not null,
  nome text,
  estado text not null default 'pendente'
    check (estado in ('pendente', 'usado', 'cancelado', 'expirado', 'falhou')),
  tentativas_confirmacao integer not null default 0
    check (tentativas_confirmacao >= 0),
  expira_em timestamptz not null,
  criado_em timestamptz not null default now(),
  usado_em timestamptz,
  cancelado_em timestamptz,
  aparelho_id text,
  aparelho_nome text,
  -- Como a sessão será criada no Supabase Auth na confirmação:
  -- 'magiclink' para quem já tem conta, 'invite' para convite
  -- ainda pendente. Nenhum token do Auth fica guardado aqui.
  auth_tipo text not null default 'magiclink'
    check (auth_tipo in ('magiclink', 'invite')),
  check (tipo <> 'outro-aparelho' or user_id is not null),
  check (expira_em > criado_em)
);

create index if not exists dalet_login_qr_estado_expira_idx
  on public.dalet_login_qr (estado, expira_em);
create index if not exists dalet_login_qr_gerado_por_idx
  on public.dalet_login_qr (gerado_por, criado_em desc);
create index if not exists dalet_login_qr_email_tipo_estado_idx
  on public.dalet_login_qr (email, tipo, estado);

-- Tranca igual às tabelas do ADM: RLS ligado e nenhuma política
-- pública = ninguém lê nem escreve pela chave pública
-- (anon/authenticated). Só o servidor (service_role) passa,
-- conferindo sessão/dono/código antes de cada passo.
alter table public.dalet_login_qr enable row level security;
revoke all on table public.dalet_login_qr from public, anon, authenticated;
grant all on table public.dalet_login_qr to service_role;

-- Consumo atômico e de uso único: uma só chamada muda
-- 'pendente' dentro da validade para 'usado'. Duas confirmações
-- ao mesmo tempo: uma ganha a linha, a outra recebe vazio.
-- A sessão do Supabase Auth é criada pelo servidor logo depois;
-- se ela falhar, o servidor marca 'falhou' e o código não volta
-- a valer (gera-se outro QR).
create or replace function public.dalet_login_qr_consumir(
  p_codigo_hash text,
  p_aparelho_id text,
  p_aparelho_nome text
)
returns setof public.dalet_login_qr
language sql
security definer
set search_path = public
as $$
  update public.dalet_login_qr
     set estado = 'usado',
         usado_em = now(),
         aparelho_id = p_aparelho_id,
         aparelho_nome = p_aparelho_nome,
         tentativas_confirmacao = tentativas_confirmacao + 1
   where codigo_hash = p_codigo_hash
     and estado = 'pendente'
     and expira_em > now()
     and tentativas_confirmacao < 5
  returning *;
$$;

revoke all on function public.dalet_login_qr_consumir(text, text, text)
  from public, anon, authenticated;
grant execute on function public.dalet_login_qr_consumir(text, text, text)
  to service_role;

-- Conferência final (primeira vez: codigos 0, pendentes 0,
-- politicas_publicas 0):
select
  (select count(*) from public.dalet_login_qr) as codigos,
  (select count(*) from public.dalet_login_qr
    where estado = 'pendente' and expira_em > now()) as pendentes,
  (select count(*) from pg_policies
    where schemaname = 'public' and tablename = 'dalet_login_qr')
    as politicas_publicas;
