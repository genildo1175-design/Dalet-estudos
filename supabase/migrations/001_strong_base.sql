-- ============================================================================
-- Dalet Estudos — 001_strong_base.sql
-- Base lexical Strong: tabela principal, catálogo de livros e interlinear
-- ----------------------------------------------------------------------------
-- COMO RODAR: cole este arquivo inteiro no SQL Editor do Supabase
-- (Dashboard > SQL Editor > New query) e clique em Run. Pode rodar 2x:
-- tudo é IF NOT EXISTS / ON CONFLICT, ou seja, idempotente.
-- NÃO contém chaves, senhas ou dados do projeto. NÃO apaga nada que já
-- exista (não toca nas tabelas `verses` e `verses_cvc`).
--
-- FONTE DOS DADOS (os verbetes em si NÃO estão neste arquivo):
--   James Strong, "Dictionaries of Hebrew and Greek Words" (1890/1894),
--   domínio público, na edição JSON do Open Scriptures
--   (github.com/openscriptures/strongs — CC BY-SA).
--   A importação é feita pelo script supabase/import_strong.mjs, que baixa
--   a fonte, valida e gera os arquivos supabase/data/strong_import_*.sql.
--
-- CONTAGEM VERIFICADA NA FONTE (10 dez 2026, script import_strong.mjs):
--   Hebraico: 8.674 verbetes (H0001–H8674, sem lacunas)
--   Grego:    5.523 verbetes definidos (G0001–G5624 menos 101 números
--             nunca atribuídos por Strong: G2717 e G3203–G3302)
--   TOTAL IMPORTÁVEL: 14.197 verbetes.
--   ATENÇÃO: 14.298 (= 8.674 + 5.624) é o tamanho dos intervalos
--   numéricos, NÃO o número de verbetes definidos. Não existem verbetes
--   para os 101 números gregos acima em nenhuma edição de Strong.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 0. Função utilitária de updated_at (idempotente)
-- ---------------------------------------------------------------------------
create or replace function public.dalet_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 1. Tabela principal: strong_entries
--    Uma linha por número Strong. É a ÚNICA tabela que o frontend precisa
--    indiretamente: os léxicos e o dicionário consultam as RPCs de
--    002_strong_rpcs.sql, que leem daqui. Nenhum arquivo .ts do projeto
--    referencia nome de tabela Strong diretamente (verificado em
--    strongLexiconService.ts e nos lexiconProviders) — por isso o nome
--    `strong_entries` foi escolhido livremente e documentado aqui.
-- ---------------------------------------------------------------------------
create table if not exists public.strong_entries (
  -- Código canônico com zero à esquerda, ex.: 'H0001', 'G3056'.
  strong_number text primary key,
  -- Número sem prefixo, ex.: 1, 3056.
  numeric_id integer not null,
  -- 'hebrew' | 'greek' (o frontend usa 'hebraico'/'grego' e converte).
  language text not null check (language in ('hebrew', 'greek')),
  -- Palavra original com pontuação/acentos (lema), ex.: 'בָּרָא', 'λόγος'.
  original_word text not null,
  -- Palavra original sem niqqud (hebraico) / sem acentos e com σ final
  -- normalizado (grego). Usada pela busca por palavra original.
  original_unpointed text not null default '',
  -- Transliteração, ex.: 'bārāʼ', 'lógos'.
  transliteration text not null default '',
  -- Pronúncia aproximada da fonte. O grego de Strong (Open Scriptures)
  -- NÃO traz pronúncia: fica NULL e o frontend deve exibir "não informada".
  pronunciation text,
  -- Texto de derivação/etimologia EXATAMENTE como na fonte, ex.:
  -- 'from G3004 (λέγω);'. É a matéria-prima de root_info/root_code.
  derivation text not null default '',
  -- Primeiro código Strong citado na derivação, ex.: 'G3004'. NULL quando
  -- a derivação não cita outro verbete ("a primitive root", etc.).
  root_code text,
  -- Consoantes da raiz (hebraico) e transliteração da raiz. NÃO existem
  -- na fonte Strong: ficam NULL até o enriquecimento via BDB / MorphHB
  -- (Fase 2). NUNCA inventar raiz aqui.
  root_consonants text,
  root_transliteration text,
  -- Classe gramatical. NÃO existe na fonte Strong: fica NULL até o
  -- enriquecimento morfológico (MorphHB / MorphGNT / STEPBible).
  part_of_speech text,
  -- Categoria normalizada para o filtro do frontend ('Verbo',
  -- 'Substantivo', 'Adjetivo', 'Partícula'). NULL = "não classificado".
  pos_category text check (
    pos_category is null
    or pos_category in ('Verbo', 'Substantivo', 'Adjetivo', 'Partícula')
  ),
  -- Definição ORIGINAL em inglês, verbatim da fonte (strongs_def).
  -- É o campo de verdade até existir tradução revisada para português.
  definition_en text,
  -- Definição em português, revisada por humano. NULL até a tradução
  -- existir. As RPCs devolvem definition_en com aviso quando for NULL.
  definition_pt text,
  -- Glossário curto (KJV renderings), ex.: 'create, creator'.
  short_definition_en text,
  short_definition_pt text,
  -- Definições como array JSON (alimenta `lexicalDefinitions` das RPCs).
  -- Inicialmente [definition_en]; cresce com BDB/Thayer/Abbott-Smith.
  definitions_json jsonb not null default '[]'::jsonb,
  -- Sentidos contextuais estruturados (lote futuro). Hoje [].
  senses_json jsonb not null default '[]'::jsonb,
  -- Palavras derivadas/relacionadas estruturadas (lote futuro). Hoje [].
  -- A RPC monta 1 derivado a partir de root_code quando existir.
  derived_json jsonb not null default '[]'::jsonb,
  -- Fontes do verbete (lote futuro). Hoje [].
  sources_json jsonb not null default '[]'::jsonb,
  -- Nº de ocorrências no texto original. NULL = ainda não calculado.
  -- Só será preenchido após a importação interlinear (MorphHB/MorphGNT).
  occurrences_count integer check (occurrences_count is null or occurrences_count >= 0),
  -- Procedência do verbete (auditoria / atribuição da licença).
  source text not null default 'Open Scriptures Strong''s (James Strong, 1890/1894)',
  source_license text not null default 'Domínio público (texto original); edição JSON Open Scriptures CC BY-SA',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Garantias de integridade ----------------------------------------------
  constraint strong_entries_number_format
    check (strong_number ~ '^[HG][0-9]{4}$'),
  constraint strong_entries_hebrew_range
    check (language <> 'hebrew' or (numeric_id between 1 and 8674)),
  constraint strong_entries_greek_range
    check (language <> 'greek' or (numeric_id between 1 and 5624)),
  constraint strong_entries_prefix_matches_language
    check (
      (language = 'hebrew' and strong_number like 'H%')
      or (language = 'greek' and strong_number like 'G%')
    ),
  constraint strong_entries_unique_numeric_per_language
    unique (language, numeric_id)
);

