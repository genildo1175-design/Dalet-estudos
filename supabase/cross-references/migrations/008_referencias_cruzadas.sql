-- ============================================================================
-- 008_referencias_cruzadas.sql — base de referências cruzadas do Dalet
-- ============================================================================
-- Genildo viu no painel da palavra o aviso "A base de referências
-- cruzadas ainda não existe no Supabase" e pediu referências de verdade.
--
-- Fonte dos dados (lotes em ../data/): OpenBible.info — Bible Cross
-- References (https://www.openbible.info/labs/cross-references/),
-- licença Creative Commons Attribution 4.0 (CC BY 4.0). O arquivo
-- baixado traz o cabeçalho "#www.openbible.info CC-BY 2026-12-07".
-- Os dados vêm principalmente do Treasury of Scripture Knowledge
-- (domínio público), com votos de relevância da comunidade OpenBible.
-- ATRIBUIÇÃO OBRIGATÓRIA (CC BY): "Referências cruzadas:
-- OpenBible.info (CC BY 4.0)" — exibida no app nas telas que usam a
-- base. Total: 344.799 referências versículo → versículo/intervalo.
--
-- A tabela `cross_references` que já existia no projeto (vazia, esquema
-- desconhecido — sondada via anon em 11 dez 2026: 0 linhas, só a
-- coluna `id` confirmada) NÃO é tocada. Esta migration cria uma tabela
-- nova, com nome claro: public.dalet_cross_references.
--
-- Desenho:
--   * Livros gravados como book_order (1–66, o mesmo de dalet_books),
--     para os lotes de importação ficarem compactos o bastante para
--     colar no SQL Editor pelo celular. As RPCs resolvem id/nome/
--     abreviatura/testamento via dalet_books.
--   * Destino pode ser intervalo (88.150 casos), inclusive cruzando
--     capítulo (650) e livro (18): por isso to_*_end separados.
--   * votes = votos de relevância da comunidade OpenBible (pode ser
--     negativo: 1.172 casos que a comunidade julgou irrelevantes —
--     ficam na base, mas as RPCs filtram votes >= 0 por padrão).
--   * Idempotente: pode rodar 2x; os lotes usam ON CONFLICT DO NOTHING.
-- Pré-requisitos: 001 aplicada (dalet_books) e tabela verses (ARC).
-- Depois desta migration, rodar os lotes ../data/xref_lote_01.sql …
-- xref_lote_18.sql, um por vez, conferindo a contagem após cada um
-- (ver README_REFERENCIAS_CRUZADAS.md).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1) Tabela
-- ---------------------------------------------------------------------------
create table if not exists public.dalet_cross_references (
  from_book_order  smallint not null check (from_book_order between 1 and 66),
  from_chapter     smallint not null check (from_chapter >= 1),
  from_verse       smallint not null check (from_verse >= 1),
  to_book_order    smallint not null check (to_book_order between 1 and 66),
  to_chapter       smallint not null check (to_chapter >= 1),
  to_verse_start   smallint not null check (to_verse_start >= 1),
  to_book_end_order smallint not null check (to_book_end_order between 1 and 66),
  to_chapter_end   smallint not null check (to_chapter_end >= 1),
  to_verse_end     smallint not null check (to_verse_end >= 1),
  votes            integer  not null default 0,
  primary key (
    from_book_order, from_chapter, from_verse,
    to_book_order, to_chapter, to_verse_start,
    to_book_end_order, to_chapter_end, to_verse_end
  )
);

comment on table public.dalet_cross_references is
  'Referências cruzadas versículo→versículo/intervalo. Fonte: OpenBible.info Bible Cross References (https://www.openbible.info/labs/cross-references/), CC BY 4.0; dados principalmente do Treasury of Scripture Knowledge (domínio público), votos da comunidade OpenBible. Livros = book_order de dalet_books.';

create index if not exists dalet_cross_references_from_idx
  on public.dalet_cross_references
  (from_book_order, from_chapter, from_verse, votes desc);

create index if not exists dalet_cross_references_to_idx
  on public.dalet_cross_references
  (to_book_order, to_chapter, to_verse_start, votes desc);

