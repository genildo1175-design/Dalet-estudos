# Teste do aplicativo Dalet Estudos — 11 dez 2026

**Veredito: ainda NÃO está pronto para Genildo testar no celular como aplicativo completo.**

O núcleo funciona com dados reais (leitura da Bíblia, Dicionário Strong e Concordância), mas três partes centrais da promessa do app não funcionam de verdade: o **Interlinear dentro do app mostra só 2 versículos de demonstração** (apesar dos 443.061 tokens já estarem no Supabase), a **Morfologia quebra por timeout** em toda consulta, e a **Pesquisa Avançada e o Caderno de Estudos são stubs** que não retornam nada. Antes de publicar um link de teste, o mínimo é corrigir a Morfologia e ligar o Interlinear ao banco — senão Genildo vai abrir o app e ver demonstração onde esperava a Bíblia inteira.

## Como o teste foi feito

- Código em `~/workspace/dalet-estudos/` (React 19 + Vite + TS + Express `server.ts`).
- Supabase real de Genildo (URL e anon key públicas de leitura, as mesmas das verificações anteriores). Nenhuma escrita foi feita no Supabase; nenhum push; nenhuma chave foi guardada no projeto — o `.env.local` usado só para o teste foi apagado ao final.
- `npm install` (com `--legacy-peer-deps`, ver abaixo), `tsc --noEmit`, `vite build`, servidor subido em modo produção na porta 3000 (`NODE_ENV=production`, com `SUPABASE_URL`/`SUPABASE_ANON_KEY` no ambiente).
- Cada função foi testada pelas **mesmas chamadas que o app faz**: endpoints `/api/*` do `server.ts` via HTTP e as RPCs REST que os providers do frontend chamam, com a anon key.

## Resultados

