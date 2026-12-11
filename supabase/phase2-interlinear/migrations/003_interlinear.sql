-- ============================================================================
-- Dalet Estudos — 003_interlinear.sql
-- Ajustes da Fase 2 (interlinear completo) sobre 001_strong_base.sql
-- ----------------------------------------------------------------------------
-- COMO RODAR: depois de 001 e 002, cole este arquivo inteiro no SQL Editor
-- do Supabase e clique em Run. Idempotente (ADD COLUMN IF NOT EXISTS /
-- CREATE OR REPLACE). NÃO apaga nada. Depois rode os lotes
-- phase2-interlinear/data/interlinear_part_*.sql, na ordem, e por fim:
--   select dalet_refresh_strong_occurrences();
-- para preencher occurrences_count em strong_entries.
--
-- O QUE MUDA:
--   1. interlinear_words ganha 3 colunas: qere_word (forma qere de um
--      token ketiv), is_ketiv (o token é a forma escrita ketiv) e
--      strong_status ('resolved' | 'alias' | 'ambiguous' | 'unresolved' |
--      'no_lexeme' — NULL em strong_number só é esperado nos 3 últimos).
--   2. dalet_refresh_strong_occurrences(): recalcula occurrences_count
--      em strong_entries a partir de interlinear_words. NÃO é concedida
--      a anon/authenticated (só o dono do projeto / service_role roda).
--   3. dalet_morphology_search(p_term, p_language, p_pos, p_limit,
--      p_offset): a RPC que o frontend JÁ espera
--      (morphology/morphologyProvider.ts, contrato
--      morphology/contracts.ts: MorphologicalAnalysisRecord) e que NÃO
--      existia em 002. Lê interlinear_words e devolve
--      jsonb {items: MorphologicalAnalysisRecord[], total_count}.
--      Os campos hebrew/greek (breakdown estruturado) NÃO vêm aqui:
--      são opcionais no contrato e exigem parse do código morfológico
--      (Fase 2b). grammaticalCode traz o código OSHB (hebraico) ou
--      Robinson compacto (grego); morphology traz o código-fonte
--      verbatim (OSHB / MorphGNT "POS parsing").
--   4. dalet_syntax_analyze NÃO é criada aqui de propósito: sintaxe
--      exige um treebank (ex.: ETCBC/BHSA, PROIEL) que MorphHB/MorphGNT
--      não trazem. Criar a RPC sem os dados seria simular. Ver
--      README_FASE2.md ("O que ainda falta").
--
-- SEGURANÇA: as funções de leitura são SECURITY DEFINER com search_path
-- travado em public e só leem dados públicos. LIMIT travado em 100.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Novas colunas em interlinear_words
-- ---------------------------------------------------------------------------
alter table public.interlinear_words
  add column if not exists qere_word text;
alter table public.interlinear_words
  add column if not exists is_ketiv boolean not null default false;
alter table public.interlinear_words
  add column if not exists strong_status text not null default 'resolved'
    check (strong_status in
      ('resolved', 'alias', 'ambiguous', 'unresolved', 'no_lexeme'));

comment on column public.interlinear_words.qere_word is
  'Forma qere ("lida") correspondente a um token ketiv ("escrito"). Só preenchida quando is_ketiv é true (1.268 tokens no AT). A forma qere NÃO vira token próprio.';
comment on column public.interlinear_words.is_ketiv is
  'True quando o token é a forma escrita (ketiv) do texto massorético e existe uma leitura qere registrada em qere_word.';
comment on column public.interlinear_words.strong_status is
  'Como o Strong do token foi resolvido: resolved (direto da fonte), alias (tabela de aliases verificados / regra documentada), ambiguous (2+ códigos possíveis — strong_number NULL), unresolved (sem entrada Strong — NULL), no_lexeme (morfema funcional hebraico sem lexema — NULL).';

-- Índice parcial para auditoria: tokens sem Strong (ambíguos / sem resolver).
create index if not exists interlinear_words_unresolved_strong_idx
  on public.interlinear_words (strong_status)
  where strong_number is null;

