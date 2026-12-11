# Fase 2 — Interlinear completo (AT + NT)

> **Status: pronto para rodar no Supabase do Genildo.** Gerador, migration 003,
> 45 lotes de dados (Bíblia inteira), 2 amostras e validação local 47/47
> concluídos em 11 dez 2026. **Nada foi escrito no banco dele** — os SQLs
> abaixo ainda precisam ser rodados no SQL Editor (ou via `--direct`).

## O que é

A Fase 1 deixou a tabela `interlinear_words` criada (migration 001) e vazia.
A Fase 2 a preenche com **todas as palavras do texto original da Bíblia**
— hebraico do Antigo Testamento e grego do Novo Testamento — cada uma com
palavra original, transliteração, número Strong, lema, morfologia e classe
gramatical. É o que alimenta o interlinear do app, o dicionário Strong
(com contagem de ocorrências real), a concordância por Strong e a pesquisa
morfológica.

## Fontes (abertas) e licenças

| Fonte | O que traz | Licença |
|---|---|---|
| **MorphHB / Open Scriptures Hebrew Bible** — `github.com/openscriptures/morphhb` | Texto hebraico WLC (Westminster Leningrad Codex), lema e morfologia por palavra, ketiv/qere, `VerseMap.xml` (remap WLC→KJV) | Texto WLC **domínio público**; lema+morfologia **CC BY 4.0** |
| **MorphGNT (SBLGNT)** — `github.com/morphgnt/sblgnt`, v6.12 (Tauber 2017, DOI 10.5281/zenodo.376200) | Texto grego SBLGNT (Holmes 2010), lema e morfologia por palavra | Texto **CC BY 4.0**; morfologia **CC BY-SA 3.0** |
| **Open Scriptures Strong's** (mesma da Fase 1) | Verbetes Strong H1–H8674 e G1–G5624, glossário curto KJV, pronúncia hebraica | Domínio público / CC BY-SA (ver README da Fase 1) |

**Atribuição:** ao publicar o app, cite as três fontes acima com as licenças
indicadas. O texto WLC e o SBLGNT são livres; a morfologia MorphHB é CC BY 4.0
e a morfologia MorphGNT é CC BY-SA 3.0 (se o app redistribuir os dados
morfológicos gregos, mantenha a mesma licença).

## Totais (reais, não estimados)

| Medida | Valor |
|---|---|
| Tokens (palavras) — total | **443.061** |
| Tokens — Antigo Testamento | 305.507 |
| Tokens — Novo Testamento | 137.554 |
| Versículos com tokens | 31.069 |
| Livros com tokens | 66 / 66 |
| Tokens com número Strong | 436.613 (**98,54%**) |
| Tokens sem Strong (ver § Limitações) | 6.448 (1,46%) |
| Lotes SQL | **45** de 10.000 tokens (~4 MB cada, ~160 MB no total) |
| Amostras | Gn 1 (434 tokens), Jo 1 (826 tokens) |

Detalhes por livro e hashes SHA-256 de cada lote:
`data/interlinear_import_report.json`.

## O que cada campo recebe

| Campo em `interlinear_words` | Origem |
|---|---|
| `book_id`, `chapter`, `verse` | Mapeamento das fontes para os ids de `dalet_books` (`gen`…`apo`); versículos hebraicos remapados WLC→KJV via `VerseMap.xml` |
| `token_order` | Ordem da palavra no versículo (contínua a partir de 1) |
| `original_word` | Palavra original verbatim (hebraico **com** niqqud e acentos de cantilação; grego com pontuação removida, elisão preservada) |
| `original_unpointed` | Hebraico sem niqqud/acentos; grego igual a `original_word` |
| `transliteration` | **Gerada por regra** (SBL simplificada, sem mácron de intensidade no grego; hebraico com mácron). **Não revisada** — ver Limitações |
| `pronunciation` | Hebraico: pronúncia do verbete Strong (ex.: H1254 "baw-raw'"). Grego: NULL (Strong grego não traz pronúncia) |
| `strong_number` | Resolvido por lema (hebraico: primeiro segmento numérico do lema; grego: match exato/alias/regras — ver `import_interlinear.py`) |
| `lexical_meaning` | Glossário curto KJV em **inglês** (`short_definition_en` do Strong) |
| `part_of_speech` | Em português (ex.: "Preposição + Substantivo", "Verbo", "Artigo definido") |
| `morphology` | Código original verbatim (OSHB ex.: `HR/Ncfsa`; MorphGNT ex.: `V- 3IAI-S--`) |
| `morphology_code` | Código compacto estilo Robinson no grego (ex.: `V-IAI-3S`, `N-NSM`); igual ao OSHB no hebraico |
| `root_word` | Lema original (hebraico: palavra do verbete Strong; grego: lema MorphGNT) |
| `portuguese_text`, `portuguese_order` | **NULL em todos os tokens** (Fase 2b) |
| `qere_word`, `is_ketiv`, `strong_status` | Novos em 003 (ver abaixo) |
| `source` | `morphhb` ou `morphgnt` |