| # | Teste | Resultado | Evidência |
|---|-------|-----------|-----------|
| 1 | `npm install` puro | **FAIL** | `ERESOLVE`: vite 8.4.2 exige esbuild `^0.27.0 \|\| ^0.28.0`, mas o projeto fixa esbuild `^0.25.0`. |
| 2 | `npm install --legacy-peer-deps` | **PASS** | 189 pacotes instalados. `package.json` não foi alterado. |
| 3 | `tsc --noEmit` | **PASS** | 0 erros. |
| 4 | `vite build` | **PASS** | Concluído em 6,12 s, sem erros. |
| 5 | Servidor sobe e página abre | **PASS** | `GET /` → 200; bundle JS principal → 200. URL do Supabase embutida no bundle (variáveis `VITE_*` lidas na build). |
| 6 | Leitura Gn 1 ARC (`/api/bible/chapter?bookId=gen&chapter=1&version=ARC`) | **PASS** | 200, 31 versículos. Gn 1:1: “No princípio criou Deus os céus e a terra.” |
| 7 | Leitura Gn 1 CVC | **PASS** | 200, 31 versículos. Gn 1:1: “No princípio criou Deus o céu e a terra.” |
| 8 | Leitura direta `verses` Gn 1:1 ARC (como o leitor faz no navegador) | **PASS** | Retorna ARC correto (a tabela também tem CVC e NVI no mesmo versículo; o app filtra por `version`). |
| 9 | H1254 — léxico hebraico (`dalet_hebrew_lexicon_search`, modo `strong`) | **PASS** | `total_count: 1`, בָּרָא, `baw-raw'`, **54 ocorrências**. Definição em inglês (tradução PT pendente, já sabido). Classe: “Não classificado”. |
| 10 | G3056 — léxico grego (`dalet_greek_lexicon_search`, modo `strong`) | **PASS** | `total_count: 1`, λόγος, `lógos`, **330 ocorrências no NT**. Definição em inglês. Pronúncia vazia; classe: “Não classificado”. |
| 11 | Busca por “logos” no léxico grego (modo `all`) | **PASS** | `total_count: 7`, inclui `lógos` (G3056). |
| 12 | Concordância por Strong (`dalet_concordance_search`, `p_strong_filter=H1254`) | **PASS** | 5 linhas na 1ª página; 1ª: Gn 1:1, “No princípio criou Deus os céus e a terra.”, palavra original בָּרָא, com versículo seguinte. |
| 13 | Concordância textual (`exact_word`, “Deus”) | **PASS** | `total_count: 3880` ocorrências; 1ª: Gn 1:1. |
| 14 | Interlinear Gn 1:1 e Jo 1:1 **no banco** (tabela `interlinear_words`) | **PASS** | Gn 1:1 = 7 tokens (H7225, H1254, H0430, H0853, H8064, H0853, H0776); Jo 1:1 = 17 tokens (começa Ἐν G1722, ἀρχῇ G0746, ἦν G1510, ὁ G3588, λόγος G3056). Total da tabela: 443.061. |
| 15 | Interlinear **dentro do app** (`BibliaInterlinearModule`) | **FAIL** | O módulo usa só `INTERLINEAR_DEMO_PASSAGES` (`src/dalet/data/interlinearData.ts`): 2 passagens de demonstração, Gn 1:1 e Jo 1:1, marcadas `isDemonstrative: true`. Não consulta `interlinear_words` em lugar nenhum. Os 443.061 tokens não aparecem no app. |
| 16 | Morfologia (`dalet_morphology_search`) | **FAIL** | Timeout em **todas** as tentativas: `{"code":"57014","message":"canceling statement due to statement timeout"}` — H1254/hebraico (3,8 s), G3056/grego (8,4 s), “logos”/grego (3,3 s). O módulo de Morfologia do app sempre recebe erro. |
| 17 | Pesquisa Avançada (`advancedSearchService.executeAdvancedSearch`) | **FAIL (stub)** | Retorna sempre `status: 'not_connected'`, `items: []`, `totalCount: 0` — mesmo com Supabase configurado. O código diz: “Ponto de extensão preparado para cliente Supabase futuro”. Só existem “modelos estruturais” falsos para layout. |
| 18 | Caderno de Estudos (`NotasEstudoModule`) | **FAIL (stub)** | Arquivo de 33 linhas, só placeholder: “Área destinada à organização de anotações… quando uma camada de persistência for conectada” / “nenhum banco de dados está conectado e nenhuma anotação fictícia é exibida”. |
| 19 | Busca de texto no servidor (`/api/bible/search?q=amor`) | **PASS com ressalva** | Funciona (428 resultados), mas é busca por **substring**: “amor” retorna “amorreu” como 1º resultado; “logos” retorna 1 resultado falso — Is 47:13 por causa de “astrólogos”. Falta fronteira de palavra. |
| 20 | Dicionário Strong (módulo) | **PASS** | Usa `strongLexiconService` → RPCs reais (testes 9–11). Se a RPC falhar, cai para os 8 verbetes demo **com aviso** — comportamento honesto, por desenho. |
| 21 | IA Gemini (sem chave) | **PASS (degradação graciosa)** | `POST /api/assistant/investigate` com corpo válido → **503** `“Serviço de assistência Gemini não configurado neste ambiente.”` Sem crash. **Não testada com chave real** (não há chave); modelo `gemini-4-hydrogen` continua não verificado. |
| 22 | Offline / PWA | **FAIL** | Não há service worker, manifest nem cache: `dist/` não contém `sw.js` nem `manifest`. Persistência do leitor (favoritos, destaques) é só `localStorage` no aparelho — nada sincroniza com o Supabase. |
| 23 | Demais módulos (Atlas, Arqueologia, Personagens, Calendário, Cronologia, Civilizações, Genealogias, Tabernáculo, Simbolismo, Ref. cruzadas, Comentários, Exegese, Sintaxe, Comparação de traduções, Hermenêutica) | **FAIL (sem base)** | Referenciam ~15 RPCs que **não existem** no Supabase (`dalet_atlas_slice`, `dalet_archaeology_page`, `dalet_characters_page`, `dalet_calendar_slice`, `dalet_chronology_slice`, `dalet_civilizations_slice`, `dalet_genealogy_slice`, `dalet_tabernacle_slice`, `dalet_symbolism_slice`, `dalet_cross_references_search`, `dalet_commentary_library_search`, `dalet_exegesis_dossier`, `dalet_syntax_analyze`, `dalet_translation_compare`, `dalet_hermeneutics_dossier`). Verificado: `dalet_atlas_slice` → `PGRST202` (função não encontrada). Esses módulos caem para os conjuntos de dados demonstrativos embutidos no código. Só existem de verdade no Supabase: `dalet_hebrew_lexicon_search`, `dalet_greek_lexicon_search`, `dalet_concordance_search` e `dalet_morphology_search`. |
| 24 | Base Strong (sanidade final) | **PASS** | `strong_entries` = 14.197 verbetes; H1254 com 54 ocorrências após o refresh. |