-- ---------------------------------------------------------------------------
-- 2. dalet_refresh_strong_occurrences()
--    Recalcula occurrences_count em strong_entries a partir dos tokens
--    interlineares. Rode UMA VEZ após todos os lotes (e de novo se
--    reimportar). Verbetes sem nenhuma ocorrência ficam com 0 (não NULL).
--    NÃO concedida a anon/authenticated: só o dono (SQL Editor) roda.
-- ---------------------------------------------------------------------------
create or replace function public.dalet_refresh_strong_occurrences()
returns jsonb
language plpgsql
set search_path = public
as $$
declare
  v_tokens bigint;
  v_entries_with_occurrences int;
  v_entries_zero int;
  v_top jsonb;
begin
  update public.strong_entries e
     set occurrences_count = coalesce(c.n, 0)
    from (
      select strong_number, count(*)::int as n
        from public.interlinear_words
       where strong_number is not null
       group by strong_number
    ) c
   where e.strong_number = c.strong_number;

  -- Verbetes que nunca ocorrem no interlinear ficam com 0.
  update public.strong_entries
     set occurrences_count = 0
   where occurrences_count is null;

  select count(*) into v_tokens from public.interlinear_words;
  select count(*) into v_entries_with_occurrences
    from public.strong_entries where occurrences_count > 0;
  select count(*) into v_entries_zero
    from public.strong_entries where occurrences_count = 0;
  select jsonb_agg(x) into v_top
    from (
      select strong_number, occurrences_count
        from public.strong_entries
       order by occurrences_count desc
       limit 5
    ) x;

  return jsonb_build_object(
    'tokens_interlineares', v_tokens,
    'verbetes_com_ocorrencias', v_entries_with_occurrences,
    'verbetes_com_zero_ocorrencias', v_entries_zero,
    'top_5_por_ocorrencias', coalesce(v_top, '[]'::jsonb)
  );
end;
$$;

comment on function public.dalet_refresh_strong_occurrences() is
  'Fase 2: recalcula occurrences_count em strong_entries a partir de interlinear_words. Rodar após todos os lotes de importação. Não concedida a anon/authenticated.';

revoke execute on function public.dalet_refresh_strong_occurrences()
  from anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. Helper: categoria principal de part_of_speech
--    part_of_speech pode ser composto ('Preposição + Substantivo',
--    'Verbo + Sufixo'). A categoria principal é o último rótulo antes
--    de ' + Sufixo' (hebraico) ou o próprio rótulo (grego, rótulo único).
-- ---------------------------------------------------------------------------
create or replace function public.dalet_main_pos(p_part_of_speech text)
returns text
language sql immutable
set search_path = public
as $$
  select btrim(
    substring(
      btrim(regexp_replace(coalesce(p_part_of_speech, ''), ' \+ Sufixo$', '')),
      '[^+]*$'
    )
  );
$$;

