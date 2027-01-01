-- ============================================================================
-- Dalet Estudos — 011_telao.sql
-- Telão Fase 1 (1 jan 2027, visual aprovado por Genildo): o pregador
-- controla pelo celular/computador e a TV/projetor mostra só o
-- versículo em letra grande, por um link próprio sem login na TV.
-- ----------------------------------------------------------------------------
-- COMO RODAR: cole este arquivo inteiro no SQL Editor do Supabase
-- (Dashboard > SQL Editor > New query) e clique em Run. Pode rodar 2x:
-- tabela/índice IF NOT EXISTS e funções CREATE OR REPLACE — idempotente.
-- Pré-requisito: conta por convite já ativa (auth.users existe).
--
-- RESULTADO ESPERADO: sucesso, sem linhas de dados. Cria 1 tabela
-- VAZIA (dalet_telao) e 4 RPCs. Nenhum telão nasce aqui: o telão de
-- cada conta nasce no primeiro uso, pela RPC dalet_telao_meu.
-- Rodar de novo: mesmo sucesso, nada duplicado e nenhum dado apagado.
--
-- SEGURANÇA (o desenho importa):
-- - A tabela NÃO é lida nem escrita direto por anon/authenticated:
--   RLS ligada sem política de acesso e privilégios revogados.
--   Ninguém lista os códigos dos telões dos outros.
-- - A TV (anon, sem login) só chama dalet_telao_ler(codigo): recebe o
--   estado daquele código exato, nada mais. Sem o código, nada.
-- - Só o dono da conta (auth.uid) cria, salva e troca o link do
--   próprio telão, pelas RPCs dalet_telao_meu / dalet_telao_salvar /
--   dalet_telao_novo_link. O link da TV não dá acesso à conta,
--   biblioteca nem anotações.
-- - "Novo link" troca o código: o endereço antigo para de funcionar.
-- - O estado é pequeno (versículo + capítulo para anterior/próximo);
--   a RPC recusa estado maior que 32 KB.
-- NÃO contém chaves, senhas ou dados do projeto. NÃO toca em nenhuma
-- tabela existente.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Tabela: um telão por conta
-- ---------------------------------------------------------------------------
create table if not exists public.dalet_telao (
  -- Código do link da TV (16 hex de UUID aleatório). É a chave do
  -- endereço dalet-estudos.vercel.app/telao/<codigo>.
  codigo text primary key,
  -- Dono: a conta que controla. Um telão por conta (unique).
  dono uuid not null unique references auth.users (id) on delete cascade,
  -- O que está no ar: { tipo: 'espera' | 'preto' | 'versiculo', ... }.
  estado jsonb not null default '{"tipo":"espera","tamanho":100,"tema":"escuro"}'::jsonb,
  atualizado_em timestamptz not null default now()
);

comment on table public.dalet_telao is
  'Telão Fase 1 (migration 011): um telão por conta; TV lê só pela RPC dalet_telao_ler(codigo), dono controla pelas RPCs dalet_telao_meu/salvar/novo_link. Sem acesso direto à tabela.';

alter table public.dalet_telao enable row level security;
revoke all on table public.dalet_telao from anon, authenticated;

-- Código novo: 16 caracteres hexadecimais de um UUID aleatório.
create or replace function public.dalet_telao_codigo_novo()
returns text
language sql volatile
set search_path = public
as $$
  select substr(replace(gen_random_uuid()::text, '-', ''), 1, 16);
$$;
revoke all on function public.dalet_telao_codigo_novo() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. RPC do dono: meu telão (cria no primeiro uso)
-- ---------------------------------------------------------------------------
create or replace function public.dalet_telao_meu()
returns table (codigo text, estado jsonb, atualizado_em timestamptz)
language plpgsql security definer
set search_path = public
as $$
declare
  v_dono uuid := auth.uid();
begin
  if v_dono is null then
    raise exception 'Entre na sua conta para usar o Telão.';
  end if;
  insert into public.dalet_telao (codigo, dono)
  values (public.dalet_telao_codigo_novo(), v_dono)
  on conflict (dono) do nothing;
  return query
    select t.codigo, t.estado, t.atualizado_em
    from public.dalet_telao t
    where t.dono = v_dono;
end;
$$;
revoke all on function public.dalet_telao_meu() from public, anon;
grant execute on function public.dalet_telao_meu() to authenticated;

-- ---------------------------------------------------------------------------
-- 3. RPC do dono: salvar o que está no ar
-- ---------------------------------------------------------------------------
create or replace function public.dalet_telao_salvar(p_estado jsonb)
returns table (codigo text, estado jsonb, atualizado_em timestamptz)
language plpgsql security definer
set search_path = public
as $$
declare
  v_dono uuid := auth.uid();
begin
  if v_dono is null then
    raise exception 'Entre na sua conta para usar o Telão.';
  end if;
  if p_estado is null
     or jsonb_typeof(p_estado) <> 'object'
     or coalesce(p_estado ->> 'tipo', '') not in ('espera', 'preto', 'versiculo')
     or pg_column_size(p_estado) > 32768 then
    raise exception 'Estado do Telão inválido.';
  end if;
  insert into public.dalet_telao (codigo, dono, estado, atualizado_em)
  values (public.dalet_telao_codigo_novo(), v_dono, p_estado, now())
  on conflict (dono) do update
    set estado = excluded.estado, atualizado_em = now();
  return query
    select t.codigo, t.estado, t.atualizado_em
    from public.dalet_telao t
    where t.dono = v_dono;
end;
$$;
revoke all on function public.dalet_telao_salvar(jsonb) from public, anon;
grant execute on function public.dalet_telao_salvar(jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- 4. RPC do dono: novo link (invalida o endereço antigo)
-- ---------------------------------------------------------------------------
create or replace function public.dalet_telao_novo_link()
returns table (codigo text, estado jsonb, atualizado_em timestamptz)
language plpgsql security definer
set search_path = public
as $$
declare
  v_dono uuid := auth.uid();
begin
  if v_dono is null then
    raise exception 'Entre na sua conta para usar o Telão.';
  end if;
  insert into public.dalet_telao (codigo, dono)
  values (public.dalet_telao_codigo_novo(), v_dono)
  on conflict (dono) do update
    set codigo = public.dalet_telao_codigo_novo(), atualizado_em = now();
  return query
    select t.codigo, t.estado, t.atualizado_em
    from public.dalet_telao t
    where t.dono = v_dono;
end;
$$;
revoke all on function public.dalet_telao_novo_link() from public, anon;
grant execute on function public.dalet_telao_novo_link() to authenticated;

-- ---------------------------------------------------------------------------
-- 5. RPC da TV (sem login): ler o estado daquele código exato
-- ---------------------------------------------------------------------------
create or replace function public.dalet_telao_ler(p_codigo text)
returns table (estado jsonb, atualizado_em timestamptz)
language sql security definer stable
set search_path = public
as $$
  select t.estado, t.atualizado_em
  from public.dalet_telao t
  where t.codigo = lower(trim(coalesce(p_codigo, '')))
  limit 1;
$$;
revoke all on function public.dalet_telao_ler(text) from public;
grant execute on function public.dalet_telao_ler(text) to anon, authenticated;
