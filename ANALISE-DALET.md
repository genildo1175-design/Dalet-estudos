# Análise Técnica — Dalet Estudos

**Data da análise:** 10 de dezembro de 2026
**Origem do código:** `~/workspace/user/files/Dalet-estudos-main_0_1lvv.zip` (20 MB, 221 arquivos)
**Código analisado em:** `~/workspace/dalet-estudos/` (cópia canônica; a pasta temporária de extração foi removida e o zip original foi preservado)
**Método:** leitura direta do código-fonte, contagem de arquivos/linhas, busca por padrões (mock, segredos, RPCs, offline, mobile) e verificação prática: `bun install` (188 pacotes), `tsc --noEmit` e `vite build` — todos passaram. Os artefatos de build (`node_modules/`, `dist/`) foram removidos após a verificação; a pasta voltou a ter exatamente os 221 arquivos originais.
**Atenção:** esta análise cobre apenas o que está no zip. O banco Supabase do Genildo não estava acessível, não há SQL/migrations no repositório e nenhum teste de execução com o Supabase real foi possível — tudo que depende do banco está marcado como **não verificado**.

---

## Resumo executivo (10 linhas)

1. O Dalet Estudos é um **app web em React 19 + Vite + TypeScript + Express**, com **33 módulos** de estudo bíblico e uma arquitetura modular bem pensada — e o código **compila sem erros** (`tsc` e `vite build` passaram).
2. A **leitura bíblica é real**: busca capítulos em ARC e CVC no Supabase (tabelas `verses` e `verses_cvc`), com cache em memória e na sessão e um proxy no servidor.
3. Quase todo o resto é **estrutura pronta com conteúdo demonstrativo**: o Dicionário Strong tem só **8 verbetes de demonstração** (de 14.298 possíveis) e o interlinear cobre só **2 passagens** (Gn 1:1 e Jo 1:1).
4. Os 19 provedores esperam **19 funções RPC no Supabase** (`dalet_concordance_search`, `dalet_hebrew_lexicon_search` etc.) — **nenhum SQL dessas RPCs existe no repositório**, então não foi possível confirmar se elas existem de verdade.
5. A **IA (Gemini) está bem integrada do lado do servidor**: a chave fica só no `server.ts`, nunca no frontend, com rate limit, validação de entrada e verificação de origem — mas **não há login**, então qualquer visitante pode gastar a cota da chave.
6. O modelo usado é `gemini-4-hydrogen` — **nome não verificado fora do ambiente AI Studio**; se ele não existir na API pública, a IA quebra.
7. **Não há offline de verdade**: sem service worker, sem PWA, sem SQLite/IndexedDB; fechar a aba apaga o cache da sessão e sem internet o leitor não funciona.
8. **Não há app mobile**: é uma SPA web; não há Capacitor, React Native, Expo nem manifest.
9. **Não há testes, README, CI nem histórico git** no zip; o pacote ainda se chama `react-example` (vestígio de template).
10. **Próximo passo concreto:** exportar o schema e as RPCs do Supabase atual e importar a base Strong/interlinear de fontes abertas — sem isso, o app continua sendo uma casca bonita sem conteúdo.

---

## 1. Inventário

### 1.1 Tecnologia principal

| Item | Valor encontrado |
|---|---|
| Tipo | Aplicação **web SPA** (não é app mobile) |
| Frontend | React **19.0.1** + React DOM 19, Vite **8.3.0** (instalado 8.4.2), TypeScript **7.0.2**, Tailwind CSS **4.3.3** |
| Backend | Express **4.21.2** em `server.ts` (1.339 linhas) — serve o build, faz proxy do Supabase e chama o Gemini |
| Runtime de dev | Bun (`bun.lock`, script `dev: tsx server.ts`); `start: node server.ts` |
| Banco | Supabase (`@supabase/supabase-js` 2.120.0), via cliente no navegador (anon key) e via proxy no servidor |
| IA | Google Gemini (`@google/genai` 2.4.0), **só no servidor** |
| UI | `lucide-react`, `motion`, fontes Google (Cormorant Garamond, JetBrains Mono, Plus Jakarta Sans) |
| Identidade visual | Marfim, branco, verde-oliva e dourado (variáveis CSS em `src/styles/dalet-theme.css`) |
| Nome do pacote | `react-example`, versão `0.0.0` — vestígio de template, não renomeado |
| Testes / CI / README / `.git` | **nenhum** no zip |

