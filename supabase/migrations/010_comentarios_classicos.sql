-- ============================================================================
-- Dalet Estudos — 010_comentarios_classicos.sql
-- Base genérica de comentários clássicos completos (primeiro uso:
-- Matthew Henry, Commentary on the Whole Bible, texto integral)
-- ----------------------------------------------------------------------------
-- COMO RODAR: cole este arquivo inteiro no SQL Editor do Supabase
-- (Dashboard > SQL Editor > New query) e clique em Run. Pode rodar 2x:
-- tabelas/índices IF NOT EXISTS, funções CREATE OR REPLACE e políticas
-- recriadas — ou seja, idempotente.
-- Pré-requisito: 001 aplicada (dalet_books e dalet_set_updated_at).
-- A função de tirar acentos é própria desta migration: a
-- dalet_unaccent_latin da 002 tem o mapa desalinhado e apaga o 'ç'
-- (medido em prova local: 'criação' virava 'criaao', e a busca por
-- 'criacao' devolvia 0). Não mexemos na função antiga aqui, para não
-- mudar a busca do Strong fora de escopo; fica registrado. A 009 continua RESERVADA à busca sem acento da Bíblia;
-- esta é a 010 e não a atropela.
--
-- RESULTADO ESPERADO: sucesso, sem linhas de dados. Cria 3 tabelas
-- VAZIAS (obras, seções, lotes), índices, RLS de leitura pública e
-- 4 RPCs de leitura. Nenhum texto de comentário entra nesta migration;
-- o conteúdo vem depois, lote a lote, em arquivos SQL próprios.
-- Rodar de novo: mesmo sucesso, nada duplicado e nenhum dado apagado.
--
-- SEGURANÇA: leitura pública (anon/authenticated) nas 3 tabelas e nas
-- RPCs; INSERT/UPDATE/DELETE revogados para anon/authenticated.
-- Escrita só pelo SQL Editor (dono do projeto), como no restante da
-- base. NÃO contém chaves, senhas ou dados do projeto. NÃO toca em
-- verses, verses_cvc, strong_entries, dalet_books nem em nenhuma
-- tabela existente — só referencia dalet_books(id) como chave
-- estrangeira de leitura.
--
-- CORREÇÃO DE NOME (16 dez 2026, 18:36 -03): a primeira rodada
-- desta migration no Supabase de Genildo falhou com ERROR 42703
-- (column "title" does not exist), porque a base já tinha tabelas
-- legadas dalet_commentary_authors e dalet_commentary_sections
-- (schema antigo, com section_title/text_pt), e o CREATE TABLE
-- IF NOT EXISTS pulou a sections legada. As tabelas legadas NÃO
-- são apagadas, renomeadas nem alteradas aqui. Para não colidir,
-- todos os objetos novos usam o prefixo dalet_full_commentary_*:
-- dalet_full_commentary_works, dalet_full_commentary_sections,
-- dalet_full_commentary_batches e RPCs/funções/índices/políticas
-- no mesmo prefixo.
--
-- DESENHO (plano de 16 dez 2026, henry-piloto/PLANO-HENRY-COMPLETO.md):
-- tabelas genéricas servem depois para outros clássicos completos
-- (Gill, Clarke, Jamieson/Fausset/Brown) sem migration nova de
-- estrutura. Uma linha por seção/faixa de versículos, id
-- determinístico (ex.: 'henry-completo:gen:1:1-2:1') para lote
-- idempotente com ON CONFLICT. Autoria honesta por seção: no Henry,
-- Gênesis–Atos é do próprio Henry e Romanos–Apocalipse é dos
-- continuadores — o campo authorship carrega isso linha a linha.
-- Busca sem acento desde o nascimento: dois vetores gerados sobre o
-- texto sem acentos (portuguese para busca universal, simple para
-- palavra inteira), com índices GIN.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 0. Tirar acentos para busca (função própria, mapa conferido)
--    lower() primeiro; depois translate só com minúsculas acentuadas,
--    fonte e destino com o mesmo comprimento (50 caracteres).
-- ---------------------------------------------------------------------------
create or replace function public.dalet_full_commentary_unaccent(p_value text)
returns text
language sql immutable
set search_path = public
as $$
  select translate(
    lower(coalesce(p_value, '')),
    'áàâãäåāăąéèêëēĕėęěíìîïĩīĭįóòôõöøōŏőúùûüũūŭůűųýÿŷñç',
    'aaaaaaaaaeeeeeeeeeiiiiiiiiooooooooouuuuuuuuuuyyync'
  );