## Como rodar (ordem exata)

Pré-requisito: as migrations 001 e 002 e os 15 lotes da Fase 1 já aplicados
(base Strong com 14.197 verbetes). Se ainda não aplicou, veja
`../README_SUPABASE_STRONG.md`.

1. **`migrations/003_interlinear.sql`** — no SQL Editor do Supabase:
   adiciona as colunas `qere_word`, `is_ketiv`, `strong_status`, o índice
   parcial de tokens sem Strong, a função
   `dalet_refresh_strong_occurrences()` e a RPC
   `dalet_morphology_search`. Idempotente (pode rodar 2x).
2. **Lotes `data/interlinear_part_01.sql` … `part_45.sql`** — um por vez, na
   ordem, no SQL Editor. Cada lote é `INSERT ... ON CONFLICT DO NOTHING`
   (idempotente: reaplicar não duplica nada). São ~4 MB cada; se o celular
   travar, cole pelo computador ou use o `--direct` abaixo.
3. **Atualizar as ocorrências** (depois de todos os lotes):
   ```sql
   select dalet_refresh_strong_occurrences();
   ```
   Recalcula `occurrences_count` em `strong_entries` (ex.: H1254 = 54,
   G3588 = 19.769; 13.748 verbetes passam a ter ocorrências > 0).