comment on table public.strong_entries is
  'Léxico Strong completo (fonte: James Strong 1890/1894, edição JSON Open Scriptures, CC BY-SA). 8.674 hebraico + 5.523 grego definidos = 14.197 verbetes. Definições originais em inglês (definition_en); definition_pt NULL até tradução revisada.';
comment on column public.strong_entries.definition_pt is
  'Definição em português revisada por humano. NULL = ainda não traduzida; as RPCs devolvem definition_en com aviso nesse caso. Nunca preencher com tradução automática não revisada.';
comment on column public.strong_entries.part_of_speech is
  'Classe gramatical. Não existe na fonte Strong; NULL até enriquecimento morfológico (MorphHB/MorphGNT).';
comment on column public.strong_entries.occurrences_count is
  'Ocorrências no texto original. NULL até a importação interlinear (Fase 2).';

-- Índices -------------------------------------------------------------------
create index if not exists strong_entries_language_numeric_idx
  on public.strong_entries (language, numeric_id);
create index if not exists strong_entries_original_unpointed_idx
  on public.strong_entries (original_unpointed);
create index if not exists strong_entries_transliteration_idx
  on public.strong_entries (lower(transliteration));
create index if not exists strong_entries_root_code_idx
  on public.strong_entries (root_code)
  where root_code is not null;