$$;

-- ---------------------------------------------------------------------------
-- 1. Obras: catálogo dos comentários completos
-- ---------------------------------------------------------------------------
create table if not exists public.dalet_full_commentary_works (
  -- Id estável da obra, ex.: 'henry-completo'.
  id text primary key,
  -- Autor principal no catálogo do aplicativo, ex.: 'matthew-henry'.
  author_id text not null,
  author_name text not null,
  title text not null,
  -- Cobertura declarada com honestidade, ex.: 'Bíblia inteira, lote a
  -- lote; Romanos–Apocalipse pelos continuadores de Henry'.
  coverage_declared text not null default '',
  -- Edição-fonte do original e onde conferir.
  source_edition text not null default '',
  source_url text not null default '',
  license text not null default '',
  -- Selo visível da tradução, ex.: 'Tradução por IA · não revisada'.
  translation_label text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.dalet_full_commentary_works is
  'Catálogo de obras de comentário clássico completo (migration 010). Uma linha por obra; as seções vivem em dalet_full_commentary_sections.';

-- ---------------------------------------------------------------------------
-- 2. Seções: uma linha por seção/faixa de versículos traduzida
-- ---------------------------------------------------------------------------
create table if not exists public.dalet_full_commentary_sections (
  -- Id determinístico: obra:livro:capítulo:faixa:ordem, ex.:
  -- 'henry-completo:gen:1:1-2:1'. Introdução de capítulo usa faixa
  -- 'intro', ex.: 'henry-completo:gen:1:intro:0'.
  id text primary key,
  work_id text not null references public.dalet_full_commentary_works (id),
  -- Livro no catálogo canônico do projeto (dalet_books, migration 001).
  book_id text not null references public.dalet_books (id),
  book_order integer not null check (book_order between 1 and 66),
  -- Capítulo; NULL só para introdução de livro/obra sem capítulo.
  chapter integer check (chapter is null or chapter >= 1),
  -- Faixa de versículos da seção; NULL na introdução de capítulo/livro.
  verse_start integer check (verse_start is null or verse_start >= 1),
  verse_end integer check (verse_end is null or verse_end >= 1),
  -- Ordem dentro do capítulo (0 = introdução, 1..n = seções).
  section_order integer not null check (section_order >= 0),
  kind text not null check (kind in ('section', 'chapter_intro', 'book_intro')),
  title text not null default '',
  -- Bloco de versículos citado pelo autor, vertido por nós quando
  -- entra; NULL quando a seção não traz citação ou ela foi omitida
  -- com declaração. Nunca colar tradução moderna protegida aqui.
  quote_text text,
  -- Exposição traduzida, parágrafos separados por linha em branco.
  body text not null,
  -- Contagens conferidas por script antes do lote (pega resumo
  -- disfarçado e parágrafo perdido na conversão).
  paragraph_count integer not null check (paragraph_count >= 1),
  word_count integer not null check (word_count >= 1),
  -- Autoria honesta da seção: 'henry' | 'continuadores' no Henry;
  -- genérico para outras obras ('autor' | 'continuadores').
  authorship text not null check (authorship in ('autor', 'henry', 'continuadores')),
  attributed_author text not null default '',
  -- Estado e versão da tradução: revisão humana futura entra como
  -- versão nova, sem apagar a anterior do registro de lotes.
  translation_status text not null default 'ia_nao_revisada'
    check (translation_status in ('ia_nao_revisada', 'revisada', 'original')),
  translation_version integer not null default 1 check (translation_version >= 1),
  -- Dúvidas de leitura/gralhas da fonte daquela seção, sem correção
  -- silenciosa. NULL quando não há nota.
  translation_notes text,
  -- Lote que inseriu/atualizou a seção (auditoria) e localizador na
  -- fonte (volume/livro/capítulo/seção) para conferência.
  batch_id text not null default '',
  source_locator text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint dalet_full_commentary_sections_range_ok
    check (verse_end is null or verse_start is null or verse_end >= verse_start),
  constraint dalet_full_commentary_sections_kind_shape
    check (
      (kind = 'section' and chapter is not null
        and verse_start is not null and verse_end is not null)
      or (kind = 'chapter_intro' and chapter is not null
        and verse_start is null and verse_end is null)
      or (kind = 'book_intro' and verse_start is null and verse_end is null)
    ),
  constraint dalet_full_commentary_sections_unique_position
    unique (work_id, book_id, chapter, section_order)
);

comment on table public.dalet_full_commentary_sections is
  'Seções traduzidas de comentários clássicos completos (migration 010). Uma linha por seção/faixa; id determinístico para lote idempotente; autoria honesta por seção (Henry × continuadores).';

-- Busca sem acento: vetores gerados sobre título + citação + corpo já
-- sem acentos (dalet_full_commentary_unaccent, acima), para a busca
-- achar "criacao" em "criação" desde o nascimento.
alter table public.dalet_full_commentary_sections
  add column if not exists search_vector_pt tsvector
    generated always as (
      to_tsvector('portuguese',
        public.dalet_full_commentary_unaccent(
          coalesce(title, '') || ' ' ||
          coalesce(quote_text, '') || ' ' ||
          coalesce(body, '')
        )
      )
    ) stored;
alter table public.dalet_full_commentary_sections
  add column if not exists search_vector_simple tsvector
    generated always as (
      to_tsvector('simple',
        public.dalet_full_commentary_unaccent(
          coalesce(title, '') || ' ' ||
          coalesce(quote_text, '') || ' ' ||
          coalesce(body, '')
        )
      )
    ) stored;

create index if not exists dalet_full_commentary_sections_chapter_idx
  on public.dalet_full_commentary_sections (work_id, book_order, chapter, section_order);
create index if not exists dalet_full_commentary_sections_book_idx
  on public.dalet_full_commentary_sections (work_id, book_id, chapter);
create index if not exists dalet_full_commentary_sections_search_pt_idx
  on public.dalet_full_commentary_sections using gin (search_vector_pt);
create index if not exists dalet_full_commentary_sections_search_simple_idx
  on public.dalet_full_commentary_sections using gin (search_vector_simple);

-- ---------------------------------------------------------------------------
-- 3. Lotes: recibo de cada SQL de conteúdo rodado por Genildo
-- ---------------------------------------------------------------------------
create table if not exists public.dalet_full_commentary_batches (
  id text primary key,
  work_id text not null references public.dalet_full_commentary_works (id),
  -- Descrição curta, ex.: 'Gênesis 1 completo (piloto)'.
  description text not null default '',
  -- Contagens esperadas/conferidas do lote, para a verificação por
  -- leitura pública depois de rodar.
  sections_count integer not null check (sections_count >= 0),
  paragraphs_count integer not null check (paragraphs_count >= 0),
  words_count integer not null check (words_count >= 0),
  -- Arquivo SQL do lote no repositório (cópia de segurança da tradução).
  source_file text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.dalet_full_commentary_batches is
  'Registro de lotes de comentários clássicos inseridos por SQL (migration 010): auditoria e contagens para verificação por leitura pública.';

-- Triggers de updated_at (função da migration 001) --------------------------
drop trigger if exists dalet_full_commentary_works_set_updated_at
  on public.dalet_full_commentary_works;
create trigger dalet_full_commentary_works_set_updated_at
  before update on public.dalet_full_commentary_works
  for each row execute function public.dalet_set_updated_at();

drop trigger if exists dalet_full_commentary_sections_set_updated_at
  on public.dalet_full_commentary_sections;
create trigger dalet_full_commentary_sections_set_updated_at
  before update on public.dalet_full_commentary_sections
  for each row execute function public.dalet_set_updated_at();

drop trigger if exists dalet_full_commentary_batches_set_updated_at
  on public.dalet_full_commentary_batches;
create trigger dalet_full_commentary_batches_set_updated_at
  before update on public.dalet_full_commentary_batches
  for each row execute function public.dalet_set_updated_at();

-- RLS: leitura pública, escrita só pelo SQL Editor ---------------------------
alter table public.dalet_full_commentary_works enable row level security;
drop policy if exists dalet_full_commentary_works_select_public
  on public.dalet_full_commentary_works;
create policy dalet_full_commentary_works_select_public
  on public.dalet_full_commentary_works for select
  to anon, authenticated
  using (true);
revoke insert, update, delete on public.dalet_full_commentary_works
  from anon, authenticated;
grant select on public.dalet_full_commentary_works to anon, authenticated;

alter table public.dalet_full_commentary_sections enable row level security;
drop policy if exists dalet_full_commentary_sections_select_public
  on public.dalet_full_commentary_sections;
create policy dalet_full_commentary_sections_select_public
  on public.dalet_full_commentary_sections for select
  to anon, authenticated
  using (true);
revoke insert, update, delete on public.dalet_full_commentary_sections
  from anon, authenticated;
grant select on public.dalet_full_commentary_sections to anon, authenticated;

alter table public.dalet_full_commentary_batches enable row level security;
drop policy if exists dalet_full_commentary_batches_select_public
  on public.dalet_full_commentary_batches;
create policy dalet_full_commentary_batches_select_public
  on public.dalet_full_commentary_batches for select
  to anon, authenticated
  using (true);
revoke insert, update, delete on public.dalet_full_commentary_batches
  from anon, authenticated;
grant select on public.dalet_full_commentary_batches to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 4. RPCs de leitura (SECURITY DEFINER, search_path travado, só leem)
-- ---------------------------------------------------------------------------

-- 4.1 Capítulo: obra + seções do capítulo aberto, na ordem. É a única
-- chamada que traz texto, e só do capítulo pedido.
create or replace function public.dalet_full_commentary_chapter(
  p_work_id text, p_book_id text, p_chapter integer
)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'work',
    (select to_jsonb(w) - 'created_at' - 'updated_at'
       from public.dalet_full_commentary_works w
      where w.id = p_work_id),
    'sections',
    coalesce(
      (select jsonb_agg(
                jsonb_build_object(
                  'id', s.id,
                  'book_id', s.book_id,
                  'book_order', s.book_order,
                  'chapter', s.chapter,
                  'verse_start', s.verse_start,
                  'verse_end', s.verse_end,
                  'section_order', s.section_order,
                  'kind', s.kind,
                  'title', s.title,
                  'quote_text', s.quote_text,
                  'body', s.body,
                  'paragraph_count', s.paragraph_count,
                  'word_count', s.word_count,
                  'authorship', s.authorship,
                  'attributed_author', s.attributed_author,
                  'translation_status', s.translation_status,
                  'translation_version', s.translation_version,
                  'translation_notes', s.translation_notes,
                  'source_locator', s.source_locator
                )
                order by s.section_order
              )
         from public.dalet_full_commentary_sections s
        where s.work_id = p_work_id
          and s.book_id = p_book_id
          and s.chapter = p_chapter),
      '[]'::jsonb
    )
  );
$$;

-- 4.2 Cobertura leve, sem texto: marcadores de versículo e estado
-- honesto por capítulo. p_book_id NULL = obra inteira.
create or replace function public.dalet_full_commentary_coverage(
  p_work_id text, p_book_id text default null
)
returns table (
  book_id text,
  book_order integer,
  chapter integer,
  sections_count bigint,
  verse_start integer,
  verse_end integer,
  words_count bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    s.book_id,
    s.book_order,
    s.chapter,
    count(*) filter (where s.kind = 'section') as sections_count,
    min(s.verse_start) as verse_start,
    max(s.verse_end) as verse_end,
    sum(s.word_count)::bigint as words_count
  from public.dalet_full_commentary_sections s
  where s.work_id = p_work_id
    and s.chapter is not null
    and (p_book_id is null or s.book_id = p_book_id)
  group by s.book_id, s.book_order, s.chapter
  order by s.book_order, s.chapter;
$$;

-- 4.3 Busca sem acento com trecho. p_mode: 'universal' (portuguese,
-- com radical) ou 'palavra' (simple, palavra inteira). LIMIT travado
-- em 50. O trecho é cortado do corpo original (com acentos) ao redor
-- da primeira ocorrência do termo sem acento.
create or replace function public.dalet_full_commentary_search(
  p_work_id text, p_term text, p_mode text default 'universal',
  p_limit integer default 20, p_offset integer default 0
)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with args as (
    select
      nullif(btrim(coalesce(p_term, '')), '') as term,
      lower(coalesce(nullif(btrim(p_mode), ''), 'universal')) as mode,
      least(greatest(coalesce(p_limit, 20), 1), 50) as lim,
      greatest(coalesce(p_offset, 0), 0) as off
  ),
  query as (
    select
      case when a.mode = 'palavra'
        then plainto_tsquery('simple',
               public.dalet_full_commentary_unaccent(a.term))
        else plainto_tsquery('portuguese',
               public.dalet_full_commentary_unaccent(a.term))
      end as tsq,
      public.dalet_full_commentary_unaccent(a.term) as plain_term
    from args a
    where a.term is not null
  ),
  matched as (
    select
      s.*,
      case when (select mode from args) = 'palavra'
        then ts_rank(s.search_vector_simple, q.tsq)
        else ts_rank(s.search_vector_pt, q.tsq)
      end as rank
    from public.dalet_full_commentary_sections s, query q
    where s.work_id = p_work_id
      and case when (select mode from args) = 'palavra'
            then s.search_vector_simple @@ q.tsq
            else s.search_vector_pt @@ q.tsq
          end
  ),
  counted as (select count(*)::bigint as total from matched),
  page as (
    select m.*
    from matched m
    order by m.rank desc, m.book_order, m.chapter, m.section_order
    limit (select lim from args) offset (select off from args)
  )
  select jsonb_build_object(
    'items',
    coalesce(
      (select jsonb_agg(
                jsonb_build_object(
                  'id', p.id,
                  'book_id', p.book_id,
                  'book_order', p.book_order,
                  'chapter', p.chapter,
                  'verse_start', p.verse_start,
                  'verse_end', p.verse_end,
                  'kind', p.kind,
                  'title', p.title,
                  'authorship', p.authorship,
                  'attributed_author', p.attributed_author,
                  'translation_status', p.translation_status,
                  'excerpt',
                  case
                    when position((select plain_term from query)
                           in public.dalet_full_commentary_unaccent(p.body)) > 0
                    then substring(
                           p.body
                           from greatest(
                             position((select plain_term from query)
                               in public.dalet_full_commentary_unaccent(p.body)) - 120,
                             1)
                           for 320)
                    else left(p.body, 320)
                  end
                )
                order by p.rank desc, p.book_order, p.chapter, p.section_order
              )
         from page p),
      '[]'::jsonb
    ),
    'total_count', (select total from counted)
  );
$$;

-- 4.4 Contagens da obra, para conferência depois de cada lote.
create or replace function public.dalet_full_commentary_counts(p_work_id text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'work_id', p_work_id,
    'sections', (select count(*) from public.dalet_full_commentary_sections s
                  where s.work_id = p_work_id and s.kind = 'section'),
    'chapter_intros', (select count(*) from public.dalet_full_commentary_sections s
                  where s.work_id = p_work_id and s.kind = 'chapter_intro'),
    'books', (select count(distinct s.book_id)
                from public.dalet_full_commentary_sections s
               where s.work_id = p_work_id),
    'chapters', (select count(distinct (s.book_id, s.chapter))
                   from public.dalet_full_commentary_sections s
                  where s.work_id = p_work_id and s.chapter is not null),
    'paragraphs', (select coalesce(sum(s.paragraph_count), 0)
                     from public.dalet_full_commentary_sections s
                    where s.work_id = p_work_id),
    'words', (select coalesce(sum(s.word_count), 0)
                from public.dalet_full_commentary_sections s
               where s.work_id = p_work_id),
    'batches', (select count(*) from public.dalet_full_commentary_batches b
                 where b.work_id = p_work_id)
  );
$$;

revoke execute on function public.dalet_full_commentary_chapter(text, text, integer)
  from public;
revoke execute on function public.dalet_full_commentary_coverage(text, text)
  from public;
revoke execute on function public.dalet_full_commentary_search(text, text, text, integer, integer)
  from public;
revoke execute on function public.dalet_full_commentary_counts(text)
  from public;
grant execute on function public.dalet_full_commentary_chapter(text, text, integer)
  to anon, authenticated;
grant execute on function public.dalet_full_commentary_coverage(text, text)
  to anon, authenticated;
grant execute on function public.dalet_full_commentary_search(text, text, text, integer, integer)
  to anon, authenticated;
grant execute on function public.dalet_full_commentary_counts(text)
  to anon, authenticated;

-- Conferência manual (opcional, depois de rodar):
--   select count(*) from public.dalet_full_commentary_works;     -- 0
--   select count(*) from public.dalet_full_commentary_sections;  -- 0
--   select count(*) from public.dalet_full_commentary_batches;   -- 0
--   select public.dalet_full_commentary_counts('henry-completo');