### 1.2 Tamanho do código

| Métrica | Valor |
|---|---|
| Arquivos totais | 221 (20 MB no zip, 22 MB extraído) |
| Arquivos `.tsx` / `.ts` em `src/` | 114 / 75 — total **189** |
| Linhas de código TS/TSX em `src/` | **61.917** |
| `server.ts` | 1.339 linhas |
| Total de código (src + server) | **~63.256 linhas** |
| Imagens | 20 JPGs em `src/assets/images/`, **19 MB (86% do tamanho do projeto)**, ~1 MB cada, sem compressão/WebP |
| Arquivos `*Data.ts` (dados fixos locais) | ~13.000 linhas somadas |

### 1.3 Módulos — `src/dalet/modules/` (33 módulos registrados)

Todos carregados sob demanda com `React.lazy` + `Suspense` (`modulesRegistry.ts`).

| # | Módulo | O que faz (1 linha) |
|---|---|---|
| 1 | Início | Página inicial com pesquisa, recentes, favoritos e continuidade |
| 2 | Leitor Bíblico | Leitura textual por capítulo, com painel de aparato e referências |
| 3 | Comparador de Traduções | Compara traduções lado a lado, com diferenças e alinhamento interlinear |
| 4 | Biblioteca Bíblica | Catálogo estrutural dos 66 livros por testamento e categoria |
| 5 | Pesquisa Avançada | 10 modos de busca, filtros e histórico (ver §3 — não executa busca real) |
| 6 | Concordância Bíblica | Ocorrências por palavra, livro, Strong e idioma original (via RPC) |
| 7 | Dicionário Strong | Verbetes numerados hebraico/grego (ver §3 — só 8 verbetes demo) |
| 8 | Laboratório de Idiomas | Alfabetos hebraico/grego, sinais massoréticos, acentos e morfologia |
| 9 | Hebraico Bíblico | Página demonstrativa do texto massorético e sistema verbal |
| 10 | Léxico Hebraico | Investigação lexical com raízes, morfologia e fontes |
| 11 | Grego Bíblico | Página demonstrativa do grego koiné e aparato do NT |
| 12 | Léxico Grego | Investigação lexical do NT (estrutura preparada para Thayer/Abbott-Smith) |
| 13 | Análise Morfológica | Formas hebraicas/gregas tagueadas com painel independente |
| 14 | Análise Sintática | Orações, funções sintáticas, dependências e ordem em português |
| 15 | Bíblia Interlinear | Alinhamento palavra por palavra original/transliteração/tradução |
| 16 | Exegese | Página demonstrativa do roteiro metodológico de exegese |
| 17 | Laboratório de Exegese | Exegese em 7 etapas com linguística, contexto, exportação e Gemini |
| 18 | Laboratório de Hermenêutica | Gêneros, linguagem figurada, AT/NT, escolas, distinção epistêmica em 4 níveis |
| 19 | Referências Cruzadas | Rede de conexões por versículo, tema, palavra, personagem e tipologia |
| 20 | Simbolismo e Tipologia | Símbolos, imagens, números e padrões tipológicos de Gn a Ap |
| 21 | Assistente de Investigação | Assistente com Gemini sobre fontes verificáveis, esboços e estudos salvos |
| 22 | Biblioteca de Comentários | Comentários em domínio público, fichas bibliográficas e comparação |
| 23 | Atlas Bíblico | Cartografia histórica, rotas e topografia (mapa interativo em SVG/canvas) |
| 24 | Arqueologia Bíblica | Inscrições, manuscritos, cerâmicas, moedas e monumentos |
| 25 | Cronologia Bíblica | Linha histórica com períodos, reinados e eventos |
| 26 | Calendário e Festas | Calendário hebraico lunissolar, festas de Lv 23, ciclos sabáticos e jubileu |
| 27 | Tabernáculo e Templo | Planta interativa, ambientes, objetos sagrados e comparação entre templos |
| 28 | Genealogias Bíblicas | Árvore genealógica interativa, idades e comparação de variantes |
| 29 | Enciclopédia de Personagens | Catálogo biográfico paginado com etimologia, família e homônimos |
| 30 | Povos e Civilizações | 15 povos bíblicos com mapas, linhas do tempo e fontes arqueológicas |
| 31 | Caderno de Estudos | **Stub** — só mostra estado vazio "aguardando conexão de dados" |
| 32 | Sistema Visual | Catálogo de identidade, tipografia e componentes (não é estudo bíblico) |
| 33 | Módulos & Ferramentas | Inventário dos módulos com busca e carregamento sob demanda |