-- Busca full-text: vetor simples (original + transliteração + definições)
-- e vetor em português (definições PT, quando existirem).
alter table public.strong_entries
  add column if not exists search_vector tsvector
    generated always as (
      to_tsvector('simple',
        coalesce(original_word, '') || ' ' ||
        coalesce(original_unpointed, '') || ' ' ||
        coalesce(transliteration, '') || ' ' ||
        coalesce(definition_en, '') || ' ' ||
        coalesce(definition_pt, '') || ' ' ||
        coalesce(short_definition_en, '')
      )
    ) stored;
alter table public.strong_entries
  add column if not exists search_vector_pt tsvector
    generated always as (
      to_tsvector('portuguese',
        coalesce(definition_pt, '') || ' ' ||
        coalesce(short_definition_pt, '')
      )
    ) stored;
create index if not exists strong_entries_search_vector_idx
  on public.strong_entries using gin (search_vector);
create index if not exists strong_entries_search_vector_pt_idx
  on public.strong_entries using gin (search_vector_pt);

-- Trigger de updated_at ------------------------------------------------------
drop trigger if exists strong_entries_set_updated_at on public.strong_entries;
create trigger strong_entries_set_updated_at
  before update on public.strong_entries
  for each row execute function public.dalet_set_updated_at();

-- RLS: leitura pública, escrita SÓ via service_role ---------------------------
-- (service_role ignora RLS por padrão; anon/authenticated NÃO têm policy de
-- escrita, então INSERT/UPDATE/DELETE são negados para eles.)
alter table public.strong_entries enable row level security;
drop policy if exists strong_entries_select_public on public.strong_entries;
create policy strong_entries_select_public
  on public.strong_entries for select
  to anon, authenticated
  using (true);
revoke insert, update, delete on public.strong_entries from anon, authenticated;
grant select on public.strong_entries to anon, authenticated;

-- View de compatibilidade (mesmo conteúdo, nome alternativo) ------------------
-- O código atual não consulta tabela Strong diretamente, mas `strong_lexicon`
-- é o nome que a análise e a documentação usavam. A view evita que um
-- futuro código quebre por causa do nome. security_invoker=true faz a view
-- respeitar o RLS da tabela (Postgres 15+ / Supabase).
create or replace view public.strong_lexicon
with (security_invoker = true) as
select
  strong_number as code,
  numeric_id,
  language,
  original_word,
  original_unpointed,
  transliteration,
  pronunciation,
  derivation as root_info,
  root_code,
  part_of_speech,
  definition_en,
  definition_pt,
  short_definition_en,
  short_definition_en as kjv_glosses,
  occurrences_count,
  source
from public.strong_entries;

comment on view public.strong_lexicon is
  'Alias de leitura de strong_entries (compatibilidade de nome). Não usar para escrita.';

-- ---------------------------------------------------------------------------
-- 2. Catálogo de livros: dalet_books
--    Cópia em SQL do catálogo canônico do próprio projeto
--    (src/dalet/data/biblicalBooks.ts — 66 livros). Não inventado: os ids,
--    ordens, nomes, abreviaturas e nº de capítulos são os do código.
--    NÃO confundir com a tabela `books` que já existe no projeto Supabase
--    (vazia via anon); esta tabela tem outro nome justamente para não
--    tocar em nada existente. `cvc_book_name` segue a regra do
--    biblicalTextService (nome em minúsculas sem acento; 'canticos' e
--    'lamentacoes de jeremias' são as exceções documentadas no código).
-- ---------------------------------------------------------------------------
create table if not exists public.dalet_books (
  id text primary key,
  book_order integer not null unique,
  name text not null,
  abbr text not null,
  testament text not null check (testament in ('AT', 'NT')),
  category text not null,
  chapters integer not null check (chapters >= 1),
  cvc_book_name text not null,
  created_at timestamptz not null default now()
);

