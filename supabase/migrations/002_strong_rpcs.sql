-- ============================================================================
-- Dalet Estudos — 002_strong_rpcs.sql
-- RPCs consumidas pelo frontend (nomes e assinaturas EXATOS do código)
-- ----------------------------------------------------------------------------
-- COMO RODAR: depois de 001_strong_base.sql, cole este arquivo inteiro no
-- SQL Editor do Supabase e clique em Run. Idempotente (CREATE OR REPLACE).
-- Pré-requisito: 001 aplicado. Os dados (14.197 verbetes) vêm depois, dos
-- arquivos supabase/data/strong_import_*.sql gerados por import_strong.mjs.
--
-- CONTRATOS VERIFICADOS NO CÓDIGO (não inventar outros nomes):
--   hebrew-lexicon/lexiconProvider.ts e greek-lexicon/lexiconProvider.ts
--     POST /rest/v1/rpc/dalet_hebrew_lexicon_search
--     POST /rest/v1/rpc/dalet_greek_lexicon_search
--     body: {p_term, p_mode, p_pos, p_limit, p_offset}
--     resposta: JSON {items: [...Entry...], total_count: N}
--       p_mode hebraico: 'all' | 'hebrew' | 'transliteration' | 'portuguese' | 'strong'
--       p_mode grego:    'all' | 'greek' | 'transliteration' | 'portuguese' | 'strong'
--       p_pos: 'ALL' -> null | 'Verbo' | 'Substantivo' | 'Adjetivo' | 'Partícula'
--   concordance/supabaseProvider.ts
--     POST /rest/v1/rpc/dalet_concordance_search
--     body: {p_term, p_match_mode, p_testament, p_book_id, p_chapter,
--            p_verse, p_original_script, p_strong_filter, p_sort_by,
--            p_limit, p_offset}
--     resposta: ARRAY de linhas (SETOF), cada linha com total_count.
--       p_match_mode: 'exact_word' | 'phrase' | 'reference' | 'original_language'
--       p_sort_by: 'book_order' | 'occurrence_frequency'
--
-- SEGURANÇA: as 3 RPCs são SECURITY DEFINER (padrão recomendado do
-- Supabase para RPCs chamadas por anon) com search_path travado em public.
-- Elas SÓ leem dados públicos de leitura (strong_entries, dalet_books,
-- verses, interlinear_words) e nunca escrevem. LIMIT é travado em 100.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Helpers internos (não expostos ao frontend)
-- ---------------------------------------------------------------------------

-- Remove acentos latinos (para busca por transliteração sem acento).
create or replace function public.dalet_unaccent_latin(p_value text)
returns text
language sql immutable
set search_path = public
as $$
  select translate(
    coalesce(p_value, ''),
    'áàâãäåāăąÁÀÂÃÄÅĀĂĄéèêëēĕėęěÉÈÊËĒĔĖĘĚíìîïĩīĭįİÍÌÎÏĨĪĬĮóòôõöøōŏőÓÒÔÕÖØŌŎŐúùûüũūŭůűųÚÙÛÜŨŪŬŮŰŲýÿŷÝŸŶñÑçÇ',
    'aaaaaaaaaAAAAAAAAAeeeeeeeeeEEEEEEEEEiiiiiiiiIIIIIIIIoooooooooOOOOOOOOOuuuuuuuuuUUUUUUUUUyyyYYYnNcC'
  );
$$;

-- Normaliza 'H1254', '1254', 'h1254', 'G3056' -> 'H1254' / 'G3056'.
-- p_default_prefix é 'H' (léxico hebraico) ou 'G' (grego) quando o termo
-- vem só com dígitos. Retorna NULL se o termo não for um código válido.
create or replace function public.dalet_normalize_strong_code(
  p_raw text, p_default_prefix text
)
returns text
language sql immutable
set search_path = public
as $$
  select case
    when upper(btrim(coalesce(p_raw, ''))) ~ '^[HG][0-9]{1,4}$'
      then upper(substring(btrim(p_raw) from 1 for 1))
           || lpad(substring(btrim(p_raw) from 2), 4, '0')
    when btrim(coalesce(p_raw, '')) ~ '^[0-9]{1,4}$'
      then upper(p_default_prefix) || lpad(btrim(p_raw), 4, '0')
    else null
  end;
