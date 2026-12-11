# Base Strong — como rodar no Supabase (passo a passo)

> **Resumo:** estes arquivos criam a base lexical Strong no seu Supabase
> (14.197 verbetes reais) e as 3 funções RPC que o app já espera.
> Você só precisa copiar e colar no **SQL Editor** do Supabase, nesta ordem.
> Nada aqui apaga ou altera suas tabelas `verses` e `verses_cvc`.

## Arquivos desta pasta

| Arquivo | O que é |
|---|---|
| `migrations/001_strong_base.sql` | Tabelas `strong_entries`, `dalet_books` (66 livros) e `interlinear_words` (vazia, Fase 2) + índices + RLS |
| `migrations/002_strong_rpcs.sql` | RPCs `dalet_hebrew_lexicon_search`, `dalet_greek_lexicon_search` e `dalet_concordance_search` |
| `data/strong_import_part_01.sql` … `part_15.sql` | Os 14.197 verbetes reais (lotes de 1.000) gerados de fonte aberta |
| `data/strong_import_report.json` | Relatório da geração: contagens, lacunas e hashes da fonte |
| `import_strong.mjs` | Script que baixa a fonte aberta e regenera os lotes (Node 18+, zero dependências) |
| `validate_local.mjs` | Validação local (PGlite) usada para testar tudo antes de entregar |
| `RESUMO_STRONG.md` | Resumo do que foi criado, contagens e o que ainda falta |

## Antes de começar

- **Onde rodar:** Supabase Dashboard → **SQL Editor** → **New query**.
- **Ordem obrigatória:** `001` → `002` → `part_01` … `part_15`.
- **Tempo estimado:** 001 e 002 levam segundos; cada lote leva alguns segundos.
- **Segurança:** estes SQLs só criam tabelas/funções novas e inserem os
  verbetes. Não há `DROP TABLE` de nada existente. A leitura é pública
  (anon), mas **ninguém consegue escrever pela chave pública** — escrita
  só via `service_role` (que nunca deve ser colada no chat nem no app).
- **Se algo der errado no meio:** pode rodar tudo de novo do início. Os
  arquivos são idempotentes (`IF NOT EXISTS` / `ON CONFLICT DO UPDATE`).

## Passo 1 — Criar as tabelas (001)

1. Abra `migrations/001_strong_base.sql`, copie o conteúdo inteiro.
2. Cole no SQL Editor e clique em **Run**.
3. Verifique com estas consultas (cole e rode):
```sql
select count(*) as livros from public.dalet_books; -- esperado: 66
select count(*) as verbetes from public.strong_entries; -- esperado: 0 (ainda sem importação)
select count(*) as tokens_interlineares from public.interlinear_words; -- esperado: 0 (Fase 2)
```

## Passo 2 — Criar as RPCs (002)

1. Copie `migrations/002_strong_rpcs.sql` inteiro no SQL Editor e clique em **Run**.
2. Verifique (antes da importação, os léxicos retornam `total_count: 0` — é o esperado):
```sql
select dalet_hebrew_lexicon_search('H1254', 'strong', null, 10, 0);
select dalet_greek_lexicon_search('G3056', 'strong', null, 10, 0);
select * from dalet_concordance_search('amor', 'phrase', null, null, null, null, null, null, 'book_order', 5, 0);
```
A concordância textual já funciona neste ponto (ela lê `verses` — ARC).
Se der erro `function does not exist`, você rodou o 002 antes do 001:
rode o 001 e depois o 002 novamente.

## Passo 3 — Importar os 14.197 verbetes (part_01 → part_15)

1. Para cada arquivo `data/strong_import_part_NN.sql`, **em ordem** (01 até 15):
   copie o conteúdo inteiro, cole numa nova query no SQL Editor e clique em **Run**.
2. Ao final, verifique:
```sql
select language, count(*) as verbetes
from public.strong_entries
group by language
order by language;
-- esperado: greek 5523 | hebrew 8674

select count(*) as total from public.strong_entries; -- esperado: 14197
```

3. Confira dois verbetes conhecidos:
```sql
select strong_number, original_word, transliteration, definition_en
from public.strong_entries where strong_number in ('H0001', 'H1254', 'G3056', 'G0026');
```
`H0001` deve ser `אָב` (ʼâb) e `G3056` deve ser `λόγος` (lógos).
4. Confira as RPCs com dados de verdade:
```sql
select dalet_hebrew_lexicon_search('H1254', 'strong', null, 10, 0);
select dalet_greek_lexicon_search('logos', 'transliteration', null, 10, 0);
select dalet_hebrew_lexicon_search('', 'all', null, 5, 0); -- total_count: 8674
```

## Alternativa ao Passo 3 — importação direta (opcional, avançado)

Se preferir não colar 15 arquivos, o script faz o upsert direto via REST.
**Exige a `service_role` key** (nunca a anon key) e nunca a exibe:
```bash
SUPABASE_URL=https://<seu-projeto>.supabase.co \
SUPABASE_SERVICE_ROLE_KEY=<service_role> \
  node supabase/import_strong.mjs --direct
```
O script baixa a fonte de novo, valida as contagens, gera os SQLs e envia
em lotes de 500. Se a chave for anon, ele recusa e aborta. Prefira este
modo só se você já usa terminal; o modo SQL Editor (Passo 3) é o recomendado.

