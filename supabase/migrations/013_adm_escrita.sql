-- 013_adm_escrita.sql — Escrita do ADM do Dalet Estudos.
-- ORDEM: rodar este SQL ANTES de publicar o código novo do ADM
-- (api/adm/acoes.ts, dashboard.ts e publico.ts). O código tolera
-- a ausência destas tabelas/colunas sem derrubar o painel, mas as
-- ações de escrita só funcionam depois deste SQL.
-- Idempotente: rodar de novo não duplica, não apaga e NÃO desfaz
-- escolha do dono (módulo desligado continua desligado, estudo
-- desligado continua desligado, tema escolhido continua o mesmo).
-- Nenhum conteúdo privado é tocado aqui: nada de anotação, oração,
-- favorito ou leitura de ninguém — só tabelas do próprio ADM.
-- Esperado na PRIMEIRA vez, na conferência do final:
-- modulos = 45, ligados = 45, avisos_ativos = 0,
-- tema = 'atual', donos = 1.
-- (Se rodar de novo depois de o dono desligar módulo ou trocar o
-- tema, ligados/tema mostram a escolha dele, não o padrão.)

-- Módulo ligado/desligado pelo ADM. Na primeira vez todos entram
-- ligados (default true); rodar de novo não religa quem foi
-- desligado, porque a coluna já existe e nada aqui faz update.
alter table public.dalet_adm_modulos
  add column if not exists ligado boolean not null default true;

-- Acesso: user_id liga a linha ao usuário do Supabase Auth (para
-- remover de verdade depois) e estudo_ligado é a chave do Modo
-- Estudo daquela pessoa. Linhas novas serão gravadas explicitamente
-- pelo servidor; nenhum backfill aqui reativa quem o dono desligou.
alter table public.dalet_adm_acessos
  add column if not exists user_id uuid;
alter table public.dalet_adm_acessos
  add column if not exists estudo_ligado boolean not null default true;

-- Aviso curto mostrado no aplicativo. No máximo UM ativo por vez,
-- garantido pelo índice único parcial abaixo (não só pelo código).
create table if not exists public.dalet_adm_avisos (
  id uuid primary key default gen_random_uuid(),
  texto text not null check (char_length(texto) between 1 and 280),
  ativo boolean not null default false,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create unique index if not exists dalet_adm_avisos_um_ativo
  on public.dalet_adm_avisos (ativo)
  where ativo;

-- Configurações simples chave/valor do ADM (hoje: o tema).
create table if not exists public.dalet_adm_config (
  chave text primary key,
  valor text not null,
  atualizado_em timestamptz not null default now()
);

-- Tema inicial. "on conflict do nothing": rodar de novo não volta
-- o tema para 'atual' se o dono já tiver escolhido outro.
insert into public.dalet_adm_config (chave, valor)
values ('tema', 'atual')
on conflict (chave) do nothing;

-- Tranca igual à 012: RLS ligado e nenhuma política pública =
-- ninguém lê nem escreve pela chave pública (anon/authenticated).
-- Só o servidor (service_role) passa, conferindo o dono antes.
alter table public.dalet_adm_avisos enable row level security;
alter table public.dalet_adm_config enable row level security;

-- Conferência final (primeira vez: modulos 45, ligados 45,
-- avisos_ativos 0, tema 'atual', donos 1):
select
  (select count(*) from public.dalet_adm_modulos) as modulos,
  (select count(*) from public.dalet_adm_modulos where ligado) as ligados,
  (select count(*) from public.dalet_adm_avisos where ativo) as avisos_ativos,
  (select valor from public.dalet_adm_config where chave = 'tema') as tema,
  (select count(*) from public.dalet_adm_donos) as donos;
