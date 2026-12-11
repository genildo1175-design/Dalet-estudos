# Ajuste — App Dalet Estudos usando a base Strong real (Supabase)

**Data:** 10 de dezembro de 2026
**Base no Supabase:** `strong_entries` com 14.197 verbetes (hebraico 8.674 + grego 5.523), `dalet_books` com 66 livros, RPCs `dalet_hebrew_lexicon_search`, `dalet_greek_lexicon_search` e `dalet_concordance_search` (todas já rodadas e verificadas no projeto do Genildo).
**Regra do ajuste:** mudanças mínimas e seguras. Nada foi conectado ao banco real durante o ajuste — a validação foi só `tsc --noEmit` (0 erros) e `vite build` (OK em ~1,5 s). Nenhuma chave do Supabase está neste repositório.

## Resumo

Antes, os léxicos, o Dicionário Strong e a concordância usavam só os 8 verbetes demonstrativos embutidos no código (e a concordância nem isso). Agora, **com o Supabase configurado, a fonte primária é a base real via RPC**. Os 8 verbetes demo continuam no código **apenas como fallback**: entram somente quando o Supabase não está configurado ou quando a RPC falha (rede/HTTP). Sem Supabase, o app continua funcionando exatamente como antes.

## O que foi alterado (arquivo por arquivo)

### 1. `src/dalet/hebrew-lexicon/contracts.ts`
- `HebrewPartOfSpeechFilter` aceita agora `'Não classificado'` além dos 4 valores existentes (`Verbo`, `Substantivo`, `Adjetivo`, `Partícula`).
- Motivo: a base real não traz classe gramatical (`pos_category` é NULL) e a RPC devolve `'Não classificado'`. Como `partOfSpeechCategory` é `Exclude<..., 'ALL'>`, ela passa a aceitar o valor automaticamente.
- Os 4 valores antigos continuam válidos; nada muda nos filtros da tela.

### 2. `src/dalet/greek-lexicon/contracts.ts`
- Idêntico ao hebraico: `GreekPartOfSpeechFilter` aceita `'Não classificado'`.

### 3. `src/dalet/hebrew-lexicon/lexiconProvider.ts`
- **Fallback demonstrativo extraído** para a função `searchDemonstrativeEntries()` (antes o código do demo estava duplicado no fim do arquivo).
- **RPC com erro agora cai para o demo** (antes retornava `status: 'error'` com lista vazia): se a RPC der HTTP diferente de 200 ou falhar a rede, o provedor devolve o acervo demonstrativo com `status: 'demonstrative_only'` e um aviso explicando que a base não respondeu — o erro não é escondido.
- **Pronúncia normalizada** (`normalizeRpcEntry`): pronúncia vazia da RPC vira `'Pronúncia não informada'` em vez de ficar em branco na tela.
- **`getEntryById` consulta a RPC primeiro** (modo `'strong'`) quando o Supabase está configurado. Detalhe importante: o cache já vem pré-carregado com as amostras demo — agora uma entrada demonstrativa em cache **não** vale quando a base real está configurada; a RPC é consultada e o resultado real sobrescreve o demo no cache.
- Se a RPC responder que o código **não existe** (ex.: G2717, número nunca atribuído por Strong), retorna `null` honesto, sem cair no demo.
- Filtro `'Não classificado'` é enviado à RPC como `p_pos: null` (equivalente a `ALL`), porque a RPC filtra por `pos_category`, que é NULL nesses verbetes.

### 4. `src/dalet/greek-lexicon/lexiconProvider.ts`
- Idêntico ao hebraico (RPC `dalet_greek_lexicon_search`, 7 verbetes demo como fallback, mesma normalização de pronúncia e mesmo `getEntryById` via RPC).
- A detecção de "entrada demonstrativa em cache" aqui usa `integrationState === 'demonstrative_reference'` (a RPC devolve `'licensed_slot_ready'`).

### 5. `src/dalet/services/strongLexiconService.ts`
- Novas funções assíncronas (o serviço continua com as funções síncronas de demo, agora marcadas como fallback):
  - `isSupabaseConfigured()` — true quando `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` existem.
  - `fetchStrongEntryFromSupabase(code)` — busca um verbete por código na base real (modo `'strong'` da RPC). Lança erro se a RPC falhar; retorna `null` se o código não existir na base.
  - `searchStrongEntriesFromSupabase(area, query, mode, pageSize)` — pesquisa na base real; traduz o modo do Dicionário para o modo da RPC (`'code'` → `'strong'`, `'original'` → `'hebrew'`/`'greek'`, `'portuguese'` → `'portuguese'`, `'all'` → `'all'`). 0 resultados **não** é erro.
  - `mapRpcItemToEntry()` — converte o JSON da RPC para `StrongLexicalEntry`: pronúncia vazia vira `'Pronúncia não informada'`; raiz vazia usa a nota da RPC (`status: 'debated'`); `definition` é a primeira definição da RPC (em inglês, por enquanto) e `sourceNotice` traz o aviso da RPC de que a tradução PT ainda não foi revisada — **nenhuma tradução foi inventada**.
- Comentários no arquivo deixam explícito: os 8 verbetes demo são fallback apenas.