## Regenerar os lotes (se a fonte mudar)

```bash
node supabase/import_strong.mjs
```
O script baixa a fonte atual do Open Scriptures, valida as contagens e
regenera `data/strong_import_part_*.sql` e `data/strong_import_report.json`.
Se a contagem divergir, ele **trava** e explica — rode com `--force` só se
você souber o que mudou. Dá também para usar arquivos já baixados:
`node supabase/import_strong.mjs --local /caminho/dos/arquivos`.

## O que significam os números (leia antes de estranhar)

- **14.197 verbetes, não 14.298.** 14.298 (= 8.674 + 5.624) é o tamanho dos
  intervalos numéricos. O grego tem **101 números nunca atribuídos por
  Strong** (G2717 e G3203–G3302): não existe verbete para eles em nenhuma
  edição. O importador valida isso e o relatório lista as lacunas.
- **Definições em inglês.** A fonte original de Strong é em inglês. A coluna
  `definition_pt` fica `NULL` até existir tradução revisada — as RPCs
  devolvem a definição em inglês e avisam isso na resposta. **Não foi
  feita tradução automática**: traduzir 14 mil verbetes por máquina e
  apresentar como conteúdo verificado seria inventar conteúdo.
- **Busca em português retorna 0 por enquanto.** É o comportamento correto
  até a tradução existir. Busca por código Strong, palavra original e
  transliteração já funciona com os dados reais.
- **Concordância por Strong retorna 0 por enquanto.** Ela depende da tabela
  `interlinear_words`, que está criada mas vazia (Fase 2: MorphHB/MorphGNT).
  A concordância **textual** (por palavra em português, em ARC) já funciona.
- **Classe gramatical e nº de ocorrências estão vazios.** A fonte Strong não
  traz classe gramatical nem contagem de ocorrências — esses campos só serão
  preenchidos no enriquecimento morfológico (Fase 2). Nada foi inventado
  para preencher.

## Divergências com o código atual (ajustes mínimos no frontend)

1. **Classe gramatical:** os contratos TS exigem `partOfSpeechCategory` em
   `'Verbo' | 'Substantivo' | 'Adjetivo' | 'Partícula'`, mas a fonte não
   traz esse dado. A RPC devolve `'Não classificado'` quando não há classe.
   Ajuste sugerido: aceitar `'Não classificado'` no union
   `HebrewPartOfSpeechFilter` / `GreekPartOfSpeechFilter` (1 linha em cada
   `contracts.ts`). O filtro por classe continua funcionando: verbetes sem
   classe só aparecem quando o filtro é `ALL`.
2. **Raiz hebraica:** `root.consonants` volta `''` até o enriquecimento BDB/
   MorphHB; `status` fica `'debated'` com nota explicando. Não é erro.
3. **Pronúncia grega:** a fonte grega não traz pronúncia; o campo volta `''`.
   Os 8 verbetes demo antigos tinham pronúncia inventada como demonstração
   — os dados reais não trazem esse campo.

Depois de aplicar as migrations, os 8 verbetes demo e as 2 passagens
interlineares de demonstração continuam no código, mas o frontend passa a
consultar o Supabase primeiro (o comportamento já previsto nos providers):
o conteúdo real substitui o demo nas buscas.

## Se der erro

| Erro | O que fazer |
|---|---|
| `relation "strong_entries" already exists` | Normal se rodou 2x — o arquivo é idempotente; continue. |
| `function dalet_* does not exist` | Rode o 001 e depois o 002 novamente, nesta ordem. |
| `permission denied` | Rode no SQL Editor logado como dono do projeto (ele usa `postgres`). |
| `out of memory` / trava ao colar um lote | Rode os lotes um por vez (já são 15 arquivos separados); não cole tudo junto. |
| RPC retorna `total_count: 0` depois da importação | Confira o `count(*)` do Passo 3. Se for 0, algum lote falhou — veja a mensagem de erro dele e rode-o de novo. |
| App continua mostrando só os 8 verbetes demo | Confira se `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` estão configurados no deploy (o provider só usa a RPC quando há config). |
| `Could not find the function ... in the schema cache` | O PostgREST pode estar com o cache antigo: aguarde ~1 minuto e tente de novo; se persistir, rode `notify pgrst, 'reload schema';` no SQL Editor. |

## Fontes e licenças (manter a atribuição no app)

- **James Strong**, *Dictionaries of Hebrew and Greek Words* (1890 grego;
  1894 hebraico) — **domínio público**.
- Edição digital JSON: **Open Scriptures** — `github.com/openscriptures/strongs`
  (grego: Copyright 2009; hebraico: Copyright 2010), **CC BY-SA**.
  XML grego de Ulrik Petersen (2006); fonte hebraica de David
  Instone-Brewer, edição de David Troidl.
- Enriquecimento futuro previsto (Fase 2): BDB — Brown-Driver-Briggs (1906,
  domínio público, via `openscriptures/HebrewLexicon`); Thayer (1889,
  domínio público); Abbott-Smith (1922, domínio público); MorphHB
  (Open Scriptures Hebrew Bible — texto WLC domínio público, lemas e
  morfologia CC BY 4.0); MorphGNT (grego).

Texto de atribuição sugerido para a tela "Sobre" do app:
> Dicionário Strong: James Strong (1890/1894), domínio público, na edição
> digital JSON do Open Scriptures (CC BY-SA).