insert into public.dalet_books
  (id, book_order, name, abbr, testament, category, chapters, cvc_book_name)
values
  ('gen', 1, 'Gênesis', 'Gn', 'AT', 'Pentateuco', 50, 'genesis'),
  ('exo', 2, 'Êxodo', 'Êx', 'AT', 'Pentateuco', 40, 'exodo'),
  ('lev', 3, 'Levítico', 'Lv', 'AT', 'Pentateuco', 27, 'levitico'),
  ('num', 4, 'Números', 'Nm', 'AT', 'Pentateuco', 36, 'numeros'),
  ('deu', 5, 'Deuteronômio', 'Dt', 'AT', 'Pentateuco', 34, 'deuteronomio'),
  ('jos', 6, 'Josué', 'Js', 'AT', 'Históricos', 24, 'josue'),
  ('jui', 7, 'Juízes', 'Jz', 'AT', 'Históricos', 21, 'juizes'),
  ('rut', 8, 'Rute', 'Rt', 'AT', 'Históricos', 4, 'rute'),
  ('1sa', 9, '1 Samuel', '1Sm', 'AT', 'Históricos', 31, '1 samuel'),
  ('2sa', 10, '2 Samuel', '2Sm', 'AT', 'Históricos', 24, '2 samuel'),
  ('1re', 11, '1 Reis', '1Rs', 'AT', 'Históricos', 22, '1 reis'),
  ('2re', 12, '2 Reis', '2Rs', 'AT', 'Históricos', 25, '2 reis'),
  ('1cr', 13, '1 Crônicas', '1Cr', 'AT', 'Históricos', 29, '1 cronicas'),
  ('2cr', 14, '2 Crônicas', '2Cr', 'AT', 'Históricos', 36, '2 cronicas'),
  ('esd', 15, 'Esdras', 'Ed', 'AT', 'Históricos', 10, 'esdras'),
  ('nee', 16, 'Neemias', 'Ne', 'AT', 'Históricos', 13, 'neemias'),
  ('est', 17, 'Ester', 'Et', 'AT', 'Históricos', 10, 'ester'),
  ('jo', 18, 'Jó', 'Jó', 'AT', 'Poéticos', 42, 'jo'),
  ('sal', 19, 'Salmos', 'Sl', 'AT', 'Poéticos', 150, 'salmos'),
  ('pro', 20, 'Provérbios', 'Pv', 'AT', 'Poéticos', 31, 'proverbios'),
  ('ecl', 21, 'Eclesiastes', 'Ec', 'AT', 'Poéticos', 12, 'eclesiastes'),
  ('can', 22, 'Cantares', 'Ct', 'AT', 'Poéticos', 8, 'canticos'),
  ('isa', 23, 'Isaías', 'Is', 'AT', 'Profetas Maiores', 66, 'isaias'),
  ('jer', 24, 'Jeremias', 'Jr', 'AT', 'Profetas Maiores', 52, 'jeremias'),
  ('lam', 25, 'Lamentações', 'Lm', 'AT', 'Profetas Maiores', 5, 'lamentacoes de jeremias'),
  ('eze', 26, 'Ezequiel', 'Ez', 'AT', 'Profetas Maiores', 48, 'ezequiel'),
  ('dan', 27, 'Daniel', 'Dn', 'AT', 'Profetas Maiores', 12, 'daniel'),
  ('ose', 28, 'Oséias', 'Os', 'AT', 'Profetas Menores', 14, 'oseias'),
  ('joe', 29, 'Joel', 'Jl', 'AT', 'Profetas Menores', 3, 'joel'),
  ('amo', 30, 'Amós', 'Am', 'AT', 'Profetas Menores', 9, 'amos'),
  ('oba', 31, 'Obadias', 'Ob', 'AT', 'Profetas Menores', 1, 'obadias'),
  ('jon', 32, 'Jonas', 'Jn', 'AT', 'Profetas Menores', 4, 'jonas'),
  ('miq', 33, 'Miquéias', 'Mq', 'AT', 'Profetas Menores', 7, 'miqueias'),
  ('nau', 34, 'Naum', 'Na', 'AT', 'Profetas Menores', 3, 'naum'),
  ('hab', 35, 'Habacuque', 'Hc', 'AT', 'Profetas Menores', 3, 'habacuque'),
  ('sof', 36, 'Sofonias', 'Sf', 'AT', 'Profetas Menores', 3, 'sofonias'),
  ('age', 37, 'Ageu', 'Ag', 'AT', 'Profetas Menores', 2, 'ageu'),
  ('zac', 38, 'Zacarias', 'Zc', 'AT', 'Profetas Menores', 14, 'zacarias'),
  ('mal', 39, 'Malaquias', 'Ml', 'AT', 'Profetas Menores', 4, 'malaquias'),
  ('mat', 40, 'Mateus', 'Mt', 'NT', 'Evangelhos', 28, 'mateus'),
  ('mar', 41, 'Marcos', 'Mc', 'NT', 'Evangelhos', 16, 'marcos'),
  ('luc', 42, 'Lucas', 'Lc', 'NT', 'Evangelhos', 24, 'lucas'),
  ('joa', 43, 'João', 'Jo', 'NT', 'Evangelhos', 21, 'joao'),
  ('ato', 44, 'Atos', 'At', 'NT', 'História Apostólica', 28, 'atos'),
  ('rom', 45, 'Romanos', 'Rm', 'NT', 'Epístolas Paulinas', 16, 'romanos'),
  ('1co', 46, '1 Coríntios', '1Co', 'NT', 'Epístolas Paulinas', 16, '1 corintios'),
  ('2co', 47, '2 Coríntios', '2Co', 'NT', 'Epístolas Paulinas', 13, '2 corintios'),
  ('gal', 48, 'Gálatas', 'Gl', 'NT', 'Epístolas Paulinas', 6, 'galatas'),
  ('efe', 49, 'Efésios', 'Ef', 'NT', 'Epístolas Paulinas', 6, 'efesios'),
  ('fil', 50, 'Filipenses', 'Fp', 'NT', 'Epístolas Paulinas', 4, 'filipenses'),
  ('col', 51, 'Colossenses', 'Cl', 'NT', 'Epístolas Paulinas', 4, 'colossenses'),
  ('1te', 52, '1 Tessalonicenses', '1Ts', 'NT', 'Epístolas Paulinas', 5, '1 tessalonicenses'),
  ('2te', 53, '2 Tessalonicenses', '2Ts', 'NT', 'Epístolas Paulinas', 3, '2 tessalonicenses'),
  ('1ti', 54, '1 Timóteo', '1Tm', 'NT', 'Epístolas Paulinas', 6, '1 timoteo'),
  ('2ti', 55, '2 Timóteo', '2Tm', 'NT', 'Epístolas Paulinas', 4, '2 timoteo'),
  ('tit', 56, 'Tito', 'Tt', 'NT', 'Epístolas Paulinas', 3, 'tito'),
  ('flm', 57, 'Filemom', 'Fm', 'NT', 'Epístolas Paulinas', 1, 'filemom'),
  ('heb', 58, 'Hebreus', 'Hb', 'NT', 'Epístolas Gerais', 13, 'hebreus'),
  ('tia', 59, 'Tiago', 'Tg', 'NT', 'Epístolas Gerais', 5, 'tiago'),
  ('1pe', 60, '1 Pedro', '1Pe', 'NT', 'Epístolas Gerais', 5, '1 pedro'),
  ('2pe', 61, '2 Pedro', '2Pe', 'NT', 'Epístolas Gerais', 3, '2 pedro'),
  ('1jo', 62, '1 João', '1Jo', 'NT', 'Epístolas Gerais', 5, '1 joao'),
  ('2jo', 63, '2 João', '2Jo', 'NT', 'Epístolas Gerais', 1, '2 joao'),
  ('3jo', 64, '3 João', '3Jo', 'NT', 'Epístolas Gerais', 1, '3 joao'),
  ('jud', 65, 'Judas', 'Jd', 'NT', 'Epístolas Gerais', 1, 'judas'),
  ('apo', 66, 'Apocalipse', 'Ap', 'NT', 'Apocalíptico', 22, 'apocalipse')