Navegação organizada em 6 categorias (`navigationMenuData.ts`): Bíblia, Idiomas Originais, Pesquisa, História, Biblioteca e Minha Biblioteca. Observação: alguns itens do menu apontam para módulos genéricos — "Enciclopédia bíblica" e "Teologia" caem em `biblioteca-modulos`, e "Estudos e sermões" cai em `notas-estudo` (stub).

### 1.4 Workspaces — `src/dalet/` (28 pastas)

| Pasta | Arquivos | O que faz (1 linha) |
|---|---|---|
| `archaeology/` | 7 | Catálogo de artefatos com linha do tempo, dossiê e imagens lazy |
| `assistant/` | 6 | Assistente Gemini com RAG manual, dossiê de investigação e estudos salvos |
| `atlas/` | 6 | Lugares, territórios, hidrografia e rotas com distâncias (Haversine) |
| `calendar/` | 8 | Festas, meses, comparação de calendários e grade visual anual |
| `characters/` | 6 | Enciclopédia de personagens (maior arquivo de dados: 3.234 linhas) |
| `chronology/` | 5 | Eventos datados com divergências entre sistemas cronológicos |
| `civilizations/` | 6 | 15 povos com mapa em canvas e dossiê |
| `commentary-library/` | 4 | Catálogo de comentários em domínio público com favoritos e notas locais |
| `components/` | 16 | Shell, navegação, leitor, painéis contextuais e workspace central |
| `concordance/` | 4 | Concordância via RPC Supabase, com cache LRU e paginação estrita |
| `cross-references/` | 5 | Grafo de rede de referências cruzadas |
| `data/` | 5 | Catálogos base: 66 livros, interlinear demo, idiomas originais, biblioteca |
| `exegesis/` | 4 | Laboratório de exegese + painel Gemini |
| `genealogies/` | 7 | Árvores genealógicas em canvas e comparação Mt × Lc |
| `greek-lexicon/` | 5 | Léxico grego com 7 verbetes demo + slot para Thayer/Abbott-Smith |
| `hebrew-lexicon/` | 5 | Léxico hebraico com 8 verbetes demo (base OSHB/BDB, domínio público) |
| `hermeneutics/` | 4 | Laboratório de hermenêutica + painel Gemini |
| `interfaces/` | 1 | Ponte da biblioteca bíblica (50 linhas) |
| `modules/` | 34 | Os 33 módulos + 1 CSS da home |
| `morphology/` | 5 | Análise morfológica com 4 passagens demo tagueadas (OSHB/MorphGNT) |
| `navigation/` | 1 | Dados do menu (6 categorias) |
| `registry/` | 1 | Registro central dos módulos (lazy) |
| `services/` | 7 | Texto bíblico, Strong, busca avançada, Supabase, persistência do leitor, tema, contexto de estudo |
| `symbolism/` | 6 | Símbolos e tipologia com rede de conexões |
| `syntax/` | 6 | Diagramas sintáticos com 3 passagens demo (ETCBC/BHSA, MorphGNT/PROIEL) |
| `tabernacle/` | 7 | Planta do tabernáculo/templo, comparação e histórico |
| `translation-comparator/` | 4 | Comparador com 4 passagens demo; NVI/ARA só como catálogo licenciado |
| `types/` | 1 | Tipos de navegação |
| `ui/` | 12 | Componentes de design system (botão, cartões, busca, ícones, estados) |

### 1.5 Arquivos-chave lidos