alter table public.dalet_cross_references enable row level security;
drop policy if exists dalet_cross_references_select_public
  on public.dalet_cross_references;
create policy dalet_cross_references_select_public
  on public.dalet_cross_references for select
  to anon, authenticated
  using (true);
revoke insert, update, delete on public.dalet_cross_references
  from anon, authenticated;
grant select on public.dalet_cross_references to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2) Rótulo da referência de destino (ex.: "Jo 1:1–3", "Sl 89:11–12",
--    "Pv 8:22–30", intervalo entre livros: "Gn 1:1–Êx 1:1")
-- ---------------------------------------------------------------------------
create or replace function public.dalet_cross_reference_label(
  p_to_abbr text,
  p_to_chapter integer,
  p_to_verse_start integer,
  p_to_end_abbr text,
  p_to_chapter_end integer,
  p_to_verse_end integer
)
returns text
language sql
immutable
set search_path = public
as $$
  select case
    when p_to_end_abbr is distinct from p_to_abbr then
      p_to_abbr || ' ' || p_to_chapter || ':' || p_to_verse_start
        || '–' || p_to_end_abbr || ' ' || p_to_chapter_end || ':'
        || p_to_verse_end
    when p_to_chapter_end <> p_to_chapter then
      p_to_abbr || ' ' || p_to_chapter || ':' || p_to_verse_start
        || '–' || p_to_chapter_end || ':' || p_to_verse_end
    when p_to_verse_end <> p_to_verse_start then
      p_to_abbr || ' ' || p_to_chapter || ':' || p_to_verse_start
        || '–' || p_to_verse_end
    else
      p_to_abbr || ' ' || p_to_chapter || ':' || p_to_verse_start
  end;
$$;

-- ---------------------------------------------------------------------------
-- 3) RPC do painel da palavra / painel do versículo / Pesquisa Avançada:
--    referências cruzadas DE um versículo, mais relevantes primeiro,
--    com o texto ARC do primeiro versículo de destino.
--    Retorno: { items: [...], total_count: n }
-- ---------------------------------------------------------------------------
create or replace function public.dalet_cross_references_for_verse(
  p_book_id text,
  p_chapter integer,
  p_verse integer,
  p_limit integer default 20,
  p_offset integer default 0,
  p_min_votes integer default 0
)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with anchor as (
    select book_order from public.dalet_books where id = p_book_id
  ),
  filtered as (
    select x.*
    from public.dalet_cross_references x
    join anchor a on a.book_order = x.from_book_order
    where x.from_chapter = p_chapter
      and x.from_verse = p_verse
      and x.votes >= coalesce(p_min_votes, 0)
  ),
  page as (
    select *
    from filtered
    order by votes desc, to_book_order, to_chapter, to_verse_start
    limit least(greatest(coalesce(p_limit, 20), 1), 100)
    offset greatest(coalesce(p_offset, 0), 0)
  )
  select jsonb_build_object(
    'total_count', (select count(*) from filtered),
    'items', coalesce((
      select jsonb_agg(item order by votes desc, to_book_order,
                       to_chapter, to_verse_start)
      from (
        select
          p.votes,
          p.to_book_order,
          p.to_chapter,
          p.to_verse_start,
          jsonb_build_object(
            'bookId', tb.id,
            'bookName', tb.name,
            'bookAbbr', tb.abbr,
            'testament', tb.testament,
            'chapter', p.to_chapter,
            'verseStart', p.to_verse_start,
            'verseEnd', p.to_verse_end,
            'chapterEnd', p.to_chapter_end,
            'bookEndId', te.id,
            'reference', public.dalet_cross_reference_label(
              tb.abbr, p.to_chapter, p.to_verse_start,
              te.abbr, p.to_chapter_end, p.to_verse_end),
            'votes', p.votes,
            'text', coalesce(v.text, '')
          ) as item
        from page p
        join public.dalet_books tb on tb.book_order = p.to_book_order
        join public.dalet_books te
          on te.book_order = p.to_book_end_order
        left join lateral (
          select vv.text
          from public.verses vv
          where vv.book = tb.name
            and vv.chapter = p.to_chapter
            and vv.verse = p.to_verse_start
            and vv.version = 'ARC'
          limit 1
        ) v on true
      ) rows
    ), '[]'::jsonb)
  );