$$;

-- Escapa texto para uso seguro dentro de regex (modo exact_word).
create or replace function public.dalet_regex_escape(p_value text)
returns text
language sql immutable
set search_path = public
as $$
  select regexp_replace(coalesce(p_value, ''), '([.^$*+?()\[\]{}|\\])', '\\\1', 'g');
$$;

-- ---------------------------------------------------------------------------
-- 1. dalet_hebrew_lexicon_search — Léxico Hebraico
--    Retorna jsonb {items: HebrewLexiconEntry[], total_count: int}
--    Mapeamento de strong_entries -> HebrewLexiconEntry (contracts.ts):
--      id = strong_number | hebrewWord = original_word
--      unpointedWord = original_unpointed | transliteration | pronunciation
--      lexicalDefinitions = definitions_json (ou [definition_pt/en])
--      otOccurrencesCount = occurrences_count (0 até a Fase 2 interlinear)
--      verseReferences / contextualMeanings / senseComparison = [] (Fase 2)
--    DIVERGÊNCIA DOCUMENTADA #1: o contrato exige partOfSpeechCategory
--    entre 'Verbo'|'Substantivo'|'Adjetivo'|'Partícula', mas a fonte Strong
--    NÃO traz classe gramatical. A RPC devolve 'Não classificado' quando
--    pos_category é NULL (o filtro p_pos continua funcionando: verbetes
--    sem classe só aparecem com p_pos NULL). Ajuste mínimo sugerido no
--    frontend: aceitar 'Não classificado' no union HebrewPartOfSpeechFilter.
--    DIVERGÊNCIA #2: root.consonants/root.transliteration são '' até o
--    enriquecimento BDB/MorphHB; status fica 'debated' com nota explicando.
--    DIVERGÊNCIA #3: definition_pt é NULL até tradução revisada; a RPC
--    devolve definition_en e avisa em lexicalSource.verificationNote.
-- ---------------------------------------------------------------------------
create or replace function public.dalet_hebrew_lexicon_search(
  p_term text, p_mode text, p_pos text, p_limit integer, p_offset integer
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
      lower(coalesce(nullif(btrim(p_mode), ''), 'all')) as mode,
      nullif(btrim(p_pos), '') as pos,
      least(greatest(coalesce(p_limit, 20), 1), 100) as lim,
      greatest(coalesce(p_offset, 0), 0) as off
  ),
  filtered as (
    select e.*
    from public.strong_entries e, args a
    where e.language = 'hebrew'
      and (a.pos is null or e.pos_category = a.pos)
      and (
        a.term is null
        or case a.mode
          when 'strong' then
            e.strong_number = public.dalet_normalize_strong_code(a.term, 'H')
          when 'hebrew' then
            e.original_word ilike '%' || a.term || '%'
            or e.original_unpointed ilike '%' || a.term || '%'
          when 'transliteration' then
            public.dalet_unaccent_latin(lower(e.transliteration))
              like '%' || public.dalet_unaccent_latin(lower(a.term)) || '%'
          when 'portuguese' then
            e.definition_pt ilike '%' || a.term || '%'
            or e.short_definition_pt ilike '%' || a.term || '%'
            or e.search_vector_pt @@ plainto_tsquery('portuguese', a.term)
          else
            e.strong_number = public.dalet_normalize_strong_code(a.term, 'H')
            or e.original_word ilike '%' || a.term || '%'
            or e.original_unpointed ilike '%' || a.term || '%'
            or public.dalet_unaccent_latin(lower(e.transliteration))
              like '%' || public.dalet_unaccent_latin(lower(a.term)) || '%'
            or e.definition_pt ilike '%' || a.term || '%'
        end
      )
  ),
  counted as (select count(*)::bigint as total from filtered),
  page as (
    select f.*, r.original_word as root_word, r.transliteration as root_translit
    from filtered f
    left join public.strong_entries r on r.strong_number = f.root_code
    order by f.numeric_id
    limit (select lim from args) offset (select off from args)
  )
  select jsonb_build_object(
    'items',
    coalesce(
      (select jsonb_agg(
        jsonb_build_object(
          'id', p.strong_number,
          'hebrewWord', p.original_word,
          'unpointedWord', p.original_unpointed,
          'transliteration', p.transliteration,
          'pronunciation', coalesce(p.pronunciation, ''),
          'root', jsonb_build_object(
            'consonants', coalesce(p.root_consonants, ''),
            'transliteration', coalesce(p.root_transliteration, ''),
            'status', case when p.root_consonants is not null then 'attested' else 'debated' end,
            'note', case when p.root_consonants is not null
              then 'Raiz mapeada.'
              else 'Raiz ainda não mapeada nesta base. Derivação original de Strong: ' || coalesce(p.derivation, '') end
          ),
          'lexicalDefinitions', case when p.definitions_json <> '[]'::jsonb
            then p.definitions_json
            else jsonb_build_array(coalesce(p.definition_pt, p.definition_en, 'Definição não disponível nesta edição.')) end,
          'contextualMeanings', '[]'::jsonb,
          'partOfSpeech', coalesce(p.part_of_speech, 'Não classificado'),
          'partOfSpeechCategory', coalesce(p.pos_category, 'Não classificado'),
          'verbalForm', jsonb_build_object(
            'applicable', (p.pos_category = 'Verbo'),
            'binyanim', '[]'::jsonb,
            'aspectNotes', 'Binyanim ainda não mapeados nesta base (Fase 2 — MorphHB).'
          ),
          'morphology', jsonb_build_object(
            'singular', '', 'plural', '', 'gender', '',
            'constructNotes', 'Morfologia detalhada ainda não importada (Fase 2 — BDB/MorphHB).'
          ),
          'otOccurrencesCount', coalesce(p.occurrences_count, 0),
          'otOccurrencesScopeNote', case when p.occurrences_count is null
            then 'Contagem ainda não calculada — será preenchida após a importação interlinear (MorphHB).'
            else 'Contagem calculada a partir da base interlinear.' end,
          'derivedWords', case
            when p.derived_json <> '[]'::jsonb then p.derived_json
            when p.root_code is not null then jsonb_build_array(jsonb_build_object(
              'hebrewWord', coalesce(p.root_word, ''),
              'transliteration', coalesce(p.root_translit, ''),
              'strongNumber', p.root_code,
              'partOfSpeech', 'Não classificado',
              'relationNote', 'Raiz/derivação registrada por Strong: ' || coalesce(p.derivation, '')
            ))
            else '[]'::jsonb end,
          'strongNumbers', jsonb_build_array(p.strong_number),
          'senseComparison', '[]'::jsonb,
          'verseReferences', '[]'::jsonb,
          'lexicalSource', jsonb_build_object(
            'sourceName', 'Strong — Dicionário de Hebraico (James Strong, 1894) · edição Open Scriptures (CC BY-SA)',
            'licenseType', 'Domínio público (texto original, 1894); edição JSON Open Scriptures © 2010 CC BY-SA',
            'isDemonstrativeSpecimen', false,
            'verificationNote', case when p.definition_pt is null
              then 'Definição original em inglês (Strong); tradução para o português ainda não revisada.'
              else 'Definição em português revisada.' end
          )
        )
      ) from page p),
      '[]'::jsonb
    ),
    'total_count', (select total from counted)
  );
