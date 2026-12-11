# Resumo — Base Strong do Dalet Estudos

**Data:** 10 de dezembro de 2026
**Pedido:** Genildo escolheu "Preparar o SQL da base Strong".
**Status:** entregue e validado localmente (32/32 checagens passaram num
Postgres real via PGlite). Nada foi escrito no Supabase do Genildo — os
arquivos estão prontos para ele rodar no SQL Editor.

## O que foi criado

```
supabase/
├── migrations/
│   ├── 001_strong_base.sql      # tabelas + índices + RLS + catálogo de 66 livros
│   └── 002_strong_rpcs.sql      # 3 RPCs exatamente como o frontend espera
├── data/
│   ├── strong_import_part_01.sql … part_15.sql   # 14.197 verbetes reais
│   └── strong_import_report.json                 # contagens, lacunas, hashes
├── import_strong.mjs            # baixa a fonte, valida e (re)gera os lotes
├── validate_local.mjs           # validação local (PGlite) — 32 checagens
├── README_SUPABASE_STRONG.md    # passo a passo para rodar no SQL Editor
└── RESUMO_STRONG.md             # este arquivo
```

### 001 — Schema (`strong_entries`, `dalet_books`, `interlinear_words`)
- **`strong_entries`**: uma linha por número Strong. Campos: `strong_number`
  (PK, ex. `H0001`), `numeric_id`, `language` (`hebrew`/`greek`),
  `original_word`, `original_unpointed`, `transliteration`, `pronunciation`,
  `derivation`, `root_code`, `root_consonants`/`root_transliteration` (NULL),
  `part_of_speech`/`pos_category` (NULL), `definition_en` (original de
  Strong), `definition_pt` (NULL), `short_definition_en`, `definitions_json`,
  `senses_json`, `derived_json`, `sources_json`, `occurrences_count` (NULL),
  `source`/`source_license`, `search_vector` + `search_vector_pt` (FTS).
  Índices por número, idioma, original, transliteração e full-text.
  RLS: leitura pública para `anon`/`authenticated`; **sem** policy de escrita
  (escrita só via `service_role`, que ignora RLS).
- **`dalet_books`**: os 66 livros copiados do catálogo do próprio projeto
  (`src/dalet/data/biblicalBooks.ts`), com `cvc_book_name` — necessário para
  a concordância mapear `book_id` → nome da tabela `verses`.
- **`interlinear_words`**: estrutura pronta (token por palavra, Strong,
  morfologia), **vazia** — o conteúdo é a Fase 2 (MorphHB/MorphGNT).
- **View `strong_lexicon`**: alias de leitura de `strong_entries` (o código
  atual não consulta tabela Strong diretamente, então o nome da tabela foi
  escolhido livremente; a view existe por compatibilidade).

### 002 — RPCs (nomes, parâmetros e retornos copiados do código)
- `dalet_hebrew_lexicon_search(p_term, p_mode, p_pos, p_limit, p_offset)`
  → `jsonb {items: HebrewLexiconEntry[], total_count}`. Modos: `all`,
  `hebrew`, `transliteration`, `portuguese`, `strong`.
- `dalet_greek_lexicon_search(...)` → `jsonb {items: GreekLexiconEntry[], total_count}`.
  Modos: `all`, `greek`, `transliteration`, `portuguese`, `strong`.
- `dalet_concordance_search(p_term, p_match_mode, p_testament, p_book_id,
  p_chapter, p_verse, p_original_script, p_strong_filter, p_sort_by,
  p_limit, p_offset)` → `SETOF` linhas com `total_count` na 1ª linha,
  no formato que `concordance/supabaseProvider.ts` já lê.
  - **Com filtro Strong:** busca em `interlinear_words` — hoje **0 linhas**,
    honestamente (tabela vazia).
  - **Sem filtro Strong:** busca **textual real** em `verses` (ARC), com
    versículo anterior/posterior e contagem por livro; `strong_codes` volta
    `[]` (documentado — não é busca por palavra original).
- Todas `SECURITY DEFINER` com `search_path = public` (padrão Supabase para
  RPCs de anon), `LIMIT` travado em 100, `GRANT EXECUTE` para anon/authenticated.

### Importação (dados reais, nada inventado)
- Fonte: **Open Scriptures Strong's** (`github.com/openscriptures/strongs`),
  James Strong 1890/1894 (domínio público), JSON © 2009/2010 CC BY-SA.
  Arquivos baixados e parseados em 10 dez 2026; hashes SHA-256 registrados
  em `data/strong_import_report.json`.