4. **Verificar** com as queries de [Como verificar](#como-verificar).

> **Alternativa automática (`--direct`):** o gerador também faz upsert via
> REST com a `service_role` key (nunca anon key):
> ```bash
> SUPABASE_URL="https://SEU-PROJETO.supabase.co" \
> SUPABASE_SERVICE_ROLE_KEY="..." \
> python3 import_interlinear.py --direct
> ```
> A chave vai só em variável de ambiente, nunca é impressa nem guardada.
> O modo `--direct` baixa as fontes, gera os lotes e envia em blocos de
> 1.000 linhas. Para o Genildo, o caminho recomendado continua sendo o
> **SQL Editor lote a lote** (mesmo padrão da Fase 1), porque não exige
> terminal nem chave no celular.

### Teste rápido antes dos 45 lotes

As amostras `data/sample_genesis_1.sql` (Gn 1 inteiro, 434 tokens) e
`data/sample_john_1.sql` (Jo 1 inteiro, 826 tokens) podem ser aplicadas
**antes** dos lotes, logo após a 003, para ver o formato e testar o app.
Elas são um subconjunto dos lotes (não duplicam nada).

## Como verificar (pós-importação)

```sql
-- Totais
select testament, count(*) from interlinear_words group by 1;
--  AT 305507 | NT 137554
select count(distinct (book_id, chapter, verse)) from interlinear_words;
--  31069

-- Strong: 98,54% resolvidos; o resto é NULL com motivo em strong_status
select strong_status, count(*) from interlinear_words group by 1 order by 2 desc;
--  resolved 434383 | alias 2230 | no_lexeme 5951 | unresolved 484 | ambiguous 13

-- Gn 1:1 (7 tokens) e Jo 1:1 (17 tokens)
select token_order, original_word, transliteration, strong_number
from interlinear_words where book_id='gen' and chapter=1 and verse=1 order by 1;
select token_order, original_word, strong_number, morphology_code
from interlinear_words where book_id='joa' and chapter=1 and verse=1 order by 1;

-- Ocorrências: H1254 (בָּרָא) = 54; G3588 (ὁ) = 19769
select strong_number, occurrences_count from strong_entries
where strong_number in ('H1254','G3588');

-- Morfologia (RPC nova): 'logos' em grego acha G3056; H1254 em hebraico = 54
select dalet_morphology_search('logos', 'grego', null, 5, 0);
select dalet_morphology_search('H1254', 'hebraico', null, 5, 0);
```

**Atenção — contagem de versículos vs. ARC:** o interlinear tem 31.069
versículos com tokens e a tabela `verses` (ARC) tem 31.107. A diferença de
38 vem de (a) 67 versículos KJV fundidos (2–3 versículos WLC viram 1 KJV,
quase todos títulos de salmos — ex.: Sl 3:1 recebe o título + o versículo,
13 tokens) e (b) versículos que existem na ARC mas não no texto original
(como acréscimos textuais). Para listar os versículos ARC sem tokens, rode
no Supabase a comparação de refs (o validador local usa um stub de `verses`
e não cobre isso).

## O que mudou no banco (003)

- **Colunas novas em `interlinear_words`:** `qere_word text` (leitura qere
  da palavra ketiv, ou NULL), `is_ketiv boolean default false`,
  `strong_status text` com CHECK
  (`resolved` | `alias` | `ambiguous` | `unresolved` | `no_lexeme`).
- **Índice parcial** em `strong_status` onde `strong_number is null`
  (para listar os tokens sem Strong).
- **Função `dalet_refresh_strong_occurrences()`** — recalcula
  `occurrences_count` em `strong_entries` a partir de `interlinear_words`.
  **Sem grant para anon/authenticated** (só o dono do projeto roda, no SQL
  Editor). Depois dela, as RPCs de léxico da 002 passam a mostrar
  `otOccurrencesCount`/`ntOccurrencesCount` reais sem nenhuma mudança de
  código.
- **RPC `dalet_morphology_search(p_term, p_language, p_pos, p_limit,
  p_offset)`** — é a RPC que o `morphologyProvider.ts` do app já espera
  (`{p_term, p_language, p_pos, p_limit, p_offset}` → `{items,
  total_count}`). Busca por termo (palavra original, transliteração,
  lema ou código Strong H/G), filtra por testamento e por classe
  gramatical principal, e devolve no formato `MorphologicalAnalysisRecord`
  (`isDemonstrativeSpecimen: false`, `source: 'supabase'`). LIMIT travado
  em 100. Os campos `hebrew?`/`greek?` do breakdown estruturado são
  opcionais no contrato e **não** foram implementados (Fase 2b) — o
  `morphology`/`morphology_code` já trazem a análise.
- **`dalet_syntax_analyze` NÃO foi criada de propósito:** sintaxe exige
  treebank (ETCBC/BHSA para o AT, PROIEL para o NT), que MorphHB/MorphGNT
  não trazem. Criar a RPC sem os dados seria simular análise sintática.
  Fica para uma fase futura, com fonte de treebank.

## Decisões de desenho (resumo)

- **Token = uma palavra** (`<w>` no MorphHB, uma linha no MorphGNT).
  `<seg>` (maqqef, sof-pasuq) é pontuação, não token. Divisores `/` de
  morfema são retirados da superfície hebraica.
- **Hebraico sem normalização NFC** (a pontuação massorética é sensível à
  ordem dos combining marks); `original_word` preserva niqqud e acentos de
  cantilação.
- **Strong hebraico** = primeiro segmento numérico do lema (`b/7225` →
  H7225; `d/8064` → H8064); o sufixo `+` marca nome composto de Strong
  (ex.: `1008+` = H1008 בֵּית־אֵל) e o número é o do verbete composto.
- **Strong grego** = match exato do lema primeiro (acentos e maiúsculas
  distinguem εἰς/εἷς, οὐ/οὗ, Στέφανος/στέφανος), depois alias verificado,
  letra móvel `(ς)`/`(ν)`, regras por POS e transformação de voz média
  (MorphGNT lemmatiza na média, Strong na ativa — só quando o resultado é
  único). Lista completa de aliases e regras em `import_interlinear.py`.
- **Versículos:** remap WLC→KJV via `VerseMap.xml` (`type="full"`, 1.971
  entradas). Os 7 `type="partial"` ficam com a numeração WLC e estão
  listados no relatório: 1Rs 18:34!a, 1Rs 20:3!a, 1Rs 22:21!b, 1Rs 22:44,
  Is 63:19!b, Sl 13:6!a, Sl 13:6!b.
- **Ketiv/Qere:** a forma qere **não** vira token; vira `qere_word` do
  token ketiv. Runs de 2 palavras ketiv com 1 palavra qere (ex.: מ/בן +
  ימין → בִּנְיָמִין) registram a leitura no primeiro token; 2↔2 é
  um-para-um em ordem (ex.: הוא־היא → היא־הוא). 6 ketiv têm qere **vazio**
  (`<rdg type="x-qere" />` — a palavra não é lida, qere de omissão).
  Totais: 1.268 ketiv, 1.278 palavras qere, 1.253 tokens com `qere_word`,
  15 ketiv sem `qere_word` (9 segundos de frase + 6 de omissão).
- **Nada inventado:** o que as fontes não trazem fica NULL ou é marcado
  como gerado (ver Limitações).

## Limitações conhecidas (honestas)

1. **Tradução em português por palavra: não existe.** `portuguese_text` e
   `portuguese_order` são NULL em todos os 443.061 tokens. Nenhuma fonte
   aberta traz glosses em português alinhados palavra a palavra. **Fase 2b:**
   alinhar a ARC (ou outra tradução) com o texto original, ou traduzir os
   glosses do Strong.
2. **Transliteração gerada por regra, não revisada.** Não existe
   transliteração nas fontes; o gerador aplica SBL simplificada
   (hebraico: vogais longas com mácron, shewa vocálico ə; grego: sem
   acento de intensidade, espírito áspero → h, γ antes de κ/γ/χ/ξ → n,
   iota subscrito não transliterado). Qamats qatan/gadol são
   indistinguíveis no texto e sempre viram ā. Pode haver erros em casos
   raros — revise antes de usar como referência de pronúncia.
3. **6.448 tokens sem Strong (1,46%), com motivo em `strong_status`:**
   `no_lexeme` 5.951 — morfemas funcionais sem verbete próprio
   (preposições + sufixo pronominal: `l` 4.393, `b` 1.360, `m` 92…);
   `unresolved` 484 — lemas gregos sem correspondência (ex.: πίμπλημι,
   24 tokens, **deliberadamente sem Strong**: G4092 πίμπρημι é outro verbo,
   "queimar"; mapear trocaria o sentido); `ambiguous` 13 — lemas com
   mais de um Strong possível (ἄπειμι 8, σύνειμι 3, τύφομαι 1, εἴκω 1).
4. **7 versículos `partial` com numeração WLC** (listados acima) — o app
   precisa tolerar essas refs.
5. **67 versículos KJV fundidos** (títulos de salmos etc.) — `token_order`
   é contínuo na ordem WLC dentro do versículo fundido.
6. **Breakdown morfológico estruturado** (`hebrew?`/`greek?` do contrato
   de morfologia) e **`verseReferences` dos léxicos** não foram
   implementados — são opcionais no contrato; o `morphology_code` já traz
   a análise e a concordância por Strong já lista os versículos.
7. **`original_word` hebraico preserva acentos de cantilação** — a
   comparação de strings no app deve normalizar/ignorar acentos quando
   buscar por palavra.

## Validação local (PGlite)

`validate_phase2.mjs` — banco Postgres em memória (PGlite), sem tocar no
Supabase real. Aplica 001, 002 e 003 duas vezes, carrega os 15 lotes da
Fase 1 + os 45 lotes da Fase 2, reaplica amostras (idempotência) e roda
**47 checagens** (contagens, Strong inválidos = 0, refs fora do cânone = 0,
`token_order` contínuo, Gn 1:1 e Jo 1:1 token a token, Sl 3:1 fundido =
13 tokens, refresh de ocorrências, RPC de morfologia, concordância por
Strong). **Resultado em 11 dez 2026: 47/47 PASS** (~70 s).

```bash
cd /tmp/phase2-validate        # pasta com @electric-sql/pglite instalado
cp ~/workspace/dalet-estudos/supabase/phase2-interlinear/validate_phase2.mjs .
node validate_phase2.mjs
```

(O validador precisa rodar de uma pasta com o PGlite instalado, porque o
Node resolve o pacote a partir da localização do script.)

## Regenerar os lotes

```bash
python3 import_interlinear.py --sources /tmp/dalet-phase2-sources
# Baixa MorphHB, MorphGNT e Strong (ou reusa se já baixados), valida e
# gera os 45 lotes + 2 amostras + relatório em data/. ~15 s localmente.
# --batch-size N muda o tamanho do lote; --force rebaixa as fontes.
```

O gerador **trava** (exit ≠ 0) se encontrar Strong inválido ou referência
fora do cânone — nesta geração, **0 problemas de validação**.

## Arquivos desta pasta

```
phase2-interlinear/
├── README_FASE2.md            # este arquivo
├── RESUMO_FASE2.md            # resumo executivo + próximo passo
├── import_interlinear.py      # gerador (Python 3.10+, só stdlib)
├── validate_phase2.mjs        # validação local (PGlite)
├── migrations/
│   └── 003_interlinear.sql    # colunas, índices, refresh, RPC morfologia
└── data/
    ├── interlinear_part_01.sql … part_45.sql   # 443.061 tokens
    ├── sample_genesis_1.sql   # Gn 1 (434 tokens)
    ├── sample_john_1.sql      # Jo 1 (826 tokens)
    └── interlinear_import_report.json          # contagens + hashes SHA-256
```