$$;

comment on function public.dalet_hebrew_lexicon_search(text, text, text, integer, integer) is
  'Léxico Hebraico (RPC do frontend). Lê strong_entries e devolve {items, total_count} no formato HebrewLexiconEntry. definition_pt NULL => devolve definition_en com aviso.';

-- ---------------------------------------------------------------------------
-- 2. dalet_greek_lexicon_search — Léxico Grego (mesmo contrato, outra língua)
--    DIVERGÊNCIAS: iguais às do hebraico (#1 classe gramatical, #3 tradução).
--    A fonte grega de Strong NÃO traz pronúncia: pronunciation volta ''.
--    senses é montado com 1 sentido a partir da definição até Thayer /
--    Abbott-Smith trazerem os sentidos estruturados (Fase 2).
-- ---------------------------------------------------------------------------
create or replace function public.dalet_greek_lexicon_search(
  p_term text, p_mode text, p_pos text, p_limit integer, p_offset integer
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
      lower(coalesce(nullif(btrim(p_mode), ''), 'all')) as mode,
      nullif(btrim(p_pos), '') as pos,
      least(greatest(coalesce(p_limit, 20), 1), 100) as lim,
      greatest(coalesce(p_offset, 0), 0) as off
  ),
  filtered as (
    select e.*
    from public.strong_entries e, args a
    where e.language = 'greek'
      and (a.pos is null or e.pos_category = a.pos)
      and (
        a.term is null
        or case a.mode
          when 'strong' then
            e.strong_number = public.dalet_normalize_strong_code(a.term, 'G')
          when 'greek' then
            e.original_word ilike '%' || a.term || '%'
            or e.original_unpointed ilike '%' || a.term || '%'
          when 'transliteration' then
            public.dalet_unaccent_latin(lower(e.transliteration))
              like '%' || public.dalet_unaccent_latin(lower(a.term)) || '%'
          when 'portuguese' then
            e.definition_pt ilike '%' || a.term || '%'
            or e.short_definition_pt ilike '%' || a.term || '%'
            or e.search_vector_pt @@ plainto_tsquery('portuguese', a.term)
          else
            e.strong_number = public.dalet_normalize_strong_code(a.term, 'G')
            or e.original_word ilike '%' || a.term || '%'
            or e.original_unpointed ilike '%' || a.term || '%'
            or public.dalet_unaccent_latin(lower(e.transliteration))
              like '%' || public.dalet_unaccent_latin(lower(a.term)) || '%'
            or e.definition_pt ilike '%' || a.term || '%'
        end
      )
  ),
  counted as (select count(*)::bigint as total from filtered),
  page as (
    select f.*, r.original_word as root_word, r.transliteration as root_translit
    from filtered f
    left join public.strong_entries r on r.strong_number = f.root_code
    order by f.numeric_id
    limit (select lim from args) offset (select off from args)
  )
  select jsonb_build_object(
    'items',
    coalesce(
      (select jsonb_agg(
        jsonb_build_object(
          'id', p.strong_number,
          'greekWord', p.original_word,
          'normalizedGreek', p.original_unpointed,
          'transliteration', p.transliteration,
          'pronunciation', coalesce(p.pronunciation, ''),
          'lexicalForm', p.original_word,
          'root', jsonb_build_object(
            'identifiable', (p.root_code is not null),
            'rootForm', coalesce(p.derivation, ''),
            'transliteration', coalesce(p.root_transliteration, ''),
            'note', case when p.root_code is not null
              then 'Derivação registrada por Strong: ' || coalesce(p.derivation, '')
              else 'Raiz ainda não mapeada nesta base.' end
          ),
          'lexicalDefinitions', case when p.definitions_json <> '[]'::jsonb
            then p.definitions_json
            else jsonb_build_array(coalesce(p.definition_pt, p.definition_en, 'Definição não disponível nesta edição.')) end,
          'senses', case
            when p.senses_json <> '[]'::jsonb then p.senses_json
            when coalesce(p.definition_pt, p.definition_en) is not null then jsonb_build_array(jsonb_build_object(
              'id', p.strong_number || '-s1',
              'label', '1. Definição (Strong)',
              'definition', coalesce(p.definition_pt, p.definition_en),
              'contextualNote', '',
              'exampleReference', ''
            ))
            else '[]'::jsonb end,
          'partOfSpeech', coalesce(p.part_of_speech, 'Não classificado'),
          'partOfSpeechCategory', coalesce(p.pos_category, 'Não classificado'),
          'inflectionsSummary', '',
          'inflections', '[]'::jsonb,
          'ntOccurrencesCount', coalesce(p.occurrences_count, 0),
          'ntOccurrencesScopeNote', case when p.occurrences_count is null
            then 'Contagem ainda não calculada — será preenchida após a importação interlinear (MorphGNT).'
            else 'Contagem calculada a partir da base interlinear.' end,
          'strongNumbers', jsonb_build_array(p.strong_number),
          'derivedWords', case
            when p.derived_json <> '[]'::jsonb then p.derived_json
            when p.root_code is not null then jsonb_build_array(jsonb_build_object(
              'greekWord', coalesce(p.root_word, ''),
              'transliteration', coalesce(p.root_translit, ''),
              'strongNumber', p.root_code,
              'partOfSpeech', 'Não classificado',
              'relationNote', 'Raiz/derivação registrada por Strong: ' || coalesce(p.derivation, '')
            ))
            else '[]'::jsonb end,
          'translationComparisons', '[]'::jsonb,
          'usageContext', jsonb_build_object(
            'ntCorpusDistribution', '',
            'lxxBackground', '',
            'syntacticPatterns', '',
            'verseReferences', '[]'::jsonb
          ),
          'lexicalSources', jsonb_build_array(jsonb_build_object(
            'id', 'src-strong-os-greek',
            'sourceName', 'Strong''s Greek Dictionary (James Strong, 1890) — Open Scriptures JSON, CC BY-SA',
            'authorOrEdition', 'James Strong (1890); XML Ulrik Petersen (2006); JSON Open Scriptures (2009)',
            'licenseStatus', 'Domínio público; JSON CC BY-SA',
            'integrationState', 'licensed_slot_ready',
            'summaryNote', case when p.definition_pt is null
              then 'Definição original em inglês (Strong); tradução para o português ainda não revisada.'
              else 'Definição em português revisada.' end
          ))
        )
      ) from page p),
      '[]'::jsonb
    ),
    'total_count', (select total from counted)
  );
$$;

comment on function public.dalet_greek_lexicon_search(text, text, text, integer, integer) is
  'Léxico Grego (RPC do frontend). Lê strong_entries e devolve {items, total_count} no formato GreekLexiconEntry. definition_pt NULL => devolve definition_en com aviso.';

-- ---------------------------------------------------------------------------
-- 3. dalet_concordance_search — Concordância Bíblica
--    Retorna SETOF linhas; o frontend lê total_count da 1ª linha.
--    DOIS MODOS (o 1º que tiver dados vence; nunca simula):
--    a) COM FILTRO STRONG (p_strong_filter): ocorrências palavra por palavra
--       em interlinear_words (HOJE A TABELA ESTÁ VAZIA — Fase 2 — então
--       retorna 0 linhas honestamente). strong_codes e original_word vêm
--       do token interlinear.
--    b) SEM FILTRO STRONG: busca TEXTUAL real em verses (ARC), com
--       versículo anterior/posterior e contagem por livro. strong_codes
--       volta [] e original_word NULL — é busca por texto português, não
--       por palavra original, e isso está documentado no README.
--    Modos: exact_word (palavra inteira, regex com fronteira), phrase
--    (trecho exato), reference (filtros p_chapter/p_verse/p_book_id;
--    o termo é ignorado), original_language (sem Strong => cai no modo
--    textual; com Strong => modo (a)).
--    p_term vazio E sem filtro Strong => 0 linhas (não despeja a Bíblia).
-- ---------------------------------------------------------------------------
create or replace function public.dalet_concordance_search(
  p_term text,
  p_match_mode text,
  p_testament text,
  p_book_id text,
  p_chapter integer,
  p_verse integer,
  p_original_script text,
  p_strong_filter text,
  p_sort_by text,
  p_limit integer,
  p_offset integer
)
returns table (
  id text,
  book_id text,
  book_order integer,
  book_name text,
  book_abbr text,
  testament text,
  chapter integer,
  verse integer,
  verse_text text,
  prev_verse_num integer,
  prev_verse_text text,
  next_verse_num integer,
  next_verse_text text,
  strong_codes text[],
  original_word text,
  book_occurrence_count bigint,
  total_count bigint
)
language sql
stable
security definer
set search_path = public
as $$
  with args as (
    select
      nullif(btrim(coalesce(p_term, '')), '') as term,
      lower(coalesce(nullif(btrim(p_match_mode), ''), 'phrase')) as match_mode,
      nullif(btrim(p_testament), '') as testament,
      nullif(btrim(p_book_id), '') as book_id,
      p_chapter as chapter,
      p_verse as verse,
      nullif(btrim(p_original_script), '') as original_script,
      public.dalet_normalize_strong_code(
        nullif(btrim(coalesce(p_strong_filter, '')), ''),
        case when nullif(btrim(p_original_script), '') = 'grego' then 'G' else 'H' end
      ) as strong_code,
      lower(coalesce(nullif(btrim(p_sort_by), ''), 'book_order')) as sort_by,
      least(greatest(coalesce(p_limit, 20), 1), 100) as lim,
      greatest(coalesce(p_offset, 0), 0) as off
  ),
  -- (a) Ocorrências interlineares por Strong (vazio até a Fase 2)
  strong_branch as (
    select
      iw.id::text as id,
      b.id as book_id,
      b.book_order as book_order,
      b.name as book_name,
      b.abbr as book_abbr,
      b.testament as testament,
      iw.chapter as chapter,
      iw.verse as verse,
      v.text as verse_text,
      pv.verse as prev_verse_num,
      pv.text as prev_verse_text,
      nv.verse as next_verse_num,
      nv.text as next_verse_text,
      array[iw.strong_number] as strong_codes,
      iw.original_word as original_word,
      count(*) over (partition by b.id) as book_occurrence_count
    from public.interlinear_words iw
    join public.dalet_books b on b.id = iw.book_id
    join public.verses v
      on v.book = b.name and v.chapter = iw.chapter and v.verse = iw.verse
      and v.version = 'ARC'
    left join public.verses pv
      on pv.book = v.book and pv.chapter = v.chapter and pv.verse = v.verse - 1
      and pv.version = 'ARC'
    left join public.verses nv
      on nv.book = v.book and nv.chapter = v.chapter and nv.verse = v.verse + 1
      and nv.version = 'ARC',
    args a
    where a.strong_code is not null
      and iw.strong_number = a.strong_code
      and (a.testament is null or b.testament = a.testament)
      and (a.book_id is null or b.id = a.book_id)
      and (a.chapter is null or iw.chapter = a.chapter)
      and (a.verse is null or iw.verse = a.verse)
      and (a.original_script is null
        or (a.original_script = 'hebraico' and b.testament = 'AT')
        or (a.original_script = 'grego' and b.testament = 'NT'))
  ),
  -- (b) Busca textual real em verses (ARC)
  text_branch as (
    select
      (b.id || '-' || v.chapter || '-' || v.verse) as id,
      b.id as book_id,
      b.book_order as book_order,
      b.name as book_name,
      b.abbr as book_abbr,
      b.testament as testament,
      v.chapter as chapter,
      v.verse as verse,
      v.text as verse_text,
      pv.verse as prev_verse_num,
      pv.text as prev_verse_text,
      nv.verse as next_verse_num,
      nv.text as next_verse_text,
      '{}'::text[] as strong_codes,
      null::text as original_word,
      count(*) over (partition by b.id) as book_occurrence_count
    from public.verses v
    join public.dalet_books b on b.name = v.book
    left join public.verses pv
      on pv.book = v.book and pv.chapter = v.chapter and pv.verse = v.verse - 1
      and pv.version = 'ARC'
    left join public.verses nv
      on nv.book = v.book and nv.chapter = v.chapter and nv.verse = v.verse + 1
      and nv.version = 'ARC',
    args a
    where a.strong_code is null
      and v.version = 'ARC'
      and (a.testament is null or b.testament = a.testament)
      and (a.book_id is null or b.id = a.book_id)
      and (a.chapter is null or v.chapter = a.chapter)
      and (a.verse is null or v.verse = a.verse)
      and (a.original_script is null
        or (a.original_script = 'hebraico' and b.testament = 'AT')
        or (a.original_script = 'grego' and b.testament = 'NT'))
      and (
        -- reference: só filtros de capítulo/versículo/livro (termo ignorado)
        (a.match_mode = 'reference'
          and (a.chapter is not null or a.verse is not null or a.book_id is not null))
        -- exact_word: palavra inteira (fronteira \y), com escape de regex
        or (a.match_mode = 'exact_word' and a.term is not null
          and v.text ~* ('\y' || public.dalet_regex_escape(a.term) || '\y'))
        -- phrase e demais: trecho exato (ilike)
        or (a.match_mode not in ('reference', 'exact_word') and a.term is not null
          and v.text ilike '%' || a.term || '%')
      )
  ),
  combined as (
    select * from strong_branch
    union all
    select * from text_branch
  ),
  numbered as (
    select c.*, count(*) over () as total_count_all
    from combined c, args a
    order by
      (case when a.sort_by = 'occurrence_frequency' then c.book_occurrence_count else 0 end) desc,
      c.book_order, c.chapter, c.verse
    limit (select lim from args) offset (select off from args)
  )
  select
    n.id, n.book_id, n.book_order, n.book_name, n.book_abbr, n.testament,
    n.chapter, n.verse, n.verse_text,
    n.prev_verse_num, n.prev_verse_text, n.next_verse_num, n.next_verse_text,
    n.strong_codes, n.original_word, n.book_occurrence_count,
    n.total_count_all as total_count
  from numbered n;
$$;

comment on function public.dalet_concordance_search(text, text, text, text, integer, integer, text, text, text, integer, integer) is
  'Concordância (RPC do frontend). Com filtro Strong usa interlinear_words (vazia até Fase 2 => 0 linhas honestas); sem filtro faz busca textual real em verses (ARC), com strong_codes vazio.';

-- Permissões de execução via PostgREST ---------------------------------------
grant execute on function public.dalet_hebrew_lexicon_search(text, text, text, integer, integer) to anon, authenticated;
grant execute on function public.dalet_greek_lexicon_search(text, text, text, integer, integer) to anon, authenticated;
grant execute on function public.dalet_concordance_search(text, text, text, text, integer, integer, text, text, text, integer, integer) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Verificação rápida (rode no SQL Editor após aplicar este arquivo):
--   select dalet_hebrew_lexicon_search('H1254', 'strong', null, 10, 0);
--   select dalet_greek_lexicon_search('logos', 'transliteration', null, 10, 0);
--   select * from dalet_concordance_search('amor', 'phrase', null, null,
--     null, null, null, null, 'book_order', 5, 0);
--   -- antes da importação: léxicos retornam total_count 0; concordância
--   -- textual já retorna ocorrências reais de verses (ARC).
-- ============================================================================