on conflict (id) do update set
  book_order = excluded.book_order,
  name = excluded.name,
  abbr = excluded.abbr,
  testament = excluded.testament,
  category = excluded.category,
  chapters = excluded.chapters,
  cvc_book_name = excluded.cvc_book_name;

alter table public.dalet_books enable row level security;
drop policy if exists dalet_books_select_public on public.dalet_books;
create policy dalet_books_select_public
  on public.dalet_books for select
  to anon, authenticated
  using (true);
revoke insert, update, delete on public.dalet_books from anon, authenticated;
grant select on public.dalet_books to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. Interlinear: interlinear_words (ESTRUTURA PRONTA, TABELA VAZIA)
--    Um token = uma palavra do texto original num versículo, ligada ao
--    Strong e à morfologia. Os campos espelham InterlinearWordToken
--    (src/dalet/data/interlinearData.ts) + referência do versículo.
--    NÃO há linhas aqui: o conteúdo vem na Fase 2, da importação de
--    MorphHB (AT, WLC — CC BY 4.0) e MorphGNT (NT). A RPC de concordância
--    (002) já consulta esta tabela e hoje retorna 0 ocorrências por
--    Strong — resultado honesto, sem simulação.
-- ---------------------------------------------------------------------------
create table if not exists public.interlinear_words (
  id uuid primary key default gen_random_uuid(),
  book_id text not null references public.dalet_books (id),
  testament text not null check (testament in ('AT', 'NT')),
  chapter integer not null check (chapter >= 1),
  verse integer not null check (verse >= 1),
  token_order integer not null check (token_order >= 1),
  original_word text not null,
  original_unpointed text not null default '',
  transliteration text not null default '',
  pronunciation text,
  strong_number text references public.strong_entries (strong_number),
  lexical_meaning text,
  part_of_speech text,
  morphology text,
  morphology_code text,
  root_word text,
  portuguese_text text,
  portuguese_order integer,
  source text not null default 'Aguardando importação MorphHB/MorphGNT (Fase 2)',
  created_at timestamptz not null default now(),
  constraint interlinear_words_unique_token
    unique (book_id, chapter, verse, token_order)
);

create index if not exists interlinear_words_strong_idx
  on public.interlinear_words (strong_number)
  where strong_number is not null;
create index if not exists interlinear_words_reference_idx
  on public.interlinear_words (book_id, chapter, verse, token_order);
create index if not exists interlinear_words_book_chapter_idx
  on public.interlinear_words (book_id, chapter);

alter table public.interlinear_words enable row level security;
drop policy if exists interlinear_words_select_public on public.interlinear_words;
create policy interlinear_words_select_public
  on public.interlinear_words for select
  to anon, authenticated
  using (true);
revoke insert, update, delete on public.interlinear_words from anon, authenticated;
grant select on public.interlinear_words to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Verificação rápida (rode no SQL Editor após aplicar este arquivo):
--   select count(*) as livros from public.dalet_books;            -- 66
--   select count(*) as verbetes from public.strong_entries;      -- 0 (antes da importação)
--   select count(*) as tokens_interlineares
--     from public.interlinear_words;                              -- 0 (Fase 2)
-- ============================================================================