`package.json`, `metadata.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `server.ts` (integral), `.env.example`, `src/App.tsx`, `src/main.tsx`, `src/index.css`, `modulesRegistry.ts`, `navigationMenuData.ts`, `supabaseClient.ts`, `biblicalTextService.ts`, `strongLexiconService.ts`, `advancedSearchService.ts`, `assistantAiService.ts`, `verifiableSourcesRetriever.ts`, `ExegesisGeminiPanel.tsx`, `HermeneuticsGeminiPanel.tsx` — além de todos os provedores (`*Provider.ts`), `LeituraBiblicaModule.tsx`, `NotasEstudoModule.tsx`, `readerPersistenceService.ts` e os arquivos `*Data.ts`.

---

## 2. O que já funciona de verdade

- **Leitura bíblica (o núcleo):** `biblicalTextService.ts` consulta de verdade o Supabase — ARC na tabela `verses` (filtro `version = 'ARC'`) e CVC na tabela `verses_cvc` — com resolução de referências ("Romanos 8:1"), deduplicação de versículos, cache LRU em memória (120 capítulos) + `sessionStorage` (24 capítulos) e deduplicação de requisições simultâneas. Se as variáveis `VITE_*` não estiverem no bundle, usa o proxy do servidor (`GET /api/bible/chapter` e `/api/bible/search`). O `LeituraBiblicaModule.tsx` (1.390 linhas) é o módulo mais trabalhado do leitor.
- **Busca por texto:** `searchVerses` faz `ilike` paginado no Supabase (5–50 itens por página) nas duas traduções.
- **Concordância:** `concordance/supabaseProvider.ts` chama a RPC `dalet_concordance_search` via REST, com paginação estrita e cache LRU — e **não simula resultados** quando o banco não está conectado (retorna `not_connected`).
- **Persistência local do leitor:** `readerPersistenceService.ts` (626 linhas) guarda favoritos, destaques por versículo, anotações, histórico e posição de leitura em `localStorage`, com envelope versionado e sanitização dos dados — bem feito, mas **só local, sem sincronização**.
- **IA no servidor:** ver §6.
- **Arquitetura:** separação limpa por contratos (`contracts.ts` por workspace), provedores com a mesma interface, `React.lazy` por módulo, `Suspense`, e um padrão repetido e consistente: "tenta Supabase → cai para dados locais / erro honesto". O código é cuidadoso em **não inventar conteúdo**: as amostras são marcadas como demonstrativas e os serviços se recusam a simular resultados quando não há fonte.
- **Verificação prática:** `bun install` instalou 188 pacotes sem erro; `tsc --noEmit` passou sem erros; `vite build` concluiu em 1,41 s gerando ~40 chunks (maior chunk `index` com 289 KB / 88 KB gzip).

## 3. O que é mock / dados fixos / demonstração

Atenção: este é o ponto central da análise. O app tem a **casca completa** e o **conteúdo quase todo demonstrativo**.

| Área | Status real | Evidência no código |
|---|---|---|
| Dicionário Strong | **Só 8 verbetes demo** (H0001, H1254, H1696, H1697, G0026, G2316, G3056, G5485). Qualquer outro código válido retorna ficha vazia: "Aguardando dicionário licenciado" | `strongLexiconService.ts` — `DEMONSTRATIVE_ENTRIES` + `resolveStrongEntry` |
| Léxico Hebraico | **8 verbetes demo** (H1254, H1697, H2617, H7965, H7307, H1285, H8451, H0430); o resto depende da RPC `dalet_hebrew_lexicon_search` | `hebrew-lexicon/lexiconProvider.ts` |
| Léxico Grego | **7 verbetes demo** (G3056, G0026, G5485, G4102, G4151, G4991, G4100); o resto depende da RPC `dalet_greek_lexicon_search` | `greek-lexicon/lexiconProvider.ts` |
| Interlinear | **2 passagens demo** (Gn 1:1 e Jo 1:1), 17 tokens no total | `data/interlinearData.ts` — `INTERLINEAR_DEMO_PASSAGES`, `isDemonstrative: true` |
| Comparador de traduções | **4 passagens demo** (Jo 1, Gn 1, Sl 23, Rm 5). NVI e ARA existem só como "catálogo — requer licença no Supabase" | `translation-comparator/comparatorProvider.ts` — `DEMO_PASSAGES` |
| Morfologia | **4 passagens demo** (Gn 1:1, Gn 1:4/Sl 23:1, Jo 1:1, Jo 3:16), tagueadas a partir de OSHB/MorphGNT | `morphology/morphologyProvider.ts` |
| Sintaxe | **3 passagens demo** (ETCBC/BHSA e MorphGNT/PROIEL) | `syntax/syntaxProvider.ts` |
| Referências cruzadas | **~18 conexões demo** com justificativa textual; o resto depende da RPC `dalet_cross_references_search` | `cross-references/crossRefProvider.ts` |
| Pesquisa Avançada | **Não executa busca real.** `executeAdvancedSearch` retorna sempre `not_connected`, mesmo com Supabase configurado ("Adaptador preparado para conexão futura"). A tela mostra 6 cartões de "modelo estrutural" fixos | `services/advancedSearchService.ts` |
| Atlas / Arqueologia / Cronologia / Calendário / Genealogias / Personagens / Civilizações / Simbolismo / Tabernáculo | **Dados fixos locais** em `*Data.ts` (ex.: Atlas com coordenadas WGS84 citando OpenBible.info e Pleiades; Personagens com 3.234 linhas; Simbolismo com 1.489 linhas). Os provedores **tentam** a RPC `dalet_*_slice` e, se falhar, caem **silenciosamente** para o catálogo local | `*Provider.ts` de cada workspace |
| Caderno de Estudos (Notas) | **Stub.** Só um `EmptyState`: "Estrutura de notas aguardando conexão de dados" | `modules/NotasEstudoModule.tsx` (33 linhas) |
| Exegese / Hebraico / Grego (módulos simples) | **Páginas demonstrativas** (`StudyModuleDemoShell`) — texto estático, sem dados | `modules/ExegeseModule.tsx`, `HebraicoBiblicoModule.tsx`, `GregoBiblicoModule.tsx` |
| Comentários | Catálogo local de obras em domínio público (ex.: Matthew Henry, Barnes, Keil & Delitzsch citados no assistente); sem texto integral | `commentary-library/` |
| Exegese/Hermenêutica (labs) | Dependem das RPCs `dalet_exegesis_dossier` / `dalet_hermeneutics_dossier` + Gemini; sem o banco, o comportamento não foi verificado | `exegesis/exegesisProvider.ts`, `hermeneutics/hermeneuticsProvider.ts` |

**RPCs esperadas no Supabase (19, todas via `POST /rest/v1/rpc/...`, nenhuma com SQL no repositório — não verificadas):** `dalet_archaeology_page`, `dalet_atlas_slice`, `dalet_calendar_slice`, `dalet_characters_page`, `dalet_chronology_slice`, `dalet_civilizations_slice`, `dalet_commentary_library_search`, `dalet_concordance_search`, `dalet_cross_references_search`, `dalet_exegesis_dossier`, `dalet_genealogy_slice`, `dalet_greek_lexicon_search`, `dalet_hebrew_lexicon_search`, `dalet_hermeneutics_dossier`, `dalet_morphology_search`, `dalet_symbolism_slice`, `dalet_syntax_analyze`, `dalet_tabernacle_slice`, `dalet_translation_compare`. Além das tabelas `verses` e `verses_cvc` (essas duas são usadas de verdade pelo leitor).

**Não há no código (verificado por busca):** login/cadastro, perfil de usuário, sincronização de notas/favoritos, áudio da Bíblia, hinário/Harpa, curso de teologia, planos de leitura, notificações, modo escuro funcional além da variante CSS, nem qualquer forma de pagamento/assinatura.

## 4. Segurança

**Pontos positivos (o projeto acerta aqui):**
- A chave do Gemini (`GEMINI_API_KEY`) é lida **só no servidor** (`server.ts`, via `process.env`) e **nunca aparece no frontend** — nenhum `fetch` direto ao Google no navegador.
- `.gitignore` exclui `.env*` (exceto `.env.example`); não há arquivo `.env` no zip e nenhuma chave, token ou URL de Supabase embutida no código (verificado por busca de padrões de segredo).
- `supabaseClient.ts` usa **só anon key**, com `persistSession: false` e comentário explícito "Nunca utiliza service_role".
- Validação de entrada nas 3 rotas Gemini (tipos, tamanhos máximos, corpo JSON limitado a 32 KB) e mensagens de erro sem stack trace.
- Verificação de `Origin` nas rotas `/api/*` (só mesmo host ou localhost), headers `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` e `X-Powered-By` desativado.

**Riscos e lacunas:**
1. **A segurança do Supabase depende 100% de RLS que não está no repositório.** A anon key vai embutida no bundle (`VITE_SUPABASE_*`), o que é o esperado — mas sem as policies versionadas não dá para auditar se `verses`/`verses_cvc` são só-leitura pública e se as RPCs são seguras. **Não verificado.**
2. **Sem autenticação em lugar nenhum.** As rotas Gemini e as rotas `/api/bible/*` são abertas; qualquer visitante pode chamar a IA e gastar a cota da chave. A única barreira é o rate limit por IP (ver §6).
3. **`/api/bible/*` sem rate limit.** Dá para raspar a Bíblia inteira pelo proxy (o que é aceitável se o texto for público, mas consome cota do Supabase).
4. **Rate limit em memória** (15 req/min/IP, até 5.000 buckets) — o próprio código documenta que não é compartilhado entre instâncias horizontais. Atrás de proxy/CDN, vários usuários podem compartilhar o mesmo IP (o servidor usa `trust proxy: 1` e `x-forwarded-host` na checagem de origem — se o proxy não sanitizar esses cabeçalhos, a checagem pode ser burlada).
5. **Sem CSP** (Content-Security-Policy) e sem Helmet; sem testes de segurança.
6. **Sem login** significa também: notas e favoritos ficam só no `localStorage` do navegador — perde-se tudo ao trocar de aparelho ou limpar dados.

## 5. Performance e offline

**Pontos positivos:**
- Code splitting real: 33 módulos em `lazy()` + `Suspense`; o build gerou ~40 chunks e nenhum chunk gigante (o maior, `index`, tem 289 KB / 88 KB gzip).
- Imagens com `loading="lazy"` e `IntersectionObserver` (arqueologia); imagens da home também lazy.
- Cache do leitor em 2 níveis (memória LRU com 120 capítulos + `sessionStorage` com 24) e deduplicação de requisições simultâneas do mesmo capítulo.
- Concordância com paginação estrita e cache LRU — nunca carrega todos os versículos de uma vez.
- Build rápido (1,41 s) e typecheck limpo.

**Problemas:**
- **Não há offline de verdade.** Não existe service worker, manifest PWA, SQLite ou IndexedDB. O cache de capítulos vive em `sessionStorage` (some ao fechar a aba) e em memória. **Sem internet, o leitor não funciona** — ele depende do Supabase ou do proxy.
- **Busca por texto usa `ilike '%termo%'`** no Supabase — sem índice full-text isso é lento em ~31 mil versículos e o `count=exact` encarece cada busca.
- **19 MB de imagens JPG** (~1 MB cada) copiadas para `dist/` por um plugin customizado do Vite, sem compressão, WebP, redimensionamento ou `srcset`. É o maior peso do app e do build (dist com 29 MB).
- **O chunk `biblicalTextService` tem 227 KB** (59 KB gzip) — alto para um serviço; indica dados embutidos no bundle (verificar o que está sendo importado junto).
- Listas longas (personagens, concordância) não usam virtualização — **não verificado** em execução, mas não há biblioteca de virtualização nas dependências.
- O servidor Express é a única forma de rodar: não há build estático puro nem Edge Functions; escalar exige manter o servidor no ar.

## 6. IA — como está integrada

- **Arquitetura correta:** o navegador **nunca** chama o Gemini. O frontend (`assistantAiService.ts`, `exegesisProvider.ts`, `hermeneuticsProvider.ts`) chama `POST /api/assistant/investigate`, `/api/exegesis/gemini-assist` e `/api/hermeneutics/gemini-assist`; o `server.ts` valida, aplica rate limit e chama `GoogleGenAI` com a chave do ambiente.
- **Modelo:** `gemini-4-hydrogen` em todas as 3 rotas, com `responseMimeType: 'application/json'` e `responseSchema` — as respostas voltam estruturadas (síntese, fatos, hipóteses, interpretações, esboço, perguntas). **Risco: o nome `gemini-4-hydrogen` não foi verificado fora do ambiente AI Studio**; se não existir na API pública do Gemini, a IA quebra em produção.
- **RAG manual bem desenhado:** `verifiableSourcesRetriever.ts` (723 linhas) consulta **antes** os módulos pertinentes ao modo (Strong, léxicos, comparador, referências cruzadas, comentários, história, arqueologia, genealogias, cronologia, simbolismo) e monta um contexto compacto de no máximo **3.800 caracteres**, com separação entre fato verificado, hipótese e interpretação. São **15 modos de investigação** (passagens, hebraico, grego, Strong, traduções, referências, história, arqueologia, genealogias, cronologia, organização, esboço, temático, comentários, perguntas).
- **Cache de IA:** até 30 investigações em memória no frontend; até 40 pacotes de fontes.
- **Proteções:** rate limit de **15 requisições/minuto por IP** (só nas rotas Gemini), corpo limitado a 32 KB, validação de campos, aviso fixo de que a resposta "não possui autoridade doutrinária nem substitui o texto bíblico".
- **Limites:** sem autenticação, sem cota por usuário, sem fila; cada chamada é paga pelo dono da chave do Gemini; não há fallback para outro provedor nem modo offline da IA; não há Supabase Edge Function — a IA depende do servidor Express estar no ar. E como o conteúdo de base é quase todo demonstrativo, a qualidade do RAG hoje é limitada pelos poucos verbetes reais disponíveis.

## 7. Gaps vs. Bíblia Strong

| Funcionalidade do Bíblia Strong | Status no Dalet Estudos |
|---|---|
| Leitura da Bíblia completa offline | Parcial — leitura real via Supabase, **mas exige internet**; sem cache persistente |
| Tocar na palavra e ver hebraico/grego + Strong | Parcial — existe a UI (painel de palavra, interlinear), mas só 2 passagens interlineares e 8 verbetes Strong |
| Léxico Strong completo (14.298 verbetes) | **Ausente** — 8 verbetes demo + 7/8 nos léxicos; resto depende de RPCs não verificadas |
| Concordância completa | Parcial — RPC existe no código, mas não verificada; sem ela, retorna `not_connected` |
| Áudio da Bíblia | **Ausente** |
| Harpa Cristã / hinário | **Ausente** |
| Curso de teologia | **Ausente** |
| Planos de leitura / devocional | **Ausente** |
| Busca por palavra em toda a Bíblia | Parcial — busca por texto funciona (ARC/CVC); busca avançada por raiz/Strong/tema **não executa** |
| Mapas bíblicos | Melhor que o Strong — Atlas com rotas, distâncias e territórios (dados locais) |
| Exegese / hermenêutica guiada | Melhor que o Strong — labs em 7 etapas + Gemini (dependem de RPCs + IA) |
| Arqueologia, cronologia, genealogias, personagens, simbolismo, tabernáculo | **Além do Strong** — existem como módulos, com dados locais curados |
| Sincronização de notas/favoritos entre aparelhos | **Ausente** — só `localStorage` |
| App mobile (Android/iOS) | **Ausente** — só web |

**Resumo:** o Dalet já é mais ambicioso que o Bíblia Strong em escopo acadêmico, mas está atrás dele no básico que o usuário sente todo dia: conteúdo lexical completo, interlinear para toda a Bíblia e uso offline.

## 8. TODOs, erros e dependências

- **Nenhum `TODO`/`FIXME` literal** no código (a busca retornou só falsos positivos: a palavra "todos" e citações bibliográficas). As pendências estão marcadas de outro jeito: **~262 ocorrências** de marcadores como "aguardando", "demonstração/demonstrativo", "licenciado", "not_connected" e "não conectado".
- **Erros óbvios:** nenhum erro de compilação (`tsc` e `build` passaram). Erros de execução não puderam ser testados sem o Supabase.
- **Dependências desatualizadas ou arriscadas:**
  - **TypeScript 7.0.2** — major recém-lançada, ainda instável; o ecossistema (plugins, tipos) pode quebrar sem aviso. Travar a versão e testar cada upgrade.
  - **Vite 8 e React 19** — bleeding edge; funcionam aqui, mas exigem atenção a breaking changes.
  - **`@google/genai` 2.x + modelo `gemini-4-hydrogen`** — API e nomes de modelo mudam com frequência; sem pin e sem fallback, a IA pode parar de funcionar do dia para a noite.
  - **Express 4.21** (instalado 4.22 via `^`) — ok, mas sem Helmet e sem testes.
  - **Sem test runner, sem linter de verdade** (`lint` é só `tsc --noEmit`), sem CI, sem README, sem `.git` no zip.
  - **`start: node server.ts`** — roda TypeScript direto com Node; depende do type-stripping do Node 24. Em Node 20/22, falha. O `dev` usa `tsx` — os dois caminhos deveriam ser iguais.
  - **`package.json` ainda se chama `react-example`** e a descrição do `metadata.json` menciona "AI Studio" — vestígios do template de origem.

## 9. Os 5 maiores riscos técnicos

1. **Conteúdo ausente (o risco nº 1).** O app é uma casca excelente com o miolo vazio: Strong, interlinear, léxicos, morfologia, sintaxe e concordância dependem de bases que **não estão no repositório**. Se as RPCs e tabelas não existirem no Supabase do Genildo, o usuário abre o app e encontra telas bonitas com 8 verbetes e 2 versículos interlineares.
2. **Banco sem versionamento.** 19 RPCs e 2 tabelas são o coração do app e **nenhum SQL, migration ou policy RLS existe no código**. Não dá para recriar o banco, auditar segurança nem testar sem acesso ao projeto Supabase atual. Perder esse projeto = perder o app.
3. **IA sem autenticação e com modelo não verificado.** Qualquer visitante pode consumir a cota do Gemini; o nome `gemini-4-hydrogen` pode não existir fora do AI Studio; e a IA depende de um único servidor Express.
4. **Sem offline e sem mobile.** A promessa do Dalet é ser um app completo de estudo — hoje é uma SPA web que não funciona sem internet e não existe para celular.
5. **Zero testes e dependências bleeding-edge.** Sem testes automatizados, sem CI e com TypeScript 7 + Vite 8 + React 19, qualquer upgrade ou refatoração pode quebrar o app silenciosamente — e não há como perceber antes do usuário.

## 10. Plano de continuação em 3 fases

### Fase 1 — Curto prazo (1–2 semanas): congelar a base e provar o conteúdo
1. Criar o repositório git de verdade, renomear o pacote para `dalet-estudos`, escrever o README (como rodar, variáveis de ambiente, arquitetura) e travar as versões das dependências.
2. **Exportar o schema do Supabase atual** (tabelas `verses`, `verses_cvc`, as 19 RPCs e as policies RLS) e versionar tudo em `supabase/migrations/` no repo. Testar cada RPC uma a uma e documentar quais existem e quais faltam.
3. Igualar `dev` e `start` (usar `tsx` nos dois, ou compilar o servidor) e adicionar um teste de fumaça mínimo (build + typecheck em CI).
4. Decidir e documentar as fontes de conteúdo: Strong em domínio público, OSHB/WLC, MorphGNT/SBLGNT, Thayer e Abbott-Smith (domínio público) — com licenças anotadas.

### Fase 2 — Médio prazo (1–2 meses): completar o conteúdo e o offline
1. **Importar a base Strong completa** (8.674 H + 5.624 G) para o Supabase e ligar os léxicos e o dicionário nela; gerar o **interlinear para toda a Bíblia** a partir de OSHB (AT) e MorphGNT (NT), com Strong e morfologia por palavra.
2. Fazer a Pesquisa Avançada executar de verdade (full-text search no Postgres + busca por raiz/Strong) e ligar a concordância à RPC já prevista.
3. Implementar **auth do Supabase + sincronização** de notas, favoritos, destaques e histórico; o Caderno de Estudos sai do stub e vira funcional.
4. Implementar **offline de verdade**: IndexedDB (ou SQLite via OPFS) com download por livro, service worker + manifest PWA, e compressão das 20 imagens (WebP, responsivas) — meta: o app abrir e ler sem internet.
5. Adicionar testes (unitários dos serviços + E2E do leitor) e rate limit também nas rotas `/api/bible/*`.

### Fase 3 — Longo prazo (2–4 meses): virar app e crescer
1. **Mobile com Capacitor** (reaproveitando a SPA): empacotar para Android/iOS, com o banco offline embutido e sincronização em segundo plano.
2. **IA com autenticação e cotas por usuário** (ou por plano), fallback de provedor/modelo, e validação do nome do modelo em deploy; considerar Edge Function do Supabase para a IA em vez do Express.
3. Conteúdo e produto: áudio, planos de leitura, curso de teologia e hinário — as funcionalidades que faltam para equivaler ao Bíblia Strong — e publicação na Play Store.
4. Observabilidade: logs, métricas de uso das RPCs e da IA, e monitoramento de erros em produção.

### Próximo passo concreto (para esta semana)
**Exportar o SQL do Supabase atual** (tabelas + 19 RPCs + RLS) e me enviar junto com a confirmação de quais RPCs já existem. Em paralelo, eu preparo o importador da base Strong a partir de fontes abertas. Sem esse passo, qualquer outra evolução é construir em cima de um banco que não conseguimos ver — e é o único gargalo que trava todo o resto.

---

*Relatório gerado a partir da leitura direta do código em `~/workspace/dalet-estudos/`. Nenhum segredo, chave ou URL com token foi incluído. Itens marcados como "não verificado" dependem de acesso ao projeto Supabase do Genildo.*
