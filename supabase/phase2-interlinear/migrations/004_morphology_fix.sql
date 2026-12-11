-- ============================================================================
-- Dalet Estudos — 004_morphology_fix.sql
-- Correção da RPC dalet_morphology_search (timeout — TESTE-APP.md, bug #1)
-- ----------------------------------------------------------------------------
-- COMO RODAR: depois de 001, 002 e 003 e de TODOS os lotes do interlinear,
-- cole este arquivo inteiro no SQL Editor do Supabase e clique em Run.
-- Idempotente (CREATE EXTENSION / ADD COLUMN / CREATE INDEX com
-- IF NOT EXISTS, CREATE OR REPLACE). NÃO apaga nada, NÃO reimporta nada,
-- NÃO muda a assinatura da RPC nem o formato da resposta — o frontend
-- continua chamando dalet_morphology_search do mesmo jeito.
-- Pré-requisito: 003 aplicado antes (dalet_main_pos e as colunas
-- qere_word/is_ketiv/strong_status vêm de lá; dalet_unaccent_latin e
-- dalet_normalize_strong_code vêm de 002).
--
-- POR QUE A 003 ESTOURAVA O TEMPO (teste de 11 dez 2026):
--   H1254/hebraico 3,8 s, G3056/grego 8,4 s, "logos"/grego 3,3 s — sempre
--   {"code":"57014","message":"canceling statement due to statement timeout"}.
--   A RPC varria os 443.061 tokens DUAS vezes (uma para o count(*), outra
--   para a página) e, em CADA linha, avaliava dalet_main_pos() — com
--   regexp_replace por linha, em até 7 ramos do OR — dalet_unaccent_latin()
--   e dalet_normalize_strong_code() com o testamento da linha. O índice
--   em strong_number (001) já existia, mas nenhum predicado conseguia
--   usá-lo por causa dos ORs com ILIKE e funções por linha.
--
-- O QUE MUDA:
--   1. Extensão pg_trgm + índices GIN trigram (gin_trgm_ops) para os
--      ILIKE '%termo%': original_word, original_unpointed, root_word,
--      morphology_code, transliteration e a expressão
--      dalet_unaccent_latin(lower(transliteration)). Um ILIKE '%x%'
--      sem índice varre a tabela inteira; com trigram ele vira busca
--      por índice.
--   2. Índice de expressão (dalet_main_pos(part_of_speech)) para o
--      filtro de classe gramatical, que antes avaliava a função por linha.
--   3. Duas colunas GERADAS (stored, calculadas na escrita, não na busca):
--        main_pos      = dalet_main_pos(part_of_speech)
--        translit_norm = dalet_unaccent_latin(lower(transliteration))
--      Materializam os mesmos valores dos índices de expressão, para
--      consultas futuras não precisarem avaliar função por linha.
--      (A RPC abaixo usa as formas de expressão, para que os índices
--      dos itens 1 e 2 sejam os exercitados.)
--   4. Índices de apoio: (testament, main_pos) e
--      (strong_number, testament) WHERE strong_number IS NOT NULL.
--   5. A RPC reescrita em PL/pgSQL, com a MESMA assinatura e o MESMO
--      json de saída {items, total_count}:
--      a. termo, testamento, classe, limite, offset, termo sem acento e
--         os códigos Strong (H e G) são calculados UMA VEZ no início;
--      b. caminho rápido Strong: quando o termo É um código Strong
--         válido ('H1254', 'G3056', ou só dígitos — '1254' vira H1254
--         no AT, G1254 no NT, os dois sem filtro de testamento), a
--         busca filtra APENAS por iw.strong_number = código (caminho
--         do índice em strong_number), sem avaliar nenhum ILIKE;
--      c. caminho texto: mesmos campos de busca da 003 (palavra
--         original, forma sem pontuação, transliteração sem acento,
--         lema, código morfológico), com os valores pré-calculados e
--         sem chamar funções por linha nos predicados de índice;
--      d. o total é contado SEM os joins (só interlinear_words) e os
--         joins com dalet_books / strong_entries só acontecem nas
--         linhas da página (limit/offset);
--      e. mesmos filtros de p_pos da 003 e mesmo formato de cada item.
--   O que NÃO muda: busca por palavra original, forma sem pontuação,
--   transliteração, lema e código morfológico continuam iguais; o termo
--   vazio continua listando (paginado) com os filtros de língua/classe.
--
-- VERIFICAÇÃO (após rodar, no SQL Editor):
--   select * from dalet_morphology_search('H1254', 'hebraico', null, 5, 0);
--     -- total_count 54, 1ª linha Gn 1:1 בָּרָא, sem timeout
--   select * from dalet_morphology_search('G3056', 'grego', null, 5, 0);
--     -- total_count 330, 1ª linha Mt 5:32 λόγου
--   select * from dalet_morphology_search('logos', 'grego', null, 5, 0);
--     -- total_count 69, 1ª linha Mt 5:37 λόγος (só os tokens cuja
--     -- transliteração contém 'logos'; as formas flexionadas de G3056
--     -- — logou, logon, logō etc. — não casam com 'logos')
--   select * from dalet_morphology_search('', null, 'Verbo', 5, 0);
--     -- lista paginada de verbos, total_count > 0
--   select count(*) from public.interlinear_words;  -- 443.061 (não muda)
--
-- SEGURANÇA: mesma SECURITY DEFINER com search_path travado em public,
-- só leitura, LIMIT travado em 100, grant a anon/authenticated mantido.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Extensão pg_trgm (busca por substring com índice GIN)
--    Disponível no Supabase. Se já existir, não faz nada.
-- ---------------------------------------------------------------------------
create extension if not exists pg_trgm;

-- ---------------------------------------------------------------------------
-- 2. Índices GIN trigram para os ILIKE '%termo%' do caminho texto
--    (originais da 003; sem índice, cada um varria os 443.061 tokens).
-- ---------------------------------------------------------------------------
create index if not exists interlinear_words_original_word_trgm_idx
  on public.interlinear_words using gin (original_word gin_trgm_ops);

create index if not exists interlinear_words_original_unpointed_trgm_idx
  on public.interlinear_words using gin (original_unpointed gin_trgm_ops);

create index if not exists interlinear_words_root_word_trgm_idx
  on public.interlinear_words using gin (root_word gin_trgm_ops);

create index if not exists interlinear_words_morphology_code_trgm_idx
  on public.interlinear_words using gin (morphology_code gin_trgm_ops);

create index if not exists interlinear_words_transliteration_trgm_idx
  on public.interlinear_words using gin (transliteration gin_trgm_ops);

-- Transliteração sem acento: a RPC busca com
-- dalet_unaccent_latin(lower(transliteration)) LIKE '%termo%', então o
-- índice é sobre a MESMA expressão (e não sobre a coluna crua).
create index if not exists interlinear_words_translit_norm_trgm_idx
  on public.interlinear_words
  using gin (public.dalet_unaccent_latin(lower(transliteration)) gin_trgm_ops);

-- ---------------------------------------------------------------------------
-- 3. Índice de expressão para o filtro de classe gramatical
--    A RPC filtra por dalet_main_pos(part_of_speech); com o índice de
--    expressão, a igualdade (ex.: = 'Verbo') usa o índice em vez de
--    avaliar regexp_replace por linha.
-- ---------------------------------------------------------------------------
create index if not exists interlinear_words_main_pos_expr_idx
  on public.interlinear_words (public.dalet_main_pos(part_of_speech));

-- ---------------------------------------------------------------------------
-- 4. Colunas geradas (calculadas na escrita, não na busca)
--    Pré-requisito: dalet_main_pos (003) e dalet_unaccent_latin (002),
--    ambas IMMUTABLE. Materializam os valores dos índices de expressão
--    para consultas futuras. A RPC usa as formas de expressão (itens 2 e 3).
-- ---------------------------------------------------------------------------
alter table public.interlinear_words
  add column if not exists main_pos text
    generated always as (public.dalet_main_pos(part_of_speech)) stored;

alter table public.interlinear_words
  add column if not exists translit_norm text
    generated always as (public.dalet_unaccent_latin(lower(transliteration))) stored;

comment on column public.interlinear_words.main_pos is
  '004: categoria principal de part_of_speech (dalet_main_pos), materializada para consultas não avaliarem função por linha.';
comment on column public.interlinear_words.translit_norm is
  '004: transliteração sem acento e em minúsculas, materializada para consultas não avaliarem função por linha.';

-- ---------------------------------------------------------------------------
-- 5. Índices de apoio (os de 001 — strong_number e referência — continuam)
-- ---------------------------------------------------------------------------
create index if not exists interlinear_words_main_pos_idx
  on public.interlinear_words (testament, main_pos);

create index if not exists interlinear_words_strong_testament_idx
  on public.interlinear_words (strong_number, testament)
  where strong_number is not null;

-- ---------------------------------------------------------------------------
-- 6. dalet_morphology_search reescrita em PL/pgSQL
--    Mesma assinatura (p_term, p_language, p_pos, p_limit, p_offset) e
--    mesma saída jsonb {items: MorphologicalAnalysisRecord[], total_count}.
--    Mapeamento de filtros (ver 003 e morphology/contracts.ts):
--      'Pronome' casa 'Pronome%' ('Pronome pessoal', 'Pronome
--      demonstrativo', 'Pronome interrogativo/indefinido', ...);
--      'Artigo' casa 'Artigo%'; 'Preposição / Partícula' casa
--      'Preposição', 'Conjunção', 'Partícula', 'Advérbio', 'Interjeição'.
--    Busca do termo: palavra original (com/sem pontuação), transliteração
--    (sem acento), lema (root_word), código Strong e código morfológico.
--    Os campos hebrew/greek (breakdown estruturado) NÃO vêm aqui:
--    são opcionais no contrato e exigem parse do código morfológico
--    (Fase 2b). grammaticalCode traz o código OSHB (hebraico) ou
--    Robinson compacto (grego); morphology traz o código-fonte
--    verbatim (OSHB / MorphGNT "POS parsing").
-- ---------------------------------------------------------------------------
create or replace function public.dalet_morphology_search(
  p_term text, p_language text, p_pos text, p_limit integer, p_offset integer
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_term text;
  v_testament text;
  v_pos text;
  v_lim integer;
  v_off integer;
  v_term_unaccent text;
  v_strong_h text;
  v_strong_g text;
  v_is_strong boolean;
  v_total bigint;
  v_items jsonb;
begin
  -- Argumentos normalizados UMA VEZ (não por linha).
  v_term := nullif(btrim(coalesce(p_term, '')), '');
  v_testament := case lower(coalesce(nullif(btrim(p_language), ''), 'all'))
    when 'hebraico' then 'AT'
    when 'grego' then 'NT'
    else null
  end;
  v_pos := nullif(btrim(p_pos), '');
  v_lim := least(greatest(coalesce(p_limit, 20), 1), 100);
  v_off := greatest(coalesce(p_offset, 0), 0);
  v_term_unaccent := case when v_term is null then null
    else public.dalet_unaccent_latin(lower(v_term)) end;

  -- Código Strong exato, calculado UMA VEZ (não por linha).
  -- Termo com prefixo ('H1254', 'g3056'): vale o prefixo dado.
  -- Só dígitos ('1254'): H no AT, G no NT, os dois sem testamento.
  v_strong_h := null;
  v_strong_g := null;
  if v_term is not null and upper(v_term) ~ '^H[0-9]{1,4}$' then
    v_strong_h := public.dalet_normalize_strong_code(v_term, 'H');
  elsif v_term is not null and v_term ~ '^[0-9]{1,4}$'
    and (v_testament is null or v_testament = 'AT') then
    v_strong_h := 'H' || lpad(v_term, 4, '0');
  end if;
  if v_term is not null and upper(v_term) ~ '^G[0-9]{1,4}$' then
    v_strong_g := public.dalet_normalize_strong_code(v_term, 'G');
  elsif v_term is not null and v_term ~ '^[0-9]{1,4}$'
    and (v_testament is null or v_testament = 'NT') then
    v_strong_g := 'G' || lpad(v_term, 4, '0');
  end if;
  v_is_strong := v_strong_h is not null or v_strong_g is not null;

  -- Total SEM os joins: só interlinear_words. O filtro de classe usa a
  -- expressão dalet_main_pos(part_of_speech) (índice do item 3) e o
  -- caminho Strong usa só strong_number (índice de 001 / item 5).
  select count(*) into v_total
    from public.interlinear_words iw
   where (v_testament is null or iw.testament = v_testament)
     and (
       v_pos is null or v_pos = 'ALL'
       or (v_pos = 'Substantivo'
           and public.dalet_main_pos(iw.part_of_speech) = 'Substantivo')
       or (v_pos = 'Verbo'
           and public.dalet_main_pos(iw.part_of_speech) = 'Verbo')
       or (v_pos = 'Adjetivo'
           and public.dalet_main_pos(iw.part_of_speech) = 'Adjetivo')
       or (v_pos = 'Pronome'
           and public.dalet_main_pos(iw.part_of_speech) like 'Pronome%')
       or (v_pos = 'Artigo'
           and public.dalet_main_pos(iw.part_of_speech) like 'Artigo%')
       or (v_pos = 'Preposição / Partícula'
           and public.dalet_main_pos(iw.part_of_speech) in
             ('Preposição', 'Conjunção', 'Partícula', 'Advérbio', 'Interjeição'))
     )
     and (
       v_term is null
       -- Termo é código Strong: só strong_number (caminho do índice).
       or (v_is_strong
           and (iw.strong_number = v_strong_h
                or iw.strong_number = v_strong_g))
       -- Termo comum: ILIKEs só sobre colunas / expressões indexadas.
       or (not v_is_strong
           and (
             iw.original_word ilike '%' || v_term || '%'
             or iw.original_unpointed ilike '%' || v_term || '%'
             or public.dalet_unaccent_latin(lower(iw.transliteration))
                  like '%' || v_term_unaccent || '%'
             or iw.root_word ilike '%' || v_term || '%'
             or iw.morphology_code ilike '%' || v_term || '%'
           ))
     );

  -- Página: os joins com dalet_books / strong_entries só acontecem aqui,
  -- nas linhas da página (limit/offset), não no total.
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', p.id::text,
        'language', case when p.testament = 'AT' then 'hebraico' else 'grego' end,
        'reference', p.book_name || ' ' || p.chapter || ':' || p.verse,
        'bookId', p.book_id,
        'bookName', p.book_name,
        'chapter', p.chapter,
        'verse', p.verse,
        'surfaceForm', p.original_word,
        'transliteration', p.transliteration,
        'lemma', coalesce(p.root_word, ''),
        'lemmaTransliteration', coalesce(p.strong_transliteration, ''),
        'strongCode', coalesce(p.strong_number, ''),
        'portugueseGloss', coalesce(p.portuguese_text, ''),
        'grammaticalCode', coalesce(p.morphology_code, ''),
        'classificationSystem', case when p.testament = 'AT'
          then 'Código Morfológico OSHB (WLC)'
          else 'Classificação Morfológica Robinson-Pierpont / MorphGNT' end,
        'sourceName', case when p.testament = 'AT'
          then 'Open Scriptures Hebrew Bible (OSHB / Westminster Leningrad Codex)'
          else 'MorphGNT / SBLGNT' end,
        'isDemonstrativeSpecimen', false,
        'grammaticalIdentification',
          coalesce(p.part_of_speech, 'Não classificado')
          || case when p.morphology is not null and p.morphology <> ''
            then ' · ' || p.morphology else '' end,
        'explanation', case
          when p.is_ketiv then
            'Token ketiv (forma escrita); forma qere (lida): '
            || coalesce(p.qere_word, 'não registrada')
            || '. Transliteração gerada por regra (SBL simplificada, não revisada).'
          when p.strong_number is null then
            'Token sem número Strong (' || p.strong_status || '). '
            || 'Transliteração gerada por regra (SBL simplificada, não revisada).'
          else
            'Token do interlinear completo (Fase 2). '
            || 'Transliteração gerada por regra (SBL simplificada, não revisada).'
          end
      )
    ),
    '[]'::jsonb
  ) into v_items
  from (
    select iw.*, b.name as book_name, b.book_order as book_order,
           e.transliteration as strong_transliteration
      from public.interlinear_words iw
      join public.dalet_books b on b.id = iw.book_id
      left join public.strong_entries e on e.strong_number = iw.strong_number
     where (v_testament is null or iw.testament = v_testament)
       and (
         v_pos is null or v_pos = 'ALL'
         or (v_pos = 'Substantivo'
             and public.dalet_main_pos(iw.part_of_speech) = 'Substantivo')
         or (v_pos = 'Verbo'
             and public.dalet_main_pos(iw.part_of_speech) = 'Verbo')
         or (v_pos = 'Adjetivo'
             and public.dalet_main_pos(iw.part_of_speech) = 'Adjetivo')
         or (v_pos = 'Pronome'
             and public.dalet_main_pos(iw.part_of_speech) like 'Pronome%')
         or (v_pos = 'Artigo'
             and public.dalet_main_pos(iw.part_of_speech) like 'Artigo%')
         or (v_pos = 'Preposição / Partícula'
             and public.dalet_main_pos(iw.part_of_speech) in
               ('Preposição', 'Conjunção', 'Partícula', 'Advérbio', 'Interjeição'))
       )
       and (
         v_term is null
         or (v_is_strong
             and (iw.strong_number = v_strong_h
                  or iw.strong_number = v_strong_g))
         or (not v_is_strong
             and (
               iw.original_word ilike '%' || v_term || '%'
               or iw.original_unpointed ilike '%' || v_term || '%'
               or public.dalet_unaccent_latin(lower(iw.transliteration))
                    like '%' || v_term_unaccent || '%'
               or iw.root_word ilike '%' || v_term || '%'
               or iw.morphology_code ilike '%' || v_term || '%'
             ))
       )
     order by b.book_order, iw.chapter, iw.verse, iw.token_order
     limit v_lim offset v_off
  ) p;

  return jsonb_build_object(
    'items', v_items,
    'total_count', v_total
  );
end;
$$;

comment on function public.dalet_morphology_search(text, text, text, integer, integer) is
  'Análise Morfológica (RPC do frontend, contrato morphology/contracts.ts). 004: atalho por código Strong exato, índices trigram pg_trgm, índice de expressão dalet_main_pos, total sem joins e joins só na página — corrige o timeout da 003 sobre 443.061 tokens.';

grant execute on function public.dalet_morphology_search(text, text, text, integer, integer)
  to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Verificação rápida (rode no SQL Editor após aplicar este arquivo):
--   select * from dalet_morphology_search('H1254', 'hebraico', null, 5, 0);
--   select * from dalet_morphology_search('G3056', 'grego', null, 5, 0);
--   select * from dalet_morphology_search('logos', 'grego', null, 5, 0);
--   select * from dalet_morphology_search('', null, 'Verbo', 5, 0);
--   select count(*) from public.interlinear_words;  -- 443.061 (não muda)
-- ============================================================================