- **Contagem verificada na fonte (correção importante):**
  - Hebraico: **8.674** verbetes (H0001–H8674, sem lacunas).
  - Grego: **5.523** verbetes definidos; **101 números nunca atribuídos**
    por Strong (G2717 e G3203–G3302) — não é erro nem falha da importação.
  - **Total importável: 14.197** (e não 14.298, que é só o tamanho dos
    intervalos numéricos). O `import_strong.mjs` trava se a contagem mudar.
  - Cruzamento: GetBible (`dictionaries.getbible.net`) tem 5.742 entradas
    gregas e 8.675 hebraicas, mas inclui IDs fora do cânone (G0, G5876+,
    G6001, G7003) — por isso **não** foi usado como fonte primária.
- Cada verbete traz, da fonte: lema original, transliteração, pronúncia
  (hebraico; o grego **não traz** — fica NULL), derivação, definição em
  inglês (`strongs_def`) e glosses KJV. `root_code` é extraído da derivação
  (primeiro código Strong citado).
- **O que ficou NULL de propósito (sem inventar):** `definition_pt`
  (tradução), `part_of_speech`/`pos_category` (classe gramatical),
  `occurrences_count`, `root_consonants`, sentidos/morfologia detalhados.

## Como rodar (resumo — o passo a passo está no README)

1. SQL Editor do Supabase: rodar `001_strong_base.sql` → verificar 66 livros.
2. Rodar `002_strong_rpcs.sql` → verificar RPCs (léxicos com `total_count: 0`).
3. Rodar `data/strong_import_part_01.sql` … `part_15.sql`, em ordem.
4. Verificar: `hebrew 8674 | greek 5523 | total 14197`; testar
   `dalet_hebrew_lexicon_search('H1254','strong',…)` e
   `dalet_greek_lexicon_search('logos','transliteration',…)`.
- Alternativa: `node supabase/import_strong.mjs --direct` com
  `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` (recusa anon key; nunca
  imprime a chave).

## Validação executada (PGlite, Postgres real — `validate_local.mjs`)

32/32 checagens passaram, incluindo: migrations aplicadas 2x (idempotentes),
15 lotes + reaplicação do lote 1, contagens 8674/5523/14197, amostras H0001
(אָב), G3056 (λόγος), lacunas G2717/G3203 ausentes, RPCs hebraico/grego por
código e por transliteração, busca em português = 0 (correto, sem PT ainda),
concordância textual com stub ARC (1Co 13:4 por "amor"; Jo 1:1 por palavra
exata "Verbo"), concordância por Strong = 0 linhas, RLS/policies e view.

## Divergências com o código atual (ajustes mínimos no frontend)

1. **Classe gramatical:** contratos TS exigem `partOfSpeechCategory` em
   4 valores, mas a fonte não traz o dado. A RPC devolve `'Não classificado'`.
   Ajuste: aceitar `'Não classificado'` nos unions de `contracts.ts`
   (hebraico e grego). Sem isso, o TypeScript reclama — o dado em si está certo.
2. **Raiz hebraica:** `root.consonants` vazio e `status: 'debated'` com nota
   explicativa até o enriquecimento BDB/MorphHB.
3. **Pronúncia grega:** volta `''` (a fonte não traz). Os verbetes demo
   antigos tinham pronúncia de demonstração — os reais, não.
4. **Definição em português:** as RPCs devolvem `definition_en` com aviso
   em `lexicalSource.verificationNote` / `lexicalSources[].summaryNote`
   enquanto `definition_pt` for NULL.

## O que ainda falta (fora deste lote)

- **Tradução PT dos 14.197 verbetes** — trabalho à parte, com revisão humana.
  Não usar tradução automática sem revisão como conteúdo do app.
- **Interlinear completo (Fase 2):** importar MorphHB (AT, WLC — CC BY 4.0)
  e MorphGNT (NT) para `interlinear_words`; aí a concordância por Strong,
  as contagens de ocorrências e o interlinear de toda a Bíblia passam a
  funcionar. É o próximo gargalo depois desta base.
- **Enriquecimento lexical (Fase 2):** classe gramatical, morfologia, BDB
  (hebraico), Thayer e Abbott-Smith (grego) — todos em domínio público.
- **Frontend:** aceitar `'Não classificado'` nos contratos; confirmar que,
  com o Supabase configurado, os providers usam as RPCs em vez do demo
  (o código já prevê isso); remover/arquivar os 8 verbetes demo quando a
  base estiver no ar.
- **Concordância CVC:** hoje a busca textual usa só ARC (`verses`); CVC
  (`verses_cvc`) usa nomes de livro diferentes — mapear depois, se desejado.
- **Testes do app contra o Supabase real** (as RPCs foram validadas num
  Postgres local com stub de `verses`; o teste final é rodar o app contra
  o projeto do Genildo após a importação).