### 6. `src/dalet/modules/DicionarioStrongModule.tsx`
- O módulo era 100% síncrono e só lia os 8 verbetes demo. Agora é assíncrono:
  - Com Supabase configurado, a lista e a ficha do verbete vêm da RPC; com falha de RPC ou sem Supabase, volta para os 8 demo (com aviso na tela).
  - Mostra `"Consultando a base Strong…"` enquanto busca e o total de verbetes encontrados (`"14.197 verbetes na base Strong"`).
  - Textos atualizados: cabeçalho, título da lista (`Entradas lexicais` em vez de `Entradas lexicais demonstrativas`), contagem (`na base` em vez de `na amostra`) e o rótulo `demo` nas ocorrências (só aparece para entradas demo).
  - Código válido mas inexistente na base (ex.: G2717) mostra um aviso próprio: "é um código válido, mas não existe na base Strong — esse número nunca foi atribuído por Strong".
  - A busca por significado em português avisa no placeholder que a tradução está em revisão e que haverá poucos resultados por enquanto (a RPC busca em `definition_pt`, que ainda é NULL).

### 7. `src/dalet/components/StrongEntryDetailView.tsx`
- Selo da ficha: entrada real mostra `Base Strong · Supabase` (antes mostrava `Estrutura lexical aguardando fonte` para tudo que não era demo).
- Seção de ocorrências: texto ajustado para a base real — a lista por número Strong depende do interlinear completo (Fase 2) e orienta usar a Concordância. O texto antigo ("será preenchida após a integração da concordância léxica") só aparece para entradas demo.

## O que NÃO foi alterado e por quê

- **Os 8 verbetes demo não foram removidos.** Eles são o fallback quando não há Supabase (ex.: abrir o app sem `.env`) e o plano é arquivá-los só depois que a base nova estiver validada em uso real.
- **`src/dalet/concordance/supabaseProvider.ts` não mudou.** A concordância já usava a RPC `dalet_concordance_search` em primeiro lugar e nunca simulava resultados; não existe acervo demo de concordância para usar como fallback, então o comportamento de erro honesto foi mantido.
- **Nenhuma RPC ou migration foi alterada.** O ajuste é só no frontend; o banco já estava certo.
- **Nenhum outro módulo foi tocado.** Morfologia, sintaxe, referências cruzadas e o assistente de investigação continuam usando os provedores de léxico — e passam a receber verbetes reais automaticamente quando chamam `getEntryById`/`searchEntries`.
- **Nenhum dado foi inventado.** Definições em inglês são as originais de Strong; classe gramatical, pronúncia grega e contagem de ocorrências seguem vazias/`'Não classificado'` até a Fase 2.

## Como testar no app

### 1. Variáveis de ambiente (`.env` na raiz do projeto — NÃO commitar, NÃO enviar por chat)
```bash
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=SUA-CHAVE-ANON-PUBLICA
```
São as mesmas variáveis que o Leitor Bíblico já usa (`src/dalet/services/supabaseClient.ts`). Sem elas, o app usa os 8 verbetes demo, como antes. A chave `service_role` **nunca** vai no app.

### 2. Rodar
```bash
bun install
npm run build    # ou: bun run build
npm run dev      # dev: tsx server.ts
```
Validação feita neste ajuste: `npx tsc --noEmit` sem erros; `vite build` OK. `node_modules/` e `dist/` gerados na verificação foram removidos.

### 3. O que o usuário vai ver de diferente
| Ação no app | Antes | Agora (com Supabase) |
|---|---|---|
| Dicionário Strong → buscar `H1254` | Ficha demo: "ba-rá (demonstração fonética)", definição estrutural genérica | Ficha real: בָּרָא, `baw-raw'`, definição original de Strong em inglês + aviso de tradução PT pendente |
| Dicionário Strong → buscar `G3056` | Ficha demo de λόγος | Ficha real de λόγος, pronúncia `Pronúncia não informada` (a fonte não traz) |
| Léxico Grego → buscar `logos` | No máximo 7 verbetes demo | Lista real da base (vários verbetes com `logos` na transliteração) |
| Léxico Hebraico → abrir qualquer H0001–H8674 | Só 8 existiam; resto era ficha vazia "aguardando dicionário" | Todos os 8.674 existem |
| Léxico Grego → abrir `G2717` | Ficha estrutural vazia | Aviso honesto: número nunca atribuído por Strong |
| Buscar por significado em português | Buscava nas 8 definições demo | Retorna 0 por enquanto (correto: `definition_pt` ainda é NULL) |
| Concordância → buscar `amor` | Já usava a RPC (texto ARC) | Sem mudança (já estava certo) |
| Sem `.env` / sem internet | 8 verbetes demo | Igual: 8 verbetes demo (fallback) |

## O que ainda falta (fora deste ajuste)

1. **Tradução PT dos 14.197 verbetes** — com revisão humana; não usar tradução automática sem revisão como conteúdo do app. Quando existir, a RPC passa a devolver `definition_pt` e a busca por significado em português começa a funcionar.
2. **Interlinear completo (Fase 2)** — importar MorphHB (AT) e MorphGNT (NT) para `interlinear_words`. Hoje essa tabela está vazia: a concordância por número Strong retorna 0 ocorrências, as contagens de ocorrências são 0 e o interlinear só tem Gn 1:1 e Jo 1:1.
3. **Enriquecimento lexical (Fase 2)** — classe gramatical, morfologia, BDB (hebraico), Thayer e Abbott-Smith (grego). É isso que vai tirar o `'Não classificado'` da maioria dos verbetes.
4. **Arquivar os 8 verbetes demo** — depois de validar a base nova em uso real, remover/arquivar `DEMONSTRATIVE_ENTRIES` (em `strongLexiconService.ts`) e os acervos demo dos dois léxicos, mantendo o fallback só como mensagem de erro.
5. **Teste final contra o Supabase real** — abrir o app com o `.env` do Genildo e conferir H1254, G3056, `logos` e a concordância; este ajuste foi validado só com `tsc` + `build`, sem conectar ao banco real.