## Bugs e problemas encontrados (para corrigir, sem correção aplicada)

1. **Morfologia com timeout (mais grave).** A RPC `dalet_morphology_search` (`supabase/phase2-interlinear/migrations/003_interlinear.sql`) faz `count(*)` sobre um filtro com vários `ILIKE '%termo%'` em 443.061 linhas, com joins e função `dalet_main_pos()` por linha, e depois varre tudo de novo para paginar. O Supabase cancela a consulta (timeout de statement). Sugestão: atalho para código Strong exato (`strong_number = …`) antes dos `ILIKE`s, índice em `strong_number`, e/ou contar o total sem varredura completa (ou devolver total aproximado). Precisa de uma migration 004 — **não aplicar sem Genildo rodar no SQL Editor, como sempre**.
2. **Interlinear do app desligado do banco.** `BibliaInterlinearModule.tsx` precisa consultar `interlinear_words` por livro/capítulo/versículo (a consulta direta funciona — teste 14) em vez de `INTERLINEAR_DEMO_PASSAGES`. É o trabalho que mais muda o que Genildo vai ver.
3. **`npm install` quebra sem `--legacy-peer-deps`.** Alinhar o esbuild (`^0.27`/`^0.28`) ou fixar o vite numa versão compatível com esbuild 0.25. Hoje quem clonar o repo e rodar `npm install` não consegue nem instalar.
4. **Servidor não lê `.env.local`.** O `server.ts` usa `dotenv/config`, que carrega só `.env`. Na primeira subida o `/api/bible/chapter` devolveu **503** (“Credenciais do Supabase não configuradas”) mesmo com `.env.local` presente; só funcionou passando `SUPABASE_URL`/`SUPABASE_ANON_KEY` no ambiente. Para publicar (ex.: Vercel), as variáveis têm que estar no ambiente do servidor — documentar isso no guia de deploy.
5. **Busca textual por substring.** `/api/bible/search` (e a concordância em modo `phrase`) casa parte de palavra (“amorreu”, “astrólogos”). Usar fronteira de palavra como a concordância já faz em `exact_word`.
6. **Pesquisa Avançada e Caderno de Estudos são stubs.** Não é bug escondido — o código diz isso — mas são duas funções que o app anuncia e não entregam nada.

## O que funciona de verdade (resumo)

- Abrir o app, navegar, ler a Bíblia em ARC e CVC com texto real do Supabase.
- Dicionário Strong completo (14.197 verbetes) em hebraico e grego, com busca por código, palavra e transliteração.
- Concordância por palavra e por código Strong, com contexto (versículo anterior e seguinte).
- Busca de texto no servidor (com a ressalva da substring).
- IA responde 503 limpo sem chave, sem crash; rate limit por IP existe no servidor (não testado sob carga).

## Próximos passos priorizados

1. **Corrigir `dalet_morphology_search`** (migration 004: atalho por Strong + índices) e validar H1254/G3056 respondendo em < 2 s.
2. **Ligar o Interlinear ao banco** (`interlinear_words` por referência) e remover o selo de demonstração quando estiver com dados reais.
3. **Implementar a Pesquisa Avançada real** (reaproveitar `dalet_concordance_search`, que já funciona) e o **Caderno de Estudos** com persistência (começar por `localStorage`, depois Supabase).
4. **Resolver o `ERESOLVE`** do `npm install` (alinhar esbuild/vite).
5. **Documentar as variáveis do servidor** (`.env` vs ambiente) para o deploy do link de teste.
6. Depois disso, publicar o link de teste (ex.: Vercel ligado ao GitHub) e testar no celular de Genildo.
7. Em seguida: offline/PWA com cache local, tradução PT dos verbetes Strong, IA gratuita escolhida + chave só no servidor, e as RPCs dos demais módulos (ou esconder esses módulos até terem base real).

## Limpeza após o teste

- Servidor de teste parado; `.env.local` (só com URL + anon key públicas) apagado; `dist/` e `node_modules/` ficaram no disco local como artefatos de build (não commitados, sem push feito). Nenhuma alteração de código foi feita; nenhuma escrita no Supabase.
