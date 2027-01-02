-- 012_adm_base.sql — Base do dashboard ADM do Dalet Estudos.
-- Rodar uma vez no SQL Editor do Supabase (Genildo). Idempotente:
-- rodar de novo não duplica nem apaga. Esperado ao final:
-- donos = 1, acessos >= 1, modulos = 45.
-- Nenhuma tabela de conteúdo privado é tocada aqui.

create table if not exists public.dalet_adm_donos (
  user_id uuid primary key,
  email text not null,
  criado_em timestamptz not null default now()
);

create table if not exists public.dalet_adm_acessos (
  id uuid primary key default gen_random_uuid(),
  nome text,
  email text not null unique,
  papel text not null default 'testador' check (papel in ('dono','testador')),
  ativo boolean not null default true,
  estudo_ate date,
  valido_ate date,
  convite_estado text not null default 'aceito'
    check (convite_estado in ('pendente','aceito','cancelado')),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table if not exists public.dalet_adm_modulos (
  modulo_id text primary key,
  nome text not null,
  estado text not null default 'no ar',
  acesso text not null default 'estudo'
    check (acesso in ('simples+estudo','estudo','dono','desligado')),
  atualizado_em timestamptz not null default now()
);

create table if not exists public.dalet_adm_acoes (
  id uuid primary key default gen_random_uuid(),
  acao text not null,
  alvo text,
  criado_em timestamptz not null default now()
);

-- Tranca: sem política para anon/authenticated = ninguém lê nem
-- escreve pela chave pública. Só o servidor (service_role) passa,
-- e ele confere o dono antes de entregar qualquer dado.
alter table public.dalet_adm_donos enable row level security;
alter table public.dalet_adm_acessos enable row level security;
alter table public.dalet_adm_modulos enable row level security;
alter table public.dalet_adm_acoes enable row level security;

-- Dono: a conta já existente do Genildo. Se o e-mail da conta for
-- outro, troque só esta linha antes de rodar.
insert into public.dalet_adm_donos (user_id, email)
select id, email from auth.users
where lower(email) = 'genildo1175@gmail.com'
on conflict (user_id) do nothing;

insert into public.dalet_adm_acessos (nome, email, papel, ativo, convite_estado)
values ('Genildo', 'genildo1175@gmail.com', 'dono', true, 'aceito')
on conflict (email) do nothing;

-- Todos os módulos da plataforma: estado e acesso de cada um.
insert into public.dalet_adm_modulos (modulo_id, nome, estado, acesso) values
  ('inicio', 'Início', 'no ar', 'simples+estudo'),
  ('descobrir', 'Descobrir', 'no ar', 'simples+estudo'),
  ('leitura-biblica', 'Leitor Bíblico', 'no ar', 'simples+estudo'),
  ('devocional', 'Devocional', 'no ar', 'simples+estudo'),
  ('central-oracao', 'Central De Oração', 'no ar', 'simples+estudo'),
  ('conta-sincronizacao', 'Conta E Sincronização', 'no ar', 'simples+estudo'),
  ('downloads', 'Downloads', 'no ar', 'simples+estudo'),
  ('comparador-traducoes', 'Comparador de Traduções', 'no ar', 'estudo'),
  ('biblioteca-biblica', 'Biblioteca', 'no ar', 'simples+estudo'),
  ('podcast-dalet', 'Podcast', 'no ar', 'estudo'),
  ('radio-dalet', 'Rádio Dalet', 'no ar', 'estudo'),
  ('pregacao-dalet', 'Pregação', 'no ar', 'estudo'),
  ('pesquisa-avancada', 'Pesquisa Avançada', 'no ar', 'estudo'),
  ('concordancia-biblica', 'Concordância Bíblica', 'no ar', 'estudo'),
  ('dicionario-strong', 'Dicionário Strong', 'no ar', 'estudo'),
  ('laboratorio-idiomas', 'Laboratório de Idiomas', 'no ar', 'estudo'),
  ('hebraico-biblico', 'Hebraico Bíblico', 'no ar', 'estudo'),
  ('lexico-hebraico', 'Léxico Hebraico', 'no ar', 'estudo'),
  ('grego-biblico', 'Grego Bíblico', 'no ar', 'estudo'),
  ('lexico-grego', 'Léxico Grego', 'no ar', 'estudo'),
  ('analise-morfologica', 'Análise Morfológica', 'no ar', 'estudo'),
  ('analise-sintatica', 'Análise Sintática', 'no ar', 'estudo'),
  ('biblia-interlinear', 'Bíblia Interlinear', 'no ar', 'estudo'),
  ('exegese', 'Exegese', 'no ar', 'estudo'),
  ('laboratorio-exegese', 'Laboratório de Exegese', 'no ar', 'estudo'),
  ('centro-estudos', 'Centro de Estudos', 'no ar', 'estudo'),
  ('laboratorio-hermeneutica', 'Laboratório de Hermenêutica', 'no ar', 'estudo'),
  ('referencias-cruzadas', 'Referências Cruzadas', 'no ar', 'estudo'),
  ('simbolismo-tipologia', 'Simbolismo e Tipologia Bíblica', 'no ar', 'estudo'),
  ('assistente-investigacao', 'Assistente de Investigação Bíblica', 'no ar', 'simples+estudo'),
  ('atlas-biblico', 'Atlas Bíblico', 'no ar', 'estudo'),
  ('arqueologia-biblica', 'Arqueologia Bíblica', 'no ar', 'estudo'),
  ('cronologia-biblica', 'Linha do Tempo Bíblica', 'no ar', 'estudo'),
  ('calendario-festas', 'Os Tempos De Deus', 'no ar', 'estudo'),
  ('escatologia', 'Escatologia', 'no ar', 'estudo'),
  ('tabernaculo-templo', 'Tabernáculo e Templo', 'no ar', 'estudo'),
  ('genealogias-biblicas', 'Genealogias', 'no ar', 'estudo'),
  ('dicionario-nomes', 'Nomes', 'no ar', 'estudo'),
  ('enciclopedia-personagens', 'Enciclopédia de Personagens', 'no ar', 'estudo'),
  ('povos-civilizacoes', 'Povos e Civilizações', 'no ar', 'estudo'),
  ('notas-estudo', 'Anotações', 'no ar', 'simples+estudo'),
  ('sistema-visual', 'Sistema Visual', 'no ar', 'estudo'),
  ('telao', 'Telão', 'no ar', 'estudo'),
  ('biblioteca-modulos', 'Todas as ferramentas', 'no ar', 'estudo'),
  ('adm', 'ADM', 'no ar', 'dono')
on conflict (modulo_id) do update
  set nome = excluded.nome, acesso = excluded.acesso, atualizado_em = now();

-- Conferência (total esperado: donos 1, modulos 45):
select
  (select count(*) from public.dalet_adm_donos) as donos,
  (select count(*) from public.dalet_adm_acessos) as acessos,
  (select count(*) from public.dalet_adm_modulos) as modulos;
