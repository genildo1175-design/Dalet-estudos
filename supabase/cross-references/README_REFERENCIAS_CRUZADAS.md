# Referências Cruzadas — base real (OpenBible.info / TSK)

Genildo viu no painel da palavra o aviso "A base de referências
cruzadas ainda não existe no Supabase". Esta pasta resolve: base
completa, migration, lotes de importação e app ligado.

## Fonte e licença

- **OpenBible.info — Bible Cross References**
  (https://www.openbible.info/labs/cross-references/), licença
  **Creative Commons Attribution 4.0 (CC BY 4.0)**. O arquivo baixado
  (`cross_references.txt`, de
  https://a.openbible.info/data/cross-references.zip) traz o cabeçalho
  `#www.openbible.info CC-BY 2026-12-07`.
- Os dados vêm principalmente do **Treasury of Scripture Knowledge**
  (domínio público), com votos de relevância da comunidade OpenBible.
- **Atribuição obrigatória (CC BY)**: "Referências cruzadas:
  OpenBible.info (CC BY 4.0)" — já exibida no app nas telas que usam
  a base.
- **Total: 344.799 referências** versículo → versículo/intervalo
  (88.150 destinos são intervalos; 650 cruzam capítulo; 18 cruzam
  livro). Votos de −85 a 1.322; 1.172 com votos negativos (a
  comunidade julgou irrelevantes — ficam na base, mas as RPCs filtram
  `votes >= 0` por padrão).

## Tabela existente

A tabela `cross_references` que já existia no projeto está vazia
(0 linhas, sondada via anon em 11 dez 2026; esquema desconhecido, só
a coluna `id` confirmada). Ela **não é tocada**. A base nova vive em
`public.dalet_cross_references`, com livros gravados como
`book_order` (1–66, o mesmo de `dalet_books`) para os lotes ficarem
compactos.

## Como rodar (SQL Editor, um arquivo por vez)

1. `migrations/008_referencias_cruzadas.sql` — tabela, índices, RLS
   de leitura pública e as duas RPCs. Idempotente, não apaga nada.
2. `data/xref_lote_01.sql` … `data/xref_lote_18.sql` — 20.000
   referências por lote (último com 4.799), cada arquivo com
   ~550–600 KB, menor que os lotes do interlinear (~620–870 KB) que
   já rodaram pelo celular. Ordenados por livro/capítulo/versículo
   de origem: a importação parcial já deixa livros inteiros prontos.
   Idempotentes (`ON CONFLICT DO NOTHING`).

Contagem esperada após cada lote
(`select count(*) from public.dalet_cross_references;`):

| Lote | Origem (do – até) | Acumulado |
|---|---|---|
| 01 | Gn 1:1 – Êx 26:33 | 20.000 |
| 02 | Êx 26:33 – Dt 7:11 | 40.000 |
| 03 | Dt 7:12 – 1Sm 18:23 | 60.000 |
| 04 | 1Sm 18:23 – 2Rs 22:16 | 80.000 |
| 05 | 2Rs 22:16 – Jó 4:6 | 100.000 |
| 06 | Jó 4:6 – Sl 52:3 | 120.000 |
| 07 | Sl 52:3 – Pv 1:20 | 140.000 |
| 08 | Pv 1:20 – Is 23:13 | 160.000 |
| 09 | Is 23:13 – Jr 15:18 | 180.000 |
| 10 | Jr 15:18 – Ez 19:11 | 200.000 |
| 11 | Ez 19:11 – Jn 2:3 | 220.000 |
| 12 | Jn 2:3 – Mt 21:33 | 240.000 |
| 13 | Mt 21:33 – Lc 18:43 | 260.000 |
| 14 | Lc 18:43 – At 10:33 | 280.000 |
| 15 | At 10:33 – 1Co 13:10 | 300.000 |
| 16 | 1Co 13:11 – 1Tm 4:1 | 320.000 |
| 17 | 1Tm 4:1 – Ap 5:13 | 340.000 |
| 18 | Ap 5:13 – Ap 22:21 | **344.799** |

Cada lote traz no cabeçalho a consulta de fronteira (última
referência do lote) para conferir antes de seguir.

## RPCs

- `dalet_cross_references_for_verse(p_book_id, p_chapter, p_verse,
  p_limit, p_offset, p_min_votes)` → `{items, total_count}`, mais
  relevantes primeiro, com texto ARC do destino. Usada pelo painel
  da palavra, painel do versículo e Pesquisa Avançada.
- `dalet_cross_references_search(...)` — mesma assinatura que o
  `crossRefProvider.ts` já chamava; alimenta o módulo Referências
  Cruzadas. A base não classifica natureza (citação/alusão/
  tipologia): toda conexão sai como `relacao_tematica` com a
  justificativa dizendo isso; filtro de outra natureza devolve 0
  honesto, sem inventar classificação.

## Validação

`validate_cross_references.mjs` (PGlite): **33/33 PASS** — 008 +
18 lotes com contagem acumulada conferida, idempotência, Gn 1:1 com
61 referências (votos ≥ 0), topo Jo 1:1–3 (390 votos), Hb 11:3 e
Cl 1:16–17 presentes, texto ARC do destino, paginação, ponte
AT→NT, busca por palavra e natureza sem classificação = 0.

`generate_cross_references.py` regenera os lotes a partir do
`cross_references.txt` original (mapeamento OSIS → book_order
conferido contra `dalet_books`).