-- ---------------------------------------------------------------------------
-- 4. dalet_morphology_search — Análise Morfológica (RPC do frontend)
--    POST /rest/v1/rpc/dalet_morphology_search
--    body: {p_term, p_language, p_pos, p_limit, p_offset}
--    resposta: jsonb {items: MorphologicalAnalysisRecord[], total_count}
--      p_language: null/'ALL' | 'hebraico' | 'grego'
--      p_pos: null/'ALL' | 'Substantivo' | 'Verbo' | 'Adjetivo' |
--             'Pronome' | 'Artigo' | 'Preposição / Partícula'
--    Mapeamento de filtros (ver morphology/contracts.ts):
--      'Pronome' casa 'Pronome%' ('Pronome pessoal', 'Pronome
--      demonstrativo', 'Pronome interrogativo/indefinido', ...);
--      'Artigo' casa 'Artigo%'; 'Preposição / Partícula' casa
--      'Preposição', 'Conjunção', 'Partícula', 'Advérbio', 'Interjeição'.
--    Busca do termo: palavra original (com/sem pontuação), transliteração
--    (sem acento), lema (root_word), código Strong e código morfológico.
-- ---------------------------------------------------------------------------
create or replace function public.dalet_morphology_search(
  p_term text, p_language text, p_pos text, p_limit integer, p_offset integer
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
      case lower(coalesce(nullif(btrim(p_language), ''), 'all'))
        when 'hebraico' then 'AT'
        when 'grego' then 'NT'
        else null
      end as testament,
      nullif(btrim(p_pos), '') as pos,
      least(greatest(coalesce(p_limit, 20), 1), 100) as lim,
      greatest(coalesce(p_offset, 0), 0) as off
  ),
  filtered as (
    select iw.*, b.name as book_name, b.book_order as book_order,
           e.transliteration as strong_transliteration
      from public.interlinear_words iw
      join public.dalet_books b on b.id = iw.book_id
      left join public.strong_entries e on e.strong_number = iw.strong_number,
      args a
     where (a.testament is null or iw.testament = a.testament)
       and (
         a.pos is null or a.pos = 'ALL'
         or (a.pos = 'Substantivo'
             and public.dalet_main_pos(iw.part_of_speech) = 'Substantivo')
         or (a.pos = 'Verbo'
             and public.dalet_main_pos(iw.part_of_speech) = 'Verbo')
         or (a.pos = 'Adjetivo'
             and public.dalet_main_pos(iw.part_of_speech) = 'Adjetivo')
         or (a.pos = 'Pronome'
             and public.dalet_main_pos(iw.part_of_speech) like 'Pronome%')
         or (a.pos = 'Artigo'
             and public.dalet_main_pos(iw.part_of_speech) like 'Artigo%')
         or (a.pos = 'Preposição / Partícula'
             and public.dalet_main_pos(iw.part_of_speech) in
               ('Preposição', 'Conjunção', 'Partícula', 'Advérbio', 'Interjeição'))
       )
       and (
         a.term is null
         or iw.original_word ilike '%' || a.term || '%'
         or iw.original_unpointed ilike '%' || a.term || '%'
         or public.dalet_unaccent_latin(lower(iw.transliteration))
             like '%' || public.dalet_unaccent_latin(lower(a.term)) || '%'
         or iw.root_word ilike '%' || a.term || '%'
         or iw.strong_number =
             public.dalet_normalize_strong_code(a.term,
               case when iw.testament = 'AT' then 'H' else 'G' end)
         or iw.morphology_code ilike '%' || a.term || '%'
       )
  ),
  counted as (select count(*)::bigint as total from filtered),
  page as (
    select *
      from filtered
     order by book_order, chapter, verse, token_order
     limit (select lim from args) offset (select off from args)
  )
  select jsonb_build_object(
    'items',
    coalesce(
      (select jsonb_agg(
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
      ) from page p),
      '[]'::jsonb
    ),
    'total_count', (select total from counted)
  );
$$;

comment on function public.dalet_morphology_search(text, text, text, integer, integer) is
  'Análise Morfológica (RPC do frontend, contrato morphology/contracts.ts). Lê interlinear_words (Fase 2) e devolve {items: MorphologicalAnalysisRecord[], total_count}. Breakdown hebrew/greek estruturado não incluído (Fase 2b).';

grant execute on function public.dalet_morphology_search(text, text, text, integer, integer)
  to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Verificação rápida (rode no SQL Editor após aplicar este arquivo e os
-- lotes; antes dos lotes, as contagens são 0 — resultado honesto):
--   select count(*) from public.interlinear_words;               -- 443.061
--   select strong_status, count(*) from public.interlinear_words
--     group by 1 order by 2 desc;
--   select * from dalet_morphology_search('logos', 'grego', null, 5, 0);
--   select * from dalet_morphology_search('H1254', 'hebraico', null, 5, 0);
--   select dalet_refresh_strong_occurrences();
--   select strong_number, occurrences_count from public.strong_entries
--     where strong_number in ('H1254', 'G3056', 'G3588');
-- ============================================================================