$$;

revoke execute on function public.dalet_cross_references_for_verse(
  text, integer, integer, integer, integer, integer) from public;
grant execute on function public.dalet_cross_references_for_verse(
  text, integer, integer, integer, integer, integer)
  to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 4) RPC do módulo Referências Cruzadas — mesma assinatura que o
--    crossRefProvider.ts já chama desde a origem do projeto
--    (p_mode, p_book_id, p_chapter, p_verse, p_keyword, p_nature,
--    p_testament_bridge, p_page, p_page_size) e mesmo formato de
--    retorno { items: CrossReferenceConnection[], totalItems }.
--    Honestidade sobre os modos: a base OpenBible/TSK NÃO classifica
--    natureza (citação/alusão/tipologia...) nem tema/personagem.
--    Por isso toda conexão sai como 'relacao_tematica' com a
--    justificativa dizendo exatamente isso; filtro de natureza
--    diferente devolve 0 (nada inventado). Modos de palavra/tema/
--    personagem/acontecimento buscam o termo no texto ARC do
--    versículo de destino.
-- ---------------------------------------------------------------------------
create or replace function public.dalet_cross_references_search(
  p_mode text,
  p_book_id text,
  p_chapter integer,
  p_verse integer,
  p_keyword text,
  p_nature text,
  p_testament_bridge text,
  p_page integer,
  p_page_size integer
)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with params as (
    select
      coalesce(p_mode, 'versiculo') as mode,
      nullif(btrim(coalesce(p_keyword, '')), '') as keyword,
      coalesce(p_nature, 'all') as nature,
      coalesce(p_testament_bridge, 'all') as bridge,
      greatest(coalesce(p_page, 1), 1) as page,
      least(greatest(coalesce(p_page_size, 20), 1), 100) as page_size,
      (select book_order from public.dalet_books where id = p_book_id)
        as anchor_order
  ),
  filtered as (
    select x.*
    from public.dalet_cross_references x
    cross join params pr
    join public.dalet_books fb on fb.book_order = x.from_book_order
    join public.dalet_books tb on tb.book_order = x.to_book_order
    where x.votes >= 0
      -- natureza: a base não classifica; só 'all' e 'relacao_tematica'
      -- têm resposta honesta
      and pr.nature in ('all', 'relacao_tematica')
      -- ponte entre testamentos
      and (
        pr.bridge = 'all'
        or (pr.bridge = 'at_nt' and fb.testament <> tb.testament)
        or (pr.bridge = 'at_at'
            and fb.testament = 'AT' and tb.testament = 'AT')
        or (pr.bridge = 'nt_nt'
            and fb.testament = 'NT' and tb.testament = 'NT')
      )
      and (
        case
          when pr.mode = 'at_nt' then fb.testament <> tb.testament
          when pr.mode in ('palavra', 'tema', 'personagem',
                           'acontecimento')
               and pr.keyword is not null then
            exists (
              select 1 from public.verses vv
              where vv.book = tb.name
                and vv.chapter = x.to_chapter
                and vv.verse = x.to_verse_start
                and vv.version = 'ARC'
                and vv.text ilike '%' || pr.keyword || '%'
            )
          when pr.mode in ('citacao_direta', 'alusao_textual',
                           'paralelo_narrativo', 'tipologica',
                           'profetica') then
            -- sem classificação de natureza na base: nada a devolver
            -- sem inventar (o módulo mostra o estado honesto)
            false
          else
            -- 'versiculo' (e demais modos com âncora): do versículo
            -- ou do capítulo inteiro quando p_verse é null
            pr.anchor_order is not null
            and x.from_book_order = pr.anchor_order
            and x.from_chapter = p_chapter
            and (p_verse is null or x.from_verse = p_verse)
        end
      )
      -- palavra-chave também refina o modo versículo, quando presente
      and (
        pr.mode <> 'versiculo'
        or pr.keyword is null
        or exists (
          select 1 from public.verses vv
          where vv.book = tb.name
            and vv.chapter = x.to_chapter
            and vv.verse = x.to_verse_start
            and vv.version = 'ARC'
            and vv.text ilike '%' || pr.keyword || '%'
        )
      )
  ),
  page as (
    select *
    from filtered
    order by votes desc, from_book_order, from_chapter, from_verse,
             to_book_order, to_chapter, to_verse_start
    limit (select page_size from params)
    offset (select (page - 1) * page_size from params)
  )
  select jsonb_build_object(
    'totalItems', (select count(*) from filtered),
    'items', coalesce((
      select jsonb_agg(item order by votes desc, from_book_order,
                       from_chapter, from_verse, to_book_order,
                       to_chapter, to_verse_start)
      from (
        select
          p.votes, p.from_book_order, p.from_chapter, p.from_verse,
          p.to_book_order, p.to_chapter, p.to_verse_start,
          jsonb_build_object(
            'id', 'xref-' || fb.id || '-' || p.from_chapter || '-'
                  || p.from_verse || '-' || tb.id || '-' || p.to_chapter
                  || '-' || p.to_verse_start || '-' || p.to_verse_end,
            'sourceBookId', fb.id,
            'sourceBookName', fb.name,
            'sourceTestament', fb.testament,
            'sourceChapter', p.from_chapter,
            'sourceVerseLabel', fb.name || ' ' || p.from_chapter || ':'
                                || p.from_verse,
            'targetBookId', tb.id,
            'targetBookName', tb.name,
            'targetTestament', tb.testament,
            'targetChapter', p.to_chapter,
            'targetVerse', p.to_verse_start,
            'targetVerseLabel', tb.name || ' ' || p.to_chapter || ':'
              || p.to_verse_start
              || case
                   when p.to_book_end_order <> p.to_book_order then
                     '–' || te.name || ' ' || p.to_chapter_end || ':'
                     || p.to_verse_end
                   when p.to_chapter_end <> p.to_chapter then
                     '–' || p.to_chapter_end || ':' || p.to_verse_end
                   when p.to_verse_end <> p.to_verse_start then
                     '–' || p.to_verse_end
                   else ''
                 end,
            'nature', 'relacao_tematica',
            'secondaryAxes', '[]'::jsonb,
            'sharedKeywords', '[]'::jsonb,
            'themes', '[]'::jsonb,
            'characters', '[]'::jsonb,
            'events', '[]'::jsonb,
            'summary', coalesce(v.text, ''),
            'textualJustification',
              'Conexão registrada na base de referências cruzadas '
              || 'OpenBible.info (principalmente Treasury of Scripture '
              || 'Knowledge), com ' || p.votes
              || ' voto(s) de relevância da comunidade. A base não '
              || 'classifica a natureza da relação (citação, alusão, '
              || 'tipologia) — confira no texto.',
            'methodologicalNote',
              'Referência cruzada clássica (TSK/OpenBible), ordenada '
              || 'pelos votos da comunidade; não é uma classificação '
              || 'exegética do Dalet.',
            'sourceCitation',
              'OpenBible.info — Bible Cross References (CC BY 4.0)',
            'isDemonstrative', false
          ) as item
        from page p
        join public.dalet_books fb on fb.book_order = p.from_book_order
        join public.dalet_books tb on tb.book_order = p.to_book_order
        join public.dalet_books te
          on te.book_order = p.to_book_end_order
        left join lateral (
          select vv.text
          from public.verses vv
          where vv.book = tb.name
            and vv.chapter = p.to_chapter
            and vv.verse = p.to_verse_start
            and vv.version = 'ARC'
          limit 1
        ) v on true
      ) rows
    ), '[]'::jsonb)
  );
$$;

revoke execute on function public.dalet_cross_references_search(
  text, text, integer, integer, text, text, text, integer, integer)
  from public;
grant execute on function public.dalet_cross_references_search(
  text, text, integer, integer, text, text, text, integer, integer)
  to anon, authenticated;

-- Conferência (rodar depois dos lotes; esperado no fim: 344799):
select count(*) as total_referencias_cruzadas
from public.dalet_cross_references;
