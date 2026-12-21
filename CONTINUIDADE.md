# Dalet Estudos — Documento de Continuidade

**Última atualização:** 16 dez 2026, noite (painel lendo o Henry completo — LOCAL, aguardando aprovação de Genildo para publicar; ver o fim deste documento)
**Para quem é este documento:** qualquer IA ou desenvolvedor que for continuar o Dalet Estudos — aqui, no Google AI Studio (onde o app começou) ou em qualquer outro lugar. Leia este arquivo inteiro antes de mexer no código. Ele resume o que o app é, onde está tudo, o que já funciona com dados reais, o que ainda é demonstração, as regras combinadas com o dono do projeto e o roteiro do que falta, na ordem.

> **Regra de ouro deste projeto:** nada de conteúdo inventado apresentado como pronto. Onde não há base real, a tela mostra estado honesto ("ainda não há…"). Toda contagem citada aqui foi verificada no servidor. Se algum número não bater com o que você encontrar, confie na verificação ao vivo (seção 8) e corrija este documento.

> **Este documento é vivo (pedido de Genildo em 12 dez 2026):** a cada etapa concluída e publicada — nova base importada, nova tela, correção importante, decisão nova — atualize este arquivo na mesma publicação: a data no topo, os números da seção 4, o que saiu da lista de demonstração, e o próximo passo da seção 8. Quem continuar o projeto, aqui ou no Google AI Studio, tem que encontrar este documento sempre no estado atual.

---

## 1. O que é o Dalet Estudos

Aplicativo completo de **estudo bíblico e exegese**, inspirado no aplicativo **Bíblia Strong**, voltado para estudantes e professores da Bíblia. A visão do dono, Genildo: ter todas as funcionalidades do Strong e mais — textos originais (hebraico e grego), interlinear palavra por palavra, léxico com números Strong em português, referências cruzadas, mapas, comentários, áudio, estudos e ferramentas de exegese — funcionando **offline no celular e também na rede**, e publicado na **Play Store**.

O projeto começou no Google AI Studio (Gemini) e foi trazido para continuar com Muse como projetista/desenvolvedor responsável por arquitetura, segurança e desempenho. Genildo trabalha pelo celular, em português, muitas vezes por voz transcrita ("sopa base" = Supabase, "get rubi" = GitHub). Comunicação com ele: português, passos pequenos, um arquivo SQL por vez quando houver importação, e aprovação dele antes de cada publicação no link.

## 2. Onde está tudo

| O quê | Onde |
|---|---|
| Código-fonte | GitHub: `https://github.com/genildo1175-design/Dalet-estudos.git`, branch `main` (repositório público em dez/2026) |
| App no ar (link de teste/produção) | https://dalet-estudos.vercel.app/ |
| Hospedagem | Vercel, projeto `dalet-estudos` na conta de Genildo (plano hobby, framework Vite, build `npm run build`, saída `dist/`, install `npm install`) |
| Banco de dados | Supabase de Genildo: `https://yfldmwwdhitdqfglkuaq.supabase.co` |
| Relatórios de cada etapa | Arquivos `*.md` na raiz do projeto (ver seção 5.4) |
| Roteiro completo | `ROADMAP-STRONG.md` (atenção: escrito em 11 dez 2026, **antes** da tradução PT e das referências cruzadas — onde ele diz "falta", confira a seção 4 deste documento) |

**Chaves — leia com atenção:**
- A chave **anon** do Supabase é pública de leitura, vai dentro do app e fica nas variáveis de ambiente da Vercel (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`). Ela não está escrita neste documento de propósito; quem precisar dela a encontra nas configurações do projeto na Vercel/Supabase.
- **Nunca** peça, receba ou guarde `service_role`, senha do banco, login do Supabase ou chave de IA no chat, no código ou em arquivos. Escrita no banco é feita **só** por Genildo rodando SQL no SQL Editor do Supabase. Chave de IA, quando existir, fica **só no servidor**.

### Estrutura do código

```
dalet-estudos/
├── CONTINUIDADE.md          ← este documento (leia primeiro)
├── ROADMAP-STRONG.md        ← roteiro para o nível do Strong
├── DEPLOY.md                ← guia de deploy (parte dele já foi cumprida)
├── *.md                     ← um relatório por etapa/correção (seção 5.4)
├── package.json             ← scripts: dev, build, lint (tsc), preview
├── server.ts                ← servidor Express (proxy /api/bible/* + IA); NÃO roda no deploy atual
├── index.html, vite.config.ts, tsconfig.json
├── src/
│   └── dalet/
│       ├── modules/         ← as telas (Leitor, Dicionário, Descobrir, Pesquisa…)
│       ├── components/      ← painéis e folhas (WordStudySheet, VerseStudyPanel, ReaderBookSelector…)
│       │   └── reader/      ← partes do Leitor extraídas do módulo (menu lateral web, cabeçalho,
│       │                      barra de anotações, lista de versículos, ferramentas, painéis)
│       ├── services/        ← acesso a dados (Supabase via REST/RPC)
│       ├── ui/              ← DaletBottomSheet (painéis de baixo para cima, com camadas)
│       ├── navigation/, registry/, types/
│       └── (pastas por domínio: exegesis/, interlinear/, morphology/,
│            hebrew-lexicon/, greek-lexicon/, notes/, cross-references/…)
└── supabase/
    ├── migrations/          ← 001 (base Strong), 002 (RPCs)
    ├── data/                ← lotes de importação do Strong (15 arquivos)
    ├── phase2-interlinear/  ← 003, 004 + lotes do interlinear + gerador Python
    ├── phase1-pt/           ← 005, 006, 007 + lotes da tradução PT
    └── cross-references/    ← 008 + 18 lotes de referências cruzadas + gerador
```

## 3. Arquitetura

- **Frontend:** React 19 + Vite + TypeScript + Tailwind. É um app web de página única com ~33 módulos/telas.
- **Dados:** o frontend fala **direto com o Supabase via REST/RPC** usando a chave anon de leitura. Não há backend próprio no caminho normal.
- **Servidor Express (`server.ts`):** só faz o proxy `/api/bible/*` (fallback quando as variáveis `VITE_*` não estão no build) e as rotas de IA (`/api/assistant/investigate`, `/api/exegesis/gemini-assist`, `/api/hermeneutics/gemini-assist`, modelo Gemini, rate limit em memória por IP). **Ele não roda no deploy atual.**
- **Deploy atual:** só-estático na Vercel, a partir do GitHub. Funciona quase tudo (leitura, Strong, interlinear, morfologia, concordância, pesquisa, Descobrir, referências cruzadas, exegese com dados reais, Caderno). Só a IA precisa do servidor Node; sem ele, responde erro limpo (503 gracioso) e nada quebra.
- **IA dentro do app (desejo de Genildo, ainda desligada):** para ligar faltam (1) o servidor rodando em produção — adaptar o Express para Vercel Functions (`api/index.ts` + `vercel.json`) ou hospedar o Node em outro lugar — e (2) um provedor/modelo gratuito escolhido (opções já levantadas: Google Gemini API free tier, Groq, OpenRouter `:free`, Cloudflare Workers AI) com a chave **só no servidor**. A IA deve responder fundamentada primeiro nos dados bíblicos do Supabase (RAG), não inventando. Muse não pode ser embutido gratuitamente no app.
- **Offline + online (arquitetura pretendida, ainda não implementada):** Supabase como fonte na nuvem e banco/cache local no aparelho, com sincronização. Hoje **não há offline de verdade**: sem rede, só funcionam os dados salvos em `localStorage` (notas, destaques, favoritos, posição de leitura, tamanho da fonte). Não há service worker, manifest/PWA, SQLite local nem login.
- **Identificadores de livro:** `book_id` são strings curtas em português (`gen`, `mat`, `mar`, `luc`, `joa`, `ato`, `rom`, `1co`, `efe`, `fil`, `tia`, `apo`…), não números. Antes de presumir um novo, confira em `dalet_books` ou no código. As referências cruzadas usam `book_order` 1–66 de `dalet_books`.

## 4. Estado atual (números verificados no servidor)

### Bases de dados no Supabase

| Base | Estado verificado |
|---|---|
| Bíblia ARC | `verses` = 31.107 versículos |
| Bíblia CVC | `verses_cvc` = 32.661 versículos |
| Strong completo | `strong_entries` = **14.197** verbetes (hebraico 8.674 + grego 5.523; 101 números gregos nunca foram atribuídos por Strong, ex.: G2717 — código válido sem verbete mostra aviso honesto) |
| Strong em português | **14.178 verbetes com `definition_pt`**, status `'ia'`, selo "traduzida por IA — não revisada"; **19 sem tradução** porque a fonte não traz definição (nada inventado). Tradução feita a partir do original de Strong (1890/1894, domínio público) com glossário. A tradução da SBB é protegida: **nunca copiar nem consultar para conferir** |
| Categoria gramatical | **13.748 verbetes** com categoria real derivada da morfologia dos tokens (ex.: H7225 = "Substantivo feminino"); 449 sem, porque não aparecem no interlinear |
| Raiz/derivação | **11.231 verbetes** com `root_code`; derivação exibida em português ("da mesma raiz que H7218") |
| Interlinear completo | `interlinear_words` = **443.061 tokens** (AT 305.507, NT 137.554), 31.069 versículos, 98,54% com Strong. Fontes: MorphHB/WLC e MorphGNT/SBLGNT. `portuguese_text`/`portuguese_order` **NULL em todos** (tradução PT por palavra ainda não existe — Fase 2b) |
| Referências cruzadas | `dalet_cross_references` = **344.799** referências (OpenBible.info, CC BY 4.0, base clássica do Treasury of Scripture Knowledge, ordenadas por votos; atribuição exibida no app). Gn 1:1 tem 61, topo João 1:1–3 |
| Livros | `dalet_books` = 66 |

Contagens de ocorrência por verbete já foram calculadas (`occurrences_count`): H1254 = 54, G3056 = 330, G3588 = 19.769, H0430 = 2.598. Concordância: "Deus" (palavra exata) = 3.880.

### Telas que funcionam com dados reais

- **Leitor bíblico** (ARC/CVC): abre em Gênesis 1 na primeira vez e depois lembra a última posição; cabeçalho compacto em 2 linhas (linha 1: título `Livro Capítulo` **inteiro e tocável** — sem corte, mesmo em nomes longos como "1 Tessalonicenses 5" — que abre o **seletor de livros em etapas e grade** (66 livros em cartões, depois capítulos, depois versículos, na camada máxima), seletor `ARC/CVC` e ajustes; linha 2: Favoritos, **Anotações**, Pesquisar no capítulo, atalho do **Descobrir**, `א` do Interlinear, `<`, `>`, Áudio e `Aa`); barra inferior compartilhada (`DaletBottomNav`) no celular/tablet. **Decisão de Genildo (12 dez 2026): sem hambúrguer (três tracinhos) na tela do texto bíblico** — ele espremia o nome do livro ("G..."); o menu completo abre pela navegação inferior/Início e pelo hambúrguer nas outras telas. Tocar no versículo abre o **Estudo do Versículo** (com botão textual "Trocar livro · ver os 66 livros" e cartão "Até onde o texto vai"); tocar no **número do versículo** abre o painel com as ocorrências dos assuntos daquele versículo em toda a Bíblia; tocar numa palavra abre o painel da palavra. Fonte padrão 18px, ajustável pelo Aa (15–24) e salva no aparelho. **Áudio do capítulo (Fase 3A):** narração gratuita versículo a versículo com a voz do aparelho, mini-player, pausa/retomada, velocidade e voz em português. **Modo de anotações (modelo Strong, pedido de Genildo em 12 dez 2026):** o ícone de anotações na tela do texto abre barra de ferramentas escura no topo (voltar, marcador com 4 cores, borracha, desfazer, anotação escrita, ajuda); tocar numa palavra destaca só ela, tocar no número destaca o versículo inteiro, destaques por palavra e por versículo persistem no aparelho (`dalet_reader_word_highlights_v1` + `dalet_reader_highlights_v1`), anotação escrita ligada ao versículo salva no aparelho e visível ao voltar — tudo sem sincronização (não há login). Painel "Até onde o texto vai": provas reais para qualquer versículo; a leitura guiada editorial existe só como **piloto não revisado** em Gn 1:1, Jo 1:1 e Ef 2:8, com selo no topo.
- **Painel da palavra** (modelo Strong): abre direto na ficha, palavra original gigante no topo com áudio por síntese de voz do aparelho, transliteração, Strong, pronúncia, categoria, raiz/derivação em português, ocorrências totais, SIGNIFICADOS em português, ocorrências com "carregar mais" e REFERÊNCIAS CRUZADAS reais no final — tudo revelado pelo scroll vertical.
- **Dicionário Strong, Léxico hebraico, Léxico grego, Morfologia, Concordância:** reais, via RPCs.
- **Bíblia interlinear:** real, versículo a versículo do banco (Gn 1:1 = 7 tokens, Jo 1:1 = 17). "Ordem em português" cai para a ordem original com aviso, porque não há tradução por palavra.
- **Descobrir/Busca:** campo "Buscar na Bíblia e no acervo", abas Para você / Esboços / Original / Estudos, 29 cartões de vitrine do original com tradução PT e ocorrências reais, busca real por palavra PT, referência ("Romanos 8:1"), código Strong, transliteração e significado PT. Esboços/Estudos têm conteúdo clássico em domínio público (12 esboços + 12 estudos resumidos/traduzidos do original livre, com crédito e selo — ver atualização do fim da tarde de 12 dez 2026 no fim deste documento; publicado no link em 12 dez 2026, fim da tarde, com aprovação de Genildo) além das notas reais do usuário.
- **Pesquisa Avançada:** real (palavra, expressão, número Strong, referência com parser em português, raízes via morfologia, referências cruzadas). Ferramenta "tema" segue sem base (0 itens, mensagem honesta).
- **Estudo & Exegese / Laboratório de Exegese:** real para qualquer versículo — texto e comparação ARC × CVC, todas as palavras no original com morfologia/categoria/significado PT/ocorrências, referências cruzadas reais, sequência morfológica. A parte de IA e o gênero/contexto editorial mostram estado honesto onde não há base.
- **Caderno de Estudos:** real, salvo em `localStorage` no aparelho (criar/editar/buscar/excluir, referência com parser PT, "Abrir no Leitor"). Sem sincronização na nuvem (precisa de login).
- **Referências Cruzadas (módulo):** real via RPC. A base não classifica a natureza da ligação (citação/alusão/tipologia), então tudo sai como relação temática com justificativa explícita — não inventar classificação.
- **Tela inicial (redesenhada em 12 dez 2026, pedido de Genildo a partir dos prints do Strong):** colorida, com imagens e seções reveladas pelo scroll, só com dados reais — saudação + busca que abre o Descobrir com o termo; "Continue lendo" com a posição real salva; Palavra de hoje (versículo real ARC do Supabase, determinístico pelo dia do ano, abre no Leitor); atalhos coloridos (Bíblia, Interlinear, Strong, Descobrir, Pesquisa, Caderno, Ouvir, Morfologia); cartões do original da vitrine real do Descobrir; **quiz bíblico em português brasileiro em 3 níveis escolhidos pelo usuário** (baixo/crianças, médio/adolescentes e jovens, avançado/adultos e estudantes — pedido de Genildo em 12 dez 2026, substituindo o quiz do original): rodadas de 10 perguntas sorteadas sem repetir na rodada, alternativas embaralhadas, placar, feedback imediato com referência e botão "Abrir no Leitor"; perguntas geradas das bases reais (completar/identificar versículo com texto ARC do Supabase, catálogo dos 66 livros, fatos bíblicos curados sempre com referência comprobatória; no avançado também significado no original em português da base Strong PT com selo "PT · IA", contagens reais de ocorrências e referências cruzadas reais com atribuição OpenBible); sem fingir IA escolhendo idade — quem escolhe o nível é o usuário (`src/dalet/services/quizService.ts` + `src/dalet/components/QuizBiblico.tsx`; reformulado e **publicado no link em 12 dez 2026 à tarde**, com aprovação de Genildo); "Sua semana" a partir do histórico real de leitura do aparelho (sem fingir sequência); Descobrir com arte clássica em domínio público via Wikimedia Commons e crédito visível em cada cartão (Michelangelo, Rembrandt, Doré, Caravaggio, Carl Bloch — se a imagem não carregar, o gradiente sustenta o cartão); "Retome de onde parou" com marcações/notas/favoritos reais do aparelho. Comunidade, Cursos e Harpa aparecem como **"Em preparação"**, sem conteúdo fingido.

### O que ainda é demonstração ou estado honesto (não fingir que está pronto)

- **Comentários bíblicos** (módulo e aba do painel do Leitor): sem base; RPC `dalet_commentary_library_search` não existe. Exceção inicial: a folha Descobrir ganhou seção "Comentário" com 22 seções do Matthew Henry condensado (domínio público, resumo/tradução nossa, crédito e selo na tela — ver atualização do fim da tarde de 12 dez 2026 no fim deste documento; publicada em 12 dez 2026, commit `7c3595fb`; depois ampliada para acordeão de vários autores — ver fim do documento).
- **História/Cronologia, Arqueologia, Personagens, Calendário, Civilizações, Genealogias, Tabernáculo, Simbolismo:** módulos existem, RPCs não; caem para dados demonstrativos embutidos ou estado honesto. **Atlas/Mapas:** reconstruído sobre imagem de satélite com rotas reais (ver atualização de 13 dez 2026 no fim deste documento; local, aguardando aprovação para publicar).
- **Sintaxe:** sem treebank (MorphHB/MorphGNT não trazem); a RPC `dalet_syntax_analyze` não foi criada de propósito.
- **NOTAS do painel da palavra, tema na Pesquisa Avançada, estudos/aulas/esboços/perguntas/raio-X prontos:** não existem; conteúdo editorial é trabalho de pessoas (Fase 4 do roteiro).
- **IA do app:** desligada (ver seção 3).
- **Offline, login, sincronização, app de loja:** não existem (ver seção 7).
- Detalhes menores conhecidos: mapeamento palavra clicada → Strong é aproximação por posição + glossário (exato só com a Fase 2b); 121 definições de Strong vieram truncadas da fonte e foram traduzidas como estão; busca por expressão é substring ("amor" casa "amorreu").

## 5. Como trabalhar no projeto

### 5.1 Rodar local

```bash
npm install        # puro, sem --legacy-peer-deps (esbuild ^0.28.0, ver CORRECAO-NPM-INSTALL.md)
npm run dev        # tsx server.ts — Vite em middleware + /api no mesmo processo
npm run lint       # tsc --noEmit (tem que dar 0 erros)
npm run build      # vite build → dist/
```

Variáveis locais em `.env.local` (nunca commitar): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` e, para o servidor, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `GEMINI_API_KEY` (opcional). O `server.ts` carrega `.env.local` antes de `.env`. Sem as `VITE_*`, a leitura quebra no deploy estático — elas são embutidas no JavaScript **na hora do build**.

### 5.2 Publicar no link

Fluxo estabelecido e aprovado por Genildo (ele aprova cada publicação):

1. Conferir o código: `npm run lint` (0 erros) e `npm run build` OK.
2. Push dos arquivos alterados/novos para o GitHub (`main`). **Não** subir `node_modules/`, `dist/`, `.env`, chaves nem os lotes grandes de dados (seção 5.3). **Regra de tamanho de arquivo (12 dez 2026):** o push pelo conector do GitHub tem limite de ~128 KB por chamada (payload JSON), então **nenhum arquivo do código deve passar de ~90 KB** — se uma tela crescer além disso, extraia componentes/hooks para arquivos novos antes de publicar. Foi o que aconteceu com o Leitor: `LeituraBiblicaModule.tsx` chegou a ~145 KB e foi dividido, sem mudar comportamento, em `src/dalet/components/reader/` (`ReaderWebSidebar`, `ReaderChapterHeader`, `ReaderAnnotationBar`, `ReaderVerseList`, `ReaderToolsRail`, `ReaderSheets` e `readerShared.ts`); o módulo principal ficou com ~61 KB (estado e lógica) e o maior arquivo novo tem ~35 KB.
3. Deploy na Vercel a partir do Git (projeto `dalet-estudos`). As variáveis `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` já estão configuradas para production + preview; se um dia mudarem, é preciso rebuild.
4. Aguardar o deploy ficar READY e **verificar ao vivo** antes de reportar: página responde, e a funcionalidade alterada funciona (ex.: Gn 1:1, H1254, busca). Declarar a largura de tela verificada — o teste de toque no celular de verdade é feito por Genildo no aparelho dele.

### 5.3 Importar dados no Supabase (disciplina que funcionou)

1. Prepare a migration SQL **idempotente** (rodar duas vezes não quebra nem duplica) e os lotes de dados em arquivos pequenos o bastante para o SQL Editor no celular. Lotes de ~550–600 KB / 20.000 linhas simples funcionaram; tokens do interlinear precisaram de arquivos de 2.000 linhas. Um lote grande demais pode mostrar "Success" no celular **sem importar nada** — já aconteceu.
2. Entregue **um arquivo por vez** para Genildo rodar no SQL Editor, dizendo a contagem total esperada depois dele.
3. **Verifique a contagem e a fronteira no servidor** (leitura via anon: `GET /rest/v1/<tabela>?select=...` com `Prefer: count=exact`, lendo `Content-Range`; RPCs via `POST /rest/v1/rpc/<nome>`) antes de entregar o próximo. Nunca confie só no "Ok"/"Success" do celular.
4. Migrations já aplicadas, em ordem: `001` base Strong, `002` RPCs, `003` interlinear, `004` correção de desempenho da morfologia, `005` status da tradução PT, `006` exibição PT nas RPCs, `007` categoria/raiz/derivação, `008` referências cruzadas. A próxima é a `009`.

**O que NÃO está no GitHub:** os lotes grandes de dados — interlinear (~160 MB nos 45 lotes originais; a pasta local `supabase/phase2-interlinear/data/` é ainda maior com os arquivos divididos), e por tamanho também ficaram fora outros lotes e o `package-lock.json` regenerado. Para regenerar: `supabase/phase2-interlinear/import_interlinear.py` (interlinear, a partir de MorphHB/MorphGNT), `supabase/cross-references/generate_cross_references.py` (OpenBible.info), `supabase/import_strong.mjs` (Strong), geradores em `supabase/phase1-pt/`. Os dados já estão no Supabase; os lotes só são necessários para recriar o banco do zero — nesse caso, suba-os via Release do GitHub ou Git LFS, não no repositório comum.

### 5.4 Relatórios (leia o da etapa antes de mexer nela)

Na raiz: `ANALISE-DALET.md` (análise inicial), `TESTE-APP.md`, `ROADMAP-STRONG.md`, `DEPLOY.md`, `FASE1-PT-PLANO.md`, `DESCOBRIR-BUSCA.md`, `ESTUDO-EXEGESE.md`, `REVISAO-PAINEL-PALAVRA.md`, `PESQUISA-AVANCADA.md`, `CADERNO-ESTUDOS.md`, `LIGACAO-INTERLINEAR.md`, `AJUSTE-BASE-NOVA.md`, `CORRECAO-NPM-INSTALL.md`, `AUDIO-CAPITULO-FASE3A.md`, `LEITOR-NAVEGACAO-LIMPA.md`, `LEITOR-ANOTACOES.md`, `FASE4-COMENTARIO-MATTHEW-HENRY.md` (licença verificada e plano do piloto, já executado e publicado — ver fim do documento) e os `LEITOR-*.md` (destaque/compartilhar, seletor de livros, palavra clicada, modelo Strong, topo limpo, abertura, etapas, grade/fonte 18). Em `supabase/`: `README_SUPABASE_STRONG.md`, `RESUMO_STRONG.md`, `phase2-interlinear/README_FASE2.md`, `phase1-pt/README_FASE1_PT.md`, `cross-references/README_REFERENCIAS_CRUZADAS.md`. Validadores locais (PGlite) acompanham cada base: `validate_*.mjs`.

## 6. Decisões e regras combinadas com Genildo

Estas regras vieram de testes reais dele no celular. Não as desfaça sem ele pedir:

1. **Telas firmes:** nenhuma rolagem horizontal no celular, em nenhuma tela. Conteúdo quebra linha e cabe na largura.
2. **Painéis abrem de baixo para cima** (bottom sheet), por cima de tudo quando preciso (camadas do `DaletBottomSheet`: `sheet` z-50, `top` z-80, `max` z-100, com portal no body). O seletor de livros fica na camada máxima.
3. **Seletor de livros em etapas e grade:** tocar no título do livro abre os 66 livros em grade de cartões (como capítulos/versículos), depois capítulos, depois versículos. Áreas de toque grandes (≥48px).
4. **Fontes grandes e legíveis**, com padrão de leitura **18px ajustável pelo usuário** (Aa) e salvo no aparelho. A palavra original no painel é gigante; o português, menor acima dela.
5. **Nenhum item sem resposta:** nada de "não categorizado" quando o dado existe; e onde o dado não existe, dizer isso honestamente em vez de inventar.
6. **Tudo da palavra na tela, revelado pelo scroll:** ao abrir o painel, a palavra original gigante já está visível no topo; descendo vêm significados, ocorrências e referências cruzadas no final, sem nada cortado nem escondido.
7. **Topo do Leitor limpo, com anotações acessíveis:** o Leitor abre limpo, só com o texto — nenhum versículo vem pré-selecionado mostrando propriedades/barra de ações (nem o da última posição salva, nem o primeiro do capítulo ao carregar); propriedades do versículo só aparecem ao tocar no versículo/número, e tocar numa palavra abre o original dela, sem propriedades do versículo. Chegar a um versículo por busca/ocorrência/Descobrir/seletor só destaca e rola até ele (`focusedVerseNumber`, separado da seleção). Nada duplicado na barra fixa. Decisão de Genildo (12 dez 2026, modelo Strong): estrela e ícone de anotações ficam acessíveis na tela do texto — o ícone de anotações abre o modo de anotações (marcador/borracha/desfazer/nota escrita).
8. **Nada de conteúdo inventado como pronto:** estudos, comentários, notas e classificações só entram com base real e fonte/licença verificadas; demonstração tem que estar rotulada como demonstração.
9. **Tradução da SBB nunca copiar nem consultar** para conferir tradução. Fontes usadas são domínio público ou licença aberta, com atribuição quando exigida (ex.: OpenBible.info CC BY 4.0).
10. **Segurança:** chaves secretas nunca no chat, no código ou em relatórios; escrita no banco só via SQL rodado por Genildo; IA só com chave no servidor.
11. **O app final mantém todas as telas** das fotos do Google AI Studio (Início, Bíblia, Curso, Esboços, Estudos, Eu; menu lateral completo; painel Estudo do Versículo). A prévia de 4 abas feita no caminho não é o app final.
12. **Publicação com aprovação:** propor a mudança, Genildo aprova, publica e verifica ao vivo antes de reportar.
13. **Nada de bastidor na tela (12 dez 2026):** elemento interno de sistema/desenvolvimento não aparece para o usuário — saiu o botão "Painel contextual" do topo (o painel de detalhes continua abrindo ao selecionar uma ferramenta), o menu não tem mais "Sistema Visual"/"Ambiente & sistema"/"Arquitetura modular" e os textos visíveis não citam Supabase, RPC nem "micronúcleo". Selos de honestidade ("PT · IA", "Piloto editorial · não revisado", "Em preparação") ficam.

## 7. Roteiro do que falta (na ordem; detalhe em ROADMAP-STRONG.md)

Já concluídos do roteiro original: **Fase 1** (verbetes em português — falta a parte por palavra e a revisão humana), **Fase 2** (tela Descobrir/Busca), **Fase 3A** (áudio do capítulo com síntese de voz do aparelho), **referências cruzadas** (que estavam na Fase 7) e o **modo de anotações do Leitor** (modelo Strong). Áudio gravado por voz humana (Fase 3B) é opcional e só entra se Genildo decidir licenciar/contratar. Próximos passos, na ordem combinada:

1. **Conteúdo editorial (Fase 4)** — próximo passo único do roteiro. Licença já verificada em 12 dez 2026 (ver `FASE4-COMENTARIO-MATTHEW-HENRY.md`, ainda só local): a tradução em português do Matthew Henry é da CPAD, com direitos reservados — **não copiar nem consultar**, mesma regra da SBB; o original em inglês é domínio público e a edição condensada (66 livros, 3.571 seções) é o tamanho certo para começar, com tradução própria do Dalet e selo "PT · IA — não revisado". O piloto foi executado e publicado em 12 dez 2026 à tarde, a pedido de Genildo, na folha Descobrir (22 seções do Henry) e ampliado no mesmo dia para acordeão com JFB, Barnes, Wesley e Spurgeon (46 seções) — ver atualizações no fim deste documento. O que falta decidir é o ritmo de crescimento: traduzir/resumir as 3.571 seções em lotes por livro, trazer a próxima leva de autores (Clarke, Gill, Calvino, Mackintosh) e ligar o painel Comentários do Leitor. Depois: estudos/aulas/esboços/perguntas/raio-X próprios com formato fixo, autor e revisão. É a fase mais longa e depende de pessoas, não de código.
2. **Offline completo (Fase 5):** banco local SQLite com Bíblia + Strong + interlinear baixáveis por livro/testamento, service worker na web (offline parcial), sincronização de notas/favoritos/destaques com login (decidir: e-mail/senha ou social; Supabase Auth é o caminho natural).
3. **Play Store (Fase 6):** empacotar com Capacitor (o código já é Vite/React), conta de desenvolvedor Google Play (US$ 25, pagamento único), ícone, política de privacidade, classificação etária, build assinado. Android primeiro; iOS depois, se quiser.
4. **IA ligada (Fase 7):** servidor em produção + provedor gratuito escolhido + chave só no servidor, respostas fundamentadas nos dados do Supabase (ver seção 3).
5. **Tradução palavra por palavra (Fase 2b):** preencher `portuguese_text`/`portuguese_order` nos 443.061 tokens — destrava alinhamento exato palavra PT → Strong e "Ordem em português" no interlinear. Não existe fonte aberta pronta; é trabalho de tradução/alinhamento com revisão.
6. **Revisão humana da tradução dos verbetes:** amostra dos mais frequentes primeiro; quem revisa ainda não foi definido. Sem revisor, tudo fica com o selo "traduzida por IA — não revisada".
7. **Bases restantes:** atlas/mapas, arqueologia, personagens, cronologia, calendário, civilizações, genealogias, tabernáculo, simbolismo, sintaxe (exige treebank), comparação com mais traduções (cada uma com sua licença), tema na Pesquisa Avançada. Cada uma com fonte aberta verificada e importação na disciplina da seção 5.3 — ou esconder o módulo até ter base.

## 8. Como retomar (instruções para a próxima IA/desenvolvedor)

1. **Leia, nesta ordem:** este documento, `ROADMAP-STRONG.md` (lembrando o aviso da seção 2) e o relatório da área em que for mexer.
2. **Verifique o estado antes de mexer:** abra https://dalet-estudos.vercel.app/ e confira Leitor (Gn 1:1 e áudio do capítulo), Dicionário (H1254 em português), Descobrir e um painel de palavra com referências cruzadas. Confira as contagens no Supabase via leitura anon (seção 4) — `strong_entries` 14.197, `interlinear_words` 443.061, `dalet_cross_references` 344.799. Se algo divergir, investigue antes de construir em cima.
3. **Rode local:** `npm install`, crie `.env.local` com as variáveis `VITE_*` (seção 5.1), `npm run lint` tem que dar 0 erros e `npm run build` tem que passar antes de qualquer mudança sua.
4. **Trabalhe em passos pequenos com Genildo:** proponha, ele aprova, você publica e verifica ao vivo (seção 5.2). Importação de dados: um SQL por vez, com contagem esperada e verificação no servidor (seção 5.3).
5. **Respeite as regras da seção 6** — principalmente telas firmes, painéis de baixo para cima, fontes legíveis, nada inventado e nenhuma chave secreta no chat/código.
6. **Atualize este documento** a cada etapa concluída (números, estado das telas, próximo passo) e escreva o relatório da etapa na raiz, no padrão dos existentes. É assim que o próximo — humano ou IA — pega o trabalho do ponto exato.

**Ponto exato onde o trabalho parou (12 dez 2026, madrugada):** tudo o que segue já está **publicado no link** com aprovação de Genildo e verificação no navegador (tela de computador; o teste de toque no celular é dele): o Google AI Studio fez a Fase 3A (áudio do capítulo), a navegação inferior e o painel "Até onde o texto vai" e publicou no GitHub (commit `2dabc2b`); Muse analisou esse commit, corrigiu as regressões (prints removidos de `public/`, menu completo e atalho Descobrir de volta em todas as telas, botão textual "Trocar livro · ver os 66 livros", selo de piloto editorial), implementou o **modo de anotações do Leitor no modelo Strong** (ver seção 4 e `LEITOR-ANOTACOES.md`), tirou os três tracinhos da tela do texto bíblico deixando o nome do livro inteiro como seletor, redesenhou a **tela inicial colorida com imagens** (seção 4) e fez a **limpeza de bastidores** (regra 13 da seção 6: sem "Contexto do Ambiente", sem seção "Sistema", sem termos internos nas telas). Decisões pendentes de Genildo (perguntas feitas em 12 dez 2026 de manhã, ainda sem resposta — não publicar sem ele responder): (a) nas telas de IA ainda aparece o nome "Gemini" — trocar por só "IA" se ele quiser, junto com esta correção do CONTINUIDADE numa publicação só (mapa pronto em `PENDENTE-GEMINI-CONTINUIDADE.md`, arquivo só local); (b) aprovar o piloto do Matthew Henry condensado (Gn 1, Sl 23, Jo 1) da Fase 4, com a licença já verificada (tradução CPAD protegida, nunca consultar; original em inglês em domínio público — ver `FASE4-COMENTARIO-MATTHEW-HENRY.md`, também só local e para ir no mesmo push).

**Atualização (12 dez 2026, tarde — publicado no link com aprovação de Genildo):** quiz bíblico em português com 3 níveis publicado no link. Também publicado no link, na mesma tarde: (1) nenhum painel abre de lado no celular — "Detalhes" (ContextualPanel) e o menu completo viraram bottom sheet de baixo para cima (coluna lateral só em desktop xl+; SidebarNav morto removido); (2) tocar num cartão do Descobrir da home abre a folha **Descobrir** da passagem (PassageDiscoverSheet + passageDiscoverService + ficha dos 66 livros em `src/dalet/data/bookIntroductions.ts`): texto ARC, sobre o livro (autor tradicional, época aproximada, tema, contexto), palavras-chave do capítulo contadas no interlinear com significado Strong PT (selo PT · IA) e passagens relacionadas reais (OpenBible CC BY), com botão "Abrir no Leitor"; (3) o painel vazio "Passagem X aberta a partir de... / Limpar seleção" não aparece mais — seleções que só abrem passagem/verbete em outra tela não abrem painel. Validado: tsc 0 erros, build OK, palavras-chave conferidas na base real (Jo 1: 824 tokens, G3004 30×; Gn 1: 427 tokens, H0430 32×).

**Atualização (12 dez 2026, tarde — publicado no link com aprovação de Genildo):** **Palavra de hoje compartilhável**, no espírito dos prints do Strong que Genildo mandou, com conteúdo nosso: cartão na tela inicial (tema do dia + frase própria + referência + imagem) abre tela escura com cartão vertical 9:16 (tema, frase forte com destaque, versículo real ARC da base, imagem de arte clássica/paisagem em domínio público via Wikimedia com crédito — 13 imagens conferidas carregando — e assinatura "Dalet Estudos"). Botão **"Compartilhar story"** gera a imagem em canvas 1080×1920 e compartilha de verdade: `navigator.share` com arquivo quando o aparelho suporta; senão baixa a imagem e copia o texto, com aviso honesto. Conteúdo determinístico pelo dia do ano, igual para todos: lista curada própria de **31 temas/frases** em `src/dalet/data/dailyWord.ts` (sem copiar textos/imagens do Strong), versículo buscado no Supabase. Arquivos: novo `src/dalet/components/DailyWordStory.tsx`, novo `src/dalet/data/dailyWord.ts`, `InicioModule.tsx` ligado (saiu a lista antiga de 14 referências). Validado: tsc 0 erros, build OK; publicado no link em 12 dez 2026 à tarde com aprovação de Genildo. Falta a conferência dele no celular (abrir o story, compartilhar/baixar a imagem).

**Atualização (12 dez 2026, tarde — publicado no link com aprovação de Genildo):** **cartões da tela inicial mais ilustrativos**, a pedido de Genildo: imagem de fundo de domínio público (Wikimedia Commons, URLs conferidas carregando HTTP 200) relacionada ao assunto de cada cartão, com crédito discreto no próprio cartão, véu de legibilidade e gradiente/cor sustentando se a imagem falhar (`onError`). Ganharam imagem: saudação/busca (Friedrich, O Caminhante), Continue lendo (Rembrandt, O Filho Pródigo), Descobrir (Bruegel, A Torre de Babel), os 8 atalhos (Criação de Adão, Códice Sinaítico, Babel, Caminhante, Vocação de Mateus, São Jerônimo Escrevendo, Sermão do Monte, Lei no Sinai), cartões do original (hebraico: Lei no Sinai; grego: Sermão do Monte, véu forte para a palavra gigante continuar legível), níveis do quiz (baixo: Davi e Golias; médio: Cristo na Tempestade; avançado: Códice Sinaítico), Sua semana e Retome de onde parou (imagem suave sob cartão claro: Monet, Jerônimo, Sermão, Davi) e Em preparação (Sermão do Monte, Vocação de Mateus, Melozzo da Forlì, Anjo Músico na Harpa). Palavra de hoje e Descobrir com arte já tinham imagem. Imagens reaproveitadas do acervo do projeto sempre que combinavam; novas conferidas: Babel, Códice Sinaítico, São Jerônimo Escrevendo e Anjo Músico. Arquivos: `InicioModule.tsx`, `QuizBiblico.tsx`. Validado: tsc 0 erros, build OK; publicado no link em 12 dez 2026 à tarde com aprovação de Genildo. Falta a conferência dele no celular (legibilidade, créditos, sem rolagem horizontal).

**Atualização (12 dez 2026, tarde — publicado no link com aprovação de Genildo):** **subtítulos de seção no Leitor**, a pedido de Genildo (o texto não tinha subtítulos, ex.: "A criação dos céus e da terra e de tudo o que neles há" em Gn 1). Fonte: títulos de seção da **Almeida Revista e Corrigida de 1911** (domínio público; transcrição do Project Gutenberg, eBook #62383), com a ortografia atualizada e nomes bíblicos na forma usual — nenhum subtítulo de tradução protegida foi copiado ou consultado. **1.921 subtítulos nos 66 livros** (Salmos 149, um por salmo exceto o 137; Lucas 121; Gênesis 104; Êxodo 103; Mateus 98), cada um antes do versículo onde a seção começa, em ARC e CVC, com rodapé honesto no capítulo ("Subtítulos de seção: Almeida 1911 (domínio público), com a ortografia atualizada. Não fazem parte do texto bíblico."). Dados em um JSON por livro (`src/dalet/data/sectionHeadings/`, 368 KB no total), carregados sob demanda via `sectionHeadingsService.ts` — não foi para o Supabase (dado estático, funciona offline, Genildo não precisa rodar SQL). Gerador em `supabase/section-headings/generate_section_headings.py`; relatório em `LEITOR-SUBTITULOS.md`. Amostras: Gn 1:1/1:24, Sl 23:1, Jo 1:1/1:15/1:35, Rm 8:1/8:18/8:31. Validado: tsc 0 erros, build OK (chunk por livro); publicado no link em 12 dez 2026 à tarde com aprovação de Genildo. Falta a conferência dele no celular.

**Fechamento da tarde de 12 dez 2026:** as cinco entregas acima (quiz em português em 3 níveis, Descobrir de verdade com painéis só de baixo para cima, Palavra de hoje compartilhável, cartões da tela inicial ilustrados e subtítulos de seção nos 66 livros) foram **aprovadas por Genildo uma a uma e publicadas no link** na mesma tarde; o que falta é a conferência de toque dele no celular. Continuam pendentes, sem resposta e sem consentimento presumido: (a) trocar o nome visível "Gemini" por só "IA" nas telas de IA (mapa em `PENDENTE-GEMINI-CONTINUIDADE.md`, só local); (b) o piloto do Matthew Henry foi executado e publicado no fim da tarde (ver atualizações abaixo); resta decidir o ritmo de crescimento da Fase 4. Esta correção de registro do CONTINUIDADE é local e deve ir no próximo push que Genildo aprovar, sem pedir uma aprovação separada só para ela.

**Atualização (12 dez 2026, fim da tarde — aprovada e publicada, commit `7c3595fb`, deploy `dpl_AHZZQqN38ss9S5yULQpJyGfCrhUn` READY):** **seção "Comentário" na folha Descobrir**, a pedido de Genildo (sentiu falta de um comentário sobre o assunto/passagem na descoberta, com base em comentaristas conhecidos e crédito do livro logo abaixo). Fonte: **Matthew Henry (1662–1714), comentário condensado** (*Concise Commentary on the Bible*), original em inglês em **domínio público**, conferido no texto integral do Internet Archive (declarado domínio público no próprio arquivo). Cada texto é **resumo/tradução nossa a partir desse original livre**, com crédito na tela ("Matthew Henry (1662–1714) · Comentário condensado da Bíblia · original em inglês em domínio público") e selo honesto ("Resumo/tradução nossa a partir do original · não revisado"). A tradução brasileira da CPAD **não foi copiada nem consultada** (mesma regra da SBB). Cobertura inicial: **22 seções** em `src/dalet/data/classicCommentary.ts` — Gênesis 1 inteiro (8 seções), Salmo 23, João 1 (1:1–5, 6–14, 15–18), os cartões do Descobrir da home (Lc 15:11–16/17–24/25–32, Êx 20:1–2/3–11, Mt 9:9, Mc 4:35–41, 1Sm 17:40–47, Mt 5:3–12) e Rm 8:28–31; a seção aparece na folha Descobrir entre "Sobre o livro" e as palavras-chave. Passagem sem cobertura mostra estado honesto ("comentário em preparação para esta passagem"), nunca texto inventado. Caminho para os 66 livros: traduzir/resumir as 3.571 seções do condensado em lotes por livro (mesmo método dos verbetes Strong), importar no Supabase na disciplina de sempre e ligar também o painel Comentários do Leitor — decisão/ritmo de Genildo. O módulo/aba Comentários do Leitor continua sem base (RPC inexistente). Validado localmente: tsc 0 erros, build OK.


**Atualização (12 dez 2026, fim da tarde — acordeão de comentaristas, aprovado e publicado no link):** a pedido de Genildo, a seção "Comentário" da folha Descobrir virou **acordeão de vários comentaristas em domínio público**: Matthew Henry aberto primeiro, os outros autores fechados só com nome/anos/obra; tocar num autor fecha o aberto e abre o dele (um aberto por vez, alvo de toque de 52px, `aria-expanded`). Entraram, além das 22 seções do Henry: **Jamieson, Fausset e Brown** (1871, 10 seções — mesmas passagens; edição eletrônica CCEL declarada domínio público), **Albert Barnes** (1798–1870, 7 seções — Salmo 23 + passagens do NT; Barnes escreveu o NT inteiro e, no AT, só Jó/Salmos/Isaías/Daniel, por isso ele **não** entra em Gn 1/Êx 20/1Sm 17, onde o texto da coleção completa é de outros autores), **John Wesley** (1703–1791, 6 seções do NT, conferidas no CCEL) e **Charles H. Spurgeon** (1834–1892, Salmo 23, *O Tesouro de Davi*, conferido no Spurgeon Archive). Total: **46 seções** em `src/dalet/data/classicCommentary.ts` (estrutura por autor: `CLASSIC_COMMENTARY_AUTHORS` + `classicCommentariesFor`), acordeão em `PassageDiscoverSheet.tsx`. Cada texto é resumo/tradução nossa do original livre, com crédito do autor/obra e selo "não revisado" na tela; nenhuma tradução protegida foi copiada ou consultada. Passagem sem nenhum autor mostra o estado honesto; autor sem cobertura na passagem simplesmente não aparece. **Relação completa de comentaristas em domínio público** (conferidos × candidatos futuros, com obra, cobertura, idioma e fonte livre): `COMENTARISTAS-DOMINIO-PUBLICO.md` na raiz — primeira leva sugerida para crescer: Clarke, Gill, Keil & Delitzsch (AT), Calvino (só tradução inglesa antiga), Mackintosh (Pentateuco, citado por Genildo); método em lotes por livro + Supabase, como nos verbetes Strong. Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK. **Publicado no link em 12 dez 2026 (fim da tarde) com aprovação de Genildo**; falta a conferência de toque no celular dele: Henry aberto, tocar troca o aberto, crédito/selo em cada autor.

**Atualização (12 dez 2026, fim da tarde — cor dos subtítulos, aprovada e publicada no link):** a pedido de Genildo, os subtítulos de seção no Leitor ganharam cor própria da paleta para diferenciar claramente o subtítulo (editorial) do texto bíblico: novo token `--dalet-wine` em `dalet-theme.css` — **vinho/bordô #7A2434** no tema claro (contraste 9,0:1 sobre o marfim) e **vinho claro #E8A3AD** no tema escuro (8,8:1 sobre o fundo), aplicado no `h3` do subtítulo em `LeituraBiblicaModule.tsx`, mantendo fonte serifada semibold, tamanho (um ponto menor que o texto, acompanha o Aa, mínimo 15px) e espaçamento. Antes era verde-oliva escuro, quase igual à tinta do texto. A nota de rodapé sobre a fonte dos subtítulos continua discreta em cinza. Validado: `npx tsc --noEmit` 0 erros, `npm run build` OK. **Publicado no link em 12 dez 2026 (fim da tarde) com aprovação de Genildo**; falta a conferência dele nos dois temas no celular.

**Atualização (12 dez 2026, fim da tarde — abas Esboços e Estudos do Descobrir com conteúdo clássico, aprovadas e publicadas no link):** a pedido de Genildo (print da tela Descobrir: abas Para você / Esboços / Original / Estudos, com Esboços e Estudos vazios), as duas abas ganharam conteúdo real de **domínio público**, resumido/traduzido do original em inglês, com crédito do autor/obra e selo honesto ("resumo/tradução nossa a partir do original em domínio público · não revisado") — nenhuma tradução protegida copiada ou consultada. Dados em `src/dalet/data/classicSermonsStudies.ts` (estrutura por item: autor, obra, texto-base, introdução, pontos, conclusão, referências de apoio), cartões + folha de baixo para cima (`DaletBottomSheet`) em `BuscaDescobrirModule.tsx`, com botão "Abrir [referência] no Leitor". **Esboços (12):** Wesley (O novo nascimento Jo 3:7; O quase cristão At 26:28; Salvação pela fé Ef 2:8 — *Sermons on Several Occasions*, 141 sermões, CCEL domínio público), Spurgeon (Cristo imutável Hb 13:8; Ganhar almas Pv 11:30; Salvação inteiramente pela graça 2Tm 1:9; A viúva importuna Lc 18:1; Coração aberto Jo 1:12 — *Metropolitan Tabernacle Pulpit*, texto integral no Internet Archive), Moody (Pedras removidas Jo 11:39; Que farei para me salvar? At 16:31 — sermões no Internet Archive), Finney (Oração que prevalece Tg 5:16; Crescimento na graça 2Pe 3:18 — *Lectures on Revivals*, 1835, CCEL/Internet Archive). Abaixo dos clássicos, seção "Seus esboços" mantém as notas reais do Caderno identificadas como esboço/sermão/pregação/mensagem, senão estado honesto. **Estudos (12):** Torrey, *What the Bible Teaches* (1898, Internet Archive domínio público) — Deus é Espírito (Jo 4:24), Justificação (Rm 5:1), Novo nascimento (Jo 3:3), em proposições; Andrew Murray — *Abide in Christ* (Jo 15:4) e *With Christ in the School of Prayer* lição XXI (Jo 15:7), CCEL; Spurgeon, *Morning and Evening* (1865–1868, 732 leituras, CCEL declara domínio público) — descanso prometido (Js 5:12); Moody, *Short Talks* (1900) — bênção do perdão (Sl 32:1) e os sete "andares" de Efésios; estudos temáticos com base em Nave, *Topical Bible* (1896, >20 mil temas, "Public Domain — Copy Freely") — a fé (Hb 11:1) — e Easton, dicionário bíblico (1897, idem) — a oração (Fp 4:6); Finney, o que é um avivamento (Sl 85:6); Wesley, os meios da graça (Ml 3:7). **Para você:** ganhou cartão "Esboço/Estudo clássico do dia" (determinístico pelo dia do ano, alterna entre os 24 itens). **Original:** mantido como estava. Aulas/perguntas/raio-X continuam honestamente "em preparação" no rodapé da aba Estudos. Caminho para crescer: os acervos livres são enormes (Spurgeon ~3.500 sermões publicados; Wesley 141; Moody/Finney coletâneas inteiras; Torrey 54 capítulos; Murray dezenas de livros; Nave >20 mil temas; Easton ~4 mil verbetes) — crescer em lotes por autor/tema no mesmo arquivo, depois migrar para o Supabase na disciplina de sempre quando o volume pedir. Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK. **Publicado no link em 12 dez 2026 (fim da tarde) com aprovação de Genildo**; falta a conferência de toque no celular dele: abas Esboços/Estudos com cartões, folha subindo de baixo para cima, crédito/selo e botão para o Leitor.

**Correção aprovada e publicada no link (12 dez 2026, fim da tarde):** Leitor abre limpo, só com o texto — removida a pré-seleção do versículo (posição salva e primeiro versículo do capítulo ao carregar mostravam anel + micro-barra de propriedades ao entrar). Seleção com propriedades só nasce do toque no versículo/número; palavra clicada abre o original sem propriedades do versículo; chegada por busca/ocorrência/Descobrir/seletor/favoritos só destaca e rola até o versículo (`focusedVerseNumber` em `LeituraBiblicaModule.tsx`), sem abrir painel. Modo de anotações, seleção de texto e "ir para versículo" também não selecionam mais. Validado localmente: tsc 0 erros, build OK. **Publicado no link em 12 dez 2026 (fim da tarde) com aprovação de Genildo**; falta a conferência de toque no celular dele.

**Fechamento do fim da tarde de 12 dez 2026:** as quatro entregas acima (acordeão de comentaristas em domínio público, subtítulos em vinho/bordô, abas Esboços e Estudos com 24 itens clássicos e Leitor abrindo limpo) foram **aprovadas por Genildo uma a uma ("Sim, pode publicar no link") e publicadas no link** na mesma tarde; o que falta é a conferência de toque dele no celular. O piloto do Matthew Henry, que estava pendente de manhã, foi executado, publicado e ampliado para o acordeão — não é mais decisão pendente; resta decidir o ritmo de crescimento da Fase 4. Continua pendente, sem resposta e sem consentimento presumido, só a troca do nome visível "Gemini" por "IA" nas telas de IA (mapa em `PENDENTE-GEMINI-CONTINUIDADE.md`, só local). Genildo pediu e recebeu um prompt pronto (`PROMPT-AI-STUDIO.md`) para levar ao Google AI Studio, mandando puxar a main atual do GitHub, conferir números e telas e apresentar o plano do próximo passo antes de implementar. No início da noite de 12 dez 2026 ele pediu e recebeu, também em cartão copiável, uma segunda versão do prompt, feita para uma conversa começando do zero no AI Studio: conectar-se ao GitHub e ao Supabase (só em leitura), abrir o link para conhecer todas as telas como estão hoje, ler este documento, conferir os números e responder com o resumo do que entendeu antes de implementar qualquer coisa. Esta correção de registro do CONTINUIDADE é local e deve ir no próximo push que Genildo aprovar, sem pedir aprovação separada só para ela.

**Atualização (12 dez 2026, noite — Leitor na versão web, LOCAL, aguardando aprovação de Genildo para publicar):** a pedido de Genildo (prints do bibliastrong.com em João 3 no computador: "quero a tela de texto bíblico da aplicação na versão web dessa forma"), o Leitor ganhou arranjo próprio de computador (só `lg:`/1024px+; o celular fica exatamente como estava — navegação inferior, painéis de baixo para cima, sem rolagem horizontal, fonte 18, Leitor limpo, sem hambúrguer no texto, nome inteiro). Inspiração só no ARRANJO da tela: nada do Strong foi copiado (nem textos, subtítulos, imagens ou marca); identidade e bases são do Dalet (marfim/oliva/dourado/bordô; subtítulos continuam os nossos da Almeida 1911 em bordô). O que entrou na web: (1) **menu lateral esquerdo fixo do Leitor** (300px, rolagem própria) no lugar do menu global de categorias só nessa tela/desktop (`desktopHidden` em `DaletNavigationMenu`/`DaletShell`; largura total via `CentralWorkspace`): marca Dalet, Início, Bíblia (destacado), Harpa Cristã / Curso de Teologia / Minha conta com selo **"Em preparação"** e aviso honesto ao clicar (sem login ainda), Estudos (Laboratório de Exegese real), Esboços (aba do Descobrir), busca **"Buscar na Bíblia" com Ctrl K** (referência reconhecida pelo parser real `parseBibleReference` navega direto; o resto vai para a Pesquisa Avançada real), atalhos reais equivalentes (Caderno de Estudos, Descobrir, Pesquisa Avançada, Dicionário Strong, Bíblia Interlinear — nada de Prancheta/Telão/Torre inventados), **"Ir para... Jo 3:16"** com o mesmo parser e aviso quando não reconhece, abas **Antigo/Novo Testamento** com lista de livros expansível e **grade de capítulos** do livro aberto (atual em dourado, ex.: João 1–21), rodapé "Entrar ou criar conta · Em preparação" + alternar tema claro/escuro real. (2) **Cabeçalho do capítulo**: "NOVO TESTAMENTO · LIVRO 43 DE 66" pequeno em dourado, nome do livro grande (display) + número do capítulo em dourado + setinha do seletor, "36 versículos · Almeida Revista e Corrigida (ARC)" embaixo; à direita interruptor **Modo Estudo**, setas anterior/próximo e barra de ícones reais (play/pausa do áudio, Aa, α/א interlinear conforme o testamento, marcador de anotações, tradução ARC/CVC, busca foca o Ctrl K, compartilhar capítulo). Sem sino: não há notificações reais no app, então não entrou ícone inventado. (3) **Texto em coluna central larga** (até 880px, sem cartão na web), subtítulo bordô, números pequenos coloridos, versículo selecionado/focado com marcador circular dourado cheio. (4) **Barra fina de ferramentas à direita** (só xl+, para não cobrir o texto em telas menores): interlinear, Dicionário Strong, Aa, comparar traduções, histórico, favoritos/salvos, Estudo & Exegese, referências cruzadas — tudo função real existente. (5) **Botão circular de anotação** no canto inferior direito abrindo o modo de anotações existente. **Modo Estudo (real, ligado por padrão na web):** pinta em verde-petróleo só as palavras com ligação confirmada ao original — uma consulta aos tokens do capítulo (`fetchChapterLinkedWordKeys` em `wordStudyService.ts`) e o mesmo mapeamento honesto do clique (posição + glossário, `mapClickedWordToStrong`); palavra sem correspondência confirmada não é pintada (não há alinhamento PT por palavra no banco — Fase 2b), com nota honesta no rodapé do capítulo; desligar o interruptor tira a pintura. A consulta só roda em largura de computador. Arquivos: `LeituraBiblicaModule.tsx`, `wordStudyService.ts`, `DaletShell.tsx`, `DaletNavigationMenu.tsx`, `CentralWorkspace.tsx`. Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK. **Não publicado** — aguardando aprovação de Genildo; depois de publicar, conferir no computador dele (menu lateral, grade de capítulos, Ctrl K, Modo Estudo ligando/desligando, palavras pintadas em João 3) e confirmar que o celular não mudou.

**Atualização (12 dez 2026, noite — local, aguardando aprovação de Genildo para publicar):** **tema Linho / Pergaminho**, pedido por Genildo a partir dos prints de referência (cores do arranjo, sem copiar marca/textos do modelo). É o terceiro tema do app, ao lado de Claro e Escuro, e vale para o **app inteiro** pelos tokens globais de `src/styles/dalet-theme.css` (`html[data-dalet-theme='linen']`), com força na tela de texto bíblico: fundo pergaminho `#FAF3E3` com trama de linho discreta (`.dalet-linen-texture` no shell/área central), superfícies `#FFF9EC`, menu lateral web um tom mais fundo (`#F3E8CF`), tinta marrom-escura quente `#2E241B`, dourado/ocre nos destaques e no marcador do versículo (`#8F621B`/`#7A5514`), roxo-vinho `#5E2B6E` nos subtítulos de seção, números de versículo e palavra no original gigante, e verde-petróleo `#1F5F5B` nas palavras ligadas ao original no Modo Estudo; barra de anotações em marrom escuro quente. Contrastes conferidos sobre o fundo: tinta 13,7:1, tinta suave 7,0:1, subtítulo/número 9,3:1, palavra ligada 6,7:1, dourado de texto 6,1:1, branco sobre o marcador 5,3:1. Tela inicial (`inicio-home.css`) e navegação inferior do celular ganharam a mesma paleta. **Como escolher:** nas Configurações de leitura do Leitor, em Aparência, botões **Claro | Linho | Escuro**; os botões de tema do cabeçalho e do menu lateral web avançam no ciclo Claro → Linho → Escuro. A escolha fica salva no aparelho (`dalet-home-theme`, valor `linen`) e sincroniza entre abas. Claro e Escuro continuam como estavam (só os números/palavras ligadas do Leitor passaram a tokens `--dalet-verse-number`/`--dalet-linked-word`, corrigindo o token `--dalet-gold-400` inexistente do tema escuro). Celular e web com o tema novo; fonte 18 e layout sem rolagem horizontal intactos. Arquivos: `homeTheme.ts`, `dalet-theme.css`, `inicio-home.css`, `ReaderChapterHeader.tsx`, `ReaderWebSidebar.tsx`, `ReaderVerseList.tsx`, `ReaderAnnotationBar.tsx`, `LeituraBiblicaModule.tsx`, `WorkspaceHeader.tsx`, `DaletBottomNav.tsx`, `DaletShell.tsx`, `CentralWorkspace.tsx`, `WordStudySheet.tsx`. Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK. **Não publicado** — aguardando aprovação de Genildo; depois de publicar, conferir no computador e no celular (escolher Linho nas configurações do Leitor, ler João 3, abrir painel da palavra e anotações).


**Atualização (12 dez 2026, noite — local, aguardando aprovação de Genildo para publicar):** **ficha da palavra na versão web em página larga**, a pedido de Genildo (print da página da palavra H7225 do modelo: "ao clicar em alguma palavra do texto bíblico na versão web ela tem que abrir dessa forma"). Só o ARRANJO foi aproveitado — nada de textos, marca ou conteúdo do Strong; identidade e bases são do Dalet. Na web/computador (1024px+), clicar numa palavra abre página por cima do Leitor (rolagem própria; "Voltar ao Leitor" e Esc retornam ao texto na mesma posição, pois o Leitor embaixo não se mexe): topo discreto com a marca Dalet à esquerda e botão "Voltar ao Leitor" à direita; alternância "A palavra / No original (Strong)" mantida; coluna esquerda com rótulo em caixa alta ("HEBRAICO BÍBLICO · H7225" ou "GREGO BÍBLICO · G…"), palavra no original gigante (~104px), transliteração em itálico + selo com a categoria gramatical real, áudio da palavra (síntese de voz do aparelho), significado principal em português e dados que o painel já oferecia (pronúncia, raiz/derivação com "Abrir" a raiz, total de ocorrências, chips "Neste versículo", cartão Palavra Viva para o Dicionário); coluna direita com cartão **SIGNIFICADOS** numerado, separados por linhas finas, com o selo honesto da tradução ("PT · IA, ainda não revisada" quando `definition_pt_status='ia'`); abaixo, **OCORRÊNCIAS NA BÍBLIA** em cartões largos (referência em vinho, versículo ARC em serifada grande, barra lateral vinho) — tocar abre o versículo no Leitor, com "Carregar mais ocorrências". A palavra correspondente só vem **destacada** (fundo dourado claro) quando o mapeamento honesto confirma a correspondência (`fetchStrongOccurrenceHighlights` em `wordStudyService.ts`: tokens do versículo de ocorrência + `mapClickedWordToStrong`, posição + glossário, o mesmo do clique e do Modo Estudo); sem confirmação, o cartão aparece sem destaque, com nota explicando — não há alinhamento PT por palavra no banco (Fase 2b). Abaixo das ocorrências, sem perder função: **NOTAS** (estado honesto, sem base), **REFERÊNCIAS CRUZADAS** do versículo de origem, **Estudos relacionados** (Pesquisa Avançada, Concordância, Dicionário Strong) e "Trocar livro · ver os 66 livros" (seletor em camada máxima, acima da página; como antes, abrir o seletor fecha a ficha). Temas Linho/Claro/Escuro respeitados pelos tokens; sem rolagem horizontal. **Celular exatamente como estava:** abaixo de 1024px a ficha continua subindo de baixo para cima no sheet (mesma lógica e mesmos dados — `WordStudySheet` ganhou `layout: 'sheet' | 'page'`; `ReaderSheets` decide pela largura via `matchMedia`). Aba "A palavra", carregamento e ficha não encontrada usam a mesma página com o conteúdo do painel em coluna confortável. Arquivos: `src/dalet/components/WordStudySheet.tsx` (~59 KB), `src/dalet/components/reader/ReaderSheets.tsx`, `src/dalet/services/wordStudyService.ts` — todos abaixo de ~90 KB. Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK. **Não publicado** — aguardando aprovação de Genildo; depois de publicar, conferir no computador dele (clicar em "princípio" em Gn 1:1 e ver a ficha H7225 no arranjo novo, destaques nas ocorrências, voltar e cair na mesma posição) e confirmar que no celular o painel continua subindo de baixo para cima.


**Atualização (13 dez 2026, madrugada — local, aguardando aprovação de Genildo para publicar):** **mapa bíblico sobre imagem de satélite**, a pedido de Genildo (imagem das viagens de Paulo pelo Mar Egeu: "o mapa bíblico da aplicação quero ele neste formato" — fundo de satélite/relevo real, rotas coloridas ligando as cidades, nomes em português sobre o mapa). O módulo Atlas deixou o desenho vetorial demonstrativo e virou mapa de verdade (`src/dalet/atlas/SatelliteAtlasView.tsx` + dados em `src/dalet/atlas/journeyMaps.ts`; adaptador `AtlasBiblicoModule.tsx` abre a passagem no Leitor gravando a posição). **Fundo:** tiles Sentinel-2 cloudless 2016 da EOX (CC BY 4.0, crédito na tela e no rodapé), projeção Web Mercator própria, sem biblioteca de mapa; arrastar, pinçar, roda do mouse e botões de zoom/enquadrar, celular e web, sem rolagem horizontal da página. Se os tiles falharem (sem rede), cai para o contorno de costa desenhado com aviso honesto — rotas e cidades continuam no lugar. **Conteúdo real:** as **quatro viagens de Paulo** juntas (cada uma na sua cor, como no modelo) ou isoladas — 1ª (laranja, At 13–14, 11 paradas), 2ª (vermelha, At 15:36–18:22, 18 paradas, incluindo Samotrácia, Neápolis, Filipos, Anfípolis, Apolônia, Tessalônica, Beréia, Atenas, Corinto, Cencreia, Éfeso), 3ª (verde, At 18:23–21:17, 16 paradas, incluindo Assôs, Mitilene, Quios, Samos, Mileto, Cós, Rodes, Pátara, Tiro, Ptolemaida) e **viagem a Roma** (amarela, At 27–28, 11 paradas, incluindo Sidom, Mirra, Bons Portos, Malta, Siracusa, Régio, Putéoli, Fórum de Ápio, Três Vendas) — mais **Êxodo** (rota tradicional, com o traçado rotulado como tradicional), **caminhadas de Jesus** e **jornada de Abraão**. Coordenadas WGS84 das identificações modernas mais aceitas, de fontes abertas (OpenBible.info Bible Geocoding Data CC BY 4.0 e Pleiades CC BY 3.0, creditados na tela); as linhas ligam as paradas na ordem do relato — **traçado esquemático, não a estrada exata**, dito na tela. Nomes de mares/regiões sobre o mapa (MAR MEDITERRÂNEO, MAR EGEU, MAR NEGRO, MACEDÔNIA...), legenda das cores clicável, lista de paradas numerada na ordem abaixo do mapa (tocar centraliza e abre o cartão) e tocar numa cidade abre cartão com nome, referência, nota curta e botão "Abrir [ref] no Leitor". Temas Claro/Linho/Escuro respeitados nos painéis/legenda/cartões pelos tokens; português primeiro. Os arquivos antigos do atlas vetorial (`AtlasWorkspaceView`, `AtlasInteractiveMap`, `AtlasInspectorPanel`, `atlasProvider`, `contracts`, `atlasData` — este último ainda usado pelo contorno de costa de reserva) ficaram no repositório sem uso na tela; remover depois, se Genildo aprovar. Tribos de Israel não entraram (polígonos territoriais antigos eram aproximações demonstrativas; fazer só com dados conferidos). Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK. **Não publicado** — aguardando aprovação de Genildo; depois de publicar, conferir no celular e no computador: imagem de satélite carregando, rotas coloridas das quatro viagens, zoom/arrastar, tocar em Filipos/Éfeso/Malta e abrir a passagem no Leitor.


### Plano da tela de leitura + Etapa 1 (13 dez 2026, local, aguardando publicação)

A pedido de Genildo, foi feito o levantamento completo das funcionalidades da tela de leitura do modelo (João 3) e criado o **PLANO-TELA-LEITURA.md** na raiz: inventário de cartões acima do texto, barra direita (10 itens), menu lateral, cabeçalho, texto/interações e rodapé, com o que já existe no Dalet, o que falta, a base real necessária e o limite honesto de cada item, em 6 etapas na ordem técnica. Nada de texto/marca/conteúdo protegido do modelo foi copiado — só funcionalidades e arranjo, com identidade e bases do Dalet.

**Etapa 1 implementada:** cartões acima do capítulo (mini-mapa Atlas com tile real de satélite Sentinel-2/EOX CC BY 4.0, levando ao Atlas enquadrado na região do livro via `dalet_reader_atlas_focus_v1`; Resumo do livro com abas Essencial/Aprofundado/Estudo usando ficha dos 66 livros, subtítulos, palavras-chave do capítulo, capítulos clicáveis, linha do tempo aproximada e material clássico já coberto; Chave Exegética do capítulo; Comentários do capítulo com contagem honesta de cobertura) e **barra de ferramentas completa com os 10 itens** na ordem levantada (1 Palavra, 2 Chave Exegética com abas Léxico/Hermenêutica/Exegese/Glossário, 3 Original interlinear com "escolher o que aparece", 4 Comparar ARC×CVC, 5 Quando foi isso, 6 Comentários em acordeão, 7 Versículo Vivo, 8 Até onde o texto vai, 9 Decorar com lacunas progressivas/primeiras letras/digitação, 10 Raio-X do livro). Na web (xl+) a barra é a coluna vertical fixa à direita e os painéis abrem à direita; abaixo disso a barra é faixa de botões que quebra em linhas acima do texto (sem rolagem horizontal da página) e os painéis sobem de baixo para cima. Versículo de contexto = selecionado, senão em foco, senão o primeiro do capítulo — o Leitor continua abrindo limpo, sem selecionar nem abrir painel sozinho; cartões/barra somem no modo de anotações. **Versículo Vivo só acende** quando há esboço/estudo clássico com aquele versículo como texto-base e **Até onde o texto vai só acende** nos versículos do piloto (Gn 1:1, Jo 1:1, Ef 2:8); nos demais ficam apagados com o motivo no título. Limites honestos: comentários/Versículo Vivo com cobertura inicial; Resumo aprofundado/estudo e Raio-X só mostram o que já existe; hermenêutica reúne contexto/seção/referências cruzadas sem comentário inventado; exegese sem treebank (sequência, morfologia e repetições reais); correspondência palavra→Strong continua aproximada até a Fase 2b. Arquivos: `PLANO-TELA-LEITURA.md`, `src/dalet/components/reader/ReaderChapterCards.tsx`, `ReaderStudyPanel.tsx` (~62 KB), `ReaderToolsRail.tsx` (reescrito), `readerShared.ts`, `src/dalet/modules/LeituraBiblicaModule.tsx`, `src/dalet/data/classicCommentary.ts` (helper por capítulo), `src/dalet/atlas/SatelliteAtlasView.tsx` + `src/dalet/modules/AtlasBiblicoModule.tsx` (foco inicial) — todos abaixo de ~90 KB. Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK. **Não publicado** — aguardando aprovação de Genildo; depois de publicar, conferir no celular (cartões, faixa de ferramentas, painéis subindo, Decorar em Jo 3:16, Versículo Vivo aceso em Jo 3:3/Jo 3:7 e apagado nos demais) e no computador (barra direita, painéis à direita, mini-mapa abrindo o Atlas enquadrado). Próxima etapa do plano: Etapa 2 — interlinear embaixo de cada versículo, barra flutuante ao selecionar, sinais nos números e cartão do versículo no Modo Estudo.

### Resumo do livro em três módulos com conteúdo gerado por IA em lotes (13 dez 2026, local, aguardando publicação)

A pedido de Genildo (prints do Resumo do livro do modelo: Essencial/Aprofundado/Estudo com tempo de leitura, livro em uma frase, barra de estrutura, capítulo a capítulo, história por trás do livro, mapa e sumário), o painel **Resumo do livro** foi refeito (`src/dalet/components/reader/ReaderBookSummary.tsx`, substituindo o resumo simples que vivia no `ReaderStudyPanel.tsx`, que encolheu para ~57 KB). Só o arranjo e a ideia foram aproveitados — textos 100% nossos, sem copiar o modelo, com selo honesto **"conteúdo gerado por IA a partir dos subtítulos da Almeida de 1911 e das bases do Dalet · não revisado"**. Não é IA em tempo real (o app não tem IA ligada): o conteúdo é gerado agora, em lotes por livro, um JSON por livro em `src/dalet/data/bookSummary/<bookId>.json`, carregado sob demanda por `src/dalet/services/bookSummaryService.ts` (mesmo padrão dos subtítulos). **Essencial:** livro em uma frase, barra de estrutura em blocos coloridos por parte (tocar abre o capítulo) e resumo curto e fiel de **todos** os subtítulos do livro, agrupados por partes, cada seção com número do capítulo clicável, título real do subtítulo e referências `[[cap:vers]]` clicáveis que abrem o Leitor. **Aprofundado:** história por trás do livro, espinha/temas, contexto histórico-geográfico, bloco de mapa com tile de satélite Sentinel-2 (EOX, CC BY 4.0) que abre o Atlas enquadrado (`onOpenAtlas` novo no painel) e ilustração de domínio público com crédito quando houver (Gênesis: Michelangelo, Criação de Adão). **Estudo:** sumário clicável, autoria/data/debates com neutralidade, estrutura, teologia, palavras-chave no original com Strong (tocar abre a ficha), comentário bloco a bloco, cobertura clássica real do app citada sem copiar texto, perguntas de estudo e caminho para pregar/ensinar. Tempo de leitura de cada módulo é contado das palavras reais do conteúdo. **Cobertura inicial completa nos três módulos: João** (43 seções, 8 partes, 12+18 blocos, ~24 KB), **Gênesis** (104 seções, 4 partes, 12+16 blocos, ~39 KB) e **Romanos** (31 seções, 5 partes, 11+19 blocos, ~25 KB) — seções conferidas uma a uma contra `sectionHeadings/<bookId>.json` (contagem e ordem exatas) e barra de estrutura cobrindo todos os capítulos sem buraco. **Livro sem lote ainda:** ficha introdutória dos 66 livros + Essencial mostrando todos os subtítulos reais clicáveis com aviso "em preparação", e Aprofundado/Estudo em estado honesto — nunca texto inventado como pronto. Método de lotes para completar os 66 registrado no `PLANO-TELA-LEITURA.md` (Etapa 5). Celular: painel sobe de baixo para cima como antes; web: painel lateral; temas Claro/Linho/Escuro pelos tokens; sem rolagem horizontal. Arquivos: `ReaderBookSummary.tsx` (novo, ~24 KB), `bookSummaryService.ts` (novo), `data/bookSummary/{joa,gen,rom}.json`, `ReaderStudyPanel.tsx`, `LeituraBiblicaModule.tsx` (passa `onOpenAtlas`), `PLANO-TELA-LEITURA.md` — todos abaixo de ~90 KB. Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK. **Não publicado** — aguardando aprovação de Genildo; depois de publicar, conferir João/Gênesis/Romanos nos três módulos, referências clicáveis, mapa abrindo o Atlas e um livro sem lote (ex.: Marcos) com o estado honesto.

### Chave Exegética completa em lotes por capítulo (13 dez 2026, local, aguardando publicação)

A pedido de Genildo (prints do painel Chave Exegética com abas Léxico/Hermenêutica/Exegese/Glossário), a Chave foi ampliada para o nível do modelo sem copiar conteúdo dele — textos 100% nossos, selo honesto **"conteúdo gerado por IA a partir das bases do Dalet · não revisado"**. Não é IA em tempo real: o conteúdo é gerado agora, em lotes por capítulo, um JSON por capítulo em `src/dalet/data/exegeticalKey/<bookId>-<capítulo>.json`, carregado sob demanda por `src/dalet/services/exegeticalKeyService.ts`; tela nova em `src/dalet/components/reader/ReaderExegeticalKey.tsx`, ligada no `ReaderStudyPanel.tsx` com a Chave anterior como fallback honesto em capítulo sem lote. **O que a base já tem vem do Supabase em tempo de leitura:** tokens do capítulo inteiro numa consulta só (novo `getChapter` no `interlinearProvider`) — texto no original, transliteração, categoria e, no Glossário, contagens e versículos calculados dos tokens, nunca escritos à mão. **Léxico:** todos os versículos do capítulo, tradução nossa a partir do original, 2–4 cartões de palavras-chave por versículo (original, transliteração, significado PT, categoria/Strong, papel da palavra no versículo, botão para a ficha Strong) e caixa de observação estrutural; número do versículo clicável e rolagem até o versículo em foco. **Hermenêutica:** por seção dos subtítulos reais — como soa, o que está acontecendo, ligação com outros textos, contexto e limites da leitura, debates com neutralidade. **Exegese:** interpretação central do capítulo e aplicação teológica em pontos. **Glossário:** 10–12 termos-chave comentados, com ocorrência real no capítulo. Referências `[[cap:vers]]`/`[[bookId cap:vers|Rótulo]]` clicáveis. **Cobertura inicial completa nos quatro módulos: João 1** (51 versículos, 167 palavras-chave, ~85 KB), **João 3** (36, 135, ~67 KB), **Gênesis 1** (31, 112, ~48 KB), **Salmo 23** (6, 24, ~20 KB) e **Romanos 8** (39, 123, ~49 KB) — conferência por script contra os tokens locais (`supabase/phase2-interlinear/data/*.sql`): sequência completa de versículos e **todo código Strong citado existe nos tokens do respectivo versículo/capítulo**, nenhuma ocorrência inventada. Método de lotes registrado no `PLANO-TELA-LEITURA.md` (Etapa 5). Celular: painel sobe de baixo para cima; web: lateral; temas Claro/Linho/Escuro pelos tokens; sem rolagem horizontal. Arquivos: `ReaderExegeticalKey.tsx` (novo, ~18 KB), `exegeticalKeyService.ts` (novo), `data/exegeticalKey/{joa-1,joa-3,gen-1,sal-23,rom-8}.json`, `ReaderStudyPanel.tsx`, `interlinearProvider.ts` (`getChapter`), `PLANO-TELA-LEITURA.md` — todos abaixo de ~90 KB. Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK. **Não publicado** — aguardando aprovação de Genildo; depois de publicar, conferir João 3 nas quatro abas (Léxico versículo a versículo, Glossário com contagens), Gênesis 1/Salmo 23 no hebraico (RTL) e um capítulo sem lote (ex.: Marcos 1) caindo para a Chave anterior honesta.



### Menu Aa "LEITURA" + tema Preto (13 dez 2026, local, aguardando publicação)

A pedido de Genildo (print do painel de leitura do modelo), o menu Aa do Leitor foi reformado no arranjo do print, com identidade do Dalet: **Tamanho da letra** A−/A+ com porcentagem (padrão 18px = 100%, voltar ao padrão num toque); **Leitura limpa** (interruptor que desliga a pintura das palavras ligadas ao original sem fechar o estudo ao toque); **Letra** Clássica/Moderna/Confortável (Georgia, Plus Jakarta Sans, Lora com respiro — Lora entrou no `index.html`); **Fundo** Claro/Linho/Escuro/**Preto** (tema novo, fundo #000 de verdade, texto claro quente, contrastes conferidos — tinta 18,8:1 sobre o preto — valendo para o app inteiro pelos tokens, com variante da tela inicial e ciclo dos botões de tema incluindo o Preto); **Cor do original** com amostras Aa (verde-petróleo padrão, azul, roxo, verde, vinho, marrom; variantes claras no Escuro/Preto, tudo acima de 4,5:1 — a pintura das palavras ligadas continua só na web/Modo Estudo, como já era); **Espaço entre linhas** Normal/Amplo; **Marcadores nos números** (interruptor; pontinho vinho só onde há conteúdo extra real — comentário clássico, Versículo Vivo ou piloto "Até onde o texto vai" — e pontinho da cor do número para favorito/nota/destaque do usuário). Na web o menu é cartão flutuante ancorado no cabeçalho; no celular sobe de baixo para cima em folha, sem rolagem horizontal. Escolhas salvas no aparelho (`dalet_reader_display_prefs_v1`, serviço `readerDisplayPrefs.ts`; tamanho segue junto da posição; tema segue no `dalet-home-theme`). As opções duplicadas (espaçamento/marcadores/aparência) saíram do popover de configurações. Arquivos: `ReaderReadingSettings.tsx` (novo), `readerDisplayPrefs.ts` (novo), `ReaderChapterHeader.tsx`, `ReaderVerseList.tsx`, `LeituraBiblicaModule.tsx`, `homeTheme.ts`, `dalet-theme.css`, `inicio-home.css`, `WorkspaceHeader.tsx`, `DaletBottomNav.tsx`, `index.html`, `PLANO-TELA-LEITURA.md` — todos abaixo de ~90 KB. Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK. **Não publicado** — aguardando aprovação de Genildo; depois de publicar, conferir o Aa no computador (cartão flutuante, leitura limpa ligando/desligando a pintura, cores, tema Preto) e no celular (folha subindo, letra/espaço/marcadores, tema Preto no app todo).

### Limpeza e alinhamento da tela de leitura (13 dez 2026, local, aguardando publicação)

A pedido de Genildo (print de João 3 do modelo — tela com muita informação; quer tudo alinhado e limpo), a tela de texto bíblico foi enxugada sem perder função: cartões acima do capítulo em uma fileira alinhada (mini-mapa à esquerda; Resumo do livro em faixa larga; Chave Exegética e Comentários lado a lado — só ícone e nome, sem descrições/contadores, que continuam dentro dos painéis); coluna única de 800px alinhando cabeçalho, cartões, ferramentas e texto no celular e na web; barra de ferramentas sem caixa/pílula (fileira fina de 10 ícones abaixo de xl, coluna fina à direita em xl+, botão circular de anotação mantido); texto sem cartão de fundo, sem anel no versículo selecionado (só marcador circular dourado), sem ícones duplicados de favorito/nota e sem notas explicativas sob o capítulo (crédito dos subtítulos no `title`); cabeçalho do celular sem caixa e com subtítulo "N versículos · tradução"; menu lateral web sem selos repetidos e com Prancheta/Telão/Torre de Oração no lugar dos atalhos duplicados (em preparação, aviso honesto ao clicar; Caderno/Dicionário/Pesquisa seguem pelo menu do app, Ctrl K e barra de ferramentas). Leitor abrindo limpo, fonte 18, temas Claro/Linho/Escuro/Preto e menu Aa intactos. Arquivos: `ReaderChapterCards.tsx`, `ReaderToolsRail.tsx`, `ReaderVerseList.tsx`, `ReaderChapterHeader.tsx`, `ReaderWebSidebar.tsx`, `LeituraBiblicaModule.tsx`, `PLANO-TELA-LEITURA.md` — todos abaixo de ~90 KB. Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK. **Não publicado** — aguardando aprovação de Genildo; depois de publicar, conferir João 3 no computador e no celular (cartões alinhados, texto limpo, ferramentas, painéis).

### Linha fixa + seta de recolher o cabeçalho do Leitor (13 dez 2026, local, aguardando publicação)

A pedido de Genildo (prints do Dalet em Gênesis 1 e do modelo em João 3 — a linha abaixo de Chave Exegética/Comentários fica parada enquanto o texto bíblico passa por baixo, e a seta no topo direito recolhe a parte fixa deixando só o texto), o Leitor ganhou o **bloco superior fixo (sticky)**: seta, cabeçalho do capítulo e cartões (mini-mapa, Resumo do livro, Chave Exegética, Comentários) parados no topo da área de leitura, **linha divisória embaixo dos cartões** (a linha duplicada embaixo do cabeçalho saiu) e fundo do tema (`--dalet-ivory`, com a textura no Linho) para o texto rolar por baixo sem misturar — celular e web, sem rolagem horizontal, painéis de baixo para cima. A **seta ∧ no topo direito da coluna** recolhe cabeçalho, cartões e faixa/coluna de ferramentas e deixa só o texto com a seta ∨ discreta na faixa fina do topo; tocar de novo traz tudo de volta, sem perder estado (Modo Estudo, Aa, áudio e ferramentas voltam ao expandir; a barra de anotações continua visível se o modo estiver aberto, mesmo recolhido). Escolha salva no aparelho (`headerCollapsed` em `dalet_reader_display_prefs_v1`). A altura do bloco é medida (`ResizeObserver` → `--dalet-reader-sticky-height`) e alimenta o `scroll-margin-top` de versículos/subtítulos, para a navegação nunca parar com o versículo escondido atrás do bloco; recolher/expandir compensa a rolagem pela diferença de altura para o texto não pular. Leitor abrindo limpo, fonte 18, temas Claro/Linho/Escuro/Preto pelos tokens. Arquivos: `src/dalet/modules/LeituraBiblicaModule.tsx`, `src/dalet/components/reader/ReaderChapterHeader.tsx`, `ReaderVerseList.tsx`, `src/dalet/services/readerDisplayPrefs.ts`, `PLANO-TELA-LEITURA.md` — todos abaixo de ~90 KB. **Não publicado** — aguardando aprovação de Genildo; depois de publicar, conferir João 3/Gênesis 1 no computador e no celular: rolar o texto com cabeçalho+cartões parados e a linha embaixo, recolher pela seta (só texto), expandir de volta, navegar para um versículo (busca/seletor) sem ele ficar atrás do bloco e repetir nos temas Linho/Escuro/Preto.

**Correção da parte fixa (13 dez 2026, local, aguardando publicação):** Genildo apontou com prints dois defeitos depois de publicar a linha fixa. 1) Ao rolar no computador, o texto vazava por cima do cabeçalho fixo (subtítulo aparecendo acima dele): a causa era o respiro superior da área que rola (`lg:py-7`), que fica fora do fundo do bloco sticky. Correção: área de rolagem sem respiro no topo (`lg:pt-0`, mantém `lg:pb-7`) e respiro dentro do bloco fixo (`lg:pt-7`), com fundo opaco do tema (`--dalet-ivory` + textura no Linho) em toda a largura/altura do bloco e `z-40` acima do texto — Claro/Linho/Escuro/Preto. 2) Recolhido pela seta, a linha divisória permanecia cortando o texto: recolhido (fora do modo de anotações) o bloco vira faixa fina transparente de 36px, sem fundo e sem `border-b`, só com a seta ∨ em pílula do tema para expandir; a barra de anotações continua com fundo/linha quando o modo está aberto. Altura medida, `scroll-margin` dos versículos e compensação de rolagem ao recolher/expandir seguem como estavam. Arquivo: `src/dalet/modules/LeituraBiblicaModule.tsx` (~71 KB). Validado: `npx tsc --noEmit` 0 erros, `npm run build` OK; sem verificação visual em navegador nesta rodada — depois de publicar, conferir Gênesis 1/João 3 rolando expandido (nada vaza por cima) e recolhido (nenhuma linha), no computador e no celular.

### Versão mobile da leitura + chave de boca (13 dez 2026, local, aguardando publicação)

A pedido de Genildo (print da versão mobile do modelo em Gênesis 1), a tela de leitura no celular foi reformada no visual do print, só arranjo/identidade do Dalet; a web não mudou. Topo mobile: livro/capítulo grande tocável + subtítulo com versão; à direita pílulas do original (א/α → interlinear) e da versão (ARC/CVC) e a **chave de boca** (ícone `wrench`, pontinho dourado quando há conteúdo extra para o versículo em foco). **Todas as 10 funcionalidades da antiga fileira abaixo dos cartões Chave Exegética/Comentários foram para dentro da chave**: tocar abre folha de baixo para cima (`src/dalet/components/reader/ReaderToolsMenu.tsx`) com Palavra, Chave Exegética, Original, Comparar, Quando foi isso, Comentários, Versículo Vivo, Até onde o texto vai, Decorar e Raio-X em cartões com ícone/nome/descrição, abrindo os mesmos painéis (sem cobertura = apagado com motivo), mais ir para versículo, Descobrir, Favoritos e salvos, Histórico e Compartilhar capítulo; o popover de configurações do cabeçalho saiu (conteúdo migrado) e a **fileira de 10 ícones sumiu no celular** (`ReaderToolsRail` agora só lg+; lista de itens compartilhada via `buildReaderToolItems`). Fileira de ícones mobile: favoritos (estrela; sem sino — não há avisos reais), anotar (lápis), busca, setas de capítulo, fones (áudio) e Aa. Cartões mini-mapa/Resumo/Chave/Comentários seguem no bloco fixo com linha e seta de recolher; abaixo dele, só no celular, cartão **"Ouça este capítulo · voz do aparelho"** (`ReaderListenCard`) com play/pausa do áudio real, sem fingir podcast. **Palavras ligadas ao original agora pintadas também no celular** (consulta `fetchChapterLinkedWordKeys` sem trava de largura; pintura sem `lg:` no `ReaderVerseList`) — só ligação confirmada, cor do Aa, Leitura limpa desliga. Navegação inferior: botão circular de Início + abas só com texto (Bíblia, Curso, Esboços, Estudos, Eu; destinos reais — "Ouvir" do print não entrou sem destino real). Ícones novos: `wrench`, `headphones`, `pencil` em `DaletIcons.tsx`. Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK; sem verificação visual em navegador — depois de publicar, conferir no celular: topo com pílulas e chave, menu da chave com as 10 ferramentas, fileira abaixo dos cartões ausente, cartão de ouvir, palavras pintadas em Gênesis 1/João 3, recolher pela seta e navegação inferior; e no computador, confirmar que nada mudou.

### Título no topo, menu lateral recolhível e livro/capítulo na faixa recolhida (13 dez 2026, local, aguardando publicação)

A pedido de Genildo (print mobile do modelo em Gênesis 1 — título encostado no topo ganhando altura de leitura; seta de recolher o menu lateral esquerdo deixando só símbolo e ícones; ao recolher a barra fixa, livro e capítulo fixos lá em cima enquanto o texto rola): (1) respiros superiores do bloco fixo apertados no celular e na web (pt-9/lg:pt-7 → pt-2/lg:pt-3; módulo cancela exatamente o respiro da área central com sm:-mt-8; cabeçalho/cartões com margens menores), fundo opaco do bloco mantido — nada vaza por cima; no celular a seta de recolher mora na fileira de ícones do cabeçalho (∧ ao lado do Aa), na web segue no topo direito da coluna. (2) Menu lateral web com seta << ao lado da marca: recolhido vira faixa de 64px só com símbolo do Dalet e ícones (nome no title/aria-label), >> expande para o menu completo de 300px; buscar/ir para/Ctrl K/botão de busca expandem e focam o campo, aviso honesto recolhido flutua ao lado da faixa com fechar; escolha salva (`webSidebarCollapsed` em `dalet_reader_display_prefs_v1`). (3) Barra fixa recolhida = faixa fina de 44px com fundo do tema, sem a linha cortando o texto (sombra suave), livro e capítulo fixos e tocáveis (seletor de livros) + seta ∨ de expandir, celular e web; anotações abertas mantêm a barra escura abaixo da faixa. Altura medida/`scroll-margin`, compensação de rolagem, painéis de baixo para cima, temas e fonte 18 intactos. Arquivos: `LeituraBiblicaModule.tsx`, `ReaderChapterHeader.tsx`, `ReaderWebSidebar.tsx`, `readerDisplayPrefs.ts`, `PLANO-TELA-LEITURA.md` — todos abaixo de ~90 KB. Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK; sem verificação visual em navegador — depois de publicar, conferir no celular (título encostado no topo, recolher pela seta da fileira, faixa com livro/capítulo rolando) e no computador (título no topo, << recolhendo o menu para ícones, >> expandindo, Ctrl K recolhido, faixa recolhida com livro/capítulo).

### Áudio sem duplicidade + barra fixa mais fina (13 dez 2026, local, aguardando publicação)

A pedido de Genildo (no celular havia fone de ouvido na fileira do topo E cartão "Ouça este capítulo" dentro do texto — funcionalidade duplicada; e a barra fixa estava larga de cima para baixo, com os cartões Resumo/Chave/Comentários distantes um do outro): (1) **cartão de ouvir removido** (`ReaderListenCard` apagado de `ReaderChapterCards.tsx` e do módulo) — fica só o fone lá em cima, que ao tocar abre a narração (`ChapterAudioBar` com play/pausa, parar/fechar, anterior/próximo versículo, velocidade, voz do aparelho e versículo atual; nada de áudio se perdeu). (2) **Barra fixa mais fina e junta** no celular e na web: nome do livro menor (celular 28px → 22px com subtítulo "ARC · N versículos"; web 48px → 36px), pílulas do original/versão, chave de boca e fileira de ícones mais baixas, cartões mais baixos e juntos (44px → 38px celular/40px web, vãos de 8px → 6px, mini-mapa mais estreito, nomes com truncate para nunca sobrepor), respiros do bloco apertados. Mini-mapa, cartões tocáveis, linha divisória, fundo opaco (texto não vaza por cima) e seta de recolher mantidos; recolhido, a faixa fina com livro/capítulo continua. Altura medida/`scroll-margin`, compensação de rolagem ao recolher/expandir, painéis de baixo para cima, sem rolagem horizontal, temas Claro/Linho/Escuro/Preto, fonte do texto 18 intacta. Arquivos: `src/dalet/components/reader/ReaderChapterHeader.tsx`, `ReaderChapterCards.tsx`, `src/dalet/modules/LeituraBiblicaModule.tsx`, `PLANO-TELA-LEITURA.md` — todos abaixo de ~90 KB. Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK; sem verificação visual em navegador — depois de publicar, conferir no celular (sem cartão de ouvir, fone abrindo a narração com controles, barra fixa fina com cartões juntos, rolar/recolher) e no computador (barra mais fina, título menor, nada vazando por cima).

### Botão do original (א/α) — interlinear embaixo de cada versículo (13 dez 2026, local, aguardando publicação)

A pedido de Genildo (no celular, o botão א no topo: ao tocar, em cada linha do texto abre embaixo a transliteração — no AT o hebraico, a maneira que é falado — e a tradução para o português), o botão do original virou **interruptor** no celular e na web: ligado, cada versículo do capítulo ganha embaixo a **faixa interlinear** com as palavras do original na ordem original (hebraico RTL, grego LTR), transliteração e significado em português; tocar numa palavra com Strong abre a ficha; desligado, o texto volta limpo. **Desligado por padrão** (Leitor abre limpo) e a escolha fica lembrada no aparelho (`interlinear` + opções em `dalet_reader_display_prefs_v1`). **"Escolher o que aparece"** no topo do capítulo: transliteração, significado em português, morfologia e número Strong, salvos no aparelho (padrão: transliteração + significado + Strong; morfologia desligada). Dados reais: tokens de `interlinear_words` (443.061, MorphHB/WLC e MorphGNT/SBLGNT) do capítulo inteiro numa carga só com cache por capítulo (serviço novo `src/dalet/services/readerInterlinearService.ts`, faixa em `src/dalet/components/reader/ReaderInterlinearStrip.tsx`) e significado PT do verbete (`strong_entries.definition_pt`, primeiro sentido, buscado em lotes pelos códigos do capítulo). **Paginação necessária:** a consulta de tokens (`getChapter` no `interlinearProvider`) agora pagina de 1.000 em 1.000 — o PostgREST corta cada resposta nesse teto e o Salmo 119 tem 1.064 tokens; sem paginar, capítulos longos truncariam em silêncio (vale também para Chave Exegética/glossário). Faixas memoizadas com `content-visibility` para capítulo longo não travar; quebra em linhas, sem rolagem horizontal; a faixa some no modo de anotações; versículo sem tokens mostra aviso honesto e token sem Strong aparece sem significado e sem toque. **Limite honesto (Fase 2b):** o português é o significado do verbete Strong (traduzido por IA, não revisado), não a glosa exata da palavra neste versículo — aviso discreto nos controles. O botão não abre mais o módulo Interlinear (que continua acessível pelas ferramentas, item Original). Arquivos: `ReaderInterlinearStrip.tsx` (novo), `readerInterlinearService.ts` (novo), `ReaderVerseList.tsx`, `ReaderChapterHeader.tsx`, `LeituraBiblicaModule.tsx`, `readerDisplayPrefs.ts`, `interlinearProvider.ts`, `PLANO-TELA-LEITURA.md` (Etapa 2) — todos abaixo de ~90 KB. Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK; sem verificação visual em navegador nesta rodada — depois de publicar, conferir no celular e no computador: ligar o א em Gênesis 1 (hebraico RTL, transliteração, português, tocar em "Deus" abrindo H0430), ligar o α em João 1/3, desligar voltando ao texto limpo, "escolher o que aparece" ligando morfologia, Salmo 119 rolando sem travar e com faixa até o versículo 176, e barra fixa/recolher intactos.

**Ajuste visual da faixa (13 dez 2026, local, aguardando publicação):** a pedido de Genildo (prints do modelo em Gênesis 1 com o א ligado e os ajustes abertos), a faixa interlinear passou ao arranjo do print, só visual/controles e com identidade do Dalet: por versículo, sem nome da língua na faixa, só dois botões pequenos à direita — recolher/expandir a faixa daquele versículo e o botão de ajustes (três tracinhos com pontinhos, ícone `sliders`) — e cartões pequenos, uniformes e alinhados em grade fixa (4 por linha no celular, 6 em telas médias e 8 na web), na ordem original (hebraico RTL: primeiro cartão à direita; grego LTR): original, transliteração em itálico (ex.: be.re.Shit), significado em português em cor (cor das palavras ligadas do Aa) e pontinho dourado no canto quando há Strong; token sem Strong sem pontinho e sem toque, significado ausente como "—". O conteúdo quebra/limita linhas dentro do cartão (sem rolagem horizontal da página, celular e web) e a faixa fica alinhada à coluna do texto, sem fio lateral nem cabeçalho da língua. O botão de ajustes abre, naquele versículo, as pílulas ligadas/desligadas com os nomes de Genildo — **Pronúncia** (transliteração), **Significado**, **Gramática** (morfologia), **Strong** e **Sempre aberto** — escolhas salvas no aparelho (`dalet_reader_display_prefs_v1`) e valendo para o capítulo todo; a caixa "escolher o que aparece" do topo do capítulo foi removida e o aviso honesto da Fase 2b mora agora dentro dos ajustes. **"Sempre aberto"** (novo `interlinearAlwaysOpen`, ligado por padrão): ligado, a faixa abre em todos os versículos ao ligar o original; desligado, cada versículo abre pela setinha do cabeçalho; recolher/expandir um versículo guarda exceção local (não salva), limpa ao trocar de capítulo/livro, religar o original ou alternar o "Sempre aberto". Dados e toque na palavra (ficha Strong) inalterados; faixas memoizadas com `content-visibility` e objeto de exibição estável para capítulo longo (Salmo 119) não travar; temas Claro/Linho/Escuro/Preto pelos tokens; barra fixa/recolher intactos. Arquivos: `src/dalet/components/reader/ReaderInterlinearStrip.tsx` (reescrito, ~13 KB), `ReaderVerseList.tsx`, `src/dalet/services/readerDisplayPrefs.ts`, `src/dalet/ui/DaletIcons.tsx` (ícones novos `chevrons-down`/`chevrons-up`), `PLANO-TELA-LEITURA.md` (Etapa 2) — todos abaixo de ~90 KB. Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK; sem verificação visual em navegador nesta rodada — depois de publicar, conferir no celular e no computador: ligar o א em Gênesis 1 (sem cabeçalho da língua, cartões compactos RTL com pontinho, tocar em "Deus" → H0430), recolher/expandir um versículo, abrir os ajustes pelos tracinhos e alternar Pronúncia/Significado/Gramática/Strong, desligar "Sempre aberto" (faixas recolhidas, abrir uma pela setinha) e religar, o α em João 1/3 (grego LTR), Salmo 119 rolando sem travar e os temas Linho/Escuro/Preto nos cartões. **Correção de proporção após teste no celular:** grade fixa compacta, sem "HEBRAICO/GREGO" na faixa; "Chave Exegética" e "Esboços" sem corte e mini-mapa com rótulo curto legível (nome completo no título/aria).

**Fileira única com rolagem lateral (13 dez 2026, local, aguardando publicação):** a pedido de Genildo ("coloca um do lado do outro; se não couber na tela, cria um scroll lateral; não coloca um abaixo do outro — tudo numa linha só, puxa na tela do celular e vai vendo as palavras com transliteração no hebraico ou no grego"), os cartões da faixa interlinear deixaram a grade que quebrava em linhas e passaram a uma **única fileira** por versículo, com **rolagem lateral própria da faixa** — a página continua sem rolagem horizontal, só a faixa desliza. No celular, puxa com o dedo (rolagem nativa); na web, roda/trackpad e arrastar com o mouse também deslizam a fileira, e o clique num cartão continua abrindo a ficha Strong (suprimido só quando o gesto foi arrastar). Hebraico RTL: fileira começa pela direita (primeira palavra à direita) e o deslize acompanha a direção de leitura; grego LTR: começa pela esquerda. Cartões compactos e uniformes de largura proporcional (cerca de 4 visíveis no celular, 6 em telas médias e 8 na web, com beirinha do próximo cartão e barrinha de rolagem discreta indicando o deslize), altura igual na fileira, sem nome da língua na faixa; ajustes pelos três tracinhos (**Pronúncia, Significado, Gramática, Strong, Sempre aberto**), recolher/expandir por versículo, pontinho dourado, token sem Strong sem toque, temas Claro/Linho/Escuro/Preto e memoização/`content-visibility` para capítulo longo inalterados. Arquivo: `src/dalet/components/reader/ReaderInterlinearStrip.tsx` (~17 KB). Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK (CSS da fileira conferido no pacote); sem verificação visual em navegador nesta rodada — depois de publicar com a aprovação de Genildo, conferir no celular (puxar a fileira em Gênesis 1 e João 1, tocar numa palavra depois de deslizar, versículo com muitas palavras) e na web (roda, trackpad e arrastar; página sem rolagem horizontal).

**Toque no versículo abre as propriedades, não o estudo (13 dez 2026, local, aguardando publicação):** a pedido de Genildo (áudio transcrito: tocar numa parte limpa do versículo estava abrindo direto o Estudo & Exegese; tem que abrir as propriedades, com a paleta de cores para a pessoa escolher, e o estudo dentro como opção), o painel do versículo (`src/dalet/components/VerseStudyPanel.tsx`) foi reorganizado: aba "Estudo" virou **"Propriedades"** e o topo do painel agora é o texto do versículo, **"Destaque · escolha a cor"** (paleta grande; cor ativa de novo ou "Sem marcação" remove; aplicada/salva como já era) e **Favoritar, Anotar, Copiar, Compartilhar**; abaixo, **"Estudar este versículo"** (grade Strong/Hebraico-Grego/Exegese/Ref. cruzadas/Comentários/Mapas/História/Resumo + cartão "Até onde o texto vai") como opção, e só depois editor de anotação, ocorrências no original e referências cruzadas. Rodapé fixo duplicado removido. Palavra tocada continua abrindo a ficha da palavra; parte limpa/número/área do versículo abre as propriedades; tela abre limpa. Micro-barra do versículo selecionado ganhou **Copiar**. Arquivos: `VerseStudyPanel.tsx`, `ReaderVerseList.tsx`, `ReaderSheets.tsx`, `LeituraBiblicaModule.tsx` — abaixo de ~90 KB. Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK; sem verificação visual em navegador — depois de publicar, conferir no celular e no computador: tocar na parte limpa e no número (propriedades com paleta primeiro, estudo só ao escolher), tocar numa palavra (ficha), escolher cor e ver aplicada/salva, copiar/compartilhar/favoritar/anotar e modo de anotações intacto.

**Correção do toque no versículo — só a barrinha horizontal (13 dez 2026, local, aguardando publicação):** Genildo explicou que a correção anterior não era o que ele queria: tocar fora da palavra (parte limpa/número) **não** abre aba/cartão subindo de baixo para cima; abre só a **barrinha horizontal logo abaixo do versículo** com cores de destaque, compartilhar, copiar, favoritar, anotar e o ícone de Estudo & Exegese — e conforme toca nessas propriedades é que abrem as páginas correspondentes. Implementado: `handleSelectVerse`/`handleVerseNumberClick` em `LeituraBiblicaModule.tsx` só selecionam o versículo (a barrinha em `ReaderVerseList.tsx`, uma linha só, alinhada à coluna do texto, deslize lateral interno quando não couber, ordem cores → compartilhar → copiar → favoritar → anotar → Estudo & Exegese); o ícone de estudo/anotar da barrinha abre a tela de estudo (`VerseStudyPanel`) — **celular: cartão de baixo para cima; web: página inteira** por cima do Leitor com "Voltar ao Leitor" e Esc (`ReaderSheets.tsx`, portal como a ficha da palavra). Aba "Propriedades" desfeita: voltou a **"Estudo"**, e a tela de estudo não repete paleta/ações rápidas (ficam na barrinha). Palavra tocada continua abrindo a ficha; tela abre limpa; toque longo/seleção de texto não mostra a barrinha; modo de anotações intacto; temas Claro/Linho/Escuro/Preto. Arquivos abaixo de ~90 KB (este documento segue acima, para lote próprio na publicação). Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK; sem verificação visual em navegador — depois de publicar com aprovação de Genildo, conferir celular e computador: parte limpa/número (só barrinha), palavra (ficha), cor aplicada/salva, compartilhar/copiar/favoritar/anotar, estudo abrindo cartão no celular e página inteira na web.

**Fase 4, lote 1 do comentário clássico (13 dez 2026, local, aguardando publicação):** Genildo aprovou começar a Fase 4 (conteúdo editorial). Entrou **Adam Clarke (1762–1832)** como autor novo — 20 seções resumidas/traduzidas por nós do original em domínio público conferido capítulo a capítulo no Internet Sacred Text Archive (edição 1831): Gn 1 (5 seções), Sl 23 (3), Jo 1:1–18 (3), Jo 3 inteiro (4) e Rm 8 inteiro (5), em `src/dalet/data/classicCommentaryClarke.ts`. Henry, JFB, Barnes e Wesley ganharam **João 3 inteiro e Romanos 8 inteiro** (23 seções novas em `src/dalet/data/classicCommentaryPhase4.ts`, sem repetir Rm 8:28–31; fontes conferidas: Henry condensado — CPAD não consultada —, JFB/Barnes/Wesley em transcrições livres/CCEL). Total da base: **89 seções, 6 autores** (Henry 28, Clarke 20, JFB 16, Barnes 13, Wesley 11, Spurgeon 1), conferido por script sem duplicatas; Jo 3 e Rm 8 cobertos versículo a versículo por 5 autores. Base única em `classicCommentary.ts` alimenta acordeão do Descobrir, **painel Comentários do Leitor** (cartão do capítulo e ferramenta do versículo, já ligados; agora com linha de cobertura "N autores cobrem este capítulo/versículo" e referência de cada seção clicável para o Leitor) e marcadores nos números; sem cobertura, estado honesto. Método de lotes da Fase 4 registrado no `PLANO-TELA-LEITURA.md` (Etapa 5), com ordem sugerida: completar Jo 1, Evangelhos/Atos, Salmos por blocos, Pentateuco/cartas/profetas, Gill/Calvino/Mackintosh como próximos autores, e migração ao Supabase quando o volume pedir. Arquivos novos/alterados abaixo de ~90 KB (este documento segue acima, para lote próprio na publicação). Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK; sem verificação visual em navegador — depois de publicar com aprovação de Genildo, conferir Comentários em Jo 3/Rm 8 (5 autores no acordeão, Henry primeiro), Gn 1 (Clarke presente), capítulo sem cobertura (estado honesto) e referência clicável abrindo o versículo.

**Fase 4, lote 2 do comentário clássico (13 dez 2026, local, aguardando publicação):** Genildo aprovou continuar a Fase 4. **João 1:19–51 completado** nos cinco autores presentes (Henry, Clarke, JFB, Barnes, Wesley — 4 seções novas cada, 20 no total, `src/dalet/data/classicCommentaryPhase4b.ts`; fontes livres conferidas capítulo a capítulo: Henry condensado no BibleStudyTools, Clarke/JFB/Barnes no Internet Sacred Text Archive, Wesley no CCEL; CPAD/SBB nunca consultadas). **João Calvino (1509–1564) entrou como autor novo** (id `john-calvin`, depois de Clarke no acordeão), só pela tradução inglesa antiga da Calvin Translation Society (1843–1855) conferida na CCEL — tradução moderna (Torrance etc.) nunca copiada nem consultada —, com 24 seções cobrindo Gn 1 (5), Sl 23 (3), Jo 1 (6), Jo 3 (5) e Rm 8 (5) inteiros (`src/dalet/data/classicCommentaryCalvin.ts`; ressalva registrada no cabeçalho: páginas CCEL truncadas na extração foram conferidas em transcrições da mesma edição antiga). Total da base: **133 seções, 7 autores** (Henry 32, Clarke 24, Calvino 24, JFB 20, Barnes 17, Wesley 15, Spurgeon 1), conferido por script sem duplicatas nem sobreposições; Jo 1, Jo 3 e Rm 8 com 6 autores capítulo inteiro, Gn 1 com 4, Sl 23 com 6. Acordeão do Descobrir, painel Comentários do Leitor e marcadores nos números recebem o lote automaticamente pela base única. Arquivos novos/alterados abaixo de ~90 KB (este documento segue acima, para lote próprio na publicação). Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK; sem verificação visual em navegador — depois de publicar com aprovação de Genildo, conferir Comentários em Jo 1 (6 autores, capítulo inteiro), Gn 1/Sl 23 (Calvino presente) e capítulo sem cobertura. **Próximo lote sugerido:** João 2 (ou Mateus 1) nos seis autores + Gill como autor novo nos capítulos já cobertos; depois Evangelhos/Atos capítulo a capítulo.

**Fechamento da madrugada/manhã de 13 dez 2026 (registro corrigido em 13 dez 2026, 06:30 -03 — local, para ir no próximo push aprovado, sem aprovação separada só para ele):** as entradas acima marcadas "local, aguardando publicação/aprovação" foram superadas pelos fatos: Genildo aprovou uma a uma ("Sim, pode publicar no link") e estão **publicadas no link** a tela web do Leitor, o tema Linho/Pergaminho, a ficha da palavra web em página larga, o mapa bíblico em satélite, a Etapa 1 das funcionalidades da página de referência, o Resumo do livro em três módulos, a Chave Exegética, o menu Aa, a tela de leitura limpa/alinhada com barra fixa recolhível, o interlinear sob cada versículo em fileira única com deslize lateral (sem o nome "HEBRAICO"; ajustes Pronúncia/Significado/Gramática/Strong/Sempre aberto pelos três tracinhos), o áudio sem duplicar (só o fone no topo), a versão mobile no visual do Strong e a correção do toque no versículo (fora da palavra ou no número abre só a barrinha horizontal abaixo do versículo — cores, compartilhar, copiar, favoritar, anotar, estudo — sem painel subindo; estudo pelo ícone, cartão de baixo para cima no celular e página inteira na web; palavra abre a ficha, sem barrinha). **Fase 4 autorizada e em andamento:** lote 1 publicado (base 46→89 seções, 6 autores, Clarke novo com 20; João 3 e Romanos 8 com 5 autores versículo a versículo; painel Comentários do Leitor ligado à base) e **lote 2 publicado** com aprovação de Genildo às 05:45 -03 de 13 dez 2026 (base 89→133 seções, 7 autores; João 1 completo nos cinco autores anteriores e Calvino novo com 24 seções cobrindo capítulo inteiro de Gênesis 1, Salmo 23, João 1, João 3 e Romanos 8, só pela tradução antiga em domínio público). **Lote 3 autorizado por Genildo em 13 dez 2026 às 09:10 -03 ("Então continue"), publicado no link em 13 dez 2026 às 09:33 -03, após Genildo aprovar às 09:31 -03 ("Sim, pode publicar no link"):** João 2 inteiro nos seis autores presentes (27 seções, `classicCommentaryPhase4c.ts`; fontes conferidas: Henry condensado BibleStudyTools, Clarke/JFB/Barnes Sacred Texts, Wesley CCEL, Calvino CCEL 2:23–25 + transcrição da mesma edição antiga no BibleHub para 1–22) e **John Gill** (1697–1771) entrou como autor novo (30 seções: Gn 1, Sl 23, Jo 1, Jo 2, Jo 3 e Rm 8 inteiros, `classicCommentaryGill.ts`, fonte Sacred Texts, edição 1746–1763; interpolações editoriais modernas das páginas excluídas e não atribuídas a Gill). Base: **190 seções, 8 autores** (Henry 35, Gill 30, Clarke 29, Calvino 29, JFB 24, Barnes 22, Wesley 20, Spurgeon 1), conferido por script sem duplicatas nem sobreposições; Jo 1, Jo 2, Jo 3 e Rm 8 com 7 autores capítulo inteiro, Gn 1 com 5 e Sl 23 com 7. João 4 não entrou neste lote (57 seções novas já era lote grande); próximo lote sugerido: João 4 nos sete autores e seguir Evangelhos/Atos capítulo a capítulo, Salmos por blocos (Spurgeon), Pentateuco com Mackintosh, migração ao Supabase quando o volume pedir. `npx tsc --noEmit` 0 erros e `npm run build` OK; sem verificação visual em navegador registrada antes da publicação — conferência pendente de Genildo no celular: Comentários em Jo 2 (7 autores, Gill presente), Jo 1/Jo 3/Rm 8 (Gill no acordeão) e capítulo sem cobertura. Esta correção do registro (lote 3 publicado) está local e deve ir no próximo pacote publicado, sem gerar pedido de permissão separado. Continua sem resposta e sem consentimento presumido a decisão de trocar o nome visível "Gemini" por só "IA" nas telas de IA (mapa em `PENDENTE-GEMINI-CONTINUIDADE.md`); não republicar essa pergunta sem fato novo. Falta a conferência de toque de Genildo no celular das entregas da madrugada. **Lote 4 autorizado por Genildo em 13 dez 2026 às 15:29 -03 ("Continue"), pronto localmente e aguardando aprovação para publicar:** João 4 e João 5 inteiros nos sete autores que cobrem os capítulos (71 seções novas: Henry/Clarke/Calvino/Gill em `classicCommentaryPhase4d.ts`, JFB/Barnes/Wesley em `classicCommentaryPhase4e.ts`; fontes abertas e conferidas capítulo a capítulo em 13 dez 2026 — Henry condensado BibleStudyTools, Clarke/JFB/Barnes/Gill Sacred Texts, Wesley CCEL, Calvino só na tradução antiga da Calvin Translation Society via transcrição da mesma edição; CPAD/SBB/traduções modernas nunca consultadas). Lacuna honesta: Gill em Jo 5:43–47 ficou de fora porque a leitura da fonte foi limitada (HTTP 429) no v. 42 e nada foi inventado — a última seção dele cobre Jo 5:41–42; complementação pendente quando a fonte puder ser conferida. Base: **261 seções, 8 autores** (Henry 46, Gill 40, Clarke 39, Calvino 39, JFB 34, Barnes 32, Wesley 30, Spurgeon 1), conferido por script sem duplicatas nem sobreposições; Jo 1–5 e Rm 8 com 7 autores capítulo inteiro (ressalva Gill Jo 5:43–47), Gn 1 com 5 e Sl 23 com 7. Próximo lote sugerido: completar Gill Jo 5:43–47 quando a fonte liberar e seguir João 6 em diante nos sete autores; depois Salmos por blocos (Spurgeon), Pentateuco com Mackintosh, migração ao Supabase quando o volume pedir. **Lote 4 publicado no link em 13 dez 2026, após Genildo aprovar às 15:41 -03 ("Sim, pode publicar no link"). Lote 5 autorizado por Genildo em 13 dez 2026 às 15:46 -03 ("Segue nos lotes da Fase 4", escolhendo seguir na Fase 4 em vez de adiantar a IA da Fase 7 ou o offline da Fase 5), pronto localmente e aguardando aprovação para publicar:** João 6 e João 7 inteiros nos sete autores que cobrem os capítulos (94 seções novas: Henry/Clarke/Calvino/Gill em `classicCommentaryPhase4f.ts` ~66 KB, JFB/Barnes/Wesley em `classicCommentaryPhase4g.ts` ~43 KB; fontes abertas e conferidas capítulo a capítulo em 13 dez 2026 — Henry condensado BibleStudyTools, Clarke/JFB/Barnes/Gill Sacred Texts, Wesley CCEL, Calvino só na tradução antiga da Calvin Translation Society via transcrição da mesma edição; CPAD/SBB/traduções modernas nunca consultadas) e a lacuna do lote 4 foi completada: Gill em Jo 5:43–47 conferido na fonte em leitura única (sem novo HTTP 429) e incluído como seção própria, sem sobreposição com a 41–42. Base: **355 seções, 8 autores** (Henry 61, Gill 54, Clarke 52, Calvino 52, JFB 47, Barnes 45, Wesley 43, Spurgeon 1), conferido por script sem duplicatas nem sobreposições e com cobertura contínua versículo a versículo em Jo 5/6/7; Jo 1–7 e Rm 8 com 7 autores capítulo inteiro (sem ressalvas), Gn 1 com 5 e Sl 23 com 7. `npx tsc --noEmit` 0 erros e `npm run build` OK; sem verificação visual em navegador registrada antes da publicação — depois de publicar, conferir Comentários em Jo 6/Jo 7 (7 autores) e Gill presente em Jo 5:43–47. Próximo lote sugerido: João 8 em diante nos sete autores; depois Salmos por blocos (Spurgeon), Pentateuco com Mackintosh, migração ao Supabase quando o volume pedir.

**Atualização (13 dez 2026, fim da tarde — Fase 7 adiantada a pedido de Genildo, preparada localmente, SEM publicar):** depois de perguntar sobre offline, PC fraco, servidor, limite da chave e uma IA que não roube tempo de vida, Genildo disse **"Ligue a IA"** às 16:07 -03. Desenho confirmado com ele: IA gratuita **na nuvem do provedor** (Gemini/Google AI Studio primeiro; Groq/OpenRouter/Cloudflare depois, arquitetura trocável), nunca no PC/celular dele; chave **só no servidor**, nunca no app/chat/arquivo; limite gratuito por minuto/dia com parada honesta e sem cobrança automática; IA só responde o que é perguntado (sem notificação/feed/rolagem infinita/propaganda); fundamentação primeiro nas bases reais, com referências clicáveis; trava contra abuso. Preparado localmente (guia completo em `FASE7-IA.md`, sem nenhum valor de chave): **Vercel Functions** em `api/` para `/api/assistant/investigate`, `/api/exegesis/gemini-assist`, `/api/hermeneutics/gemini-assist`, `/api/bible/chapter` e `/api/bible/search`, com núcleo compartilhado em `api/_lib/` (`aiProvider.ts`, `grounding.ts`, `aiHandlers.ts`, `bibleHandlers.ts`, `vercelAdapter.ts`) e o Express local (`server.ts`, enxugado) usando o mesmo núcleo; `vercel.json` novo (`maxDuration` 60s, rewrite do SPA sem engolir `/api/`). **Modelo padrão `gemini-2.5-flash`** (plano gratuito; o antigo `gemini-4-hydrogen` do AI Studio não é modelo público da API), trocável pela variável `GEMINI_MODEL`. **Fundamentação no servidor**: ARC ±2 versículos + CVC, interlinear do versículo, verbetes Strong PT (selo IA não revisada), referências cruzadas OpenBible e até 3 comentários clássicos com crédito; sem referência, concordância real pelos termos; base que não alcança vira declaração honesta, sem invenção; fontes exibidas são as realmente consultadas pelo servidor. **Parada honesta**: sem chave 503 limpo, limite do provedor 429 com mensagem clara, erro 502 sem vazar detalhe; trava por IP (8/min, 80/dia padrão, variáveis `AI_RATE_LIMIT_*`; contador em memória por instância — teto real é o limite do provedor). **Nome visível "Gemini" virou só "IA"** nas telas (decisão pendente antiga resolvida neste pacote; rotas/nomes internos mantidos) e selo "Resposta gerada por IA a partir das bases do Dalet · não revisada" na resposta do Assistente, nos painéis de Exegese/Hermenêutica e na exportação. `.env.example` refeito sem valores. Validado localmente **sem chave**: `npx tsc --noEmit` 0 erros, `npm run build` OK, núcleo testado (503 sem chave, 403 origem estranha, 400 validação, 429 no limite, parser Jó × João). **Nada publicado e nenhuma chave mexida.** Passo único que depende de Genildo: gerar a chave gratuita no AI Studio e colar na Vercel como `GEMINI_API_KEY` (Production), avisando só "chave colada" — passo a passo simples em `FASE7-IA.md`; depois, com aprovação dele, publicar e conferir no link (Romanos 8:28 com selo/fontes/referência clicável, pergunta sem base declarando limite, painéis com selo, resto do app inalterado). Correção de registro: o lote 5 da Fase 4 foi **publicado no link** em 13 dez 2026 após aprovação de Genildo às 15:55 -03 (base 355 seções, 8 autores; Jo 1–7 e Rm 8 com 7 autores capítulo inteiro sem ressalvas); próximo lote da Fase 4 sugerido segue sendo João 8 em diante, quando ele mandar continuar.

**Fase 7 publicada e chave colada (13 dez 2026, tarde):** Genildo aprovou publicar o pacote da IA, gerou a chave gratuita no AI Studio e colou na Vercel como `GEMINI_API_KEY` (Production) — a chave nunca passou pela conversa; chaves antigas dele que estavam no GitHub público não servem e foi orientado apagá-las no AI Studio. App republicado após a chave. No teste no celular, Genildo relatou: "o assistente de investigação não tá funcionando, não tenho campo de pesquisa aonde eu possa perguntar, as fontes tão pequenas" — e antes tinha confundido a busca comum com a IA ("O que são os serafins" na busca voltou zero, porque ela procura a expressão exata). **Diagnóstico:** o campo de pergunta existia, mas enterrado abaixo de cabeçalho, abas e grade de 15 eixos, com fontes de 11–12px e cores fixas fora dos tokens dos temas. **Correção pronta localmente, aguardando aprovação para publicar:** tela do Assistente refeita com a pergunta primeiro e grande ("O que você quer perguntar?", campo 17px, exemplos tocáveis, botão "Perguntar à IA" grande), opções (passagem, Strong, 15 tipos de investigação, notas) recolhidas em "Opções", resposta logo abaixo com rolagem automática, fontes legíveis (corpo 15–17px, síntese 17px), temas pelos tokens `--dalet-*` (Claro/Linho/Escuro/Preto), estados honestos de carregando/erro/limite/sem chave, selo "gerada por IA · não revisada", fontes consultadas e referências clicáveis abrindo no Leitor mantidos; prévia das fontes virou seção recolhível abaixo da resposta. Busca comum com resultado zero ganhou cartão honesto "Perguntar à IA: “…”" que leva ao Assistente com a pergunta preenchida (`ASSISTANT_PREFILL_KEY` em `assistant/contracts.ts`, consumida uma vez). Arquivos: `src/dalet/assistant/AssistantWorkspaceView.tsx`, `InvestigationDossierView.tsx`, `contracts.ts`, `src/dalet/modules/BuscaDescobrirModule.tsx`. `npx tsc --noEmit` 0 erros, `npm run build` OK; sem verificação visual em navegador — conferência de Genildo no celular depois de publicar: menu → Pesquisa → Assistente de investigação → perguntar "O que são os serafins?" e conferir resposta com selo/fontes/referência clicável; e na busca comum, pergunta sem resultado mostrando o botão "Perguntar à IA".

**Correção do erro HTTP 500 do Assistente (13 dez 2026, fim da tarde — pronta localmente, aguardando aprovação para publicar):** depois da tela do Assistente refeita e publicada, Genildo testou "O que são os serafins?" e a tela mostrou "Erro HTTP 500 ao consultar o Assistente de Investigação." **Causa encontrada com evidência (log de runtime da Vercel):** a Function morria ao carregar com `ERR_MODULE_NOT_FOUND: Cannot find module '/var/task/src/dalet/data/classicCommentaryClarke' imported from /var/task/src/dalet/data/classicCommentary.js` — os 10 imports sem extensão de `classicCommentary.ts` (para os arquivos de lote) funcionam no Vite/tsc, mas a Vercel transpila para `.js` preservando o especificador e o Node ESM exige extensão; como a quebra era no import, nenhum try/catch das rotas alcançava e a plataforma devolvia texto cru `FUNCTION_INVOCATION_FAILED`, caindo no fallback "Erro HTTP 500" da tela. As rotas `/api/bible/*` funcionavam porque só importam com extensão. **Não era a chave** (o erro acontecia antes de qualquer chamada ao provedor, até num GET). Correção: extensão `.ts` nos 10 imports de `classicCommentary.ts` (com aviso no arquivo) e auditoria do grafo inteiro do servidor (23 arquivos) — restam só imports de tipo sem extensão, apagados na compilação. **Endurecimento:** chave recusada pelo provedor vira código próprio `invalid_api_key` (503, mensagem dizendo o que conferir: nome `GEMINI_API_KEY`, Production, chave ativa — sem vazar valor); criação do provedor e fundamentação nunca derrubam a rota (fundamentação que falha vira declaração honesta de limite); adapter da Function com try/catch final respondendo JSON honesto; telas do Assistente e da Hermenêutica sem fallback "Erro HTTP N" cru (mensagem por situação: limite, IA não ligada, falha temporária). Validado localmente sem chave real: import da Function no Node ESM OK (antes morria), GET 405, POST sem chave 503 limpo, POST com chave recusada simulada (fetch stubado, nenhuma chamada externa) 503 `invalid_api_key` sem vazar valor, `npx tsc --noEmit` 0 erros, `npm run build` OK. Arquivos: `src/dalet/data/classicCommentary.ts`, `api/_lib/aiProvider.ts`, `api/_lib/aiHandlers.ts`, `api/_lib/vercelAdapter.ts`, `src/dalet/assistant/assistantAiService.ts`, `src/dalet/hermeneutics/hermeneuticsProvider.ts` e este `CONTINUIDADE.md` (lote próprio). Depois de publicar, Genildo testa: Assistente → "O que são os serafins?" → resposta com selo/fontes/referência clicável; se a chave tiver sido apagada/trocada no AI Studio, a tela agora diz exatamente isso em vez de erro cru. Segurança: duas chaves foram expostas por Genildo em print/conversa durante a ligação da IA e ele foi orientado a apagá-las no AI Studio e usar só chave nova guardada na Vercel — nunca colar chave em conversa/print/GitHub.

**IA não respondia — modelo aposentado, não era a chave (13 dez 2026, fim da tarde — correção pronta localmente, aguardando aprovação para publicar):** depois da correção do import (HTTP 500 cru) publicada e da variável criada com o nome certo `GEMINI_API_KEY` em Production (antes estava como `CLIENT_KEY`, por isso "IA ainda não está ligada"), Genildo testou de novo e a tela mostrou a mensagem genérica "A IA não respondeu agora. Tente de novo em instantes" (502). Log de runtime da Vercel (produção, `POST /api/assistant/investigate`, deploy `dpl_CyYmfnkPv5eT8hCjESEJWDWryVSF`, 20:22 UTC): `[ai:provider] ApiError 404` — a chave foi encontrada e a chamada chegou ao provedor, que devolveu 404. Causa: o modelo padrão do código era `gemini-2.5-flash`, aposentado para usuários/projetos novos (acesso limitado a usuários antigos desde set/2026, descontinuado em nov/2026; conferido na documentação oficial de modelos/preços da Gemini API e em fontes de dez/2026) — com a chave nova de Genildo, modelo indisponível = 404, e o código tratava 404 como erro genérico. Correção local (sem push/deploy, sem tocar em chave nenhuma): padrão virou **`gemini-3.8-flash`** (gratuito atual); em 404/modelo indisponível o servidor tenta automaticamente os reservas gratuitos `gemini-3.5-flash-lite` e `gemini-4-hydrogen` (o modelo que realmente respondeu é o reportado); se todos falharem, código novo `model_unavailable` → 503 com mensagem específica pedindo troca do `GEMINI_MODEL` (handler atualizado); log passa a registrar status + código conhecido do provedor (ex.: `404 NOT_FOUND`) e o nome do modelo, nunca mensagem bruta nem segredo; removido `temperature` da chamada (parâmetro de amostragem descontinuado nas gerações atuais); resposta vazia/bloqueada distingue bloqueio do provedor. `FASE7-IA.md` ganhou seção "Trocar o modelo sem código" (onde conferir modelos gratuitos, caminho na Vercel com link direto, Key=nome/Value=valor, republicar) e `.env.example` atualizado. Validado localmente sem chave real: `npx tsc --noEmit` 0 erros, `npm run build` OK, núcleo com stub cobrindo sucesso direto, 404→reserva respondendo, todos 404→`model_unavailable`, chave recusada, limite 429, resposta vazia/bloqueada, JSON inválido e erro genérico 503 do provedor. Arquivos para publicar com aprovação de Genildo: `api/_lib/aiProvider.ts`, `api/_lib/aiHandlers.ts`, `FASE7-IA.md`, `.env.example`, `CONTINUIDADE.md`. Depois de publicar, Genildo testa: Assistente → "O que são os serafins?" → resposta com selo/fontes/referência clicável; se vier mensagem de modelo indisponível ou chave recusada, ela agora diz exatamente o que conferir. Segurança: Genildo expôs duas chaves em print/conversa em 13 dez 2026 e foi orientado a apagá-las no AI Studio e usar só chave nova colada direto na Vercel — nenhuma delas foi usada em teste nem registrada aqui.

### Assistente de investigação — tela limpa (13 dez 2026, local, aguardando publicação)

A pedido de Genildo (prints do celular), a tela do Assistente foi enxugada sem remover função: saíram o selo "IA + fontes verificáveis", o parágrafo longo de explicação (ficou só "Pergunte qualquer coisa sobre a Bíblia."), os exemplos tocáveis ("O que são os serafins?" etc.) e a aba "Perguntar" duplicada — ficou um único botão **"Pergunte à IA"** com o símbolo da IA (Sparkles), campo de pergunta grande (17px, rótulo só para leitores de tela, placeholder "Escreva sua pergunta…") logo abaixo do título, tudo visível na primeira tela do celular. Estudos salvos continuam acessíveis por link discreto ao lado da frase curta ("Estudos salvos (n)" / "Voltar à pergunta"). Opções avançadas seguem recolhidas (rótulo curto "Opções" com setinha; passagem, Strong, tipo de investigação e notas dentro). O cartão de espera "Escreva sua pergunta acima…" saiu: antes de perguntar não há cartão de resposta; carregando mostra estado compacto; a resposta aparece abaixo com selo, fontes consultadas e referências clicáveis, como antes. Largura: o módulo saiu do teto de 920px e a área central (`CentralWorkspace`) não capa mais o Assistente nos 1160px — no celular o conteúdo vai praticamente de margem a margem (respiro lateral de 12px) e na web toma a tela inteira (respiro de 40px em lg); os demais módulos e o Leitor não mudaram. Arquivos: `src/dalet/assistant/AssistantWorkspaceView.tsx`, `src/dalet/assistant/InvestigationDossierView.tsx` (só o estado vazio/carregando), `src/dalet/components/CentralWorkspace.tsx`. Servidor e chave intocados. Validado: `npx tsc --noEmit` 0 erros, `npm run build` OK; sem verificação visual em navegador nesta rodada — depois de publicar, conferir no celular (título + frase + campo + botão na primeira tela, sem exemplos, margem a margem, estudos salvos pelo link discreto) e na web (tela inteira, sem coluna estreita).

# Assistente de investigação — resposta com base interna citada, original e imagem/mapa (13 dez 2026, local, aguardando publicação)

A pedido de Genildo (13 dez 2026, 17:41 -03): ao perguntar, o app deve buscar também nos comentários internos e mencionar a fonte/autor na resposta, trazer o que já tem no aplicativo como base com a IA como complemento, trazer o hebraico/grego ligado à pergunta pesquisando no dicionário Strong, e trazer figuras/mapas de domínio público quando o texto pedir localização ou imagem (ex.: caminhada no deserto → tabernáculo e caminho do povo). Implementado sem mexer em chave: a fundamentação no servidor (`api/_lib/grounding.ts`) agora devolve, além do contexto do prompt, três seções estruturadas do que foi realmente consultado — `classicCommentaries` (autor, anos, crédito, selo, referência clicável, trecho; pelo versículo/capítulo em foco ou pelos versículos que a concordância achou para o tema; sem cobertura real na base, lista vazia e a seção não aparece — ex.: serafins/Isaías 6 ainda sem comentário na base, nada inventado), `originalWords` (verbetes dos códigos em foco/interlinear e, faltando ligação, busca por palavra-chave nas RPCs do dicionário em modo português, só verbete cuja definição contém o termo ou o singular dele — serafins→H8314, éden→H5731; original, transliteração, ocorrências, definição PT com selo IA não revisada, botão abre a ficha Strong) e `media` (curadoria fechada em `src/dalet/data/assistantMedia.ts`, um tema por resposta, até 3 itens, conferidos licença + carregamento no Wikimedia Commons em 13 dez 2026: Doré O Profeta Isaías 1866 PD para serafins; modelo do tabernáculo no Parque Timna, foto de Ruk7 CC BY-SA 3.0, + Doré A Lei no Sinai 1866 PD + mapa do Atlas rota do Êxodo para deserto/tabernáculo; Cranach O Jardim do Éden 1530 PD para Éden, sem mapa porque a localização é desconhecida; mais criação, filho pródigo, sermão do monte, Davi e Golias reaproveitando artes já conferidas, e mapas do Atlas para viagens de Paulo, caminhadas de Jesus e jornada de Abraão; tema sem imagem conferida = nenhuma seção). A instrução da IA (`api/_lib/aiHandlers.ts`) ganhou a regra de citar o comentarista pelo nome ao usar o que ele diz, sem inventar citação, com a síntese como complemento sobre a base interna. Na tela (`InvestigationDossierView.tsx`), logo abaixo da síntese: "Nos comentários clássicos" (autor citado, referência abrindo no Leitor, crédito e selo), "No original" (original grande com direção certa, transliteração, ocorrências, botão Strong) e "Imagem e mapa" (imagem com legenda honesta e crédito visível; mapa com botão "Abrir no Atlas bíblico" enquadrado via `dalet_reader_atlas_focus_v1`, ponte nova `openAtlas` no módulo do Assistente). Exportação/cópia em Markdown inclui as três seções. Fontes consultadas continuam sendo as realmente consultadas pelo servidor, incluindo imagem/mapa curado quando exibido. Validado: `npx tsc --noEmit` 0 erros, `npm run build` OK, núcleo testado com stub sem rede/chave (serafins: H8314 + Doré, sem comentário inventado; Romanos 8:28: Henry/JFB/Clarke/Calvino citados com crédito e selo + G1492, sem mídia solta; deserto: tabernáculo CC BY-SA + mapa do Êxodo; Éden: H5731 + Cranach, sem mapa inventado; tema sem mídia: lista vazia). Sem verificação visual em navegador nesta rodada. Arquivos: `src/dalet/data/assistantMedia.ts` (novo), `api/_lib/grounding.ts`, `api/_lib/aiHandlers.ts`, `src/dalet/assistant/contracts.ts`, `src/dalet/assistant/assistantAiService.ts`, `src/dalet/assistant/InvestigationDossierView.tsx`, `src/dalet/assistant/savedStudiesStore.ts`, `src/dalet/modules/AssistenteInvestigacaoModule.tsx`, `CONTINUIDADE.md`. Depois de publicar, Genildo testa: "O que são os serafins?" (verbete + gravura de Doré, sem seção de comentários por falta de cobertura em Isaías), "Como foi a caminhada do povo no deserto e o tabernáculo?" (modelo do tabernáculo + Sinai + mapa), "Qual o significado de Éden em hebraico antigo?" (H5731 + Cranach) e "Explique Romanos 8:28" (comentaristas citados pelo nome).

# Atlas bíblico no estilo aplicativo de mapas (13 dez 2026, local, aguardando publicação)

A pedido de Genildo (13 dez 2026, 17:50 -03: os traços do mapa estavam muito "endurecidos" e ele quer um mapa no estilo Google Maps), o Atlas foi refeito sem copiar marca, ícones nem dados do Google: motor **MapLibre GL** (código aberto, dependência nova `maplibre-gl` no `package.json`, carregada sob demanda só nesta tela — chunk separado no build) com **alternância Mapa/Satélite** no canto do mapa (escolha salva em `dalet_atlas_basemap_v1`; padrão Mapa). **Fundo Mapa:** OpenFreeMap, estilo Liberty (`tiles.openfreemap.org/styles/liberty`) — gratuito, sem chave, sem conta e sem limite de visualizações na instância pública (conferido em 13 dez 2026); dados OpenStreetMap, atribuição visível no mapa ("OpenFreeMap © OpenMapTiles · Dados © OpenStreetMap", com link para a página de direitos do OSM) e no rodapé. CARTO Basemaps foi descartado porque passou a exigir chave de API (gratuita, mas é mais uma conta/chave para Genildo); Esri já tinha sido descartado antes pelos termos. **Fundo Satélite:** o mesmo Sentinel-2 cloudless 2016 da EOX (CC BY 4.0) de antes, como camada raster por cima do mapa-base e por baixo das rotas, com crédito próprio quando ativo. **Rotas suaves:** traçado curvo (Catmull-Rom passando por todas as paradas) com contorno branco, pontas e junções arredondadas e largura que cresce com o zoom, como rota de aplicativo de mapas — continua esquemático, ligando as paradas na ordem do relato, dito no crédito (`MAP_CREDIT` atualizado com as duas fontes). **Marcadores** redondos com borda branca e nome da cidade em português numa pílula legível (clara no Mapa, escura translúcida no Satélite); nomes de mares em português nos dois fundos e de regiões no Satélite (no Mapa, os rótulos do fundo já nomeiam países/regiões). Arrastar com inércia, pinçar, roda e botões +/−/enquadrar com zoom fracionário suave; cartão da cidade, legenda clicável, lista de paradas numerada e "Abrir no Leitor" inalterados. **Enquadramentos preservados:** mini-mapa do Leitor e botão "Abrir no Atlas" do Assistente continuam abrindo na rota/região certa via `dalet_reader_atlas_focus_v1` (zoom do foco convertido da escala antiga de tiles de 256px para a do MapLibre, um nível abaixo, mesmo enquadramento; créditos do mapa no Assistente atualizados em `assistantMedia.ts`). **Sem rede:** se o fundo não carregar, cai para contorno de costa desenhado com rotas suaves e cidades tocáveis + aviso honesto, como antes. Coordenadas e conteúdo inalterados (OpenBible.info CC BY 4.0 e Pleiades CC BY 3.0 creditados). Arquivos: `src/dalet/atlas/SatelliteAtlasView.tsx` (reescrito, ~32 KB; nome do arquivo/export mantido para não mexer no módulo), `src/dalet/atlas/journeyMaps.ts` (crédito), `src/dalet/data/assistantMedia.ts` (crédito/legenda do mapa), `package.json` (dependência `maplibre-gl`; `package-lock.json` regenerado local, não precisa publicar). Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK (MapLibre em chunk separado, só baixa ao abrir o Atlas). Sem verificação visual em navegador nesta rodada — depois de publicar, Genildo confere no celular: abrir o Atlas (fundo Mapa limpo, mar azul claro, rotas curvas coloridas), alternar Mapa/Satélite, arrastar/pinçar, tocar numa cidade (Filipos/Éfeso/Malta) e abrir a passagem, trocar de rota nos chips e conferir o mini-mapa do Leitor abrindo enquadrado.

### Atlas em tela cheia estilo aplicativo de mapas + três fundos + fundo que não carregava corrigido (13 dez 2026, local, aguardando publicação)

A pedido de Genildo, com print do Google Maps como referência de experiência (sem marca, ícones ou dados do Google): o Atlas agora abre com o **mapa ocupando praticamente a tela** no celular (margem a margem, altura da janela menos barras do app; na web, tela inteira), controles flutuando por cima (chips de rota roláveis no topo, seletor de fundo, zoom/enquadrar) e **cartão inferior deslizável** de baixo para cima com as especificações bíblicas — sem cidade selecionada: título da rota, subtítulo, legenda das cores e paradas numeradas tocáveis; com cidade: nome, referência, rota e número da parada, nota, "Abrir [ref] no Leitor" e parada anterior/próxima. O cartão recolhe/expande pela alça. **Três modelos de fundo para escolher**, escolha salva no aparelho (`dalet_atlas_basemap_v1`): **Mapa** (OpenFreeMap Liberty, dados OpenStreetMap), **Relevo** (terreno sombreado `terrain_3857` da EOX + camada de nomes/divisas `overlay_3857` da EOX — relevo visível, mar azul, nomes legíveis) e **Satélite** (Sentinel-2 cloudless 2016 da EOX, CC BY 4.0, + nomes da EOX). Todos gratuitos, sem chave/conta, crédito do fundo ativo visível no mapa e crédito completo no cartão (`MAP_CREDIT` em `journeyMaps.ts`; crédito do mapa no Assistente atualizado em `assistantMedia.ts`). **Causa do fundo que não carregava no aparelho dele:** a camada antiga do satélite (`s2cloudless-2016_3857`) foi aposentada pelo provedor e devolve 404 — conferido no capabilities da EOX em 13 dez 2026; a camada atual do mesmo mosaico 2016 (CC BY 4.0; 2018+ é CC BY-NC-SA, não usar) é `s2cloudless_3857`, corrigida no Atlas e também no mini-mapa do Leitor (`ReaderChapterCards.tsx`, `ReaderBookSummary.tsx`, que usavam a mesma camada morta). **Endurecimento:** o estilo do fundo Mapa é buscado com prazo de 9s e uma nova tentativa; se não vier, o mapa abre direto no Relevo com aviso (antes, qualquer erro antes do carregamento derrubava para o contorno); ladrilho isolado falhando não derruba nada — só após 10 falhas seguidas do fundo ativo troca sozinho para o próximo fundo com aviso; contorno de costa só quando nenhum fundo carrega, com botão "Tentar de novo" (remonta o mapa) e aviso honesto; vigia de 25s avisa se estiver demorando. Rotas curvas suaves, marcadores e nomes em português, coordenadas creditadas (OpenBible.info CC BY 4.0, Pleiades CC BY 3.0), traçado esquemático dito no crédito, mini-mapa do Leitor e "Abrir no Atlas" do Assistente enquadrando como antes. Arquivos: `src/dalet/atlas/SatelliteAtlasView.tsx` (~44 KB), `src/dalet/atlas/journeyMaps.ts` (crédito), `src/dalet/components/CentralWorkspace.tsx` (Atlas de margem a margem), `src/dalet/components/reader/ReaderChapterCards.tsx` e `ReaderBookSummary.tsx` (camada do mini-mapa), `src/dalet/data/assistantMedia.ts` (crédito). Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK, ladrilhos dos três fundos conferidos com HTTP 200 em zooms 4/5/7 na região do Mediterrâneo. Sem verificação visual em navegador nesta rodada — depois de publicar, Genildo confere no celular: Atlas em tela cheia, alternar Mapa/Relevo/Satélite, cartão inferior recolhendo/expandindo, tocar numa cidade e abrir no Leitor, parada anterior/próxima, e o fundo carregando no 4G dele.

**Atualização 13 dez 2026 (Atlas limpo, só símbolos — local, aguardando aprovação para publicar):** Genildo testou o Atlas publicado e achou poluído (print: chips de rota com nomes no topo, seletor Mapa/Relevo/Satélite com nomes, balão "Carregando o mapa...", crédito grande e cartão inferior ocupando metade da tela — "aparece tudo menos o mapa"). Pediu mapa ocupando a tela inteira, só uma parte pequena embaixo, de preferência só símbolos e não nomes, com os tipos de mapa atrás do símbolo de folhas empilhadas (camadas) que abre os ícones. Feito em `src/dalet/atlas/SatelliteAtlasView.tsx` + `src/dalet/components/CentralWorkspace.tsx` (Atlas sem respiro inferior, sem rolagem da página): mapa ocupando toda a área visível acima da navegação inferior no celular (`100dvh-120px`) e a tela inteira na web; controles flutuantes mínimos no canto direito, só símbolos redondos — camadas (folhas empilhadas desenhadas pela biblioteca de ícones do app, genérico, sem marca do Google) abrindo painel pequeno com Mapa/Relevo/Satélite, rota (símbolo de trajeto) abrindo painel pequeno com as rotas, e zoom +/−/enquadrar; tocar no mapa fecha o painel aberto. Cartão inferior recolhido por padrão (só alça + título curto da rota, ~68px), expandir pela alça traz as especificações bíblicas completas (legenda, paradas, cidade, referência, "Abrir no Leitor", crédito completo `MAP_CREDIT`); tocar numa cidade abre o cartão já expandido com as especificações dela. Carregamento virou indicador circular pequeno sem texto; crédito do fundo ativo pequeno e discreto no canto inferior direito, sempre visível (crédito completo dentro do cartão). Mantidos: três fundos abertos e gratuitos com crédito, troca automática de fundo quando um falha com aviso honesto compacto, contorno de reserva só quando nenhum carrega, nomes em português, coordenadas creditadas e traçado esquemático dito no crédito, mini-mapa do Leitor e "Abrir no Atlas" do Assistente enquadrando (padding do enquadramento ajustado aos controles novos). Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK. Sem verificação visual em navegador nesta rodada — depois de publicar, Genildo confere no celular: mapa ocupando a tela, só símbolos no canto, camadas abrindo os três tipos, rota pelo símbolo, cartão recolhido expandindo pela alça e cidade tocada abrindo as especificações.

**Atualização (13 dez 2026, noite — LOCAL, aguardando aprovação de Genildo para publicar):** base do **Atlas + linha do tempo com raio-X da cidade**, a pedido dele (mapa relacionado à linha do tempo desde as origens até a igreja contemporânea; tocar na cidade abre todo o assunto dela). Novo `src/dalet/atlas/atlasTimeline.ts` (~21 KB): 7 épocas — Origens e patriarcas, Êxodo e conquista, Juízes e monarquia, Impérios e exílio, Entre os Testamentos e Jesus, Igreja primitiva, História da igreja até hoje — com datas aproximadas rotuladas "cerca de"/debatidas; prontas nesta base as que já tinham rota (Abraão em Origens, Êxodo, Jesus, Paulo na Igreja primitiva), as outras três honestamente "em preparação", sem fingir cobertura, só enquadrando a região. Faixa discreta da linha do tempo dentro do cartão inferior (arrastar o controle ou tocar no nome da época muda rotas e enquadramento juntos; nomes deslizam dentro da faixa, página sem rolagem horizontal; mapa continua em tela cheia, só símbolos). Eventos da época (15, com referência) no cartão expandido: tocar enquadra o mapa no lugar e abre a passagem no Leitor. **Raio-X da cidade**: as 59 paradas únicas das rotas atuais têm perfil (nome atual/identificação com ressalva quando debatida, resumo nosso com selo "não revisado", personagens ligados, linha do tempo própria da cidade juntando todas as passagens dela nas rotas, cada referência clicável abrindo no Leitor); 13 com imagem conferida no Wikimedia Commons em 13 dez 2026 (licença + crédito visível, legenda honesta foto atual/ruína/gravura): Antioquia da Síria, Filipos, Tessalônica, Atenas, Corinto, Éfeso, Jerusalém, Roma, Monte Sinai (gravura de Doré), Belém, Nazaré, Cafarnaum e Ur — cidade sem imagem conferida mostra o raio-X sem imagem, nunca imagem errada ou sem crédito. **Apresentação (ajuste dele no mesmo dia):** no celular a aba sobe de baixo para cima; na web (1024px+) abre **pop-up ao lado do ponto clicado**, com efeito de abertura, mapa visível atrás, sem borrão e sem escurecer a tela, posição ajustada para caber, rolagem dentro do pop-up, fechar volta ao mapa como estava (pop-up acompanha o ponto se o mapa se mover). Mantidos: três fundos com crédito, troca automática de fundo, contorno de reserva (agora também em época sem rota), coordenadas creditadas e traçado esquemático, mini-mapa do Leitor e "Abrir no Atlas" do Assistente enquadrando já na época certa da rota. Arquivos: novo `atlasTimeline.ts`, `SatelliteAtlasView.tsx` (~62 KB) e animação do pop-up em `src/index.css`. Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK, cobertura conferida por script (59/59 paradas com perfil, 13 com imagem). Sem verificação visual em navegador nesta rodada.
**Plano de lotes do Atlas + linha do tempo (por época, um lote conferido por vez, como na Fase 4):** 1) Juízes e monarquia — tribos de Israel (só com polígonos de fonte aberta conferida), batalhas dos juízes, reino unido e dividido com capitais; 2) Impérios e exílio — extensão de Assíria/Babilônia/Pérsia por ano aproximado, deportações e retorno; 3) Origens completa — Éden/Mesopotâmia como região e tradição rotulada, dispersão dos povos (Gn 10), Isaque e Jacó; 4) Entre os Testamentos — gregos, macabeus e romanos antes de Jesus; 5) Igreja primitiva completa — Pentecostes, dispersão, igrejas das cartas e as 7 igrejas do Apocalipse; 6) História da igreja em blocos de séculos — expansão, concílios, Reforma, missões e presença contemporânea por país (só com dado aberto conferido e datado); 7) camadas que acendem/apagam (batalhas, reinos, cidades, profetas, templos) e imagens do raio-X para as demais cidades, lote a lote com licença e crédito. Nada entra sem fonte aberta conferida, data aproximada rotulada e crédito; época sem lote continua "em preparação".

**Correção do Atlas girando em loop infinito (13 dez 2026, noite — LOCAL, aguardando aprovação de Genildo para publicar):** Genildo testou o Atlas publicado no celular (Android, 4G, print 18:22) e o mapa ficou rodando sem nunca abrir — fundo vazio, indicador circular girando, linha do tempo e cartão funcionando. **Causa real, conferida:** o worker do MapLibre GL não era emitido no build. O MapLibre procura `./maplibre-gl-worker.mjs` ao lado do chunk dele; como o nome é calculado em tempo de execução, o Vite não emitia o arquivo, e em produção esse URL caía no rewrite do SPA e devolvia o `index.html` (conferido com requisição real: HTTP 200 `text/html`). Sem worker, nenhum ladrilho (vetorial ou raster) é processado, o evento `load` nunca dispara e, como rotas/cidades/indicador dependiam dele, nada desenhava. Ou seja: o Atlas com MapLibre nunca carregou em produção em aparelho nenhum — as rodadas anteriores não tiveram verificação visual em navegador, e o print anterior dele (contorno de reserva) já era esse mesmo problema disfarçado. Os URLs de estilo/ladrilhos estavam certos (estilo Liberty, TileJSON, ladrilho vetorial datado, relevo/satélite/nomes da EOX todos HTTP 200 conferidos). **Correção:** importar o worker com `?url` (`maplibre-gl/dist/maplibre-gl-worker.mjs?url`, arquivo autossuficiente de ~525 KB) para o Vite emiti-lo com hash em `dist/assets/` e apontar com `maplibregl.setWorkerUrl(...)` antes de criar o mapa — conferido no build: asset emitido, referenciado como `/assets/maplibre-gl-worker-<hash>.mjs` e servido como `text/javascript`. **Endurecimento do ciclo de vida** (decisões puras e testáveis em novo `src/dalet/atlas/atlasBasemapFallback.ts`): a montagem (fundos raster, rotas, cidades, enquadramento) acontece em `style.load` — idempotente, também ouvindo `load` e conferindo `isStyleLoaded()` — então rotas e cidades aparecem mesmo se os ladrilhos demorarem, sem depender da primeira renderização completa; vigia com prazo máximo de 40s desde o início da tentativa encerra o carregamento com o contorno de reserva + aviso honesto + "Tentar de novo" (antes o vigia de 25s só mostrava aviso e o indicador girava para sempre; se o mapa carregar depois da reserva, a montagem limpa a reserva); erros de ladrilho contam em janela móvel de 15s sem zerar a cada `idle` (antes falhas espaçadas nunca atingiam o limite), cada fundo falhado sai da fila na tentativa e a troca é limitada (Mapa → Relevo → Satélite → reserva, sem loop nem reinicialização; troca manual nas camadas continua possível e zera a contagem). Mantidos: tela cheia só símbolos, três fundos com crédito, linha do tempo em 7 épocas, raio-X (celular de baixo para cima, web pop-up), mini-mapa do Leitor e Assistente enquadrando. Arquivos: `src/dalet/atlas/SatelliteAtlasView.tsx`, novo `src/dalet/atlas/atlasBasemapFallback.ts`, `CONTINUIDADE.md`. Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK com o worker emitido no `dist`, e simulação do ciclo de vida com falha de fundo (8/8: vigia encerra com reserva e indicador some, erros espaçados na janela derrubam o fundo, erros isolados não derrubam, troca limitada sem loop). Sem verificação visual em navegador nesta rodada (sem Chromium no ambiente) — a conferência que vale é no celular de Genildo depois de publicar: abrir o Atlas e o mapa desenhar (fundo, rotas coloridas e cidades), alternar Mapa/Relevo/Satélite nas camadas, arrastar a linha do tempo e tocar numa cidade para o raio-X. **Lição registrada:** biblioteca com worker próprio exige conferir no `dist` se o arquivo do worker foi emitido e servido como JavaScript; build verde e tsc limpo não provam que o mapa abre.

**Atualização (13 dez 2026, noite — Atlas, altura do mapa, publicação aprovada por Genildo, aguardando conferência no link):** depois da correção do worker publicada no commit `f61bee68f5c2dc23870940a9280503a25af24736`, o Atlas deixou o giro infinito, mas no link desenhou só numa faixa estreita no topo, com o resto da área vazia — confirmado em computador a 1920 px e no celular de Genildo. Causa conferida no código e no CSS instalado: `.maplibregl-map` põe `position:relative` no recipiente e, por não estar numa camada do Tailwind, vence o `absolute` da tela; só com `inset-0`, a altura encolhia. Correção em `src/dalet/atlas/SatelliteAtlasView.tsx`: recipiente com `h-full w-full` explícitos, `map.resize()` ao montar e `ResizeObserver` recalculando quando a área muda, com desconexão na limpeza. Mantidos worker, três fundos com crédito, rotas, linha do tempo e raio-X. Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK e worker do MapLibre emitido no `dist`. Sem prova visual local nesta rodada; depois de publicar, conferir no link e no celular de Genildo se o mapa preenche a tela, alterna fundos e abre cidade/raio-X.

**Atualização (13 dez 2026, noite — Atlas, marcadores das cidades, publicação aprovada por Genildo):** a correção da altura foi publicada no commit `24f6a93e96ed6ac9dc5eec42913b6d788053c5fd` e conferida no link a 1920×959: o mapa preenche a área, fundos Mapa/Satélite e raio-X funcionaram, mas os marcadores das cidades estavam deslocados para leste (Roma cerca de 1.450 px, Malta 1.290 px, Filipos 460 px, com a altura quase certa), enquanto a linha da rota terminava na Roma geográfica. Causa conferida no código e no CSS instalado: o botão de cada cidade forçava `position:relative` inline, vencendo o `position:absolute;top:0;left:0` com que o MapLibre prende o marcador à coordenada; os botões de 34 px entravam em fileira e cada um empurrava os seguintes. Correção em `src/dalet/atlas/SatelliteAtlasView.tsx`: tirar o `position:relative` do botão, mantendo tamanho, ponto e rótulo (o marcador absoluto já é a âncora). Reconferir no link Roma, Malta, Filipos e as linhas, e no celular de Genildo. Lição: nunca pôr `position` no elemento entregue ao `Marker` do MapLibre.

**Atualização (13 dez 2026, noite — Atlas, primeiro lote de lugares, local, aguardando aprovação de publicação):** Genildo decidiu ampliar só os lugares do Atlas interativo (sem galeria de atlas histórico, sem mexer nas rotas) e aprovou preparar o lote confiável do OpenBible.info Bible Geocoding Data (CC BY 4.0, crédito no Atlas e no cartão). Critérios: tem versículo; melhor identificação sem modificador; ponto real; povoado/monte/colina/fonte/poço/ilha; confiança efetiva ≥800 (time_total limitado a 1000 × caminho de resolução); sem coordenadas OpenStreetMap/Google; precisão ≤1 km; um ponto por sítio moderno; fora as paradas das rotas. Reprodução exata da auditoria: 201 registros → 177 sítios → 129 candidatos novos. Exclusões: Zafon e Gadara (sem nome próprio na ARC), Gerasa (só “gerasenos”), Dã (ver pendência abaixo) e Ribla (licença da coordenada acadêmica não clara). **Total real: 124 lugares novos** (112 povoados, 6 montes, 5 colinas, 1 fonte), nomes conferidos um a um na ARC do app, grafia ARC, homônimos com qualificador (Carmelo cidade/Monte Carmelo, Caná de Aser, dois Socós, Jericó do Novo Testamento etc.); tabela completa com versículo de prova em `ATLAS-LUGARES-LOTE1.md`. Dados estáticos em `src/dalet/atlas/biblePlacesData.ts` (sem SQL), camada GeoJSON de círculos do MapLibre em `biblePlacesLayer.ts` (pontos a partir do zoom 5,5; pontos dentro de Jerusalém/Atenas só a partir de 10,5), busca por lupa do Atlas inteiro e cartão simples em `BiblePlacesPanels.tsx` (a busca acha também as cidades das rotas atuais, uma entrada por lugar mesmo em várias rotas, e cidade da rota leva o mapa ao ponto e abre o raio-X existente, trocando época/rota só se ela não estiver na tela; lugar novo abre o cartão com nome, tipo, local moderno provável, confiança em palavras, até 5 referências abrindo no Leitor pelo mesmo caminho do raio-X); integração mínima em `SatelliteAtlasView.tsx`. Rotas, épocas, raio-X, fundos, worker e correções de altura/marcadores intactos. **Pendência separada, não corrigida nesta etapa:** a coordenada atual de Cesareia de Filipe está praticamente sobre Tel Dã (cerca de 40 m; o lugar certo fica a ~3,8 km); Dã ficou fora do lote e a correção exige etapa própria aprovada por Genildo. Lugares novos não aparecem no contorno de reserva sem rede (a busca ainda abre o cartão e o raio-X das cidades das rotas). Validado localmente: script de dados (ids únicos, faixa de coordenadas, sem OSM/Google, sem duplicata de sítio, book_id válidos, prova de cada nome), `npx tsc --noEmit` 0 erros, `npm run build` OK com worker do MapLibre no `dist`. Sem prova visual local; depois de publicar com aprovação, conferir no link (pontos ao aproximar, busca Babilônia/Megido e Jerusalém/Corinto a partir de outra época, cartão e raio-X, abrir passagem, troca de fundo) e o toque no celular de Genildo.

**Atualização (13 dez 2026, noite — seta de retorno em toda página, LOCAL, aguardando aprovação de publicação):** Genildo pediu seta de retorno à página anterior em toda a página. Inventário: o app não tem rotas; troca de tela é estado central no `DaletShell` (34 módulos no registro), e o voltar do navegador saía do app. Só o Descobrir tinha seta própria (ia só para a inicial); léxicos têm "Voltar à lista" interno, banner de contexto tem "Voltar para [referência]" e paginações têm Anterior — nenhum é retorno de página, todos mantidos. Feito: pilha de navegação pura e testável em `src/dalet/navigation/navigationHistory.ts` (retrato = módulo + subfoco do menu + ferramenta selecionada + aba + rolagem da área central; mesma página não empilha; sem anterior cai na inicial), ligada no ponto central do `DaletShell` cobrindo menu, abas inferiores, cabeçalho e todas as pontes entre módulos, espelhada no histórico do navegador (`pushState`/`popstate` por profundidade): a seta e o voltar do navegador/Android andam juntos, e o avançar também. Seta única `src/dalet/ui/DaletBackArrow.tsx` (44px, "Voltar"): no cabeçalho do app em todo módulo exceto a inicial (inclui o Atlas, cujo cabeçalho fica acima do mapa — nenhum símbolo novo sobre o mapa, lupa/camadas/linha do tempo intactos) e no cabeçalho próprio do Leitor, expandido e na faixa recolhida, sem mexer em seletor, Aa, א/α nem chave de boca. A seta antiga do Descobrir saiu para não duplicar. Painéis, folhas, cartões e modais continuam fechando como já fechavam, sem seta duplicada. Limites honestos: a pilha é de páginas (módulo/subfoco), não de estados internos — voltar remonta o módulo, então busca digitada, filtros, zoom do mapa e rolagem interna do Leitor na web não são restaurados; posição do Leitor volta pelo que já é salvo no aparelho e a rolagem da área central é restaurada quando a tela já carregou. Recarregar a página zera a pilha (app abre na inicial). Validado localmente: lógica da pilha 10/10, `npx tsc --noEmit` 0 erros, `npm run build` OK com worker do MapLibre no `dist`. Sem prova visual local; depois de publicar com aprovação, conferir no link e no celular de Genildo (seta em cada tela, Atlas→Leitor→voltar cai no Atlas, botão voltar do Android, Leitor sem aperto no título).

**Atualização (13 dez 2026, noite — música instrumental da leitura, publicação aprovada):** Genildo aprovou preparar localmente e depois aprovou publicar os MP3 pela página do GitHub, o código pelo caminho normal, o deploy na Vercel e a conferência no link. Cinco faixas escolhidas de ouvido, Kevin MacLeod/Incompetech em CC BY 4.0, créditos conferidos no catálogo e no gerador oficiais (todas com ISRC): Gymnopedie No. 1 (composição de Erik Satie), Meditation Impromptu 01/02/03 e Morning. MP3 oficiais recomprimidos para 96 kbps estéreo em `public/musicas/` (cerca de 12,7 MB no total; alteração indicada no crédito da tela), para serem arquivos estáticos do próprio app na Vercel, sem cartão, sem Supabase e sem SQL; o rewrite do SPA em `vercel.json` passou a excluir `musicas/`. Desligada por padrão, sem autoplay e sem baixar áudio antes do toque: nota musical no cabeçalho do Leitor na web, item “Música instrumental” na chave de boca no celular, folha de baixo para cima no celular e cartão flutuante na web, duração, tocar/pausar, volume baixo inicial, sequência ou repetir, crédito visível com licença, erro honesto com “Tentar de novo”. Player em loja externa (`readerMusicService.ts`) desenhado pelo shell (`ReaderMusic.tsx`), continuando entre capítulos e telas, barra compacta com próxima e X, acima da navegação inferior e da barra de narração quando ela está aberta; abaixa durante a voz do aparelho e volta ao volume escolhido. Preferências salvas no aparelho sem tocar ao abrir. Sem offline nesta etapa; tela bloqueada/segundo plano só no celular real. **Publicação:** o conector GitHub só envia texto, por isso os 5 MP3 entraram pela interface web do GitHub no commit `458dc52a3cf1a6630ff69b1817291bc20fc2de7e`, conferidos só os arquivos certos nos tamanhos esperados; o código de texto vai em lotes pequenos nesta mesma etapa, seguido de deploy manual na Vercel e conferência dos arquivos no link. Validado localmente: `npm run lint` 0 erros, `npm run build` OK, 5 MP3 no `dist/musicas/` servidos localmente como `audio/mpeg`. Toque, som, tela bloqueada e segundo plano no celular de Genildo ainda não confirmados.

**Atualização (14 dez 2026 — transição suave e barras escondíveis, publicação aprovada):** Genildo testou a música com a narração, achou excelente e aprovou preparar localmente duas melhorias. (1) “Transição suave sem pausa” ligada por padrão, com interruptor no painel e preferência salva: mistura de 6 segundos entre faixas (potência igual), descontando o silêncio medido no fim de cada MP3 e o silêncio inicial de Meditation Impromptu 01; a próxima só prepara faltando cerca de 20 segundos e, se a rede atrasar, a faixa termina normal sem laço de erro — zero absoluto não é promessa em rede móvel/tela bloqueada. Vale em sequência e ao repetir; troca manual continua imediata; volume e abaixamento durante a voz seguem valendo. (2) Barras da música e da narração escondíveis por setinha, sem pausar nem perder versículo/destaque/rolagem; ficam nota musical/fones no topo com pontinho quando tocando, toque mostra/esconde, inclusive cabeçalho recolhido e nota fora do Leitor se a música continua. Erro faz a barra reaparecer; X continua encerrando. Sem SQL, biblioteca nova ou mexida nos MP3. Validado localmente com lint/build; sem prova visual, de toque, som ou celular — risco principal é o título do Leitor no celular apertar com a nota presente e livro de nome longo. Genildo aprovou publicar: código em lotes pequenos nesta mesma etapa, deploy manual na Vercel e conferência no link; toque, som e celular continuam sem prova até o teste dele.

**Atualização (14 dez 2026 — cartões do Leitor rolando com o texto, publicação aprovada):** pedido de Genildo aprovado para preparar localmente. Só o `ReaderChapterCards` (mini-mapa, Resumo do livro, Chave Exegética e Comentários) saiu do bloco `sticky` de `LeituraBiblicaModule.tsx` e entrou logo abaixo, na mesma coluna, rolando com o texto no celular e na web, sem mudar desenho, dados ou destinos. Parado no topo fica só o cabeçalho completo (modo estudo, ferramentas/propriedades, música, áudio e tudo acima) ou a faixa fina recolhida; a barra de anotações continua no sticky quando ativa. Cartões presentes também com cabeçalho recolhido, escondidos só no modo de anotações; rótulos de recolher corrigidos para só “cabeçalho” (inclusive seta mobile). Fundo opaco/linha divisória preservados, respiro pelo `space-y-3` da coluna sem margem própria, altura medida e `scroll-margin` continuam automáticos. Não mexido: barras escondíveis de música/voz, coluna lateral `xl+` da web larga, botão circular de anotações, seletores/painéis e comportamentos corrigidos do Leitor. Sem SQL nem biblioteca nova. Validado localmente com lint/build; sem prova visual, interativa ou de celular até o teste de Genildo. Genildo aprovou publicar: código em lotes pequenos nesta mesma etapa, deploy manual na Vercel e conferência no link; prova visual, interativa e de celular continuam pendentes do teste dele.

**Atualização (14 dez 2026 — janelas web arrastáveis/gaveta/tela cheia, publicação aprovada):** pedido de Genildo; após o resumo da preparação local, ele aprovou publicar nesta mesma etapa, com código em lotes pequenos, deploy manual na Vercel e conferência no link. Abaixo de 1024px a casca continua folha de baixo para cima com alça, arraste vertical, expandir e fundo atual, sem botões novos. Na web (≥1024px), as 28 telas do `DaletBottomSheet` e as ferramentas de estudo do Leitor usam a mesma casca não modal, sem borrão, escurecimento ou camada atrás: texto descoberto clicável/selecionável/rolável, clique fora não fecha, Esc só na janela focada (tela cheia restaura primeiro), foco inicial/devolução. Cada janela pode ser popup arrastável só pelo cabeçalho para qualquer canto dentro da janela, gaveta lateral direita sobreposta de altura total (uma por vez; fixar outra devolve a anterior a popup) ou tela cheia da janela do app com restauração exata de modo/posição. As 28 abrem popup; estudo abre gaveta de 460px sem bloquear, ou popup se a gaveta estiver ocupada. Escolha só enquanto aberta, sem preferência salva nem redimensionar bordas. Camadas: seletor z-100, páginas/“Até onde” z-80, estudo z-70, demais/música z-50, última tocada sobe dentro da faixa. Detalhes 1024–1279px entra; ≥1280px continua coluna fixa. Páginas inteiras de estudo do versículo/ficha da palavra, Aa, música, Atlas, Palavra de hoje e cartão de rota não foram mexidos. Seletor com altura web definida e livros em 2 colunas na gaveta; ajustes dirigidos de grade nos léxicos e rolagem única em Simbolismo/Tabernáculo na web. Anotação congela livro/nome/capítulo/versículo/texto/tradução ao abrir; salvar/apagar/desfazer pela referência completa mesmo trocando o texto atrás, e rascunho alterado não é substituído nem descartado em silêncio (salvar ou “Descartar alterações”); trocar de módulo ainda perde o não salvo. Sem SQL nem biblioteca nova. Sem prova visual, interativa ou de celular até o teste de Genildo.

**Atualização (14 dez 2026 — cabeçalho web do Leitor numa linha só, publicação aprovada):** pedido de Genildo a partir de print de referência (só arranjo; sem marca, sino ou função que o Dalet não tenha). Na web (≥1024px), só a faixa fixa do cabeçalho saiu da coluna de 800px e alargou até 1120px, centrada na largura real da área de leitura; título à esquerda (seta de retorno, testamento, livro/capítulo tocável, subtítulo) e todas as ferramentas atuais do Dalet à direita na mesma linha, na ordem de sempre (Modo Estudo, capítulo anterior/próximo, narração, música, Aa, א/α, anotações, ARC/CVC, busca, compartilhar), sem remover nem duplicar nada. Texto, cartões, fileira/coluna de ferramentas de estudo e barras continuam em 800px; recolhido e barra de anotações centrados em 800px dentro da faixa; setinha de recolher flutuando à direita da faixa, no respiro. A faixa é o contêiner de largura (`lg:@container`): abaixo de ~980px de faixa compacta (texto “Modo Estudo” some e fica o interruptor com nome acessível/dica, subtítulo curto “31 versículos · ARC/CVC”, título um degrau menor, respiros menores) e, quando nem compacto cabe (~800px de faixa — janela estreita, menu aberto ou Detalhes aberto), o conjunto das ferramentas desce inteiro para a segunda linha, como antes, sem truncar o título, sem encolher toques e sem rolagem horizontal. Celular abaixo de 1024px sem mudança (mesma largura/respiros; contêiner só existe na web). Fundo opaco/linha divisória acompanham a faixa toda; altura medida (`ResizeObserver`) e `scroll-margin` continuam automáticos. Arquivos: `src/dalet/modules/LeituraBiblicaModule.tsx`, `src/dalet/components/reader/ReaderChapterHeader.tsx` e este documento. Validado localmente: `npm run lint` 0 erros, `npm run build` OK, regras de contêiner conferidas no CSS do `dist`, 5 MP3 e worker do MapLibre presentes. Sem prova visual, interativa ou de celular — Genildo aprovou publicar: código em lotes pequenos nesta mesma etapa, deploy manual na Vercel e conferência no link; prova visual, interativa e de celular continuam pendentes e Genildo confere no tamanho do print dele, em 1280px com menu aberto/recolhido, 1 Tessalonicenses 5, Salmos 119, ARC/CVC, Aa e música abertos, anotações, recolhido com nota/fones, rolagem com cartões e celular sem mudança.

### Biblioteca ilustrada — fase 1 (14 dez 2026, local, aguardando publicação)

Genildo escolheu transformar a Biblioteca atual (sem módulo novo "Estante Virtual") e aprovou preparar localmente. A Biblioteca virou uma casa só com abas **Ler / Livros da Bíblia / Comentários / Minha leitura**: Livros da Bíblia é a antiga Biblioteca Bíblica intacta (66 livros, busca, filtros, seletor de capítulos, extraída para `src/dalet/biblioteca/LivrosBibliaView.tsx`); Comentários abre a biblioteca de comentários atual sem duplicar acervo; Minha leitura guarda continuar/favoritos no aparelho (`dalet_biblioteca_leitura_v1`, sem conta) com atalho para anotações/cadernos. Menu: categoria Biblioteca com Biblioteca (aba Ler), Livros e capítulos (aba Livros, também na categoria Bíblia) e Comentários, via seção de destino nova na navegação (`targetSectionId`, retrato da pilha com `sectionId`); Personagens e Povos saíram do menu e moram nas prateleiras (ficha completa acessível da leitura); "Estudos e sermões" virou Caderno de estudos na Minha Biblioteca; Teologia e Enciclopédia bíblica saíram do menu porque caíam no inventário técnico (módulo continua em "Todas as ferramentas"). Celular sem aba nova: menu lateral e cartão na tela inicial; Descobrir (abas Esboços/Estudos) virou ponteiro para a prateleira Clássicos, sem grade duplicada.

Aba Ler: busca com filtros (coleção, tempo, só favoritos, começados), destaque ilustrado rotativo por dia entre as coleções reais, Continuar lendo com progresso e tempo restante, e 4 prateleiras com contagem conferida por script contra os dados reais — Clássicos da fé 24 (12 esboços + 12 estudos), Personagens da Bíblia 43, Povos e mundos 15, Conheça cada livro 66 (Resumo completo só Gênesis/João/Romanos). Página da coleção com herói, busca interna, filtros do dado real e ordenação; página do item com capa, selo de origem, tempo calculado das palavras reais, partes e crédito da imagem; leitura em página com cartão de abertura, partes numeradas, letra capitular, referências clicáveis para o Leitor, caixa "No original" quando o dado existe, progresso/restauração de rolagem, favorito, ouvir com a voz do aparelho (pausar/continuar/parar) e imprimir/salvar em PDF pelo navegador (CSS de impressão, sem prometer arquivo gerado pelo app). Adaptadores só reorganizam o acervo existente, sem texto inventado nem duplicado; catálogo no código (`src/dalet/biblioteca/`), sem SQL, dados pesados por import dinâmico.

Capas compostas: 32 artes conferidas uma a uma na API do Wikimedia Commons (31 em domínio público — Doré, Bruegel, Van Gogh, Rembrandt, Giotto, Dürer, El Greco, Tissot, David Roberts, Hubert Robert e retratos/páginas de título dos 8 autores clássicos — e 1 foto CC BY-SA 4.0 da Porta de Ishtar, de José Luiz), crédito registrado em `bibliotecaCapas.ts` e visível no item/leitura; miniaturas 2:3 de 400–600px em `public/biblioteca/capas/`, total 2.654.411 B, carregamento preguiçoso. Nave e Easton sem retrato livre localizado: capa usa a página de título da obra. Fora da fase 1: leitura longa nova em capítulos, capa individual por item, símbolos/tabernáculo/Atlas como prateleiras, fundir Minha Biblioteca, trocar aba inferior, Supabase/login.

Validado localmente: contagens 24/43/15/66 por script, `npm run lint` 0 erros, `npm run build` OK (chunk da Biblioteca sob demanda; personagens/povos em chunks próprios), 32 imagens no `dist`, 5 músicas e worker do MapLibre presentes. Sem prova visual, interativa ou de celular. **Aguardando aprovação de Genildo para publicar**: envio das 32 imagens pela página do GitHub é passo próprio (conector só aceita texto), depois código em lotes pequenos, deploy manual na Vercel e conferência no link.

## Controle de tamanho da letra do aplicativo (14 dez 2026 — publicação aprovada por Genildo)

Pedido de Genildo em 14 dez 2026: o Leitor bíblico está bom e não é para mexer; nas outras páginas as fontes estavam pequenas (11–14px contra 18px do texto bíblico) e ele queria aumentar a letra de toda a aplicação, com controle para deixar no tamanho que quiser. Aprovou preparar localmente e, depois de alerta automático de segurança que pausou antes de editar, confirmou prosseguir com Git, edição local, testes e build. **Preparado sobre a main `ad27275`; publicação aprovada por Genildo em 14 dez 2026.**

Desenho: botão **Aa no cabeçalho das páginas** (`WorkspaceHeader.tsx`, ao lado do tema; o cabeçalho não aparece no Leitor), abrindo folha de baixo para cima no celular e janela na web (`AppearanceSheet.tsx`, casca comum `DaletBottomSheet`). Ajuste A−/porcentagem/A+ de **100% a 140%** em passos de 5%, **padrão já em 115%**, exemplo ao vivo, voltar ao padrão e estilo **Padrão** (Plus Jakarta Sans) ou **Leitura confortável** (Lora já carregada; títulos continuam Cormorant). Escolha salva no aparelho (`dalet-font-scale`, `dalet-font-style`), vale na hora sem recarregar; serviço novo `src/dalet/services/appAppearance.ts` no padrão do `homeTheme.ts`.

Mecanismo: escala na fonte raiz (`html`), então textos e espaçamentos em `rem` crescem juntos e áreas de toque só aumentam; breakpoints não mudam de lugar (media query usa o tamanho inicial do navegador). Os 782 textos em px fixo (22 tamanhos distintos) acompanham pela **regra central única fora de camada em `dalet-theme.css`**, multiplicando cada tamanho por `--dalet-font-scale`; variantes responsivas existentes (`sm:` e `min-[380px]:`) têm regra própria depois da base. **Manutenção:** `text-[Npx]` novo fora da lista não escala até entrar na regra — anotado no próprio arquivo; script de cobertura conferiu 22/22 tamanhos e todas as variantes.

Intocados de propósito: **texto bíblico do Leitor** (px inline, Aa próprio — nenhum arquivo do Leitor editado, exceto classe marcadora no contêiner da faixa interlinear), **faixa interlinear** (congelada via `.dalet-interlinear-fixa` em `dalet-theme.css`; só respiros em rem acompanham), rótulos/símbolos do mapa do Atlas (px inline do MapLibre), ícones (botão em volta cresce) e larguras fixas das janelas web (conteúdo cresce e rola mais). Sem zoom de página.

Validado localmente: `npm run lint` 0 erros, `npm run build` OK, regra de escala e congelamento conferidos no CSS emitido do `dist` (27 regras `calc`, fora de camada), 5 músicas, 32 capas e worker do MapLibre no `dist`. Sem prova visual, interativa ou de celular. Riscos a conferir no aparelho de Genildo: conforto em 115/130/140%, quebra de linha dos cartões, barra inferior (“Esboços/Estudos” em 140%), título longo nas capas da Biblioteca e cabeçalho web do Leitor compactando mais cedo. **Publicação aprovada por Genildo** (código em lotes pequenos, deploy manual na Vercel e conferência no link).

## Busca universal — fase 1 (14 dez 2026, publicação aprovada)

Pedido de Genildo (14 dez 2026): a lupa tem que ser extremamente completa — palavra/assunto que existe no aplicativo aparece com o caminho de onde mora; palavra fora da Bíblia/curiosidade vai para a IA com fonte, sem inventar. Auditoria mostrou que a lupa só trocava para o Descobrir (12 Strong + 12 versículos ARC). Fase 1 preparada localmente sobre a `main` em `619ffec`, sem SQL; **publicação aprovada por Genildo em 14 dez 2026** (código em lotes pequenos, deploy manual na Vercel e conferência no link), com confirmação específica depois de alerta automático de segurança que pausou antes do envio.

**O que entrou:** lupa do cabeçalho abre a busca de verdade (celular de baixo para cima; web popup arrastável/gaveta/tela cheia pela casca comum, sem borrão), campo grande focado, sugestões, recentes só no aparelho (`dalet_busca_recentes_v1`), chips Tudo/Bíblia/Original/Assuntos/Pessoas/Lugares/Biblioteca/Comentários/Minhas notas/Ferramentas, sem acento/caixa, pergunta vira termos ("quem foram os filisteus?" acha Filisteus), plural simples, sinônimos controlados, erro simples de digitação, referência direta (`Jo 3:16`, `Romanos 8`, `Salmos 23 pastor`) e código Strong (`H7225`). Resultados agrupados com caminho visível (ex.: `Biblioteca › Personagens da Bíblia › Abraão (Abrão)`), poucos por grupo + "ver todos" expandindo sem redigitar e atalho filtrado para Pesquisa Avançada/Dicionário Strong. Mesma busca na página Descobrir (abas de descoberta voltam ao limpar) e dentro do Leitor (pesquisa no capítulo, busca web lateral e menu de ferramentas), sem perder a posição quando o destino é versículo/comentário.

**Bases consultadas:** ARC + CVC (trecho exato, cancelável, variantes acentuadas seguras coracao→coração; limite honesto dito na tela — busca sem acento na base é a futura migration 009, decisão separada), Strong hebraico+grego (código/original/transliteração/português, selo PT), índice estático do acervo carregado só na primeira busca (chunk próprio): 66 livros, 1.921 subtítulos da Almeida 1911, Biblioteca 148 com corpo das fichas/leituras, personagens 43, povos 15, Atlas 124 lugares + 59 cidades das rotas + 7 épocas/15 eventos, comentários clássicos 355 seções + 8 autores, cronologia 14, arqueologia 16, festas 10, meses 12, símbolos 19, tabernáculo 13, genealogias 71 pessoas + 4 comparações, quiz 112 perguntas curadas (sem expor a resposta), ferramentas 34 — 3.066 itens no Vite. Aparelho: Caderno, anotações/favoritos/destaques do Leitor, estudos salvos da IA e favoritos/leituras da Biblioteca, sem sair do aparelho. IA só pelo botão explícito "Perguntar à IA sobre isto" (também com poucos resultados), abrindo o Assistente com a pergunta preenchida; separação "nas bases do Dalet" × resposta da IA com selo. Dicionário bíblico A–Z continua fase 2 (decisão Aquifer CC BY-SA × Easton/Nave domínio público pendente).

**Destinos exatos:** navegação módulo + `sectionId` (convenções no topo de `src/dalet/busca/buscaTipos.ts`): versículo com tradução e destaque, comentário com autor expandido no Leitor, verbete Strong, leitura da Biblioteca, ficha de personagem/povo, lugar do Atlas com cartão e cidade com raio-X, evento/artefato/festa/mês (`mes:<sacredOrder>`, meses não têm id)/símbolo/elemento/pessoa/comparação de genealogia, nota do Caderno, estudo salvo, quiz e Pesquisa Avançada/Dicionário já preenchidos (`q:<termo>`). Defeito corrigido: "Abrir no Leitor" da Pesquisa Avançada abre o versículo clicado.

**Arquivos:** novos em `src/dalet/busca/` (tipos, texto, índice estático, índice local, remota, serviço, destino do Leitor, tela e folha); lupa no `DaletShell`/`WorkspaceHeader` (folha sob demanda), Descobrir reaproveitando a mesma tela, Leitor (`LeituraBiblicaModule`, `ReaderSheets`, `ReaderStudyPanel`, `readerShared`), Assistente (estudo salvo), cancelamento na RPC Strong (`strongLexiconService`/`discoverService`), exportações mínimas (`CLASSIC_COMMENTARY_SECTIONS`, `QUIZ_PERGUNTAS_CURADAS` sem respostas) e receptores de `sectionId` nos módulos de destino. `package-lock.json` fora.

**Validado localmente:** `npm run lint` 0 erros, `npm run build` OK (chunk da busca ~183 KB, gzip ~50 KB, só na primeira abertura; subtítulos dentro dele), `git diff --check` limpo, 5 músicas, 32 capas e worker do MapLibre no `dist`; scripts de lógica (normalização, pergunta, acento, direto Jo 3:16/Romanos 8/H7225, pontuação) e do índice (contagens acima; Abraão/Babilônia/oração/filisteus/coração/coracao com caminho e destino conferidos; subtítulos 0 fora do Vite por `import.meta.glob`, 1.921 conferidos nos JSON e no chunk emitido). Sem prova visual, interativa ou de celular; sem consulta remota real nesta preparação (ARC/CVC/Strong ao vivo só depois de publicar). Riscos a conferir no aparelho: conforto da folha e dos chips com letra 115–140%, primeira busca em rede móvel (carga do índice), ranking entre grupos, destinos exatos um a um e texto atrás da janela web.

## Velocidade — lote 1, emagrecer a abertura (14 dez 2026, publicação aprovada)

Pedido de Genildo após auditoria somente leitura de velocidade/arquitetura (14 dez 2026): preparar localmente o lote 1, sem mudar comportamento; após alerta automático de segurança na sincronização, confirmou prosseguir com Git, edição local, testes e build. Preparado sobre a `main` em `f4e7bc9`. Publicação aprovada por Genildo em 14 dez 2026 para GitHub em lotes pequenos, deploy manual na Vercel e conferência no link. `package-lock.json` fora.

**O que entrou:**
- **Cache e rewrite (`vercel.json`):** `/assets/*` (hash do Vite, inclui worker do MapLibre) com `max-age=31536000, immutable`; músicas e capas da Biblioteca (nomes sem hash) com 7 dias + `stale-while-revalidate` de 7 dias (troca no mesmo nome chega em até 7 dias; Range/206 preservado); `/` e `/index.html` com `max-age=0, must-revalidate` explícito; `/api/*` sem regra de cache. Rewrite não devolve mais `index.html` para caminho com extensão: arquivo inexistente (`/assets/naoexiste.js`, `/qualquer.png`) dá 404 de verdade, nunca HTML guardável como JS; rota SPA sem extensão continua caindo no `index.html`. Conferir cabeçalhos com `curl -sI` após publicar (regra de header que não casa falha em silêncio; alternativa simples `/musicas/(.*)` e `/biblioteca/capas/(.*)`). Imagens de `/src/assets/images/` ficaram sem cache (lote 3).
- **Comentários fora da casca:** folha Descobrir da passagem (`PassageDiscoverSheet`, com comentários clássicos e introduções dos livros) virou preguiçosa no `DaletShell`, montando só quando aberta, com pílula discreta "Abrindo a passagem…" na primeira abertura; props idênticas, destino busca→comentário com autor expandido preservado. Reconhecimento de referência isolado em `src/dalet/services/bibleReference.ts` (fonte única; tabela mínima dos 66 livros gerada do catálogo, manter em sincronia se nome/abreviação mudar); `advancedSearchService` reexporta, importadores atuais intactos. Parser conferido em 660 casos (66 livros por nome/abreviação/minúsculas/sem acento; "Jo" sem acento = João, como antes).
- **Busca e quiz preguiçosos:** busca universal só baixa ao abrir no Leitor (pílula "Carregando busca…", posição e destino exato preservados, foco após o download na 1ª abertura) e virou preguiçosa no Descobrir (campo é o cabeçalho da página, então baixa ao abrir a página; fallback com altura do campo+chips). Quiz da home só monta quando o cartão se aproxima da tela (`IntersectionObserver`, margem 800px; placeholder honesto de altura aproximada); destino `quiz` da busca força o carregamento e mantém rolagem/destaque.
- **13 RPCs fantasma desligadas:** provedores de arqueologia, Atlas, calendário, personagens, cronologia, civilizações, biblioteca de comentários, genealogias, hermenêutica, simbolismo, sintaxe, tabernáculo e comparador não tentam mais rede para funções inexistentes (provado: migrations 001/002/003/004/008 no repo, 005–007 descritas sem criá-las, `TESTE-APP.md` com `PGRST202` real); fallback estático, assinaturas e selos exatamente como estavam. Restam só as 6 RPCs reais (léxicos hebraico/grego, concordância, morfologia, referências cruzadas ×2). **Única mudança visível:** a tela de Sintaxe mostra as passagens demonstrativas anotadas (aviso honesto já existente) em vez do erro da RPC fantasma — estado pretendido e documentado. Cache compartilhado do Strong por código em memória (teto 200, falha não fica guardada, H7225 não piora).

**Medido antes/depois (build local, mesmo método):** pacote inicial 989,5 KB → **355,2 KB** (gzip 306,0 → **108,5 KB**); abertura da home (inicial + CSS + Início, sem quiz) ~1.219,5 KB → ~534,2 KB brutos, gzip ~359 → ~145 KB. Comentários (346,8 KB), introduções (31,0 KB), busca (48,1 KB + índice na 1ª busca) e quiz (44,2 KB) em pedaços sob demanda. Leitor segue ~270 KB, mas sem arrastar a busca de 183 KB.

**Validado localmente:** `npm run lint` 0 erros, `npm run build` OK, `git diff --check` limpo, `vercel.json` JSON válido e regex simulada 22/22, 5 músicas, 32 capas e worker do MapLibre no `dist`, grep sem import estático da folha/busca/quiz nos pontos certos e só RPCs reais restantes. Sem prova visual, interativa ou de celular; cabeçalhos de cache só se provam no link após publicar. Riscos: primeira abertura da folha/busca espera download em rede lenta; sem error boundary (risco já existente nos módulos preguiçosos); placeholder do quiz com altura aproximada. Lotes seguintes da auditoria (Leitor leve, imagens, core com prova, RLS verificável) não entraram.

## Lupa do topo fora da tela inicial (14 dez 2026, publicação aprovada)

Decisão de Genildo (14 dez 2026): tirar só a lupa de pesquisa do topo na tela inicial, deixando a lupa no texto bíblico. Confirmado o alcance: só o botão do cabeçalho na home — o campo grande de pesquisa da tela inicial continua, a lupa do topo continua nas outras páginas fora do Leitor, e a lupa/busca do Leitor, o Descobrir e a busca universal ficam como estavam. Preparado localmente sobre a `main` em `6102580`, sem SQL; após alerta automático de segurança na inspeção do clone, Genildo confirmou prosseguir com Git, edição local, testes e build. `package-lock.json` fora.

**O que mudou:** em `src/dalet/components/WorkspaceHeader.tsx`, o botão da lupa do cabeçalho só é renderizado quando `activeModule.id !== 'inicio'` (celular e web, mesmo cabeçalho). Sem buraco no arranjo: o grupo da direita (nota de música quando há sessão, Aa, tema) segue alinhado pelo `flex` com `gap`, sem rolagem horizontal nova.

**Validado localmente:** `npm run lint` 0 erros, `npm run build` OK, `git diff --check` limpo, 5 músicas, 32 capas e worker do MapLibre no `dist`; condicional conferida no código e campo grande da home intacto. Sem prova visual, interativa ou de celular. Genildo aprovou publicar nesta mesma etapa: código em lote pequeno, deploy manual na Vercel e conferência no link; prova visual e de celular continuam pendentes do teste dele (inicial sem lupa no topo e com campo grande funcionando, outra página com lupa no topo, Leitor com a lupa dele).

## Velocidade — lote 2, Leitor leve no celular (14 dez 2026, publicação aprovada)

Pedido de Genildo (14 dez 2026 às 20:32 -03): preparar localmente o lote 2 da auditoria de velocidade, sem mudar comportamento nem visual. Preparado sobre a `main` em `85666b8`, sem GitHub, deploy, SQL, contas ou chaves; `package-lock.json` fora. Genildo aprovou publicar nesta etapa após o resumo: código em lotes pequenos, deploy manual na Vercel e conferência no link.

**O que entrou:**
- **Versículo memoizado** (`ReaderVerseRow` em `src/dalet/components/reader/ReaderVerseList.tsx`): cada linha recebe só primitivos, objetos estáveis do capítulo e um objeto único de callbacks estáveis (lidos sempre da referência mais recente, então o comportamento é o mesmo). Índices por versículo para destaques de palavra e palavras ligadas ao original, reaproveitando objetos de versículos não afetados. Toque/seleção, narração, favorito, nota, destaque de versículo/palavra e faixa interlinear re-renderizam só o versículo afetado (e o anterior, quando seleção/narração mudam de lugar). Sem virtualização: texto inteiro continua no DOM para busca do navegador, rolagem, seleção, barrinha, estudo e destaque de chegada.
- **Cache da divisão de palavras** (`splitVerseWords` em `wordStudyService.ts`): mesmo texto dividido uma vez, teto de 512 entradas com remoção da mais antiga; quem chama só lê, nunca muta o resultado.
- **Arraste sem re-render por movimento** (`src/dalet/ui/DaletBottomSheet.tsx`): folha do celular e popup da web aplicam transform/left/top direto no painel via ref + `requestAnimationFrame`; estado só confirma no início/fim, com os mesmos limiares, velocidades, resistência, gaveta única, tela cheia, Esc e foco. Ao pegar a alça da folha, a animação de entrada é desligada para o painel acompanhar o dedo (o fill da animação venceria o transform). Estado da janela (`windowState`) com identidade estável para consumidores do contexto.
- **Menos blur/repintura:** fundo da folha sem blur de tela cheia (mesmo escurecimento); barras fixas (cabeçalho das páginas, barra inferior, narração, música, cabeçalho da ficha da palavra e da leitura da Biblioteca) sem `backdrop-blur` e com fundo opaco da mesma cor (era 95%). Restam só dois blurs pequenos nos controles do Atlas sobre o mapa, fora deste lote.
- **Interlinear sem listeners inúteis** (`ReaderInterlinearStrip.tsx`): listener de roda só onde há ponteiro fino com hover (mouse/trackpad); no celular, deslize por toque continua nativo e "Sempre aberto" no Salmo 119 não registra mais 176 listeners não passivos.

**Medido antes/depois (contagens e modelo reproduzíveis, sem tempo de celular inventado):** modelo de props no Salmo 119 (176 versículos): seleção/narração mudando de versículo 176 → 2 linhas; destaque de versículo, destaque de palavra e favorito 176 → 1 linha. Listeners de roda com interlinear sempre aberto: 176 → 0 no celular, mantidos na web com mouse. Estado por movimento de arraste: 1 `setState` por movimento → 0 (ref+rAF, confirma ao soltar). `backdrop-blur` no código: 9 → 2 (só Atlas). Cache de divisão conferido por script: mesma referência no reuso, partes e índices de conteúdo iguais aos de antes em exemplos com pontuação/espaços, 600 textos distintos sem erro e reuso correto após o teto.

**Validado localmente:** `npm run lint` 0 erros, `npm run build` OK, `git diff --check` limpo, 5 músicas, 32 capas e worker do MapLibre no `dist`; arquivos de código abaixo de 90 KB. Sem prova visual, interativa ou de celular. Riscos a conferir no aparelho/web: Salmo 119 tocando/narrando/destacando/anotando, palavra abre ficha e barrinha como sempre, interlinear sempre aberto deslizando no celular e com roda na web, folha arrastando/expandindo/fechando com fundo menos desfocado, popup arrastando e parando onde soltar, barras fixas sem translucidez/blur, Aa/letra e música/narração intactos. Lotes seguintes da auditoria (imagens, core com prova, RLS verificável) não entraram.

## Velocidade — lote 3, imagens (14 dez 2026, publicação aprovada)

Pedido de Genildo (14 dez 2026 às 21:12 -03): preparar localmente o lote 3 da auditoria de velocidade, só imagens, sem mudar visual, conteúdo, créditos ou licenças. Preparado sobre a `main` em `6f1289f`; publicação aprovada por Genildo em 14 dez 2026 às 21:21 -03. Binários enviados pela interface web do GitHub direto na `main` (32 capas, 14 imagens próprias e exclusão das 6 `home_*` mortas); código em lotes pequenos pelo conector, deploy manual na Vercel e conferência no link nesta mesma etapa. Sem SQL, contas ou chaves; `package-lock.json` fora e piloto da Biblioteca intocado.

**O que entrou:**
- **Wikimedia direta e menor** (`src/dalet/data/wikimediaThumb.ts`, puro, sem imports, para tela e servidor): `Special:FilePath` (dois redirecionamentos) saiu de todos os usos; a URL vai direto a `thumb.wikimedia.org`, nas larguras padrão da Wikimedia (330/500/960/1280). Home: cartões em 500px com `srcSet` 330/500/960 e `sizes` por arranjo, herói do Caminhante em 960px; Palavra de hoje em 500px no cartão e 1280px só ao gerar o story 1080×1920; quiz e cartão de cidade do Atlas em 500px; Assistente e imagem do Resumo do livro em 960px com `srcSet`/`sizes`. Mesmas artes, créditos e licenças; `loading="lazy"`, `decoding="async"` e dimensões completados onde faltavam.
- **Imagens próprias sem duplicar:** arqueologia e tabernáculo/templos deixaram de usar URL solta `/src/assets/images/...` e passaram a importar os arquivos, como civilizações já fazia; o plugin do Vite que copiava `src/assets` inteiro para `dist/src/assets` foi removido. **Manutenção:** imagem nova em `src/assets` entra por `import`, nunca por URL `/src/assets/...` (não resolve mais em produção). As 14 imagens vivas (artefatos, povos, tabernáculo/templos) foram redimensionadas para no máximo 960px e recomprimidas (JPEG progressivo, qualidade 82), mesma arte e mesmo nome; agora saem com hash em `/assets/*` e herdam o cache imutável de 1 ano do lote 1.
- **Mortas fora:** 6 imagens `home_*` sem nenhuma referência no código nem neste documento (5.576.645 B) foram apagadas do repositório local. Atlas vetorial antigo não foi tocado (decisão pendente separada).
- **Capas da Biblioteca:** as 32 artes foram redimensionadas para no máximo 400px de largura (exibição máxima ~208px, o dobro para telas densas) e recomprimidas na qualidade 82, mesmos nomes, artes, créditos e licenças; cache de 7 dias do lote 1 continua valendo, então a troca no mesmo nome pode levar até 7 dias para chegar a quem já tem a capa guardada.

**Medido antes/depois (bytes reais, mesmo método):**
- Artes externas da home (13 arquivos, larguras pedidas antes × miniatura direta nova, `Content-Length` real): 2.924.610 → **1.163.535 B** (−60%), sem os dois redirecionamentos por imagem. No celular, o `srcSet` ainda pode escolher a de 330px em cartões estreitos.
- Imagens próprias vivas: 14.011.625 → **1.913.092 B** (−86%); capas: 2.654.411 → **1.914.540 B** (−28%).
- `dist` total: 48.353.655 → **21.997.435 B** (−54,5%); imagens no `dist`: 30.186.405 B (cópia integral + 8 duplicadas com hash + capas) → **3.827.632 B**, zero duplicadas por hash e nenhuma pasta `dist/src`.

**Validado localmente:** `npm run lint` 0 erros, `npm run build` OK, `git diff --check` limpo; `dist` com 5 músicas, 32 capas, 14 imagens próprias com hash e worker do MapLibre; ajudante da Wikimedia conferido contra os 32 nomes de arquivo usados (miniatura de 500px respondeu `image/jpeg` em todos, inclusive nomes com acento/espaço). Sem prova visual, interativa ou de celular.

**Publicação:** binários não vão pelo conector de texto — as 14 imagens de `src/assets/images`, as 32 capas de `public/biblioteca/capas` e a exclusão das 6 `home_*` entraram pela interface web do GitHub; código em lotes pequenos, deploy manual na Vercel e conferência no link. Riscos a conferir no aparelho/web: nitidez dos cartões da home e do herói, capas no destaque grande da Biblioteca, artefatos/povos/tabernáculo nos painéis largos, story da Palavra de hoje compartilhado e capas antigas em cache por até 7 dias.

## Lupa de procurar tudo fora do topo de todas as páginas (14 dez 2026 — publicação aprovada por Genildo)

Decisão de Genildo (14 dez 2026 às 22:16 -03, esclarecida às 22:18): tirar a lupa do topo de todas as páginas que tenha a mesma função da que estava na tela inicial — procurar tudo (busca universal). Ficam a lupa própria da página do texto bíblico/Leitor, a lupa própria do mapa/Atlas e as buscas internas de cada tela, além do campo grande de pesquisa da tela inicial e do Descobrir. Preparado localmente sobre a `main` em `8dffdc3`, sem SQL; após dois alertas automáticos de segurança ao sincronizar o clone, Genildo confirmou especificamente prosseguir mesmo assim com Git, edição local, testes e build. `package-lock.json` fora e piloto da Biblioteca intocado.

**O que mudou:** o botão "Abrir busca universal" saiu de vez do cabeçalho geral (`src/dalet/components/WorkspaceHeader.tsx`, celular e web — antes ele só não aparecia na inicial), junto com a prop `onOpenDiscover`. No `DaletShell.tsx` saiu o código que só essa lupa usava: estado `buscaUniversalOpen`, import preguiçoso da `BuscaUniversalSheet` e a folha renderizada no shell. A busca universal continua viva nos outros caminhos: campo grande da inicial → Descobrir (mesma tela embutida) e lupa própria do Leitor (folha própria, Ctrl/Cmd+K). Conferido por busca no código: nenhuma outra lupa de topo com função de procurar tudo fora do cabeçalho geral — as demais lupas são campos/botões internos de cada tela (Atlas, Biblioteca, léxicos etc.) e ficam. Sem buraco no cabeçalho: grupo da direita (nota de música quando há sessão, Aa, tema) segue alinhado pelo `flex` com `gap`, sem rolagem horizontal nova.

**Validado localmente:** `npm run lint` 0 erros, `npm run build` OK, `git diff --check` limpo, 5 músicas, 32 capas e worker do MapLibre no `dist`, e nenhum "Abrir busca universal" no pacote emitido. Sem prova visual, interativa ou de celular. Publicação aprovada por Genildo em 14 dez 2026 às 22:25 -03: código em lote pequeno, deploy manual na Vercel e conferência no link; teste dele no aparelho/web (nenhuma página fora do Leitor com lupa no topo, Leitor e mapa com as lupas deles, campo grande da inicial e Descobrir buscando como antes).

## Modo Estudo entra desligado no Leitor (14 dez 2026 — publicação aprovada)

Pedido de Genildo (14 dez 2026 às 22:34 -03): ao entrar no texto bíblico, o Modo Estudo estava entrando ligado; tem que entrar desligado. Ele avisou que depois pedirá outras mudanças nesse estudo — nenhuma outra foi antecipada nesta etapa. Preparado localmente sobre a `main` em `24a28ad`; publicação aprovada por Genildo em 14 dez 2026 às 22:35 -03 (código, deploy manual na Vercel e conferência no link); `package-lock.json` fora e piloto da Biblioteca intocado.

**Causa:** o estado nascia ligado no código — `useState<boolean>(true)` em `src/dalet/modules/LeituraBiblicaModule.tsx`. Não existe preferência salva do Modo Estudo no aparelho (`readerDisplayPrefs.ts` não guarda esse campo) nem restauração de sessão dele; o módulo remonta a cada entrada no Leitor, então o valor inicial é sempre o que aparece ao entrar.

**Correção:** estado inicial `false`, com comentário registrando a decisão. Comportamento depois: o Leitor abre com o Modo Estudo desligado (interruptor desligado, sem pintar palavras ligadas e sem buscar as ligações do capítulo); dentro da sessão, Genildo liga pelo interruptor quando quiser e funciona como antes; sair e voltar ao Leitor entra desligado de novo, como ele pediu. Ferramentas, barrinha, ficha da palavra, interlinear (preferência própria salva, intocada), leitura limpa e posição de leitura não foram mexidos.

## Piloto de sermões de Spurgeon na Biblioteca (14 dez 2026 — publicação aprovada por Genildo)

Pedido de Genildo (14 dez 2026 às 22:47 -03), após auditoria de acervo/domínio público: preparar sermões de C. H. Spurgeon. Preparado localmente sobre a `main` em `972ed70`; publicação aprovada por Genildo em 14 dez 2026 às 22:51 -03; `package-lock.json` fora e piloto da Biblioteca (`dalet-biblioteca-piloto`) intocado. Dicionário A–Z continua pausado na decisão de licença do Aquifer (CC BY-SA), sem relação com esta etapa.

**Fontes e licença:** Spurgeon (1834–1892), originais em domínio público consultados no CCEL (texto dele é PD; o aviso do CCEL cobre o arquivo/transcrição deles, por isso a leitura é nossa, resumida e traduzida do original inglês, sem copiar aparato editorial nem tradução moderna de terceiros). Selo visível: "Tradução/resumo por IA · não revisado"; fonte com número, data e URL no fecho de cada leitura. Citações bíblicas só por referência clicável. Adaptações declaradas nos arquivos: polêmica anticatólica do fecho do Salmo 23 omitida; menções a desespero tratadas com cuidado pastoral; doutrinas marcadas (eleição, perseverança) como convicção pregada por Spurgeon.

**Os 6 sermões do piloto** (leitura resumida, palavras reais contadas por script, tempo a 180 palavras/min): "O Senhor é o meu Pastor" nº 3006, Salmos 23:1, 719 palavras/4 min; "Amor imensurável" nº 1850, João 3:16, 623/3 min; "Em Cristo, nenhuma condenação" nº 1917, Romanos 8:1, 655/4 min; "Luz — natural e espiritual" nº 660, Gênesis 1:1–5, 832/5 min; "A recepção do filho pródigo" nº 588, Lucas 15:20, 737/4 min; "Descanso para os cansados" nº 1322, Mateus 11:28–30, 796/4 min. Divisões são as do próprio Spurgeon.

**Onde moram:** prateleira nova "Sermões de Spurgeon" (coleção `sermoes`) na aba Ler da Biblioteca, separada dos 24 resumos de Clássicos da fé (sem duplicar; Spurgeon continua lá com 6 resumos e nos comentários do Salmo 23). Metadados leves em `src/dalet/biblioteca/sermoesSpurgeon.ts`; texto de cada sermão em arquivo próprio em `src/dalet/biblioteca/sermoes/`, baixado só ao abrir a leitura (chunks separados conferidos no `dist`). Capa reaproveita o retrato PD de Spurgeon já creditado, sem imagem nova. Progresso/favorito/ouvir/imprimir herdados da Biblioteca. Busca universal acha por título/autor/tema/passagem com caminho "Biblioteca › Sermões de Spurgeon › título" e destino exato; índice guarda só metadados (frase do meio do sermão não acha — limite do piloto). Versículo Vivo/Descobrir não ganharam os sermões, para não inchar o Leitor.

**Validado localmente:** `npm run lint` 0 erros, `npm run build` OK, `git diff --check` limpo; `dist` com 5 músicas, 32 capas, worker do MapLibre e 6 chunks de sermão separados. Sem prova visual, interativa ou de celular. Decisões dele após o teste: tom/tamanho das leituras, selo basta por ora, expandir por passagem ou por tema.

## Barra inferior do celular só com ícones (14 dez 2026 — publicação aprovada)

Pedido de Genildo (14 dez 2026 às 23:01 -03, com print): os nomes da barra inferior (Bíblia, Curso, Esboços, Estudos, Eu) estavam com espaçamentos desiguais; ele prefere símbolos/ícones ligados à função, como a casinha do Início, em vez dos nomes. Preparado localmente sobre a `main` em `a0f20b8` e publicação aprovada por Genildo em 14 dez 2026 às 23:08 -03. `package-lock.json` fora e piloto da Biblioteca intocado.

**Destinos conferidos no código (mesmos 6, mesma ordem e função):** Início → tela inicial; Bíblia → Leitor (`leitura-biblica`); Curso → Laboratório de Idiomas (`laboratorio-idiomas`, alfabetos hebraico/grego); Esboços → Caderno de Estudos (`notas-estudo`, anotações pessoais — não é a lista de esboços clássicos do Descobrir); Estudos → Laboratório de Exegese (`laboratorio-exegese`); Eu → minha atividade na tela inicial. A diferença Esboços × Estudos: Esboços é o caderno pessoal dele; Estudos é a ferramenta de exegese.

**Ícones escolhidos** (catálogo `DaletIcons`, traço consistente; novos: `notebook` e `user`): casinha (Início, mantida), livro aberto (Bíblia, mesmo ícone do Leitor no registro), idiomas (Curso, mesmo `lexicon` do Laboratório de Idiomas), caderno com lápis (Esboços), bússola (Estudos, mesmo ícone da Exegese no menu) e pessoa (Eu). Sem lupa, para não confundir com a lupa de procurar tudo removida do topo.

**Arranjo:** seis áreas de toque iguais (`grid-cols-6`, barra `h-14`, toque mínimo de 48px de altura), ícone centrado em círculo de 40px, sem nome visível — nome continua no `aria-label`/`title` e `aria-current` na aba ativa. Estado ativo com círculo roxo preenchido e ícone branco (como a casinha era), para não depender só da cor do traço; inativos no tom neutro do tema (claro/linho/escuro/preto). Sem texto, o ajuste Aa de tamanho da letra não afeta a barra e não há rolagem horizontal. Só a barra inferior do celular/tablet (`lg:hidden`) muda; menu lateral da web intacto.

**Arquivos:** `src/dalet/components/DaletBottomNav.tsx` (reescrita da apresentação, mesmos props/destinos), `src/dalet/ui/DaletIcons.tsx` (+2 ícones) e esta seção. Validação local registrada no relatório da preparação; sem prova visual/interativa/celular — teste de Genildo: reconhecer cada símbolo, espaçamento igual, aba ativa clara nos temas e toque confortável.

## Remoção da Harpa Cristã (14 dez 2026 — publicação aprovada)

Decisão de Genildo (14 dez 2026 às 23:18 -03): sem condições de colocar a Harpa Cristã por direitos autorais das letras/traduções (hinário da CPAD; cada hino tem autor, tradutor e compositor próprios, e tradução tem direito próprio), a funcionalidade sai da aplicação em vez de ficar como promessa "em preparação". Preparado localmente sobre a `main` em `7cb1f8c` e publicação aprovada por Genildo em 14 dez 2026 às 23:23 -03; `package-lock.json` fora e piloto da Biblioteca intocado.

**Onde ela estava (inventário):** não havia módulo, registro, dado de hinos, destino de busca nem tela própria. Eram só duas promessas na superfície: (1) item "Harpa Cristã" com aviso "em preparação" no menu lateral web do Leitor (`ReaderWebSidebar.tsx`); (2) cartão "Harpa e louvor" na seção "Em preparação" da tela inicial (`InicioModule.tsx`). Menções restantes a "harpa/hino" no código são conteúdo bíblico legítimo (Jubal em genealogias, capa de Davi tocando harpa, Salmos como hinário de Israel, hino de Filipenses) e ficam.

**O que saiu:** o item do menu lateral do Leitor; o cartão da tela inicial (seção "Em preparação" fica com Comunidade e Cursos, grade de 2 colunas); a arte `anjoMusico` que só esse cartão usava; e a menção no comentário do `InicioModule`. Música instrumental da leitura (Kevin MacLeod, CC BY) não é Harpa e continua intacta. Nenhum dado salvo no aparelho estava ligado à Harpa, então nada foi apagado do aparelho.

**Validação:** registrada no relatório da preparação (lint, build, diff, dist). Sem prova visual/interativa/celular — teste de Genildo após publicar: tela inicial sem o cartão de Harpa e menu lateral web do Leitor sem o item.

## Lupa do Leitor como concordância da palavra (14 dez 2026 — publicação aprovada)

Pedido de Genildo (14 dez 2026 às 23:33 -03): a lupa da top bar do texto bíblico deve funcionar como dicionário/concordância da palavra — procurar a palavra em toda a Bíblia, os 66 livros, trazer onde ela aparece e a pessoa escolher a ocorrência, em popup que pode virar gaveta lateral/tela cheia como as janelas atuais. Desenho recomendado aprovado por ele às 23:35 -03, preparado localmente sobre a `main` em `fc16d6c` e publicação aprovada por Genildo em 14 dez 2026 às 23:53 -03; sem SQL; `package-lock.json` fora e piloto da Biblioteca intocado.

**Antes:** celular e web faziam coisas diferentes com a mesma lupa — no celular ela filtrava só o capítulo aberto; na web só expandia o menu lateral e focava o campo, que mandava palavra para a busca universal. Nenhuma era a concordância.

**O que foi preparado:**
- Lupa igual no celular e na web abre a janela "Palavra na Bíblia" pela casca `DaletBottomSheet`: celular folha de baixo para cima; web popup arrastável, gaveta lateral ou tela cheia, sem borrão e texto atrás livre. Campo focado ao abrir. Ctrl+K abre a janela; o campo "Buscar na Bíblia" do menu lateral continua reconhecendo referência ("Jo 3:16" vai direto) e palavra abre esta janela em vez da busca universal.
- Abas "Toda a Bíblia" (abre nela) e "Neste capítulo" (o filtro que a lupa já tinha, intacto, agora com a palavra destacada). Rodapé mantém os atalhos "Busca universal" e "Pesquisa Avançada" com o termo.
- "Toda a Bíblia": verbete Strong no topo quando existir (até 3 candidatos, código/original/transliteração/significado em português com selo "Português por IA · não revisado" quando for o caso; botão "Ocorrências de H/G…" troca a lista para o interlinear e "Ficha completa" abre o Dicionário Strong no verbete). Ocorrências em ordem bíblica, agrupadas por livro com contagem de versículos do livro, referência e trecho com a palavra destacada; total honesto no topo dizendo versículos que contêm a palavra (não ocorrências); 30 por vez com "Mostrar mais".
- Tradução começa na que a pessoa está lendo, com troca ARC/CVC. ARC é palavra inteira pela RPC `dalet_concordance_search` reaproveitando `advancedSearchService` (agora com `AbortSignal` e função exportada de ocorrências com contagem por livro); interruptor "Incluir variações" troca para trecho rotulado (plural e derivações). CVC é trecho rotulado com total exato. Acento: a base é sensível; variante acentuada segura (coracao → coração) só entra quando a forma digitada acha zero, e a tela diz qual forma foi buscada. Código Strong digitado (H7225) ou verbete escolhido troca a lista para ocorrências no interlinear com texto ARC.
- Tocar numa ocorrência: na web leva o Leitor ao versículo com destaque (na tradução buscada) e a janela continua aberta onde estava; no celular fecha a folha, guarda palavra/lista/rolagem e mostra botão flutuante "Voltar às ocorrências de 'palavra'" que reabre no mesmo ponto (com botão de descartar).
- Performance: debounce de 400 ms, mínimo de 2 letras (código Strong entra), cancelamento real ao digitar de novo, cache por palavra+tradução+modo na sessão, janela em chunk sob demanda (só baixa ao abrir a lupa), toques de 44px+, sem rolagem horizontal, letra Aa considerada (textos em rem).

**Achado na base CVC (sem SQL):** `verses_cvc` tem linhas duplicadas com grafias diferentes do livro (ex.: "Obadias" e "obadias", 21 versículos cada) e ids fora da ordem bíblica; `book_order` é nulo. A concordância filtra pelas chaves canônicas dos 66 livros (as mesmas da leitura do capítulo; total canônico medido: 31.066 linhas) para não duplicar versículo, baixa só as referências (livro/capítulo/versículo em CSV, ~98 KB no pior caso medido) para ordenar em ordem bíblica e contar por livro, e busca o texto só da página mostrada. A busca universal e a Pesquisa Avançada não foram mexidas nisso.

**Contagens reais conferidas por leitura pública (14 dez 2026, sem SQL):** ARC palavra inteira — "senhor" 6.812 versículos (Gênesis 201), "coração" 779 (primeira Gênesis 6:5, Gênesis 11), "coracao" sem acento 0 (a variante resolve), "melquisedeque" 10, expressão "filho do homem" 184; ARC trecho "amor" 428; Strong H7225 no interlinear 51 (Gênesis 3, primeira Gênesis 1:1); CVC trecho canônico — "coração" 808, "senhor" 6.877, "coracao" 0. Primeira consulta fria da RPC demorou segundos (coração 9,3s, H7225 passou de 45s uma vez); aquecida, respondeu em ~0,5–1,1s. Sem limite de taxa na RPC continua dívida conhecida (lote 4 de velocidade), não desta etapa.

**Arquivos:** novos `src/dalet/busca/PalavraNaBibliaSheet.tsx`, `src/dalet/busca/concordanciaPalavra.ts` e `src/dalet/busca/usePalavraNaBiblia.ts` (estado/Ctrl+K fora do módulo, que voltou para abaixo de 90 KB); alterados `LeituraBiblicaModule.tsx` (estado, Ctrl+K, campo do menu, botão flutuante), `ReaderChapterHeader.tsx` (as duas lupas abrem a janela), `ReaderSheets.tsx` (folha antiga de pesquisa no capítulo removida — virou aba) e `advancedSearchService.ts` (cancelamento + ocorrências). Busca universal continua porta de entrada de tudo e Pesquisa Avançada continua investigação com filtros, sem duplicar função.

**Validação e limites:** registrados no relatório da preparação (lint, build, diff, dist). Sem prova visual, interativa ou de celular. Teste de Genildo após publicar: palavra comum e rara, coração/coracao, H7225, troca ARC/CVC, variações, verbete no topo, ocorrência na web com janela aberta, ocorrência no celular com voltar à lista, aba neste capítulo, Ctrl+K e campo do menu lateral. Palavra inteira na CVC e busca sem acento de verdade continuam para a migration 009, decisão separada com SQL dele.

## Workspace multijanelas do Modo Estudo — Lote 0 (15 dez 2026 — publicação aprovada por Genildo)

Autorizado por Genildo em 15 dez 2026 às 00:54 -03, após auditoria arquitetural somente leitura. Decisões dele: pintura de palavras ligadas permanece e vira configurável dentro do Modo Estudo; `react-resizable-panels` com versão fixada (instalada **4.27.3** exata, MIT), carregamento sob demanda e encapsulamento; desktop primeiro com contratos compatíveis com tablet/Android; sem tabelas novas no Supabase; sem duplicar módulos; sem reconstruir o Leitor. Preparado localmente sobre a `main` publicada `751c2a0`; **nada publicado, nenhum deploy, nenhum SQL**. `package-lock.json` continua fora (a dependência nova está no `package.json`; na publicação, o lock precisa ser decisão registrada — a Vercel instala pelo `package.json`).

**Regra fundamental cumprida por construção:** Modo Estudo desligado, o Leitor é o tradicional — nenhum motor nem biblioteca carregados (chunk `WorkspaceHost` de 61.830 B / ~19,5 KB gzip só baixa ao ligar; pacote inicial continua 352.982 B, sem código da biblioteca), nenhuma divisória, nenhum seletor de layouts, entra desligado ao abrir como decidido em 14 dez 2026. A coluna de leitura é o mesmo JSX nos dois modos (`readerColumn`), só muda a casca ao redor; livro, capítulo, versículo e tradução não são copiados nem resetados ao alternar, e o versículo de contexto volta à vista na troca. Configuração do Workspace vive na sessão do Leitor (sem persistência neste lote): desligar e religar mantém layout, proporções, ferramenta e pintura; sair e voltar entra desligado.

**O que entrou:** contratos em `src/dalet/workspace/` — `workspaceTipos.ts` (contexto tipado por painel com revisão, modos de sincronização, layouts, configuração), `workspaceRegistro.ts` (registro de módulos: Leitor principal + 11 ferramentas do Leitor como secundário), `usePanelContext.ts`, `useWorkspaceLeitor.ts` (estado na sessão; ferramenta pedida pela fileira/cartões troca o painel secundário em vez de abrir janela), `WorkspaceArea.tsx` (leve; abaixo de 1024px devolve a coluna intacta — celular não muda neste lote), `WorkspaceHost.tsx` e `DaletWorkspace.tsx` (único arquivo que conhece a biblioteca). Layouts: tela única, divisão dupla vertical e divisão dupla horizontal, seletor visual no topo do ambiente, divisória arrastável com mouse/toque/teclado, limites mínimos (30%/22%), duplo clique equilibra 50/50, proporções guardadas na configuração da sessão. Painel secundário reaproveita `ReaderStudyPanelContent` (exportado de `ReaderStudyPanel.tsx`), acompanhando livro/capítulo/versículo; seletor de ferramenta no topo do painel. Pintura de palavras virou interruptor "Palavras ligadas" dentro do ambiente. Título do interruptor do cabeçalho atualizado para "Ambiente de estudo com painéis lado a lado".

**Fora deste lote (não antecipado):** layouts 3, 4 e 5 (Lote 1), janelas flutuantes, docking avançado, persistência de ambientes, sincronização completa/independente, catálogo além das ferramentas do Leitor, segunda Bíblia, mini-mapa do Atlas e experiência móvel do Workspace.

**Validação local:** `npm run lint` 0 erros, `npm run build` OK, `git diff --check` limpo; `dist` com 5 músicas, 32 capas e worker do MapLibre; biblioteca presente só no chunk preguiçoso do Workspace. Sem prova visual, interativa ou de celular — teste de Genildo após a publicação: ligar/desligar preservando leitura, três layouts, arrastar divisória, duplo clique, trocar ferramenta, pintura ligada/desligada e modo normal idêntico. Riscos a observar no teste: altura do ambiente com cabeçalho recolhido/anotações, painel secundário estreito com grades internas, e rolagem do painel principal ao trocar de layout.

## Workspace multijanelas do Modo Estudo — Lote 1 (15 dez 2026 — publicação aprovada por Genildo)

Autorizado por Genildo em 15 dez 2026 às 01:19 -03, sobre o Lote 0 publicado (main `eb9141f`); publicação aprovada por ele em 15 dez 2026 às 01:23 -03. **Nenhum SQL, nenhuma biblioteca nova** (`react-resizable-panels` continua 4.27.3 exata). `package-lock.json` continua fora.

**O que entrou:** os cinco modelos como árvores de divisão sobre os mesmos cinco lugares de painel (`workspaceLayouts.ts`, novo) — 1 tela única; 2 dupla vertical/horizontal; 3 principal + dois empilhados com inversão (principal à esquerda ou à direita); 4 grade de quatro; 5 avançado nas três composições (quatro à esquerda + inteiro à direita, inteiro à esquerda + quatro à direita, dois de cada lado + central inteiro). O lugar 0 nasce com a Bíblia na posição principal de cada modelo. Motor recursivo em `DaletWorkspace.tsx` (único arquivo que conhece a biblioteca): divisórias arrastáveis horizontais e verticais em todos os grupos, inclusive aninhados, limites mínimos por filho, duplo clique equilibra o grupo, proporções guardadas na sessão por grupo/filho e reaproveitadas ao alternar de modelo (inclusive na inversão do modelo 3 e nas composições 4+1/1+4, porque a proporção é chaveada pelo filho, não pela ordem). Seletor compacto com miniaturas desenhadas da disposição real dos cinco modelos e variantes, modelo atual indicado, rótulos acessíveis/tooltips. Cada painel tem seletor próprio (Bíblia + 11 ferramentas do registro atual, sem módulo novo nem cópia); escolher módulo já presente em outro lugar troca os dois de lugar, nunca duplica leitura nem ferramenta; em tela única dá para trocar a Bíblia por uma ferramenta e voltar. Ferramenta pedida pela fileira/cartões aparece num lugar visível (troca com o painel 2 se estava fora do modelo; em tela única abre a dupla). Rolagem independente por painel.

**Preservado:** modo normal idêntico e sem download do motor (pacote inicial continua 352.982 B; chunk preguiçoso `WorkspaceHost` 66.336 B só ao ligar); celular sem mudança (abaixo de 1024px a coluna é devolvida intacta; adaptação móvel não é deste lote); cabeçalho, identidade, leitura, barra lateral e controles existentes intactos; pintura "Palavras ligadas" continua configurável no ambiente. Fora do lote, não antecipado: flutuantes, arrastar painéis, docking avançado, sincronização completa/grupos, ambientes salvos, exportar/importar, segunda Bíblia, adaptação celular, novos módulos.

**Validação local:** `npm run lint` 0 erros, `npm run build` OK, `git diff --check` limpo; `dist` com 5 músicas, 32 capas e worker do MapLibre; script de lógica conferiu as nove árvores (lugares sem duplicar, proporções somando 100 e mínimos abaixo de 100 em todos os grupos). Sem prova visual, interativa ou de celular e sem capturas (sem navegador local nesta etapa) — teste de Genildo após a publicação: alternar os cinco modelos e variantes, inverter o modelo 3, arrastar divisórias aninhadas, duplo clique, limites mínimos, selecionar ferramenta em cada painel, rolagem independente, cabeçalho expandido/recolhido e modo normal idêntico. Riscos a observar: painel estreito com grades internas das ferramentas, altura com cabeçalho recolhido/anotações e a Bíblia fora de vista se o lugar dela ficar fora do modelo escolhido (o contexto de leitura não se perde; desligar o Modo Estudo volta ao Leitor tradicional).

## Ambiente de Estudo — área mais larga e seletor na top bar (15 dez 2026 — publicação aprovada por Genildo)

A pedido de Genildo, com print do computador após o Lote 1 publicado (main `7937f90`): (1) espaço muito grande entre a barra lateral esquerda e a área de trabalho; (2) a faixa "Ambiente de estudo" com os ícones dos modelos e "Palavras ligadas" ocupava altura da área de trabalho — ele pediu um ícone na top bar que abre a escolha e recolhe depois de escolhido, quando o Modo Estudo é acionado.

**Causa do vão:** com o Modo Estudo ligado, a área herdava os respiros laterais largos da leitura normal (`lg:px-10 xl:px-14`, 40–56px por lado) e a faixa do cabeçalho ficava centrada com teto de 1120px, desalinhada dos painéis.

**O que entrou:** com o Modo Estudo ligado, respiro lateral pequeno (`lg:px-3 xl:px-4`) e cabeçalho acompanhando a largura da área de trabalho (`lg:max-w-none` só nesse modo); leitura normal intocada. Novo `src/dalet/workspace/WorkspaceLayoutMenu.tsx` (leve, sem a biblioteca de divisórias): ícone na top bar ao lado do interruptor Modo Estudo, visível só com ele ligado, mostrando a miniatura do modelo atual; clicar abre a escolha com os cinco modelos e variantes (modelo atual indicado, rótulos acessíveis) e o interruptor "Palavras ligadas"; escolher um modelo recolhe na hora e devolve o foco ao ícone; clicar fora, Esc ou no próprio ícone fecha sem escolher. A faixa fixa acima dos painéis saiu de `DaletWorkspace.tsx` — os painéis ocupam a altura toda. Arquivos: `WorkspaceLayoutMenu.tsx` (novo), `ReaderChapterHeader.tsx`, `LeituraBiblicaModule.tsx`, `DaletWorkspace.tsx`, `WorkspaceHost.tsx` e este registro. Sem SQL, sem biblioteca nova, sem Lote 2.

**Preservado:** modo normal idêntico e sem download do motor; celular sem mudança (interruptor e ícone só na web; abaixo de 1024px a coluna é devolvida intacta); cinco modelos, divisórias, proporções na sessão e pintura configurável como no Lote 1. Limite: com o cabeçalho recolhido o ícone some junto com a top bar expandida — expandir o cabeçalho para trocar de modelo.

**Validação local:** `npm run lint` 0 erros, `npm run build` OK, `git diff --check` limpo; `dist` com 5 músicas, 32 capas e worker do MapLibre; pacote inicial continua 352.982 B, sem a biblioteca de painéis; chunk preguiçoso `WorkspaceHost` caiu para 60.193 B (a faixa do seletor saiu do motor). Sem prova visual/interativa/celular — teste de Genildo após a publicação: vão esquerdo fechado, ícone na top bar abrindo e recolhendo ao escolher, "Palavras ligadas" no menu, cabeçalho numa linha, cinco modelos e modo normal idêntico.

## Ambiente de Estudo — limite direito e barra de layouts horizontal (15 dez 2026 — publicação aprovada por Genildo)

A pedido de Genildo, com dois prints do computador após o ajuste anterior publicado (main `7c853e4`): o espaço esquerdo foi consertado, mas o lado direito ultrapassou os limites invadindo a barra de ferramentas da direita; e a barra de layouts era horizontal junto com "Palavras ligadas" — ao clicar no ícone, deve abrir na horizontal, não como card grande vertical.

**Causa da invasão:** a fileira de ferramentas do Leitor (`ReaderToolsRail.tsx`) é fixa em xl (`xl:fixed xl:right-3`, ícones de 36px, z-30), desenhada para flutuar no respiro da coluna de leitura centrada. Com o respiro pequeno do Ambiente de Estudo, os painéis passaram a ocupar também essa faixa e ficaram por baixo dos ícones.

**Correção (publicação aprovada por Genildo em 15 dez 2026 às 02:05 -03):** só com o Modo Estudo ligado, em xl o respiro direito reserva a faixa da fileira (`xl:pl-4 xl:pr-16` em `LeituraBiblicaModule.tsx`); esquerdo continua pequeno e o modo normal intocado. Em lg a fileira é grade dentro da coluna, sem reserva nova. O menu do ícone (`WorkspaceLayoutMenu.tsx`) virou barra horizontal compacta no espírito da faixa anterior: miniaturas dos cinco modelos e variantes em fileira, separadas por grupo, com "Palavras ligadas" ao lado; ancorada à direita do ícone, cresce para a esquerda sem invadir a barra direita; escolher recolhe, clicar fora/Esc/ícone fecha, modelo atual indicado, rótulos acessíveis/tooltips, toques de 44px, sem borrão e sem altura permanente. Celular sem mudança. Sem SQL, sem biblioteca nova, sem Lote 2.

**Validação local:** `npm run lint` 0 erros, `npm run build` OK, `git diff --check` limpo; `dist` com 5 músicas, 32 capas e worker do MapLibre; pacote inicial continua 352.982 B, sem a biblioteca de painéis; chunk preguiçoso `WorkspaceHost` continua 60.193 B. Sem prova visual/interativa/celular — teste de Genildo após a publicação: painéis respeitando a barra direita com Detalhes aberto/fechado e menu lateral aberto/recolhido, barra de layouts abrindo na horizontal e recolhendo ao escolher, cabeçalho recolhido, temas, Aa e modo normal idêntico.

## Ambiente de Estudo — Lote 2: catálogo de ferramentas nos painéis (15 dez 2026 — publicação aprovada por Genildo)

Autorizado por Genildo em 15 dez 2026 às 02:14 -03, sobre os Lotes 0/1 e ajustes publicados (main `5124c81`); publicação aprovada por ele em 15 dez 2026 às 02:18 -03. **Nenhum SQL, sem Lote 3.** `package-lock.json` continua fora.

**Auditoria prévia:** o registro tinha Bíblia + 11 ferramentas do Leitor. Das nove ferramentas pedidas, sete já eram view de micronúcleo com provider + hostBridge tipado (concordância, léxicos hebraico/grego, morfologia, referências cruzadas, Laboratório de Exegese, Assistente) e três eram módulo monolítico com estado próprio (Interlinear, Dicionário Strong, Pesquisa Avançada). Nenhuma precisou de cópia nem de versão nova.

**O que entrou:** catálogo com 10 entradas (léxicos hebraico e grego separados) em `workspaceRegistro.ts`, agora com categorias no seletor de cada painel (Leitura e tradução, Idiomas originais, Análise lexical, Exegese e hermenêutica, Pesquisa bíblica, Referências e concordância, Assistência ao estudo), incluindo as ferramentas do Leitor já existentes. Adaptadores preguiçosos em `src/dalet/workspace/panels/` (um por ferramenta) + `WorkspaceCatalogPanel.tsx` (chunk por ferramenta só ao selecionar, reaproveita o já baixado, erro de carregamento com "Tentar novamente" sem derrubar os outros painéis). Cada ferramenta recebe o contexto do painel (id do lugar, livro/capítulo/versículo/tradução, referência legível, origem, revisão) e devolve pedidos pelo bridge do ambiente: versículo vai ao Leitor principal sem sair do Workspace; Strong/léxico/morfologia/concordância pedidos por outra ferramenta abrem em painel visível reaproveitando o lugar onde já estão, com semente (termo/código) e sem duplicar. Interlinear, Referências Cruzadas e Laboratório de Exegese seguem o versículo do contexto; Strong/léxicos/morfologia/concordância são semeados pelo pedido ou pela palavra/código em estudo; Pesquisa Avançada e Assistente semeiam ao abrir e não apagam o trabalho ao trocar de versículo. Seleção independente por painel com a regra já existente: escolher módulo presente em outro lugar troca os dois de lugar, nunca duplica leitura nem ferramenta.

**Adaptações mínimas nas ferramentas (comportamento fora do Workspace preservado):** `BibliaInterlinearModule` aceita `panelContext` opcional e segue a revisão do contexto; `ConcordanceView` aceita entrada inicial opcional (termo/código/referência, busca semeada ao abrir); `ExegesisLabView` aceita `syntaxAvailable` opcional e no painel esconde o botão de Análise Sintática (Sintaxe demonstrativa, fora do lote). Nos módulos monolíticos, a navegação global é traduzida pelo adaptador: versículo ao Leitor principal, Strong em painel, Laboratório de Idiomas abre o léxico do testamento em estudo. O Assistente continua podendo abrir o Atlas (sai do ambiente, como já fazia).

**Fora do lote, não antecipado:** sincronização completa/grupos, flutuantes, arrastar painéis, docking avançado, ambientes salvos, exportar/importar, segunda Bíblia, Atlas em painel, personagens/povos/genealogias/arqueologia, cronologia e integrações médias, Sintaxe e demais não preparadas, adaptação mobile. Celular sem mudança; modo normal idêntico e sem download do motor nem do catálogo.

**Validação local:** `npm run lint` 0 erros, `npm run build` OK, `git diff --check` limpo; `dist` com 5 músicas, 32 capas e worker do MapLibre; adaptadores em chunks próprios de 418–937 B mais os chunks já existentes das ferramentas, só ao selecionar; pacote inicial 353.296 B (+314 B sobre os 352.982 B anteriores, sem código do catálogo nem da biblioteca de painéis); chunk preguiçoso `WorkspaceHost` 67.897 B. Script de lógica: 22 ids únicos no registro, 7 categorias em uso, 10 entradas de catálogo com adaptador. Sem prova visual, interativa ou de celular e sem capturas — teste de Genildo após a publicação: abrir cada ferramenta num painel, combinações (Interlinear+Strong, Concordância+Léxicos, Referências+Exegese, Pesquisa+Assistente), contexto seguindo o versículo, pedidos entre ferramentas sem duplicar, rolagem interna, painel estreito com grades internas das views (que olham a janela, não o painel — risco conhecido), cabeçalho recolhido e modo normal idêntico.

## Ambiente de Estudo — Lote 3: sincronização entre painéis (15 dez 2026 — publicação aprovada por Genildo)

Autorizado por Genildo em 15 dez 2026 às 02:33 -03, sobre os Lotes 0/1/2 e ajustes publicados (main `3952b74`); confirmações específicas após alertas automáticos às 02:38 -03; publicação aprovada por ele em 15 dez 2026 às 02:41 -03. **Nenhum SQL/Supabase/API, sem Lote 4.** `package-lock.json` continua fora.

**O que entrou:** três modos de sincronização por lugar de painel — acompanhar a Bíblia principal, independente (referência própria) e grupo (cores e nomes, criar/renomear/excluir, adicionar/retirar, referência inicial e contexto próprio do grupo). Distribuidor central em `src/dalet/workspace/workspaceSync.ts` (funções puras sobre a configuração; nenhuma ferramenta implementa sincronização própria), controle discreto no cabeçalho de cada painel (`WorkspaceSyncControl.tsx`: elo = principal, alfinete = independente, ponto colorido = grupo; menu compacto sem borrão, fecha ao clicar fora/Esc/escolher; campo "Ir para referência" nos modos independente e grupo). Configuração em `workspaceTipos.ts` (`panelSync` por lugar + `syncGroups`), na sessão como o restante do ambiente: sobrevive aos cinco layouts e a desligar/religar na sessão; lugar fora do modelo mantém modo/grupo/referência sem receber eventos nem fazer requisição.

**Política de navegação manual (uniforme):** painel sincronizado pedindo outro versículo move a Bíblia principal e todos os que a acompanham; navegação dentro da ferramenta (seletores próprios) é vista temporária e a próxima mudança do principal volta a sincronizar. Independente muda só a própria referência; grupo muda só a referência do grupo e só os membros recebem. Só o painel principal atualiza a posição global de leitura — secundários e grupos mantêm contextos locais e não alteram versículo global, Leitor tradicional nem histórico. Palavra aberta de painel não sincronizado abre o Strong em painel, sem tocar o foco do Leitor. Ferramentas do Leitor em painel independente/de grupo carregam o capítulo da própria referência (versículos + subtítulos sob demanda, com carregando/erro/"Tentar novamente"); catálogo recebe o contexto efetivo do painel (origem principal/painel/grupo e revisão derivada da referência).

**Proteções:** atualização com origem identificada; pedido igual à referência atual devolve a mesma configuração (sem propagação, ciclo, duplicada ou re-render); grupo excluído transforma membros em independentes preservando a referência; grupo inexistente volta ao principal sem travar; virar independente ou criar grupo nasce da referência atual do painel, sem salto. Ícone `pin` acrescentado a `DaletIcons.tsx`.

**Fora do lote, não antecipado:** flutuantes, arrastar painéis, docking avançado, ambientes salvos, exportar/importar, segunda Bíblia independente, adaptação mobile, novos módulos. Celular sem mudança; modo normal idêntico e sem download do motor nem da sincronização.

**Validação local:** `npm run lint` 0 erros, `npm run build` OK, `git diff --check` limpo; `dist` com 5 músicas, 32 capas e worker do MapLibre; pacote inicial 353.582 B (+286 B do ícone, sem código de sincronização); chunk preguiçoso `WorkspaceHost` 78.896 B só ao ligar o Modo Estudo. Script de lógica do distribuidor: 32 verificações aprovadas cobrindo os cenários 1–7 do pedido (principal, independência, grupos isolados, isolamento, cinco layouts, duplicada sem propagação, exclusão de grupo). Sem prova visual, interativa ou de celular e sem capturas — teste de Genildo após a publicação: os três modos em tela, criar grupo azul/verde, referência digitada, ferramentas seguindo o versículo, troca de layout mantendo tudo, cabeçalho recolhido e modo normal idêntico.

## Notas de Mackintosh em Gênesis 1–11 (15 dez 2026 — publicação aprovada por Genildo)

Pedido de Genildo (14 dez 2026, sentindo falta das Notas sobre o Pentateuco; amostra de Gênesis 1 lida e aprovada por ele em 15 dez 2026 às 14:00 -03): preparar localmente o lote Mackintosh em Gênesis, sem publicar. Preparado sobre a `main` em `84b3002` (Lote 3 do Workspace); `package-lock.json` fora e piloto da Biblioteca intocado. Publicação aprovada por Genildo em 15 dez 2026 às 15:22 -03.

**Fonte e licença:** C. H. Mackintosh (1820–1896), *Notes on the Book of Genesis*, primeira edição americana (Filadélfia, 1863, texto da 4ª edição), domínio público, texto conferido no Project Gutenberg nº 37915 (https://www.gutenberg.org/ebooks/37915). Leitura nossa, resumida e traduzida do original inglês; nenhuma tradução portuguesa moderna consultada. Selo visível: "Tradução/resumo por IA · não revisado · perspectiva dos Irmãos (dispensacionalista)" — a perspectiva é declarada no selo, na abertura e no fecho de cada leitura; o selo de perspectiva como decisão de Genildo segue registrada como aberta, e esta redação honesta é a proposta deste lote para ele aprovar ou ajustar.

**Cobertura exata deste lote: Gênesis 1–11**, em 7 leituras nas divisões do próprio Mackintosh (capítulos 4–5 e 6–9 agrupados por ele): Gênesis 1 (936 palavras), 2 (849), 3 (932), 4–5 (995), 6–9 (941), 10 (454) e 11 (677) — palavras reais contadas por script, tempo a 180 palavras/min. O original de Gênesis 1–11 tem ~33,7 mil palavras; o livro inteiro cobre Gênesis 1–50 (~92,7 mil palavras, detalhado em 1–26 e agrupado de 27 em diante). **Gênesis 12–50 fica para lotes seguintes**; nada aqui finge o livro inteiro. Adaptações declaradas nos arquivos: polêmicas datadas (Roma, racionalismo europeu, geólogos) reduzidas ao princípio defendido ou omitidas; notas de rodapé do original omitidas ou resumidas; citações bíblicas só por referência clicável ou frase curta.

**Onde mora:** prateleira nova "Notas de Mackintosh" (coleção `mackintosh`) na aba Ler da Biblioteca, no precedente dos sermões de Spurgeon — leitura corrida capítulo a capítulo, que é a forma do Mackintosh, em vez de seções por versículo na base de comentários clássicos (355 seções/8 autores, intocada; sem duplicar texto). Metadados leves em `src/dalet/biblioteca/notasMackintosh.ts`; texto de cada leitura em arquivo próprio em `src/dalet/biblioteca/mackintosh/`, baixado só ao abrir (7 chunks separados conferidos no `dist`). Capa reaproveita a arte já creditada do Pentateuco (Doré, entrega da Lei), sem imagem nova nem binário. Progresso/favorito/ouvir/imprimir herdados da Biblioteca. Busca universal acha por título/autor/tema/passagem com caminho "Biblioteca › Notas de Mackintosh › título" e destino exato; índice guarda só metadados (frase do meio da leitura não acha — mesmo limite do piloto de Spurgeon). Painel Comentários do Leitor e acordeão do Descobrir não ganharam Mackintosh neste lote, para não duplicar nem inchar o Leitor; ligar depois é decisão separada.

**Validação local:** `npm run lint` 0 erros, `npm run build` OK, `git diff --check` limpo; `dist` com 5 músicas, 32 capas, worker do MapLibre e 7 chunks de leitura separados; pacote inicial 353,62 KB (sem peso relevante novo; metadados e textos sob demanda). Sem prova visual, interativa ou de celular — teste de Genildo após a publicação: conferir prateleira, leitura de Gênesis 1 e 3, busca por "Mackintosh" e "Babel", selo de perspectiva e capa.

## Mackintosh texto completo, lote 1: Gênesis 1–3 (15 dez 2026 — publicação aprovada por Genildo)

Decisão de Genildo em 15 dez 2026 às 15:33 -03: "Quero o texto completo do Mackintosh, lote a lote", substituindo os resumos. Preparado localmente sobre a `main` em `dbe326b` (prateleira publicada); `package-lock.json` fora, piloto da Biblioteca intocado, sem GitHub/deploy/SQL.

**Cobertura deste lote:** Gênesis 1, 2 e 3 traduzidos por inteiro do original em domínio público (Gutenberg nº 37915), substituindo os resumos nos mesmos itens da prateleira, sem duplicar: Gênesis 1 com 4.600 palavras (8 partes, 42 parágrafos, ~26 min), Gênesis 2 com 4.155 (7 partes, 29 parágrafos, ~23 min) e Gênesis 3 com 6.793 (10 partes, 38 parágrafos, ~38 min) — palavras reais contadas por script, tempo a 180 palavras/min. Notas de rodapé do autor incluídas como "Nota do autor:" (2 em Gênesis 1, 3 em Gênesis 2, 2 em Gênesis 3); polêmicas datadas (geólogos, racionalismo europeu, Roma, decretos) mantidas com fidelidade, sem ampliar, e isso declarado no fecho; citações bíblicas em frase curta com referência. Títulos das partes são editoriais (Mackintosh não usa subtítulos). Selo dos três: "Tradução por IA · não revisada · perspectiva dos Irmãos (dispensacionalista)", etiqueta "texto completo". Gênesis 4–11 continuam tradução/resumo rotulado (etiqueta "resumo", selo antigo) até os próximos lotes; descrição da prateleira e fecho de cada leitura deixam claro o que já é completo e o que ainda é resumo. Busca universal segue só por metadados, agora também por "texto completo"/"resumo".

**Plano lote a lote:** completar Gênesis 4–11 (4–5, 6–9, 10, 11), depois Gênesis 12–50 nas divisões dele, e em seguida o restante do Pentateuco (Êxodo, Levítico, Números, Deuteronômio), cada lote com aprovação própria antes de publicar. Arquivos por capítulo em `src/dalet/biblioteca/mackintosh/` (31.172 / 28.140 / 43.576 B), nenhum acima de ~90 KB; chunks sob demanda de 29.045 / 26.283 / 41.650 B.

**Validação local:** `npm run lint` 0 erros, `npm run build` OK, `git diff --check` limpo; `dist` com 5 músicas, 32 capas, worker do MapLibre e 7 chunks de leitura separados; pacote inicial 353.623 B, idêntico ao publicado (sem peso novo). Sem prova visual, interativa ou de celular — teste de Genildo após a publicação: ler Gênesis 1 e 3 completos, conferir etiqueta/selo "texto completo" contra "resumo" em 4–11, tempo de leitura e busca por "texto completo".

## Mackintosh no bloco de comentaristas (15 dez 2026 — publicação aprovada por Genildo)

Pedido de Genildo em 15 dez 2026 às 15:48 -03: "acrescente C H mackintosh no bloco de comentaristas ligando ele assim como os outro ao texto bíblico". Preparado localmente sobre a `main` publicada `5b9af0f` (Gênesis 1–3 texto completo); `package-lock.json` fora, piloto da Biblioteca intocado, sem SQL; publicação aprovada por Genildo em 15 dez 2026 às 15:52 -03.

**O que entrou:** C. H. Mackintosh como 9º autor da base de comentários clássicos (403 seções, 9 autores), nos mesmos caminhos dos outros: cartão/acordeão Comentários do Leitor (capítulo e versículo, inclusive painel do Workspace, que usa o mesmo painel), folha Descobrir, marcadores nos números dos versículos, busca universal (seções e autor, com selo próprio) e fundamentação da IA no servidor. Na Biblioteca de Comentários, perfil do autor e ficha da obra (Gênesis 1–11), que também é o destino da busca por autor.

**Fonte única, sem duplicar:** as 48 seções são derivadas em `src/dalet/data/classicCommentaryMackintosh.ts` dos mesmos arquivos da prateleira (`src/dalet/biblioteca/mackintosh/*.ts`); nenhum texto copiado para segundo lugar. Quando um lote completar Gênesis 4–11 na prateleira, as seções acompanham automaticamente. Cada parte editorial da leitura vira uma seção ancorada numa faixa de versículos editorial (Mackintosh escreve ensaio por capítulo, não versículo a versículo; a faixa diz onde a parte se apoia). Abertura/conclusão editoriais da prateleira ficam fora das seções.

**Cobertura honesta:** só Gênesis 1–11 (Gn 1: 8 seções, 2: 7, 3: 10, 4: 6, 5: 2, 6: 3, 7: 2, 8: 1, 9: 2, 10: 3, 11: 4). Gênesis 1–3 texto completo traduzido por IA; 4–11 ainda tradução/resumo — o selo próprio do autor declara os dois estados e a perspectiva dos Irmãos (dispensacionalista), e aparece no Leitor, no Descobrir, na busca e na resposta da IA. Genealogias de Gn 10:13–32 e Gn 11:10–32, não comentadas por ele, ficam sem seção. Fora de Gn 1–11 ele não aparece, como os outros autores parciais. Parágrafos das seções agora preservados na tela (`whitespace-pre-line` no painel e na folha).

**Custo conhecido:** o chunk preguiçoso de comentários clássicos cresceu para 348.608 B (o texto do Mackintosh entra nele, como o dos outros autores; baixado ao abrir Leitor/Descobrir/busca, com cache longo), e os chunks da prateleira continuam separados por leitura. Pacote inicial 353.972 B (+349 B sobre os 353.623 B publicados, só referências). Na IA, a fundamentação coleta no máximo 4 comentaristas por passagem: em Gênesis 1, onde cinco autores já cobrem, Mackintosh (último da ordem) pode ficar fora do trecho enviado; em Gênesis 2–11 ele é o único e entra.

**Validação local:** script de conferência com 25 verificações aprovadas (9 autores, 403 seções, 48 do Mackintosh por capítulo, faixas dentro dos capítulos, fonte única: 48 partes e 135 parágrafos presentes nas seções, abertura/conclusão fora, Gn 1:1 e 3:15 com Mackintosh, Gn 10:20/11:20/12:1 sem, capítulo Gn 3 só Mackintosh com 10 seções, selo com perspectiva); `npm run lint` 0 erros; `npm run build` OK; `dist` com 5 músicas, 32 capas e worker do MapLibre. Sem prova visual, interativa ou de celular — teste de Genildo após aprovação/publicação: abrir Comentários em Gênesis 1, 3 e 11 no Leitor (versículo e capítulo), folha Descobrir, busca por "Mackintosh", Biblioteca de Comentários e selo.

## Mackintosh texto completo, fase 2: Gênesis 4–11 (15 dez 2026 — publicação aprovada por Genildo)

Pedido de Genildo em 15 dez 2026 às 16:05 -03: "continue com C.H. Mackintosh textos completos, próxima fase". Preparado localmente sobre a `main` publicada em `91c12a1` (Mackintosh comentarista); `package-lock.json` fora, piloto da Biblioteca intocado, sem SQL; publicação aprovada por Genildo em 15 dez 2026 às 16:08 -03.

**Cobertura desta fase:** Gênesis 4–11 traduzido por inteiro do original em domínio público (primeira edição americana, Filadélfia, 1863; Gutenberg nº 37915), substituindo os resumos nos mesmos itens da prateleira, agrupamentos dele mantidos, sem duplicar: Gênesis 4–5 com 7.811 palavras (10 partes, 54 parágrafos, ~43 min), Gênesis 6–9 com 7.810 (11 partes, 40 parágrafos, ~43 min), Gênesis 10 com 1.009 (4 partes, 9 parágrafos, ~6 min) e Gênesis 11 com 1.677 (5 partes, 10 parágrafos, ~9 min) — palavras reais contadas por script (abertura + parágrafos + conclusão), tempo a 180 palavras/min. Com isso, **Gênesis 1–11 inteiro está em texto completo** na prateleira (7 leituras, todas `textoCompleto: true`, etiqueta "texto completo", selo "Tradução por IA · não revisada · perspectiva dos Irmãos (dispensacionalista)" — sem a palavra resumo). Notas de rodapé do autor incluídas como "Nota do autor:" (3 em Gênesis 4–5; 7 parágrafos de notas em Gênesis 6–9; nenhuma em 10 e 11 — os números entre colchetes ali são marcas de página da edição). Polêmicas datadas mantidas com fidelidade, sem ampliar, declaradas no cabeçalho/fecho de cada leitura (religião sem sangue, trilhos/fios elétricos, expositores proféticos, batismo, Babilônia sistema, Roma/Tibre, associações do século XIX). Citações bíblicas em frase curta com referência, salvo as citações longas que o próprio autor faz como parágrafo (Gênesis 11:1–4 e 11:6–8; 1 Pedro 3:18–22 em Gênesis 6–9), mantidas integrais e declaradas. Títulos das partes editoriais. Gênesis 10 comenta só Ninrode/Babilônia (genealogia vv. 11–32 sem seção) e Gênesis 11 só Babel vv. 1–9 (genealogia e chamado de Abraão ele deixa para a seção seguinte, Capítulo XII) — declarado nas leituras.

**Comentarista acompanhou pela fonte única:** faixas editoriais revistas em `classicCommentaryMackintosh.ts` para as novas partes (10/11/4/5); Mackintosh passa a **55 seções** em Gênesis 1–11 (Gn 1: 8, 2: 7, 3: 10, 4: 7, 5: 3, 6: 4, 7: 3, 8: 2, 9: 2, 10: 4, 11: 5) e a base clássica a **410 seções, 9 autores**. Selo do autor atualizado para "Gênesis 1–11 em tradução completa por IA · não revisado · perspectiva dos Irmãos (dispensacionalista)"; descrição da prateleira e ficha na Biblioteca de Comentários idem. Busca universal segue só por metadados, agora "texto completo" em todas as leituras dele.

**Arquivos desta fase:** os quatro textos em `src/dalet/biblioteca/mackintosh/` (50.699 / 50.972 / 8.427 / 12.322 B, nenhum acima de ~90 KB), `notasMackintosh.ts`, `classicCommentaryMackintosh.ts`, `classicCommentary.ts` (selo + registro), `bibliotecaTipos.ts` (descrição da coleção), `commentaryProvider.ts` (ficha) e este documento. Arquivos locais de lotes anteriores idênticos aos publicados não devem ser reenviados.

**Custo conhecido:** pacote inicial inalterado (353.972 B). Os chunks das leituras 4–5/6–9 cresceram para ~48,6/48,9 KB no `dist` (10: 6,9 KB; 11: 10,6 KB), compartilhados entre prateleira e chunk de comentários clássicos (348.633 B + chunks Mackintosh importados) — baixados ao abrir Leitor/Descobrir/busca ou a leitura, com cache longo; nada no carregamento inicial.

**Validação local:** script de conferência aprovado (55 seções, faixas válidas, todas as leituras `textoCompleto`, palavras conferidas, âncoras Gn 4:4/5:24/6:8/9:13/10:9/11:4 presentes, genealogias Gn 10:20/11:20 sem seção, nenhuma seção falando em resumo; base total 410 seções/9 autores; Gn 1:1 com seis autores incluindo Mackintosh, Gn 12:1 sem); `npm run lint` 0 erros; `npm run build` OK; `dist` com 5 músicas, 32 capas e worker do MapLibre. Sem prova visual, interativa ou de celular — teste de Genildo após aprovação/publicação: ler Gênesis 4–5 e 11 completos, Comentários em Gênesis 4, 6 e 11, etiqueta/selo sem "resumo", tempos e busca por "texto completo".

**Plano seguinte:** Gênesis 12–50 nas divisões dele (XII, XIII, XIV, XV, XVI, XVII, XVIII, XIX, XX, XXI, XXII, XXIII, XXIV, XXV, XXVI, XXVII–XXXV, XXXVI/XXXVII–L agrupados no original), lote a lote com aprovação própria, depois o restante do Pentateuco.

## Ambiente de Estudo — Lote 4: janelas flutuantes e docking (15 dez 2026 — publicação aprovada por Genildo)

Autorizado por Genildo em 15 dez 2026 às 16:26 -03, sobre os Lotes 0–3 publicados; publicação aprovada por ele em 15 dez 2026 às 16:32 -03. **Sem SQL/Supabase ou Lote 5.** `package-lock.json` fora, piloto da Biblioteca intocado.

**O que entrou:** cada lugar de painel pode flutuar como janela dentro da área do Workspace (nunca janela do navegador), arrastar pela barra superior, redimensionar por bordas/cantos (mínimos 300×240, limites da área, janela nunca some por completo), minimizar para bandeja inferior, maximizar/restaurar exato, reencaixar e fechar. Docking arrastando sobre painel encaixado com indicador de região (esquerda/direita/superior/inferior/substituir no centro; substituir faz o alvo flutuar, sem apagar nem duplicar) e comando explícito de reencaixe na barra da janela. Várias janelas simultâneas com ordem de sobreposição ao tocar; setas do teclado movem a janela focada. Semântica documentada em `workspaceFloating.ts`: fechar remove da composição preservando módulo/contexto/sincronização do lugar e volta pela bandeja de painéis fechados ou pelo catálogo; minimizar mantém montado e com contexto.

**Arquitetura:** identidade é o lugar de painel (módulo, contexto e sincronização do Lote 3 vivem no lugar). Conteúdo montado uma vez em camada estável sobre a grade em `DaletWorkspace.tsx`: encaixado ocupa o retângulo medido do lugar na árvore, flutuante ocupa o retângulo da janela — trocar de estado não desmonta a ferramenta. Árvore de docking dinâmica (`dockTree` na configuração da sessão) sobre os cinco modelos; trocar de modelo volta à árvore do modelo preservando janelas flutuantes, fechados e sincronização. Funções puras em `workspaceFloating.ts`; botões flutuar/fechar no cabeçalho do painel (`WorkspaceHost.tsx`); catálogo reaproveita janela flutuante (restaura e traz para frente) ou lugar fechado (reabre). Posições só na sessão; persistência de ambientes é o Lote 5.

**Validação local:** script de lógica com 37 verificações aprovadas (flutuar um/vários, limites de mover/redimensionar, minimizar/maximizar/restaurar, reencaixar nas quatro direções e substituir, nove variantes de layout com janela aberta, fechar/reabrir, sincronização independente/grupo intacta ao flutuar). `npm run lint` 0 erros, `npm run build` OK; `dist` com 5 músicas, 32 capas e worker do MapLibre; pacote inicial 353.972 B inalterado e sem código flutuante (só no chunk preguiçoso `WorkspaceHost`, 92,14 KB). Sem capturas nem prova visual/interativa/celular — teste de Genildo após publicação: flutuar, arrastar, redimensionar, indicadores de encaixe, minimizar/maximizar, fechar/reabrir e modo normal idêntico.

## Ambiente de Estudo — Lote 5: ambientes personalizados (15 dez 2026 — publicação aprovada por Genildo)

Autorizado por Genildo em 15 dez 2026 às 16:41 -03, sobre os Lotes 0–4 publicados (main `3c8fc60`); publicação aprovada por ele em 15 dez 2026 às 16:45 -03. **Sem SQL/Supabase, sem Lote 6 e sem mexer no mobile.** `package-lock.json` fora, piloto da Biblioteca intocado.

**O que entrou:** ambientes nomeados salvos só no aparelho, chave única versionada `dalet_workspace_ambientes_v1` em `localStorage` (sem conta, sem servidor, sem sincronização entre aparelhos — aviso visível no gerenciador). Cada ambiente guarda a estação completa: layout, árvore de docking, proporções, ferramentas por painel, contextos de sincronização (independentes e grupos com nome/cor/referência), janelas flutuantes (posição, tamanho, ordem, minimizado/maximizado e retângulo de restauração), painéis fechados, "Palavras ligadas" e a referência da Bíblia principal ao salvar. Não guarda texto bíblico nem estado interno temporário das ferramentas. Gerenciador no botão "Ambientes" do menu do Ambiente de Estudo (chunk preguiçoso `WorkspaceAmbientesMenu`): salvar atual com nome, criar em branco, abrir, renomear, duplicar, excluir com confirmação, definir/remover padrão, exportar JSON e importar JSON como ambiente novo. Nome vazio recusado; repetido ganha sufixo numerado. Ambiente ativo e alterações não salvas são indicados; abrir outro ambiente com alterações pendentes pede confirmação antes de abandonar; gravação só nas operações do gerenciador, nunca durante arraste/redimensionamento.

**Ativação:** política salva no aparelho — recuperar o último ambiente usado (padrão de fábrica), abrir o ambiente padrão ou sempre a composição inicial. Na primeira ativação da sessão, só a organização é restaurada; a posição global de leitura não se move sozinha. Abrir pelo gerenciador leva a Bíblia principal à referência salva. Desligar/religar na mesma sessão mantém o arranjo atual; modo normal idêntico e sem motor.

**Segurança/migração:** formato versionado (v1) com migração do rascunho v0; versão desconhecida ou dado corrompido nunca é apagado nem sobrescrito — o gerenciador avisa e só apaga se Genildo tocar em "Começar do zero". Ambiente corrompido individual é descartado sem comprometer os demais. Restauração e importação passam por validação completa (`workspaceAmbientes.ts`): ferramenta desconhecida substituída com aviso, duplicada trocada, grupo fantasma e referência inválida voltam a acompanhar o principal, dimensões/posições corrigidas aos limites, painel duplicado na composição removido. Importação exige formato `dalet-ambiente-estudo` e versão suportada, nunca executa conteúdo do arquivo e sempre entra como novo, sem sobrescrever.

**Validação local:** script de lógica com 32 verificações aprovadas (salvar/restaurar 2/3/4/avançado, flutuante minimizado, independente e grupo, releitura após serializar, isolamento, nome repetido/vazio, padrão/último/inicial, alterações pendentes, exportar/importar, arquivo inválido, versão incompatível, ferramenta inexistente, restauração segura, migração v0, corrompido isolado). `npm run lint` 0 erros, `npm run build` OK, `git diff --check` limpo; `dist` com 5 músicas, 32 capas e worker do MapLibre; pacote inicial 353.972 B inalterado e sem código de ambientes (lógica no chunk do Leitor, gerenciador em chunk preguiçoso próprio). Sem capturas nem prova visual/interativa/celular — teste de Genildo após publicação: salvar/abrir/renomear/duplicar/excluir, fechar e reabrir o navegador, padrão/último, alterações não salvas, exportar/importar e modo normal idêntico.

## Correção: painel estreito e ficha da palavra (15 dez 2026 — publicação aprovada por Genildo)

Pedido de Genildo em 15 dez 2026 às 16:59 -03, com print: Dicionário Strong no Painel 2 espremido em coluna estreitíssima com texto quebrando letra a letra; e ficha da palavra abrindo tela inteira ao clicar numa palavra. Publicação aprovada por ele em 15 dez 2026 às 17:05 -03.

**Causa:** cabeçalhos e grades das ferramentas olhavam a largura da janela (`lg:`/`xl:`), não a do painel — janela larga punha título e seletor lado a lado dentro de painel estreito, espremendo o título. **Correção:** raiz de Strong, Interlinear, Pesquisa Avançada, léxicos hebraico/grego, Concordância e Laboratório de Exegese vira `@container` e os cortes principais (cabeçalho em linha, grades de resultados, divisão 12 colunas, filtros) passam a container queries (`@[560px]`–`@[1100px]`): em página inteira o comportamento é o mesmo de antes; em painel/janela estreita empilha legível, sem rolagem horizontal da página. Morfologia, Referências Cruzadas e Assistente auditados sem o defeito estrutural (grades de chips do Assistente seguem por janela, sem espremer texto).

**Ficha da palavra:** fora do Modo Estudo, web abre popup arrastável/gaveta/tela cheia pela casca `DaletBottomSheet` (tamanho xl), nunca página inteira; celular continua folha de baixo para cima. Dentro do Modo Estudo na web, clicar numa palavra abre a ficha num painel do Ambiente (`catalogo:ficha-palavra`, adaptador preguiçoso com o mesmo `WordStudySheet`): reaproveita o painel da ficha se existir (inclusive flutuante minimizado, que restaura e vem para frente); havendo Dicionário Strong aberto e código conhecido, semeia o Strong; em tela única abre a divisão dupla com a ficha no Painel 2. Layout, sincronização, contexto e posição de leitura preservados; palavra abre ficha sem barrinha e fora da palavra só barrinha, como antes. O layout `page` do `WordStudySheet` ficou sem uso.

**Validação local:** `npm run lint` 0 erros, `npm run build` OK, `git diff --check` limpo; `dist` com 5 músicas, 32 capas, worker do MapLibre e chunk preguiçoso `FichaPalavraPanel`; CSS emitido com `@container (width>=560/640/720/760/900/1100px)`; pacote inicial 353.972 B inalterado. Sem prova visual/interativa/celular — teste de Genildo após a publicação: Strong no painel estreito e flutuante, clique em palavra fora do Modo Estudo (popup), dentro com divisão, com Strong aberto e em tela única, e celular como antes. `package-lock.json` fora, piloto da Biblioteca intocado, sem SQL.

## Lote 5 revisitado: Ficha da Palavra no ambiente e descartar alterações (15 dez 2026 — publicação aprovada por Genildo)

Prompt de Genildo em 15 dez 2026 às 17:20 -03 repetindo o Lote 5 já publicado, incluindo explicitamente a Ficha da Palavra na persistência (item 6) e nos testes (9 e 27). Auditoria contra o código publicado (main `1bd109a`) sem reconstruir: gerenciador, persistência versionada, padrão/último, alterações pendentes, exportar/importar e migração já existiam e foram preservados. **Lacunas reais corrigidas só nesta etapa, publicação aprovada por Genildo em 15 dez 2026 às 17:23 -03:** (1) a palavra/código da Ficha da Palavra aberta vivia só na semente da sessão e se perdia ao salvar/restaurar — agora `panelWordStudies` na configuração guarda palavra, referência e código Strong por lugar de painel, acompanha a ficha ao trocar de lugar, entra em salvar/restaurar/exportar/importar com validação (livro conhecido, código `H/G` válido, só onde a ficha está aberta; inválida descartada com aviso sem derrubar o ambiente) e restaurar reabre a mesma ficha vencendo semente antiga da sessão; (2) botão explícito "Descartar alterações" no gerenciador (e "Descartar e continuar" no diálogo de abandono), voltando à estação e à referência salvas. Ambientes antigos sem `panelWordStudies` restauram como antes.

**Validação local:** script de lógica com 39 verificações aprovadas cobrindo os testes 1–27 do prompt no nível de lógica (criar/nomear, layouts, cinco painéis, flutuantes minimizadas/maximizadas, grupos, independente, ficha palavra/código em salvar/restaurar/exportar/importar, serializar e reler, renomear/duplicar/excluir, padrão/último/inicial, pendentes incluindo trocar a palavra da ficha, descartar, JSON inválido, versão incompatível, ferramenta inexistente, ficha inválida/em painel errado, isolamento, motor/gerenciador preguiçosos e `@container` nas sete ferramentas). `npm run lint` 0 erros, `npm run build` OK, `git diff --check` limpo; `dist` com 5 músicas, 32 capas e worker do MapLibre; pacote inicial 353.972 B inalterado e sem sinais de ambientes. Sem capturas nem prova visual/interativa/celular — teste de Genildo após aprovação/publicação: salvar ambiente com ficha aberta em "princípio" (H7225), fechar/reabrir, exportar/importar, descartar alterações e Strong em painel estreito. `package-lock.json` fora, piloto da Biblioteca intocado, sem SQL/Supabase, sem Lote 6 e sem mobile.

## Isolamento do core — Lote 1: cerca de fronteiras e CI (15 dez 2026 — publicação aprovada por Genildo)

Pedido de Genildo em 15 dez 2026 às 17:31 -03 ("core totalmente isolado, módulos desacoplados do núcleo"); auditoria somente leitura entregue no mesmo dia, lote 1 aprovado por ele às 17:33 -03 e publicação aprovada às 17:35 -03. **Publicação aprovada nesta etapa, sem SQL/Supabase.** `package-lock.json` fora, piloto da Biblioteca intocado, nenhum comportamento nem tela alterados.

**O que entrou:** mapa em `CORE-FRONTIERAS.md` (o que é core hoje — `components`, `navigation`, `registry`, `services`, `types`, `ui`, `interfaces`, `data`; entradas em `modules/`; ferramentas/domínios como feature; `api/` só importando `data` de `src/`). Cerca automática em `scripts/check-fronteiras.mjs` (Node, sem dependência nova): entrada não importa entrada; core não importa ferramenta/entrada (exceção de desenho: `registry` só com `import()` preguiçoso); ferramenta não importa outra ferramenta nem entrada; Supabase/REST (`/rest/v1`, `@supabase/supabase-js`) só nos arquivos da lista permitida. Baseline datada em `scripts/fronteiras-baseline.json` (2026-12-15) com a dívida explícita aresta por aresta: **78 arestas de exceção** (59 ferramenta→ferramenta, 16 core→ferramenta, 3 ferramenta→entrada) e **17 arquivos com Supabase/REST permitido**. A cerca falha com violação nova e também se exceção resolvida não sair da baseline; `npm run fronteiras:baseline` só regrava se for subconjunto da atual — exceções só diminuem. CI em `.github/workflows/ci.yml` (push na `main` e PR: cerca + tipos + build, sem segredos, sem deploy). Scripts npm novos: `fronteiras`, `fronteiras:baseline`, `tipos` e `check` (cerca + lint + build num comando).

**Decisão documentada de dependências no CI:** `package-lock.json` não é publicado (regra do fluxo) e o `bun.lock` do repositório está desatualizado (sem `react-resizable-panels`); o CI usa `npm install` pelas faixas do `package.json`, Node 24. Risco: versão nova dentro da faixa pode quebrar o CI sem mudança de código — avisa antes do deploy manual. Publicar o lock e trocar por `npm ci` é decisão separada.

**Validação local:** cerca verde no estado atual; cerca vermelha provada em teste controlado (arquivo temporário em `modules/` importando outro módulo e chamando `/rest/v1` falhou nas duas regras, `--write-baseline` recusou crescer, arquivo removido e cerca verde de novo — nenhuma violação ficou no código). `npm run check` verde (cerca + `tsc --noEmit` 0 erros + build OK); `dist` com 5 músicas, 32 capas e worker do MapLibre; pacote inicial 353.972 B inalterado; `ci.yml` com YAML válido. CI de verdade só roda depois da publicação no GitHub — não executado nesta etapa. Na publicação, o envio de `.github/workflows/ci.yml` pelo conector foi recusado pelo GitHub (403, integração sem permissão de workflows); a cerca, a baseline, o mapa e os scripts entraram, e o `ci.yml` aguarda entrada pela interface web do GitHub ou permissão de workflows da integração. Próximos lotes propostos na auditoria (contratos do core, portal de dados, Strong com dono único/H7225, destinos tipados, registro de armazenamento, quebra do Leitor, casca enxuta) seguem sem aprovação, cada um devendo encolher a baseline.

## Isolamento do core — Lote 2: contratos do core em `src/dalet/core/` (15 dez 2026 — publicação aprovada por Genildo)

Continuação aprovada por Genildo em 15 dez 2026 às 17:41 -03 ("Continue o processo de isolamento desacoplamento do sistema"), seguindo o plano da auditoria. **Publicação aprovada por Genildo em 15 dez 2026 às 17:44 -03** (sem SQL/Supabase; `package-lock.json` fora; piloto da Biblioteca intocado; `ci.yml` local intacto). Nenhum comportamento nem tela alterados: arquivos movidos como estavam, só com imports relativos ajustados e chaves de armazenamento no aparelho preservadas exatamente.

**O que entrou:** pasta nova `src/dalet/core/` com os contratos do núcleo — `navigation.ts` (tipos de navegação/módulo, de `types/`), `navigationHistory.ts` e `navigationMenuData.ts` (histórico e menu, de `navigation/`), `modulesRegistry.ts` (registro dos 34 módulos preguiçosos, de `registry/`), `appAppearance.ts` e `homeTheme.ts` (aparência/tema, de `services/`), `studyContextBridge.ts` e `bibleReference.ts` (contexto bíblico compartilhado, de `services/`), mais dois contratos novos extraídos: `iconName.ts` (tipo `DaletIconName`, que morava em `ui/DaletIcons.tsx`) e `biblicalContext.ts` (`BibleTranslationId`, que morava em `services/biblicalTextService.ts`). Os oito lugares antigos viraram reexportações temporárias de uma linha para nenhum importador quebrar de uma vez; `DaletIcons.tsx` e `biblicalTextService.ts` reexportam os tipos que saíram deles. Sem `index.ts` de barril de propósito (protege o pacote inicial). Cerca atualizada: `core/` é zona core com regra mais dura — não importa entrada, ferramenta nem as pastas do núcleo antigo (`components`, `navigation`, `registry`, `services`, `types`, `ui`, `interfaces`); exceção de desenho só para `core/modulesRegistry.ts` importar entradas com `import()` preguiçoso; ponte temporária única para `data/` (catálogo dos 66 livros), a resolver no lote do portal de dados. Mapa atualizado em `CORE-FRONTIERAS.md`, incluindo o que ficou para os lotes seguintes (migrar importadores e remover atalhos, ponte para `data/`, `interfaces/biblicalLibraryBridge.ts` fora do core, destinos tipados, registro de armazenamento).

**Baseline inalterada:** 78 arestas de exceção e 17 arquivos com Supabase/REST permitido, antes e depois — os contratos movidos não participavam de nenhuma aresta de exceção e nenhuma aresta mudou de nome, então não houve o que regravar (a baseline só pode diminuir).

**Validação local:** `npm run check` verde (cerca + `tsc --noEmit` 0 erros + build OK); pacote inicial 353.972 B inalterado; `dist` com 5 músicas, 32 capas e worker do MapLibre. Cerca provada em teste controlado: arquivo temporário em `core/` importando `services/` e `workspace/` falhou nas regras novas (`core->core-antigo` e `core->feature`), `--write-baseline` recusou crescer sem tocar a baseline, arquivo removido e cerca verde de novo. Sem prova visual, interativa ou de celular e sem capturas — como é só reorganização interna sem mudança de tela, o teste de Genildo após a publicação é abrir o app e conferir que navegação, tema, aparência da letra e módulos seguem iguais. Próximos lotes propostos na auditoria (portal de dados, Strong com dono único/H7225, destinos tipados, registro de armazenamento, quebra do Leitor, casca enxuta) seguem cada um com aprovação própria.

## Isolamento do core — Lote 3: portal de dados único (15 dez 2026 — publicação aprovada por Genildo)

Continuação aprovada por Genildo em 15 dez 2026 às 17:48 -03 ("Continue com o programa de isolamento e desacoplamento se houver mais alguma fase"), seguindo o plano da auditoria. **Publicação aprovada por Genildo em 15 dez 2026 às 17:54 -03, sem SQL** (`package-lock.json` fora; piloto da Biblioteca intocado). Nenhum comportamento nem tela alterados de propósito: resultados, mensagens de erro e fallbacks atuais preservados um a um.

**O que entrou:** `src/dalet/core/dataPortal.ts`, dono único no cliente da leitura das variáveis públicas do Supabase, dos cabeçalhos `apikey`/`Authorization`, do cliente Supabase compartilhado e das chamadas REST/RPC, com cache em memória somente opt-in (chave e validade declaradas por quem chama), deduplicação de pedidos iguais em andamento, cancelamento por `AbortSignal` e erro tipado `DataResult<T>`: `ok` (a base respondeu, mesmo com lista vazia), `absent` (HTTP 404/406), `not_configured` (variáveis ausentes) e `error` (rede, HTTP, cancelamento ou resposta inválida) — falha nunca mais se confunde com ausência na infraestrutura. `services/supabaseClient.ts` virou reexportação temporária do portal. Migrados para o portal todos os 15 arquivos do cliente que chamavam Supabase/REST na mão (8 serviços, 6 provedores de ferramenta e a concordância da busca), mais os provedores que só liam a configuração duplicada. O servidor `api/` continua fronteira separada, com variáveis de servidor, sem usar o portal do cliente. Ponte `core/` → `data/` resolvida: catálogo dos 66 livros em `core/biblicalBooks.ts` (lugar antigo reexporta) e a cerca agora proíbe `core/` → `data/` também. Strong com dono único continua sendo o Lote 4: aqui só a infraestrutura e as migrações mecânicas; o defeito intermitente do H7225 **não** está declarado resolvido.

**Baseline:** 78 arestas / 17 arquivos → **78 arestas / 2 arquivos** (só os 2 do servidor). A cerca designa `core/dataPortal.ts` como único lugar do cliente autorizado a conter `/rest/v1` e `@supabase/supabase-js`.

**Validação local:** `npm run check` verde (cerca + `npm run portal` com 20 verificações controladas sem rede real — ok com dado, lista vazia continua ok, 404/406 vira absent, HTTP 500 e falha de rede viram error tipado e nunca absent, não configurado e cancelamento separados, JSON inválido, mensagens preservadas, cache opt-in/expiração/falha fora do cache, CSV com content-range — + `tsc --noEmit` 0 erros + build OK); pacote inicial 354.024 B (+52 B sobre os 353.972 B anteriores, portal fora da abertura em chunk preguiçoso próprio); `dist` com 5 músicas, 32 capas e worker do MapLibre. Sem prova visual, interativa ou de celular — teste de Genildo após a publicação: abrir o app e conferir Leitor, busca, Strong, interlinear e concordância iguais. Próximo lote proposto (Strong com dono único/H7225) segue com aprovação própria.

## Referências clicáveis dentro dos comentários (15 dez 2026 — publicação aprovada por Genildo)

Pedido de Genildo em 15 dez 2026 às 18:08 -03: nos comentários, toda menção a livro bíblico com capítulo e versículo no meio do texto vira link clicável no próprio lugar (antes os links ficavam embaixo, no fim do texto); ao passar o mouse, sinalização de clicável e popup pequeno com o trecho da referência; ao clicar, abre o texto bíblico na referência mencionada. Subtítulos dos comentários em cor diferente do texto, dentro da paleta. **Publicação aprovada por Genildo em 15 dez 2026 às 18:11 -03** (`package-lock.json` fora; piloto da Biblioteca intocado; sem SQL; `ci.yml` local desatualizado não tocado).

**O que entrou:** detector puro no core, `src/dalet/core/referenciasNoTexto.ts` (nome completo ou abreviação dos 66 livros, com/sem acento, faixa, lista de versículos, continuação "; C:V" no mesmo livro e capítulo sozinho com nome completo; não linka número comum, livro sem número, capítulo fora do livro, versículo absurdo, minúscula, "Pedro" ambíguo sem 1/2 nem unidade comum tipo "João 3 vezes"). Componente único `src/dalet/components/TextoComReferencias.tsx`: link em vinho da paleta com sublinhado pontilhado dourado e fundo dourado suave no hover/foco; popup pequeno de prévia com o trecho na ARC (serviço de texto bíblico com cache de capítulo + cache de prévia por referência, estado honesto sem rede), preso à largura da tela sem rolagem horizontal, acima/abaixo conforme o espaço, fecha ao sair do mouse, Escape, toque fora e rolagem. Celular sem mouse: primeiro toque mostra a prévia com botão "Abrir no Leitor" dentro dela, segundo toque no link (ou no botão) abre — decisão para não levar a outra tela sem querer nem atrapalhar a leitura. Teclado: botão focável, foco mostra a prévia, Enter abre. Aplicado onde comentários são lidos, sem duplicar: Descobrir (`PassageDiscoverSheet`), painel Comentários do Leitor (`ReaderStudyPanel`, que o Workspace reaproveita) e leituras da Biblioteca (`BibliotecaLeituraView`: abertura, parágrafos, citação e conclusão — cobre Mackintosh e Spurgeon). Subtítulos em dourado da paleta (`--dalet-gold-700`): nome do autor no Descobrir e no painel do Leitor; títulos das partes, caixa "No original" e "Conclusão" na Biblioteca.

**Links do fim:** mantidos os botões curados de referência no fim de cada parte e no rodapé da leitura da Biblioteca, porque são referências escolhidas da parte e nem sempre aparecem mencionadas no texto — removê-los perderia destinos; o link no meio do texto cobre as menções. O cabeçalho de seção do painel do Leitor (livro capítulo:versículo acima de cada seção) também ficou, como título da seção. Se Genildo preferir, remover os botões do fim é mudança pequena e separada.

**Cobertura medida** (`scripts/check-referencias.ts`, 28 verificações, incluído no `npm run check` como `npm run referencias`): comentários clássicos 361 referências em 410 seções (Mackintosh 284, Clarke 21, JFB 14, Gill 14, Wesley 12, Barnes 9, Calvino 4, Henry 3, Spurgeon 0 na seção única; 337 com versículo e 24 só capítulo); Biblioteca: Mackintosh 282 e Spurgeon 6 nos parágrafos. Limites: referência só com versículo ("v. 16") ou capítulo genérico ("cap. 3") não linka por não ter livro; "Jo" sem acento cai em João (Jó exige acento); forma "1ª Coríntios" não reconhecida; prévia mostra até 3 versículos da faixa.

**Validação local:** `npm run check` verde (cerca sem violação nova, baseline 78/2 inalterada; portal 20; referências 28; `tsc --noEmit` 0 erros; build OK); pacote inicial 354.078 B (+54 B). Sem prova visual/interativa/celular — teste de Genildo após aprovação/publicação: passar o mouse numa referência no comentário (prévia), clicar e cair no versículo, no celular primeiro toque prévia e segundo abre, subtítulos dourados.


## Core isolado — Lote 4: Strong com dono único (15 dez 2026 — publicação aprovada por Genildo)

Preparado localmente a pedido de Genildo; publicação aprovada por ele em
15 dez 2026 às 21:24 -03. Novo
`src/dalet/core/strongService.ts` é o único lugar do cliente que consulta
a base Strong real (verbete por código, busca, linhas de `strong_entries`,
RPCs de léxico hebraico/grego), sobre o portal de dados, com cache
compartilhado e resultado tipado: `ok` / `absent` (ausência real) /
`invalid` / `not_configured` / `error`. Falha de consulta nunca vira
ausência e não fica no cache — corrige a causa provável do defeito
intermitente do H7225, em que `fetchStrongEntry` apagava o erro e a ficha
mostrava "não encontrada". Na ficha da palavra, falha mostra erro com
"Tentar de novo"; ausência real continua "Ficha não encontrada".

Migrados para o dono: ficha (`WordStudySheet`), painel do Leitor/Chave
Exegética (`ReaderStudyPanel`), Dicionário Strong, Léxico Hebraico e
Grego (RPC crua pelo dono), Descobrir, palavras-chave do Descobrir
passagem, significados da faixa interlinear, contagem de ocorrências
(`wordStudyService`), Laboratório de Exegese, busca universal
(`parseStrongCode`) e assistente no cliente (verbete real primeiro,
amostra demonstrativa rotulada só como fallback). Workspace entra pelos
painéis que reaproveitam essas peças. As amostras demonstrativas e as
reexportações de compatibilidade ficam em
`services/strongLexiconService.ts`, sem consulta. O servidor (`api/`)
continua fronteira separada e consulta a mesma tabela pela sua via; o
contrato compartilhado é o formato da base. Ocorrências por código na
concordância continuam do domínio da concordância.

Cerca: regra nova proíbe consulta Strong fora do dono no cliente;
baseline inalterada em 78 arestas / 2 arquivos. Prova
`scripts/check-strong.ts` (`npm run strong`, no `npm run check`) com
casos controlados sem rede real. Sem prova visual/interativa/celular —
teste de Genildo após aprovação/publicação: abrir "princípio" em
Gênesis 1:1 (H7225), ficha do Dicionário, léxicos e faixa interlinear
iguais; em falha de rede, erro com "Tentar de novo" em vez de "não
encontrada".

## Core isolado — Lote 5: destinos tipados (15 dez 2026 — publicação aprovada por Genildo)

Preparado localmente em 15 dez 2026; publicação aprovada por Genildo às 21:43 -03. Novo
`src/dalet/core/destinos.ts`: intenção tipada `DaletDestino`
(versículo, comentário, Strong, busca, nota, estudo salvo, item da
Biblioteca, leitura/coleção, livros, minha leitura, quiz, personagem,
povo, lugar, cidade, autor, evento, artefato, festa, mês, símbolo,
elemento, pessoa, comparação) com construtores `abrirVersiculo`,
`abrirStrong`, `abrirNota`, `abrirLeitura`, `abrirPorId` etc.
`onNavigateModule(módulo, destino)`, `initialDestino` e histórico de
navegação migrados; produtores (busca universal, menu, Descobrir,
início, Leitor, Pesquisa Avançada, painéis do Workspace) e
consumidores (Leitor, Biblioteca, Strong, Pesquisa, notas, assistente,
Atlas, calendário, personagens, povos, cronologia, arqueologia,
comentários, genealogias, simbolismo, tabernáculo, quiz) falam a
intenção, sem texto livre. Compatibilidade: `decodeDestinoLegado` /
`lerDestinoSalvo` leem o texto antigo ("ref:gen:1:1:ARC", "nota:123",
"ler:classicos") onde possa estar salvo, sem apagar dado; destino
inválido é recusado. Prova `scripts/check-destinos.ts`
(`npm run destinos`, no `npm run check`): 32 verificações. Baseline
inalterada 78/2. Pacote inicial 354.194 B (+71 B). Sem prova
visual/celular — teste após publicar: busca abrindo item exato,
menu Biblioteca, Strong pela ficha, voltar do navegador.

## Botões de referência no fim da leitura removidos (15 dez 2026 — publicação aprovada por Genildo)

Pedido de Genildo em 15 dez 2026 às 21:57 -03, com print do celular
(Mackintosh Gênesis 1), e decisão às 22:02 -03 de tirar **todos** os
botões do fim, inclusive os só-no-fim, mesmo perdendo referências
curadas que não aparecem no texto. Publicação aprovada por Genildo
em 15 dez 2026 às 22:04 -03 (`package-lock.json` fora; piloto da
Biblioteca intocado; sem SQL; `ci.yml` local desatualizado não tocado).

**O que mudou:** em `BibliotecaLeituraView` saíram completamente os
botões curados no fim de cada parte e o rodapé "Confira nas
Escrituras", em todas as leituras da Biblioteca (Mackintosh,
Spurgeon, Clássicos, Personagens, Povos e Livros). Fica só texto,
subtítulo dourado e links clicáveis no meio do texto com prévia.
Os dados de referência continuam no acervo/adaptadores; só a
apresentação saiu. O filtro `referenciaJaEstaNoTexto` da preparação
anterior (tirar só duplicados) virou código morto e foi removido do
core e da prova. Descobrir e painel Comentários do Leitor não tinham
botões equivalentes no fim; "Para conferir" dos esboços é texto, não
botão, e ficou.

**Contagem medida na preparação anterior** (botões que a tela
mostrava, parte + rodapé, duplicados + só-no-fim = total que sai):
Mackintosh 308; Spurgeon 73; Clássicos 113 (rodapé); Personagens
310; Povos 45 (rodapé); Livros (Gênesis/João/Romanos) 139 — **total
988 botões removidos** da apresentação. No print dele, a primeira
parte de Gênesis 1 perde também Jó 38:1, que era o único só-no-fim
daquela parte.

**Validação local:** `npm run check` verde (cerca baseline 78/2;
portal 20; Strong 17; referências 28; destinos 32; tipos 0 erros;
build OK); pacote inicial inalterado (mudança no chunk preguiçoso da
Biblioteca). Sem prova visual/celular — teste após publicar:
Mackintosh Gênesis 1 e uma leitura de Spurgeon/Clássicos sem
nenhuma fileira de botões no fim, subtítulo dourado e link no texto
com prévia iguais.

## Velocidade: biblioteca do Supabase fora da abertura (15 dez 2026 — publicação aprovada por Genildo)

Aprovado por Genildo em 15 dez 2026 às 22:31 -03, a partir da auditoria
de lazy load do mesmo dia; publicação aprovada por ele às 22:36 -03.
`package-lock.json` fora; piloto da Biblioteca intocado;
`ci.yml` local desatualizado não tocado; sem SQL.

**Desenho:** o portal de dados do core (`core/dataPortal.ts`) não usa
mais a biblioteca cliente do Supabase — fala REST/RPC direto com
`fetch`, como já fazia nas consultas. As únicas três consultas que
ainda usavam o cliente da biblioteca migraram para o portal:
capítulo ARC/CVC e busca de versículos com contagem exata
(`biblicalTextService`, `Prefer: count=exact` + `content-range`) e
busca remota ARC/CVC (`buscaRemota`, cancelamento por `AbortSignal`
preservado). Fallback pelo proxy do servidor quando as variáveis
públicas faltam, mensagens de erro (inclusive a mensagem da base,
agora extraída do corpo PostgREST pelo portal), cache, erro tipado e
comportamento preservados. A biblioteca continua só no servidor
(`api/`), fronteira separada; a dependência segue no `package.json`
por causa dele. A cerca ganhou regra nova: nenhum arquivo de `src/`
pode conter a biblioteca cliente; baseline encolheu de 78/2 para
**78/1**.

**Medidas (build local, antes → depois):** chunk do portal
222.480 B (57.327 B gzip) → **3.428 B (1.461 B gzip)**; pacote
inicial inalterado em 354.194 B (o portal já era chunk separado,
puxado pela tela inicial); primeira tela (inicial + CSS + módulo
Início + portal) cai cerca de **219 KB, ~56 KB gzip**; JS total do
app 5,16 MB → 4,94 MB em 222 chunks.

**Validação local:** `npm run check` verde (cerca baseline 78/1;
portal **21** verificações, com a nova da mensagem da base; Strong
17; referências 28; destinos 32; tipos 0 erros; build OK, 5 músicas
e worker do MapLibre no `dist`). Sem prova visual/celular — teste
após publicar: abrir o app, Leitor ARC/CVC, busca de versículos com
total, busca universal e Strong iguais, abertura mais leve no
celular.

## Correção da IA: import sem extensão no grafo do servidor (15 dez 2026 — publicação aprovada por Genildo às 22:52 -03)

Genildo relatou em 15 dez 2026 às 22:48 -03 que a IA não respondia
("A IA não respondeu agora…") no Assistente de investigação, com o
restante do app funcionando. Diagnóstico: HTTP 500
FUNCTION_INVOCATION_FAILED em todas as rotas `api/` — a função nem
carregava. Causa: import relativo sem extensão alcançável do grafo do
servidor, que o Node ESM da Vercel não resolve (no cliente o Vite
resolve, por isso `tsc` e build passavam). Dois lugares: a
reexportação `data/biblicalBooks.ts` -> `../core/biblicalBooks` (desde
o Lote 3 do core, que moveu o catálogo para `core/`) e
`data/assistantMedia.ts` -> `./wikimediaThumb`. Reproduzido
localmente com Node puro: `ERR_MODULE_NOT_FOUND` em
`core/biblicalBooks` ao importar a rota do assistente.

**Correção (publicação aprovada):** `api/_lib/grounding.ts`
e `api/_lib/bibleHandlers.ts` importam o catálogo direto de
`src/dalet/core/biblicalBooks.ts` (sem passar pela reexportação);
`assistantMedia.ts` importa `./wikimediaThumb.ts`; a reexportação em
`data/biblicalBooks.ts` também ganhou a extensão, como defesa. A cerca
passou a permitir ao servidor, de `src/`, a zona `data` e só esse
catálogo do core.

**Prova automática nova:** `scripts/check-servidor.mjs`
(`npm run servidor`, dentro do `npm run check`) varre o grafo
alcançável de `api/` seguindo imports de valor (estático, reexportação
e dinâmico; `import type` fora, por ser apagado na compilação) e
falha em import relativo sem extensão ou para arquivo inexistente;
depois importa as 5 rotas com Node puro, como a Vercel carrega, sem
chamar rede nem chave. A camada de varredura também entrou na cerca de
fronteiras (que o CI roda), sem baseline: import sem extensão no
grafo é erro, não dívida. Teste controlado: reintroduzir
`./wikimediaThumb` sem extensão faz cerca e prova falharem nomeando o
arquivo; restaurado, voltam a verde.

**Limites:** prova local de carregamento; após a publicação aprovada,
conferir no link uma pergunta no Assistente de investigação e as
rotas da Bíblia.
`package-lock.json` fora; piloto da Biblioteca intocado; `ci.yml`
local desatualizado não tocado; sem SQL nem chaves.

**Validação local:** `npm run check` verde (cerca baseline 78/1 com a
varredura do grafo; servidor: 32 arquivos no grafo, nenhum import sem
extensão, 5 rotas importadas com Node puro; portal 21; Strong 17;
referências 28; destinos 32; tipos 0 erros; build OK, 5 músicas e
worker do MapLibre no `dist`). Pacote inicial inalterado em
354.194 B.

## Sistema semântico isolado — camada 1 piloto (15 dez 2026 — publicação aprovada por Genildo às 23:11 -03)

Desenho aprovado por Genildo às 23:05 -03, camada 1 piloto aprovada
para preparar localmente às 23:08 -03 e publicação aprovada às
23:11 -03. Aba "Sentidos"
na folha "Palavra na Bíblia": palavra em português agrupada pelo
original — cada sentido é um verbete Strong cuja definição em
português traz a palavra inteira, com contagem da base
(`occurrences_count`), amostra de ocorrências da concordância do
código, referências na definição clicáveis com prévia e selo
"Sentidos agrupados pelo original (Strong), sem revisão editorial".
Ocorrências completas continuam na concordância que já existe (botão
do cartão troca para o código na aba "Toda a Bíblia"), sem duplicar
busca. Sem IA, sem SQL, sem custo novo.

**Isolamento:** `src/dalet/semantica/` (serviço dono único + painel
preguiçoso) falando só com o core — dono do Strong, portal de dados
e contrato novo `core/semanticaContrato.ts`. A busca não importa a
semântica: o módulo do Leitor compõe o painel preguiçoso e entrega à
folha pelo contrato. `semantica` entrou nas zonas da cerca como
ferramenta; baseline inalterada (78 arestas / 1 arquivo).

**Medidas locais:** pacote inicial **inalterado em 354.194 B**;
painel em chunk próprio de **7.379 B**, só baixa ao abrir a aba;
resposta de "coração" na prova controlada: **1.212 B**. Conferência
ao vivo somente leitura das palavras de prova (15 dez 2026): coração
com H3820 (595), H3824 (252) e G2588 (156) entre os sentidos, contra
779 versículos na concordância ARC; espírito H7307 (378)/G4151
(379), concordância 527; palavra H1697 (1.442)/G3056, concordância
730; senhor H0136 (445) entre os sentidos, concordância 6.812.
Limite honesto medido: a busca em português da base devolve até 20
verbetes por idioma e nem todo original principal aparece nela
(H3068 e G2962 não voltaram para "senhor", porque a definição deles
não traz a palavra) — sentido é o que a base sustenta, sem inventar
correspondência; contagem do código não é o total da palavra em
português, e a tela diz isso.

**Validação local:** `npm run check` verde com a prova nova
`scripts/check-semantica.ts` (**12 verificações**: coração, espírito,
palavra, senhor, código, ausência ≠ falha, selo, tamanho da
resposta). Sem prova visual/celular — teste após publicar: lupa do
Leitor, aba "Sentidos" com "coração", cartão levando às ocorrências
do código e à ficha, referência da amostra caindo no versículo.
`package-lock.json` fora; piloto da Biblioteca intocado; `ci.yml`
local desatualizado não tocado; sem SQL nem chaves.

## Sistema semântico isolado — camada 2 palavras ligadas (15 dez 2026 — publicação aprovada)

Aprovada por Genildo às 23:31 -03 para preparar localmente e às
23:34 -03 para publicar. Na aba "Sentidos", seção "Palavras ligadas": família da
raiz dos sentidos (`root_code` de `strong_entries`) — a raiz, outras
palavras da mesma raiz e derivadas — cada uma com motivo rotulado
("raiz de H3824 · Verbo", "mesma raiz de H3824 · mesma categoria
(Substantivo)", "derivada de G2588"), contagem da base, definição
curta em português e toque abrindo os sentidos dela na mesma folha
(pelo código, com voltar). Consultas pelo dono do Strong
(`fetchRows`), módulo semântico continua dono único e preguiçoso;
falha só nas ligadas sinaliza na tela e mantém os sentidos.

**Limite honesto medido ao vivo (leitura pública, 15 dez 2026):** a
categoria da base é gramatical (`pos_category`) e mesma categoria
sozinha não liga (milhares de substantivos); campo semântico
(coração × espírito × alma × mente) a base não sustenta por raiz
nem categoria e não foi inventado. Exemplos reais: coração liga
H3823 lâbab (raiz de H3824), H3825, H3834, H3826 libbâh e G2589
kardiognṓstēs "conhecedor de corações" (derivada de G2588);
espírito liga H7306/G4154 (raiz, soprar) e G4152 pneumatikós;
palavra liga H1696 dâbar "falar"/G3004 légō "dizer" (raiz), H4057
midbâr e derivadas de G3056. Resposta de "coração" na prova
controlada: 2.779 B (sentidos + ligadas).
**Validação local:** `npm run check` verde inteiro (cerca baseline
78/1, servidor, portal, Strong, referências, destinos, semântica
**18 verificações**, tipos 0 erros, build OK, 5 músicas e worker do
MapLibre no `dist`). Pacote inicial **inalterado em 354.194 B**;
painel Sentidos em chunk preguiçoso de 12.429 B (era 7.379 B), só
baixa ao abrir a aba. Sem prova visual/celular — teste após
publicar: lupa do Leitor, aba "Sentidos" com "coração", tocar numa
palavra ligada e voltar, motivo e contagem conferindo.
`package-lock.json` fora; piloto da Biblioteca intocado; `ci.yml`
local desatualizado não tocado; sem SQL nem chaves.

## Sistema semântico isolado — camada 3 passagens relacionadas (15 dez 2026 — publicação aprovada)

Pedida por Genildo às 23:43 -03 ("Próxima camada"), preparada
localmente e aprovada para publicação às 23:44 -03. Na aba "Sentidos", seção "Passagens
relacionadas": destinos reais da base de referências cruzadas
(`dalet_cross_references_for_verse`, via portal de dados) a partir
das ocorrências de amostra dos sentidos principais (até 4 sentidos,
2 amostras cada, origens repetidas deduplicadas, até 12 referências
por origem), agregados por destino e ordenados por nº de ligações e
votos de relevância da base, teto de 12. Cada passagem com
referência clicável com prévia, texto ARC do destino quando a base
traz, motivo rotulado ("referência cruzada de X · N voto(s)") e
crédito OpenBible.info CC BY 4.0. Nunca misturada na contagem da
palavra; a própria ocorrência de origem não volta como relacionada;
falha só nas relacionadas sinaliza na tela e mantém sentidos e
ligadas. Sem IA nesta camada: a base não sustenta tema sem palavra,
então ligação temática não foi inventada — o que entra é só destino
que a referência cruzada real aponta. Módulo semântico continua dono
único e preguiçoso; contrato ampliado (`PassagemRelacionada`).

**Medidas na prova controlada:** resposta de "coração" (sentidos +
ligadas + relacionadas) 3.696 B; "espírito" 2.873 B e "palavra"
2.898 B, 3 relacionadas cada no cenário controlado. Exemplos do
cenário: Pv 4:23, Jr 17:9 e Ez 36:26 ordenadas por votos, origem
excluída, crédito CC BY presente.

**Validação local:** `npm run check` verde inteiro (cerca baseline
78/1, servidor, portal, Strong, referências, destinos, semântica
**23 verificações**, tipos 0 erros, build OK). Pacote inicial
**inalterado em 354.194 B**; painel Sentidos em chunk preguiçoso de
16.658 B (era 12.429 B), só baixa ao abrir a aba. Sem prova visual/celular — teste após publicar:
lupa do Leitor, aba "Sentidos" com "coração", seção "Passagens
relacionadas" com prévia e clique caindo no versículo, motivo e
crédito conferindo. `package-lock.json` fora; piloto da Biblioteca
intocado; `ci.yml` local desatualizado não tocado; sem SQL nem chaves.

## Modo Simples — lote 1 contrato de modo (16 dez 2026 — publicação aprovada)

Aprovado por Genildo às 00:01 -03, desenho em
`~/workspace/projects/dalet-modo-simples/DESENHO.md`. Sem mudar
tela nem comportamento visível: novo `core/modoApp.ts` com o
contrato (`ModoApp = 'simples' | 'estudo'`, chave versionada
`dalet-modo-app-v1`, hook global no padrão da aparência, helpers
`moduloVisivelNoModo`/`modulosDoModo` para menu/inicial/barra/busca
lerem nos lotes seguintes). Padrão sem rebaixar quem já usa:
preferência salva manda; sem ela, sinal de uso anterior neste
aparelho (ambientes do Workspace, tema, aparência da letra — só a
existência da chave, sem importar os donos) começa em `estudo`;
aparelho novo começa em `simples`. O interruptor do Leitor/
Workspace continua como está, dentro do Estudo.

Cada um dos 34 módulos do registro declara `modos` (campo
obrigatório em `DaletModuleDefinition`: módulo novo sem declarar
não compila; a definição sintética dos painéis do Workspace
declarou `['estudo']`). Nos dois modos: Início, Descobrir, Leitor,
Biblioteca, Assistente e Caderno de Estudos. Só no Estudo: os
outros 28, incluindo Atlas provisoriamente — Atlas no simples como
consulta e o botão na inicial/menu são decisões do lote 2.

**Validação local:** `npm run check` verde inteiro (cerca baseline
78/1 inalterada, servidor, portal, Strong, referências, destinos,
semântica, **modo 23 verificações novas** em
`scripts/check-modo-app.ts`, tipos 0 erros, build OK, 5 músicas e
worker do MapLibre no `dist`). Pacote inicial **354.832 B**
(+638 B sobre 354.194 B: só as declarações `modos` no registro,
que já mora na abertura; o contrato em si ninguém importa ainda e
ficou fora do pacote). Sem prova visual/celular — nada de tela
mudou neste lote. `package-lock.json` fora; piloto da Biblioteca
intocado; `ci.yml` local desatualizado não tocado; sem SQL nem
chaves.

## Modo Simples — lote 2 botão e duas caras (16 dez 2026 — publicação aprovada)

Pedido de Genildo às 00:07 -03 ("Próximo lote"), desenho em
`~/workspace/projects/dalet-modo-simples/DESENHO.md`. Publicação
aprovada por Genildo às 00:10 -03. Botão "Modo Estudo" bem visível na
página inicial simples (cartão de destaque logo após a busca) e no
menu (desktop, recolhido e folha do celular), com "Voltar ao modo
simples" no estudo; um componente só
(`components/ModoAppButton.tsx`) lendo o contrato do core, troca na
hora sem recarregar e preferência salva no aparelho. Quem já usava
continua no estudo (padrão do lote 1, sem rebaixar).

Duas caras lendo a declaração `modos` de cada módulo, sem nenhuma
tela decidir sozinha: menu simples curto (Bíblia com Leitor/Livros,
Pesquisa só Descobrir/Assistente, Biblioteca de leitura, Minha
Biblioteca; Idiomas e História somem, "Todas as ferramentas" some)
e menu do estudo completo como hoje; inicial simples curta
(continuar lendo, Biblioteca, atalhos Bíblia/Descobrir/Caderno/
Ouvir/Biblioteca/Assistente, Palavra de hoje, quiz, sua semana,
retome — sem "No original" nem buscar a vitrine Strong, sem
Descobrir com arte, sem "Em preparação", recentes só de destinos
simples) e inicial do estudo completa como hoje; barra inferior
simples com Início, Bíblia, Biblioteca, Anotações e Eu (sem Curso
nem Estudos) e barra do estudo com as 6 atuais. Atlas segue só no
Estudo neste lote — entrar no simples como consulta é decisão de
Genildo, que pode mudar depois só na declaração do registro.

Destino só-estudo acessado no simples (busca, recentes, voltar do
navegador, troca para o simples estando numa ferramenta) não
quebra nem baixa o módulo: a área central mostra o convite
"fica no Modo Estudo" com "Ativar o Modo Estudo" (abre a tela
pedida no mesmo lugar, ferramenta preservada) e "Voltar à página
inicial". Decisão única no contrato
(`decisaoDestinoNoModo`/`categoriasMenuDoModo`/
`abasInferioresDoModo` em `core/modoApp.ts`). Leitor simples e
busca/destinos por modo em detalhe ficam para os lotes 3–4.

**Validação local:** `npm run check` verde inteiro (cerca baseline
78/1 inalterada, servidor, portal, Strong, referências, destinos,
semântica, **modo 34 verificações**, tipos 0 erros, build OK, 5
músicas e worker do MapLibre no `dist`). Pacote inicial
**361.981 B** (+7.149 B sobre 354.832 B: contrato, botão e convite
moram na casca; nenhum módulo avançado entrou na abertura — todos
seguem preguiçosos e o convite nem monta o módulo só-estudo).
Chunk da inicial 46.280 B. Sem prova visual/celular — teste após
publicar: aparelho novo ou preferência simples abre inicial curta
com botão "Modo Estudo", menu curto e barra de 5 ícones; ativar
abre menu/inicial/barra completos e fica salvo ao recarregar;
voltar ao simples esconde o avançado; destino avançado no simples
mostra o convite e ativar cai na tela pedida; quem já usava abre
no estudo como hoje. `package-lock.json` fora; piloto da
Biblioteca intocado; `ci.yml` local desatualizado não tocado; sem
SQL nem chaves.

## Modo Simples — lote 3 Leitor simples (16 dez 2026 — publicação aprovada)

Pedido de Genildo às 00:17 -03, desenho em
`~/workspace/projects/dalet-modo-simples/DESENHO.md`. Publicação
aprovada por Genildo às 00:22 -03. Contrato `recursosLeitorDoModo` no core
(`core/modoApp.ts`): o Leitor é um só e quem decide o que aparece é
o contrato. No simples fica o usuário comum — ler ARC/CVC, ouvir
narração, música (botão no topo do celular no lugar da chave de
boca), letra/Aa sem cor do original nem marcadores técnicos,
favoritos, anotação (modo de anotações e painel simples de
versículo/salvos/histórico, mesmo dado do Estudo), busca simples de
referência/palavra pela lupa (busca universal; destinos por modo em
detalhe no lote 4) e toque na palavra abrindo o significado simples
(`SignificadoSimplesSheet` preguiçosa: original, pronúncia escrita,
significados curtos com selo de origem, sem código Strong; sem
ligação segura diz isso e convida à ficha completa no Estudo, que
ativa o modo e abre a ficha). Referência dentro do significado é
clicável com prévia e cai no versículo. Barrinha do versículo sem
Estudo & Exegese; barra lateral web sem Estudos/Curso/ferramentas
futuras (Biblioteca no lugar). Some no simples: interruptor Modo
Estudo/Workspace (motor nunca monta, mesmo se a sessão tinha ligado
no Estudo; trocar para o simples fecha ferramenta avançada aberta
sem perder posição), botão א/α e faixa interlinear (nem busca os
dados, mesmo com a preferência salva ligada), ficha completa,
concordância completa/Sentidos, cartões técnicos do capítulo,
chave de boca/fileira de ferramentas, painel de estudo e
marcadores de conteúdo extra. No Estudo tudo como hoje, sem
regressão nos comportamentos corrigidos: palavra abre ficha sem
barrinha, fora da palavra/número só barrinha, interlinear pelo
א/α, chave de boca no celular, Workspace na sessão.

Velocidade: peças avançadas viraram preguiçosas e só montam no
Estudo — cartões, fileira/chave de ferramentas, painel de estudo,
estudo do versículo, ficha completa, faixa interlinear, menu de
layouts do Workspace e os dados clássicos dos marcadores
(comentários/esboços/piloto carregam sob demanda só no Estudo;
marcadores aparecem quando chegam). Abrir o Leitor simples não
baixa Workspace, comentários nem ferramentas. Chunk do Leitor
302.097 B → 162.893 B; significado simples em chunk próprio de
4.266 B, só ao tocar numa palavra; pacote inicial 362.143 B
(+162 B sobre 361.981 B, contrato na casca).

**Validação local:** `npm run check` verde inteiro (cerca baseline
78/1 inalterada, servidor, portal 21, Strong 17, referências 28,
destinos 32, semântica 23, **modo 38 verificações** com os recursos
do Leitor nas duas caras, tipos 0 erros, build OK, 5 músicas e
worker do MapLibre no `dist`). Sem prova visual/celular — teste
após publicar: no simples, Leitor limpo sem א/α, chave de boca,
cartões nem interruptor; ouvir, música, Aa, favorito e anotação
iguais; tocar "princípio" em Gênesis 1:1 abre significado simples
sem código e convite à ficha; lupa busca referência/palavra;
voltar ao Estudo devolve tudo, interlinear e ficha como hoje.
`package-lock.json` fora; piloto da Biblioteca intocado;
`ci.yml` local desatualizado não tocado; sem SQL nem chaves.

## Modo Simples — lote 4 busca e destinos por modo (16 dez 2026 — publicação aprovada por Genildo)

Pedido de Genildo às 00:32 -03 ("Próximo lote"), desenho em
`~/workspace/projects/dalet-modo-simples/DESENHO.md`. Preparado
localmente, sem publicar. Contrato de busca no core
(`core/modoApp.ts`): `acessoDestinoBusca` classifica cada destino
lendo a declaração `modos` do registro — nenhuma tela decide
sozinha —, `separarResultadosBuscaDoModo` separa o que abre do
que convida, `grupoBuscaVisivelNoModo`/`recursosBuscaDoModo`
decidem chips e "ver todos" especializado e
`abaDescobrirVisivelNoModo` decide as abas do Descobrir.
Comentário clássico dentro do Leitor e verbete Strong são
avançados mesmo morando em módulo simples; módulo fora do
registro nunca abre no simples, vira convite.

Busca universal (inicial via Descobrir, lupa do Leitor e
Descobrir, a mesma tela): no Estudo completa como hoje; no
simples só abre destino simples — versículo, leitura da
Biblioteca (personagem/povo como leitura), nota do Caderno,
quiz, estudo salvo do Assistente — e o resultado avançado
aparece agrupado em "No Modo Estudo", com título, caminho,
selo e "Ativar o Modo Estudo e abrir", que troca o modo (salvo
no aparelho) e cai no destino exato. Antes do toque nenhum
módulo avançado baixa nem monta. Enter abre o primeiro
resultado simples e nunca ativa o Estudo sozinho. Chips
simples sem Original, Lugares nem Comentários (os resultados
deles seguem no "Tudo", no convite); "Filtrar na Pesquisa
Avançada"/"Abrir no Dicionário Strong" só no Estudo; contagem
honesta de quantos abrem agora e quantos ficam no Estudo.
Código Strong no simples é convite ao Estudo, não significado
simples: o desenho reserva código, ficha e Dicionário ao
Estudo, e o significado simples mora no toque na palavra no
Leitor (lote 3); a busca por palavra acha os versículos e
mostra o verbete no convite, com a definição curta da base.
Descobrir simples sem aba Original, sem vitrine do original
(nem busca os dados) e só atalhos de módulo simples (Leitor e
Caderno), com leitura clássica e anotações; trocar para o
simples na aba Original volta para "Para você". Inicial e lupa
do Leitor já apontavam para esta busca e herdam o
comportamento; folha da lupa com subtítulo nas duas caras.

Limite honesto: o índice estático do acervo continua único e
baixa preguiçosamente na primeira busca também no simples —
é ele que permite mostrar o resultado avançado específico no
convite, sem esconder que existe; o que não baixa nem monta no
simples é o módulo avançado em si, que só carrega ao ativar
pelo convite. Dividir o índice por modo é otimização futura,
se Genildo quiser.

**Validação local:** `npm run check` verde inteiro (cerca
baseline 78/1 inalterada, servidor, portal 21, Strong 17,
referências 28, destinos 32, semântica 23, **modo 48
verificações** com classificação de destinos, separação
abrir × convite, chips, recursos e abas do Descobrir, tipos 0
erros, build OK, 5 músicas e worker do MapLibre no `dist`).
Pacote inicial **362.854 B** (+711 B sobre 362.143 B, contrato
de busca na casca); pedaço da busca 42.345 B → 45.774 B
(convite agrupado, só baixa ao buscar); Descobrir 25.801 B →
26.264 B; Leitor 162.899 B. Sem prova visual/celular — teste
após publicar: no simples, buscar "graça" abre versículos e
leitura e agrupa Strong/Atlas/comentários no convite, ativar
cai no destino exato e fica salvo; buscar H7225 mostra o
convite, não significado simples; Descobrir simples sem aba
Original nem vitrine; voltar ao Estudo devolve busca completa
com chips e "ver todos" especializado. `package-lock.json`
fora; piloto da Biblioteca intocado; `ci.yml` local
desatualizado não tocado; sem SQL.

## Menu — duplicidade “Livros e capítulos” (16 dez 2026 — publicação aprovada)

Relato de Genildo às 00:59 -03: na barra de menu, “Livros e
capítulos” aparecia duas vezes, no menu Bíblia e na Biblioteca.
Conferido no código: eram duas entradas em
`core/navigationMenuData.ts` com o mesmo destino exato
(`biblioteca-biblica`, destino tipado `livros`) — `nav-livros-capitulos`
em Bíblia e `nav-biblioteca-livros` em Biblioteca — visíveis nos
dois modos, simples e estudo, porque a Biblioteca aparece nos dois.
Correção preparada localmente, sem publicar: fica uma vez só, em
**Bíblia**, ao lado do Leitor bíblico, lugar mais natural para
usuário comum e estudo; saiu a entrada repetida da categoria
Biblioteca, que mantém Biblioteca (leitura) e Comentários. A aba
“Livros da Bíblia” dentro da Biblioteca continua existindo e os
66 livros seguem acessíveis pelo menu Bíblia, pela aba e pelo
seletor do Leitor; nenhum destino salvo muda. Prova nova em
`scripts/check-modo-app.ts` (modo 48 → 51 verificações):
“Livros e capítulos” uma vez só em Bíblia, nenhum item do menu
repete rótulo e destino, presente nos menus simples e estudo.
`npm run check` verde inteiro; pacote inicial 362.57 kB no build
local. Sem prova visual/celular — teste após publicar: menu nos
dois modos com “Livros e capítulos” só em Bíblia, abrindo os
66 livros. `package-lock.json` fora; piloto intocado; `ci.yml`
local não tocado; sem SQL.

## Minha Biblioteca — reorganização profissional (16 dez 2026 — publicação aprovada por Genildo)

Pedido de Genildo à 01:18 -03: duplicidades em Minha Biblioteca,
submenu Favoritos sinalizando o favoritado, Caderno duplicado em
Anotações e como submenu (três duplicações), habilitar Histórico,
eliminar/habilitar de forma profissional. Auditoria: Favoritos e
Histórico eram só âncoras da inicial (`inicio` +
`favoritos-heading`/`recentes-heading`, sem tela própria);
Anotações, Caderno de estudos e Cadernos eram três entradas para
`notas-estudo` sem destino interno. Preparado localmente, sem
publicar: Minha Biblioteca fica com uma entrada por função —
Favoritos, Anotações, Minha leitura e Histórico, cada uma com
destino tipado próprio (`favoritos`/`anotacoes`/`minha-leitura`/
`historico` em `core/destinos.ts`, com leitura do texto salvo).
Favoritos vira tela própria na Biblioteca (aba + destino):
versículos favoritos do Leitor e leituras favoritas agrupados,
estrela preenchida, contagem total e por grupo, data, remover sem
sair da tela e vazio honesto; cartão Favoritos da inicial abre
essa tela. Histórico habilitado com dado real: passagens recentes
do Leitor (referência, tradução, data, limpar com confirmação) e
leituras recentes da Biblioteca (% lido, data, estrela se
favorita). Anotações vira casa única: notas do caderno (CRUD
intacto), anotações em versículos e marcações do Leitor listadas
e clicáveis para o versículo; rótulo do módulo, barra inferior
nos dois modos, inicial, Descobrir e busca passam a dizer
Anotações (antes Caderno/Esboços). Minha leitura fica só
continuar lendo + concluídas, sem repetir favoritos nem botão
para cadernos. Nenhum dado apagado nem destino salvo quebrado;
tudo continua só neste aparelho, sem login/sincronização.
Prova: `npm run check` verde inteiro, modo 51 → 54 verificações
(Minha Biblioteca uma vez cada com destino próprio, nenhum destino
tipado repetido no menu, igual nos dois modos); pacote inicial
362.569 B, Biblioteca preguiçosa 73,68 kB. Sem prova
visual/celular — teste após publicar: menu nos dois modos,
Favoritos com estrela/contagem/remover, Histórico abrindo
passagem e limpar, Anotações com nota do caderno + versículo +
marcação, Minha leitura continuar/concluídas. Propostas futuras
sem base hoje, não fingidas: coleções/pastas de favoritos,
sincronização entre aparelhos, planos de leitura e lembretes —
exigem conta/dado novo e decisão separada. `package-lock.json`
fora; piloto intocado; `ci.yml` local não tocado; sem
GitHub/deploy/SQL.

## Biblioteca — estante desenhada (16 dez 2026 — publicação aprovada por Genildo)

Pedido de Genildo à 01:37 -03, a partir de print dele como referência
de arranjo apenas, sem copiar arte: banner hero escuro no topo da
Biblioteca com estante de lombadas coloridas desenhadas em CSS
próprio, sem imagem externa nem binário (a tentativa anterior com
foto CC0 ficou só local, não ligada, e foi removida: arquivo
`public/biblioteca/biblioteca-hero.jpg` apagado e entradas
`biblioteca-hero`/`hero:biblioteca` retiradas de
`bibliotecaCapas.ts`). Novo `biblioteca/BibliotecaHero.tsx` ligado
no topo da aba Ler (`BibliotecaLerView.tsx`), antes do destaque do
dia: “Sua estante · N leituras” com total real, “Escolha um livro e
comece a ler”, seis lombadas reais clicáveis para o destino atual
da coleção — Clássicos da fé, Sermões de Spurgeon, Notas de
Mackintosh, Personagens da Bíblia, Povos e mundos e Conheça cada
livro — nome escrito na lombada de baixo para cima, filetes
dourados, alturas variadas, tábua da estante e contagem real por
prateleira sob a tábua e no `aria-label` de cada livro. Celular:
seis lombadas em fileira flexível sem rolagem horizontal da página,
nome vertical legível; teclado com foco visível dourado; igual nos
modos simples e estudo. Prova: `npm run check` verde inteiro;
pacote inicial inalterado 362.569 B, Biblioteca preguiçosa
77.658 B (antes 73,68 kB) só ao abrir. Sem prova visual/celular —
teste após publicar: abrir Biblioteca nos dois modos, ler os nomes
nas lombadas e tocar cada livro abrindo a prateleira certa.
`package-lock.json` fora; piloto intocado; `ci.yml` local não
tocado; sem SQL.

## Biblioteca — sem duplicidade acima do banner (16 dez 2026 — publicação aprovada por Genildo)

Pedido de Genildo à 01:49 -03: o banner com lombadas já é clicável
e leva ao assunto; os balõezinhos logo acima repetiam as mesmas
prateleiras. Auditoria da aba Ler (`BibliotecaLerView.tsx`, igual
nos modos simples e estudo): acima do banner havia busca e chips
“Todas” + as seis coleções (Clássicos da fé, Sermões de Spurgeon,
Notas de Mackintosh, Personagens da Bíblia, Povos e mundos,
Conheça cada livro) repetindo as lombadas, mais os filtros que
não estão nos livros. Publicação aprovada por Genildo à 01:50 -03: saíram
o chip “Todas”, os seis chips de coleção e o estado
`filtroColecao` inteiro; acima do banner ficam só a busca e cinco
chips — Até 3 min, 4–8 min, 9 min ou mais, Só favoritos e
Começados. Cada prateleira abre tocando na lombada do banner,
acesso único; busca continua varrendo todas as leituras e
combinando com tempo/favoritos/começados. Abas da Biblioteca,
destaque do dia, continuar lendo e prateleiras abaixo do banner
intactos. Prova nova em `scripts/check-modo-app.ts` (modo 54 → 57
verificações): sem chip de coleção acima do banner, filtros de
tempo/favoritos/começados presentes e lombadas abrindo cada
prateleira. `npm run check` verde inteiro; pacote inicial
inalterado 362.569 B, Biblioteca preguiçosa 77.310 B (antes
77.658 B). Sem prova visual/celular — teste após publicar: abrir
a Biblioteca nos dois modos, conferir só busca + cinco chips acima
do banner e tocar cada lombada. `package-lock.json` fora; piloto
intocado; `ci.yml` local não tocado; sem SQL.

## Correção Mackintosh “não foi possível montar esta leitura” — publicação aprovada por Genildo (16 dez 2026)

Genildo relatou às 02:00 -03 erro ao abrir leitura de C. H.
Mackintosh. Análise: o texto existe e está completo — 7 leituras
cobrindo Gênesis 1–11, arquivos em `biblioteca/mackintosh/`,
chunks ao vivo conferidos por HTTP 200 (29.098 / 26.336 / 41.703 /
48.560 / 48.894 / 6.941 / 10.627 B) e montagem local provada.
Causa: página aberta antes das publicações da noite pede chunk
preguiçoso da versão anterior, que já não existe; o erro caía na
mensagem genérica sem saída, e o cache de fontes/catálogo guardava
a promessa rejeitada, envenenando a sessão inteira. Correção
local: `vite:preloadError` em `src/main.tsx` recarrega uma vez
(trava de 30 s contra laço); caches de fontes/catálogo limpam em
falha para tentar de novo; tela de erro da leitura ganha “Tentar
de novo” de verdade e “Recarregar o aplicativo”, com explicação
honesta. Prova nova `scripts/check-biblioteca.ts` (37
verificações: Mackintosh 1–11 texto completo montando, Spurgeon
montando) ligada ao `npm run check`. Check verde inteiro; pacote
inicial 362,80 kB. Sem prova visual/celular — teste após
publicar: abrir cada leitura do Mackintosh e um sermão de
Spurgeon. `package-lock.json` fora; piloto intocado; `ci.yml`
local não tocado; sem SQL.

## Mackintosh Gênesis 12–15 texto completo — publicação aprovada por Genildo (16 dez 2026)

Pedido de Genildo às 02:02 -03: continuar de onde paramos, texto
completo, não resumo (ele reabriu e a leitura ficou ok; a correção
do erro de leitura foi aprovada junto nesta publicação). Lote nas divisões do original: Capítulos
XII, XIII, XIV e XV, um capítulo por leitura — Gênesis 12 com
5.039 palavras (9 partes, 22 parágrafos), 13 com 3.552 (7 partes,
13 parágrafos), 14 com 1.955 (6 partes, 8 parágrafos) e 15 com
3.909 (12 partes, 17 parágrafos); total do lote 14.455 palavras,
60 parágrafos, fronteiras conferidas capítulo a capítulo contra
o original (Gutenberg nº 37915, edição 1863, domínio público),
sem pular capítulo. Tradução por IA não revisada, selo e
perspectiva dos Irmãos declarados; polêmicas datadas mantidas;
Capítulo XII retoma o restante de Gênesis 11 (chamado de Abraão),
declarado na leitura. Fonte única: arquivos novos em
`biblioteca/mackintosh/` servem prateleira e comentarista
clássico (34 seções novas com faixas editoriais; Mackintosh 89
seções em Gênesis 1–15, base clássica 444 seções, 9 autores);
rótulos/selo/filtro atualizados para Gênesis 1–15. Prova:
`check-biblioteca` ampliado (11 leituras) e `npm run check`
verde inteiro. Falta do Pentateuco: Gênesis 16–50 (XVI–XXVI
capítulo a capítulo, XXVII–XXXV agrupado, XXXVI, XXXVII–L com
XXXVIII e XXXIX–XLV no sumário do original) e depois Êxodo a
Deuteronômio, lote a lote com aprovação própria. Sem prova
visual/celular — teste após publicar: abrir as quatro leituras
novas e conferir Mackintosh nos comentários de Gênesis 12–15.
`package-lock.json` fora; piloto intocado; `ci.yml` local não
tocado; sem SQL.

## Mackintosh Gênesis 16–20 texto completo — publicação aprovada (16 dez 2026)

Pedido de Genildo às 02:24 -03: continuar após confirmar que
Gênesis 10–11 são integrais curtos no original. Lote nas divisões
do original: Capítulos XVI–XX, um capítulo por leitura — Gênesis
16 com 3.058 palavras (10 partes, 15 parágrafos), 17 com 2.755
(10 partes, 17 parágrafos incluindo nota do autor), 18 com 2.384
(8 partes, 14 parágrafos), 19 com 2.585 (11 partes, 11 parágrafos
+ nota do autor) e 20 com 1.568 (7 partes, 10 parágrafos); total
12.350 palavras, fronteiras e parágrafos conferidos contra o
original (Gutenberg nº 37915, edição 1863, domínio público), sem
pular capítulo. Tradução por IA não revisada, selo e perspectiva
dos Irmãos declarados; onde Mackintosh não comenta trechos do
capítulo (ex.: Gn 16:7–16, 17:15–27), isso está declarado, sem
acrescentar o que ele não escreveu. Fonte única: arquivos novos em
`biblioteca/mackintosh/` servem prateleira e comentarista clássico
(46 seções novas com faixas editoriais; Mackintosh 135 seções em
Gênesis 1–20, base clássica 490 seções, 9 autores); rótulos/selo/
filtro atualizados para Gênesis 1–20. Baseline da cerca ganhou as
5 arestas da fonte única (82 → 87), mesmo padrão dos lotes
anteriores. Prova: `check-biblioteca` ampliado (16 leituras) e
`npm run check`. Falta do Pentateuco: Gênesis 21–50 (XXI–XXVI
capítulo a capítulo, XXVII–XXXV agrupado, XXXVI, XXXVII–L com
XXXVIII e XXXIX–XLV no sumário do original) e depois Êxodo a
Deuteronômio, lote a lote com aprovação própria. Sem prova
visual/celular — teste após publicar: abrir as cinco leituras
novas e conferir Mackintosh nos comentários de Gênesis 16–20.
`package-lock.json` fora; piloto intocado; `ci.yml` local não
tocado; sem SQL.

## Mackintosh Gênesis 21–23 texto completo — publicação aprovada por Genildo (16 dez 2026)

Pedido de Genildo às 02:44 -03: preparar localmente, sem
publicar, o lote seguinte de Mackintosh em texto completo,
não resumo. Após o resumo do lote local, Genildo aprovou a
publicação às 02:49 -03. Lote nas divisões do original: Capítulos
XXI–XXIII, um capítulo por leitura — Gênesis 21 com 2.425
palavras na leitura traduzida (10 partes, 11 parágrafos;
2.252 palavras contadas no original), Gênesis 22 com 4.131
palavras na leitura traduzida (14 partes, 17 parágrafos;
cerca de 3.600 palavras no original, contagem aproximada) e
Gênesis 23 com 1.537 palavras na leitura traduzida (6
partes, 7 parágrafos; 1.330 palavras contadas no original);
total do lote 8.093 palavras traduzidas, 35 parágrafos,
fronteiras conferidas capítulo a capítulo contra o original
(Gutenberg nº 37915, edição 1863, domínio público), sem
pular capítulo. Nenhum dos três capítulos tem nota de
rodapé do autor; marcas de página omitidas e declaradas.
Tradução por IA não revisada, selo e perspectiva dos Irmãos
declarados; polêmicas datadas mantidas (duas naturezas e
romanismo/puseísmo no XXI; Ló, profissão vazia e harmonia
Paulo–Tiago no XXII; dever, filhos de Hete incircuncisos e
cananeus a serem desapossados no XXIII). Onde Mackintosh
não comenta trechos, isso está declarado sem acrescentar o
que ele não escreveu: no XXI, nome/circuncisão de Isaque,
Agar e Ismael no deserto e Abimeleque/Berseba (21:22–34);
no XXII, diálogo sobre o cordeiro (22:7–8), carneiro
(22:13) e genealogia de Naor (22:20–24); no XXIII, idade
e lugar da morte de Sara, diálogo detalhado com Efrom e
confirmação da compra/sepultamento (23:17–20). Dúvidas
registradas sem inventar: o grego do Gutenberg no XXI vem
“εξ εργων μομου” e foi mantido como na fonte (esperado
“νόμου”, conferir na revisão); “any own righteousness” e
“the same thine” foram lidos pelo sentido evidente como
“my own” e “thing”. Fonte única: arquivos novos em
`biblioteca/mackintosh/` servem prateleira e comentarista
clássico (30 seções novas com faixas editoriais; Mackintosh
165 seções em Gênesis 1–23, base clássica 520 seções, 9
autores); rótulos/selo/filtro atualizados para Gênesis
1–23. Baseline da cerca ganhou as 3 arestas da fonte única
(87 → 90), mesmo padrão dos lotes anteriores. Prova:
`check-biblioteca` ampliado (19 leituras, 85 verificações)
e `npm run check` local. Falta do Pentateuco: Gênesis
24–50 (XXIV–XXVI capítulo a capítulo, XXVII–XXXV
agrupado, XXXVI, XXXVII–L com XXXVIII e XXXIX–XLV no
sumário do original) e depois Êxodo a Deuteronômio, lote a
lote com aprovação própria. Sem prova visual/celular —
teste após publicar: abrir as três
leituras novas e conferir Mackintosh nos comentários de
Gênesis 21–23. `package-lock.json` fora; piloto intocado;
sem SQL.

## Mackintosh Gênesis 24–26 texto completo — publicação aprovada por Genildo (16 dez 2026)

Pedido de Genildo às 14:05 -03: preparar localmente, sem
publicar, o lote seguinte de Mackintosh em texto completo,
não resumo. Após o resumo do lote local, Genildo aprovou a
publicação às 14:36 -03. Lote nas divisões do original: Capítulos
XXIV–XXVI, um capítulo por leitura — Gênesis 24 com 4.241
palavras na leitura traduzida (8 partes, 16 parágrafos;
cerca de 3.800 palavras no original, contagem aproximada),
Gênesis 25 com 1.042 palavras na leitura traduzida (4
partes, 4 parágrafos; 700 palavras contadas no original) e
Gênesis 26 com 1.918 palavras na leitura traduzida (5
partes, 9 parágrafos; cerca de 1.480 palavras no original,
contagem aproximada); total do lote 7.201 palavras
traduzidas, 29 parágrafos, fronteiras conferidas capítulo
a capítulo contra o original (Gutenberg nº 37915, edição
1863, domínio público), sem pular capítulo. Nenhum dos
três capítulos tem nota de rodapé do autor; marcas de
página omitidas e declaradas. Tradução por IA não
revisada, selo e perspectiva dos Irmãos declarados;
polêmicas datadas mantidas (Israel posto de lado, Igreja
como mistério revelado só a Paulo e santos do Antigo
Testamento fora do corpo no XXIV; descendência segundo a
carne e Esaú como coração natural no XXV; Gerar como
posição errada, bênção sem presença e separação decidida
no XXVI). Onde Mackintosh não comenta trechos, isso está
declarado sem acrescentar o que ele não escreveu: no
XXIV, velhice de Abraão e identidade do servo, forma do
juramento e condições da missão (24:1-2, 5-9), viagem,
oração junto ao poço, sinal pedido e Rebeca dando de
beber aos camelos (24:10-27), casa de Labão e Betuel,
joias, presentes e relato completo do servo (24:28-53,
fora os vv. 34-36 citados), bênção, viagem de volta,
Isaque no campo, véu, casamento e consolo de Isaque
(24:59-67); no XXV, Quetura, filhos, dons e envio dos
filhos das concubinas (25:1-6), morte e sepultamento de
Abraão e bênção de Isaque (25:7-11), genealogia e morte
de Ismael (25:12-18), esterilidade de Rebeca, oração de
Isaque, gravidez e oráculo sobre os gêmeos (25:19-23),
nascimento, nomes, crescimento e favoritismo quanto aos
gêmeos (25:24-28) e diálogo detalhado da venda, juramento
e refeição (25:29-34); no XXVI, conteúdo da promessa a
Isaque (26:2-5), detalhes de Rebeca como irmã, descoberta,
repreensão e proteção de Abimeleque (26:6-11), inveja,
expulsão, poços entupidos e contendas de Eseque, Sitna e
Reobote além de menções de passagem (26:14-22), banquete,
juramento e nome do poço de Sibeá (26:28-33) e casamentos
de Esaú (26:34-35). Dúvidas registradas sem inventar: o
grego do Gutenberg no XXIV vem “τοις ἁγιοις αποστολιος
αυτον και προφηταις” e “ταυτη τη πετρα”, sem os acentos e
espíritos esperados, mantidos como na fonte; no XXVI,
“εκ των μεκρων”, com gralha aparente de μεκρων por
νεκρων, mantido e registrado; no XXV, a expansão retórica
do autor no raciocínio de Esaú aparece dentro das aspas na
fonte e foi mantida assim; “de Gerar a Jerusalém eram três
dias de jornada” vem sem fonte indicada no original.
Fonte única: arquivos novos em `biblioteca/mackintosh/`
servem prateleira e comentarista clássico (17 seções novas
com faixas editoriais; Mackintosh 182 seções em Gênesis
1–26, base clássica 537 seções, 9 autores);
rótulos/selo/filtro atualizados para Gênesis 1–26.
Baseline da cerca ganhou as 3 arestas da fonte única
(90 → 93), mesmo padrão dos lotes anteriores. Prova:
`check-biblioteca` ampliado (22 leituras) e
`npm run check` local. Falta do Pentateuco: Gênesis
27–50 (XXVII–XXXV agrupado, XXXVI, XXXVII–L com XXXVIII e
XXXIX–XLV no sumário do original) e depois Êxodo a
Deuteronômio, lote a lote com aprovação própria. Sem
prova visual/celular — teste após publicar: abrir as três
leituras novas e conferir Mackintosh nos comentários de
Gênesis 24–26.
`package-lock.json` fora; piloto intocado; defeito dos
cartões “Para hoje” não mexido neste lote; sem SQL.

## Mackintosh Gênesis 27–35 texto completo — publicação aprovada por Genildo (16 dez 2026)

Genildo escolheu às 15:28 -03 a Opção C: preparar o bloco
XXVII–XXXV inteiro, sem publicar, depois de a conferência mostrar
que no original o bloco vem agrupado com divisões internas do
autor (27; XXVIII; XXIX–XXXI juntos; XXXII cobrindo 32–34; XXXV).
Após o resumo do lote local, Genildo aprovou a publicação às
15:34 -03.
Cinco leituras novas nas divisões do autor, texto completo, não
resumo: Gênesis 27 com 3.893 palavras na leitura traduzida (10
partes, 21 parágrafos do corpo + nota do autor [17]; cerca de
3.200 palavras no original, aproximado), Gênesis 28 com 2.710
(6 partes, 11 parágrafos; cerca de 2.000 no original), Gênesis
29–31 com 2.730 (8 partes, 10 parágrafos do corpo + nota longa
[18] com 6 parágrafos sobre eleição e reprovação; cerca de
2.060 no original), Gênesis 32–34 com 4.436 (11 partes, 21
parágrafos do corpo + nota [19]; cerca de 3.738 no original) e
Gênesis 35 com 1.630 (5 partes, 6 parágrafos; cerca de 1.200 no
original); total do lote 15.399 palavras traduzidas, 69
parágrafos do corpo + 8 das notas do autor, fronteiras do bloco
conferidas contra o original (Gutenberg nº 37915, edição 1863,
domínio público), sem pular, duplicar ou cortar parágrafo.
Notas do autor [17], [18] e [19] incluídas ao fim das leituras
respectivas, em partes declaradas; marcas de página omitidas e
declaradas ([257]–[300] no bloco). Tradução por IA não revisada,
selo e perspectiva dos Irmãos declarados; a abertura de cada
leitura declara o agrupamento XXVII–XXXV e as divisões internas
seguidas; polêmicas datadas mantidas (eleição da graça e "Jacó
amei, Esaú odiei" no 27; voto-barganha no 28; vasos de ira e de
misericórdia e eleição/reprovação na nota [18]; Siquém impuro e
adoração aquém de Betel no 32–35). Onde Mackintosh não comenta
trechos, isso está declarado em cada leitura sem acrescentar o
que ele não escreveu (detalhes nos cabeçalhos dos arquivos).
Dúvidas registradas sem inventar: "over dependent" lido como
"ever dependent" e "lie was forced" como "he was forced" no 27,
com servidão de vinte e um anos mantida como na fonte; grego sem
acentos como na fonte no 28 ("εγγυς", "φρουρησει"); grafias
antigas traduzidas pelo sentido no 29–31; verso de hino contado
como parágrafo próprio no 32–34; "make thee an altar" por "make
there an altar" no 35, traduzido pelo sentido e declarado.
Fonte única: arquivos novos em `biblioteca/mackintosh/` servem
prateleira e comentarista clássico (40 seções novas com faixas
editoriais, ancorando também nos capítulos 29, 30, 31, 32, 33 e
34; nas partes finais de 29–31 a faixa é distribuição editorial
declarada, pois o autor trata os três capítulos juntos);
Mackintosh 222 seções em Gênesis 1–35, base clássica 577 seções,
9 autores; leituras 22 → 27; rótulos/selo/filtro atualizados
para Gênesis 1–35. Capas das leituras novas sem repetir a arte
genérica do Pentateuco: Gênesis 28 com "O sonho de Jacó" (Doré)
e as demais com arte genérica de livro de legenda verdadeira;
capas de Gênesis 25 e 26 e defeito dos cartões "Para hoje" não
mexidos, decisão separada. Baseline da cerca ganhou as 5 arestas
da fonte única (93 → 98), mesmo padrão dos lotes anteriores.
Prova: `check-biblioteca` ampliado (27 leituras) e
`npm run check` local. Falta do Pentateuco: Gênesis 36–50
(XXXVI, XXXVII–L com XXXVIII e XXXIX–XLV no sumário do
original) e depois Êxodo a Deuteronômio, lote a lote com
aprovação própria. Sem prova visual/celular — teste após
publicar: abrir as cinco leituras novas e
conferir Mackintosh nos comentários de Gênesis 27–35; teste de
Gênesis 24–26 no celular continua pendente.
`package-lock.json` fora; piloto intocado; sem SQL.

## Mackintosh Gênesis 36–50 texto completo — publicação aprovada por Genildo (16 dez 2026)

Pedido de Genildo às 16:07 -03: preparar o próximo lote de
Mackintosh, Gênesis 36 em diante, sem publicar. Após o resumo
do lote local, Genildo aprovou a publicação às 16:18 -03. Estrutura real
do restante do livro no original (Gutenberg nº 37915, edição
1863, domínio público; sumário: XXXVI p. 300, XXXVII–L p. 300,
XXXVIII p. 305, XXXIX–XLV p. 306; texto fecha na p. 319):
"CHAPTER XXXVI." tem 1 parágrafo (catálogo dos filhos de Esaú,
ele diz que não vai se deter); "CHAPTERS XXXVII-L," abre
tratando de Gênesis 37 (José tipo de Cristo, sonhos, cova) em
9 parágrafos, até antes de "CHAPTER XXXVIII.", que tem
1 parágrafo (Tamar na genealogia); "CHAPTER XXXIX.-XLV."
trata os sete capítulos juntos em 19 parágrafos + nota do
autor [20] (esposa de José × esposa de Moisés); depois, sem
título próprio, o fecho resume os capítulos restantes
(46–50) em 3 parágrafos + nota longa [21] (4 parágrafos,
sobre Gênesis 48). Total do restante: 33 parágrafos do corpo
+ 5 das notas, cerca de 4.840 palavras no original
(aproximado) — bem dentro do tamanho do bloco 27–35 que
Genildo aprovou (cerca de 12.200). Escopo escolhido: fechar
Gênesis inteiro neste lote, em 3 leituras seguindo as
divisões do autor — Gênesis 36–38 (XXXVI + porção de
XXXVII–L + XXXVIII agrupados editorialmente porque 36 e 38
têm um parágrafo cada; 9 partes, 11 parágrafos, 1.830
palavras na leitura traduzida), Gênesis 39–45 (divisão do
autor; 12 partes, 19 parágrafos + nota [20], 3.274 palavras)
e Gênesis 46–50 (fecho sem título próprio, dividido
editorialmente no parágrafo de transição dele; 6 partes,
3 parágrafos + nota [21], 1.487 palavras). Total do lote:
6.591 palavras traduzidas, 38 parágrafos com as notas,
fronteiras conferidas contra o original, sem pular, duplicar
ou cortar parágrafo. Notas [20] e [21] incluídas ao fim das
leituras respectivas; marcas de página omitidas e declaradas
([300]–[319]). Tradução por IA não revisada, selo e
perspectiva dos Irmãos declarados; polêmicas datadas mantidas
(José tipo perfeito de Cristo e irmãos representando os
judeus; Igreja como noiva reunida a Cristo glorificado,
centro de unidade sendo a Pessoa e não sangue/ordenança/
verdade, corpo completado antes da grande tribulação; culpa
dos judeus e graça em Atos 2–3; Israel futuro e Deus tudo em
todos). Onde Mackintosh não comenta, declarado sem suprir:
genealogia de Esaú/Edom (36) além da frase dele; detalhes de
37 e do relato de Judá e Tamar (38); Gênesis 43 sem
comentário próprio e 39–40 só de passagem; descida e lista
da família (46), apresentação a Faraó e política da fome
(47), bênçãos tribais (49) e morte de José (50:22-26) sem
comentário detalhado — Gênesis 43, 47 e 49 ficam sem seção
própria nos comentários, sem seção fingida; cada seção nova
ancorada só no capítulo que realmente trata, sem repetir
introdução nos capítulos seguintes (o mapeamento antigo de
27–35 não foi mexido). Dúvidas registradas sem inventar: a
fonte cita a parábola dos lavradores como "Matthew xxii",
texto de Mateus 21:37-39, traduzido e registrado; grafias
arcaicas (Juda, Phares, Thamar, every thing, tranquillizes,
to-morrow, skilfulness) vertidas/declaradas nos cabeçalhos.
Fonte única: arquivos novos em `biblioteca/mackintosh/`
servem prateleira e comentarista clássico (27 seções novas
com faixas editoriais; Mackintosh 249 seções em Gênesis
1–50, livro inteiro; base clássica 604 seções, 9 autores;
leituras 27 → 30; rótulos/selo/filtro atualizados para
Gênesis 1–50). Capas das leituras novas com arte genérica de
livro e legenda verdadeira, sem repetir o Sinai; defeitos
anteriores não mexidos (quiz travado, banner/capas do Sinai,
rodapé duplicado, "EDeus", cartões "Para hoje"), decisão
separada. Baseline da cerca ganhou as 3 arestas da fonte
única (98 → 101), mesmo padrão dos lotes anteriores. Prova:
`check-biblioteca` ampliado (30 leituras) e `npm run check`
local. Falta do Pentateuco: Êxodo a Deuteronômio, lote a
lote com aprovação própria — Gênesis de Mackintosh fecha
neste lote. Sem prova visual/celular — teste após publicar:
abrir as três leituras novas e conferir
Mackintosh nos comentários de Gênesis 36–50 (sem seção em
43, 47 e 49, declarado); testes de Gênesis 24–26 e 27–35 no
celular continuam pendentes. `package-lock.json` fora;
piloto intocado; sem SQL.

## Correção dos defeitos das verificações — publicação aprovada por Genildo (16 dez 2026)

Pedido de Genildo às 16:39 -03: preparar a correção dos
defeitos achados nas verificações de Gênesis 24–26, 27–35 e
36–50, sem publicar. Após o resumo do lote local, Genildo
aprovou a publicação às 16:45 -03. Lote sobre `b505dce`;
`package-lock.json` fora; piloto intocado; sem SQL. Sem prova
visual/celular — testes de Genildo no celular listados no fim
desta seção.

1. Vazamento no painel de comentários — corrigido na causa.
A causa não era dado nem mapeamento: a lista de seções em
`ReaderStudyPanel.tsx` usava chave React só com a faixa de
versículos (`verseStart-verseEnd`), e faixas iguais se repetem
legitimamente no mesmo capítulo/autor (Mackintosh Gn 37 tem
duas seções 18–20; Gn 41, três 45–45; 18 dos 135 grupos
livro/capítulo/autor da base repetem a chave antiga, 48
ocorrências). Com chave duplicada, a reconciliação do React
deixava seções do capítulo anterior órfãs no topo do painel
novo. Correção: chave única com autor, livro, capítulo, faixa
e índice. Mesmo padrão corrigido nas referências cruzadas da
Chave Exegética, nas passagens relacionadas do Descobrir e
nas listas de ocorrências Strong do versículo
(`VerseStudyPanel.tsx`, `WordStudySheet.tsx`, chave só com o
código). Prova nova `scripts/check-comentarios.ts` (17
verificações, ligada na cadeia do `npm run check` como
`comentarios`): causa confirmada nos dados, chave única nos
135 grupos, nenhuma seção some, trocas 37→41, 41→48 e 48→37
sem chave persistente. Registro adjacente sem corrigir: ao
trocar de capítulo, a citação do versículo no topo do painel
pode mostrar por instantes o versículo anterior até o novo
carregar (transitório, não é o vazamento).

2. Texto do painel sem comentário — corrigido. Não há
registro de cobertura planejada por capítulo nos dados (só o
campo `coverage` da obra de cada autor). Painel Comentários,
folha Descobrir e Raio-X do livro não prometem mais
"estamos traduzindo" onde nenhum autor cobre o capítulo
(Gn 43, 47, 49): estado honesto dizendo que ainda não há
comentário clássico traduzido para o capítulo na base, sem
seção fingida nem promessa. Outros "em preparação" legítimos
(ferramenta, resumo, ficha) intactos.

3. Capas/banner do Sinai — corrigido, alcance maior que o
visto: `colecao:mackintosh` e `autor:C. H. Mackintosh`
apontavam para a arte `livros-pentateuco` (Doré, entrega da
Lei), então o banner da prateleira e TODAS as 22 leituras de
Gênesis 1–26 (não só 25 e 26) caíam nela. Agora banner,
padrão do autor e Gn 1–26 usam a arte já existente
`conheca-cada-livro` ("Natureza-morta com Bíblia", Van Gogh,
1885, domínio público via Wikimedia Commons, crédito
verdadeiro já registrado; nenhuma imagem nova). Fichas de
livro de Gênesis, Levítico, Números e Deuteronômio também
saíram da arte do Sinai (`chaveArteLivro` recebe o id do
livro); Êxodo mantém a entrega da Lei, que é o tema do livro
e a legenda é verdadeira. Gn 28 segue com "O sonho de Jacó".

4. Rodapé duplicado — corrigido na causa. O `credito` da
arte já traz a licença e três telas acrescentavam `licenca`
de novo (cabeçalho, rodapé e ficha), afetando todas as
leituras/fichas da Biblioteca, inclusive a redundância menor
de Gn 36–50. Nova `creditoCompleto(arte)` em
`bibliotecaCapas.ts`: exibe o crédito como registrado e só
acrescenta a licença se um crédito futuro não a trouxer.
Crédito visível continua completo.

5. "EDeus" — corrigido na causa, que era renderização: o
dado está certo ("“E Deus disse a Jacó…"); a capitular
(`::first-letter` flutuante) com primeira palavra de uma
letra encostava na palavra seguinte. Nova
`usaCapitularLeitura()`: capitular só com primeira palavra
de 2+ letras. Abrem normais também Gn 21 ("E o Senhor"),
Gn 32–34 ("E Jacó"), Gn 12 ("O livro"), Gn 13 ("A
abertura"), Gn 4–5 ("À medida") e 2 sermões de Spurgeon.
Varredura dos arquivos Mackintosh por palavras coladas no
texto: nenhuma confirmada (só identificadores de código).

6. Quiz lento — corrigido. Causa: o quiz é chunk preguiçoso
que só montava quando o IntersectionObserver (margem de
800 px) disparava; fora da margem, nada baixava, mas o
espaço reservado mostrava "Carregando quiz…" igual ao estado
de baixa real. Busca de dados não era a causa (Supabase só é
chamado após escolher o nível). Correção em
`InicioModule.tsx`: disparo em tempo ocioso
(requestIdleCallback com teto de 3 s, fallback 1,5 s),
mantidos observer e destino da busca; com economia de dados
(saveData) não baixa sozinho. Estado honesto antes da baixa
com botão "Carregar o quiz"; "Carregando quiz…" só durante a
baixa; limite de erro próprio com "Tentar novamente" sem
derrubar a inicial. Custo declarado: quem nunca rolar até o
quiz baixa o pedaço (cerca de 75 KB de fonte exclusiva) no
ocioso, exceto com economia de dados; a abertura não pesa.

7. Cartões "Para hoje" — corrigido. Causa: crédito absoluto
no rodapé do cartão com reserva de só 28 px; créditos de
47–57 caracteres quebram em 2 linhas (3 em ~640 px) e
subiam sobre o subtítulo. Crédito agora vai no fluxo, abaixo
do subtítulo, alinhado à direita, 11 px, sem sobreposição
possível em qualquer largura e sem rolagem horizontal;
crédito continua visível. Mesmo arranjo aplicado aos
cartões de nível do quiz (`QuizBiblico.tsx`), que tinham o
mesmo defeito.

8. Menores: índice "Nesta leitura" agora termina em
"Conclusão" quando a leitura tem fecho
(`titulosIndiceLeitura()`). Voltar interno da Biblioteca
corrigido: ficha aberta pela vitrine/busca/outra aba volta
para a prateleira da coleção (leitura → ficha → prateleira),
e abrir item por Favoritos/Minha leitura/Histórico troca
para a aba Ler; ressalva: volta à prateleira, não à aba de
origem. Ficou fora, por exigir decisão/mudança maior: a seta
global "Voltar" do cabeçalho usa a pilha de
`DaletShell`/`core/navigationHistory.ts`, que não registra
os passos internos da Biblioteca e sem página anterior cai
na inicial — opções: (a) integrar a rota interna à pilha
global (risco de remontar o módulo), (b) manter a seta
global como "sair do módulo" e os botões internos como
voltar local. Botão "Nãa" (Gn 48:18): causa não encontrada
no código — o rótulo renderiza o texto literal e a divisão
de palavras devolve "Não" inteiro; sem correção no escuro,
confirmar com print se reaparecer. "Voltar ao modo simples"
× interruptor do Leitor desligado após recarregar: sem
inconsistência, é o desenho (modo do app salvo no aparelho;
interruptor do Workspace só na sessão, decisão de 14 dez
2026); só há colisão de nome "Modo Estudo", renomear é
decisão de Genildo.

Provas: `check-biblioteca` ampliado para 237 verificações
(sem Sinai em Mackintosh Gênesis/banner, Gn/Lv/Nm/Dt sem
Sinai e Êxodo mantendo, licença uma vez só, índice com
Conclusão, capitular sem colar); `check-comentarios` novo
com 17 verificações; `npm run check` inteiro local (ver
relatório do lote). Teste de Genildo no celular após
publicar: comentários Gn 37→41→48→37 sem fechar o painel e
no Workspace; Gn 43/47/49 com texto novo; banner e fichas
Gn 25/26 e Gn 1 sem Sinai, Êxodo com Sinai; fim de leitura
Gn 27–35 e 36–50 com crédito uma vez só; Gn 35 e Gn 12
abrindo sem palavra colada; índice terminando em Conclusão;
leitura → voltar → ficha → voltar → prateleira; inicial
rolando até o quiz já na escolha de nível e cartões "Para
hoje" com crédito abaixo do subtítulo, sem rolagem
horizontal; Gn 48:18 conferindo o botão "Não" com print se
voltar "Nãa".

## Correção do "Nãa" em Gênesis 48:18 — corrigido na base, registro aprovado para publicação (16 dez 2026)

Pedido de Genildo às 16:56 -03, após a verificação da correção
dos defeitos confirmar "Nãa assim" no texto do versículo na
tela. Conferência pela busca pública do aplicativo em 16 dez
2026: na ARC, "Nãa" aparece em 1 versículo só, Gênesis 48:18;
na CVC, não aparece. Não há "Nãa" no código: é erro de dado na
tabela `verses`. SQL pequeno e idempotente preparado em
`supabase/correcoes/2026-12-16-genesis-48-18-naa.sql`: troca
"Nãa assim" por "Não assim" só em Gênesis 48:18 ARC, devolvendo
a linha alterada. Esperado: 1 linha na primeira vez, 0 se
rodar de novo. Escrita só por Genildo no SQL Editor do
Supabase; depois, verificação por leitura pública (busca do
aplicativo e tela de Gênesis 48:18) antes de declarar
resolvido. Sem GitHub/deploy nesta etapa; o registro desta
seção e do arquivo SQL entram numa publicação seguinte, com
aprovação própria.

Atualização (16 dez 2026, 17:19 -03): Genildo rodou o SQL no
Supabase e relatou "Success. No rows returned". A verificação
por leitura pública logo depois confirmou a correção na base:
busca ARC por "Nãa" devolve 0 versículos e Gênesis 48:18 lê
"E José disse a seu pai: Não assim, meu pai, porque este é o
primogênito; põe a mão direita sobre a sua cabeça." Defeito
resolvido na base; falta só o teste de Genildo no celular
abrindo Gênesis 48:18. Genildo aprovou publicar este registro e o arquivo SQL às
17:20 -03. Sem deploy: o aplicativo não muda, pois o texto vem
da base e a correção já vale ao vivo.

## Henry completo — migration 010 e lote 0001 (Gênesis 1) rodados na base e registro publicado (16 dez 2026)

Pedido de Genildo às 17:39 -03: preparar a migration e o primeiro
lote do Henry completo, sem publicar. Nada publicado, nenhum SQL
rodado no Supabase, painel não integrado (etapa 1 do plano é só a
base; provedor e painel são etapas seguintes). Plano e piloto em
`~/workspace/henry-piloto/` (fora do repo).

Arquivos locais novos:
- `supabase/migrations/010_comentarios_classicos.sql` — tabelas
  genéricas `dalet_full_commentary_works`, `dalet_full_commentary_sections`
  (id determinístico, autoria Henry × continuadores por seção,
  selo/versão de tradução, notas de dúvida, contagens) e
  `dalet_full_commentary_batches`; busca sem acento com dois vetores
  gerados e índices GIN; RLS leitura pública, escrita revogada para
  anon/authenticated; RPCs de capítulo, cobertura leve, busca com
  trecho e contagens. A 009 continua reservada à busca da Bíblia.
  Divergência do plano registrada na própria migration: a função
  `dalet_unaccent_latin` da 002 tem o mapa desalinhado e apaga o
  "ç" ("criação" virava "criaao"; busca por "criacao" devolvia 0 na
  prova local). A 010 traz função própria conferida,
  `dalet_full_commentary_unaccent`, sem mexer na antiga para não mudar a
  busca do Strong fora de escopo — corrigir a antiga é decisão
  separada.
- `supabase/data/henry-completo/lote-0001-genesis-1-parte-01.sql`
  e `lote-0001-genesis-1-parte-02.sql` — Gênesis 1 completo do
  piloto em formato de inserção idempotente, dividido em 2 partes
  para colar no SQL Editor do celular: parte 1 com a obra,
  introdução do capítulo e seções v. 1–19 (6 linhas, 29
  parágrafos, 6.663 palavras); parte 2 com seções v. 20–31,
  registro do lote e conferência final (total: 11 linhas =
  introdução + 10 seções, 50 parágrafos = 48 nas seções + 2 na
  introdução, 11.065 palavras contadas por script, citação +
  exposição). Citação bíblica em campo próprio, vertida por nós;
  títulos das seções como no piloto (metades com grafia de data
  diferente, "a.C. 4004" × "c. 4004 a.C.", sem normalizar em
  silêncio); notas de dúvida nas seções v. 20–23 e v. 31.

Provas locais (sem tocar na base dele): conversão conferida por
script — 21 blocos de texto no SQL idênticos, na ordem, aos do
piloto, 11 ids únicos, parágrafos recontados 50/48. Sintaxe com
parser Postgres real (pglast) nos 3 arquivos. Execução inteira em
Postgres descartável local, com papéis anon/authenticated e
`dalet_books` mínimos de apoio: migration rodada 2x, lote rodado
2x sem duplicar (11 linhas, 50 parágrafos, 11.065 palavras nas
duas vezes), RPCs de contagens/cobertura/capítulo respondendo,
busca "criacao" sem acento achando as 11 linhas e "firmamento"
em palavra inteira achando 7, anon lendo e sendo barrado ao
tentar inserir. Limite honesto: Postgres local não é o Supabase
dele — papéis, extensões e o espaço usado hoje no painel dele não
foram conferidos; conferir o espaço antes de rodar continua
decisão/passo dele. Nenhum código do aplicativo foi tocado nesta
etapa, por isso `npm run check` não foi rodado; `git status` só
com os arquivos acima e este registro.

Como Genildo rodaria, quando aprovar, um passo de cada vez:
1. Conferir no painel do Supabase o espaço usado hoje.
2. Rodar a migration 010 inteira no SQL Editor. Esperado: sucesso,
   3 tabelas vazias criadas, nenhum dado.
3. Rodar a parte 1 do lote. Esperado na consulta final: 6 linhas,
   29 parágrafos, 6.663 palavras.
4. Rodar a parte 2. Esperado: 11 linhas, 50 parágrafos, 11.065
   palavras. Número diferente: parar e avisar, sem insistir.
5. Verificação por leitura pública depois (RPCs de contagens,
   cobertura, capítulo e busca) antes de declarar no ar. O
   aplicativo ainda não lê essa base: provedor e painel são a
   etapa seguinte, com aprovação própria.

Decisões ainda de Genildo: coexistência Resumo × Texto completo
(recomendação técnica: abas no mesmo cartão), ordem dos livros,
prioridade frente a Mackintosh Êxodo–Deuteronômio, citações
bíblicas vertidas × ARC declarada nos lotes seguintes e
"Continuar lendo" × tela própria.

Correção de nome após erro na base real (16 dez 2026, 18:36
-03): Genildo aprovou rodar e a primeira rodada da migration
010 no Supabase dele falhou com ERROR 42703 (column "title"
does not exist). Causa conferida por ele no SQL Editor: a base
já tinha tabelas legadas `dalet_commentary_authors` e
`dalet_commentary_sections` (schema antigo, com
`section_title`/`text_pt`/`search_vector`), que o código atual
não usa; o CREATE TABLE IF NOT EXISTS pulou a sections legada
e o alter de busca referenciou `title`. As tabelas legadas não
foram apagadas, renomeadas nem alteradas, e não se presume que
estejam vazias. Correção local: todos os objetos novos
renomeados para o prefixo `dalet_full_commentary_*` (tabelas
`dalet_full_commentary_works`, `dalet_full_commentary_sections`,
`dalet_full_commentary_batches`; RPCs
`dalet_full_commentary_chapter/coverage/search/counts`; função
`dalet_full_commentary_unaccent`; índices, políticas, gatilhos
e restrições no mesmo prefixo), na migration, nas duas partes
do lote 0001 e nesta seção. Contagens, textos e idempotência
inalterados: 11 linhas, 50 parágrafos, 11.065 palavras. A
rodada que falhou pode ter deixado na base dele a função
antiga de tirar acentos e a tabela de obras vazia com o nome
velho, sem uso; remover isso é decisão separada, não feita.
Prova local refeita em Postgres descartável COM as duas
tabelas legadas criadas antes, com 2 autores e 3 seções de
mentira: migration rodada 2x, lote parte 1 (6/29/6.663) e
parte 2 (11/50/11.065), lote repetido sem duplicar, RPCs de
contagens/cobertura/capítulo respondendo, busca "criacao" sem
acento achando 11 e "firmamento" em palavra inteira achando
7, anon lendo as 11 e barrado ao inserir, e tabelas legadas
intactas com as linhas de mentira. Nada publicado, nenhum SQL
rodado no Supabase nesta correção. Próximo passo: Genildo
rodar de novo a migration corrigida inteira (esperado:
sucesso, 3 tabelas novas vazias com prefixo
dalet_full_commentary_), depois parte 1 e parte 2 do lote,
um de cada vez com os totais acima.

Atualização final (16 dez 2026, noite): Genildo aprovou rodar às
18:23 -03. A primeira rodada da migration falhou com ERROR
42703 (column "title" does not exist) pelas tabelas legadas
descritas acima; a correção para o prefixo
`dalet_full_commentary_*` foi preparada e provada localmente.
Genildo rodou a migration corrigida às 20:13 -03 ("Success. No
rows returned"); a verificação por leitura pública logo depois
mostrou as contagens zeradas (tabelas novas criadas e vazias).
Em seguida rodou a parte 1 do lote (6 linhas, 29 parágrafos,
6.663 palavras) e a parte 2, fechando 11 linhas, 50
parágrafos e 11.065 palavras. Verificação por leitura pública
confirmou: 1 livro, 1 capítulo, 10 seções + 1 introdução, 50
parágrafos, 11.065 palavras e 1 lote registrado; Gênesis 1 com
introdução e as 10 seções (v. 1–2 até v. 31), autoria "henry"
e selo de tradução por IA não revisada em todas; busca sem
acento ("criacao", "firmamento") achando os trechos certos.
Genildo aprovou publicar este registro no GitHub às 20:17 -03
(migration, as duas partes do lote e esta seção), sem deploy:
nenhum código do aplicativo muda e o painel ainda NÃO lê essa
base — provedor e painel são a etapa seguinte, com aprovação
própria. Decisões abertas: coexistência Resumo × Texto
completo, ordem dos livros dos lotes seguintes, prioridade
frente a Mackintosh Êxodo–Deuteronômio, citações bíblicas nos
lotes seguintes e "Continuar lendo" × tela própria. A rodada
que falhou pode ter deixado tabela de obras vazia com nome
velho e a função antiga de tirar acentos, sem uso; remover é
decisão separada.

## Henry completo — lote 0002: Gênesis 2 (rodado e verificado)

Preparado localmente em 16 dez 2026 à noite, a pedido de Genildo
das 20:21 -03, sem publicar, sem rodar SQL e sem deploy. Medição
que decidiu o tamanho: Gênesis 2 tem 8.953 palavras no original
(CCEL mhc1), dentro do ritmo do lote 0001, então o lote é só
Gênesis 2, sem juntar Gênesis 3 (16.009 palavras). Introdução do
capítulo + 6 seções nas divisões do autor (v. 1–3, 4–7, 8–15,
16–17, 18–20, 21–25), tradução integral por IA não revisada,
versículos citados vertidos por nós, referências convertidas,
autoria "henry". Parágrafos do corpo por seção, original ×
tradução idênticos: introdução 1, v. 1–3: 2, v. 4–7: 5,
v. 8–15: 11, v. 16–17: 7, v. 18–20: 5, v. 21–25: 4; total 35.
Palavras da tradução por seção (citação + exposição, script):
119, 690, 1.349, 2.538, 1.005, 1.293 e 1.529; total 8.523.
Arquivos: `supabase/data/henry-completo/lote-0002-genesis-2-parte-01.sql`
(30.897 bytes; introdução + v. 1–15; esperado ao rodar: 4 linhas,
19 parágrafos, 4.696 palavras) e `lote-0002-genesis-2-parte-02.sql`
(26.211 bytes; v. 16–25 + registro do lote; esperado: 7 linhas,
35 parágrafos, 8.523 palavras). Tradução legível fora do repo em
`~/workspace/henry-piloto/genesis-2-completo.md`. Acumulado da
obra após rodar: Gênesis 1–2, 18 linhas, 85 parágrafos, 19.588
palavras, 2 lotes. Dúvidas da fonte em `translation_notes` sem
correção silenciosa: introdução com "(ver. 1-7)" onde o sentido
pede v. 4–7; parágrafo do ponto III (v. 16–17) mantido no fim da
seção v. 8–15 como no autor; sujeito elidido e usos arcaicos
("proportioned them", "being an allay"); grafias de "help meet"
uniformizadas; "livery and seisin" sem equivalente exato;
"bone of my bone" × "bone of my bones" preservado. Provas
locais: sintaxe com parser Postgres real (pglast) nos dois
arquivos; execução em Postgres descartável (PGlite) com migration
010 + lote 0001 + lote 0002 rodado 2x sem duplicar, conferências
parcial e final exatas, RPCs de contagens (2 capítulos, 16
seções + 2 introduções, 85 parágrafos, 19.588 palavras, 2
lotes), capítulo e busca sem acento ("eden", "sabado")
respondendo. Nenhum código do aplicativo tocado. Próximo passo,
com aprovação própria de Genildo: rodar parte 1 e parte 2, uma
de cada vez com os totais acima, e verificar por leitura
pública; publicar o registro no GitHub é etapa separada.

Atualização final (16 dez 2026, noite): Genildo aprovou rodar o
lote 0002 às 22:38 -03 e rodou as duas partes no SQL Editor
às 22:39–22:40 -03: parte 1 fechando 4 linhas, 19 parágrafos e
4.696 palavras; parte 2 fechando 7 linhas, 35 parágrafos e
8.523 palavras. Verificação por leitura pública confirmou a
obra acumulada: Gênesis 1–2, 1 livro, 2 capítulos, 16 seções +
2 introduções, 85 parágrafos, 19.588 palavras e 2 lotes
registrados; Gênesis 2 com introdução e as 6 seções (v. 1–3,
4–7, 8–15, 16–17, 18–20, 21–25), autoria "henry" e selo de
tradução por IA não revisada em todas; busca sem acento
("eden", "sabado") achando os trechos certos. Genildo aprovou
publicar este registro no GitHub às 22:41 -03 (as duas partes
do lote e esta seção), sem deploy: nenhum código do aplicativo
muda e o painel ainda NÃO lê essa base — provedor e painel são
a etapa seguinte, com aprovação própria. Decisões abertas:
coexistência Resumo × Texto completo, ordem dos livros dos
lotes seguintes (Gênesis 3 tem 16.009 palavras no original e
pede lote próprio), prioridade frente a Mackintosh
Êxodo–Deuteronômio, citações bíblicas nos lotes seguintes e
"Continuar lendo" × tela própria.

### Painel lendo o Henry completo (16 dez 2026, noite — publicação aprovada)

Pedido de Genildo em 16 dez 2026 às 22:43 -03, depois de os lotes
0001–0002 estarem na base (Gênesis 1–2 completos). Implementado
localmente sobre `29aa908`, sem SQL novo. **Publicação aprovada
por Genildo em 16 dez 2026 às 22:48 -03** (GitHub, deploy de
produção na Vercel e verificação ao vivo nesta etapa). Decisão de coexistência aplicada: abas no mesmo
cartão ("Resumo" × "Texto completo"), como recomendado no plano;
"Continuar lendo" dentro da seção (não tela própria). As demais
decisões (ordem dos livros, prioridade frente a Mackintosh
Êxodo–Deuteronômio, citações nos lotes seguintes) seguem abertas.

Desenho:

- **Provedor preguiçoso** (`src/dalet/components/reader/henryCompletoProvider.ts`):
  chama a RPC `dalet_full_commentary_chapter` pelo portal de dados
  existente (`core/dataPortal.ts`), só com o livro/capítulo abertos
  e só quando a aba Texto completo é aberta — nada baixa no Modo
  Simples, fora do painel ou com o cartão fechado. Sem biblioteca
  Supabase nova e sem chave nova. Cache de sessão em memória por
  capítulo, só para capítulo com texto: ausência e erro não entram
  no cache, para "tentar de novo" e lote novo funcionarem sem
  fechar o aplicativo. Seção de outro livro/capítulo vinda numa
  resposta é descartada no provedor, antes da tela.
- **Cartão do Henry sempre presente** no painel Comentários
  (primeiro, na ordem do catálogo), mesmo onde não há resumo local
  — sem isso, Gênesis 2 (texto completo na base, sem condensado)
  ficaria inalcançável. A abertura padrão do acordeão não mudou:
  abre o primeiro autor com resumo na passagem. A contagem do
  texto de abertura conta só autores com resumo. Outros 8 autores
  e o restante do painel intocados.
- **Abas** (`HenryCompletoPanel.tsx`): Resumo é o condensado atual,
  intacto e sem rede (onde não há resumo, estado honesto na aba).
  Texto completo mostra introdução + seções do capítulo na ordem
  do original, com selo "Tradução por IA · não revisada" (o
  `translation_label` da obra quando vier), autoria honesta por
  seção (Matthew Henry; "continuadores de Henry", com nome quando
  `attributed_author` vier, em Romanos–Apocalipse), título e faixa
  de versículos clicável para o Leitor, citação de Henry rotulada
  "em versão nossa", nota da tradução quando houver, e crédito da
  obra com cobertura declarada (`coverage_declared`),
  `source_edition` e licença vindos da base, com a frase de que a
  tradução entra capítulo a capítulo — sem fingir Bíblia inteira
  já traduzida. No escopo de versículo, a aba mostra o capítulo
  inteiro e diz isso.
- **Três estados honestos**: carregando; falha de consulta com
  "Tentar de novo" (falha nunca vira ausência; o Resumo segue sem
  rede); capítulo ainda sem tradução na base, sem promessa falsa.
  Trocar de capítulo com o painel e a aba abertos consulta o
  capítulo novo e descarta a resposta atrasada (resultado amarrado
  à chave livro/capítulo + geração); cada seção tem chave React
  única com obra, livro, capítulo, id e índice — o defeito de
  vazamento corrigido em `scripts/check-comentarios.ts` não volta
  pela aba nova.
- **Seção longa**: dois primeiros parágrafos visíveis e
  "Continuar lendo · mais N parágrafos" com o texto já baixado
  (sem nova consulta), "Mostrar menos" para recolher. Referências
  bíblicas no texto são clicáveis pelo componente existente
  (`TextoComReferencias`), o mesmo dos outros autores. Sem
  rolagem horizontal: texto com quebra de palavra longa.
- **Etapa seguinte, declarada**: busca universal e marcadores de
  cobertura do Henry completo (RPCs `search`/`coverage` já existem
  na base, o painel ainda não usa); cache persistente/offline.

Arquivos desta etapa (só estes no `git status`):

- `src/dalet/components/reader/henryCompletoProvider.ts` (novo,
  ~9,2 KB) — provedor, tipos, selo, autoria, chave única.
- `src/dalet/components/reader/HenryCompletoPanel.tsx` (novo,
  ~12,8 KB) — abas, estados, seções, "Continuar lendo".
- `src/dalet/components/reader/ReaderStudyPanel.tsx` — cartão do
  Henry permanente, Resumo intacto dentro da aba, contagem só de
  resumos, subtítulo "Resumo e texto completo, lote a lote".
- `scripts/check-henry-completo.ts` (novo, ~12,3 KB) — prova com
  portal/fetch falsos, sem rede: RPC e argumentos, preguiçoso,
  três estados, cache, anti-vazamento, chave única, autoria,
  selo/estados no fonte do painel. Entrou no `npm run check` como
  `npm run henry` (`package.json`).
- `CONTINUIDADE.md` — este registro.

Provas rodadas localmente:

- `npm run check` inteiro verde (fronteiras, servidor, portal,
  strong, referências, destinos, semântica, modo, biblioteca,
  comentários 17, henry-completo 22, lint/`tsc`, build).
- Build: pacote inicial idêntico ao de antes da etapa
  (`index` 363,90 KB, gzip 110,56 KB — nenhum texto do Henry no
  bundle; a RPC só aparece no chunk preguiçoso do painel).
  `ReaderStudyPanel` (preguiçoso, só ao abrir ferramenta de
  estudo) 60,74 → 70,77 KB (gzip 13,77 → 16,26 KB).
- Fluxo contra a base real por leitura pública (chave anon pública
  do bundle publicado, usada só em memória, nunca gravada nem
  repetida): Gênesis 1 ok (introdução + 10 seções, faixas
  1–2…31, 11.065 palavras), Gênesis 2 ok (introdução + 6 seções,
  8.523 palavras), total 2 introduções + 16 seções e 19.588
  palavras, autoria "henry" e selo da obra conferidos; Gênesis 3
  e Romanos 8 devolvem o estado sem-tradução. Parágrafos do corpo
  somam 75 e as citações 16 blocos (o `paragraph_count` da base
  soma 85 contando citação em Gênesis 1; a tela não exibe essa
  contagem).

Limites honestos: **sem prova visual e sem prova no celular de
Genildo** — a tela nova só foi provada por script, tipos, build e
leitura pública da base. Não testado: rolagem e toque no celular,
troca de capítulo com a aba aberta na tela de verdade, modo avião
(falha de rede só por script), capítulo de continuadores
(Romanos–Apocalipse ainda sem lote na base; o selo está provado
por script, não por dado real).

Teste exato para Genildo no celular, depois de publicar: abrir
o aplicativo, ir a Gênesis 1, abrir
Comentários, tocar em Matthew Henry e na aba "Texto completo" —
deve aparecer o selo "Tradução por IA · não revisada", a
introdução e as 10 seções (v. 1–2 até v. 31), cada uma com
"Continuar lendo"; expandir uma seção e conferir que o texto
continua sem travar nem rolar para o lado. Depois Gênesis 2:
o cartão do Henry aparece mesmo sem resumo, a aba Resumo mostra o
estado honesto e o Texto completo traz introdução + 6 seções
(v. 1–3 até v. 21–25). Depois Gênesis 3: Texto completo mostra
"ainda não há texto completo…", sem erro. Por fim, com a aba
Texto completo aberta em Gênesis 1, trocar para Gênesis 2 pelo
Leitor e conferir que nenhuma seção de Gênesis 1 fica na tela.

### Henry completo — lote 0003: Gênesis 3 (LOCAL, aguardando aprovação para rodar)

Pedido de Genildo em 16 dez 2026 às 22:56 -03: preparar o próximo
lote sem publicar. Nada publicado, nenhum SQL rodado na base dele,
nenhum código do aplicativo tocado.

- **Medição:** Gênesis 3 tem 16.009 palavras no original (medido no
  plano), acima do ritmo de 6–15 mil: lote próprio, só Gênesis 3
  inteiro, em **4 partes de SQL** de 21–31 KB para colar no celular.
- **Divisões do autor:** introdução + v. 1–5 (A Sutileza do
  Tentador; a Importunidade do Tentador), v. 6–13 (A Queda do
  Homem), v. 14–15 (Sentença sobre a Serpente; Indicação do
  Messias), v. 16 (Sentença sobre Eva), v. 17–21 (Sentença sobre
  Adão; Consequências da Queda) e v. 22–24 (Adão e Eva Expulsos do
  Éden), todos com a data do autor (a.C. 4004) em formato único.
  As divisões v. 6–13 e v. 17–21 foram subdivididas na base pelos
  blocos de citação do próprio autor (6–8/9–10/11–13 e
  17–19/20/21), sob o mesmo título: **11 linhas** no total
  (introdução + 10 seções).
- **Contagens por script:** parágrafos de corpo por linha
  1, 13, 8, 3, 3, 6, 4, 10, 1, 1, 7 = **57**, idênticos ao
  original seção a seção; palavras (citação + exposição)
  263, 2.979, 2.999, 488, 971, 2.179, 780, 2.239, 329, 525,
  1.331 = **15.083**. Por parte: parte 1 (introdução + v. 1–5)
  2 linhas/14 parágrafos/3.242 palavras; parte 2 (v. 6–13)
  acumulado 5/28/7.700; parte 3 (v. 14–16) acumulado
  7/38/10.659; parte 4 (v. 17–24 + registro do lote) fecha
  11/57/15.083. **Acumulado da obra após rodar:** Gênesis 1–3,
  29 linhas (26 seções + 3 introduções), 142 parágrafos,
  34.671 palavras, 3 lotes.
- **Fonte e selo:** obra em domínio público, fonte canônica CCEL
  mhc1; nesta preparação o texto inglês foi conferido na
  transcrição da mesma obra no Wikisource (o arquivo .txt da CCEL
  não respondeu na tentativa). Tradução integral por IA não
  revisada, autoria `henry`, versículos citados vertidos por nós,
  referências convertidas, polêmicas datadas e teologia do autor
  mantidas sem suavizar (inclusive a linguagem sobre a mulher).
  CPAD não copiada nem consultada.
- **Arquivos:** `supabase/data/henry-completo/lote-0003-genesis-3-parte-01.sql`
  a `parte-04.sql` (23.351 / 30.398 / 21.333 / 30.673 bytes);
  tradução legível em `henry-piloto/genesis-3-completo.md` (fora do
  repositório), partes brutas em `henry-piloto/partes-lote-0003/`.
- **Provas:** Postgres real descartável (PGlite) com migration 010
  + lotes 0001 + 0002 + 0003: conferências parciais e final exatas
  (2/14/3.242; 5/28/7.700; 7/38/10.659; 11/57/15.083), lote 0003
  rodado 2x sem duplicar, RPCs `counts` (3 capítulos, 26 seções,
  3 introduções, 142 parágrafos, 34.671 palavras, 3 lotes),
  `chapter` de Gênesis 3 e `search` sem acento ("maldicao" acha a
  seção 14–15) respondendo; anon lê e é barrado ao inserir.
- **Dúvidas registradas** em `translation_notes` e nas notas da
  tradução legível, sem correção silenciosa: "to cut forbidden
  fruit" literal; gralha "a a firm belief"; arcaísmos "specious",
  "gay fine colours", "nice", "sui juris", "allays"; hebraísmo
  "dying die"; "Shame seized them unseen" e "a based" como
  possíveis erros de transcrição; "bruise" × "breaking of his
  head"; "bone of our bone" singular; ponto espúrio em
  "In sorrow (v. 17). and..."; parêntese ausente em
  "He sent him forth v. 23)"; grafias Ishah/Evah; números de
  página soltos da edição omitidos.
- **Limites:** tradução por IA não revisada; conferência contra a
  transcrição Wikisource, não contra o .txt da CCEL nesta passada;
  nada aparece na tela até Genildo rodar as 4 partes (o painel já
  lê a base e mostrará Gênesis 3 sozinho depois).

### Correção do painel do Henry: tela limpa e popup de referência (publicação aprovada em 16 dez 2026 às 23:13 -03)

Genildo apontou no print (Gênesis 1, Comentários, Henry, Texto
completo, computador): informações desnecessárias na tela e popup
de prévia das referências só abrindo em tela cheia. Correção
preparada localmente e publicação aprovada por ele em 16 dez 2026
às 23:13 -03; o lote 0003 acima segue intacto e separado,
aguardando a aprovação dele para rodar, sem entrar nesta
publicação.

- **Saiu da tela:** o subtítulo "Resumo e texto completo, lote a
  lote" do cartão (ficam só os anos; os outros autores mantêm
  anos + obra); o nome do autor repetido e a contagem de palavras
  no cabeçalho de cada seção (a autoria só aparece quando difere:
  continuadores, em Romanos–Apocalipse); o rótulo "Introdução do
  capítulo" duplicado com o título vindo da base (o título fica; o
  rótulo só volta se a base não trouxer título); a frase de
  contagem "Texto completo do capítulo… introdução e N seções, na
  ordem do original"; e o selo/crédito acima do estado sem
  tradução, que ficou curto ("Ainda não há texto completo do
  Henry traduzido para Gênesis 3."). O crédito encurtou para uma
  linha: selo "Tradução por IA · não revisada" + obra, tradução
  integral em andamento capítulo a capítulo, continuadores em
  Romanos–Apocalipse, fonte CCEL e domínio público — uma vez só.
  Conteúdo traduzido e base intocados.
- **Popup de referência, causa na raiz:** o popup de
  `TextoComReferencias` é `fixed` com coordenadas da janela, mas
  as animações de entrada da casca (`dalet-window-drawer`,
  `dalet-window-popup`, `dalet-bottom-sheet-panel`) retinham
  `transform` identidade para sempre (fill `both`, mais
  `will-change` de transform na folha do celular). Ancestral com
  transform vira o bloco de referência de descendente `fixed`:
  o popup nascia deslocado pela posição do painel e cortado pelo
  `overflow-hidden` dele — em tela cheia funcionava porque lá a
  animação é só de opacidade. Correção em `dalet-theme.css`: fill
  `backwards` nas três animações e fora o `will-change`
  permanente; a entrada animada não muda, eventos de
  hover/foco/toque intocados. Alcance: corrige de uma vez todo
  uso do componente dentro da casca em tamanho normal — painel do
  Leitor inteiro (Henry, resumo dos outros autores e demais
  ferramentas), Descobrir, significado simples, sentidos e a
  folha do celular (prévia de toque nascia empurrada e cortada).
  Biblioteca e Workspace não sofriam desta causa.
- **Fora do escopo, registrados:** cartão do Henry recolhendo ao
  trocar de capítulo (Mackintosh abre, reabrir volta ao Resumo) e
  formato de data mudando nos títulos de Gênesis 1 — o selo no
  estado vazio entrou por ser do mesmo ponto da limpeza.
- **Arquivos:** `HenryCompletoPanel.tsx`, `ReaderStudyPanel.tsx`,
  `src/styles/dalet-theme.css`, `scripts/check-henry-completo.ts`
  (26 verificações: textos removidos, estado vazio sem selo e
  animações sem fill retido) e esta seção. Nenhum SQL do lote
  0003 tocado.
- **Limite:** sem prova visual nem no celular; hover na gaveta,
  janela flutuante e prévia de toque na folha são conferência do
  olho de Genildo depois de publicar.

## Cor de fundo por painel — publicação aprovada (16 dez 2026)

Pedido de Genildo às 23:28 -03: cada painel com possibilidade de o
usuário mudar a cor do fundo, pelo menos 10 cores seguindo a paleta
da aplicação. Preparado localmente sobre `c215441`; publicação
aprovada por Genildo às 23:34 -03. Os 4 SQL do lote 0003 seguem
não rastreados e intactos, fora desta publicação, aguardando
aprovação própria para rodar.

- **Alcance:** o recurso mora na casca comum `DaletBottomSheet`,
  então vale para todos os painéis que a usam — ferramentas de
  estudo do Leitor (Comentários, Chave exegética, Resumo do livro
  e demais, cada uma com a própria cor), ficha/estudo da palavra,
  significado simples, Descobrir, busca, concordância, seletor de
  livros e capítulos, menu, fichas dos módulos (personagens,
  atlas, léxicos, cronologia etc.) e folhas do celular, gaveta,
  popup e tela cheia na web. Painéis do Workspace também têm o
  seletor no cabeçalho; ferramenta do Leitor compartilha a cor com
  o mesmo painel fora do Workspace. Fora desta etapa, declarados:
  cartões embutidos na página (cartões do capítulo, mini-mapa,
  cartão sobre o mapa do Atlas) e a história da Palavra do dia,
  que seguem o tema.
- **15 cores da paleta** (`src/dalet/ui/panelColors.ts`): Marfim,
  Pergaminho, Areia dourada, Oliva claro, Sálvia, Petróleo claro,
  Vinho suave, Lavanda e Linho (claras); Oliva profundo, Petróleo
  escuro, Grafite, Noite, Vinho profundo e Marrom escuro
  (escuras). A cor troca o conjunto de variáveis do painel
  (superfícies, tinta, títulos, links, selos, cartões internos e
  bordas), não só o fundo: cor clara continua legível no tema
  Escuro/Preto e cor escura no Claro/Linho.
- **Como troca:** botão de paleta discreto no cabeçalho do painel
  abre grade de cores com nome, toque de 44px, e "Padrão do tema"
  para voltar. Cada painel guarda a própria cor só neste aparelho
  (`dalet-panel-colors-v1`), independente dos outros e do tema
  geral; identidade estável entre capítulos (ferramenta, ficha ou
  rótulo sem números).
- **Peso:** seletor e módulo de cores preguiçosos (2,93 kB +
  6,15 kB); pacote inicial 363,90 → 364,71 kB, só a cola da casca.
  Popup de referência e animações da casca intocados.
- **Provas:** `npm run check` inteiro verde, com prova nova
  `scripts/check-cores-painel.ts` (28 verificações: 15 cores,
  contraste calculado cor a cor, persistência por painel, volta
  ao padrão, identidade estável e alcance no código).
- **Arquivos:** novos `src/dalet/ui/panelColors.ts`,
  `src/dalet/ui/PanelColorPicker.tsx` e
  `scripts/check-cores-painel.ts`; alterados
  `src/dalet/ui/DaletBottomSheet.tsx`,
  `src/dalet/workspace/WorkspaceHost.tsx`,
  `ReaderStudyPanel.tsx`, `PassageDiscoverSheet.tsx`,
  `BookChapterModal.tsx`, `BuscaDescobrirModule.tsx`,
  `SyntaxWorkspaceView.tsx` (identidades estáveis), `package.json`
  e esta seção.
- **Limite:** sem prova visual nem no celular; toque no seletor,
  grade no painel estreito e leitura em cada cor são conferência
  do olho de Genildo depois de publicar. A cor salva entra logo
  após abrir o painel (módulo preguiçoso), sem bloquear a leitura.

## Popup Aa "Leitura" corrigido — publicação aprovada (16 dez 2026)

Pedido de Genildo com print às 23:52 -03: popup de Leitura muito
esticado para baixo e cortando o fim, 10 modelos de fontes, habilitar
leitura limpa e cor da fonte, e espaço entre linhas com −/+ no lugar
de Normal/Amplo. Preparado localmente sobre o conteúdo de `a1901d1`
(cores por painel); publicação aprovada por Genildo às 23:55 -03.
Os 4 SQL do lote 0003 seguem não rastreados e intactos, fora desta
publicação, aguardando aprovação própria para rodar.

- **O que estava sem efeito de verdade:** leitura limpa e cor do
  original só mexiam nas palavras ligadas ao original, e só com Modo
  Estudo + pintura ligados — fora disso o interruptor e as amostras
  pareciam mortos; subtítulo de seção e número do versículo
  continuavam coloridos mesmo com leitura limpa ligada. Agora a
  leitura limpa deixa texto, subtítulo e número numa cor só (a cor
  da fonte escolhida), a palavra continua abrindo o estudo ao toque
  e os destaques/anotações do usuário ficam intactos.
- **Cor da fonte de verdade:** nova escolha "Cor da fonte" (Padrão do
  tema + Verde-petróleo, Azul, Roxo, Verde, Vinho e Marrom) aplicada
  a todo o texto bíblico pelo token `--dalet-reader-text`, com
  variante clara no Escuro/Preto e contraste calculado ≥ 4,5:1 nos
  fundos Claro/Linho/Escuro/Preto. "Cor do original" continua
  existindo no Estudo e só pinta as palavras ligadas quando a
  leitura limpa está desligada.
- **10 modelos de fonte, sem baixar nada:** Clássica, Moderna e
  Confortável mantêm os ids antigos (nenhuma escolha salva se perde);
  Elegante (Cormorant Garamond) e Mono espaçada (JetBrains Mono)
  usam fontes já carregadas no `index.html`; Livro, Jornal,
  Humanista, Redonda e Do aparelho são pilhas do sistema. Prévia
  "Aa" + nome na própria fonte; fallbacks para hebraico/grego em
  todas as pilhas e faixa interlinear intocada.
- **Espaço entre linhas −/+:** 1,4 a 2,2 em passos de 0,1 (9
  valores), valor visível com vírgula, aplicado na hora; migração
  Normal (1,84) → 1,8 e Amplo (2,02) → 2,0, sem salto estranho. O
  respiro entre versículos acompanha em três degraus.
- **Popup compacto em grade:** tamanho e espaçamento lado a lado,
  fontes em grade 5×2, cores lado a lado, fundo e interruptores na
  mesma faixa; cartão web de 38rem com teto `100dvh-7rem` e rolagem
  interna só se a tela for baixa demais. No celular a folha mantém
  toques de 44px, sem rolagem horizontal, com a rolagem interna da
  casca apenas quando indispensável.
- **Provas:** `npm run check` inteiro verde, com prova nova
  `scripts/check-leitura-aa.ts` (23 verificações: 10 fontes e ids
  antigos, faixa/passos/migração do espaçamento, contraste da cor
  da fonte nos 4 fundos, persistência no aparelho, ligação real no
  texto e popup em grade com teto de altura).
- **Arquivos:** `ReaderReadingSettings.tsx` refeito em grade,
  `ReaderChapterHeader.tsx` (cartão mais largo com teto),
  `ReaderVerseList.tsx` (cor, leitura limpa e altura da linha),
  `LeituraBiblicaModule.tsx`, `readerDisplayPrefs.ts`,
  `dalet-theme.css`, `scripts/check-leitura-aa.ts`, `package.json`
  e esta seção. Nenhum SQL do lote 0003 tocado.
- **Limite:** sem prova visual nem no celular; caber sem cortar na
  tela dele, toque no celular e leitura em cada fonte/cor são
  conferência do olho de Genildo depois de publicar.

## Aa em janela flutuante, fontes de subtítulo e persistência (17 dez 2026)

Pedido de Genildo às 00:09 -03: popup de Leitura (Aa) igual aos
outros, com janela flutuante; 10 fontes de subtítulos; cor de fundo
do popup; e a regra: uma vez mudada qualquer opção na aplicação,
ao reiniciar continua da mesma forma que o usuário deixou, só
mudando quando o usuário mudar. **Regra do projeto a partir daqui:**
opção do usuário persiste neste aparelho; estado passageiro
(navegação, busca digitada, cartão expandido, aba, rascunho) não.
Preparado localmente sobre o conteúdo de `1909ba0`; publicação
aprovada por Genildo às 00:14 -03. Os 4 SQL do lote 0003 seguem
não rastreados e intactos, fora desta publicação.

- **Aa na casca comum (`DaletBottomSheet`), sem janela paralela:**
  no computador, popup flutuante arrastável pelo cabeçalho (ou
  setas), fixar como gaveta à direita, tela cheia e fechar — o que
  a casca dá a todos os painéis; ela **não** tem minimizar nem
  redimensionar pelas bordas, e clicar fora não fecha (como os
  outros). No celular, folha de baixo para cima com alça,
  expandir/restaurar e fechar. Identidade própria de cor
  `leitura-aa`: o seletor de 15 cores + Padrão do tema mora no
  cabeçalho, salvo no aparelho. De quebra, o nome da cor agora
  aparece visível sob cada amostra antes de escolher (achado da
  verificação das cores), grade 3×5 com toque de 44px.
- **10 fontes de subtítulo:** mesmos modelos do texto (Clássica,
  Moderna, Confortável, Elegante, Livro, Jornal, Humanista,
  Redonda, Do aparelho, Mono espaçada), sem baixar fonte nova,
  prévia na própria fonte, escolha separada salva no aparelho.
  Sem escolha salva, nasce igual à fonte do texto — visual de
  sempre, sem salto. Vale nos subtítulos de seção entre versículos
  do Leitor (único lugar onde o subtítulo aparece como texto; no
  painel de estudo só há a contagem de seções). Leitura limpa
  mantém a cor única sem perder a fonte escolhida.
- **O que não persistia e passou a persistir:** modo
  (flutuante/gaveta), posição, tela cheia e altura da folha de
  **cada painel** da casca comum, por identidade estável, só
  gravando em gesto do usuário (`ui/windowState.ts`,
  `dalet-window-state-v1`); interruptor Modo Estudo do Leitor
  (substitui o "só na sessão" de 14 dez; sem escolha salva entra
  desligado); arranjo atual do Workspace inteiro (modelo, painéis,
  proporções, janelas flutuantes com posição/tamanho/minimizar,
  sincronização, pintura das palavras ligadas), gravado a cada
  mudança em chave separada dos ambientes salvos, respeitando a
  política de abertura escolhida (padrão/inicial continuam
  mandando; "último usado" volta ao arranjo atual); ferramenta e
  cor do marcador de anotação; favoritos e recentes da inicial e
  menu lateral do shell recolhido; interlinear do painel de estudo
  e do módulo Bíblia Interlinear unificado nas mesmas prefs da
  faixa do Leitor (ordem original/português em chave própria;
  único padrão que muda: morfologia do módulo nasce desligada,
  como na faixa); época e rota do Atlas; nível do quiz; modo do
  Assistente; aba Resumo × Texto completo do Henry; comparador de
  traduções (vista, destacar diferenças, tradução base);
  concordância (casamento e ordenação); modos de vista de
  cronologia, genealogias, calendário, simbolismo, morfologia e
  sintaxe; ordenação da Biblioteca; tradução e "incluir
  variações" da Palavra na Bíblia; interruptores exata/relacionadas
  da Pesquisa Avançada; modo de busca do Dicionário Strong; área e
  filtro de gramática do Laboratório de Idiomas. Ajudante genérico
  `core/usePersistedState.ts`; onde a navegação força um valor
  (destino da busca, foco inicial, histórico), ela troca na hora
  sem apagar a escolha salva — só o toque do usuário grava.
- **Já persistia, conferido na auditoria:** tudo do menu Aa
  (tamanho, fontes, cores, fundo/tema, leitura limpa, marcadores,
  espaçamento), interlinear da faixa, edição ARC/CVC e última
  posição, cor de cada painel, tema, letra do aplicativo, modo
  Simples/Estudo, fundo do Atlas, narração (velocidade/voz),
  música, ambientes salvos do Workspace, destaques, favoritos,
  notas e histórico.
- **Fora da regra, com motivo:** navegação e abas em geral, chip de
  área da busca universal, busca digitada e resultados, filtros de
  listagem e de livro/testamento, cartões/autores expandidos,
  seleção de versículo/palavra, rascunhos, zoom/centro do mapa,
  barra de música/narração aberta, modo de anotação ligado.
  Decisão de Genildo se quiser diferente: seleção de traduções do
  comparador e área hebraico/grego do Dicionário Strong ficaram de
  fora por seguirem o contexto.
- **Provas:** `npm run check` inteiro verde, com prova nova
  `scripts/check-persistencia.ts` (16 verificações: 10 fontes de
  subtítulo e migração, janela gravada/relida/mesclada, Modo
  Estudo, arranjo do Workspace, ajudante genérico, Aa na casca com
  cor própria e nome visível). Pacote inicial 364,71 → 366,95 kB
  (memória de janela e ajudante de opções na casca); Leitor
  163,57 kB preguiçoso. Sem prova visual nem no celular: arrastar,
  gaveta, tela cheia, folha no celular e reler ao reiniciar são
  conferência do olho de Genildo depois de publicar.

## Gaveta do Aa alinhada + tamanho do subtítulo — publicação aprovada (17 dez 2026)

Pedido de Genildo com print às 00:33 -03: popup de Leitura
encaixado como gaveta à direita com cartões de fonte desalinhados,
nomes cortados/vazando ("Confortável", "Mono espaçada"),
"Espace entre linhas" sobreposto ao botão + e nome da cor cortado;
acrescentar tamanho da fonte de subtítulos. Preparado localmente
sobre o conteúdo de `7f7af0f`; publicação aprovada por Genildo
às 00:35 -03. Os 4 SQL do lote 0003 seguem não rastreados e
intactos, fora desta publicação.

- **Causa:** as grades e os controles lado a lado respondiam à
  largura da **tela** (`min-[560px]:`), não à do painel. Na gaveta
  estreita (~430px) com tela larga, forçavam 5 colunas de fonte e
  dois controles por linha, espremendo cartões, rótulos e nomes.
- **Correção na causa:** o conteúdo do Aa virou contêiner
  (`@container`) e tudo responde à largura real do painel. Gaveta
  estreita e folha do celular: 3 colunas de fonte com nome inteiro
  quebrando dentro do cartão (sem `truncate`), toque ≥44px, sem
  rolagem horizontal; tamanho/espaçamento, cores e fundo/
  interruptores empilhados, rótulo nunca sobreposto e nome da cor
  selecionada inteiro. Janela larga (≥460px de painel): 5 colunas;
  controles lado a lado a partir de 560px de painel; tela cheia
  igual à janela larga. Vale para as duas grades (texto e
  subtítulo), amostras de cor e controles −/+.
- **Tamanho do subtítulo:** controle −/+ com valor visível em
  porcentagem da letra do texto, **70% a 150% em passos de 5**,
  padrão **95%** (= 17px com a letra padrão de 18px, o tamanho de
  sempre, sem salto; piso de 12px). Como é porcentagem, acompanha
  o tamanho da letra quando ele muda, mantendo a proporção
  escolhida. Salvo no aparelho nas prefs do Leitor, pela regra de
  persistência; aplicado na hora aos títulos entre versículos.
- **Escolhas salvas intactas:** fonte Moderna do texto,
  Confortável do subtítulo, espaçamento 1,7 e cores do print
  continuam valendo; quem nunca mexeu no tamanho novo nasce em 95%.
- **Arquivos:** `ReaderReadingSettings.tsx`,
  `readerDisplayPrefs.ts`, `ReaderVerseList.tsx`,
  `LeituraBiblicaModule.tsx`, `scripts/check-leitura-aa.ts` e esta
  seção. Prova do Aa com 27 verificações (grade por contêiner sem
  consulta de tela, faixa/passo/padrão do tamanho, escolhas do
  print preservadas, persistência relida). Sem prova visual nem no
  celular: gaveta, janela larga e folha são conferência do olho de
  Genildo depois de publicar.

## Seletor de cor preso à tela no celular — publicação aprovada (17 dez 2026)

Pedido de Genildo com print do celular às 00:49 -03: folha
"princípio na Bíblia" aberta, seletor de cor do painel estourando
a tela pela esquerda (título "Cor do painel · Marfim" cortado,
primeira coluna de balões fora da tela). Preparado localmente
sobre o conteúdo de `45f63cd` e publicação aprovada por Genildo
às 00:51 -03. Os 4 SQL do lote 0003 seguem não rastreados e
intactos, fora desta etapa, aguardando aprovação própria para
rodar.

- **Causa:** o balão ancorava com `absolute right-0` no botão da
  paleta. No celular o botão fica no meio do cabeçalho (expandir
  e fechar vêm depois), então o balão de 324px crescia para a
  esquerda a partir dali e saía da tela. A mesma causa valia para
  o menu de sincronização e a barra de modelos/ambientes do
  Workspace, também ancorados à direita do botão.
- **Correção na causa:** ajudante novo `src/dalet/ui/anchoredPopover.ts`
  — balão em portal no corpo da página, posição fixa calculada da
  âncora e presa às bordas da tela (margem de 8px), largura no
  máximo a da tela menos as margens, altura máxima com rolagem
  interna, reposicionando ao girar/redimensionar/rolar. Portal
  livra do corte (`overflow-hidden`) e de `transform` do painel;
  as variáveis de cor do painel são copiadas da âncora, então o
  balão continua na cor do painel dele. Grade de 3 colunas com
  nome inteiro sob cada amostra e toque ≥44px, como já era.
  Vale para todos os painéis da casca comum (ferramentas do
  Leitor, ficha da palavra, Descobrir, busca, concordância, menu,
  fichas dos módulos, Aa) e do Workspace, sem regredir gaveta
  estreita nem janela larga no computador.
- **Auditoria de balões por cima:** popup de referência já era
  preso à tela; Atlas no celular é folha de baixo para cima;
  música já tinha teto de largura. Avisos centrados (shell,
  Leitor, Workspace) ganharam teto `calc(100vw-16px)`. Fora, sem
  mesma causa: dicas da barra lateral web (só computador largo).
- **Escolhas salvas intactas:** cor Marfim deste painel e demais
  cores continuam valendo; nada de preferência foi tocado.
- **Arquivos:** `src/dalet/ui/anchoredPopover.ts` (novo),
  `PanelColorPicker.tsx`, `WorkspaceSyncControl.tsx`,
  `WorkspaceLayoutMenu.tsx`, avisos em `DaletShell.tsx`,
  `LeituraBiblicaModule.tsx` e `WorkspaceArea.tsx`,
  `scripts/check-cores-painel.ts` e esta seção. Prova de cores
  com 36 verificações (posição presa à tela em celular, tela
  estreita, gaveta, janela larga e âncora baixa; sem âncora solta
  nos três balões). Sem prova visual nem no celular: conferir o
  seletor no aparelho é do olho de Genildo depois de publicar.

## Acréscimos do Aa: cor do subtítulo, alinhamento, manuscritas e espaços — publicação aprovada (17 dez 2026)

Pedido de Genildo dentro das configurações do Aa/Leitura às
01:08 -03, preparado localmente sobre o conteúdo de `2cfe010` e
publicação aprovada por Genildo às 01:17 -03, com autorização
expressa às 01:18 -03 para mexer no código, rodar os testes e
publicar. Os 4 SQL do lote 0003 seguem não rastreados e intactos,
fora desta etapa, aguardando aprovação própria para rodar.

- **Cor do subtítulo:** amostras como a cor da fonte (Padrão do
  tema + 6 cores, variante clara no Escuro/Preto, contraste
  calculado ≥4,5:1 nos 4 fundos). Padrão é o vinho de cada tema,
  a cor de sempre, sem salto. Na leitura limpa o subtítulo segue
  a cor da fonte (uma cor só, aviso no Aa); ao desligar, a cor
  escolhida volta a valer.
- **Alinhamento do texto:** Esquerda (padrão de sempre),
  Centralizado e Direita. No centralizado a coluna de leitura
  alarga para quase toda a largura (`max-w-none`, margens de
  8–16px), como pedido; cartões do capítulo acompanham a
  coluna. Número do versículo continua à esquerda, toque na
  palavra, destaques, barrinha e faixa interlinear intactos nos
  três alinhamentos; subtítulo acompanha o alinhamento.
- **Fontes manuscritas do subtítulo:** 4 opções novas na grade
  (Manuscrita, Caligrafia, Caderno, Bilhete), total 14, prévia na
  própria fonte. São pilhas do aparelho com reserva `cursive`:
  nada novo para baixar, nada pesando no celular; o desenho exato
  depende das fontes do aparelho. Fontes atuais e escolha salva
  preservadas.
- **Espaço entre versículos:** −/+ de 0% a 300%, passo 25,
  padrão 100% = respiro de hoje (base de 4/6/12px conforme o
  espaço entre linhas, como sempre foi).
- **Espaço do subtítulo:** −/+ de 0% a 300%, passo 25, padrão
  100% = antes/depois de hoje (20px/8px; primeiro subtítulo 4px).
- Tudo aplicado na hora e salvo no aparelho; gaveta estreita e
  celular com controles empilhados pela largura do painel, nome
  inteiro, toque ≥44px, sem rolagem horizontal.
- **Arquivos:** `readerDisplayPrefs.ts`,
  `ReaderReadingSettings.tsx`, `ReaderVerseList.tsx`,
  `LeituraBiblicaModule.tsx`, `dalet-theme.css`,
  `scripts/check-leitura-aa.ts`, `scripts/check-persistencia.ts`
  e esta seção. Prova do Aa com 40
  verificações. Sem prova visual nem no celular.

## Alinhamento justificado no lugar do centralizado — publicação aprovada (17 dez 2026)

Pedido de Genildo às 01:37 -03: "Troque o alinhamento
centralizado por alinhamento justificado". Preparado
localmente sobre o conteúdo de `51dd745`; publicação
aprovada por Genildo às 01:38 -03.
Os 4 SQL do lote 0003 seguem não rastreados e intactos,
fora desta etapa, aguardando aprovação própria para rodar.
Fontes manuscritas não mexidas; o defeito delas segue
aguardando decisão dele.

- **Alinhamento do Aa:** Esquerda, Justificado e Direita;
  saiu o Centralizado. No Justificado o texto bíblico fica
  justificado dos dois lados e mantém a coluna larga
  ocupando quase toda a largura, margens mínimas
  (`max-w-none`, 8–16px), como era no Centralizado;
  cartões do capítulo acompanham a coluna.
- **Subtítulo:** no Justificado fica à esquerda, alinhado
  ao início do texto; nos demais acompanha o alinhamento.
  Número do versículo continua à esquerda; toque na
  palavra, destaques, barrinha e faixa interlinear intactos.
- **Migração sem perder a escolha:** quem tinha
  Centralizado salvo passa para Justificado ao abrir;
  Esquerda segue padrão sem salto. Persistência igual:
  mudou, ao reiniciar continua igual.
- **Rótulo:** "Justificado" inteiro numa linha no botão
  (`whitespace-nowrap`), toque ≥44px, gaveta estreita e
  celular sem rolagem horizontal.
- **Arquivos:** `readerDisplayPrefs.ts`,
  `ReaderReadingSettings.tsx`, `ReaderVerseList.tsx`,
  `LeituraBiblicaModule.tsx`, `scripts/check-leitura-aa.ts`
  e esta seção. Sem prova visual nem no celular.

## Piloto Persas em abas — Povos com texto completo (publicação aprovada por Genildo em 17 dez 2026 à 01:55 -03)

Escolhido por Genildo em 17 dez 2026 à 01:51 -03 e implementado
localmente na mesma madrugada, sobre o conteúdo de `7537f3f`;
publicação aprovada por ele em 17 dez 2026 à 01:55 -03 e enviada
nesta etapa, com deploy de produção manual na Vercel. Nenhum SQL
rodado. Os 4 SQL do lote 0003 do Henry seguem não
rastreados e intactos, fora desta etapa e separados dela; fontes
manuscritas não mexidas.

- **Texto:** artigo "PERSIANS", de W. St. Clair Tisdall
  (1859–1928), *The International Standard Bible Encyclopaedia*,
  edição de 1915, vol. IV, pp. 2335–2337 — exemplar impresso de
  1915 no Internet Archive colacionado com transcrições do mesmo
  texto; não é a republicação de 1939. Original em domínio
  público (1.828 palavras) × tradução nossa por IA, não revisada
  (1.886 palavras; 52 blocos dos dois lados). Afirmações datadas
  de 1915 mantidas sem suavizar, com aviso de fonte antiga no
  crédito. No aplicativo são **1.932 palavras** (abertura com
  verbete + sumário de 20 linhas + parágrafo de abertura, 23
  títulos, 22 parágrafos nas partes + tabela genealógica como
  parágrafo de linhas na seção da dinastia, assinatura como
  conclusão e fontes com as 2 legendas de ilustração declaradas,
  sem reproduzir imagem) = **11 min** de texto completo.
- **Tela nos dois lugares, fonte única:** abas "Resumo" × "Texto
  completo" pelo mesmo componente `PovoLeituraAbas` (core, em
  `components/`, porque Biblioteca e Civilizações são features e
  feature não importa feature; registro leve em
  `data/povosTextoCompleto.ts`, texto em chunk próprio
  `data/povos/persas.ts`, só baixando com a aba aberta e metadado
  presente). Na ficha do módulo, o Resumo são as 4 abas atuais
  intactas; na leitura da Biblioteca (só coleção povos), o Resumo
  é o corpo atual intacto, com capa e abertura acima das abas.
  Aba salva numa chave só (`dalet-povos-aba-v1`, padrão resumo,
  inválido volta a resumo), valendo nos dois lugares. Selo
  "Tradução por IA · não revisada" e crédito com obra/autor/ano
  uma vez só, no topo da aba completa; referências clicáveis no
  lugar, abrindo no Leitor pelos caminhos existentes. Os outros
  14 povos: aba visível com frase curta honesta, sem selo, sem
  crédito e sem promessa de data. Resultado amarrado ao povoId
  (trocar de povo não vaza texto), estados carregando, erro com
  "Tentar de novo" e sem texto; toque ≥44px, sem rolagem
  horizontal no celular (por construção; sem prova visual).
- **Catálogo e cobertura verdadeiros:** Persas com etiqueta
  "texto completo", selo diferenciado e busca achando "texto
  completo"; coleção Povos mostrando cobertura calculada
  "15 leituras · texto completo: 1 de 15"; ficha com
  "Resumo: 1 min · Texto completo: 11 min" (ou "ainda não há"
  nos outros 14); cartão do módulo marcando Persas e cabeçalho
  com cobertura calculada 1 de 15, sem número fixo. Botão "Ver
  ficha completa" da leitura de povo corrigido: abre o povo
  exato pelo destino existente `povo:<id>`.
- **Voz/imprimir/progresso:** a voz da Biblioteca lê a aba aberta
  (texto completo baixado, ou o estado honesto da tela; trocar de
  aba para a voz antiga). Imprimir imprime a aba aberta, com capa
  e abertura do Resumo acima. Progresso continua um só por item
  (a altura muda ao trocar de aba e a porcentagem recalcula na
  rolagem).
- **Arquivos criados:** `src/dalet/data/povosTextoCompleto.ts`,
  `src/dalet/data/povos/persas.ts`,
  `src/dalet/components/PovoLeituraAbas.tsx`. **Alterados:**
  `src/dalet/civilizations/CivilizationDossierPanel.tsx`,
  `src/dalet/civilizations/CivilizationWorkspaceView.tsx`,
  `src/dalet/biblioteca/BibliotecaLeituraView.tsx`,
  `src/dalet/biblioteca/BibliotecaColecaoView.tsx`,
  `src/dalet/biblioteca/bibliotecaCatalogo.ts`,
  `src/dalet/biblioteca/bibliotecaTipos.ts`,
  `src/dalet/modules/BibliotecaBiblicaModule.tsx`,
  `scripts/check-biblioteca.ts`, `scripts/check-persistencia.ts`
  e esta seção. Nenhuma exceção nova na baseline de fronteiras.
- **Provas e chunks:** `npm run check` inteiro verde (inclui
  fronteiras, biblioteca com 301 verificações e persistência com
  20). Build local: pacote inicial `index-*.js` com 367.131 bytes
  (gzip ≈111,7 kB), registro dos povos com 820 bytes e chunk de
  Persas com 12.810 bytes (gzip 5.749), fora do pacote inicial —
  o texto só aparece nesse chunk.
- **Limites:** sem prova visual em navegador nem no celular de
  Genildo; tradução por IA não revisada; fonte de 1915 com datas
  e juízos da época. Conferir no piloto, depois de publicar com
  aprovação dele: Persas nos dois lugares (Resumo intacto, Texto
  completo com selo/crédito/tabela/legendas), um povo sem texto
  (frase honesta), aba lembrada ao fechar e reabrir nos dois
  lugares, referência clicável abrindo no Leitor, voz na aba
  completa, cobertura 1 de 15 e "Ver ficha completa" caindo no
  povo exato.

## Correção do tempo no cabeçalho dos Povos — publicação aprovada (17 dez 2026)

Pedido de Genildo às 02:10 -03, a partir do defeito achado na
verificação visual do piloto Persas em 886 × 1920: dentro da
leitura, o cabeçalho continuava "1 min de leitura" com a aba
Texto completo aberta; os 11 min só apareciam na ficha antes de
abrir. Preparado localmente sobre o conteúdo publicado em
`0f3567c` e publicação aprovada por Genildo às 02:13 -03, sem
SQL. Os 4 SQL do lote
0003 do Henry seguem não rastreados e intactos, fora desta etapa
e separados dela; fontes manuscritas não mexidas.

- **Causa:** o cabeçalho da leitura lia sempre `item.minutos`, o
  tempo do Resumo, sem saber qual aba estava aberta; a capa do
  cabeçalho idem. A ficha do módulo Povos e Civilizações nem
  mostrava tempo.
- **Correção na causa, fonte única:** `minutosAbaPovo(povoId,
  aba, minutosResumo)` em `data/povosTextoCompleto.ts` — Resumo é
  o tempo da ficha nossa; Texto completo é o das palavras reais
  do metadado; povo ainda sem texto completo mantém o tempo do
  Resumo, junto do estado honesto. Sem número fixo: lote novo
  entra pelo metadado e o tempo acompanha sozinho.
  `minutosResumoPovo(povo)` calcula o tempo do Resumo dos campos
  da ficha e passou a ser a fonte única do catálogo da Biblioteca
  e da ficha do módulo, para os dois lugares nunca divergirem.
- **Dois lugares:** o componente `PovoLeituraAbas` recebe
  `minutosResumo` e avisa o tempo da aba aberta
  (`PovoTextoVisivel.minutos`). Na leitura da Biblioteca, linha
  do cabeçalho e capa seguem esse tempo; antes do primeiro aviso
  (abertura, troca de povo), o tempo deriva da aba salva na
  chave única `dalet-povos-aba-v1`, para abrir já certo com a
  aba lembrada, sem piscar o tempo do Resumo. Na ficha do módulo,
  o cabeçalho ganhou a linha "Leitura: X min de leitura"
  seguindo a mesma aba e a mesma derivação. Persas: Resumo
  1 min, Texto completo 11 min, nos dois lugares.
- **Outros lugares conferidos:** ficha do item na Biblioteca já
  mostrava os dois tempos ("Resumo: 1 min · Texto completo:
  11 min", ou "ainda não há") e ficou como estava; cartões de
  entrada (prateleira, coleção, continuar lendo) mostram o tempo
  do Resumo, que é a leitura de entrada, com a etiqueta "texto
  completo" e os dois tempos na ficha seguinte — sem aba aberta
  nesses lugares, não há tempo de aba para acompanhar.
- **Fora do escopo, só registrados sem corrigir:** lombadas
  cortadas à esquerda com letra do aplicativo em 115%, filtro
  "Planalto da Transjordânia" cortado à direita na prateleira
  Povos e mundos e tabela genealógica de Persas como linhas de
  texto com "|", legível mas sem desenho de tabela.
- **Arquivos:** `src/dalet/data/povosTextoCompleto.ts`,
  `src/dalet/components/PovoLeituraAbas.tsx`,
  `src/dalet/biblioteca/BibliotecaLeituraView.tsx`,
  `src/dalet/biblioteca/BibliotecaCapa.tsx` (tempo exibido
  opcional na capa), `src/dalet/biblioteca/bibliotecaCatalogo.ts`,
  `src/dalet/civilizations/CivilizationDossierPanel.tsx`,
  `scripts/check-biblioteca.ts` e esta seção.
- **Provas:** `npm run check` inteiro verde; biblioteca com 324
  verificações (23 novas: tempo por aba de Persas, os 14 povos
  sem texto mantendo o tempo do Resumo nas duas abas, tempo do
  Resumo dos campos e ligação do cabeçalho nos dois lugares).
  Sem prova visual nem no celular: conferir depois de publicar
  com aprovação dele, Persas nas duas abas nos dois lugares,
  Egípcios no estado honesto com o tempo do Resumo e abertura
  já na aba lembrada com o tempo certo.

## Povos lote 1 — Cananeus, Filisteus e Amorreus em texto completo (17 dez 2026, publicação aprovada às 06:29 -03)

Pedido de Genildo às 06:24 -03: lote 1 de Povos, vizinhos de
Israel, no padrão do piloto Persas. Preparado localmente sobre o
conteúdo publicado em `f2f8728`; publicação aprovada por Genildo
às 06:29 -03, sem SQL. Os 4 SQL do lote 0003 do Henry seguem
não rastreados e intactos, separados desta etapa; fontes
manuscritas e defeitos registrados fora do escopo não mexidos.

- **Cananeus:** "CANAAN, CANAANITES", A. H. Sayce (1845–1933),
  ISBE edição de 1915, vol. I, pp. 549–552, conferido no
  exemplar impresso de 1915 (Internet Archive) colacionado com
  transcrições do mesmo texto. Original 3.560 palavras, tradução
  integral nossa por IA 3.479, 40 blocos dos dois lados (1
  verbete, sumário de 17 linhas, 17 títulos, 19 parágrafos, 0
  tabelas, 1 legenda, 1 assinatura). Texto no app: 3.492
  palavras, Texto completo 19 min. Legenda "Foundation Sacrifice
  Found at Gezer", omitida nas transcrições, declarada em fontes
  sem imagem. "Palestina" do impresso mantida onde uma
  transcrição troca por "Israel".
- **Filisteus:** "PHILISTINES", C. R. Conder (1848–1910), ISBE
  1915, vol. IV, pp. 2376–2380, impresso colacionado com
  transcrições. Original 4.245 palavras, tradução 4.194, 44
  blocos (1 verbete, sumário de 21 linhas, 21 títulos, 19
  parágrafos, 0 tabelas, 1 legenda, 1 assinatura). Texto no
  app: 4.179 palavras, Texto completo 23 min. Tese datada do
  autor (filisteus semitas já na Filistia no tempo de Abraão,
  contra a teoria cretense) mantida sem suavizar e declarada no
  crédito. Artigo sem parágrafo de abertura separado: abertura
  é verbete + sumário, sem inverter a ordem do autor. Legenda
  "Carros filisteus" declarada em fontes sem imagem.
- **Amorreus:** "AMORITES", A. H. Sayce, ISBE 1915, vol. I.
  Original 1.659 palavras, tradução 1.565, blocos iguais dos
  dois lados (1 verbete, sumário de 5 linhas, 6 títulos, 11
  parágrafos, 0 tabelas, 0 legendas nas transcrições, 1
  assinatura). Texto no app: 1.641 palavras, Texto completo
  9 min. Ressalva: páginas do impresso não confirmadas e
  conferência contra o exemplar impresso não feita nesta etapa;
  tradução colacionando três transcrições do texto de 1915, com
  divergências registradas ("Palestina" × "Israel", gralhas).
  Crédito sem páginas, por não confirmadas.
- **Tela:** entram pela estrutura do piloto, um arquivo de texto,
  metadado e carregador preguiçoso por povo; abas Resumo × Texto
  completo nos dois lugares, tempo do cabeçalho seguindo a aba,
  cobertura calculada 4 de 15, outros 11 em estado honesto.
  Selo "Tradução por IA · não revisada", crédito com obra, autor
  e ano e aviso de fonte antiga, uma vez só por leitura.
- **Arquivos:** `src/dalet/data/povos/cananeus.ts`,
  `src/dalet/data/povos/filisteus.ts`,
  `src/dalet/data/povos/amorreus.ts` (novos),
  `src/dalet/data/povosTextoCompleto.ts` (metadados e
  carregadores), `src/dalet/components/PovoLeituraAbas.tsx`
  (comentário de cobertura), `scripts/check-biblioteca.ts` e
  esta seção. Traduções legíveis fora do repositório em
  `~/workspace/povos-piloto/` para conferência de Genildo.
- **Provas:** `npm run check` inteiro verde; biblioteca com 330
  verificações (cobertura 4 de 15, palavras e tempos por aba dos
  três novos, 11 sem texto em estado honesto). Chunks próprios
  fora do pacote inicial (367.131 bytes, igual ao piloto):
  cananeus 22.793, filisteus 27.040 e amorreus 10.690 bytes.
  Sem prova visual nem no celular.

## Correção do tempo no cartão de Povos — publicada (17 dez 2026)

Pedido de Genildo às 06:39 -03, a partir da verificação visual do
lote 1 em 886 × 1920: os cartões da prateleira Povos e mundos
mostravam "1 min de leitura" mesmo nos povos com texto completo
de 19/23/9/11 min; só a ficha esclarecia que 1 min é o resumo.
Preparado localmente sobre o conteúdo publicado em `50a1008` e
publicado com aprovação de Genildo às 06:48 -03, sem SQL. Os 4
SQL do lote 0003 do Henry seguem não rastreados e intactos,
separados desta etapa, aguardando aprovação própria; fontes
manuscritas não mexidas.

- **Causa:** a capa do cartão e os rótulos acessíveis liam sempre
  `item.minutos`, o tempo do Resumo, sem olhar o texto completo
  já registrado; o cartão do módulo Povos e Civilizações nem
  mostrava tempo, só o selo "Texto completo".
- **Correção, na causa e com fonte única:** novo
  `rotuloTemposPovo(povoId, minutosResumo)` no registro de Povos:
  com texto completo, "Resumo 1 min · Texto completo 19 min"
  (tempo das palavras reais do metadado); sem texto, "Resumo
  1 min", nomeado como resumo. Lote novo entra pelo metadado e o
  cartão acompanha sozinho, sem número fixo. Na Biblioteca,
  `rotuloTemposItem` na capa serve prateleira, coleção, busca e
  continuar lendo (capa, prévia e rótulo acessível); item que não
  é povo segue no tempo único de sempre, e a capa do cabeçalho
  da leitura continua no tempo da aba aberta. No módulo, o
  cartão ganhou a linha de tempos pela mesma função, com o
  Resumo calculado dos campos da ficha (`minutosResumoPovo`).
  Rótulo quebra em duas linhas no cartão estreito, sem cortar
  nem rolar para o lado; sem bastidor na tela.
- **Arquivos:** `src/dalet/data/povosTextoCompleto.ts`,
  `src/dalet/biblioteca/BibliotecaCapa.tsx`,
  `src/dalet/biblioteca/BibliotecaColecaoView.tsx`,
  `src/dalet/biblioteca/BibliotecaLerView.tsx`,
  `src/dalet/modules/BibliotecaBiblicaModule.tsx`,
  `src/dalet/civilizations/CivilizationWorkspaceView.tsx`,
  `scripts/check-biblioteca.ts` e esta seção.
- **Fora do escopo, só registrados sem corrigir:** mesma imagem
  genérica nos cartões de Povos, barra fixa cobrindo a primeira
  linha ao rolar, Voltar da ficha caindo no Início, lombadas
  cortadas à esquerda com letra em 115%, filtro da prateleira
  cortado à direita e tabela genealógica como linhas de texto.
- **Provas:** `npm run check` inteiro verde; biblioteca com 349
  verificações (19 novas: cartões dos 4 povos com texto mostrando
  Resumo e Texto completo 19/23/9/11 min, 11 sem texto só com o
  tempo do Resumo e ligação dos cartões à fonte única). Os 4 SQL
  do lote 0003 conferidos por hash antes e depois, intactos.
  Sem prova visual nem no celular.

## Povos lote 2 — Assírios e Babilônios em texto completo (17 dez 2026, publicação aprovada)

Pedido de Genildo às 07:47 -03: lote 2 de Povos, sem publicar.
Publicação aprovada por Genildo às 07:51 -03.
Fechamento sem Persas (já no piloto) e sem presumir Gregos ou
Romanos: impérios do norte e do leste restantes da auditoria.
Preparado localmente sobre o conteúdo publicado em `a41931e`,
sem SQL. Os 4 SQL do lote 0003 do Henry seguem não rastreados
e intactos, separados desta etapa; fontes manuscritas e
defeitos registrados fora do escopo não mexidos.

- **Assírios:** "ASSYRIA", A. H. Sayce (1845–1933), ISBE
  edição de 1915, vol. I, pp. 290–295, conferido no exemplar
  impresso de 1915 (Internet Archive) colacionado com
  transcrições do mesmo texto. Original 5.098 palavras,
  tradução integral nossa por IA 5.139, 49 blocos dos dois
  lados (1 verbete, sumário de 19 linhas, 19 títulos, 24
  parágrafos contando o de abertura, 0 tabelas, 3 legendas,
  1 assinatura). Texto no app: 5.262 palavras, Texto
  completo 29 min. As 3 legendas do impresso, omitidas nas
  transcrições, declaradas em fontes sem imagem, com a
  posição em que interrompem os parágrafos. "Palestina" do
  impresso mantida onde uma transcrição troca por "Israel".
  Datas e juízos de 1915 mantidos sem suavizar (queda de
  Nínive em 606 a.C., "cruéis e ferozes", "como os turcos
  otomanos", expedição alemã "atualmente" trabalhando).
- **Babilônios (Caldeus):** "CHALDEA; CHALDEANS", T. G.
  Pinches (1856–1934), ISBE 1915, vol. I, pp. 589–591,
  conferido no exemplar impresso de 1915 (Internet Archive,
  texto OCR integral, sem leitura visual das imagens das
  páginas) colacionado com transcrições do mesmo texto. É o
  artigo seguro; o "BABYLONIA" maior segue fora por autoria
  não confirmada. Original 1.965 palavras, tradução 1.909,
  34 blocos dos dois lados (1 verbete, sumário de 15 linhas,
  15 títulos, 16 parágrafos contando o de abertura e o bloco
  de remissões, 0 tabelas, 0 legendas, 1 assinatura; sem
  seção LITERATURA no artigo). Texto no app: 1.945 palavras,
  Texto completo 11 min. Datas e juízos de 1915 mantidos sem
  suavizar.
- **Tela:** entram pela estrutura do piloto, um arquivo de
  texto, metadado e carregador preguiçoso por povo; abas
  Resumo × Texto completo nos dois lugares, tempo do
  cabeçalho e do cartão seguindo as palavras reais, cobertura
  calculada 6 de 15, outros 9 em estado honesto. Selo
  "Tradução por IA · não revisada", crédito com obra, autor,
  ano e aviso de fonte antiga, uma vez só por leitura.
- **Arquivos:** `src/dalet/data/povos/assirios.ts`,
  `src/dalet/data/povos/babilonios.ts` (novos),
  `src/dalet/data/povosTextoCompleto.ts` (metadados e
  carregadores), `src/dalet/components/PovoLeituraAbas.tsx`
  (comentário de cobertura), `scripts/check-biblioteca.ts` e
  esta seção. Traduções legíveis fora do repositório em
  `~/workspace/povos-piloto/` para conferência de Genildo.
- **Provas:** `npm run check` inteiro verde; biblioteca com 353
  verificações (cobertura 6 de 15, palavras e tempos por aba e
  no cartão dos dois novos, 9 sem texto em estado honesto).
  Chunks próprios fora do pacote inicial (367.131 bytes, igual
  ao lote 1): assirios 34.180 e babilonios 13.286 bytes. Os 4
  SQL do lote 0003 conferidos por hash antes e depois,
  intactos. Sem prova visual nem no celular.

## Capa dos Assírios — lamassu de Khorsabad (17 dez 2026, publicação aprovada às 11:39 -03)

Escolha de Genildo em 17 dez 2026 às 11:37 -03; publicação
aprovada por ele às 11:39 -03. Preparado sobre o conteúdo
publicado em `592743c`, sem SQL. Separado do lote 0003 do
Henry (os 4 SQL seguem não rastreados e intactos, conferidos
por hash antes e depois) e das fontes manuscritas do
subtítulo, não mexidas.

- **Problema:** na Biblioteca, a capa de cada povo vinha da
  macrorregião; Assírios caíam na arte de `mesopotamia_iran`,
  a Porta de Ishtar, babilônica (Nabucodonosor II, c. 575
  a.C.), que combina com Babilônios, não com Assírios.
- **Troca preparada, só Assírios:** lamassu (touro alado de
  cabeça humana) do palácio de Sargão II em Khorsabad
  (Dur-Sharrukin), hoje no Louvre. Foto de Luidger (2005),
  Wikimedia Commons, conferida de novo na fonte em 17 dez
  2026: original 1200 × 900, licença CC BY-SA 3.0 (crédito,
  link da licença na fonte registrada e indicação de
  mudanças; adaptação sob a mesma licença). Fonte:
  https://commons.wikimedia.org/wiki/File:Human-headed_winged_bull_Khorsabad_facing_-_Louvre_01a.jpg
- **Crédito exibido, uma vez só:** "Lamassu do palácio de
  Sargão II em Khorsabad (Dur-Sharrukin), hoje no Louvre —
  foto de Luidger (2005), recortada e reduzida para a capa.
  CC BY-SA 3.0, via Wikimedia Commons." Sem bastidor na tela;
  a licença não é acrescentada de novo por nenhuma tela
  (prova que já existia cobre a arte nova).
- **Arquivo leve:** `public/biblioteca/capas/povos-assirios.jpg`,
  400 × 600 (padrão das outras capas), 67.282 bytes, recorte
  do lado direito da foto (cabeça, asa e corpo do lamassu;
  fora a figura da esquerda), servido como arquivo estático
  igual às demais capas. Babilônios mantêm a Porta de Ishtar
  (`povos-mesopotamia.jpg`, sem mudança).
- **Código:** arte nova `povos-assirios` e chave
  `povos:assirios` em `src/dalet/biblioteca/bibliotecaCapas.ts`
  (acervo de 32 para 33 artes); exceção explícita
  `chaveArtePovo` em `src/dalet/biblioteca/bibliotecaCatalogo.ts`
  (Assírios usam a arte própria, os outros povos seguem na
  macrorregião); 5 provas novas em `scripts/check-biblioteca.ts`
  (lamassu com crédito de Luidger e CC BY-SA 3.0, arquivo
  presente e abaixo de 100 KB, Babilônios com Ishtar, Persas
  sem mudança).
- **Caminho de publicação do binário, quando Genildo
  aprovar:** o conector GitHub só envia texto UTF-8, então o
  JPG aprovado vai pela interface web do GitHub, no mesmo
  caminho `public/biblioteca/capas/povos-assirios.jpg`, junto
  com os arquivos de texto desta etapa; só depois o deploy
  aprovado. Sem o binário, a capa nova não aparece (a imagem
  some e fica o fundo do tema) — por isso texto e JPG sobem
  juntos, nunca o texto sozinho.
- **Outras capas repetidas, só registradas, sem mexer:**
  Persas seguem com a Porta de Ishtar da macrorregião;
  Gregos e Romanos dividem o Coliseu; os 9 povos do Levante
  (Cananeus, Filisteus, Amorreus, Hititas, Moabitas,
  Amonitas, Edomitas, Midianitas e Fenícios) dividem a
  Jerusalém de David Roberts. Fora da Biblioteca, os cartões
  e a ficha do módulo Povos seguem com a imagem genérica
  compartilhada de Mesopotâmia para Assírios e Babilônios,
  como já registrado; esta etapa troca só a capa da
  Biblioteca.
- **Provas:** `npm run check` inteiro verde; biblioteca com
  359 verificações. Sem prova visual em navegador nem no
  celular de Genildo: conferir depois de publicar, se ele
  aprovar (capa de Assírios com o lamassu, Babilônios com
  Ishtar, crédito uma vez só na leitura).

## Crédito da capa uma vez só na leitura (17 dez 2026, publicação aprovada às 12:17 -03)

Preparação aprovada por Genildo em 17 dez 2026 às 12:14 -03;
publicação aprovada às 12:17 -03. Separado do lote 0003 do Henry (seção própria
acima, LOCAL aguardando aprovação para rodar; os 4 SQL seguem
não rastreados e intactos, conferidos por hash antes e depois)
e dos outros defeitos registrados (filtro cortado etc.), não
mexidos.

- **Defeito:** na verificação visual da capa dos Assírios em
  886 × 1920, o crédito da capa apareceu duas vezes idênticas
  na leitura: abaixo de "Resumo nosso" no cabeçalho e de novo
  no rodapé, após "Ver ficha completa". Na ficha anterior ele
  aparece uma vez. Valia para qualquer leitura com capa, não
  só Assírios.
- **Causa:** `BibliotecaLeituraView.tsx` desenhava
  `Capa: {creditoCompleto(arte)}` no cabeçalho e repetia o
  mesmo crédito no rodapé, junto do selo.
- **Correção mínima:** fica o crédito do cabeçalho, junto da
  capa (mesmo padrão da ficha); o rodapé passa a repetir só
  o selo da leitura. Texto do crédito sem mudança; crédito
  da ficha sem mudança; nenhum conteúdo ou capa mexidos.
- **Arquivos da etapa:** `src/dalet/biblioteca/BibliotecaLeituraView.tsx`,
  `scripts/check-biblioteca.ts` (prova nova: crédito da capa
  uma vez só na leitura) e esta seção do `CONTINUIDADE.md`.
- **Provas:** `npm run check` inteiro verde; biblioteca com
  360 verificações. Sem prova visual
  em navegador nem no celular de Genildo: conferir depois de
  publicar (Assírios com crédito uma vez só na leitura, ficha
  igual, Babilônios com Ishtar).

## Povos lote 3 — Egípcios em texto completo (17 dez 2026, publicação aprovada)

Preparação aprovada por Genildo em 17 dez 2026 às 12:27 -03;
publicação aprovada por ele em 17 dez 2026 às 12:33 -03. Separado do lote 0003 do Henry (seção própria
acima, LOCAL aguardando aprovação para rodar; os 4 SQL seguem
não rastreados e intactos, conferidos por hash antes e
depois), das capas, do filtro cortado e das fontes
manuscritas, não mexidos.

- **Fonte:** W. M. Flinders Petrie (1853–1942), artigo
  "EGYPT", *The International Standard Bible Encyclopaedia*,
  edição de 1915, vol. II (*Clement—Heresh*), pp. 906–915,
  exemplar impresso de 1915 no Internet Archive colacionado
  com transcrição do mesmo texto; não é a republicação de
  1939 nem a edição revisada de 1979–1995. Autor morto em
  1942, antes de 1955. Tradução integral nossa por IA, não
  revisada, com selo; crédito e aviso de fonte antiga uma
  vez só. Teses datadas mantidas sem suavizar (raças
  pré-históricas, cronologia longa, Êxodo por volta de
  1220 a.C., juízos de época).
- **Contagens por script:** original 10.956 palavras ×
  tradução 10.992; 165 blocos dos dois lados (verbete e
  sumário de 53 linhas, abertura, 53 títulos, 109
  parágrafos, nenhuma tabela, nenhuma legenda de
  ilustração achada, assinatura). Texto do aplicativo
  10.981 palavras, **Texto completo 61 min** (a auditoria
  estimava cerca de 8.500 palavras; a contagem real é
  maior). Dúvidas e gralhas das transcrições registradas na
  nota final de `~/workspace/povos-piloto/egipcios-completo.md`,
  fora do repositório.
- **Tela:** entra pela estrutura do piloto, um arquivo de
  texto, metadado e carregador preguiçoso; abas Resumo ×
  Texto completo nos dois lugares, tempo do cabeçalho e do
  cartão pelas palavras reais, cobertura calculada **7 de
  15**, outros 8 em estado honesto.
- **Arquivos:** `src/dalet/data/povos/egipcios.ts` (novo,
  chunk próprio fora do pacote inicial),
  `src/dalet/data/povosTextoCompleto.ts` (metadado e
  carregador), `src/dalet/components/PovoLeituraAbas.tsx`
  (comentário de cobertura), `scripts/check-biblioteca.ts`
  e esta seção.
- **Provas:** `npm run check` inteiro verde; biblioteca com
  362 verificações (cobertura 7 de 15, palavras e tempos de
  Egípcios, 8 sem texto em estado honesto). Chunk próprio
  de Egípcios com 68.145 bytes fora do pacote inicial
  (367.131 bytes, igual ao anterior). Sem prova visual nem no celular de Genildo:
  conferir depois de publicar (Egípcios nas
  duas abas e nos dois lugares, 61 min, selo e crédito uma
  vez só).

## Povos lote 4 — Hititas em texto completo (17 dez 2026, publicação aprovada)

Preparação aprovada por Genildo em 17 dez 2026 às 12:42 -03;
**publicação aprovada por Genildo em 17 dez 2026 às
12:51 -03**. Separado do
lote 0003 do Henry (seção própria acima, LOCAL aguardando
aprovação para rodar; os 4 SQL seguem não rastreados e
intactos, conferidos por hash antes e depois), das capas, do
filtro cortado, das fontes manuscritas, de Gregos e de
Romanos, não mexidos.

- **Fonte:** C. R. Conder (1848–1910), artigo "HITTITES",
  *The International Standard Bible Encyclopaedia*, edição de
  1915, vol. III (*Heresy—Naarah*), pp. 1395–1402, exemplar
  impresso de 1915 no Internet Archive com as páginas lidas
  (verbete e sumário na p. 1395, tabela de contemporâneos na
  p. 1397, legenda na p. 1401, assinatura na p. 1402) e
  colacionado com transcrições do mesmo texto; não é a
  republicação de 1939 nem a edição revisada de 1979–1995.
  Autor morto em 1910, antes de 1955. Tradução integral
  nossa por IA, não revisada, com selo; crédito e aviso de
  fonte antiga uma vez só. Artigo muito datado, anterior à
  decifração plena do hitita: tese mongólica do autor,
  cronologia longa e juízos de época mantidos sem suavizar e
  declarados no crédito.
- **Contagens por script:** original 6.418 palavras (6.222
  dos blocos + tabela cronológica e legenda, omitidas nas
  transcrições e transcritas do impresso) × tradução 6.372;
  101 blocos dos dois lados (verbete e sumário de 34 linhas,
  34 títulos, 32 parágrafos incluindo a tabela como linhas
  na seção da cronologia e a remissão final, 1 legenda de
  ilustração declarada nas fontes sem imagem, assinatura).
  Texto do aplicativo 6.475 palavras, **Texto completo
  36 min**. Gralhas das transcrições corrigidas pelo
  impresso e o truncado "or to Gr;" mantido, registrados na
  nota final de `~/workspace/povos-piloto/hititas-completo.md`,
  fora do repositório.
- **Tela:** entra pela estrutura do piloto, um arquivo de
  texto, metadado e carregador preguiçoso; abas Resumo ×
  Texto completo nos dois lugares, tempo do cabeçalho e do
  cartão pelas palavras reais, cobertura calculada **8 de
  15**, outros 7 em estado honesto.
- **Arquivos:** `src/dalet/data/povos/hititas.ts` (novo,
  chunk próprio fora do pacote inicial),
  `src/dalet/data/povosTextoCompleto.ts` (metadado e
  carregador), `src/dalet/components/PovoLeituraAbas.tsx`
  (comentário de cobertura), `scripts/check-biblioteca.ts`
  e esta seção.
- **Provas:** `npm run check` inteiro verde; biblioteca com
  364 verificações (cobertura 8 de 15, palavras e tempos de
  Hititas, 7 sem texto em estado honesto). Chunk próprio de
  Hititas com 40.962 bytes fora do pacote inicial
  (367.131 bytes, igual ao anterior). Sem prova visual
  nem no celular de Genildo: conferir depois de publicar
  (Hititas nas duas abas e nos dois lugares,
  36 min, selo e crédito uma vez só).

## Povos lote 5 — Fenícios em texto completo (17 dez 2026, publicação aprovada às 13:06 -03)

Preparação aprovada por Genildo em 17 dez 2026 às 13:02 -03 e
publicação aprovada por ele em 17 dez 2026 às 13:06 -03.
Separado do lote 0003 do Henry (seção própria acima,
LOCAL aguardando aprovação para rodar; os 4 SQL seguem não
rastreados e intactos, conferidos por hash antes e depois),
das capas, do filtro cortado e das fontes manuscritas, não
mexidos.

- **Fonte:** Harvey Porter (1844/45–1923), artigo
  "PHOENICIA; PHOENICIANS", *The International Standard Bible
  Encyclopaedia*, edição de 1915, vol. IV (*Naarah—Socho*),
  pp. 2386–2391, exemplar impresso de 1915 no Internet
  Archive (verbete e sumário na p. 2386, assinatura impressa
  "H. Porter" na p. 2391) colacionado com transcrições do
  mesmo texto; não é a republicação de 1939 nem a edição
  revisada de 1979–1995. Autor morto em 1923, antes de 1955;
  a expansão "H. Porter = Harvey Porter" é identificação
  indireta forte, sem leitura da lista de colaboradores da
  própria ISBE. Só o artigo principal: os verbetes separados
  TYRE e SIDON ficam como decisão futura. Tradução integral
  nossa por IA, não revisada, com selo; crédito e aviso de
  fonte antiga uma vez só. Teses e juízos datados mantidos
  sem suavizar.
- **Contagens por script:** original 7.045 palavras ×
  tradução 6.845 (a auditoria estimava cerca de 5.200; a
  contagem real é maior); 55 blocos dos dois lados (abertura
  com verbete e sumário de 9 linhas, 13 títulos, 40
  parágrafos incluindo remissões curtas, assinatura).
  Nenhuma legenda de ilustração achada no impresso nem nas
  transcrições, declarado nas fontes. Texto do aplicativo
  6.900 palavras, **Texto completo 38 min**. Gralhas das
  transcrições corrigidas pelo sentido e registradas na nota
  final de `~/workspace/povos-piloto/fenicios-completo.md`,
  fora do repositório.
- **Tela:** entra pela estrutura do piloto, um arquivo de
  texto, metadado e carregador preguiçoso; abas Resumo ×
  Texto completo nos dois lugares, tempo do cabeçalho e do
  cartão pelas palavras reais, cobertura calculada **9 de
  15**, outros 6 em estado honesto.
- **Arquivos:** `src/dalet/data/povos/fenicios.ts` (novo,
  chunk próprio fora do pacote inicial),
  `src/dalet/data/povosTextoCompleto.ts` (metadado e
  carregador), `src/dalet/components/PovoLeituraAbas.tsx`
  (comentário de cobertura), `scripts/check-biblioteca.ts`
  e esta seção.
- **Provas:** `npm run check` inteiro verde; biblioteca com
  366 verificações (cobertura 9 de 15, palavras e tempos de
  Fenícios, 6 sem texto em estado honesto). Sem prova visual
  nem no celular de Genildo: conferir depois de publicar, se
  ele aprovar (Fenícios nas duas abas e nos dois lugares,
  38 min, selo e crédito uma vez só).

## Povos lote 6 — Moabitas e Edomitas em texto completo (17 dez 2026, publicação aprovada às 13:45 -03)

Preparação aprovada por Genildo em 17 dez 2026 às 13:41 -03 e
publicação aprovada por ele em 17 dez 2026 às 13:45 -03.
Separado do lote 0003 do
Henry (seção própria acima, LOCAL aguardando aprovação para
rodar; os 4 SQL seguem não rastreados e intactos, conferidos
por hash antes e depois), das capas, da faixa de seções
cortada e das fontes manuscritas, não mexidos.

- **Fontes:** Moabitas — Harvey Porter (1844/45–1923),
  artigo "MOAB, MOABITES", *The International Standard Bible
  Encyclopaedia*, edição de 1915, vol. III (*Heresy—Naarah*),
  pp. 2069–2071, assinatura impressa "H. Porter" na p. 2071;
  a expansão do nome é identificação indireta forte, sem
  leitura da lista de colaboradores da própria ISBE.
  Edomitas — William Ewing (1857–1932), artigo
  "EDOM, EDOMITES", mesma obra, vol. II (*Clement—Heresh*),
  pp. 899–900, assinatura impressa "W. EWING" na p. 900.
  Exemplares impressos de 1915 no Internet Archive
  colacionados com transcrições do mesmo texto; conferência
  pelo OCR dos exemplares, sem leitura visual das páginas;
  não é a republicação de 1939 nem a edição revisada de
  1979–1995. Autores mortos antes de 1955. Tradução integral
  nossa por IA, não revisada, com selo; crédito e aviso de
  fonte antiga uma vez só em cada um. Teses e juízos datados
  mantidos sem suavizar.
- **Contagens por script:** Moabitas original 1.946 palavras
  × tradução 1.889; 15 blocos dos dois lados (verbete sem
  sumário, 5 títulos contando BIBLIOGRAFIA, 6 parágrafos,
  1 legenda de ilustração da p. 2070 declarada nas fontes
  sem imagem, remissão solta, assinatura); texto do
  aplicativo 1.890 palavras, **Texto completo 11 min**.
  Edomitas original 1.403 palavras (acima da estimativa de
  950–1.100) × tradução 1.380; 14 blocos dos dois lados
  (verbete sem sumário nem bibliografia, 5 títulos, 7
  parágrafos, assinatura); nenhuma legenda achada, remissão
  à ilustração de DESERTO declarada nas fontes sem imagem;
  texto do aplicativo 1.445 palavras, **Texto completo
  8 min**. Divergências e gralhas registradas nas notas
  finais de `~/workspace/povos-piloto/moabitas-completo.md`
  e `edomitas-completo.md`, fora do repositório.
- **Tela:** entra pela estrutura do piloto, um arquivo de
  texto por povo, metadado e carregador preguiçoso; abas
  Resumo × Texto completo nos dois lugares, tempo do
  cabeçalho e do cartão pelas palavras reais, cobertura
  calculada **11 de 15**, outros 4 (Gregos, Romanos,
  Amonitas, Midianitas) em estado honesto.
- **Arquivos:** `src/dalet/data/povos/moabitas.ts` e
  `src/dalet/data/povos/edomitas.ts` (novos, chunks próprios
  fora do pacote inicial), `src/dalet/data/povosTextoCompleto.ts`
  (metadados e carregadores),
  `src/dalet/components/PovoLeituraAbas.tsx` (comentário de
  cobertura), `scripts/check-biblioteca.ts` e esta seção.
- **Provas:** `npm run check` inteiro verde; biblioteca com
  370 verificações (cobertura 11 de 15, palavras e tempos de
  Moabitas e Edomitas, 4 sem texto em estado honesto).
  Chunks próprios de Moabitas com 11.662 bytes e de
  Edomitas com 9.010 bytes fora do pacote inicial
  (367.131 bytes, igual ao anterior). Sem prova visual
  nem no celular de Genildo: conferir depois de publicar
  (Moabitas e Edomitas nas duas abas e nos dois lugares,
  11 e 8 min, selo e crédito uma vez só).

## Povos lote 7 — Amonitas e Midianitas em texto completo, versões maiores (17 dez 2026, publicação aprovada às 14:04 -03)

Preparação com as versões maiores aprovada por Genildo em
17 dez 2026 às 13:58 -03 e publicação aprovada por ele
em 17 dez 2026 às 14:04 -03. Separado do lote
0003 do Henry (seção própria acima, LOCAL aguardando
aprovação para rodar; os 4 SQL seguem não rastreados e
intactos, conferidos por hash antes e depois), das capas,
da linha itálica repetida e das fontes manuscritas, não
mexidos.

- **Fontes:** Amonitas — W. Max Müller (1862–1919, dados
  bíblicos, assinatura "W. M. M.", p. 524) e Kaufmann
  Kohler (1843–1926, literatura rabínica, assinatura "K.",
  p. 525), artigo "AMMON, AMMONITES", *The Jewish
  Encyclopedia*, edição original de 1901–1906, vol. I,
  1901, pp. 523–525. Midianitas — Arthur Thomas Chapman
  (1840–1913, assinatura "A. T. CHAPMAN", p. 366), artigo
  "MIDIAN, MIDIANITES", *A Dictionary of the Bible*,
  editado por James Hastings, primeira edição de
  1898–1904, vol. III, pp. 365–366 (exemplar com folha de
  rosto de 1908 e copyright de 1900). Exemplares impressos
  digitalizados no Internet Archive colacionados com
  transcrições dos mesmos textos; conferência pelo OCR,
  sem leitura visual das páginas. Autores mortos antes de
  1955. Tradução integral nossa por IA, não revisada, com
  selo; crédito com a obra certa de cada um e aviso de
  fonte antiga uma vez só. Teses e juízos datados mantidos
  sem suavizar, inclusive o tom analítico/crítico de
  Chapman (JE/P, Sinai a leste da Arabá).
- **Contagens por script:** Amonitas original 1.860
  palavras (acima da estimativa de 1.350–1.600) × tradução
  1.817; 20 blocos dos dois lados (verbete, 5 títulos,
  11 parágrafos, 1 legenda de ilustração da p. 525
  declarada nas fontes sem imagem, 2 assinaturas); texto
  do aplicativo 1.795 palavras, **Texto completo 10 min**.
  Midianitas original 2.040 palavras (acima da estimativa
  de 1.600–1.900, referências sobrescritas expandidas) ×
  tradução 1.997; 21 blocos dos dois lados, um só título
  interno e parte anterior sem título inventado; nenhuma
  legenda nem bibliografia própria; texto do aplicativo
  2.061 palavras, **Texto completo 11 min**. Dúvidas
  registradas nas notas finais de
  `~/workspace/povos-piloto/amonitas-completo.md` e
  `midianitas-completo.md`, fora do repositório ("Esdras
  21:20" mantido como impresso; referências de Josefo e
  Filo reconstruídas de OCR).
- **Tela:** entra pela estrutura do piloto, um arquivo de
  texto por povo, metadado e carregador preguiçoso; abas
  Resumo × Texto completo nos dois lugares, tempo do
  cabeçalho e do cartão pelas palavras reais, cobertura
  calculada **13 de 15**, outros 2 (Gregos, Romanos) em
  estado honesto.
- **Arquivos:** `src/dalet/data/povos/amonitas.ts` e
  `src/dalet/data/povos/midianitas.ts` (novos, chunks
  próprios fora do pacote inicial),
  `src/dalet/data/povosTextoCompleto.ts` (metadados e
  carregadores), `src/dalet/components/PovoLeituraAbas.tsx`
  (comentário de cobertura), `scripts/check-biblioteca.ts`
  e esta seção.
- **Provas:** `npm run check` inteiro verde; biblioteca com
  374 verificações (cobertura 13 de 15, palavras e tempos
  de Amonitas e Midianitas, 2 sem texto em estado
  honesto). Chunks próprios de Amonitas com 11.692 bytes e
  de Midianitas com 12.908 bytes fora do pacote inicial
  (367.131 bytes, igual ao anterior). Sem prova visual
  nem no celular de Genildo: conferir depois de publicar,
  se ele aprovar (Amonitas e Midianitas nas duas abas e
  nos dois lugares, 10 e 11 min, selo e crédito uma vez
  só).

## Correção da linha de fonte de Povos (17 dez 2026, publicação aprovada às 14:22 -03)

Preparação aprovada por Genildo em 17 dez 2026 às 14:14 -03 e
publicação aprovada por ele às 14:22 -03. Separado do lote
0003 do Henry (seção própria acima,
LOCAL aguardando aprovação para rodar; os 4 SQL seguem não
rastreados e intactos, conferidos por hash antes e depois),
das capas, do selo TEXTO COMPLETO no Resumo e das fontes
manuscritas, não mexidos.

- **Defeito:** a linha itálica de procedência dizia "Resumo
  nosso · texto completo: tradução por IA de fonte de 1915,
  não revisada" para todos os povos com texto completo,
  inclusive Amonitas (Müller e Kohler, *The Jewish
  Encyclopedia*, vol. I, 1901, pp. 523–525) e Midianitas
  (A. T. Chapman, *A Dictionary of the Bible* de Hastings,
  vol. III, 1898–1904, pp. 365–366), porque o ano estava fixo
  no catálogo da Biblioteca. A mesma linha repetia no topo e
  no rodapé da leitura.
- **Correção na causa:** o metadado de cada povo ganhou
  `anoFonte` (1915 nos 11 da ISBE, 1901 em Amonitas,
  1898–1904 em Midianitas) e a linha sai da fonte única
  `linhaFontePovo` em `povosTextoCompleto.ts`; o catálogo lê
  a linha do metadado, sem ano fixo. Gregos e Romanos, quando
  entrarem, ganham a linha certa só de declarar o ano da obra
  deles; hoje, sem metadado, seguem em estado honesto, sem
  linha de tradução. Como ficou: Amonitas "fonte de 1901",
  Midianitas "fonte de 1898–1904", Persas e os outros 10 da
  ISBE seguem "fonte de 1915".
- **Onde a linha fica e onde não fica:** fica uma vez só na
  ficha do povo na coleção da Biblioteca, uma vez só no topo
  da leitura (junto da abertura, antes das abas Resumo ×
  Texto completo) e no resultado da busca, que herda a mesma
  linha do catálogo. Sai do rodapé da leitura de Povos (nas
  outras coleções o rodapé mantém o selo, como estava). Não
  aparece no cartão da prateleira, no cartão nem na ficha do
  módulo Povos e Civilizações, nem dentro das abas — lá ficam
  só o selo "Tradução por IA · não revisada" e o crédito com
  obra, autor, ano e aviso de fonte antiga, uma vez só no
  topo da aba Texto completo, sem perda.
- **Sem mudança:** textos traduzidos, tempos de leitura,
  cobertura 13 de 15 e estado honesto de Gregos e Romanos.
- **Arquivos:** `src/dalet/data/povosTextoCompleto.ts`
  (`anoFonte` nos 13 metadados e `linhaFontePovo`),
  `src/dalet/biblioteca/bibliotecaCatalogo.ts` (linha pelo
  metadado), `src/dalet/biblioteca/BibliotecaLeituraView.tsx`
  (rodapé sem repetir a linha nos Povos),
  `scripts/check-biblioteca.ts` (provas novas) e esta seção.
- **Provas:** `npm run check` inteiro verde; biblioteca com
  401 verificações (eram 374; +27 desta correção: linha exata
  de Amonitas, Midianitas e Persas, linha e crédito com o
  ano da obra nos 13, nenhum povo fora da ISBE com 1915 na
  linha nem no crédito, povo sem texto sem linha, catálogo
  sem ano fixo, leitura e ficha com a linha uma vez só,
  busca herdando a linha e módulo/abas sem linha duplicada).
  Sem prova visual nem no celular de Genildo: conferir
  depois de publicar (Amonitas e Midianitas com o ano certo
  e a linha uma vez só, nos dois lugares).

## Povos lote 8 — Gregos em texto completo, três artigos (17 dez 2026, publicação aprovada às 14:41 -03)

Preparação aprovada por Genildo em 17 dez 2026 às 14:37 -03 e
publicação aprovada por ele em 17 dez 2026 às 14:41 -03.
Separado do lote 0003 do Henry (seção própria acima, LOCAL
aguardando aprovação para rodar; os 4 SQL seguem não
rastreados e intactos, conferidos por hash antes e depois),
das capas, do selo TEXTO COMPLETO no Resumo e das fontes
manuscritas, não mexidos.

- **Fonte:** William Arthur Heidel (1868–1941), três artigos
  em *The International Standard Bible Encyclopaedia*, edição
  de 1915, vol. II, numa leitura só, na ordem: "GRECIANS;
  GREEKS" (pp. 1294–1295), "GREECE; GRAECIA" (pp. 1295–1297)
  e "HELLENISM; HELLENIST" (pp. 1371–1373), cada artigo com
  título e páginas declarados na abertura, no título da parte
  e no crédito, sem fundir nem resumir, e a assinatura do
  autor fechando cada artigo. Exemplar impresso digitalizado
  no Internet Archive colacionado com transcrições do mesmo
  texto; conferência pelo OCR, sem leitura visual das
  páginas. Títulos, fronteiras e as três assinaturas
  confirmados no OCR; nenhuma legenda de ilustração nesses
  artigos. Tradução integral nossa por IA, não revisada, com
  selo; crédito e aviso de fonte antiga uma vez só;
  `anoFonte` 1915 no metadado. Teses e juízos datados
  mantidos sem suavizar.
- **Contagens por script:** original 6.441 palavras
  (Gregos 901, na estimativa de ~900; Grécia 2.374, acima da
  estimativa de 1.900–2.200; Helenismo 3.166, acima da
  estimativa de 2.100–2.500) × tradução 6.424 (876 + 2.433 +
  3.115); 42 blocos no original (3 títulos de artigo, 13
  títulos de seção, 23 parágrafos, 3 assinaturas) e, no
  aplicativo, abertura editorial + 15 partes (artigo 1
  inteiro, 7 seções do artigo 2, introdução e 6 seções do
  artigo 3) com 26 parágrafos incluindo as assinaturas;
  texto do aplicativo 6.502 palavras, **Texto completo
  36 min**. Dúvidas registradas na nota final de
  `~/workspace/povos-piloto/gregos-completo.md`, fora do
  repositório (3 Macabeus 3:3,8; chuva de 13,2 polegadas;
  remissão "GRÉCIA, RELIGIÃO DA"; grafia de Pegaseu).
- **Tela:** entra pela estrutura do piloto, um arquivo de
  texto por povo, metadado e carregador preguiçoso; abas
  Resumo × Texto completo nos dois lugares, Resumo é a ficha
  nossa intacta, tempo do cabeçalho e do cartão pelas
  palavras reais, cobertura calculada **14 de 15**, Romanos
  em estado honesto, sem selo, sem crédito e sem promessa.
- **Arquivos:** `src/dalet/data/povos/gregos.ts` (novo, chunk
  próprio fora do pacote inicial),
  `src/dalet/data/povosTextoCompleto.ts` (metadado com
  `anoFonte` 1915 e carregador),
  `src/dalet/components/PovoLeituraAbas.tsx` (comentário de
  cobertura), `scripts/check-biblioteca.ts` e esta seção.
- **Provas:** `npm run check` inteiro verde; biblioteca com
  403 verificações (cobertura 14 de 15, palavras e tempo de
  Gregos, Romanos sem texto). Sem prova visual nem no
  celular de Genildo: conferir depois de publicar, se ele
  aprovar (Gregos nas duas abas e nos dois lugares, 36 min,
  os três artigos na ordem, selo e crédito uma vez só).

## Povos lote 9 — Romanos em texto completo, artigo longo (17 dez 2026, publicação aprovada às 15:13 -03)

Preparação aprovada por Genildo em 17 dez 2026 às 14:56 -03
(Romanos longo) e publicação aprovada por ele em 17 dez 2026
às 15:13 -03, junto com o acréscimo Povos do mundo no painel
do Workspace (seção seguinte).
Separado do lote 0003 do Henry (seção própria acima, LOCAL
aguardando aprovação para rodar; os 4 SQL seguem não
rastreados e intactos, conferidos por hash antes e depois),
das capas (Gregos e Romanos dividem o Coliseu, registrado),
do selo TEXTO COMPLETO no Resumo e das fontes manuscritas,
não mexidos.

- **Fonte:** George Henry Allen (1876–1950), artigo "ROME"
  em *The International Standard Bible Encyclopaedia*, edição
  de 1915, vol. IV, pp. 2618–2623, assinatura impressa
  "George H. Allen". A data da morte consta só de catálogos
  (Stanford SearchWorks; Indiana University), sem obituário
  localizado; essa ressalva vai declarada na tela, no
  crédito, uma vez só. Título, sumário I–VI + LITERATURA,
  fronteiras e assinatura confirmados em transcrições do
  mesmo texto e na pesquisa de autores que conferiu o
  exemplar impresso digitalizado de 1915 (Internet
  Archive); nesta preparação o OCR do vol. IV buscado veio
  truncado na p. 2591, antes do artigo, sem leitura visual
  página a página. Nenhuma legenda de ilustração nas
  transcrições. Tradução integral nossa por IA, não
  revisada, com selo; crédito e aviso de fonte antiga uma
  vez só; `anoFonte` 1915 no metadado. Teses e juízos
  datados mantidos sem suavizar.
- **Contagens por script:** original 6.407 palavras (com
  verbete e sumário) × tradução 6.217; 73 blocos no
  original (verbete/sumário, 24 títulos, 48 parágrafos
  incluindo a assinatura) e 74 no aplicativo (abertura, 25
  títulos — os 24 do autor mais "Introdução:", editorial —
  e os mesmos 48 parágrafos); texto do aplicativo 6.285
  palavras, **Texto completo 35 min**. Dúvidas registradas
  na nota final de `~/workspace/povos-piloto/romanos-completo.md`,
  fora do repositório (Latin Christendom, gentes, lex
  Valeria, imperium, £9,000, Dião Cássio XIII, grafias da
  bibliografia).
- **Tela:** entra pela estrutura do piloto, um arquivo de
  texto por povo, metadado e carregador preguiçoso; abas
  Resumo × Texto completo nos dois lugares, Resumo é a ficha
  nossa intacta, tempo do cabeçalho e do cartão pelas
  palavras reais, cobertura calculada **15 de 15**, Povos
  fechado, nenhum povo em estado honesto.
- **Arquivos:** `src/dalet/data/povos/romanos.ts` (novo,
  chunk próprio de 42.179 bytes fora do pacote inicial de
  367.131 bytes, igual ao anterior),
  `src/dalet/data/povosTextoCompleto.ts` (metadado com
  `anoFonte` 1915, ressalva da data de morte no crédito, e
  carregador), `src/dalet/components/PovoLeituraAbas.tsx`
  (comentário de cobertura), `scripts/check-biblioteca.ts`
  e esta seção. Fora do repositório:
  `~/workspace/povos-piloto/romanos-completo.md` e
  `romanos-original.txt`.
- **Provas:** `npm run check` inteiro verde; biblioteca com
  405 verificações (cobertura 15 de 15, palavras e tempo de
  Romanos). Sem prova visual nem no celular de Genildo:
  conferir no aparelho dele (Romanos nas duas abas e nos
  dois lugares, 35 min, selo e crédito com a ressalva uma
  vez só).

## Povos do mundo no painel do Workspace (17 dez 2026, publicação aprovada às 15:13 -03)

Pedido de Genildo em 17 dez 2026 às 15:10 -03, a partir do print
do painel com Pesquisa Avançada aberta: acrescentar "Povos do
mundo" à lista suspensa de ferramentas do painel, associado ao
módulo do texto bíblico, antes de aprovar o lote 9 (Romanos).
Publicação aprovada por Genildo em 17 dez 2026 às 15:13 -03,
junto com o lote 9. Separado do lote 9 (seção própria acima;
arquivos do lote intactos, conferidos por hash antes e depois) e do lote 0003 do Henry (seção própria acima, LOCAL
aguardando aprovação para rodar; os 4 SQL seguem não rastreados
e intactos, conferidos por hash antes e depois), das capas, do
selo TEXTO COMPLETO no Resumo e das fontes manuscritas, não
mexidos.

- **Onde entrou:** grupo novo "História e povos" no seletor de
  ferramentas de cada painel (entre "Exegese e hermenêutica" e
  "Pesquisa bíblica"), item "Povos do mundo"
  (`catalogo:povos-do-mundo`), ferramenta do catálogo como as
  outras, com adaptador preguiçoso em chunk próprio
  (`PovosPanel`, 4.389 bytes; pacote inicial em 367,18 kB).
- **Mesma base, sem duplicar:** a lista sai de
  `BIBLICAL_CIVILIZATIONS` (os 15 povos) e a ficha aberta dentro
  do painel é a mesma `CivilizationDossierPanel` do módulo, com
  abas Resumo × Texto completo, selo de tradução por IA não
  revisada e crédito uma vez só. Cobertura mostrada pela fonte
  única (15 de 15 com o lote 9, publicado junto).
  Vista estreita de uma coluna, toque largo, sem rolagem
  horizontal; sem mapa nem cartões largos no painel.
- **Associação ao texto principal:** mesmo mecanismo das outras
  ferramentas — o painel acompanha o Principal (botão Principal
  do controle de sincronização), salvo escolha do usuário por
  independente/grupo, e recebe livro/capítulo do contexto. No
  topo, "Ligado a [referência]" destaca os povos ligados pela
  regra das referências já registradas na ficha de cada povo
  (`biblicalReferences`): mesmo capítulo primeiro (selo "Neste
  capítulo"), senão mesmo livro (selo "Neste livro"), com a
  referência e a nota que sustentam a ligação. Livro sem
  referência registrada de nenhum povo mostra estado honesto,
  sem associação fingida. Trocar o capítulo no Principal
  atualiza os destaques sem fechar a ficha em leitura;
  referência tocada na ficha volta ao texto principal pela
  política do painel. Códigos antigos de livro da base
  (`luk`, `act`, `1ki` etc.) são traduzidos para o catálogo dos
  66 livros só na ligação e no salto (`povosLigacao.ts`); a base
  não foi alterada. Limite honesto: a ligação usa só as
  3 referências registradas por povo, não uma concordância de
  menções — povo citado num capítulo sem referência registrada
  ali não aparece como ligado.
- **Persistência:** escolha da ferramenta e arranjo pelo arranjo
  salvo do Workspace (relido igual ao reiniciar, provado no
  check); aba Resumo × Texto completo na chave única dos Povos.
  Povo aberto é navegação da sessão, como nas outras
  ferramentas.
- **Arquivos do acréscimo:** `src/dalet/workspace/workspaceRegistro.ts`
  (grupo e item), `src/dalet/workspace/WorkspaceCatalogPanel.tsx`
  (adaptador preguiçoso), `src/dalet/workspace/panels/PovosPanel.tsx`
  (novo), `src/dalet/civilizations/PovosDoMundoPanelView.tsx`
  (novo, vista estreita), `src/dalet/civilizations/povosLigacao.ts`
  (novo, regra de ligação), `scripts/fronteiras-baseline.json`
  (uma aresta nova, no padrão dos outros adaptadores de painel),
  `scripts/check-persistencia.ts` (provas novas) e esta seção.
  Nenhum arquivo do lote 9 foi tocado.
- **Provas:** `npm run check` inteiro verde; persistência com
  24 verificações (eram 20; +4: item/grupo no seletor, arranjo
  com Povos relido igual, regra de ligação capítulo/livro/sem
  ligação com código antigo traduzido, mesma base e ficha sem
  cópia); fronteiras OK com 102 arestas de exceção. Sem prova
  visual nem no celular de Genildo: conferir no aparelho dele
  (Povos do mundo no seletor, ligado ao capítulo
  aberto, ficha nas duas abas dentro do painel estreito, sem
  rolagem horizontal, escolha mantida ao fechar e reabrir).

## Correção da apresentação de Povos — índice organizado (17 dez 2026, publicação aprovada às 15:29 -03)

Pedido de Genildo às 15:25 -03, a partir do print de Romanos na
Biblioteca: sumário desarrumado, fontes desproporcionais,
alinhamento deveria ser em forma de índice organizado; analisar
todos os povos e corrigir. Preparado localmente e publicação
aprovada por Genildo em 17 dez 2026 às 15:29 -03, só esta
correção, sem SQL. Separado do lote 0003 do Henry (seção própria
acima, LOCAL aguardando aprovação para rodar; os 4 SQL seguem
não rastreados e intactos, conferidos por hash antes e depois).

- **Causa:** o sumário do artigo vinha embutido na `abertura`
  como linhas soltas de um parágrafo só, no tamanho do corpo do
  texto (na Biblioteca, o tamanho do Aa), sem hierarquia nem
  recuo. Pior: o detector de referências lia "…Governadores
  Romanos\n2. Proselitismo Judaico" como a citação "Romanos 2",
  soltando "Romanos" em vermelho no meio da lista e quebrando a
  numeração ("2 . Proselitismo Judaico"). Todos os títulos de
  parte/seção tinham o mesmo tamanho (1,2em), e as tabelas em
  linhas com "|" iam como texto corrido.
- **Análise dos 15:** 10 com sumário do autor na abertura
  (Persas 20 itens, Cananeus 17, Filisteus 21, Amorreus 5,
  Assírios 19, Babilônios 15, Egípcios 53, Hititas 34,
  Fenícios 9, Romanos 20 — contando o verbete à parte);
  5 sem sumário, só partes (Moabitas, Edomitas, Amonitas,
  Gregos, Midianitas). Tabelas com "|": genealogia de Persas e
  contemporâneos dos reis hititas. Midianitas tem uma parte
  titulada só (a outra tem título vazio, que desenhava título
  em branco). Ressalva da data de Allen repetida no crédito e
  em Fontes (Romanos).
- **Correção na fonte única** (`PovoLeituraAbas`, os três
  lugares: Biblioteca, módulo Povos e painel do Workspace),
  com a regra pura em `src/dalet/data/povoApresentacao.ts`
  (novo): verbete separado; índice organizado no início da
  leitura completa — itens do sumário do autor palavra por
  palavra quando ele existe, senão os títulos das partes —
  com hierarquia em três níveis, recuo por nível, numeração
  alinhada em coluna própria, fonte menor que o corpo
  (0,88em, mínimo 13px), toque de 44px e salto suave para a
  parte na rolagem que já existe. Midianitas não ganha índice
  (uma parte titulada só não é índice) e o título vazio não
  desenha mais. Títulos no corpo em três tamanhos
  proporcionais ao corpo (parte 1,28em, seção 1,1em, subseção
  1em itálica), consistentes nos 15; "Fontes e ilustrações" no
  tamanho de parte. Tabelas com "|" viram tabela de verdade,
  células quebrando de linha, sem rolagem horizontal. Nenhuma
  palavra do texto traduzido cortada ou alterada — a abertura
  separada soma as mesmas palavras (provado no check), selo e
  crédito uma vez só, tempos e cobertura intactos.
- **Allen uma vez só:** a ressalva da data da morte saiu de
  Fontes e fica só no crédito (topo da aba). Palavras de
  Romanos recalculadas: 6.285 → 6.270; tempo segue 35 min.
- **Arquivos:** `src/dalet/data/povoApresentacao.ts` (novo),
  `src/dalet/components/PovoLeituraAbas.tsx`,
  `src/dalet/data/povos/romanos.ts` (só a frase repetida em
  Fontes e a nota de contagem do cabeçalho),
  `src/dalet/data/povosTextoCompleto.ts` (só `palavras` de
  Romanos), `scripts/check-biblioteca.ts` (provas novas) e esta
  seção. Capas, selo TEXTO COMPLETO no Resumo, fontes
  manuscritas e demais defeitos fora da apresentação de Povos
  não foram mexidos. Lote 0003 do Henry intacto (hashes
  conferidos antes e depois).
- **Provas:** `npm run check` inteiro verde; biblioteca com
  454 verificações (provas novas: abertura dos 15 separada sem
  perder palavra, índice de cada povo com itens e salto
  conferidos um a um, níveis de título, Romanos I–VI com
  numeração íntegra, ressalva de Allen uma vez só, tabelas de
  Persas e Hititas, componente pela regra única sem abertura
  crua); fronteiras OK com as 102 arestas conhecidas. Sem
  prova visual nem no celular de Genildo: conferir no aparelho
  dele (Romanos na Biblioteca com índice alinhado e salto,
  Egípcios com o índice longo, painel estreito do Workspace,
  sem rolagem horizontal).

## Contraste do texto bíblico, barra superior oliva e verbete explicado (17 dez 2026, publicação aprovada por Genildo às 15:59 -03)

Pedido de Genildo em 17 dez 2026 às 15:46 -03, a partir do print
do painel da Bíblia em verde escuro com versículos pretos quase
invisíveis, só palavras ligadas claras e subtítulo vermelho;
barra superior verde-oliva em todas as páginas; e "ROMA, rom:"
cru na tela. Preparado localmente e publicado com aprovação de
Genildo em 17 dez 2026 às 15:59 -03, sem SQL. Separado do lote
0003 do Henry (seção própria acima, LOCAL
aguardando aprovação para rodar; os 4 SQL seguem não rastreados
e intactos, conferidos por hash antes e depois).

- **Causa do contraste:** `--dalet-reader-text` e
  `--dalet-reader-heading` nasciam no `<html>` como
  `var(--dalet-ink)`/`var(--dalet-wine)` do tema; o painel
  trocava a tinta dele, mas o texto bíblico herdava a cor já
  resolvida no `<html>` (preta no tema claro) sobre o fundo
  escuro do painel. A palavra ligada escapava porque o painel
  trocava `--dalet-linked-word` direto. Auditoria dos demais
  painéis: os outros tokens derivados já eram trocados pelo
  painel (texto, títulos, selos, cartões, bordas, número do
  versículo, palavra no original); o mesmo defeito atingia as
  classes `dark:` (fundo fixo de destaque e afins seguiam o
  tema, não o painel).
- **Correção na fonte única:** quem aplica a cor do painel marca
  o contêiner com `data-dalet-panel-modo` (claro/escuro) — folha
  e janela da casca comum e painéis do Workspace, incluindo o
  Principal da Bíblia. No CSS, texto, subtítulo e palavra
  ligada resolvem dentro do painel pela tinta/vinho do painel;
  a cor escolhida no Aa (texto, subtítulo e palavra ligada)
  continua valendo, na mesma cor e no tom do modo do painel
  (tom fundo em painel claro, tom claro em painel escuro — os
  tons já conferidos do Aa; é o único ajuste, só onde o tom do
  tema não teria contraste). A variante `dark:` do Tailwind
  passa a seguir o modo do painel: painel escuro em tema claro
  usa as variantes escuras e painel claro em tema escuro não
  usa. Sem redesenho; persistência e arranjo intactos.
- **Contraste calculado por script nas 15 cores** (fundo, cartão
  e apoio): texto bíblico padrão ≥7:1, subtítulo, número do
  versículo, palavra ligada, botões Resumo do livro/Chave
  Exegética/Comentários, destaques de versículo/palavra
  (compostos com a transparência sobre o fundo) e as 6 cores do
  Aa nos três usos, todos ≥4,5:1; menor folga geral 0,10
  (Oliva profundo).
- **Barra superior oliva:** `.dalet-topbar` no cabeçalho geral
  (todas as páginas fora do Leitor) e na faixa fixa do Leitor
  (expandida e recolhida, celular e web), mesmo tom em qualquer
  tema: oliva profundo `#2C3B24` da paleta, texto marfim
  `#F5F5F0` (10,9:1), texto suave 8,7:1, dourado `#DFB85C`
  6,3:1, pílulas `#3A4D30` com marfim 8,4:1, botão ativo
  dourado com texto fundo 7,5:1, interruptor Modo Estudo com
  bolinha branca na trilha desligada e escura na dourada
  ligada, seletor ARC marfim sobre a pílula e lista aberta
  marfim com tinta escura. A classe remapeia os tokens que os
  cabeçalhos já usam; nenhum botão reescrito, persistência e
  arranjo intactos. A barra de anotações, dentro da faixa do
  Leitor, herda os tokens remapeados sobre o fundo escuro dela.
- **Verbete explicado:** no topo do Texto completo dos Povos,
  rótulo "Verbete original" e frase curta nomeando nome,
  pronúncia indicada pela obra (em inglês) e formas no
  original entre parênteses, antes do verbete ("ROMA, rom:"
  continua palavra por palavra). Mesmo tratamento nos 14 povos
  com verbete (10 com verbete separado e Moabe, Edom, Amon e
  Midian abrindo o corpo pelo verbete); Gregos, que abre com
  nota editorial sem verbete, não ganha explicação. Nenhuma
  palavra do texto traduzido alterada; tempos e cobertura
  intactos.
- **Arquivos:** `src/index.css`, `src/styles/dalet-theme.css`,
  `src/dalet/ui/panelColors.ts`, `src/dalet/ui/DaletBottomSheet.tsx`,
  `src/dalet/workspace/WorkspaceHost.tsx`,
  `src/dalet/components/WorkspaceHeader.tsx`,
  `src/dalet/modules/LeituraBiblicaModule.tsx`,
  `src/dalet/components/reader/ReaderChapterHeader.tsx`,
  `src/dalet/data/povoApresentacao.ts`,
  `src/dalet/components/PovoLeituraAbas.tsx`,
  `scripts/check-cores-painel.ts`, `scripts/check-biblioteca.ts`
  e esta seção.
- **Provas:** `npm run check` inteiro verde; cores com 62
  verificações (contraste das 15 lendo os valores do CSS, Aa
  nos três usos, destaques compostos, barra oliva, `dark:` por
  painel e marca do modo nos dois aplicadores); biblioteca com
  470 verificações (verbete explicado povo a povo). CSS do
  build conferido com o seletor `dark:` novo. Sem prova visual
  nem no celular de Genildo: conferir no aparelho dele (painel
  da Bíblia em Oliva profundo e numa cor clara em tema escuro,
  barra oliva no celular e no computador nos temas claro e
  escuro, Modo Estudo e ARC, Romanos com o verbete explicado).

## Conflito fundo × fontes: painel claro em tema escuro (17 dez 2026, publicação aprovada por Genildo às 16:23 -03)

Print de Genildo em 17 dez 2026 às 16:12 -03: Modo Estudo
(Workspace), Eclesiastes 1, tema escuro (topo e laterais
pretos), Painel 1 Bíblia com fundo claro creme, versículos
quase brancos invisíveis, subtítulo rosa claro, só as palavras
ligadas em verde-petróleo legíveis e os botões Resumo do
livro/Chave Exegética/Comentários legíveis. No Modo Simples em
tema claro, o mesmo capítulo legível e correto. Publicação
aprovada por Genildo em 17 dez 2026 às 16:23 -03, sem SQL.
Separado do lote 0003 do
Henry (seção própria acima, LOCAL aguardando aprovação para
rodar; os 4 SQL seguem não rastreados e intactos, conferidos
por hash antes e depois desta etapa).

- **Causa:** texto bíblico e subtítulo eram os únicos tokens
  do painel resolvidos por cadeia de variáveis
  (`[data-dalet-panel-modo] { --dalet-reader-text:
  var(--dalet-ink); --dalet-reader-heading: var(--dalet-wine) }`
  em `dalet-theme.css`), enquanto a palavra ligada já tinha tom
  explícito por modo (`#1F5F5B` no claro) e os botões usam os
  tokens inline do painel — por isso só eles liam no print. Os
  valores que apareciam sobre o creme eram os do tema escuro:
  texto `#F0EDE4` e subtítulo `#E8A3AD`
  (`html[data-dalet-theme='dark']`).
- **Correção na fonte única:** em `dalet-theme.css`, texto,
  subtítulo e palavra ligada resolvem dentro do painel com tom
  explícito por modo, igual à palavra ligada — claro
  `#1C2119`/`#7A2434`/`#1F5F5B`, escuro
  `#F0EDE4`/`#E8A3AD`/`#8FD0C2` (os mesmos valores da
  tinta/vinho de cada modo), sem depender da cadeia de
  variáveis do tema. A cor escolhida no Aa continua valendo na
  mesma cor, no tom do painel (regras do Aa depois, com
  especificidade maior). Vale para tema claro/linho/escuro/
  preto × painel claro/escuro/padrão (sem cor escolhida, o
  painel segue o tema) × Modo Simples/Estudo, para texto,
  subtítulo, número do versículo, palavra ligada, botões e
  destaques. Sem redesenho; persistência e arranjo intactos.
- **Arquivos:** `src/styles/dalet-theme.css` (regra do modo do
  painel + comentário da causa), `src/dalet/ui/panelColors.ts`
  (só o comentário da resolução), `scripts/check-cores-painel.ts`
  (prova estendida) e esta seção.
- **Provas:** `npm run check` inteiro verde; cores com 71
  verificações, incluindo simulação da cascata tema × painel ×
  Aa (448 combinações: 4 temas × painel padrão + 15 cores × Aa
  padrão + 6 cores, resolvendo as variáveis regra a regra do
  próprio CSS) com contraste calculado ≥ 4,5:1 de texto,
  subtítulo, palavra ligada, número do versículo e botões
  (pior folga 0,46). Combinação do print (tema escuro + painel
  Pergaminho `#FFF9EC`, Aa padrão): texto `#1C2119` 15,6:1,
  subtítulo `#7A2434` 9,4:1, palavra ligada `#1F5F5B` 7,0:1,
  número `#5E2B6E` 9,8:1, botões 14,3:1/6,4:1. Inverso (tema
  claro + painel Oliva profundo `#2C3B24`): texto `#F0EDE4`
  10,2:1, subtítulo `#E8A3AD` 5,8:1; com Aa vinho, 6,0:1 nos
  dois. Sem prova visual nem no celular de Genildo: conferir
  no aparelho dele (Workspace em tema escuro com o Painel 1
  Bíblia em cor clara creme, Eclesiastes 1; e o inverso, tema
  claro com painel escuro).

## Leitura falada contínua capítulo após capítulo (17 dez 2026, publicação aprovada por Genildo às 16:35 -03)

Pedido de Genildo em 17 dez 2026 às 16:33 -03: a narração chegava
ao último versículo do capítulo e parava, com a música de fundo
continuando; ele quer a leitura seguindo sozinha para o capítulo
seguinte, capítulo após capítulo, podendo ler a Bíblia inteira se
deixar tocando. Publicação aprovada por Genildo em 17 dez 2026
às 16:35 -03, sem SQL.
Separado do lote 0003 do Henry (seção própria acima, LOCAL
aguardando aprovação para rodar; os 4 SQL seguem não rastreados e
intactos, conferidos por hash antes e depois desta etapa).

- **Interruptor:** "Continuar no próximo capítulo" na própria
  barra do áudio do Leitor, junto dos controles de velocidade e
  voz. Nasce **ligado** (inclusive para quem já tinha voz/
  velocidade salvas) e a escolha fica salva no aparelho junto das
  outras opções do áudio (`dalet_reader_audio_prefs_v1`), voltando
  igual ao reiniciar; desligado, para no fim do capítulo, como
  antes.
- **Como segue:** ao terminar o último versículo com a opção
  ligada, a tela vira para o capítulo seguinte — inclusive de
  livro (último capítulo vai ao capítulo 1 do livro seguinte) —,
  a referência e a posição salva acompanham, a barra mostra
  "Carregando próximo capítulo…" e, chegando os versículos, a
  leitura recomeça do primeiro versículo sem exigir toque, com
  destaque e rolagem acompanhando e música de fundo, voz e
  velocidade mantidas (a música continua abaixada durante a
  virada). Vale no Modo Simples e no Modo Estudo/painel, na mesma
  fonte única do áudio do Leitor, sem lógica duplicada.
- **Fim e cancelamentos:** no fim de Apocalipse para de forma
  honesta ("Leitura concluída · fim da Bíblia"), sem voltar ao
  Gênesis sozinho. Pausar, parar/fechar, trocar de capítulo,
  livro ou tradução manualmente, abrir a ficha da palavra ou
  desligar o interruptor durante a virada cancela o avanço
  pendente, sem leitura fantasma. Se o capítulo seguinte falhar
  ao carregar (erro ou vazio), para com aviso honesto na barra
  ("Não foi possível carregar o próximo capítulo. A leitura parou
  aqui."), sem travar em silêncio. A retomada só acontece com os
  versículos do capítulo novo de verdade, nunca com os do
  anterior ainda na tela durante a carga.
- **Limite honesto:** é a voz do aparelho (síntese do navegador),
  como já era; tela bloqueada e segundo plano não ganham promessa
  nova — dependem do celular/navegador e são teste no aparelho
  dele.
- **Arquivos:** `src/dalet/services/chapterAudioService.ts`
  (opção salva + regra pura da virada e do avanço pendente
  cancelável), `src/dalet/components/ChapterAudioBar.tsx`
  (interruptor, estado carregando, texto do fim da Bíblia),
  `src/dalet/components/PlaybackStatusIcons.tsx` (rótulo do
  estado carregando nos fones),
  `src/dalet/modules/LeituraBiblicaModule.tsx` (avanço, retomada,
  cancelamentos e aviso de falha), `scripts/check-audio-continuo.ts`
  (prova nova), `package.json` (script `audio` na cadeia do
  `check`) e esta seção.
- **Provas:** `npm run check` inteiro verde, com a prova nova do
  áudio contínuo (21 verificações): opção nascendo ligada e
  persistindo desligada/religada sem perder voz/velocidade;
  Gênesis 1 → 2; último capítulo de Gênesis → Êxodo 1; livro de
  um capítulo → capítulo 1 do seguinte; sequência sozinha de
  Gênesis 1 cobrindo os 1.189 capítulos uma vez cada e parando
  no fim de Apocalipse; opção desligada parando no fim do
  capítulo; avanço pendente consumido uma vez só e cancelado ao
  pausar/parar, sem disparar em troca manual; fiação do
  interruptor, dos cancelamentos e do aviso de falha conferida
  na fonte. Sem prova de som nem no celular de Genildo: conferir
  no aparelho dele (ouvir o fim de um capítulo e ver virar e
  seguir lendo, virada de livro, desligar o interruptor e parar
  no fim, pausar durante a virada, música de fundo junto e tela
  bloqueada).

## Caderno de Anotações reformulado — publicação aprovada em 17 dez 2026 às 17:05 -03 (pedido das 16:52)

Preparado localmente e **publicação aprovada por Genildo em
17 dez 2026 às 17:05 -03**: envio ao GitHub e deploy de produção
na Vercel desta etapa, sem SQL, sem login/sincronização novo,
sem conta, sem gasto. A cópia local segue misturando arquivos já publicados das
etapas anteriores (não foi resetada); `package-lock` regenerado
segue fora. Lote 0003 do Henry intacto e fora da etapa (hashes
conferidos antes e depois).

### Mapa da varredura (onde já existia o quê)

- **Caderno antigo:** `src/dalet/modules/NotasEstudoModule.tsx` +
  `src/dalet/notes/studyNotesStore.ts`, chave
  `dalet_study_notes_v1` (notas com referência/etiquetas, busca).
- **Leitor:** `src/dalet/services/readerPersistenceService.ts` —
  anotações em versículos `dalet_reader_notes_v1`, destaques
  `dalet_reader_highlights_v1`, favoritos
  `dalet_reader_favorites_v1`, destaques de palavra
  `dalet_reader_word_highlights_v1` (barra de anotações em
  `ReaderAnnotationBar.tsx`, ficha em `VerseStudyPanel.tsx`).
- **Comentários:** `CommentaryLibraryView.tsx` — favoritos
  `dalet_commentary_favorites_v1`, anotação por verbete
  `dalet_commentary_notes:<id>`.
- **Exegese/hermenêutica:** `ExegesisLabView.tsx`
  (`dalet_exegesis_notes:<livro>:<cap>:<v>`) e
  `HermeneuticsLabView.tsx` (`dalet_hermeneutics_notes:*`,
  `dalet_hermeneutics_board:*`), com exportação em Markdown.
- **Assistente:** estudos salvos
  `dalet_assistant_saved_studies_v1`
  (`assistant/savedStudiesStore.ts`).
- **Biblioteca:** progresso/favoritos
  `dalet_biblioteca_leitura_v1` (`biblioteca/bibliotecaProgresso.ts`).
- **Busca:** universal lê notas (`nota:<id>`); recentes
  `dalet_busca_recentes_v1`. **Workspace:** painéis por catálogo
  em `workspaceRegistro.ts`/`WorkspaceCatalogPanel.tsx`, sem
  painel de caderno. **Compartilhar imagem:** já existia no
  cartão do dia (`DailyWordStory.tsx`, canvas + `navigator.share`);
  **imprimir/PDF:** `window.print()` na leitura da Biblioteca.
  **Voz:** nenhuma anotação por voz (só leitura falada/TTS).
  Não existiam: devocional, oração, culto, gratidão, memorização,
  pastas, fixar, lixeira, projetos, esboço próprio, ficha Strong
  do usuário, ligações entre notas, quadro, linha do tempo
  própria, citação/bibliografia do usuário, modelos, anexos,
  versões, coleções, estatísticas, lembrete. Sem IndexedDB no
  app: tudo em `localStorage`.

### O que entrou (base única, sem duplicar)

- **Fundação:** `src/dalet/core/cadernoBase.ts`, chave única
  `dalet_caderno_v1` neste aparelho. Migração idempotente copia
  caderno antigo, notas/destaques/favoritos/palavras do Leitor,
  favoritos/notas de comentários, notas de exegese/hermenêutica,
  estudos salvos (viram projetos) e favoritos da Biblioteca, com
  id determinístico; **não apaga nem altera as chaves antigas**;
  edição posterior na tela antiga acompanha se o item não foi
  editado no Caderno; apagar migrado de vez grava túmulo e não
  ressuscita. Exportar/importar JSON da base (importação mescla
  sem apagar). Módulo preguiçoso como o resto.
- **Simples:** S1 anotação versículo/capítulo (editor + faixa no
  fim do capítulo do Leitor, `ReaderCadernoCapitulo.tsx`, anotar
  sem sair; referência clicável volta ao texto), S2
  destaques/favoritos migrados e listados, S3 devocional guiado
  (modelo), S4 oração com respondido, S5 culto, S6 gratidão,
  S7 memorização frente/verso com virar o cartão, S8
  pastas/etiquetas, S9 busca, S10 fixar, S11 anotar por voz
  (reconhecimento do aparelho; indisponível = aviso honesto),
  S12 compartilhar como imagem (canvas), S13 lembrete guardado
  com aviso ao abrir (sem promessa com app fechado), S14
  imprimir/PDF, S15 lixeira com restaurar/apagar de vez.
- **Estudo (mesma base):** E1 projetos, E2 esboço exegético
  (modelo), E3 ficha de palavra Strong, E4 ligações ida e volta,
  E5 quadro/mapa mental em árvore, E6 linha do tempo própria
  (evento com data/época), E7 citação com fonte, E8
  bibliografia, E9 modelos sermão/aula/célula/artigo, E10
  tarefas (tabela/desenho: lote seguinte), E11 anexos
  foto/imagem/PDF até 700 KB, E12 histórico de versões com
  restaurar, E13 busca avançada (tipo/pasta/etiqueta/ordem/
  fixados), E14 etiquetas em árvore + coleções inteligentes,
  E15 exportar texto/Word/imprimir-PDF (slides: lote seguinte),
  E17 estatísticas, E18 painel "Caderno de Anotações" no
  Workspace ligado ao capítulo (`catalogo:caderno`).
- **Lote seguinte declarado:** E16 IA resumir/organizar (exige
  decisão sobre servidor/chave/selo e aprovação própria), E10
  tabelas e desenho livre, E15 slides, sincronização na nuvem
  (decisão futura já conhecida). Nenhum botão morto na tela.
- **Arquivos:** `src/dalet/core/cadernoBase.ts` (novo),
  `src/dalet/notes/CadernoEditor.tsx` (novo),
  `src/dalet/modules/NotasEstudoModule.tsx` (reformulado),
  `src/dalet/components/reader/ReaderCadernoCapitulo.tsx` (novo),
  `src/dalet/modules/LeituraBiblicaModule.tsx` (faixa preguiçosa
  no capítulo), `src/dalet/workspace/panels/CadernoPanel.tsx`
  (novo), `workspaceRegistro.ts` + `WorkspaceCatalogPanel.tsx`
  (catálogo), `scripts/check-caderno.ts` (prova nova),
  `package.json` (script `caderno` na cadeia) e esta seção.
- **Limites:** sem prova visual, sem prova no celular, sem prova
  de voz/lembrete/imagem no aparelho; anexo grande é recusado
  com aviso; lembrete não promete aviso com o aplicativo
  fechado. Publicação aprovada por Genildo em 17 dez 2026 às
  17:05 -03; falta a prova visual e no celular dele (voz,
  lembrete, imagem e anexo no aparelho). Lote 0003 do Henry
  segue LOCAL, aguardando aprovação própria para rodar, fora
  desta publicação.

## Caderno de Anotações — lote seguinte, publicação aprovada em 17 dez 2026 às 17:28 -03 (pedido das 17:23)

Preparado localmente em 17 dez 2026 (pedido das 17:23 -03) e
**publicação aprovada por Genildo em 17 dez 2026 às 17:28 -03**:
envio ao GitHub e deploy de produção na Vercel desta etapa, sem
SQL, sem conta nova, sem gasto, sobre a base
única `dalet_caderno_v1` já publicada (`main` em `e74e54d`, Caderno
reformulado). A cópia local segue misturando arquivos já publicados
das etapas anteriores (não foi resetada); `package-lock` regenerado
segue fora. Lote 0003 do Henry segue LOCAL, aguardando aprovação
própria para rodar (seção própria acima); os 4 SQL em
`supabase/data/henry-completo/` seguem não rastreados e intactos,
conferidos por hash antes e depois desta etapa.

### O que entrou

1. **Pastas e etiquetas no Modo Simples (e no Estudo), mesmo vazio:**
   seção "Pastas e etiquetas" sempre visível na tela do Caderno, com
   criar pasta e criar etiqueta guardadas na base única mesmo sem
   anotação (campo novo `etiquetas` na base, retrocompatível: base
   antiga sem o campo abre sem perder nada), chips de filtro com
   estado vazio honesto e "Mostrar tudo". Corrige a ressalva da
   verificação visual (no Simples vazio pastas/etiquetas não
   apareciam). Etiquetas usadas numa anotação entram na lista
   guardada; o editor sugere as etiquetas existentes.
2. **Tabelas no Modo Estudo:** inserir tabela dentro da anotação,
   editar células, acrescentar/remover linha e coluna (última),
   título opcional, teto declarado de 10 tabelas por anotação,
   30 linhas × 8 colunas. No celular a tabela é largura total com
   células que encolhem (rolagem só dentro da caixa da tabela, nunca
   da página). Guardadas na mesma base, achadas pela busca e
   incluídas nas exportações (texto/Markdown, Word, imprimir/PDF,
   cópia JSON e slides).
3. **Desenho livre no Modo Estudo:** dedo/mouse na tela de desenho,
   6 cores da paleta do aplicativo, grossura do traço, borracha,
   desfazer e limpar. Guardado leve na mesma base (JPEG sobre fundo
   marfim) com limite declarado na tela: até 3 desenhos por anotação,
   cada um até cerca de 260 KB; acima disso recusa avisada, sem
   gravar nada (tenta menor antes de recusar). Entra na exportação
   como imagem (texto/Markdown embutido, Word, imprimir/PDF, cópia
   JSON, slides e baixar imagem).
4. **Exportar slides:** botão "Exportar slides (.pptx)" no editor do
   Modo Estudo para projeto e modelo (sermão/aula/célula/artigo).
   Arquivo **.pptx de verdade** (OOXML montado no aparelho, sem
   biblioteca nova), que abre no PowerPoint, no Google Slides e no
   LibreOffice Impress — conferido abrindo no LibreOffice Impress
   local (8 slides de prova, com tabela e desenho). Capa com título
   e referência, uma seção por bloco do texto, tabelas e desenhos;
   projeto inclui as anotações ligadas a ele. Limite declarado na
   tela: apresentação simples de texto, sem animação nem tema;
   enfeitar é no programa de slides.
5. **IA resumir/organizar:** reaproveita a IA que o aplicativo já
   tem — mesmo provedor e mesma chave só no servidor das rotas do
   Assistente/Exegese/Hermenêutica, sem conta nova, sem chave nova;
   manipulador novo `caderno` em `api/_lib/aiHandlers.ts` + rota
   `api/caderno/ia.ts` (e a mesma rota no Express local), com a
   mesma trava por IP. Só ao tocar no botão o texto da anotação é
   enviado (declarado na tela); a IA só resume/organiza o texto da
   pessoa, sem inventar referência. Selo visível "Sugestão gerada
   por IA · não revisada — confira antes de usar"; sugestão nunca
   aplicada sozinha: a pessoa aceita (original fica no histórico de
   versões ao salvar) ou recusa (original intacto). Erro/limite
   mostra a mensagem honesta do servidor. Sem chamada real à IA
   nesta preparação (prova só de validação, sem gastar cota).

### Arquivos da etapa

- `src/dalet/core/cadernoBase.ts` (etiquetas na base, tabelas e
  desenhos na entrada, limites, saneamento, busca e Markdown),
  `src/dalet/core/cadernoSlides.ts` (novo: slides + .pptx sem
  biblioteca), `src/dalet/notes/CadernoEditor.tsx` (tabela, desenho,
  IA aceitar/recusar, slides, desenhos como imagem no Word/PDF),
  `src/dalet/modules/NotasEstudoModule.tsx` (pastas/etiquetas sempre
  visíveis e criáveis nos dois modos), `api/_lib/aiHandlers.ts` +
  `api/caderno/ia.ts` (novo) + `server.ts` (rota local da IA do
  caderno), `scripts/check-caderno.ts` (prova estendida) e esta
  seção. Sem `.env`, chaves, `node_modules/`, `dist/`, prints,
  binários nem `package-lock` na lista. Módulo do Caderno segue
  preguiçoso (chunk próprio de ~57 KB, fora do pacote inicial).

### Provas e limites honestos

- `npm run check` inteiro verde (fronteiras, servidor com a rota
  nova carregando no Node puro, prova do Caderno com 42
  verificações, tipos e build). Prova do Caderno cobre: base antiga
  abrindo, pasta/etiqueta vazias sobrevivendo a exportar/importar,
  tabela crescer/remover/teto/busca/exportação, desenho dentro/fora
  do limite e como imagem na exportação, slides quebrando em
  capa/seções/tabela/desenho, .pptx como zip OOXML com CRC e peças
  conferidas, projeto virando apresentação, IA recusando ação
  desconhecida e texto vazio sem chamar o provedor, e a fiação nas
  telas. Fora da prova automática, o .pptx de teste foi aberto no
  LibreOffice Impress local e convertido (8 páginas).
- **Não testado:** tela no celular de Genildo (desenho com o dedo,
  tabela estreita, pastas/etiquetas no Simples vazio), IA de verdade
  com a chave de produção (só depois de publicar, com o selo e
  aceitar/recusar na tela dele), abrir o .pptx no PowerPoint/Google
  Slides dele. Nada disso foi declarado feito.
- Publicação aprovada por Genildo em 17 dez 2026 às 17:28 -03
  (GitHub + deploy de produção na Vercel, sem SQL); falta a prova
  visual e no celular dele. Lote 0003 do Henry segue LOCAL,
  aguardando aprovação própria para rodar, fora desta publicação.

## Caderno de Anotações — correção da verificação visual, publicação aprovada em 17 dez 2026 às 17:40 -03 (preparada às 17:39)

Preparada localmente sobre a `main` publicada em
`f9396e7` (lote seguinte do Caderno), a partir dos defeitos da
verificação visual em computador 1600 × 683. A cópia local segue
misturando arquivos já publicados (não foi resetada); trabalha-se só
nos arquivos desta correção. Lote 0003 do Henry segue **LOCAL**,
aguardando aprovação própria para rodar; os 4 SQL em
`supabase/data/henry-completo/` seguem não rastreados e intactos,
conferidos por hash antes e depois desta etapa, fora dela.

### O que corrigiu

1. **Selo da IA antes dos botões:** a seção "IA para resumir ou
   organizar" do editor agora mostra, antes de "IA: resumir meu
   texto" e "IA: organizar em tópicos", a linha "Sugestão gerada por
   IA · não revisada — confira antes de usar." e declara que o texto
   só é enviado quando a pessoa toca no botão. O selo continua uma
   vez na sugestão gerada (o que o servidor devolve), sem duplicar
   além disso.
2. **Deslizes de texto:** a descrição do desenho livre virou texto
   único com espaços garantidos ("até 3 desenhos por anotação", sem
   "até3desenhos"); o cabeçalho do editor, a lista de modelos do
   Estudo, a meta do item na lista e a capa dos slides passam pelo
   rótulo visível do modelo (`rotuloModelo` em `cadernoBase.ts`:
   sermão, célula, esboço exegético — sem "Modelo· sermao" nem chave
   crua); botões de tipo e de modelo viraram texto único
   (`+ Esboço exegético`, `Modelo: sermão`), sem espaço colado do
   tipo "Esboço deEstudo". Varredura nas telas do Caderno (editor,
   módulo, painel do Workspace, faixa do Leitor, slides) não achou
   outro deslize do mesmo tipo.
3. **Desenho livre proporcional à tela:** a tela de desenho mantém a
   proporção interna 900 × 540 (limite e exportação como imagem
   intactos), mas a largura exibida é `min(100%, 75dvh)`, ou seja, a
   altura fica em até 45% da altura da tela — em tela baixa não
   domina mais a página, sem distorcer o traço (largura e altura
   encolhem juntas), sem rolagem horizontal e com área de dedo
   preservada no celular (em pé, quem manda é a largura).

### Arquivos da etapa

- `src/dalet/notes/CadernoEditor.tsx` (selo antes dos botões,
  cabeçalho com rótulo, texto do limite, altura do desenho),
  `src/dalet/modules/NotasEstudoModule.tsx` (botões e meta com
  rótulo), `src/dalet/core/cadernoBase.ts` (`CADERNO_MODELO_LABELS` +
  `rotuloModelo`), `src/dalet/core/cadernoSlides.ts` (capa com
  rótulo, mesmo deslize), `scripts/check-caderno.ts` (5 verificações
  novas) e esta seção. Sem `.env`, chaves, `node_modules/`, `dist/`,
  prints, binários nem `package-lock` na lista.

### Provas e limites honestos

- `npm run check` inteiro verde, com a prova do Caderno em 47
  verificações (42 anteriores + selo antes dos botões com envio só
  ao tocar, rótulos com acento, nenhuma tela com a chave crua do
  modelo, espaços do limite do desenho e desenho proporcional à
  tela).
- **Não testado:** prova visual nova (nem em 1600 × 683) e celular
  de Genildo (desenho com o dedo na altura nova, selo e rótulos na
  tela dele). Nada disso foi declarado feito.
- Etapa com **publicação aprovada por Genildo em 17 dez 2026 às
  17:40 -03**. Lote 0003 do Henry segue **LOCAL**, aguardando
  aprovação própria para rodar, fora desta etapa.

## Anotação de versículo incrementada — publicação aprovada em 17 dez 2026 às 18:11 -03 (pedido das 18:01 -03, print de Gênesis 1)

Preparado localmente sobre a `main` publicada em `615db79`
(Caderno reformulado + lote seguinte + correção), com
**publicação aprovada por Genildo em 17 dez 2026 às 18:11 -03**
(GitHub + deploy de produção na Vercel, sem SQL). A cópia
local segue misturando arquivos já publicados das etapas
anteriores (não foi resetada); trabalha-se sobre o estado atual.
Lote 0003 do Henry segue **LOCAL**, aguardando aprovação própria
para rodar; os 4 SQL em `supabase/data/henry-completo/` seguem
não rastreados e intactos, conferidos por hash antes e depois
desta etapa, fora dela.

### Plano simples × avançado (uma anotação só)

- **Base única, sem duplicidade:** a anotação que nasce no
  versículo é a mesma do Caderno, da faixa do capítulo e do
  painel do Workspace (`dalet_caderno_v1`), com id único do
  versículo (o mesmo da migração da nota antiga do Leitor).
  Salvar numa tela antiga do Leitor espelha o texto puro na base
  única e vice-versa; texto igual não apaga a formatação.
- **Modo Simples (enxuto e fácil):** tocar no versículo e no
  lápis "Anotar" abre o editor do Caderno já ligado à
  referência, com o texto do versículo citado: título,
  referência, texto com formatação completa, voz e salvar na
  frente; pasta, etiquetas, lembrete e anexo em "Mais opções".
- **Modo Estudo (avançado de professor):** o mesmo editor com
  tudo aberto — projeto (inclusive criar), modelos e esboço
  exegético acrescentados ao texto, ficha Strong, ligações ida
  e volta, quadro/mapa mental, linha do tempo, citação e
  bibliografia, tarefas, tabelas, desenho livre, lugares do
  Atlas, anexos até 700 KB, histórico de versões, IA
  resumir/organizar com selo e aceitar/recusar, exportações
  texto/Word/PDF/slides .pptx e atalho para a tela do Caderno
  (busca avançada, etiquetas e estatísticas). Sem tela duplicada.
- **Formatação nos dois modos:** negrito, itálico, sublinhado,
  riscado, título, subtítulo, citação, listas, alinhamento,
  tamanho, cor da fonte e marca-texto. No Simples a barra é
  compacta; no Estudo os grupos vêm nomeados. Guardada em
  blocos saneados na mesma base (`corpoFormatado`), com o
  `corpo` em texto puro equivalente para busca, IA e telas
  antigas; anotação antiga em texto puro abre sem perder nada.
  A formatação acompanha a leitura (Caderno, faixa, painel) e
  as exportações texto/Markdown, Word, imprimir/PDF e slides.
  Sem biblioteca nova: comandos de edição do navegador +
  trechos marcados; colar entra só como texto puro.
- **Cores vivas:** vermelho vivo, azul vivo, amarelo vivo,
  verde vivo, laranja vivo, rosa vivo, ciano vivo e magenta
  vivo, além da paleta do Dalet (oliva, dourado, vinho,
  petróleo, roxo, marrom), para fonte e marca-texto. Cada cor
  tem tom de fundo claro e de fundo escuro seguindo tema e modo
  do painel, contraste ≥ 4,5:1 provado por script.
- **Mapas na anotação avançada:** inserir lugar do Atlas pelo
  nome (com sugestões ligadas à referência quando a base tem),
  cartão do lugar na anotação (nome, tipo, nome de hoje, ponto)
  que abre o Atlas naquele ponto, reaproveitando a base de
  lugares existente. Limite declarado: não entra imagem do mapa
  na anotação (peso e direito); o mapa continua no Atlas.
- **Defeitos do print corrigidos:** cabeçalho do celular não
  quebra mais "Gênesis / 1" nem corta "ARC · 31 versículos"
  (título inteiro na primeira linha, pílulas do original e da
  versão na segunda); barrinha do versículo quebra em duas
  linhas dentro da tela, sem cortar "Estudo & Exegese" e sem
  rolagem horizontal da página.
- **Persistência:** modo, ferramenta/cor do marcador, cor e
  posição da janela do editor e o conteúdo formatado voltam
  como o usuário deixou ao reiniciar, pela regra dele.

### Arquivos da etapa

- Novos: `src/dalet/core/cadernoFormato.ts` (blocos, paleta
  viva, saneamento, texto/Markdown/HTML),
  `src/dalet/components/caderno/CadernoTextoEditor.tsx` (barra
  de formatação), `src/dalet/components/caderno/CadernoTextoFormatado.tsx`
  (leitura formatada e cartão de lugar),
  `src/dalet/components/reader/ReaderCadernoVersiculo.tsx`
  (folha do editor no versículo, preguiçosa).
- Movido: `src/dalet/notes/CadernoEditor.tsx` →
  `src/dalet/components/caderno/CadernoEditor.tsx` (mesmo
  editor em todo lugar, sem violar as fronteiras), com Simples
  enxuto, Estudo completo, lugares, modelos, ficha e projeto.
- Alterados: `src/dalet/core/cadernoBase.ts` (formato e lugares
  na entrada, anotação única do versículo, espelho do texto
  puro, salvar único), `src/dalet/core/cadernoSlides.ts`
  (trechos formatados e lugares no .pptx),
  `src/styles/dalet-theme.css` (tons das cores por tema/painel),
  `src/dalet/components/reader/ReaderVerseList.tsx` (lápis +
  barrinha sem corte), `ReaderChapterHeader.tsx` (cabeçalho do
  celular), `ReaderSheets.tsx` e `src/dalet/components/VerseStudyPanel.tsx`
  (fim da janela separada de anotação; atalho para o editor
  completo), `ReaderCadernoCapitulo.tsx` e
  `src/dalet/workspace/panels/CadernoPanel.tsx` (leitura
  formatada e edição no mesmo editor),
  `src/dalet/modules/LeituraBiblicaModule.tsx` (lápis, espelho,
  lugares), `src/dalet/modules/NotasEstudoModule.tsx` (editor
  novo, lugares, leitura formatada),
  `src/dalet/workspace/panels/panelTipos.ts`,
  `WorkspaceArea.tsx`, `WorkspaceHost.tsx` e
  `WorkspaceCatalogPanel.tsx` (Atlas no ponto e lugares até o
  painel), `scripts/check-caderno.ts` (prova estendida) e esta
  seção. Sem `.env`, chaves, `node_modules/`, `dist/`, prints,
  binários nem `package-lock` na lista. Caderno preguiçoso fora
  do pacote inicial (editor em pedaço próprio de ~67 KB, folha
  do versículo ~2 KB, lugares do Atlas só ao buscar).

### Provas e limites honestos

- `npm run check` inteiro verde, com a prova do Caderno em 72
  verificações (25 novas: formato saneado e retrocompatível,
  exportações com formatação, cores vivas com contraste e CSS
  igual, anotação única do versículo nos dois sentidos, lugar
  do Atlas na busca/exportação/slides, pptx com negrito/cor/
  marca/alinhamento, lápis e preguiça do pacote, Simples ×
  Estudo, faixa/painel e os dois defeitos do print).
- **Não testado:** celular de Genildo (lápis em Gênesis 1 nos
  dois modos, formatar com o dedo e selecionar trecho, cores
  vivas em fundo claro e escuro, inserir lugar e abrir o Atlas
  no ponto, cabeçalho e barrinha sem corte, fechar e reabrir
  mantendo tudo), prova visual em computador e IA de verdade.
  Nada disso foi declarado feito.
- Etapa com **publicação aprovada por Genildo em 17 dez 2026 às
  18:11 -03** (GitHub + deploy de produção na Vercel, sem SQL).
  Lote 0003 do Henry segue **LOCAL**, aguardando aprovação
  própria para rodar, fora desta etapa.

## Correção do editor do versículo — publicação aprovada por Genildo em 17 dez 2026 às 18:53 -03

Preparada localmente sobre a `main` publicada em `78ee240`
(anotação do versículo), a partir dos defeitos da verificação
visual em computador 1600 × 739, e com **publicação aprovada por
Genildo em 17 dez 2026 às 18:53 -03** (GitHub + deploy de
produção na Vercel, sem SQL). A cópia local
segue misturando arquivos já publicados (não foi resetada);
trabalhou-se sobre o estado atual e a lista abaixo é só a
mudança real desta correção. Lote 0003 do Henry segue **LOCAL**,
aguardando aprovação separada para rodar; os 4 SQL em
`supabase/data/henry-completo/lote-0003-genesis-3-parte-01.sql` a
`parte-04.sql` ficaram intactos e fora da etapa, conferidos por
SHA-256 antes e depois (iguais).

### O que corrigiu

1. **Modo certo em toda superfície (principal):** a causa era o
   modo vir por prop de cada superfície — inclusive
   `modoEstudo` fixo no painel do Workspace —, então no Simples o
   editor abriu como Estudo, com título "Caderno de Anotações ·
   Modo Estudo" e ferramentas avançadas. Agora o editor lê o modo
   do aplicativo direto da fonte única (`useModoApp` em
   `core/modoApp.ts`), sem prop: versículo no Leitor, faixa do
   capítulo, Caderno e painel do Workspace abrem sempre no modo
   certo, sem inverso. Título nomeia o modo nos dois ("· Modo
   Simples" / "· Modo Estudo" na folha do versículo, no cabeçalho
   do editor e no topo do Caderno). Simples enxuto de verdade:
   título, referência, texto formatado, voz, salvar e "Mais
   opções" com pasta/etiquetas/lembrete/anexo (fixar foi para
   dentro dela); vazamentos fechados — quadro/mapa mental,
   histórico, campos de palavra/citação/bibliografia/evento,
   exportações/compartilhar/imprimir e atalho do Caderno só no
   Estudo. Estudo avançado inteiro no mesmo editor: projeto,
   modelos/esboço, ficha Strong, ligações, quadro, linha do
   tempo, citação, bibliografia, tarefas, tabelas, desenho,
   lugares do Atlas, anexos, histórico, IA com selo e
   exportações/slides. Sem duplicar editor nem base: base única
   `dalet_caderno_v1` continua.
2. **Amarelo vivo de verdade:** o tom claro era ocre/marrom
   (`#8F6200`) e a marca, amarelo pálido (`#FFF176`). Declaração
   honesta, também na tela da barra de formatação: fonte amarela
   pura (`#FFEA00`) não tem contraste em fundo claro (provado por
   script, < 4,5:1). No claro, "fonte amarelo vivo" vira
   marca-texto amarelo vivo com texto escuro; no escuro, a fonte
   é o amarelo vivo puro. Marca-texto amarelo vivo (`#FFEA00`)
   nos dois fundos, sempre com texto escuro. Vale na leitura, no
   editor e nas exportações texto/Word/PDF/slides. Outras cores
   vivas e a paleta ficam; contraste ≥ 4,5:1 provado por script.
3. **Barrinha fecha:** tocar de novo no mesmo versículo (número
   ou texto) fecha — antes o número nunca alternava —, Escape
   fecha e tocar fora fecha; tocar em outro versículo troca a
   seleção/barrinha para ele. Com folha/editor/popover aberto,
   Escape e toque são daquela camada, não da barrinha atrás.
   Destaque, favorito, anotar e Estudo & Exegese intactos.
4. **Rodapé fixo do editor:** cancelar/salvar sempre visíveis,
   rolagem só no meio do editor, sem rolagem horizontal — na
   folha do versículo o editor preenche a altura da folha; nas
   outras superfícies a altura tem teto de tela
   (`100dvh - 112px`). Aviso de salvar aparece no rodapé, visível.

### Arquivos da etapa

- `src/dalet/components/caderno/CadernoEditor.tsx` (modo da
  fonte única, Simples enxuto sem vazamento, rodapé fixo),
  `src/dalet/components/caderno/CadernoTextoEditor.tsx` (amostra
  e declaração do amarelo),
  `src/dalet/components/reader/ReaderCadernoVersiculo.tsx`
  (título com o modo certo, folha sem rolagem própria),
  `ReaderCadernoCapitulo.tsx` e
  `src/dalet/workspace/panels/CadernoPanel.tsx` (sem prop/fixo de
  modo), `src/dalet/modules/NotasEstudoModule.tsx` (idem + modo
  no topo), `src/dalet/modules/LeituraBiblicaModule.tsx`
  (barrinha fecha/troca, sem passar modo),
  `src/dalet/components/reader/ReaderVerseList.tsx` (marca da
  barrinha no DOM), `readerShared.ts` (decisão pura do toque),
  `src/dalet/core/cadernoFormato.ts` (amarelo vivo + fundo
  declarado), `src/dalet/core/cadernoSlides.ts` (amarelo como
  marca nos slides), `src/styles/dalet-theme.css` (tons e regra
  do amarelo por tema/painel), `scripts/check-caderno.ts` (prova
  estendida) e esta seção. Sem `.env`, chaves, `node_modules/`,
  `dist/`, prints, binários nem `package-lock` na lista.

### Provas e limites honestos

- `npm run check` inteiro verde (fronteiras, servidor, portal,
  Strong, referências, destinos, semântica, modo, biblioteca,
  comentários, Henry, cores, leitura, persistência, áudio,
  Caderno, tipos e build), com a prova do Caderno em 85
  verificações (72 anteriores + 13 novas: modo da fonte única e
  nenhuma superfície passando/fixando modo, título com o modo,
  Simples sem vazamento, Estudo completo na base única, amarelo
  vivo sem ocre, contraste declarado e provado, CSS e exportação
  do amarelo, barrinha fecha/troca/Escape/fora com ações
  intactas e rodapé fixo com rolagem só no meio).
- **Não testado:** prova visual nova (nem em 1600 × 739) e
  celular de Genildo (editor enxuto no Simples e avançado no
  Estudo em cada superfície, amarelo vivo em fundo claro e
  escuro, fechar a barrinha com o dedo, rodapé visível em tela
  baixa). O que só o olho prova não foi declarado feito.
- Etapa com **publicação aprovada por Genildo em 17 dez 2026 às
  18:53 -03** (GitHub + deploy de produção na Vercel, sem SQL).
  Lote 0003 do Henry segue **LOCAL**, aguardando aprovação
  própria para rodar, fora desta etapa.

## Barra do modo de anotações evoluída (17 dez 2026, publicação aprovada por Genildo às 21:26 -03)

Preparada localmente sobre a `main` publicada em `90e906b`
(topo remoto conferido), a partir do print de Gênesis 1 CVC no
computador; publicação aprovada por Genildo às 21:26 -03
(GitHub + deploy de produção na Vercel, sem SQL). A cópia
local segue misturando
arquivos já publicados (não foi resetada); trabalhou-se arquivo
a arquivo e a lista abaixo é só a mudança real desta etapa.
Lote 0003 do Henry segue **LOCAL**, aguardando aprovação
separada para rodar; os 4 SQL ficaram intactos e fora da etapa,
conferidos por SHA-256 antes e depois (iguais).

### Função atual da barra (linguagem simples)

É o modo de marcar o texto: marcador de palavra/versículo,
borracha, desfazer e anotação escrita ligada ao versículo,
tudo neste aparelho, sem sincronização.

### O que entrou

- **Modo Simples, enxuto e nomeado:** Voltar, Marcar, Apagar,
  Escrever (editor Simples do Caderno), Favorito, Desfazer,
  Refazer, Ver deste capítulo (marcas/notas/favoritos do
  capítulo com contagem honesta, toque vai ao versículo) e
  Ajuda curta na própria barra. Cores: as 4 de antes mais 6
  vivas (amarelo, verde, azul, rosa, roxo e laranja vivos),
  também na barrinha do versículo.
- **Modo Estudo, extremamente avançado:** tudo do Simples mais
  Faixa de versículos (dois toques, desfaz de uma vez),
  estilos além da cor (marca-texto, sublinhado, caixa e
  símbolo ◆ na margem, em palavra e versículo), 6 categorias
  com significado (Promessa, Ordem, Oração, Ensino, Aplicação,
  Dúvida) virando etiqueta `marca/...` no Caderno, ligação da
  marca a projeto existente do Caderno, referência cruzada e
  ficha Strong (formato validado; inválido entra sem Strong,
  declarado na tela), nota abrindo o editor Estudo, lista com
  alcance capítulo/livro, busca e filtros por tipo/categoria/
  cor, contagem honesta e exportar marcas e notas do capítulo
  em arquivo `.md`.
- **Sem duplicar:** cor nas chaves do Leitor de sempre; estilo,
  categoria/etiqueta, projeto, referência cruzada e Strong na
  entrada `destaque` da base única `dalet_caderno_v1`
  (`aplicarMarcaNaBase`/`removerMarcaDaBase`/`mapaMarcasDaBase`),
  nota continua a anotação única do Caderno. Modo lido da fonte
  única (`useModoApp`) na barra; faixa salva no Simples volta a
  Marcar. Opções novas persistem como o usuário deixou
  (ferramenta, cor, estilo, categoria, projeto, referência,
  Strong e alcance da lista); busca/filtros são passageiros.
  Sem rolagem horizontal (tudo quebra em linhas), sem botão
  morto, toque fora do modo intacto.
- **Workspace:** o modo de anotações não é um painel separado;
  é o mesmo Leitor (coluna principal do Workspace), então a
  barra abre e funciona também com o Workspace ligado, nos
  dois modos.

### Arquivos da etapa

- Novos: `src/dalet/core/anotacoesBarra.ts` (contrato puro).
- Alterados: `ReaderAnnotationBar.tsx` (reescrita nomeada
  Simples/Estudo), `LeituraBiblicaModule.tsx` (ferramentas,
  faixa, favorito, desfazer/refazer em lote, lista do livro,
  espelho na base única), `ReaderVerseList.tsx` (estilos no
  texto, faixa pendente), `readerShared.ts` (cores vivas e
  traço), `core/biblicalBooks.ts` (6 tons vivos),
  `core/cadernoBase.ts` (marca na base única),
  `core/iconName.ts` + `ui/DaletIcons.tsx` (ícone refazer),
  `scripts/check-caderno.ts` e `scripts/check-cores-painel.ts`
  (provas estendidas: 19 destaques com contraste) e esta seção.
  Sem SQL, conta, gasto, chave, `.env`, `node_modules/`,
  `dist/`, prints, binários nem `package-lock` na lista.

### Provas e limites honestos

- `npm run check` inteiro verde, com a prova do Caderno em 96
  verificações (85 anteriores + 11 novas da barra).
- Fora desta etapa, declarado: sincronização/login (não
  existe), abrir referência cruzada/Strong direto da marca
  (ficam guardados e buscáveis no Caderno; abrir é pelo
  editor/busca existentes) e categoria no Simples.
- **Não testado:** prova visual (nem em computador) e celular
  de Genildo (barra nomeada nos dois modos, cores vivas,
  faixa com o dedo, estilos, lista, exportar e sem rolagem
  horizontal). O que só o olho prova não foi declarado feito.
- Publicação aprovada por Genildo em 17 dez 2026 às 21:26
  -03. Lote 0003 do Henry segue **LOCAL**, aguardando
  aprovação própria para rodar, fora desta etapa.

## Correção da barra de anotações no celular — publicação aprovada por Genildo em 17 dez 2026 às 21:55 -03 (print das 21:45 -03)

Preparada localmente sobre a `main` publicada em `cc494f6` (topo
remoto conferido; evolução da barra de anotações), a partir do
print de Genildo em Gênesis 1 ARC no celular, Modo Estudo: a barra
nova ocupava a tela quase inteira — ferramentas em várias linhas
nomeadas, cores grandes, estilo embaixo — sem rolagem alcançável e
sem ver o texto bíblico. Ele está certo: era para ser uma aba em
que visse o texto e pudesse fazer alterações usando lápis e
borracha; marcar exige ver o texto. **Publicação aprovada por
Genildo em 17 dez 2026 às 21:55 -03** (GitHub + deploy na Vercel,
sem SQL).
A cópia local segue misturando arquivos já publicados (não foi
resetada); trabalhou-se arquivo a arquivo contra o remoto e a
lista abaixo é só a mudança real desta correção. Lote 0003 do
Henry segue **LOCAL**, aguardando aprovação separada para rodar;
os 4 SQL em `supabase/data/henry-completo/lote-0003-genesis-3-parte-01.sql`
a `parte-04.sql` ficaram intactos e fora da etapa, conferidos por
SHA-256 antes e depois (iguais).

### Causa

A barra evoluída morava dentro do cabeçalho fixo (`sticky`) com
tudo sempre aberto e empilhado: fileiras de ferramentas nomeadas
quebrando em linhas + painel de opções sempre visível (cores,
estilo, categoria, projeto/referência/Strong, texto de ajuda) +
lista/ajuda por baixo, sem teto de altura nem rolagem própria. No
celular, esse bloco fixo crescia até cobrir quase a tela toda e o
texto bíblico ficava atrás/embaixo, sem como marcar vendo o texto.

### O que corrige

- **Faixa compacta fixa no topo** em coluna estreita (< 640px:
  celular em pé, painel estreito do Workspace) ou tela baixa
  (< 640px de altura: celular deitado, janela baixa) — decisão
  pura `barraAnotacoesCompacta` em `core/anotacoesBarra.ts`, com a
  largura medida do bloco fixo e a altura da tela. Fica no topo
  porque é onde a barra já morava, dentro do cabeçalho fixo medido
  que alimenta o `scroll-margin` dos versículos (nenhum versículo
  para escondido atrás dela); embaixo já há a navegação inferior
  do celular e o áudio. Só o essencial sempre visível: **Voltar,
  ferramenta atual** (ícone + nome curto, com a faixa pendente
  nomeada), **as 10 cores** numa fileira só em tamanho de toque
  sem exagero (toque dividindo a largura, amostra de 28px),
  **Desfazer** e **recolher/expandir** com um toque — recolhida
  fica só a fileira, e a escolha **persiste** como o usuário
  deixou (`dalet-reader-annotation-bar-recolhida-v1`). Orçamento:
  faixa ≤ 100px, recolhida ≤ 56px (mais 8px de respiro do bloco
  fixo); em 360 × 740 sobram mais de 3/4 da tela para o texto
  (descontada a navegação inferior) e em 915 × 412 mais de 2/3.
- **Texto visível, rolável e tocável:** nas anotações compactas o
  cabeçalho do capítulo sai do bloco fixo (só a faixa fica; Voltar
  devolve o cabeçalho como estava, inclusive recolhido/expandido)
  e entrar/sair compensa a rolagem para o versículo não pular.
  Nenhuma camada cobre o texto: tocar numa palavra ou no número
  marca de verdade com a barra aberta, como antes.
- **Gaveta recolhível com teto de altura:** o resto abre tocando
  na ferramenta atual, numa gaveta sob a faixa com
  `max-height: 40dvh` e rolagem própria (sem rolagem horizontal),
  uma de cada vez — ferramentas nomeadas, Desfazer/Refazer
  nomeados, lista e ajuda; no Estudo também faixa, estilo,
  categoria, projeto, referência cruzada e Strong; no Simples,
  favorito, escrever, ver deste capítulo e ajuda, sem avançado
  vazando. Fecha ao escolher (ferramenta, estilo, categoria,
  projeto, item da lista, Pronto/Enter nos campos), no botão
  Fechar, com Escape (folha/editor por cima ficam com o Escape
  deles) ou ao tocar fora — e tocar no texto com a gaveta aberta
  **marca primeiro** e só então ela fecha, sem roubar o toque nem
  deslocar o versículo no meio do gesto. Nada cobre a tela
  inteira sem saída óbvia; mesmo com a gaveta aberta sobra texto
  visível em pé (> 1/3) e deitado (> 100px).
- **Nome claro sem várias linhas:** ferramenta atual nomeada na
  faixa, nomes completos na gaveta, `aria-label`/`title` em todo
  ícone (desfazer e recolher incluídos) — sem voltar a ícone mudo.
  Letra grande: nome trunca com largura mínima zero, cores
  dividem a largura, gaveta quebra em linhas e rola por dentro.
- **Computador sem regressão:** com coluna larga e altura de
  sobra (ex.: 1600 × 739) a barra rica continua como estava —
  ferramentas nomeadas, cores com nome, opções do Estudo sempre
  visíveis, lista e ajuda empilhadas — agora com teto de altura
  próprio (`max-h-[calc(100dvh-176px)]`, rolagem interna) para
  nunca cobrir a tela toda com lista e ajuda abertas juntas.
  Workspace usa o mesmo Leitor: coluna estreita vira faixa
  compacta, coluna larga mantém a rica. Temas claro/linho/escuro/
  preto e painel colorido pelos tokens de sempre (faixa nos
  tokens da barra, gaveta em superfície/tinta/borda do tema).
- **Sem duplicar:** modo lido da fonte única `useModoApp` na
  barra (a prop nova `compacta` é medida de tela, não modo), base
  única `dalet_caderno_v1` e chaves do Leitor como estavam, toque
  fora do modo intacto (palavra abre ficha, número/texto abre a
  barrinha, tocar de novo recolhe).

### Arquivos da etapa

- `src/dalet/components/reader/ReaderAnnotationBar.tsx` (faixa
  compacta + gaveta com teto, recolher persistindo, barra rica do
  computador com teto de altura), `src/dalet/modules/LeituraBiblicaModule.tsx`
  (medida da coluna/altura, cabeçalho fora só nas anotações
  compactas, compensação de rolagem ao entrar/sair),
  `src/dalet/core/anotacoesBarra.ts` (decisão compacta e tetos
  puros), `scripts/check-caderno.ts` (prova estendida) e esta
  seção. Sem SQL, conta, gasto, chave, `.env`, `node_modules/`,
  `dist/`, prints, binários nem `package-lock` na lista.

### Provas e limites honestos

- `npm run check` inteiro verde (fronteiras, servidor, portal,
  Strong, referências, destinos, semântica, modo, biblioteca,
  comentários, Henry, cores, leitura, persistência, áudio,
  Caderno, tipos e build), com a prova do Caderno em 107
  verificações (96 anteriores + 11 novas: decisão compacta nos
  casos em pé/deitado/Workspace/computador, tetos de altura e
  orçamento de tela com números, faixa só com o essencial,
  recolher persistindo, gaveta fechando ao escolher/fora/Escape
  sem camada sobre o texto, texto tocável marcando, cabeçalho
  saindo e voltando, computador rico com teto e sem rolagem
  horizontal nem ícone mudo). Classes novas conferidas no CSS do
  build (`40dvh`, gaveta absoluta sob a faixa, teto da barra
  rica).
- **Não testado:** prova visual (nem em computador) e o celular de
  Genildo — só o aparelho dele prova a faixa em Gênesis 1 nos dois
  modos, marcar com o dedo vendo o texto, gaveta abrindo/fechando
  e rolando por dentro, recolher e reabrir mantendo a escolha,
  celular deitado, letra grande, teclado aberto nos campos da
  gaveta e temas claro/escuro. O que só o olho prova não foi
  declarado feito.
- Publicação aprovada por Genildo em 17 dez 2026 às 21:55
  -03. Lote 0003 do Henry segue **LOCAL**, aguardando
  aprovação própria para rodar, fora desta etapa.

## Barra superior do Leitor organizada no celular (17 dez 2026, publicação aprovada por Genildo às 22:11 -03; print das 22:07 -03)

Preparada localmente sobre a `main` publicada em `36f4521` (topo
remoto conferido pelo conector GitHub; os 5 arquivos da etapa
batiam com o remoto, blob a blob, antes de mexer), a partir do
print de Genildo em Gênesis 1 ARC no celular: cabeçalho
verde-oliva em três fileiras desalinhadas — voltar em círculo
grande, título no meio, chave de boca solta no canto com ponto
dourado sem explicação, fileira do meio só à direita com `א/α` e
ARC, e a fileira de ferramentas com alturas e espaçamentos
irregulares. Publicação aprovada por Genildo em 17 dez 2026 às
22:11 -03; sem SQL, conta, gasto ou chave. A cópia
local segue misturando arquivos já publicados (não foi resetada).
Lote 0003 do Henry segue **LOCAL**, aguardando aprovação
separada para rodar; os 4 SQL em
`supabase/data/henry-completo/lote-0003-genesis-3-parte-01.sql`
a `parte-04.sql` ficaram intactos e fora da etapa, conferidos
por SHA-256 antes e depois (iguais).

### Causa

Cada fileira tinha uma altura e um centro: a raiz da letra do
app é 115%, então voltar e chave de boca em `h-11` mediam
50,6px, as pílulas `א/α`/ARC em `h-9` mediam 41,4px, a fileira
de ferramentas em `h-10` media 46px e o título era em px fixo,
alinhado pelo topo (`items-start`). A fileira do meio era
`justify-end` (só à direita, flutuando) e a nota da música, ao
aparecer com sessão ativa (`h-10` ao lado de pílulas `h-9`),
empurrava as pílulas e crescia a fileira. A fileira de baixo
tinha 8 células `flex-1` com teto de 48px e `justify-between`,
com vãos irregulares nas bordas. O ponto dourado da chave de
boca significa conteúdo extra para o versículo em contexto
(selecionado, em foco ou o primeiro do capítulo —
`livingVerseAvailable || verseScopeAvailable`: estudo clássico/
Versículo Vivo ou piloto "Até onde o texto vai"), mas nada na
tela dizia isso.

### Como fica organizado

Grade única no celular, três fileiras de 44px em px fixo, mesma
margem lateral do bloco fixo, centros verticais na mesma linha,
toques de 44px e ícones de 20px:

- **Fileira 1:** voltar (círculo de 44px de verdade — a seta
  compartilhada `DaletBackArrow` saiu de `h-11` para 44px fixos,
  como o comentário dela já prometia; vale também para o
  cabeçalho geral e a faixa recolhida), título e subtítulo
  alinhados à esquerda entre si e centrados na fileira com o
  voltar (título 20px, subtítulo 12px, sem quebrar nem cortar,
  nome longo truncando), chave de boca de 44px encostada na
  margem direita, na mesma linha e altura dos vizinhos. No Modo
  Simples, a nota da música ocupa esse lugar, como antes.
- **Fileira 2:** original `א/α` e versão ARC integrados à
  esquerda (pílulas de 44px, mesma borda/fundo), nota da música
  no centro só com sessão ativa (colunas `1fr auto 1fr`: os
  lados não se movem quando ela aparece), capítulo
  anterior/próximo numa pílula única de 44px à direita, encostada
  na margem. No Simples, sem original nem chave: versão à
  esquerda e capítulo à direita, nas mesmas margens.
- **Fileira 3:** favoritos, anotar, busca, áudio, Aa e recolher
  distribuídos por igual (`justify-between`, células de 44px,
  primeira e última encostadas nas margens, vãos iguais entre
  elas); em tela muito estreita as células encolhem por igual,
  sem rolagem horizontal.
- **Ponto dourado mantido e explicado:** continua indicando
  conteúdo extra do versículo em contexto e agora o nome
  acessível e o `title` dizem isso com a referência (ex.:
  "ponto dourado: conteúdo extra para Gênesis 1:1"). Todo ícone
  da barra tem `aria-label` e `title`.
- **Altura menor, não maior:** bloco fixo expandido no celular
  de 151,8px para 141,2px (3 × 44px + respiro de 9,2px; respiro
  do bloco de `pt-1.5/pb-1.5` para `pt-1/pb-1` fora do
  computador), e com música tocando não cresce mais (antes
  156,4px). Em 320px de largura a fileira de ferramentas cabe
  (6 × 44px ≤ 283,2px de conteúdo); em 360px os vãos são de
  11,8px.
- **Casos parecidos:** faixa recolhida na mesma grade (fileira
  de 44px, seta de expandir de 44px encostada na margem do
  conteúdo, nota/fones de 44px, reserva `pr-[44px]`);
  computador com centros alinhados na mesma linha (título,
  voltar e ferramentas centrados, sem o `mt-1`/`pt-0.5` que
  deslocavam); celular deitado e tablet usam a mesma grade com
  margens maiores; Workspace estreito/largo não muda de
  superfície (o Leitor é o mesmo, e a barra de anotações
  compacta ≤100px com gaveta de 40dvh ficou intacta — o
  cabeçalho continua saindo só nela); temas claro/linho/escuro/
  preto e painel colorido pelos tokens `dalet-topbar` de
  sempre, sem cor nova; letra grande do Aa não muda a barra
  (tamanhos em px) e as fileiras são `min-h`, crescendo centradas
  se o sistema ampliar o texto. Recolher/expandir e a
  persistência (`headerCollapsed`) intactos; toque no texto
  intacto (palavra abre ficha, número/texto só a barrinha, tocar
  de novo recolhe); nenhuma ferramenta saiu, nenhuma função
  mudou, nenhum botão morto.

### Arquivos da etapa

- `src/dalet/components/reader/ReaderChapterHeader.tsx` (grade
  do celular, ponto dourado explicado, centros do computador),
  `src/dalet/ui/DaletBackArrow.tsx` (44px fixos),
  `src/dalet/modules/LeituraBiblicaModule.tsx` (respiro do bloco
  fixo e faixa recolhida na grade), `scripts/check-caderno.ts`
  (prova estendida) e esta seção. Sem SQL, conta, gasto, chave,
  `.env`, `node_modules/`, `dist/`, prints, binários nem
  `package-lock` na lista.

### Provas e limites honestos

- `npm run check` inteiro verde, com a prova do Caderno em 115
  verificações (107 anteriores + 8 novas: três fileiras de 44px
  sem altura em rem misturada, fileira 2 organizada com nota no
  centro sem mover os lados, ferramentas por igual sem rolagem
  horizontal, nenhuma ferramenta some/duplica e tudo com nome,
  ponto dourado explicado com a referência, orçamento de altura
  141,2px contra 151,8px, largura em 320/360px com vãos
  calculados e faixa recolhida/computador na mesma grade).
- **Não testado:** prova visual (nem em computador) e o celular
  de Genildo — só o olho dele prova o alinhamento em Gênesis 1
  nos dois modos, título longo (ex.: 1 Tessalonicenses 5),
  música tocando sem deslocar a fileira, celular deitado, letra
  grande, temas claro/escuro, recolher/expandir e a barra de
  anotações compacta sem regressão. O que só o olho prova não
  foi declarado feito.
- Publicação aprovada por Genildo em 17 dez 2026 às 22:11
  -03. Lote 0003 do Henry segue **LOCAL**, aguardando
  aprovação própria para rodar, fora desta etapa.

## Botão de recolher na grade e coluna esquerda sem corte (17 dez 2026, publicação aprovada por Genildo às 22:23 -03; verificação visual das 22:20 -03)

Correção preparada localmente e com publicação aprovada por
Genildo em 17 dez 2026 às 22:23 -03; sem SQL nesta etapa. A cópia local segue
misturando arquivos já publicados (não foi resetada; trabalho sobre
os arquivos atuais, com essa ressalva). Lote 0003 do Henry segue
**LOCAL**, aguardando aprovação separada para rodar; os 4 SQL em
`supabase/data/henry-completo/lote-0003-genesis-3-parte-01.sql` a
`parte-04.sql` ficaram intactos e fora da etapa, conferidos por
SHA-256 antes e depois (iguais).

### Causa

1. **Botão de recolher/expandir fora da grade:** no computador ele
   era absoluto (`top-0`, `lg:-right-9`), flutuando fora da coluna
   do cabeçalho — centro acima da linha das ferramentas e estouro
   por cima e pela direita, nos estados expandido e recolhido. No
   recolhido ainda tinha fundo verde fixo (`lg:bg-[#2C3B24]`), cor
   de um tema só, e a faixa reservava `pr-[44px]` para ele no
   celular.
2. **Coluna esquerda cortada:** as abas Antigo/Novo Testamento
   eram uma linha única sem quebra (`flex gap-4`,
   `whitespace-nowrap`) dentro da coluna fixa de 300px; com a
   letra da interface em 115% os rótulos e os respiros em rem
   crescem, mas a coluna não, e "Novo Testamento" cortava na
   borda. Como a rolagem vertical da coluna transforma a
   horizontal em automática, aparecia a barrinha horizontal —
   também sobre a grade de capítulos, cujas colunas não podiam
   encolher (`grid-cols-6` sem `minmax(0,…)`, botões sem
   `min-w-0`). Nomes de livro e itens do menu também eram
   `whitespace-nowrap`.

### Correção

- **Computador expandido:** recolher mora dentro da grade, no fim
  da fileira de ferramentas do cabeçalho, círculo de 44px com
  borda/fundo dos tokens do tema, centro na mesma linha dos
  vizinhos. Em Workspace estreito a fileira quebra e ele desce
  junto; a pílula de ferramentas também quebra por dentro
  (`max-w-full flex-wrap`), sem estourar borda nenhuma. Modo
  Simples e Estudo, temas claro/escuro: mesma posição.
- **Faixa recolhida:** expandir é o último item da fileira de
  44px (voltar, título, nota/fones, expandir), dentro da barra e
  no mesmo centro, no celular, celular deitado, tablet e
  computador; saiu a reserva `pr-[44px]` e o fundo verde fixo.
  Nome acessível e título mantidos ("Mostrar cabeçalho do
  capítulo" / "Mostrar cabeçalho"; expandido, "Recolher
  cabeçalho — ler só o texto" / "Recolher cabeçalho").
- **Celular expandido:** sem mudança — recolher segue na fileira
  3 da grade de três fileiras de 44px, toque de 44px. Barra de
  anotações compacta intacta (cabeçalho continua saindo só nela).
- **Coluna esquerda:** abas em duas células iguais
  (`grid-cols-2`), palavras empilhadas ("Antigo / Testamento",
  "Novo / Testamento") — rótulo inteiro, sem truncar nem
  abreviar, cabendo em letra 100% e 115% (e até 140% pela conta
  da prova). Grade de capítulos com
  `grid-cols-[repeat(6,minmax(0,1fr))]` e botões `min-w-0`;
  coluna com `overflow-x-hidden` explícito e nenhum
  `whitespace-nowrap` restante (nomes de livro e itens quebram
  linha em vez de empurrar a largura). Gaveta estreita (64px,
  só ícones) e Workspace não mudam de superfície.
- **Persistência intacta:** recolher/expandir segue em
  `headerCollapsed` com o mesmo padrão; aba do testamento segue
  no mesmo estado, sem chave nova nem padrão mudado.

### Arquivos da etapa

- `src/dalet/components/reader/ReaderChapterHeader.tsx` (recolher
  na fileira de ferramentas do computador, pílula que quebra),
  `src/dalet/modules/LeituraBiblicaModule.tsx` (sai o botão
  flutuante; expandir em fluxo na faixa recolhida),
  `src/dalet/components/reader/ReaderWebSidebar.tsx` (abas
  empilhadas, grade que encolhe, sem rolagem horizontal),
  `scripts/check-caderno.ts` (prova estendida) e esta seção. Sem
  SQL, conta, gasto, chave, `.env`, `node_modules/`, `dist/`,
  prints, binários nem `package-lock` na lista.

### Provas e limites honestos

- `npm run check` inteiro verde, com a prova do Caderno em 127
  verificações (115 anteriores + 12 novas: recolher sem flutuar
  nem estourar, posição/44px/centro no computador, expandir em
  fluxo na faixa, celular na fileira 3, Workspace estreito sem
  estouro, persistência na mesma chave, abas empilhadas e
  inteiras, largura das abas em 100%/115%/140%, grade sem
  barrinha, célula de capítulo em 100%/115%, aba/gaveta intactas
  e tokens de tema sem cor fixa). Uma verificação anterior foi
  ajustada (contava o botão flutuante removido).
- **Não testado:** prova visual (nem em computador) e o celular
  de Genildo — só o olho dele prova o botão na linha das
  ferramentas nos dois estados, as abas inteiras e a grade sem
  barrinha, nos dois modos e temas, celular deitado, tablet e
  Workspace estreito/largo. O que só o olho prova não foi
  declarado feito.
- Publicação aprovada por Genildo em 17 dez 2026 às 22:23
  -03. Lote 0003 do Henry segue **LOCAL**, aguardando
  aprovação própria para rodar, fora desta etapa.

## Barra superior do Leitor simplificada no celular (17 dez 2026, prints de Genildo às 22:27 -03)

Preparada localmente sobre a `main` publicada `6df0534` e
publicada com aprovação de Genildo em 17 dez 2026 às 22:30 -03,
sem SQL. A cópia
local segue misturando arquivos já publicados (não foi resetada).
Lote 0003 do Henry segue **LOCAL**, aguardando aprovação própria
para rodar, fora desta etapa; os 4 SQL em
`supabase/data/henry-completo/lote-0003-genesis-3-parte-01.sql` a
`parte-04.sql` ficaram intactos, conferidos por SHA-256 antes e
depois (iguais).

### Causa da sobreposição

A fileira do meio era uma grade `1fr_auto_1fr`: colunas laterais
iguais, mas o conteúdo da esquerda (círculo do א/α de 44px + vão
+ balão do ARC com largura livre do `select`) passava da largura
da coluna e vazava por cima do balão das setas — item de grade
não encolhe o conteúdo que transborda. Com a nota da música no
centro, as colunas laterais encolhiam ainda mais.

### O que saiu e como ficou

- **Sem balões na fileira do meio (celular):** א/α, ARC e setas
  de capítulo são controles limpos, sem borda nem fundo, com
  toque de 44px. O א/α ligado se mostra pelo traço dourado
  embaixo da letra (sem o círculo grande); o ARC tem largura
  fixa de 64px. A grade virou `auto_minmax(0,1fr)_auto`: os
  lados têm a largura do conteúdo e só o centro encolhe, então
  nada sobrepõe em largura nenhuma e a nota da música, ao
  aparecer no centro, não move os lados. Orçamento no Estudo:
  44 + 4 + 64 + 88 = 200px fixos; sobram ≥44px para a nota em
  320/360/390/430px. No Simples (sem א/α): ARC à esquerda,
  setas à direita, nas mesmas margens, sem os balões largos.
- **Sem subtítulo duplicado:** saiu o "ARC · 31 versículos"
  debaixo do título no celular e o equivalente no computador
  ("31 versículos · Almeida Revista e Corrigida"). A versão fica
  só no controle ARC/CVC. A contagem de versículos continua no
  painel de contexto do Modo Estudo ("Capítulo em foco: N
  versículos neste capítulo"); no Modo Simples ela não aparece
  mais na tela do capítulo (o último versículo numerado segue
  no texto). Título do celular um degrau maior (21px), sozinho
  na fileira, truncando sem quebrar (ex.: 1 Tessalonicenses).
- **Sem estrela na barra superior:** saiu o botão de favoritos
  da fileira 3 (ficam anotar, busca, áudio, Aa e recolher,
  distribuídos por igual nas margens). Favoritar continua pela
  estrela da barrinha do versículo, pela ferramenta Favorito da
  barra de anotações (com "Ver favoritos e anotações salvas") e
  por "Favoritos e salvos" na chave de boca do Estudo.
  Favoritos salvos intactos, mesma chave
  `dalet_reader_favorites_v1`; nenhuma chave nova e nenhuma
  opção salva perdida. A prop `openPanelTab` do cabeçalho, que
  só a estrela usava, saiu junto.
- **Computador, mesma limpeza sem redesenho:** saíram os balões
  das setas de capítulo e da fileira de ferramentas (controles
  limpos, mesmos tamanhos e nomes) e o subtítulo; estrela já
  não havia na barra do computador. Interruptor Modo Estudo e
  botão de recolher seguem como estavam.
- **Altura:** celular igual, 141,2px (3 fileiras de 44px de
  toque + respiros) — menor que isso cortaria o toque de 44px;
  o ganho é visual (sem balões nem subtítulo). No computador o
  bloco do título perde a linha do subtítulo (~18px onde ele
  mandava na altura). Faixa recolhida, temas claro/escuro,
  painel colorido, celular deitado, tablet e Workspace
  estreito/largo usam as mesmas fileiras e tokens; ponto
  dourado da chave de boca segue explicado no nome e no título.

### Arquivos da etapa

- `src/dalet/components/reader/ReaderChapterHeader.tsx`,
  `src/dalet/modules/LeituraBiblicaModule.tsx` (sai a prop que
  só a estrela usava), `scripts/check-caderno.ts` (prova
  estendida) e esta seção. Sem SQL, conta, gasto, chave, `.env`,
  `node_modules/`, `dist/`, prints, binários nem `package-lock`
  na lista.

### Provas e limites honestos

- `npm run check` inteiro verde, com a prova do Caderno em 135
  verificações (127 anteriores + 8 novas: fileira do meio sem
  balão com traço do ligado, sem sobreposição em
  320/360/390/430px com e sem música, sem subtítulo duplicado
  nos dois tamanhos, contagem no painel de contexto, sem
  estrela na barra, favoritar alcançável pelos três caminhos,
  favoritos na mesma chave sem chave nova e computador sem
  balão nem subtítulo; verificações anteriores ajustadas para
  5 ferramentas na fileira 3 e a grade nova).
- **Não testado:** prova visual (nem em computador) e o celular
  de Genildo — só o olho dele prova a barra limpa em Gênesis 1
  nos dois modos, título longo, música tocando sem deslocar
  nada, celular deitado, tablet, letra grande (115%/140%),
  temas claro/escuro e painel colorido, faixa recolhida e
  Workspace estreito/largo. O que só o olho prova não foi
  declarado feito.
- Publicação aprovada por Genildo em 17 dez 2026 às 22:30
  -03. Lote 0003 do Henry segue **LOCAL**, aguardando
  aprovação própria para rodar, fora desta etapa.

## Barra superior do Leitor em duas fileiras no celular (17 dez 2026, print de Genildo às 23:11 -03)

- Pedido: as três fileiras da barra verde-oliva estavam grossas
  demais e comiam espaço do texto; encaixar todas as
  funcionalidades em **duas linhas**, sem ícone sobrepondo outro.
  Arranjo aprovado por Genildo às 23:21 -03; edição e teste
  locais autorizados às 23:22 -03, **sem publicar**.
- **Fileira 1:** voltar, título (encolhe e trunca, nunca empurra
  ícone), nota da música, capítulo anterior/próximo (toque de
  44px de altura × 40px de largura) e chave de boca no Estudo.
  A nota da música mora aqui nos dois modos: no Simples sempre
  aparece e abre o painel; no Estudo só com sessão ativa,
  encolhendo o título, sem terceira fileira (começar a música
  no Estudo continua pela chave de boca).
- **Fileira 2:** original א/α (só Estudo), versão ARC/CVC de
  64px e as ferramentas anotar, busca, áudio, Aa e recolher,
  distribuídas por igual com as margens encostadas; em tela
  estreita as células encolhem por igual mantendo 44px de
  altura (36,5px de largura em 320px de tela, 43,2px em 360px,
  no Estudo). Sem balões, sem subtítulo e sem estrela, como na
  simplificação das 22:27. Computador, faixa recolhida e barra
  de anotações sem mudança.
- **Altura:** de 141,2px (3 fileiras) para 97,2px (2 fileiras)
  no bloco fixo expandido do celular — 44px devolvidos ao texto.
- **Arquivos da etapa:** `src/dalet/components/reader/ReaderChapterHeader.tsx`,
  `scripts/check-caderno.ts` (provas da barra atualizadas para
  duas fileiras, orçamentos de largura em 320/360/390/430px com
  e sem música, nos dois modos) e esta seção. Sem SQL, conta,
  gasto, chave, `.env`, `node_modules/`, `dist/`, prints,
  binários nem `package-lock` na lista.
- **Provas e limites honestos:** `npm run check` inteiro verde
  neste ambiente, com a prova do Caderno em 135 verificações.
  **Não testado:** prova visual e o celular de Genildo — título
  longo truncando com as setas na fileira 1, música tocando
  encolhendo o título, Modo Simples, celular deitado, letra
  grande e temas só o olho dele prova. Publicação aprovada por
  Genildo em 17 dez 2026 às 23:26 -03. Lote 0003 do Henry segue
  **LOCAL** no ambiente
  anterior, aguardando aprovação própria para rodar, fora
  desta etapa.

## Linha do Tempo nova — lote 0 + piloto PREPARADO LOCAL, aguardando aprovação para publicar (17 dez 2026, pedido de Genildo às 23:41 -03)

- Pedido: remodelar a linha do tempo fraca (14 marcos até Paulo,
  com bloqueio relatado no celular), juntando tudo — da criação
  até a igreja hoje, patriarcas, juízes, reis, profetas, guerras,
  profecias e exílio em detalhe — rápida, separada do núcleo,
  desacoplada e isolada, com ilustrações e animações leves.
  Desenho aprovado por Genildo; edição e teste locais autorizados,
  **sem publicar**.
- **Arquitetura isolada:** pasta nova `src/dalet/linha-do-tempo/`
  (`contracts.ts`, `dados.ts`, `motor.ts`, `LinhaDoTempoView.tsx`,
  `MapaDinamico.tsx`, `PerspectivaTempo.tsx`), sem importar core,
  Atlas, Leitor ou banco e sem dependência nova. Comunicação só
  pelo adaptador `modules/CronologiaBiblicaModule.tsx` (abrir
  versículo no Leitor; destino `evento:<id>` da busca universal,
  com os 14 ids antigos mapeados para eventos novos). Mesmo
  módulo `cronologia-biblica` no registro, agora chamado "Linha
  do Tempo Bíblica" — sem menu nem módulo duplicado. A cerca de
  fronteiras reconhece `linha-do-tempo` como feature isolada.
- **Causa do bloqueio antigo tratada:** a vista antiga dependia de
  provider assíncrono com estado de carregamento e layouts largos
  com rolagem horizontal. A nova usa dados locais síncronos (abre
  sem esperar rede), página sem rolagem horizontal no celular e
  só a faixa de eras rolando por dentro.
- **Base única do piloto:** 17 eras (criação até hoje, com
  Reforma e igreja atual sob selo de fonte histórica) e 84
  eventos fichados com data/selo de certeza ("cerca de" quando
  aproximada, debatida declarada), pessoas, lugares, referências
  clicáveis, simultâneo, guerra e profecia quando houver. Todos
  os juízes nomeados, reis do Norte (19) e do Sul (20, com
  Atalia) listados, profetas maiores e menores com onde/quando,
  deportações do exílio com quem foi para onde e onde estavam
  Jeremias, Ezequiel e Daniel. Selo visível de piloto em expansão
  onde a base ainda resume.
- **Modelo Mapa dinâmico:** SVG leve com projeção própria, sem
  MapLibre, sem vídeo e sem imagem externa; rota se desenhando
  (stroke-dashoffset), marcador avançando, tocar/pausar,
  velocidade com − e + (0,5×–4×), barra para arrastar, paradas
  clicáveis com ficha e referência, terra sólida × mar tracejado
  azul, selo de rota tradicional/debatida no Êxodo. Animação só
  com transform/opacity/stroke via requestAnimationFrame, pausa
  com a aba escondida e respeita `prefers-reduced-motion`
  (avanço por paradas). Rotas: Abraão, Êxodo com 13 estações,
  Jesus e as quatro viagens de Paulo — 7 rotas, 81 paradas,
  coordenadas reaproveitadas das conferidas no Atlas e copiadas
  para a pasta (desacoplado), traçado esquemático declarado.
- **Modelo Perspectiva:** cena vem de frente aproximando e passa
  para o lado ao avançar (CSS 3D transform/opacity), próximo/
  anterior, clique, setas do teclado e arraste do dedo,
  ilustração esquemática própria em SVG por era rotulada como
  tal, título/data/fato central e ficha completa ao tocar.
  Escolha do modelo persiste como o usuário deixou
  (`dalet-linha-tempo-modelo-v1`). Filtro por era, busca sem
  acento, lista de eventos e ficha com referências que abrem no
  Leitor; alvos de toque de 44px ou mais.
- **Arquivos da etapa:** os 6 da pasta nova,
  `src/dalet/modules/CronologiaBiblicaModule.tsx` (adaptador),
  `src/dalet/core/modulesRegistry.ts` (nome/descrição do mesmo
  módulo), `scripts/check-linha-tempo.ts` (prova nova, ligada no
  `npm run check`), `package.json`, `scripts/check-fronteiras.mjs`
  (feature isolada) e esta seção. Sem SQL, conta, gasto, chave,
  `.env`, `node_modules/`, `dist/`, prints, binários nem
  `package-lock` na lista. A pasta antiga `chronology/` continua
  existindo só porque busca universal e assistente ainda leem os
  14 marcos dela; migrar esses leitores é lote seguinte.
- **Provas e limites honestos:** `npm run check` inteiro verde
  neste ambiente, com a prova nova da Linha do Tempo em 36
  verificações (17 eras, cobertura de juízes/reis/profetas,
  rotas/paradas/referências, isolamento da pasta, leveza sem
  vídeo/MapLibre/imagem externa, persistência do modelo, ids
  antigos e orçamentos de largura). Chunk do módulo no build:
  78,27 kB (gzip 26,92 kB), preguiçoso fora do pacote inicial.
  **Não testado:** prova visual em largura de celular e o celular
  de Genildo — animação do mapa, perspectiva com o dedo, faixa
  de eras e ficha só o olho dele prova. Publicação aprovada por
  Genildo em 17 dez 2026 às 23:57 -03.
- **Próximos lotes sugeridos:** ficha própria por rei/juiz/profeta,
  campanhas de Josué e guerras no mapa animado, camadas
  simultâneas (Israel × Judá × impérios), comparar sistemas de
  cronologia, migrar busca/assistente para a base nova e só
  então aposentar a pasta antiga, ilustrações por evento com
  licença conferida e história da igreja aprofundada por século.

### Ajuste da Linha do Tempo: mapa único do Atlas e perspectiva profissional — preparado localmente em 18 dez 2026, aguardando aprovação para publicar

- **Correção de Genildo (18 dez 2026, 00:09 -03):** não criar outro
  mapa. O mapa da linha do tempo é o que já existe na aplicação —
  Atlas MapLibre tipo Google Maps, com Mapa/Relevo/Satélite, o mesmo
  do menu lateral e da tela do texto bíblico — com todas as eras
  ali e a animação nesse mapa. Perspectiva mais profissional:
  cartões menores sobre linha desenhada, aproximando, passando
  alternadamente para os lados e revelando mais informação ao
  chegar; informação completa com detalhe e curiosidades, traços
  profissionais.
- **Mapa único:** `MapaDinamico.tsx` (SVG do piloto) apagado; sem
  dois motores de mapa e sem dados de rota duplicados (as rotas do
  piloto saíram de `linha-do-tempo/dados.ts`; o evento só aponta o
  `rotaId`). O adaptador `CronologiaBiblicaModule.tsx` entrega o
  `SatelliteAtlasView` existente, preguiçoso e compartilhando o
  chunk do Atlas, por props opcionais retrocompatíveis
  (`modoLinhaTempo`, altura embutida, era/rota controladas) — Atlas,
  mini-mapa do Leitor e busca universal sem mudança de comportamento.
  A pasta da linha do tempo continua isolada nos dados/contratos.
- **17 eras no mapa:** `atlasTimeline.ts` passa de 7 épocas para as
  17 eras da linha do tempo, mesmos ids. Com rota pronta: Patriarcas
  (Abraão), Êxodo, Conquista (rota termina no Jordão/Jericó), Jesus e
  Atos (4 viagens de Paulo). As demais aparecem enquadradas na região
  do relato em estado honesto de preparação, sem traçado fingido.
- **Animação da rota no mapa:** tocar/pausar, velocidade com − e +
  (0,5× a 4×), barra de progresso para arrastar, linha se desenhando
  com brilho discreto, contorno e ponta arredondada, tracejado nos
  trechos de mar de Paulo, marcador do viajante pulsante, paradas
  acendendo ao chegar com ficha (nome, referência clicável que abre
  no Leitor e detalhe completo da parada), câmera acompanhando com
  `easeTo` e soltando quando o usuário arrasta o mapa (botão
  "Retomar câmera"), pausa com aba escondida e avanço parada por
  parada em `prefers-reduced-motion`. Êxodo expandido para 13
  estações na rota compartilhada do Atlas, cada uma com detalhe
  completo; identificações tradicionais/debatidas declaradas.
- **Perspectiva nova:** cartões menores (348px) sobre linha central
  desenhada com gradiente, brilho e nós por evento; o cartão vem de
  frente em profundidade, cresce ao centro revelando data/selo →
  título → resumo → detalhe completo e curiosidades → simultâneo,
  guerra e profecia → pessoas, lugares e referências; ao avançar
  passa alternadamente para esquerda/direita e o próximo vem atrás.
  Sem truncamento: texto completo com rolagem dentro do cartão,
  nada de `line-clamp`. Arraste do dedo, setas, clique, avanço
  automático opcional e movimento reduzido. Selo duplicado
  "SEM DATAÇÃO HISTÓRICA" corrigido na fonte (`rotuloDataEvento`).
- **Dados completos:** campo `curiosidades` com detalhe completo em
  mais de 45 eventos — todos os ligados a rotas e os principais de
  cada era — sem inventar fato; o restante segue sob o selo de
  piloto em expansão. Mantidas 17 eras e 84 eventos com selo de
  certeza.
- **Provas e limites honestos:** `npm run check` inteiro verde,
  prova da Linha do Tempo em 45 verificações (sem mapa SVG
  duplicado, uso do Atlas, 17 eras no mapa, animação com controles,
  perspectiva com linha/cartões/alternância, informação completa sem
  truncamento, selo sem duplicação, isolamento). Chunks do build:
  módulo da linha do tempo 77,32 kB (gzip 27,11 kB), preguiçoso;
  `SatelliteAtlasView` compartilhado 52,00 kB (gzip 16,23 kB), um
  chunk só para Atlas e linha do tempo; MapLibre preguiçoso já
  existente. **Não testado:** prova visual em largura de celular e
  o celular de Genildo — animação no relevo, perspectiva com o dedo
  e ficha da parada só o olho dele prova. Publicação do ajuste
  aprovada por Genildo em 18 dez 2026 às 00:20 -03.

### Linha do Tempo — cards flutuantes cinematográficos (18 dez 2026, preparado localmente)

- Pedido de Genildo (00:47–00:48 -03), com 10 imagens dele como
  modelo: cards flutuantes no estilo cinematográfico escuro e
  dourado, vindo de longe, parando na frente à espera do usuário;
  no mapa, tocar no ponto abre o card específico com todos os
  detalhes e curiosidades. Aprovado preparar com as imagens dele e
  gerar as eras que faltam, **sem publicar**.
- **Imagens:** 17 eras com capa WebP em
  `src/assets/images/linha-do-tempo/` (16–150 KB cada, ~1,9 MB no
  total com capa do módulo e Éden). Criação (cosmos), Patriarcas,
  Êxodo, Monarquia e Atos são recortes das imagens dele fugindo de
  todo texto embutido e dos erros dos pôsteres (o mapa de Paulo
  errado nunca entra como mapa; só recorte de Paulo e do navio);
  Éden é recorte do jardim sem o casal (app também é para crianças).
  Conquista, Juízes, Reinos, Profetas, Exílio, Retorno, Entre
  Testamentos, Jesus, Igreja antiga, Idade Média, Reforma e Igreja
  hoje foram geradas no mesmo estilo, sem nenhum texto dentro da
  imagem. Selo visível "Ilustração gerada por IA"; texto sempre
  texto real do aplicativo. Carrega o card atual, pré-carrega o
  próximo, resto preguiçoso.
- **Um card só** (`CartaoEventoTempo.tsx`): flutuando na Perspectiva
  (para na frente e espera; avanço automático só se o usuário
  ligar; passa alternadamente para os lados), na ficha da lista e
  ao tocar num ponto/parada do mapa do Atlas, via
  `onParadaLinhaTempo` no adaptador — sem ficha duplicada: no modo
  Linha do Tempo o Raio-X da cidade não abre por cima. Botões
  "Todos os detalhes" (ficha completa sem truncar) e "Ver no mapa".
- **Sobreposições da verificação corrigidas:** cartão de animação
  acima de tudo (z-30), sheet do mapa recolhido mais alto no modo
  Linha do Tempo para o seletor de eras não cobrir o nome da rota,
  crédito do rodapé sem truncar à direita, linha atrás dos cartões
  mais visível e profissional.
- **Provas e limites honestos:** `npm run check` inteiro verde,
  prova da Linha do Tempo em 54 verificações. **Não testado:** prova
  visual em largura de celular e o celular de Genildo. Publicação
  aprovada por Genildo em 18 dez 2026 às 00:52 -03; as 19 imagens
  WebP entram no GitHub por upload de arquivos (binários não vão no
  envio de texto) e o código pelo envio de texto, antes do deploy.

### Correção do print do celular — preparado localmente, aguardando aprovação (18 dez 2026, 01:26 -03)

Genildo mandou print do celular (Sansão cortado à esquerda) e apontou
o conjunto: card cortado no mobile, rosto cortado nos cards (Moisés
só do nariz para baixo), falta de tela inteira na web, só a rota de
Abraão visível no mapa, linguagem de bastidores na tela ("piloto",
"lote a lote", selo sobre a imagem) deixando a aplicação amadora, e a
linha da perspectiva sem profundidade de verdade. Correção preparada
**localmente, sem publicar**; nada enviado ao GitHub, sem deploy/SQL.

- **Mobile sem corte:** card central sem deslocamento lateral, quase
  largura toda do celular (respiro de 8px), página com respiro menor
  e largura maior na web; texto e botões com `min-w-0` e sem rolagem
  horizontal. Orçamento conferido para 320/360/390/430px na prova.
- **Rosto inteiro:** ponto focal por era e por evento
  (`FOCO_POR_ERA`/`FOCO_POR_EVENTO` em `imagens.ts`), capa mais alta
  (212px no celular, 252px na web) e recortes novos das imagens dele
  enquadrados no rosto, sem texto embutido: Abraão (Patriarcas),
  Moisés (Êxodo), Davi (Monarquia) e Paulo de costas (Atos).
- **Tela cheia:** botão "Tela cheia" na Perspectiva e no mapa, com
  API de fullscreen e expansão na própria página quando o navegador
  não permite; sair devolve ao estado anterior.
- **Todas as rotas no mapa:** no modo Linha do Tempo as 7 linhas
  ficam visíveis, cada uma na sua cor (Abraão, Êxodo, Jesus e as
  quatro viagens de Paulo), com seletor no painel de animação para
  animar qualquer uma; a era enquadra a região e aponta a animação
  para a rota dela. Tocar numa parada move o indicador da animação
  para aquela parada. Uma ficha só: a folha inferior no modo Linha
  do Tempo mostra só as eras, sem Raio-X dividindo a tela, e o card
  sobre o mapa não cobre os botões da margem direita.
- **Sem bastidores na tela, na aplicação inteira:** varredura de
  strings visíveis removendo "piloto", "lote a lote", contagens
  internas, "em preparação" e o selo sobre as imagens, trocando por
  texto útil ao leitor ou nada. Créditos do mapa e de fontes ficam;
  selo de resposta de IA ao leitor fica, curto e profissional. A
  origem das ilustrações (recortes das imagens de Genildo e geradas
  no mesmo estilo, sem texto) fica registrada aqui, não na tela.
- **Linha em perspectiva:** linha dourada vindo do horizonte ao
  longe, do lado direito, curvando até o meio da tela e seguindo
  para a esquerda, com nós das eras menores ao longe; cards alinhados
  um atrás do outro sobre ela, o da frente para e espera, os
  passados saem alternadamente para os lados.
- **Capas de eventos principais geradas** no mesmo estilo, sem texto,
  WebP ≤150 KB: Dilúvio (arca), Torre de Babel, travessia do mar,
  Jordão/Jericó, nascimento de Jesus, última semana, Pentecostes e
  Sansão. Botões da ficha fixos na rolagem, nunca sob a capa.
- **Provas e limites honestos:** `npm run check` inteiro verde,
  prova da Linha do Tempo em 65 verificações. **Não testado:** o
  celular de Genildo (card com o dedo, tela cheia e rosto no
  aparelho só o olho dele prova). Binários novos (8 capas de evento
  e 4 recortes) entram por upload de arquivos na publicação, como
  as 19 anteriores. Publicação aprovada por Genildo em 18 dez 2026
  às 01:36 -03.

### Correção do rosto, da linha e do painel — preparada localmente (18 dez 2026, 02:12)

- Verificação ao vivo em computador 1600 × 683 achou: testa do
  Abraão cortada na capa, horizonte da linha escondido atrás do
  card e painel de animação tapando rótulos de paradas no mapa.
- **Rostos refeitos** a partir das imagens originais de Genildo, em
  recorte largo com fundo desfocado da própria cena, rosto inteiro
  com folga acima da cabeça e sem texto do pôster: Abraão
  (Patriarcas, 31 KB), Davi (Monarquia, 44 KB — os olhos também
  estavam cortados) e Paulo de costas (Atos, 16 KB — saía texto do
  pôster). Auditoria das demais capas com pessoa: Moisés, Sansão e
  cenas distantes já mostravam o rosto inteiro; só o foco do Êxodo
  subiu para dar mais folga. Conferência visual dos recortes feita
  simulando a capa do card na web e no celular.
- **Linha do horizonte visível:** ponto de fuga com brilho no canto
  superior direito, acima e ao lado do card; a linha nasce ali,
  curva com profundidade até o meio da tela e segue para a
  esquerda, nós das eras menores ao longe; cards de trás menores e
  mais altos rumo ao horizonte. Card da frente desceu um pouco para
  o horizonte aparecer, sem corte no celular.
- **Painel do mapa compacto** (322px, rotas em faixa única rolável,
  detalhe mais baixo) e câmera/enquadramento deslocados no modo
  Linha do Tempo para os rótulos da rota não ficarem sob o painel;
  Atlas fora desse modo sem mudança.
- **Provas e limites honestos:** prova da Linha do Tempo ampliada
  (rosto com folga, horizonte visível, painel fora dos rótulos) e
  `npm run check` inteiro verde. **Não testado:** o celular de
  Genildo. Os 3 recortes novos entram por upload de arquivos na
  publicação, substituindo os de mesmo nome. Preparado localmente,
  aguardando aprovação dele para publicar; nada enviado ao GitHub,
  sem deploy e sem SQL nesta etapa.

### Fundo da tela, card enxuto e assunto em popup/tela cheia/janela flutuante — preparado localmente (18 dez 2026, 02:34)

- Pedido de Genildo com a imagem "Linha do Tempo Bíblica — A
  história da redenção" (arca, pirâmides, Golias e Davi, cruzes e
  túmulo, linha horizontal embaixo com pontos e rótulos das eras):
  a imagem vira fundo da tela sem os dizeres, a linha horizontal
  sai e quem manda é a linha em perspectiva do aplicativo.
- **Fundo tratado:** edição da imagem dele removendo título,
  rótulos, datas, ícones e a faixa inferior inteira, estendendo a
  cena dourada; `fundo-tempo.webp` 1600×900, 196 KB, carrega uma
  vez. Fundo da tela inteira com overlay escuro (gradiente) e da
  cena da Perspectiva; textos da tela em tom claro sobre o fundo.
- **Linha em perspectiva sobre o fundo:** nasce lá do fundo, no
  horizonte à direita com brilho, curva com profundidade até o
  meio da tela; cards pequenos ao longe aumentando ao aproximar,
  cada ponto brilhante da linha é um card, passados saem
  alternadamente para os lados, próximo vem atrás, card da frente
  para e espera (avanço automático só se ligar).
- **Card enxuto:** só imagem, título do assunto e data da era/tempo
  — sem resumo nem botões. Não ocupa a tela toda em cima e embaixo
  (topo em 15%, altura de 64% da cena): sobra respiro mostrando o
  fundo e a linha. Rosto inteiro nas capas e card inteiro no
  celular continuam valendo.
- **Clique abre o assunto** (`AssuntoEventoTempo.tsx`, substitui o
  card antigo): popup dentro da tela com imagem e todo o assunto
  sem truncar (detalhe, curiosidades, simultâneo, guerra,
  profecia, pessoas, lugares, referências para o Leitor, "Ver no
  mapa"), rolagem interna, fechar devolve à linha no mesmo ponto;
  no mapa, tocar num ponto abre o mesmo popup. Dois modos a mais,
  por botões claros e com a escolha persistida
  (`dalet-linha-tempo-assunto-modo-v1`): **tela cheia enciclopédia**
  (página cheia, imagem grande no topo, texto completo em seções)
  e **janela flutuante** (arrastável pelo título, redimensionável
  pela quina, minimizável, sem perder a linha atrás).
- Mantidos: mapa único do Atlas com as 7 rotas animáveis e tela
  cheia, 17 eras, busca/filtro, dados completos, sem bastidores.
- **Provas e limites honestos:** prova da Linha do Tempo ampliada
  (fundo sem texto com overlay, card enxuto com respiro, popup,
  enciclopédia, janela flutuante, persistência do modo) e
  `npm run check` inteiro verde. **Não testado:** o celular de
  Genildo (arrastar a janela com o dedo, popup e card no aparelho
  só o olho dele prova). O fundo novo entra por upload de arquivo
  na publicação, como as capas. Publicação de tudo aprovada por
  Genildo em 18 dez 2026 às 02:37 -03.

### Linha do Tempo: cards menores embaixo, fundo mais escuro (18 dez 2026, 02:55 -03)

- Pedido de Genildo com o celular na mão: cards da perspectiva
  ainda grandes ocupando o meio da tela; quer metade do tamanho,
  retangulares largos, pegando a linha mais embaixo, espaço maior
  em cima para o fundo aparecer, e overlay do fundo um pouco mais
  escuro dando ênfase aos cards e aos dizeres.
- **Card da frente:** metade da área do desenho anterior —
  `w-[min(88vw,420px)]`, proporção 16:10, encostado embaixo
  (`bottom-[9%]` da cena), enxuto (imagem, título e data), rosto
  inteiro pelo ponto focal, título/data legíveis, inteiro no
  celular sem corte. Cards de trás e passados proporcionais ao
  novo tamanho, pequenos ao longe no horizonte aumentando ao
  aproximar, sem títulos tapados na margem; linha dourada nasce
  visível no horizonte à direita e curva até o card mais embaixo.
- **Overlay mais escuro** na cena e no fundo da tela (gradiente
  0.86/0.58–0.72/0.92), sem esconder a cena dourada.
- **Faixa da enciclopédia** (tela cheia do assunto): imagem
  inteira (`object-contain`) sobre fundo desfocado da própria
  cena — não corta a cabeça de ninguém, em todas as capas.
- Mantidos popup/tela cheia/janela flutuante com persistência,
  mapa único com 7 rotas animáveis, eras/busca/filtro, dados
  completos, sem bastidores, avanço automático só se ligar.
- **Provas e limites honestos:** prova da Linha do Tempo em 86
  verificações e `npm run check` inteiro verde. **Não testado:**
  o celular de Genildo (card menor, linha e overlay no aparelho
  só o olho dele prova). Preparado localmente, aguardando
  aprovação dele para publicar; nada enviado ao GitHub, sem
  deploy e sem SQL nesta etapa.

### Linha do Tempo: tela cheia de verdade e giro contínuo de três cards (18 dez 2026, 03:02 -03)

- Pedido de Genildo testando no celular, sobre o ajuste de cards
  menores ainda não publicado: tela cheia não é só a animação, é a
  tela toda, todos os eventos pegam a tela cheia inteira; e havia
  defeito — em tela cheia, ao clicar no card, os detalhes não
  apareciam (só em tela menor), porque o assunto era desenhado fora
  do elemento em tela cheia. Movimento dos cards contínuo e lento,
  com controle de velocidade na tela; apenas três cards na tela
  fazendo um giro: pequenininho no canto direito lá atrás, cresce
  até o meio, diminui girando por trás e sai pela esquerda.
- **Tela cheia de verdade:** cena ocupa o viewport inteiro (fundo,
  linha e cards proporcionais, controles embaixo) e o assunto
  aberto é desenhado dentro do elemento em tela cheia
  (`sobreposicao` na Perspectiva; no mapa já era dentro) — popup,
  tela cheia enciclopédia e janela flutuante funcionam também ali,
  sem apresentar o card duas vezes (um `<AssuntoEventoTempo>` só na
  vista). Sair devolve ao estado anterior.
- **Movimento contínuo e lento:** posição contínua com
  `requestAnimationFrame`, um card por 9 s na velocidade 1x, volta
  ao início ao fechar o ciclo; controle na tela com pausar/
  continuar e velocidade −/+ (0,5x a 2x, escolha persistida em
  `dalet-linha-tempo-velocidade-v1`). Tocar/clicar num card ou
  abrir os detalhes pausa para ler; fechar retoma. Arrastar com o
  dedo move o giro e encaixa no card mais perto, sem brigar com o
  movimento nem disparar clique. Aba escondida pausa.
  `prefers-reduced-motion`: sem movimento contínuo, só manual.
- **Giro de três cards:** só três visíveis por vez (entrando à
  direita atrás, principal no meio, saindo à esquerda atrás),
  quadros-chave interpolados com `rotateY`, escala e profundidade;
  o entrante é bem pequenininho no canto direito, o principal é o
  menor retangular 16:10 mais embaixo do ajuste anterior, fundo
  com overlay mais escuro, card enxuto (imagem, título e data),
  rosto inteiro, inteiro no celular sem rolagem horizontal.
- Mantidos popup/enciclopédia/janela flutuante com persistência,
  mapa único com 7 rotas animáveis e tela cheia, eras/busca/
  filtro, dados completos, sem bastidores, toques ≥44px.
- **Provas e limites honestos:** prova da Linha do Tempo em 97
  verificações e `npm run check` inteiro verde. **Não testado:** o
  celular de Genildo (giro, velocidade, detalhes na tela cheia e
  arrastar no aparelho só o olho dele prova). Publicação de tudo
  aprovada por Genildo em 18 dez 2026 às 03:04 -03.

## Linha do Tempo horizontal 2D, sem linha brilhosa (18 dez 2026, 11:19)

- Prints do celular de Genildo sobre o giro publicado: cabeçalho
  com texto de apresentação ocupando a tela, cards grandes demais
  passando, linha brilhosa com pontinhos riscando o fundo de alto
  a baixo e borrando a imagem, botões e fontes grandes e
  desorganizados no celular (Anterior empilhado, controles
  quebrando em fileiras tortas). Decisão dele: trocar a
  perspectiva por passagem horizontal simples, 2D.
- **Cabeçalho enxuto no celular:** título curto, apresentação
  completa só na web; alternância Mapa/Cards, busca (texto de
  exemplo curto, sem truncar) e chips de era contidos, com fonte
  de celular e toques de 44px. A cena dos cards ganha a tela.
- **Horizontal 2D, sem perspectiva nem giro:** cards menores
  (64vw até 300px no celular, até 340px na web), retangulares
  16:11, vários visíveis lado a lado com o principal em destaque
  no meio sem ocupar a tela e os vizinhos menores e apagados
  espiando nas margens; movimento contínuo e lento como
  videozinho (7 s por card em 1x), velocidade −/+ e
  pausar/continuar na tela com escolha persistida, arrastar com o
  dedo, tocar no card pausa e abre o assunto, fechar retoma.
  Cena contida (330px no celular, 430px na web); tela cheia
  continua pegando o viewport inteiro com os detalhes abrindo
  dentro dela, sem duplicar o card.
- **Sem a linha brilhosa:** eliminados a linha dourada, os nós e
  os pontinhos sobre o fundo. Atrás fica só a imagem de Genildo
  sem os dizeres, com overlay escuro; os cards passam na frente.
- **Controles organizados:** barra numa fileira só também no
  celular — anterior, pausar/continuar, velocidade −/+ com
  contador e próximo — botões de 44px, fontes menores, nada
  quebrando nem desalinhado em 320/360/390/430px (orçamento na
  prova); rótulos Anterior/Próximo só na web, ícones no celular.
- Mantidos popup/tela cheia enciclopédia/janela flutuante com
  persistência, mapa único do Atlas com 7 rotas animáveis, eras/
  busca/filtro, dados completos, sem bastidores,
  `prefers-reduced-motion` sem movimento contínuo.
- **Provas e limites honestos:** prova da Linha do Tempo em 105
  verificações e `npm run check` inteiro verde. Publicação
  aprovada por Genildo em 18 dez 2026 às 11:22 -03. **Não
  testado:** o celular de Genildo além dos prints que motivaram a
  correção — cards lado a lado, barra de controles e cabeçalho
  no aparelho só o olho dele prova.

## Linha do Tempo: três cards pequenos ligados pela linha (18 dez 2026, 11:27)

- Pedido de Genildo depois de ver o desenho horizontal publicado
  no celular: cards bem menores, cabendo **3 cards inteiros na
  tela do celular** na horizontal, não colados — um espacinho
  pequeno entre um e outro, e nesse espaço uma linha mostrando a
  linha do tempo, ligando um card ao outro; imagem bem pequena,
  mostrando a imagem de fundo atrás, passando na horizontal.
- **Geometria medida do palco** (`ResizeObserver` em
  `PerspectivaTempo.tsx`): respiro de 10px no celular (14px na
  web) entre os cards e nas margens; largura do card =
  (palco − 4 × respiro) / 3, com teto de 230px na web (três ou
  mais visíveis, sem card gigante). Em 320/360/390/430px os três
  cabem inteiros, sem corte (orçamento na prova); cena de 280px
  no celular e 360px na web, cards de 196/232px de altura,
  imagem ocupando 46% do card, título e data legíveis mesmo
  pequenos (era só na web, data sempre), rosto inteiro pelo ponto
  focal. Principal com destaque discreto (borda dourada), sem
  crescer a ponto de empurrar os vizinhos; só quem entra ou sai
  pelas pontas apaga.
- **Linha horizontal ligando os cards:** linha fina dourada de
  2px atrás dos cards, na altura deles, aparecendo nos
  espacinhos entre um e outro. Nada a ver com a linha brilhosa
  diagonal removida: sem diagonal, nós coloridos ou pontinhos;
  a imagem de fundo continua visível atrás e em volta, com
  overlay escuro.
- Mantidos movimento contínuo e lento com velocidade −/+ e
  pausar/continuar persistidos, arrastar com o dedo (passo medido
  do card), tocar pausa e abre o assunto, fechar retoma,
  controles numa fileira, cabeçalho enxuto, popup/tela cheia
  enciclopédia/janela flutuante com persistência e detalhes em
  tela cheia sem duplicar, mapa único com 7 rotas, eras/busca/
  filtro, dados completos, sem bastidores, `prefers-reduced-motion`.
- **Provas e limites honestos:** prova da Linha do Tempo com as
  verificações novas dos três cards e da linha ligando, e
  `npm run check` inteiro verde. Preparado localmente,
  aguardando aprovação dele para publicar; nada enviado ao
  GitHub, sem deploy e sem SQL nesta etapa. **Não testado:** o
  celular de Genildo — três cards, linha nos espaços e fundo
  visível no aparelho só o olho dele prova.

## Linha do Tempo: dois cards, primeira tela e controles na tela cheia (18 dez 2026, 11:32)

- Correções de Genildo com print do celular, sobre o desenho de
  três cards ainda não publicado: no celular **dois cards**
  passando fica bom (três ficaria pequeno demais); título,
  dizeres, busca, chips e cena estavam grandes e empurravam os
  controles para baixo da dobra, obrigando a rolar puxando para
  cima; botões de cima (Mapa/Cards) e funções de
  adiantar/acelerar/diminuir menores no celular; em tela cheia os
  botões de ligar/pausar e acelerar têm que aparecer dentro dela.
- **Dois cards inteiros no celular** lado a lado na horizontal,
  geometria medida do palco (`ResizeObserver`): respiro de 10px
  entre eles e nas margens, largura = (palco − 3 × respiro) / 2
  (card de ~133px em tela de 320px até ~188px em 430px), linha
  horizontal fina atrás aparecendo no espacinho e ligando os
  dois, imagem pequena com o fundo visível atrás e em volta,
  principal com borda dourada sem empurrar o vizinho, os dois
  tocáveis abrindo o assunto. Na web, três a cinco visíveis com
  o mesmo respiro e teto de 230px, sem card gigante. Movimento
  contínuo e lento, velocidade −/+ e pausar/continuar persistidos,
  arrastar com o dedo, tocar pausa e abre, fechar retoma.
- **Primeira tela do celular sem rolagem:** título menor
  (16px), alternância Mapa/Cards, busca e chips de era de 40px
  com fonte menor, cena de 224px (320px na web) e cards de
  176px de altura. Orçamento: ~442px do título aos controles;
  mesmo somando barras do aplicativo e do navegador, cabe na
  altura típica do celular dele. A lista de eventos continua
  abaixo, rolando depois.
- **Controles menores e em tela cheia:** barra numa fileira só
  com botões de 40px no celular (44px na web) — anterior,
  pausar/continuar, velocidade −/+ com contador e próximo. Em
  tela cheia a barra fica **sobre a cena, embaixo**, dentro da
  tela cheia no celular e na web, sem precisar sair nem rolar;
  detalhes ao tocar no card continuam abrindo dentro dela, sem
  duplicar.
- Mantidos fundo sem dizeres com overlay e sem diagonal/
  pontinhos, popup/enciclopédia/janela flutuante com
  persistência, mapa único com 7 rotas, eras/busca/filtro, dados
  completos, sem bastidores, `prefers-reduced-motion`, rosto
  inteiro, sem rolagem horizontal da página.
- **Provas e limites honestos:** prova da Linha do Tempo em 116
  verificações (dois cards com respiro e linha, orçamento de
  altura da primeira tela, controles menores, controles dentro
  da tela cheia) e `npm run check` inteiro verde. Publicação
  aprovada por Genildo em 18 dez 2026 às 11:36 -03. **Não
  testado:** o celular de Genildo além do print que motivou —
  dois cards, primeira tela sem rolar e controles na tela cheia
  no aparelho só o olho dele prova.

### Linha do Tempo de margem a margem e botões juntinhos — preparado localmente (18 dez 2026, 11:43 -03)

- Print do celular de Genildo: a tela funcional ficava no meio
  como um card, com faixa branca nas margens esquerda e direita,
  e os botões de parar/acelerar/diminuir afastados um do outro
  (na web e espalhados de ponta a ponta no celular).
- **Sem espaço branco nas margens:** a causa era o contêiner geral
  do módulo (`CentralWorkspace`, respiro lateral e teto de
  largura para todos os módulos) somado aos cantos arredondados
  da vista. Exceção só para a Linha do Tempo, como já existe
  para Atlas e Assistente: no celular ela ocupa a largura toda,
  de margem a margem, com o fundo da imagem preenchendo os
  lados e sem cantos de card; na web mantém respiro e teto.
  As outras telas não mudam e não nasce rolagem horizontal.
- **Botões juntinhos e centralizados:** a barra de controles
  (anterior, pausar/continuar, velocidade −/+, contador,
  próximo) agora é agrupada no centro com respiro pequeno e
  igual, sem espalhar pela largura — no celular, na web e em
  tela cheia, sobre a cena.
- **Conjunto do print:** com a largura cheia os dois cards do
  celular seguem inteiros lado a lado com espacinho e linha
  ligando, e quem entra ou sai apaga mais rápido, sem vizinho
  cortado ocupando a margem; a data do card no celular mostra
  só a data, sem reticências cortando o essencial (era e selo
  completos na web e na ficha); o botão Tela cheia no celular
  virou só o símbolo, sem tapar o card vizinho.
- Mantidos primeira tela compacta sem rolar, movimento contínuo
  lento com velocidade/pausa persistidas, arrastar e tocar abre
  o assunto, popup/enciclopédia/janela flutuante e detalhes em
  tela cheia sem duplicar, mapa único com 7 rotas,
  eras/busca/filtro, dados completos, sem bastidores,
  `prefers-reduced-motion`, rosto inteiro.
- **Provas e limites honestos:** prova da Linha do Tempo em 122
  verificações (margem a margem, outras telas sem mudança,
  controles agrupados e centralizados no celular/web/tela
  cheia, dois cards inteiros) e `npm run check` inteiro verde.
  Publicação aprovada por Genildo em 18 dez 2026 às 12:16 -03.
  **Não testado:** o celular de Genildo além do print que
  motivou — lados completos e botões juntinhos no aparelho só
  o olho dele prova.

### Cards na parte inferior e sem branco no card — preparado localmente (18 dez 2026, 11:46 -03)

- Pedido de Genildo sobre a versão web: os cards passavam no
  meio da tela e o card estava comprido, com imagem, dizeres e
  um espaço muito grande em branco embaixo.
- **Faixa dos cards na parte inferior:** na web a cena ficou mais
  alta (440px) e os cards passam encostados embaixo, com espaço
  livre maior acima mostrando a imagem de fundo; no celular o
  mesmo princípio proporcional, sem quebrar a primeira tela
  compacta (cena de 224px mantida). Em tela cheia os cards ficam
  embaixo, acima dos controles agrupados e centralizados na
  base, sem tapar nem serem tapados. A linha horizontal ligando
  os cards desceu junto, na altura da faixa inferior.
- **Card sem espaço branco:** saiu a altura fixa comprida; o card
  agora tem altura justa ao conteúdo — imagem em proporção 16/9
  e dizeres logo abaixo, sem expansão branca. Título longo
  quebra linha e o card cresce só o necessário, ancorado
  embaixo; auditado pelo título mais longo da base, sem cortar
  texto no celular nem na web.
- **Card um pouco menor na web:** teto de largura de 230px para
  196px, dando mais espaço para a linha e para o fundo aparecer
  atrás, mantendo cards inteiros lado a lado com espacinho,
  rosto inteiro e título/data legíveis.
- Mantidos o ajuste anterior ainda não publicado (sem margens
  brancas laterais no celular, botões juntinhos e centralizados
  no celular/web/tela cheia), primeira tela compacta, movimento
  contínuo lento com velocidade/pausa persistidas, arrastar e
  tocar abre o assunto, popup/enciclopédia/janela flutuante e
  detalhes em tela cheia sem duplicar, mapa único com 7 rotas,
  eras/busca/filtro, dados completos, sem bastidores,
  `prefers-reduced-motion`.
- **Provas e limites honestos:** prova da Linha do Tempo em 129
  verificações (faixa inferior com fundo visível acima, altura
  justa sem branco, título longo, card menor na web) e
  `npm run check` inteiro verde. Publicação de tudo aprovada por
  Genildo em 18 dez 2026 às 11:48 -03. **Não testado:** a
  web e o celular de Genildo além do relato que motivou — a
  visão do fundo acima da faixa e o card sem branco no aparelho
  só o olho dele prova.

### Web na primeira tela, mapa limpo e rapidez — preparado localmente (18 dez 2026, 12:04 -03)

- Pedidos de Genildo a partir de prints da web: a imagem abria
  cortada; tirar o texto de apresentação também na web e diminuir
  fontes/tamanhos para caber tudo ao abrir, do "Da criação aos
  dias de hoje" até os controles de velocidade. Mapa lento e sem
  abrir em tela cheia; dois cards sobre o mapa com função
  parecida — o de baixo desaparece e a animação de rota fica bem
  discreta. Rapidez extrema de toda a cronologia e a pergunta:
  o mapa é um módulo isolado, separado do core?
- **Primeira tela web:** texto de apresentação removido nos dois
  modelos; título, alternância, busca e chips de era contidos na
  web (40/40/36px) e cena dos cards com altura pela tela
  (`clamp(300px, 100dvh-420px, 440px)`), mapa com altura pela
  tela (`clamp(380px, 100dvh-380px, 620px)`, antes 76dvh com
  mínimo de 520px). Orçamento em 800px de altura útil: ~660px do
  título aos controles.
- **Tela cheia do mapa:** causa achada no código — a altura era
  percentual (`h-full`) sem pai com altura definida, e o mapa
  colapsava dentro da tela cheia, que parecia não abrir. Altura
  explícita no contêiner (`100dvh`) e raiz do mapa com altura
  cheia; botão de sair claro sobre o mapa, controles dentro.
- **Mapa limpo:** a folha inferior (card de baixo com deslize e
  chips de era) não existe mais no modo Linha do Tempo — no
  Atlas ela continua. Um controle só, discreto e recolhível
  (288px): era em lista, rotas, tocar/pausar, progresso,
  velocidade −/+ e parada com referência; sem o parágrafo de
  detalhe (a ficha abre ao tocar no ponto) e sem o botão de
  rotas duplicado da margem. Era escolhida no mapa volta para o
  filtro da vista: uma escolha só.
- **Rapidez, causas medidas no código:** (1) a animação da rota
  atualizava o estado a cada quadro (~60/s), re-renderizando a
  vista inteira do mapa; agora o estado atualiza ~10/s, a linha
  ~30/s e a câmera a cada ~120ms. (2) Cada parada da animação
  recriava os ~80 marcadores HTML das cidades; agora só o ponto
  da parada muda de destaque. (3) Canvas do mapa com teto de
  resolução 1,5x (antes a densidade cheia da tela) e altura
  menor: numa tela de 1200px, de ~3,1 milhões para ~1,2 milhão
  de pixels desenhados (estimativa). (4) Cards: atualização a
  ~30 quadros/s, nenhum quadro rodando pausado e pausa fora da
  tela; fundo sem `background-attachment: fixed` (repintura na
  rolagem). Pedaços medidos antes/depois: módulo da cronologia
  87.659 → 87.602 bytes (gzip 30.401 → 30.342); vista do mapa
  53.007 → 53.789 (gzip 16.493 → 16.778, o controle discreto);
  MapLibre 1.124.945 (gzip 304.302) + worker 524.620 (gzip
  150.855), só baixados no modelo Mapa, preguiçosos e
  compartilhados com o Atlas — nos Cards, nada de mapa carrega.
- **Isolamento (resposta a Genildo):** a pasta
  `src/dalet/linha-do-tempo/` é isolada — só importa React, os
  próprios arquivos e as imagens; nada de core, Atlas, Leitor ou
  banco, com cerca de fronteiras conferindo. O mapa NÃO é
  isolado nem duplicado: por decisão dele (18 dez 2026, um mapa
  só), o adaptador `modules/CronologiaBiblicaModule.tsx` entrega
  o mesmo `SatelliteAtlasView` do Atlas (MapLibre), que importa
  dados do Atlas e utilidades do core (persistência/destinos).
  Significa: o peso do MapLibre é pago uma vez e compartilhado,
  correções no mapa valem para Atlas e Linha do Tempo juntos, e
  a cronologia em si (dados/cards/ficha) continua leve e
  separada. Isolar mais sem duplicar mapa seria extrair o motor
  do Atlas para uma pasta própria com contrato fino — opção
  separada, sem aprovação, ganho sobretudo de manutenção.
- Mantido o desenho aprovado: cards embaixo sem branco, margens
  cheias no celular, botões juntinhos, dois cards no celular,
  movimento/velocidade/pausa, popup/enciclopédia/janela
  flutuante, 7 rotas animáveis, eras/busca/filtro, dados
  completos, sem bastidores, persistência, rosto inteiro.
- **Provas e limites honestos:** prova da Linha do Tempo em 135
  verificações e `npm run check` inteiro verde. Publicação
  aprovada por Genildo em 18 dez 2026 às 12:10 -03. **Não
  testado:** a web e o celular de Genildo — primeira tela sem
  rolar, tela cheia do mapa e a rapidez no aparelho fraco só o
  olho e o uso dele provam; os números são do código e do build
  local, não medição no aparelho.

## Painel do mapa recolhido e era/rota combinando (18 dez 2026, 12:13 -03)

Correção preparada localmente, sem publicar, a partir da
verificação ao vivo do modo Mapa: o controle de animação abria
expandido e grande, com chip de rota cortado na borda, e o painel
mostrava era "Igreja em Atos" com a rota "Abraão" selecionada.

- **Painel recolhido e discreto:** abre recolhido e pequeno — só
  tocar/pausar e o botão de abrir o controle — e expande só
  quando o usuário toca; a escolha persiste
  (`dalet_linha_tempo_painel_rota_v1`, recolhido é o padrão de
  quem nunca mexeu). Expandido continua compacto (288px) e os
  chips das 7 rotas quebram linha, nenhum cortado na borda em
  nenhuma largura. Vale web, celular e tela cheia; recolhido, o
  enquadramento e a câmera não reservam a faixa do painel
  expandido.
- **Era e rota sempre combinando:** causa achada — a era vinha
  salva do Atlas e a rota era um padrão fixo ("abraao"), sem
  reconciliação ao abrir; o filtro de era também só trocava a
  era, sem a rota. Agora `reconciliarEraRota` (atlasTimeline)
  governa todos os caminhos: abertura com estado salvo (a era
  salva manda e a rota ajusta para uma rota dela), filtro de
  era, evento com rota/"Ver no mapa", seletor de era do painel,
  chips de rota, toque numa parada de outra rota e busca de
  cidade. Rota escolhida aponta a era dela e volta ao filtro
  (uma escolha só), sem sair da era quando a rota já pertence a
  ela — o Êxodo dentro de Conquista fica em Conquista, e uma
  viagem de Paulo escolhida em Atos continua em Atos.
- **Eras sem rota animável (12 das 17):** rota nula no painel,
  estado honesto ("Nesta era o mapa enquadra a região do relato,
  sem rota animável"), animação pausada e traço/viajante da rota
  anterior apagados — nada de mostrar a rota anterior como se
  fosse daquela era. Escolher uma rota nos chips leva à era dela.
- Mantidos: mapa limpo sem card de baixo, tela cheia do mapa com
  controles dentro, rapidez da etapa anterior, primeira tela
  compacta, cards como aprovados, popup/enciclopédia/janela
  flutuante, eras/busca/filtro, dados completos, sem bastidores,
  persistência e rosto inteiro. No Atlas fora da Linha do
  Tempo, sem mudança de comportamento: a reconciliação só vale
  no modo Linha do Tempo e os caminhos compartilhados só
  sincronizam a rota da animação, que lá não aparece.
- **Provas e limites honestos:** prova da Linha do Tempo em 142
  verificações (7 novas: painel recolhido persistido, chips sem
  corte, era/rota combinando nas 17 eras × 7 rotas e estados
  salvos desencontrados) e `npm run check` inteiro verde.
  Preparado localmente, aguardando aprovação dele para publicar;
  nada enviado ao GitHub, sem deploy e sem SQL nesta etapa.
  **Não testado:** a web e o celular de Genildo — painel
  recolhido, chips inteiros e era/rota no aparelho só o olho
  dele prova.

## Sete cards, fade, símbolo e mais rotas animadas (18 dez 2026, 12:43 -03)

Ajuste e expansão preparados localmente, sem publicar, a partir do
pedido de Genildo na web: sete cards aparecendo, fade nas duas
pontas, tela cheia só com o símbolo e análise do Antigo e do Novo
Testamento para animar toda rota com dados reais do relato.

- **Sete cards na web:** faixa inferior com sete cards aparecendo
  na tela, mesma distância entre eles (respiro de 14px), largura
  pela conta exata dos sete com os respiros, sem espaço sobrando
  dos lados e sem branco no card; fundo visível acima. No celular
  continuam dois inteiros. Imagens da fileira visível carregam já
  e o card que vai entrar é pré-carregado.
- **Fade nas duas pontas:** entrada e saída simétricas ao longo
  de um card inteiro de passagem, curva suave — quem entra
  aparece levemente, sem salto, e quem sai apaga no mesmo ritmo,
  também ao arrastar e ao pausar/retomar. Movimento reduzido
  respeitado.
- **Tela cheia só o símbolo:** cards e mapa, mobile e web, botão
  de 44px só com o símbolo, sem o nome sujando a tela; rótulo
  acessível mantido. O seletor de modo do assunto (Popup / Tela
  cheia / Janela flutuante) mantém o nome, porque ali ele é a
  escolha, não botão sobre a cena.
- **Rotas novas (14), total de 21 animáveis:** Jacó (Berseba,
  Betel, Harã, Gileade, Maanaim, Peniel, Sucote, Siquém, Hebrom —
  Gn 28–35); José ao Egito (Hebrom, Siquém, Dotã, Egito e Gósen
  como regiões declaradas — Gn 37–47); campanhas de Josué
  (Sitim, Jericó, Ai, Gibeão, Hazor, Siló, Siquém — Js 2–24);
  Rute (Belém, campos de Moabe como região, Belém — Rt 1); Davi
  fugindo de Saul (Belém, Gibeá, Naiote, Nobe, Gate, Adulão,
  Mispa de Moabe, Queila, Zife, En-Gedi, Hebrom — 1Sm 16–2Sm 2);
  Elias (Querite como região, Sarepta, Carmelo, Jezreel, Berseba,
  deserto ao sul e Horebe tradicional — 1Rs 17–19); Jonas
  (Gate-Hefer, Jope, Nínive, leste de Nínive — Jn 1–4, Társis sem
  ponto por não ser localizada com certeza); exílio (Jerusalém,
  Ribla, Babilônia, rio Quebar como região — 2Rs 24–25, Ez 1);
  retorno (Babilônia, rio Aava como região, Jerusalém, Susã,
  Jerusalém — Esdras e Neemias); fuga ao Egito (Belém, Egito como
  região, Nazaré — Mt 2); Pedro em Atos (Jerusalém, Samaria, Lida,
  Jope, Cesareia, Antioquia — At 2–12, Gl 2); Filipe em Atos
  (Jerusalém, Samaria, estrada de Gaza esquemática, Azoto,
  Cesareia — At 8); Apolo (Alexandria, Éfeso, Corinto — At 18); e
  as sete igrejas do Apocalipse (Patmos, Éfeso, Esmirna, Pérgamo,
  Tiatira, Sardes, Filadélfia, Laodiceia — Ap 1–3, na ordem das
  cartas, declarado que não é viagem comprovada de João). Cada
  rota com cor própria, paradas com referência clicável e nota
  honesta, era combinando em todos os caminhos e o mesmo painel
  recolhido e discreto, agora com a lista de rotas rolando por
  dentro sem tapar o mapa. No mapa aparecem as linhas da era
  atual — com 21 rotas, desenhar todas de uma vez sujaria o mapa
  e pesaria no aparelho fraco; o painel lista todas para animar.
- **Descartadas por falta de dados reais:** ponto exato de Éden,
  Babel e da arca (criação sem rota, região do relato); Társis de
  Jonas como ponto (localização incerta); cidade do Egito de José
  e da fuga, ribeiro de Querite, rio Quebar, rio Aava e cidade de
  Moabe de Rute como pontos exatos (entraram como região
  declarada); Barnabé e Marcos a Chipre (At 15:39 só nomeia
  Chipre, sem paradas novas além das da 1ª viagem de Paulo);
  conversão de Paulo como rota separada (Damasco e Jerusalém já
  estão nas viagens e o trecho da Arábia, Gl 1:17, não tem
  paradas nomeadas); campanhas macabeias e rotas da Reforma e da
  igreja hoje (história fora do relato bíblico, etapa separada se
  Genildo quiser). Restam sem rota animável: criação, entre os
  Testamentos, Idade Média, Reforma e igreja hoje.
- Mantidos: mapa limpo com um controle discreto, era combinando
  com rota, primeira tela compacta, botões juntinhos,
  popup/enciclopédia/janela flutuante, dados completos, sem
  bastidores, persistência e rapidez.
- **Provas e limites honestos:** prova da Linha do Tempo em 153
  verificações e `npm run check` inteiro verde. Publicação
  aprovada por Genildo em 18 dez 2026 às 12:50 -03. **Não
  testado:** a web e o celular de Genildo — sete cards, fade,
  símbolo e rotas novas no aparelho só o olho dele prova;
  coordenadas são das identificações modernas mais aceitas e o
  traçado entre paradas é esquemático, declarado na tela.

## Fundo novo da cronologia: painéis das eras (18 dez 2026, 13:43 -03)

Troca preparada localmente, sem publicar, a partir da imagem
enviada por Genildo: painéis das eras com a linha do tempo.

- **Imagem:** dizeres do topo mantidos ("Linha do Tempo Bíblica"
  e "História • Aliança • Propósito • Redenção"), linha e ícones
  mantidos, abaixo da linha apenas os títulos de cada era — os
  parágrafos de detalhes e as referências foram removidos e
  conferidos visualmente sem resto legível; a citação do rodapé
  (Apocalipse 22:13) permaneceu. Origem: imagem fornecida por
  Genildo para o projeto, registrada aqui, sem selo sobre a
  imagem. Otimizada para WebP de 1600×900 com 126 KB (o fundo
  anterior tinha 196 KB), substituindo
  `src/assets/images/linha-do-tempo/fundo-tempo.webp` no mesmo
  nome — o endereço final leva a marca da versão do arquivo, sem
  risco de cache do fundo antigo. A imagem binária substituída
  entra por upload no GitHub só com aprovação de publicar.
- **Enquadramento e overlay:** fundo ancorado no topo na cena
  dos cards e no fundo da tela, sem repetir ao rolar a lista,
  para os dizeres do topo aparecerem e a linha da imagem com os
  títulos das eras ficar na faixa inferior dos cards, visível
  nos espaços entre eles. Overlay bem mais leve que o anterior
  (cena 38/12/58; tela 62/50/88), escurecendo só o bastante
  para título, botões, chips e legenda da interface continuarem
  legíveis sobre a imagem, no celular e na web.
- Mantidos: sete cards na web e dois no celular, fade nas duas
  pontas, tela cheia só o símbolo, mapa limpo com painel
  recolhido, 21 rotas animáveis, era combinando com a rota,
  primeira tela compacta, botões juntinhos e centralizados,
  popup/enciclopédia/janela flutuante, persistência e rapidez.
- **Provas e limites honestos:** prova da Linha do Tempo com 4
  verificações novas do fundo (peso, títulos sem detalhes,
  enquadramento sem repetir e overlay leve) e `npm run check`
  inteiro verde. Publicação aprovada por Genildo em 18 dez 2026
  às 13:45 -03. **Não testado:** a web e o celular de Genildo —
  dizeres do topo e títulos das eras legíveis atrás dos cards
  no aparelho só o olho dele prova.

## Anotações da cronologia e músicas épicas/medievais (18 dez 2026, 14:07 -03)

Preparado localmente, sem publicar, a pedido de Genildo.

- **Botão de anotações nos cards e no mapa:** botão discreto ✎ na
  barra de controles dos cards (vale em tela cheia) e ao lado do
  botão de tela cheia do mapa. Nos cards, a imagem é composta na
  hora (capa, era/data, título e referência, 960×640 em JPEG
  leve com teto declarado de tamanho). No mapa, o print é
  composto do canvas do MapLibre (redesenho forçado e captura no
  quadro seguinte, sem `preserveDrawingBuffer`) com os
  marcadores HTML (ponto e rótulo das paradas) desenhados por
  cima e o crédito do fundo, reduzido a no máximo 1024px de
  largura em JPEG. Limite honesto: painéis e botões da tela não
  entram no print do mapa; entram fundo, rotas, marcadores e
  rótulos. A anotação nasce na base única do Caderno
  (`dalet_caderno_v1`, tipo anotação, etiqueta linha-do-tempo,
  imagem como anexo grande no editor, referência e texto inicial
  com resumo/era/rota/parada), sem segunda base nem módulo novo.
  Confirmação na tela com "Abrir e escrever" (abre a anotação
  exata no Caderno) ou "Continuar aqui" (não sai da cronologia).
  Se a imagem não gerar ou não couber no armazenamento do
  aparelho, aviso honesto e nada é gravado.
- **Músicas épicas instrumentais e medievais:** no mesmo player
  da leitura (sem duplicar), agrupadas em "Para a leitura",
  "Épicas instrumentais" e "Medievais", com volume por barra e
  controle fino −/+, escolha e volume persistidos como já eram.
  Transmissão progressiva do Wikimedia Commons, faixa a faixa,
  só quando a pessoa toca — nenhum binário grande no projeto e
  nada baixa ao abrir. Composição e gravação conferidas uma a
  uma nas páginas do Commons em 18 dez 2026:
  - Marte, o mensageiro da guerra — Gustav Holst (m. 1934),
    Skidmore College Orchestra; gravação do Musopen liberada em
    domínio público, crédito ao Musopen. Fonte:
    commons.wikimedia.org/wiki/File:Gustav_Holst_-_the_planets,_op._32_-_i._mars,_the_bringer_of_war.ogg
  - Cavalgada das Valquírias — Richard Wagner (m. 1883),
    American Symphony Orchestra, gravação de 1921 em domínio
    público nos EUA (antes de 1926), via Edison
    Records/Commons. Fonte:
    commons.wikimedia.org/wiki/File:Richard_Wagner_-_Ride_of_the_Valkyries.ogg
  - A Grande Porta de Kiev — Modest Mussorgsky (m. 1881),
    gravação do Musopen liberada em domínio público. Fonte:
    commons.wikimedia.org/wiki/File:Modest_Mussorgsky_-_pictures_at_an_exhibition_-_x._la_grande_porte_de_kiev_-_allegro_alla_breve._maestoso._con_grandezza.ogg
  - No salão do Rei da Montanha — Edvard Grieg (m. 1907),
    Czech National Symphony Orchestra; gravação do projeto
    Musopen liberada em domínio público. Fonte:
    commons.wikimedia.org/wiki/File:Musopen_-_In_the_Hall_Of_The_Mountain_King.ogg
  - Cantiga 100, Santa Maria, estrela do dia — corte de Afonso X
    (m. 1284), Magdalen Kadel; composição medieval em domínio
    público e gravação liberada em domínio público pela
    intérprete. Fonte: commons.wikimedia.org/wiki/File:Santa_Maria.ogg
  - Breves dies hominis — Léonin ou Pérotin (séc. XII–XIII),
    Magdalen Kadel; idem. Fonte:
    commons.wikimedia.org/wiki/File:Breves_dies_hominis.ogg
  - O frondens virga — Hildegarda de Bingen (m. 1179), Magdalen
    Kadel; composição em domínio público, gravação em CC BY-SA
    3.0. Fonte: commons.wikimedia.org/wiki/File:O_frondens.ogg
  Crédito e link da página da fonte/licença aparecem no painel
  para a faixa escolhida. As medievais encontradas com licença
  conferível são cantadas (voz), não instrumentais; declaradas
  como medievais, sem fingir instrumental.
- **Provas e limites honestos:** prova da Linha do Tempo em 164
  verificações (7 novas), prova de áudio em 26 (5 novas das
  faixas) e `npm run check` inteiro verde. Publicação aprovada
  por Genildo em 18 dez 2026 às 14:10 -03. **Não testado:** o
  celular e a web de Genildo — print do mapa no aparelho,
  imagem do card na anotação e transmissão das faixas na rede
  dele só o uso dele prova.

## Editor do Caderno livre, sem barra fixa na frente (18 dez 2026, preparado localmente)

- Print do celular de Genildo às 14:38 -03: ao abrir a anotação
  com o print do mapa, a área de edição ficava por trás da tela
  de salvamento fixa (“Salvar no caderno / Cancelar”) e o
  conteúdo (imagem e texto ao lado) cortado na direita.
- Causas: rodapé fixo do editor (`shrink-0`) com teto de altura
  de tela, somado ao cabeçalho da página do Caderno acima do
  editor; e o anexo em fileira — imagem `w-full` mais link e
  “Remover” ao lado estouravam a largura.
- Correção no conjunto, mesmo editor e mesma base: salvar/
  cancelar no topo e ao fim da rolagem, sem barra fixa; fora da
  folha do versículo o editor cresce com o conteúdo e a página
  rola, com respiro no fim; editando no Caderno, o cabeçalho da
  página sai da frente; anexo empilhado (imagem inteira na
  largura, nome quebrando linha e “Remover” embaixo); campos
  com largura mínima que cortava no celular corrigidos; ao
  focar um campo, ele rola para o centro, para o teclado aberto
  não esconder o que está sendo escrito. Vale anotação do print
  do mapa, da imagem do card e anotações comuns.
- **Provas e limites honestos:** prova do Caderno com 4
  verificações novas (editor livre, anexo empilhado, cabeçalho
  fora da frente e foco no centro) e `npm run check` inteiro
  verde. Publicação aprovada por Genildo em 18 dez 2026 às
  15:12 -03, junto da retirada das músicas rejeitadas e das 3
  escolhidas para a História. **Não testado:** o celular de Genildo — editor livre,
  imagem inteira e teclado no aparelho só o olho dele prova.

## Músicas: remoção das rejeitadas e candidatas novas (18 dez 2026, preparado localmente)

- Às 14:46 -03 Genildo disse que não gostou de nenhuma das
  épicas/medievais publicadas, que as medievais cantadas saem, e
  pediu outra relação de 15 a 20 para ele testar e escolher a
  critério dele; só então colocar, inclusive para tocar ao abrir
  a cronologia (cards e mapa, parecendo filme, com opção de
  parar), que é etapa seguinte à escolha.
- **Remoção preparada localmente, sem publicar:** as 7 faixas
  (Holst, Wagner, Mussorgsky, Grieg, Cantiga 100, Breves dies
  hominis e O frondens virga) saíram do player, junto com os
  grupos "Épicas instrumentais"/"Medievais", a transmissão do
  Commons e os campos de categoria/crédito/fonte. O player volta
  a ter só as 5 faixas da leitura (Kevin MacLeod, CC BY 4.0),
  com volume por barra e −/+ mantidos. Escolha salva numa faixa
  retirada volta para a primeira faixa válida, sem erro e sem
  perder volume/opções (o `loadPrefs` já conferia o id salvo).
- **Nenhuma candidata entrou no aplicativo.** As 18 abaixo são
  só para ele testar/ouvir na página da fonte e escolher.
  Composição e gravação em domínio público ou licença aberta
  conferidas uma a uma na página da fonte em 18 dez 2026; nada
  cantado. Limite honesto: medieval instrumental autêntico com
  licença conferível é escasso e curto (nº 17 é MIDI de 1:06);
  o resto é épico clássico ou estilo medieval/épico moderno de
  compositor vivo com licença aberta. Faixas longas declaradas.
  1. Sinfonia nº 5, I. Allegro con brio — Beethoven (m. 1827),
     Skidmore College Orchestra, 8:20, gravação liberada em
     domínio público (Musopen). Clima: destino batendo à porta,
     tensão de batalha. https://commons.wikimedia.org/wiki/File:Ludwig_van_Beethoven_-_symphony_no._5_in_c_minor,_op._67_-_i._allegro_con_brio.ogg
  2. Sinfonia nº 5, IV. Allegro — Beethoven (m. 1827), Skidmore
     College Orchestra, 11:47, domínio público (Musopen).
     Clima: vitória e triunfo depois da luta.
     https://commons.wikimedia.org/wiki/File:Ludwig_van_Beethoven_-_symphony_no._5_in_c_minor,_op._67_-_iv._allegro.ogg
  3. Abertura Egmont, Op. 84 — Beethoven (m. 1827), Czech
     National Symphony Orchestra (Musopen Symphony), 9:01,
     CC0 1.0. Clima: opressão, resistência e libertação.
     https://commons.wikimedia.org/wiki/File:Beethoven_EgmontOvertureOp.84_LudwigVanBeethoven-EgmontOvertureOp.84.ogg
  4. Sinfonia nº 9 "Do Novo Mundo", III. Molto vivace — Dvořák
     (m. 1904), gravação do Musopen (intérprete não nomeado na
     página), 8:26, domínio público. Clima: dança vigorosa,
     viagem e horizonte aberto.
     https://commons.wikimedia.org/wiki/File:Antonin_Dvorak_-_symphony_no._9_in_e_minor_'from_the_new_world',_op._95_-_iii._molto_vivace.ogg
  5. Sinfonia nº 9 "Do Novo Mundo", IV. Allegro con fuoco —
     Dvořák (m. 1904), gravação do Musopen (intérprete não
     nomeado na página), 11:43, domínio público. Clima: épico
     de filme, tema heroico do começo ao fim.
     https://commons.wikimedia.org/wiki/File:Antonin_Dvorak_-_symphony_no._9_in_e_minor_'from_the_new_world',_op._95_-_iv._allegro_con_fuoco.ogg
  6. Abertura 1812 — Tchaikovsky (m. 1893), Skidmore College
     Orchestra, 16:39, domínio público (Musopen). Clima:
     guerra, sinos e canhões no final; longa.
     https://commons.wikimedia.org/wiki/File:Pyotr_Ilyich_Tchaikovsky_-_1812_overture.ogg
  7. Marcha Húngara (A danação de Fausto) — Berlioz (m. 1869),
     United States Marine Band, 4:57, domínio público
     (composição antiga e gravação de banda do governo dos
     EUA). Clima: marcha militar brilhante e rápida.
     https://commons.wikimedia.org/wiki/File:Marche_Hongroise_-_U.S._Marine_Band.ogg
  8. Marcha Triunfal de Aida — Verdi (m. 1901), United States
     Marine Band, dir. Timothy Foley, 5:08, domínio público
     (idem). Clima: entrada triunfal no Egito antigo, trompetes
     de cerimônia. https://commons.wikimedia.org/wiki/File:Triumphal_March_from_Aida.ogg
  9. Sinfonia nº 4 "Italiana", IV. Saltarello — Mendelssohn
     (m. 1847), Musopen Symphony, 6:08, domínio público
     (Musopen). Clima: dança antiga acelerada, leve e alegre.
     https://commons.wikimedia.org/wiki/File:Mendelssohn_-_Symphony_No._4_in_A_major,_Op._90_%27Italian%27_-_IV._Saltarello._Presto_(Musopen_Symphony).flac
  10. Má vlast — Vltava (O Moldava) — Smetana (m. 1884),
      Musopen Symphony Orchestra, 12:51, CC0 1.0. Clima: rio
      correndo por paisagens e castelos; longa e fluida.
      https://commons.wikimedia.org/wiki/File:Smetana,_M%C3%A1_vlast_-_Vltava_-_The_Moldau.ogg
  11. Danse macabre, Op. 40 — Saint-Saëns (m. 1921), arranjo e
      gravação de Kevin MacLeod (vivo), 6:46, CC BY 3.0.
      Clima: dança sombria e misteriosa, violino e xilofone.
      https://commons.wikimedia.org/wiki/File:Danse_Macabre_(ISRC_USUAN1100546).mp3
  12. Heroic Age — Kevin MacLeod (vivo), 1:37, CC BY 3.0.
      Clima: heroico e brilhante, curto como abertura.
      https://commons.wikimedia.org/wiki/File:Heroic_Age_(ISRC_USUAN1100848).mp3
  13. Curse of the Scarab — Kevin MacLeod (vivo), 5:27,
      CC BY 3.0. Clima: batalha com toque egípcio e do deserto.
      https://commons.wikimedia.org/wiki/File:Curse_of_the_Scarab_(ISRC_USUAN1600014).mp3
  14. Noble Race — Kevin MacLeod (vivo), 5:15, CC BY 3.0.
      Clima: orquestra intensa, corrida e mistério.
      https://commons.wikimedia.org/wiki/File:Noble_Race_(ISRC_USUAN1100888).mp3
  15. Undaunted — Kevin MacLeod (vivo), 3:32, CC BY 3.0.
      Clima: tambores grandes, sensação de filme de guerra.
      https://commons.wikimedia.org/wiki/File:Undaunted_%28ISRC_USUAN1400025%29.mp3
  16. Legionnaire — Scott Buckley (vivo), cerca de 3:07,
      CC BY 4.0 na página oficial do compositor. Clima:
      orquestra militar, metais e tambores épicos.
      https://www.scottbuckley.com.au/library/legionnaire/
  17. Ecco la primavera — Francesco Landini (m. 1397), versão
      MIDI de Tetraktys, 1:06, domínio público. Clima: medieval
      autêntico, leve e dançante, mas MIDI e curto.
      https://commons.wikimedia.org/wiki/File:Landini_-_Ecco_la_primavera.ogg
  18. Battle of the Creek — Alexander Nakarada (vivo), 2:46,
      CC BY 4.0 declarada na página de divulgação e nos
      créditos do álbum. Clima: medieval cinematográfico
      instrumental, batalha e aventura. Conferir a licença de
      novo antes de colocar: o site oficial do compositor mudou
      para venda. https://www.free-stock-music.com/alexander-nakarada-battle-of-the-creek.html
- **Provas e limites honestos:** prova de áudio reescrita (só 5
  faixas, nenhuma rejeitada, escolha salva retirada volta para
  faixa válida, sem Commons/categorias, volume −/+ mantido) e
  `npm run check` inteiro verde. Preparado localmente,
  aguardando escolha dele e aprovação para publicar; nada
  enviado ao GitHub, sem deploy e sem SQL nesta etapa, e a
  correção do Caderno livre acima não foi desfeita nem misturada
  além de manter o check verde. **Não testado:** o celular e a
  web de Genildo, nem a audição dele das candidatas.

### Música da História: as 3 escolhidas, só na cronologia (18 dez 2026, preparado localmente)

- Genildo escolheu da lista de 18: **nº 6 Abertura 1812**
  (Tchaikovsky, m. 1893, Skidmore College Orchestra, 16:39,
  gravação liberada em domínio público pelo Musopen), **nº 13
  Curse of the Scarab** e **nº 14 Noble Race** (Kevin MacLeod,
  CC BY 3.0). Licenças e endereços de transmissão conferidos de
  novo na API do Wikimedia Commons em 18 dez 2026; crédito curto
  com licença visível no controle, ligado à página da fonte.
- **Regra firme dele:** estas músicas são apenas do módulo de
  História — cronologia, cards passando e mapa, parecendo um
  filme — e **não tocam quando a tela do texto bíblico está
  acionada**. Serviço próprio
  (`src/dalet/services/historiaMusicService.ts`), fora do player
  da leitura: ao montar o módulo da cronologia toca; ao desmontar
  (Leitor ou qualquer outra tela) pausa e solta o arquivo, para
  não tocar nem baixar por trás. Uma pausa a outra: a da História
  pausa a da leitura ao começar, e tocar a da leitura para a da
  História.
- Controle discreto no topo da cronologia: parar/continuar,
  escolha entre as três (botões 1/2/3) e volume fino −/+; faixa,
  parada e volume persistem (`dalet_historia_music_prefs_v1`) —
  parado pelo usuário, reabrir continua parado. Ao terminar uma
  faixa, passa para a próxima das três, voltando à primeira.
  Transmissão progressiva do Commons só ao tocar; nada baixa ao
  abrir o aplicativo. Som automático recusado pelo navegador
  vira estado honesto "bloqueada", com botão Tocar visível.
- **Provas e limites honestos:** prova de áudio em 37
  verificações (10 novas das 3 faixas, licenças/créditos,
  sequência, parada persistida, bloqueio honesto, saída soltando
  o arquivo, pausa mútua e ciclo de vida do módulo) e
  `npm run check` inteiro verde. Publicação de tudo aprovada por
  Genildo em 18 dez 2026 às 15:12 -03 (Caderno livre, retirada
  das rejeitadas e as 3 escolhidas). **Não testado:** o celular e a web de Genildo — som
  automático, transmissão da faixa longa e a parada ao sair para
  o texto bíblico no aparelho só o uso dele prova.

### Música na barra de baixo, sem barra em cima (18 dez 2026, preparado localmente)

- Pedido de Genildo às 15:20 -03: a barra de música ocupava mais
  um espaço em cima do painel; reaproveitar a barra de baixo dos
  cards — onde para os cards e fica a velocidade — pondo nela a
  música: de um lado o que é da música, do outro o que é da
  velocidade dos cards.
- **Cards:** uma barra só embaixo. À esquerda, o grupo da música
  (parar/continuar, nome da faixa com crédito curto visível sob
  ele e ligado à fonte, botões 1/2/3 das três escolhidas e volume
  fino −/+ com porcentagem a partir de 420px); à direita, o grupo
  dos cards (anterior, pausar/continuar, velocidade −/+, contador,
  anotar, próximo), cada grupo juntinho por dentro, com divisor
  discreto em tela larga. No celular os grupos empilham dentro da
  mesma barra (música em cima, cards embaixo centrados), sem
  estourar 320px nem rolagem horizontal; na web ficam lado a lado
  quando cabem. Em tela cheia, a mesma barra dentro dela, com
  cards, linha e legenda subindo no celular para não ficar atrás
  da barra mais alta. A pasta isolada recebe o grupo pronto pela
  ponte (`renderControlesMusica`), sem conhecer o serviço.
- **Mapa:** sem barra extra em cima. Pílula discreta e recolhida
  embaixo, à esquerda, acima do crédito do fundo — do outro lado
  ficam anotar e tela cheia — mostrando parar/continuar, a faixa
  e abrir; expandida, mostra o mesmo grupo da música, com a
  escolha de recolher/expandir persistida
  (`dalet_historia_music_painel_mapa_v1`). Vale também na tela
  cheia do mapa, pois mora dentro da moldura dele.
- **Espaço ganho na primeira tela:** some a barra de cima
  (~73px com o crédito). No celular a barra de baixo cresce de
  ~46 para ~86px (dois grupos empilhados): ganho líquido de
  ~33px, orçamento do título aos controles de ~488px de conteúdo.
  Na web larga a barra de baixo segue numa fileira só (~56px):
  ganho de ~67px. Em larguras médias (640–1023px) os grupos
  empilham e o ganho é de ~25px.
- **Comportamento aprovado intacto:** as 3 escolhidas só no
  módulo de História, param ao sair para o texto bíblico,
  parada/faixa/volume persistem, uma música pausa a outra e som
  automático bloqueado mostra "Tocar a música" na barra e na
  pílula do mapa; erro de carregamento com aviso honesto.
- **Provas e limites honestos:** provas da Linha do Tempo e de
  áudio atualizadas (barra única, orçamentos de largura e altura,
  sem barra em cima, pílula recolhida no mapa, crédito curto) e
  `npm run check` inteiro verde. Publicação aprovada por Genildo
  em 18 dez 2026 às 15:23 -03. **Não testado:** o celular e a
  web de Genildo — barra empilhada no aparelho, pílula do mapa e
  tela cheia só o olho dele prova.

### Uma imagem própria para cada card, sem repetição (18 dez 2026, preparado localmente)

- Pedido de Genildo às 15:32 -03: analisar todos os cards da
  Linha do Tempo; nenhum card repetido, nenhuma imagem de capa
  repetida; cada card com imagem diferente, de acordo com o
  título, no gráfico das imagens que ele já mandou e das já
  criadas. Ele via repetição, por exemplo em Juízes.
- **Auditoria:** 84 eventos usavam só 26 imagens distintas. Só 9
  eventos tinham capa própria (Queda/Éden, Dilúvio, Babel, Mar
  Vermelho, Jordão/Jericó, Sansão, Nascimento, Última semana e
  Pentecostes); os outros 75 dividiam as 17 capas de era —
  Juízes 8 cards com a mesma imagem, Reinos e Profetas 7 cada,
  Êxodo 6, Exílio/Retorno/Atos 5 cada, Patriarcas/Monarquia/
  Intertestamentário/Jesus/Igreja hoje 4 cada, Igreja antiga/
  Idade Média/Reforma 3 cada e Conquista 2. Só Criação já era
  única na prática.
- **Correção:** cada um dos 84 eventos tem imagem própria em
  `IMAGEM_POR_EVENTO`, sem reserva de capa de era. Reaproveitadas
  26 imagens que já eram únicas e combinavam com o título (as 9
  próprias e 17 de era postas só no evento que elas retratam:
  Abraão no Chamado, Moisés com as tábuas no Sinai, Josué nas
  Campanhas, Gideão com as tochas, Davi, os dois tronos na
  Divisão, profeta pregando em Isaías, exilados junto ao rio na
  Vida no exílio, caravana no Édito de Ciro, rua grega em
  Alexandre, Jesus na Galileia, Paulo nas Viagens, igreja em casa
  nos Pais, biblioteca medieval na Escolástica, Lutero pregando
  com a prensa nas 95 teses e multidão de hoje no Pentecostalismo).
  Criadas 58 imagens novas, uma por card restante — todos os
  juízes um a um, reis, profetas, guerras, deportações, retorno,
  Jesus, Atos, igreja, Reforma e hoje — no mesmo estilo
  cinematográfico escuro/dourado, sem texto dentro da imagem,
  rosto inteiro, sem nudez. Conferidas visualmente em folhas de
  contato, uma a uma contra o título.
- **Peso:** novas em WebP 960×540, média de 66 KB e maior de
  90 KB; total das 58 novas de 3,79 MB. Pasta inteira com
  6,84 MB (84 capas, capa do módulo e fundo), nenhuma capa acima
  de 150 KB. Carregamento como já era: fileira visível já,
  próximo pré-carregado, resto preguiçoso — o peso total não
  baixa ao abrir. Binários locais até a aprovação de publicar;
  na publicação, upload das imagens antes do código, como nas
  etapas anteriores.
- **Provas e limites honestos:** prova nova na Linha do Tempo
  conferindo 84 eventos, 84 imagens distintas, arquivo existente
  para cada uma e teto de 150 KB, sem reserva de capa de era;
  prova em 170 verificações e `npm run check` inteiro verde.
  Publicação aprovada por Genildo em 18 dez 2026 às 15:41 -03;
  as 58 imagens subiram por upload no GitHub antes do código.
  **Não testado:** o celular e a web de Genildo — cada imagem no
  card pequeno, no popup e na tela cheia só o olho dele prova.
  Observações da conferência visual: na Páscoa a marca de sangue
  na porta saiu em forma de cruz; nas tábuas do Sinai, já
  existentes, há sinais que imitam escrita.

## Igreja no Brasil detalhada e botão Pesquisa por IA (18 dez 2026, preparado localmente)

- Pedidos de Genildo às 16:30 -03: (1) junto à Linha do Tempo,
  a igreja no Brasil com riqueza de detalhes — pentecostalismo,
  igrejas que chegaram e foram implantadas, pentecostais e
  neopentecostais; (2) em cada card aberto, botão de pesquisa
  por IA com resposta detalhada processada a partir do que há
  na internet. Preparado localmente, sem publicar: nada enviado
  ao GitHub, sem deploy, sem SQL, sem contas, sem gasto e sem
  mexer com chaves. Main publicada: 365e6da.
- **Sequência da igreja no Brasil dentro da era existente**
  ("Da Reforma até hoje", sem menu nem era duplicados; filtros,
  busca, mapa, música e persistência intactos). O card genérico
  "O evangelho chega e cresce no Brasil" virou o card dos
  huguenotes (mesmo id e mesma imagem, sem duplicar), e entraram
  9 cards novos, total de 93 eventos: Catolicismo colonial
  (1500–1822); Huguenotes na Guanabara (1555–1560);
  Protestantes históricos se implantam (1810–1882: anglicanos,
  luteranos de imigração, Kalley/congregacionais 1855,
  Simonton/presbiterianos 1859, metodistas, batistas 1882);
  Congregação Cristã (1910, Francescon, Santo Antônio da
  Platina e Brás); Assembleia de Deus em Belém (1910–1918, Berg,
  Vingren, Celina Albuquerque, nome registrado em 1918);
  Expansão pentecostal (cerca de 1911–1950); Segunda onda
  (1951–1964: Quadrangular, Brasil para Cristo 1955/1956 com
  divergência declarada, Deus é Amor 1962, Casa da Bênção 1964);
  Neopentecostalismo (1976–1986: Sara Nossa Terra, Universal
  1977, Graça 1980, Renascer 1986, com críticas e defesas
  declaradas sem tomar partido); Templos, televisão e novas
  igrejas (cerca de 1990–hoje: Mundial 1998, megatemplos,
  mídia); Pentecostalismo no Brasil hoje em números (Censos
  IBGE 2010 e 2022, com limite declarado: censo conta
  declarantes, não membros). O card do pentecostalismo mundial
  continua como panorama global. Fato, tradição e interpretação
  separados; selo curto de fonte histórica; lugares reais com
  coordenadas, sem rota nova inventada.
- **Imagens:** 9 capas novas próprias, uma por card novo, no
  mesmo gráfico escuro/dourado, sem texto na imagem, rosto
  inteiro, WebP 960×540 entre 43 e 79 KB; prova confere 93
  eventos com 93 imagens distintas. Binários locais até a
  aprovação; na publicação, upload das imagens antes do código.
- **Botão "✦ Pesquisa por IA" em todo card aberto** (popup, tela
  cheia enciclopédia, janela flutuante e assunto aberto dentro
  da tela cheia da cena/mapa, inclusive parada do mapa): manda
  título, era, data, resumo, detalhe, pessoas, lugares e
  referências para a rota nova do servidor
  `/api/linha-tempo/pesquisa-ia`, que reaproveita o provedor e a
  chave já existentes (chave só no servidor) e a trava por IP.
  O servidor consulta fontes reais na internet pela API pública
  da Wikipédia em português (sem chave e sem custo), até 3
  páginas, e a IA processa ficha + fontes; as fontes exibidas
  são só as realmente consultadas, com link. Se a consulta
  falhar, a resposta declara que veio só da ficha e o selo muda.
  Carregamento, erro honesto com "Tentar de novo", selo curto
  de IA e resposta fechável sem perder o lugar; não substitui a
  ficha curada. Limite honesto: a busca fundamentada do próprio
  provedor de IA não foi ligada porque nos modelos atuais ela
  não entra no plano gratuito — gastar com isso é decisão de
  Genildo; o caminho real sem custo é o usado aqui (fontes
  públicas consultadas no servidor), e ampliar as fontes
  (IBGE, bibliotecas abertas) é lote seguinte.
- **Provas e limites honestos:** prova da Linha do Tempo em 172
  verificações (2 novas: sequência do Brasil e botão de
  pesquisa com fontes reais) e `npm run check` inteiro verde.
  Publicação aprovada por Genildo em 18 dez 2026 às 16:33 -03;
  as 9 imagens subiram por upload no GitHub antes do código.
  **Não testado:** celular e web de Genildo, e a resposta da IA
  com a chave real do servidor — localmente sem chave, a rota
  responde o erro limpo já existente.

## Mapa antigo: protótipo local (18 dez 2026, 16:55 -03, sem publicar)

- Genildo aprovou preparar localmente, a partir da imagem de
  referência dele (mapa bíblico esculpido, pergaminho/areia, mar
  azul-escuro, marcadores dourados, bússola, card do lugar), um
  fundo novo **“Mapa antigo”** no mapa único do Atlas, ao lado de
  Mapa, Relevo e Satélite — sem outro mapa nem motor duplicado, e
  sem usar a ilustração como mapa ou fundo fixo (ela tem erros de
  escrita, “GALRLEIA”/“SIAZARIA”; aqui os nomes são os reais).
- **Como ficou:** o mesmo estilo vetorial do fundo Mapa recolorido
  na hora — terra em pergaminho/areia, mar azul-escuro profundo,
  costa destacada em dourado, nomes de regiões e cidades legíveis
  em marrom sobre halo de pergaminho, detalhe moderno fora (ruas
  menores, pontos de interesse, números de casa). Relevo sombreado
  de verdade e terreno 3D de dados abertos de altura do
  **Mapterhorn** (Terrarium, crédito visível no canto ligado a
  mapterhorn.com/attribution, junto do crédito do OpenStreetMap;
  crédito completo também no texto das rotas). Marcadores dourados
  com o anel na cor da rota e rótulo escuro com texto dourado;
  rotas, paradas, animação, tela cheia, painel recolhido e era
  combinando com a rota seguem funcionando nos dois lugares do
  mapa (Atlas e Linha do Tempo), pois é o mesmo componente.
- **Inclinação e bússola:** ao escolher o fundo, o mapa inclina
  suave (42°) como na referência; a bússola dourada com “N” no
  canto alterna entre inclinado e plano, e a escolha persiste
  (`dalet_atlas_antigo_plano_v1`), como a escolha do fundo
  (`dalet_atlas_basemap_v1`). Nos outros fundos o mapa volta ao
  plano e a pintura original do estilo é restaurada exatamente.
- **Peso e rapidez:** a fonte de altura só é criada na primeira
  escolha do fundo — nada baixa ao abrir o aplicativo nem nos
  outros fundos. Blocos só da região visível, resolução limitada
  (maxzoom 10, blocos WebP de 512px): ordem de 0,3–1,2 MB na
  primeira vista de uma região nova, depois o navegador
  reaproveita. Uma fonte só para relevo e terreno, para não
  baixar os dados duas vezes. Se os blocos de altura falharem
  repetidamente, o fundo cai para o próximo (Mapa) com aviso
  honesto, como já acontece com o Relevo; sem o estilo vetorial,
  Mapa antigo cai para o Relevo com aviso.
- **Provas e limites honestos:** 6 verificações novas na prova da
  Linha do Tempo (178 no total) e `npm run check` inteiro verde.
  Publicação aprovada por Genildo em 18 dez 2026 às 17:02 -03.
  **Não testado:** celular e web de Genildo, nem prova visual do
  protótipo neste ambiente (sem navegador local) — o visual
  esculpido, a inclinação e o peso no aparelho só o olho dele
  prova. O que não dá para igualar da ilustração: a costa
  esculpida à mão e o card desenhado na imagem; aqui é mapa real,
  arrastável e aproximável, com lugares nas coordenadas certas,
  vestindo o estilo antigo.

## Mapa antigo: pergaminho em toda a terra e troca sem tela branca (18 dez 2026, 17:13 -03, preparado localmente)

- Verificação visual ao vivo do fundo publicado (captura
  1920 × 959) mostrou dois defeitos, e Genildo aprovou preparar a
  correção localmente, sem publicar.
- **Terra escura no norte — causa:** a base da terra é o
  `background` do estilo vetorial, que estava azul-escuro
  (`#0a2e44`); as coberturas translúcidas (mata, grama, parque)
  deixavam Europa e Turquia em ardósia/castanho-esverdeado,
  enquanto o deserto do sul, com areia opaca, ficava em
  pergaminho. **Correção no conjunto:** base em pergaminho
  (`#d8bd8a`), toda cobertura em tons de areia quase opacos
  (mata/parque, grama, gelo, pântano, residencial e demais usos,
  prédios e extrusão 3D), padrão de desenho removido, relevo
  natural do estilo bem lavado como textura, relevo sombreado
  por cima, mar azul-escuro, costa dourada e nomes em marrom
  sobre halo de pergaminho em todos os zooms e regiões; detalhe
  moderno fora também em túneis, pontes, escudos e setas.
- **Tela branca ao voltar ao Mapa — causa:** a restauração
  gravava todas as propriedades recoloridas em todas as camadas,
  inclusive propriedade inválida para o tipo da camada (por
  exemplo `background-color` numa camada `fill`), o que faz o
  MapLibre lançar erro e derrubar a tela. **Correção:** a
  restauração só grava propriedade válida para o tipo de cada
  camada e a troca de fundo pede redesenho imediato
  (`triggerRepaint`), valendo para qualquer ordem de troca entre
  Mapa, Mapa antigo, Relevo e Satélite, sem perder era, rota ou
  painel. Inclinação, bússola, escolha persistida, leveza,
  crédito visível e falha honesta mantidos.
- **Provas e limites honestos:** 3 verificações novas na prova da
  Linha do Tempo (base em pergaminho e coberturas em areia,
  restauração só com propriedade válida, redesenho na troca) e
  `npm run check` inteiro verde. Publicação aprovada por Genildo
  em 18 dez 2026 às 17:18 -03. **Não testado:** celular e web de
  Genildo — o pergaminho em toda a terra e a troca repetida de
  fundos no aparelho só o olho dele prova.

## Pesquisa por IA: diagnóstico do erro ao vivo e correção (18 dez 2026, preparado localmente)

- Fato ao vivo às 17:24 -03: cards da igreja no Brasil e botão
  "Pesquisa por IA" presentes; ao clicar, "Pesquisando…" e depois
  "A IA não respondeu agora. Tente de novo em instantes…", sem
  resposta, selo nem fontes. Essa é exatamente a mensagem do
  código `provider_error` do provedor: a rota nova existe no
  servidor publicado, passou origem/trava/validação e chegou à
  IA; quem falhou foi a chamada ao provedor. Não é rota ausente,
  import sem `.ts`, chave ausente/recusada, cota nem modelo
  aposentado — cada um desses tem mensagem própria e diferente.
- Causa provável, com evidência no código: o provedor só tentava
  os modelos reserva em modelo indisponível (404). Falha
  transitória no modelo principal (503/indisponível, erro
  interno, tempo esgotado de 45s, rede) virava direto o erro
  genérico. A rota nova ainda somava consulta à Wikipédia (até
  8s) + prompt maior (ficha + 3 trechos de 1.800 caracteres) +
  provedor de até 45s, encostando no teto de 60s da função
  publicada — combinação que a rota do assistente não tinha.
  Sem log do servidor publicado, o status exato daquela chamada
  não é afirmável daqui; o log novo registra modelo, status e
  código conhecido, sem segredo nem mensagem bruta.
- Correção no conjunto: falha transitória tenta os modelos
  reserva (vale para todas as rotas de IA); pesquisa com
  orçamento de tempo próprio — fontes até 5s, primeira tentativa
  até 25s, segunda tentativa enxuta sem os trechos até 20s,
  saída menor; trechos das fontes de 1.800 para 1.200 caracteres.
  Se mesmo assim o provedor falhar de forma transitória, a
  resposta degrada com honestidade: ficha curada + fontes
  realmente consultadas, selo declarando que a IA não respondeu,
  sem fingir resposta de IA. Erro de configuração (chave, cota,
  modelo, IA não ligada) continua erro limpo próprio.
- Se voltar a falhar como erro de configuração, o que conferir
  no painel, sem mandar valor nenhum na conversa: Vercel →
  projeto dalet-estudos → Settings → Environment Variables —
  existe `GEMINI_API_KEY` no ambiente Production e, se houver
  `GEMINI_MODEL`, ele é um modelo gratuito atual; depois de
  qualquer troca de variável, republicar para valer.
- **Provas e limites honestos:** prova nova com provedor falso
  (primeiro modelo 503, reserva responde) e `npm run check`
  inteiro verde; Linha do Tempo em 182 verificações. Publicação
  aprovada por Genildo em 18 dez 2026 às 17:36 -03. **Não
  testado:** o servidor publicado com a chave real — só a
  publicação e um clique novo provam a resposta com fontes.

## Mapa extremamente leve nos quatro fundos (18 dez 2026, preparado localmente)

- Relato de Genildo às 17:38 -03: mapa na web muito lento,
  principalmente o Mapa antigo, meio travando. Pedido: tirar os
  gargalos e deixar o módulo do mapa extremamente leve em
  qualquer um dos quatro fundos.
- **Gargalos medidos, ordenados:** (1) blocos de altura do Mapa
  antigo de 150–250 KB cada (amostras reais do Mapterhorn em
  zoom 6/8/10), ~15 por vista web = 2,3–3,7 MB só de altura,
  somados a terreno 3D + relevo sombreado sobre o mesmo dado;
  (2) canvas em pixelRatio 1,5 numa janela de 1920×959 =
  4,14 milhões de pixels por quadro em todos os fundos;
  (3) nos fundos Relevo/Satélite, as 86 camadas vetoriais de
  desenho do estilo (111 no total) continuavam desenhadas por
  baixo da imagem, sem aparecer; no Mapa antigo, relevo natural
  do estilo, prédios/extrusão 3D, contornos de rua duplicados e
  detalhe moderno desenhavam junto; (4) blocos de imagem de
  256px: ~45 por camada e vista (~26 KB relevo, ~25 KB satélite
  por bloco amostrado); (5) animação de rota com camada de
  brilho borrada redesenhada a cada quadro, linha a ~30/s,
  câmera a cada 120ms e estado a ~10/s re-renderizando a vista;
  (6) arrastar com cartão aberto re-renderizava a vista a cada
  evento de movimento; (7) troca de fundo clonava o estilo
  inteiro 111 vezes (getStyle dentro do laço); (8) fade de
  ladrilho/rótulo e colisão de rótulo entre fontes segurando
  quadros extras; sombras de texto nos rótulos HTML repintando
  a cada movimento. Blocos vetoriais amostrados: 105–146 KB por
  bloco, ~15 por vista — custo de rede do fundo Mapa que não
  some sem trocar a fonte; o desenho por quadro é que caiu.
- **Correção, mantendo o visual aprovado:** altura declarada
  tileSize 1024/maxzoom 9 — blocos um nível acima, esticados,
  ~6 por vista web em vez de ~15, relevo um pouco mais macio;
  terreno com exagero 1 e relevo sombreado 0,5; canvas contido
  por área (área grande pixelRatio 1 = 1,84 Mpx, −56%; média
  1,15; pequena 1,35); fundos de imagem escondem o vetor de
  desenho e mantêm só nomes de lugar/água; Mapa antigo esconde
  relevo natural, prédios/3D, contornos duplicados, túneis,
  pontes e detalhe moderno; imagem de relevo/satélite declarada
  512 (~15 blocos por vista, nomes continuam nítidos em 256);
  animação sem brilho borrado, linha a ~20/s, câmera a cada
  160ms, estado a ~7/s; cartão acompanha a câmera a ~20/s;
  troca de fundo lê o estilo uma vez; fadeDuration 0 e
  crossSourceCollisions false; sombras de texto dos rótulos
  fora. Pergaminho, relevo, inclinação, bússola, rotas, paradas,
  painel recolhido, era com rota, tela cheia, print para
  anotações, música, troca sem tela branca, persistência e
  crédito visível intactos.
- **Limite honesto:** o Mapa antigo continua o fundo mais
  pesado dos quatro — é o único com terreno 3D + relevo
  sombreado + vetor recolorido; a diferença caiu muito, mas não
  é igualdade fingida. Sem prova no celular e na web de
  Genildo: fluidez ao arrastar, aproximar, trocar de fundo e
  animar a rota no aparelho dele só o uso dele prova.
- **Provas:** 9 verificações novas de orçamento na Linha do
  Tempo (191 no total) e `npm run check` inteiro verde.
  Publicação aprovada por Genildo em 18 dez 2026 às 17:55 -03,
  junto do botão “Linha do Tempo” no mapa do texto.

## Um mapa só: botão “Linha do Tempo” no mapa do texto (18 dez 2026, preparado localmente)

- Print do celular de Genildo às 17:52 -03: o mapa aberto a
  partir do texto bíblico ainda tinha o card de baixo para cima
  com eras e deslize, enquanto no mapa da Linha do Tempo esse
  card não existe mais. Pedido: não pode ser um mapa aqui e
  outro lá, com duas funcionalidades desencontradas; no mapa do
  texto tem que haver botão para ir à tela da Linha do Tempo
  Bíblica, onde estão o mapa e os cards.
- **Auditoria das diferenças:** é o mesmo componente e o mesmo
  motor nos dois lugares, com fundos, era, rota e escolha de
  fundo compartilhados e persistidos. Diferenças legítimas de
  contexto: no Atlas/texto, o cartão de baixo com deslize de
  eras, eventos da época e Raio-X da cidade tocada; na Linha do
  Tempo, mapa limpo sem card de baixo, controle de rota
  recolhido com animação, música, print para anotações e tela
  cheia do hospedeiro. Desencontro corrigido: faltava o caminho
  claro de um lugar ao outro preservando o contexto — e o nome
  da era truncava no cartão de baixo (“Patri…” no print).
- **Botão “Linha do Tempo”** no canto do mapa do texto/Atlas,
  celular e web: leva direto à cronologia no modelo Mapa, com
  a era e a rota que a pessoa estava vendo e, havendo parada
  tocada, o card dela aberto. A chegada é consumida uma vez;
  a volta ao texto continua pelo Leitor, como já era. Na Linha
  do Tempo o mapa continua limpo, sem card de baixo.
- **Provas e limites honestos:** 4 verificações novas na prova
  da Linha do Tempo e `npm run check` inteiro verde, junto da
  leveza do mapa preparada antes, sem desfazê-la. Publicação
  aprovada por Genildo em 18 dez 2026 às 17:55 -03. **Não
  testado:** celular e web de Genildo — botão, chegada com
  contexto e volta ao texto no aparelho só o olho dele prova.

## Aba de baixo do mapa sem travar e tela cheia visível (18 dez 2026, 18:03 -03, preparado localmente)

- Print do celular de Genildo às 18:03 -03: a aba que sobe de
  baixo no mapa do texto/Atlas (cartão de eras com deslize) ficou
  travada aberta, sem seta/alça de esconder aparecendo, e
  escondeu o botão de tela cheia.
- Causa: a alça ficava ABAIXO do cabeçalho de eras (nome, deslize
  e chips) e o teto de altura do cartão recolhido (148px) a
  cortava fora da área visível; o estado expandido nem persistia.
  E o mapa do texto/Atlas não tinha botão de tela cheia próprio —
  só o da cronologia — e os controles da direita não tinham
  camada acima da aba.
- Correção no conjunto: alça no TOPO da aba, sempre visível, com
  toque de 48px e texto (Eras e época/Sobre esta época/Recolher);
  três estados — oculta (só a alça), resumo (era, deslize e
  chips) e expandida (conteúdo) — tocando alterna e arrastando
  para baixo esconde um nível e para cima mostra um nível; o
  estado persiste em `dalet_atlas_cartao_v1` como o usuário
  deixar. Tocar numa cidade continua expandindo.
- Botão de tela cheia do próprio mapa do texto/Atlas na coluna da
  direita, acima da aba (z-30), visível e tocável com a aba
  aberta ou fechada nos quatro fundos, com alternativa de
  expandir na página sem fullscreen; na Linha do Tempo continua
  o botão do hospedeiro, sem duplicar. Crédito do fundo saiu de
  trás da coluna da direita no celular. Cartão do lugar bíblico
  com alça de verdade (tocar ou arrastar para baixo fecha) e
  camada abaixo dos controles. Abas comuns auditadas: usam a
  casca `DaletBottomSheet`, com alça no topo, arrastar e fechar —
  sem o mesmo travamento.
- **Provas e limites honestos:** 4 verificações novas na prova da
  Linha do Tempo e `npm run check` inteiro verde. Publicação
  aprovada por Genildo em 18 dez 2026 às 18:04 -03. **Não
  testado:** celular e web de Genildo — alça, arrastar, tela
  cheia e estado guardado no aparelho só o olho dele prova.

## Cartão do Atlas sem corte preso (18 dez 2026, preparado localmente)

- Print da web de Genildo às 18:16 -03: o cartão do mapa do
  Atlas parecia preso — a fileira de chips das eras cortada em
  “Juí…” na borda e o texto de baixo sem o começo (“época;
  toque numa cidade…”).
- Causas: a faixa de eras rolava com a barra escondida e sem
  setas, sem caminho com o mouse para alcançar as últimas eras;
  e a rolagem interna do conteúdo guardava a posição ao trocar
  de era ou expandir, abrindo o texto pelo meio.
- Correção no conjunto: setas nas pontas da faixa, barra fina
  visível, roda do mouse rolando a faixa, chip da era ativa
  entrando na vista, teclado alcançando todos os chips e
  conteúdo voltando ao topo ao trocar de era/cidade ou expandir,
  com respiro no topo e quebra de palavra. Mesmo cuidado na
  faixa de eras da cronologia; auditadas as demais fileiras de
  chips do mapa e da cronologia — as de rota já quebram linha.
  Alça de recolher, mapa leve, botão Linha do Tempo e tela
  cheia acessível intactos.
- **Provas e limites honestos:** 3 verificações novas na prova
  da Linha do Tempo e `npm run check` inteiro verde. Publicação
  aprovada por Genildo em 18 dez 2026 às 18:22 -03. **Não
  testado:** celular e web de Genildo — setas, roda do mouse e
  texto inteiro no aparelho só o olho dele prova.

## Lista de rotas organizada por era (18 dez 2026, preparado localmente)

- Print da web de Genildo às 18:57 -03: a lista do lado direito
  do mapa estava desorganizada — “Viagens de Paulo” no topo,
  1ª/2ª/3ª viagem e Roma, e só depois Abraão, Jacó, José,
  Êxodo, fora de ordem cronológica e sem agrupar por era.
- Correção no conjunto: fonte única `agruparRotasPorEra` em
  `atlasTimeline.ts` — eras na ordem cronológica das 17, título
  da era separando cada grupo, rotas em ordem do relato dentro
  do grupo (fuga ao Egito antes do ministério de Jesus; Pedro e
  Filipe antes das quatro viagens de Paulo juntas em Atos, na
  ordem 1ª, 2ª, 3ª e Roma, e Apolo depois; Êxodo só na era
  dele). Era sem rota animável não vira grupo vazio. A opção
  “Viagens de Paulo (as quatro)” ficou dentro do grupo de Atos,
  antes da 1ª viagem, preservando ver as quatro linhas juntas.
- Mesma fonte nos dois lugares: lista da direita do mapa do
  texto (rolável por dentro até a última rota, barra fina
  visível, mouse/toque/teclado, cor de cada rota mantida) e
  chips do painel recolhido da cronologia, agrupados com título
  curto da era. Tocar numa rota continua animando e apontando a
  era dela. Auditado o seletor do Workspace do Atlas: conjunto
  próprio de 5 rotas já em ordem cronológica, sem desencontro.
- **Provas e limites honestos:** 4 verificações novas na prova
  da Linha do Tempo e `npm run check` inteiro verde. Publicação
  aprovada por Genildo em 18 dez 2026 às 19:05 -03. **Não
  testado:** celular e web de Genildo — ordem, rolagem até a
  última rota e toque no aparelho só o olho dele prova.

## Tabernáculo animado: trajeto do sacerdote (18 dez 2026, preparado localmente)

- Pedido de Genildo às 19:22 -03: na página Tabernáculo e Templo
  do módulo História, mantendo as informações que já existem,
  animação do sacerdote entrando, no gráfico escuro/dourado das
  imagens dele, imagens uma a uma animadas como o processo do
  mapa — carregando aos poucos, por camadas, leve no celular e
  no PC fraco.
- Trajeto com 11 paradas: chegada ao átrio (cortinas ao redor),
  porta do átrio, altar do holocausto, bacia de bronze, entrada
  da tenda, Lugar Santo, candelabro, mesa dos pães, altar do
  incenso e o véu, Santo dos Santos e arca. Honestidade do
  relato declarada na parada: só o sumo sacerdote, uma vez por
  ano, no Dia da Expiação (Lv 16).
- Funcionamento: câmera avançando com aproximação lenta e
  cruzamento para a cena seguinte; tocar/pausar e velocidade
  −/+ (0,5x–2x) persistidos (`dalet-tabernaculo-tocando-v1`,
  `dalet-tabernaculo-velocidade-v1`); jeito livre pelos chips
  das paradas; tela cheia só símbolo, com expansão na página
  como alternativa; pausa fora da tela e com aba escondida;
  movimento reduzido não anima sozinho. “Detalhes desta peça”
  abre a ficha que já existe na página (13 itens preservados,
  sem duplicar conteúdo nem módulo) e a referência abre no
  Leitor pela ponte do módulo.
- Imagens: 4 cenas-base geradas para o projeto no estilo
  escuro/dourado, sem texto dentro da imagem e rosto inteiro
  (átrio por fora, altar e bacia, Lugar Santo, Santo dos
  Santos com a arca), das quais saíram 11 recortes WebP
  960×540 em `src/assets/images/tabernaculo/`, entre 52 e
  79 KB cada, 758 KB no total da pasta. Leve por camadas: só a
  cena atual e a próxima carregam (primeira vista ≈ 140 KB);
  sem vídeo. Origem registrada aqui, sem selo sobre a imagem.
- Arquivos: `src/dalet/tabernacle/TabernaculoAnimado.tsx` novo,
  `TabernacleWorkspaceView.tsx` (animação no topo da planta,
  informações existentes preservadas abaixo),
  `scripts/check-linha-tempo.ts` (4 verificações novas, 210 no
  total) e as 11 imagens.
- **Provas e limites honestos:** `npm run check` inteiro verde.
  Publicação aprovada por Genildo em 18 dez 2026 às 19:25 -03;
  imagens enviadas por upload ao GitHub. **Não testado:**
  celular e web de Genildo — fluidez,
  toque nas paradas e tela cheia no aparelho só o olho dele
  prova. As cenas são ilustração didática gerada, não
  reconstrução arqueológica exata.

## Tabernáculo animado: cenas coerentes e margens largas (18 dez 2026, preparado localmente)

- Revisão de Genildo no aparelho às 19:45 -03, parada por
  parada. Mantidas as aprovadas: chegada ao átrio, porta do
  átrio, bacia de bronze com o sacerdote lavando as mãos,
  Lugar Santo, candelabro acendendo as lâmpadas, mesa dos
  pães, Santo dos Santos de joelhos e arca da aliança.
- Três imagens reconstruídas no mesmo gráfico escuro/dourado,
  sem texto na imagem e rosto inteiro, substituindo os mesmos
  nomes em `src/assets/images/tabernaculo/` (WebP 960×540):
  `altar-holocausto.webp` (sacerdote cuidando do sacrifício no
  altar com fogo e oferta, sem bacia em destaque),
  `entrada-tenda.webp` (sacerdote caminhando de costas para a
  cortina da entrada da tenda) e `altar-incenso-veu.webp`
  (sacerdote queimando incenso no altar de ouro diante do véu,
  sem candelabro). Análise das 11 paradas contra título e
  relato não achou outra incoerência além dessas três.
  Amostra atualizada em `~/workspace/amostra-tabernaculo-animado.jpg`.
- Margens na web: a página tinha muito espaço lateral e a cena
  ficava só no centro por causa do teto estreito do contêiner
  geral. `tabernaculo-templo` ganhou exceção no
  `CentralWorkspace.tsx` como a cronologia (sem teto de
  1160px; celular como estava) e a vista usa a largura toda
  até 1440px; enquadramento da cena ancorado em 35% da altura
  para o rosto não cortar na cena larga. Sem rolagem
  horizontal; trajeto, controles, leveza por camadas e
  informações da página intactos.
- Arquivos: as 3 imagens, `CentralWorkspace.tsx`,
  `TabernacleWorkspaceView.tsx`, `TabernaculoAnimado.tsx`
  (enquadramento), `scripts/check-linha-tempo.ts` e este
  registro. Na publicação, as imagens vão por upload ao
  GitHub substituindo os mesmos nomes.
- **Provas e limites honestos:** 2 verificações novas na prova
  da Linha do Tempo e `npm run check` inteiro verde.
  Publicação aprovada por Genildo em 18 dez 2026 às 19:47 -03;
  imagens enviadas por upload ao GitHub. **Não testado:**
  celular e web de Genildo —
  cenas novas, margens largas e rosto inteiro no aparelho só
  o olho dele prova. As cenas são ilustração didática gerada,
  não reconstrução arqueológica exata.

## Tabernáculo animado: cena livre no celular e tela cheia (18 dez 2026, preparado localmente)

- Print do celular de Genildo às 20:06 -03: muita informação
  sobre a cena (texto da parada, "Detalhes desta peça" e
  referência cobrindo a imagem), controles enormes e
  desorganizados com − e + em duas fileiras, chips das paradas
  comendo a tela, faixa vazia nas margens e botão de tela
  cheia sem funcionar.
- Cena livre: saiu tudo de cima da imagem — gradiente, zona,
  título, texto e botões foram para logo abaixo da cena;
  sobre a imagem só o botão de tela cheia, só símbolo.
- Controles juntinhos e centralizados numa fileira só, como
  na cronologia, com tamanhos em px (`h-[40px]`) para a
  escala de letra do aparelho não estourar a fileira — era
  isso que deixava os círculos enormes e quebrava − e + em
  duas fileiras. Chips das paradas numa faixa só, rolando
  por dentro, com o chip atual trazido à vista, sem comer a
  primeira tela.
- Margens no celular: contêiner geral sem respiro lateral
  para `tabernaculo-templo` e cena com `-mx-4`, completando
  as margens direita e esquerda como a cronologia; web com
  as margens largas já aprovadas.
- Causa da tela cheia: faltava marcar o estado expandido ao
  entrar no fullscreen e escutar a saída (`fullscreenchange`)
  — o navegador até entrava, mas o desenho continuava o da
  página, cena pequena e resto cortado. Corrigido no mesmo
  desenho já provado na cronologia e no mapa: entrar marca
  expandido, sair devolve ao estado anterior, sem fullscreen
  expande na página ocupando `100dvh` com controles dentro.
  Auditados os outros botões parecidos (cards da cronologia,
  mapa da cronologia e mapa do texto/Atlas): já tinham esse
  desenho, sem o mesmo defeito.
- Arquivos: `TabernaculoAnimado.tsx`, `CentralWorkspace.tsx`,
  `scripts/check-linha-tempo.ts` (3 verificações novas) e
  este registro.
- **Provas e limites honestos:** `npm run check` inteiro
  verde. Publicação aprovada por Genildo em 18 dez 2026 às
  20:18 -03. **Não testado:** celular e web de
  Genildo — cena livre, fileira de controles, margens e
  tela cheia no aparelho só o olho dele prova.

## Tabernáculo animado: imagem livre, sem tarja preta (18 dez 2026, preparado localmente)

- Print da web de Genildo às 20:25 -03: a tela da animação
  estava cortada com uma tarja preta grande embaixo — imagem
  só na parte de cima e a faixa preta com título, texto,
  botões e controles comendo metade da tela.
- Causa: a seção inteira tinha fundo preto, a cena era
  limitada a `aspect-[16/8]` com teto de 520px e o bloco de
  informações abaixo (zona, título grande, texto inteiro,
  botões, controles e chips) somava outra metade da vista; o
  cabeçalho grande da página ainda empurrava a cena na
  abertura.
- Correção: a animação abre a página no modo planta, antes
  do cabeçalho — cabeçalho, busca, filtros, planta, catálogo
  e todas as informações continuam logo abaixo, sem perder
  nada e sem duplicar a animação. Cena grande pela altura da
  tela (`clamp` com `100dvh`: celular até 560px, web até
  700px), largura toda com as margens largas já aprovadas e
  margem a margem no celular, sem teto de 520px.
- Faixa abaixo da cena compacta e sem fundo preto na página:
  zona e título curto à esquerda, “Detalhes desta peça” e
  referência à direita, controles juntinhos numa fileira só
  e chips em faixa rolável — cena, título, controles e chips
  na primeira tela ao abrir, na web e no celular pelo
  orçamento de altura. O texto completo da parada fica depois
  dos chips, rolando a página sem empurrar a cena; em tela
  cheia ele sai para a cena dominar, com faixa e controles
  dentro dela como já corrigido.
- Enquadramento por parada: ponto focal conferido cena a
  cena nas 11 paradas (rosto e peça principais inteiros) em
  `objectPosition` e `transformOrigin`, zoom da câmera
  contido de 12% para 5% para não cortar cabeça nem peça na
  cena larga. Cena continua livre, sem informação por cima
  além do botão de tela cheia; trajeto, leveza por camadas e
  tela cheia corrigida intactos.
- Arquivos: `TabernaculoAnimado.tsx`,
  `TabernacleWorkspaceView.tsx`, `CentralWorkspace.tsx`
  (respiro de topo menor no módulo), `scripts/check-linha-tempo.ts`
  (4 verificações novas, 219 no total) e este registro. Sem
  `package-lock`/`dist`/`node_modules` nas mudanças da etapa.
- **Provas e limites honestos:** `npm run check` inteiro
  verde. Publicação aprovada por Genildo em 18 dez 2026 às
  20:34 -03. **Não testado:** celular e web de
  Genildo — cena inteira, primeira tela sem rolar, rosto e
  peça no aparelho só o olho dele prova.

## Tabernáculo e Templo reformulado: imagem por assunto e sem corte (18 dez 2026, preparado localmente)

- Pedido de Genildo às 20:45 -03, com print da web: imagens
  cortadas, painel de detalhe em gaveta cobrindo o índice e
  cortando títulos/textos ao lado, e a mesma imagem do conjunto
  para todas as informações, fora do padrão escuro/dourado dele.
- Auditoria dos 13 assuntos: eram só 4 pranchas claras repetidas
  (conjunto do Tabernáculo ×5, utensílios ×4, Salomão ×2,
  Herodes ×1) e o Templo Pós-Exílico sem imagem nenhuma;
  legendas repetiam o selo de reconstrução; referências com ids
  de livro fora do padrão do aplicativo (psa/2ch/1ki/luk/2ki/
  ezr/hag/joh/act); véu herodiano com medida sem fonte segura;
  pães chamados de ázimos sem o texto dizer; madeira das
  colunas do átrio presumida; datas de Salomão apresentadas
  como certas; jargão de bastidor na tela ("epistêmica",
  "diacronia", contagem de itens no índice).
- Correção: 13 imagens próprias geradas para o projeto, uma por
  assunto combinando com o título, no gráfico escuro/dourado
  dos cards da Linha do Tempo, sem texto na imagem e rosto
  inteiro, WebP 960×540 entre 53 e 144 KB em
  `src/assets/images/tabernaculo/assunto-*.webp`; origem
  registrada aqui, sem selo sobre a imagem, legenda curta com
  selo honesto de reconstrução hipotética uma vez só. Carrega
  só a imagem do assunto aberto e pré-carrega a do próximo.
  Amostra rotulada: `~/workspace/amostra-tabernaculo-assuntos.jpg`.
- Layout sem corte: ficha do assunto na própria página, sem
  gaveta por cima do índice, com assunto anterior/próximo;
  cartões do índice com texto inteiro (sem line-clamp nem
  truncate); planta inteira sem largura mínima de 600px;
  comparação em cartões que quebram linha em vez de tabela
  larga cortada; ficha sem rolagem interna própria. Animação
  do sacerdote grande e livre e informações preservadas.
- Fontes: texto bíblico, história/arqueologia e reconstrução
  hipotética separados em linguagem simples ("O que o texto
  bíblico diz", "História e arqueologia", "O que é
  reconstrução hipotética"); ids de livro corrigidos para o
  padrão do aplicativo; medidas, hebraico e referências
  conferidos assunto a assunto.
- Arquivos: `tabernacleData.ts`, `TabernacleWorkspaceView.tsx`,
  `SanctuaryElementDossierPanel.tsx`,
  `TempleComparisonAndHistoryView.tsx`,
  `TabernacleFloorplanDiagram.tsx`, `scripts/check-linha-tempo.ts`
  (4 verificações novas, 223 no total), as 13 imagens e este
  registro. Sem `package-lock`/`dist`/`node_modules` nas
  mudanças da etapa; na publicação as imagens vão por upload
  ao GitHub.
- **Provas e limites honestos:** `npm run check` inteiro verde.
  Publicação aprovada por Genildo em 18 dez 2026 às 20:48 -03;
  imagens enviadas por upload ao GitHub. **Não testado:**
  celular e web de Genildo — índice,
  ficha, planta e imagens no aparelho só o olho dele prova.
  As cenas são ilustração gerada, não reconstrução
  arqueológica exata.

## Esboço da planta no padrão do aplicativo e imagem nos cards (18 dez 2026, 21:04, preparado localmente)

- Prints da web de Genildo: a planta vista de cima ainda era o
  desenho claro fora do padrão, e os cards dos assuntos do
  índice eram só texto, sem a imagem de cada assunto.
- Esboço atualizado: desenho vetorial no código vestindo o
  gráfico escuro e dourado dos cards — fundo escuro em
  gradiente, linhas douradas, peças em ouro/bronze, véu em
  gradiente roxo, bússola dourada com N, colunas das cortinas,
  fogo e chifres do altar, água da pia, sete chamas da menorá,
  doze pães em duas fileiras, fumaça do incenso, querubins
  sobre a arca e cortina da tenda. Átrio, porta a leste, altar,
  pia, tenda, Lugar Santo, véu, Santo dos Santos e arca, com
  norte/sul/leste/oeste e medidas; rótulos pelo aplicativo,
  inteiros sem corte na web e no celular; peças clicáveis
  abrindo a ficha como já era. As outras três plantas
  (Salomão, Pós-Exílico e Herodes) e a comparação de escala
  vestiram o mesmo padrão; a comparação não corta mais no
  celular. Nenhuma imagem gerada com texto dentro.
- Cards do índice com a respectiva imagem no topo: miniatura
  leve de 480px da imagem própria de cada assunto
  (`mini-assunto-*.webp`, 13 arquivos entre 8 e 17 KB),
  carregamento preguiçoso por camada e proporção 16:9 inteira,
  sem cortar rosto nem peça. Título, texto e medidas inteiros
  sem corte, como já estavam. A imagem grande continua só na
  ficha do assunto aberto, com pré-carga da próxima.
- Arquivos: `TabernacleFloorplanDiagram.tsx`,
  `TabernacleWorkspaceView.tsx`, `tabernacleData.ts`,
  `contracts.ts`, `scripts/check-linha-tempo.ts` (3 verificações
  novas, 226 no total), as 13 miniaturas e este registro. Sem
  `package-lock`/`dist`/`node_modules` nas mudanças da etapa;
  na publicação as miniaturas vão por upload ao GitHub.
  Amostra: `~/workspace/amostra-tabernaculo-esboco-cards.jpg`.
- **Provas e limites honestos:** `npm run check` inteiro verde.
  Preparado localmente, aguardando aprovação dele para
  publicar; nada enviado ao GitHub, sem deploy e sem SQL nesta
  etapa. **Não testado:** celular e web de Genildo — esboço,
  rótulos, cards com imagem e toque nas peças no aparelho só o
  olho dele prova. O esboço é desenho didático esquemático,
  não reconstrução arqueológica exata.

## Imagem 3D lateral validada com nome embaixo de cada peça (18 dez 2026, 21:16, preparado localmente)

- Genildo aprovou os cards com imagem e recusou o esboço da
  planta vista de cima: no lugar dele, imagem do Tabernáculo
  visto de lado em 3D, com as peças nas posições dentro do
  corte lateral, no padrão escuro e dourado. A imagem criada
  na conversa foi validada por ele às 21:16 -03, com o pedido
  do nome das peças embaixo de cada peça.
- A imagem validada entrou otimizada em
  `src/assets/images/tabernaculo/tabernaculo-3d-lateral.webp`
  (1280 × 720, 133 KB, abaixo do teto de 150 KB), inteira sem
  corte (`object-contain`, altura pela proporção), largura
  toda da seção com as margens largas já aprovadas e margem a
  margem no celular pelo contêiner do módulo. Origem: imagem
  gerada para o projeto e validada por Genildo na conversa;
  sem selo sobre a imagem, legenda curta embaixo declarando
  ilustração didática de reconstrução.
- Nome embaixo de cada peça, em etiqueta discreta e legível
  sobre a imagem, tocável e abrindo a ficha da peça: porta do
  átrio, altar de bronze, pia de bronze, candelabro, altar do
  incenso, mesa dos pães, véu e arca da aliança; compartimentos
  átrio, Lugar Santo e Santo dos Santos em etiqueta no topo da
  cena, também tocáveis. No celular a etiqueta inteira cobriria
  a peça e cortaria na margem: fica o número na peça e a
  legenda com os nomes embaixo da imagem, também tocável.
  Etiqueta da peça selecionada acende em dourado.
- Cards dos assuntos com imagem, já aprovados por ele, entram
  junto como preparados na etapa anterior (13 miniaturas
  `mini-assunto-*.webp` entre 8 e 17 KB). Plantas de Salomão,
  Pós-Exílico e Herodes e a comparação de escala mantêm o
  padrão escuro/dourado já preparado, sem duplicar; só a vista
  do Tabernáculo trocou o esboço pela imagem 3D.
- Arquivos: `TabernacleFloorplanDiagram.tsx`,
  `scripts/check-linha-tempo.ts` (228 verificações no total) e
  este registro, mais a imagem 3D e as 13 miniaturas. Sem
  `package-lock`/`dist`/`node_modules` nas mudanças da etapa;
  na publicação a imagem e as miniaturas vão por upload ao
  GitHub.
- **Provas e limites honestos:** `npm run check` inteiro verde
  e imagem emitida no build local. Preparado localmente,
  aguardando aprovação dele para publicar; nada enviado ao
  GitHub, sem deploy e sem SQL nesta etapa. **Não testado:**
  celular e web de Genildo — posição das etiquetas sobre cada
  peça, legenda do celular e toque nas etiquetas no aparelho
  só o olho dele prova. A imagem é ilustração didática gerada,
  não reconstrução arqueológica exata; as posições seguem a
  ordem do relato, com a pia e o candelabro em primeiro plano
  no corte lateral.

## Imagem frontal 3D validada com nome embaixo de cada peça (18 dez 2026, 21:57, preparado localmente)

- Genildo corrigiu a disposição das peças pelo caminho do
  sacerdote e mandou um modelo de referência frontal; a imagem
  refeita nos padrões do aplicativo foi validada por ele às
  21:57 -03, com o pedido de usar essa com os nomes embaixo das
  peças. Disposição conferida por ele: porta do cercado, altar
  do holocausto, pia de bronze, candelabro à esquerda, mesa
  dos pães à direita, altar do incenso no centro de frente
  para o véu e arca no fundo.
- A imagem frontal validada substituiu a lateral preparada na
  etapa anterior, otimizada em
  `src/assets/images/tabernaculo/tabernaculo-3d-frontal.webp`
  (1280 × 720, 121 KB, abaixo do teto de 150 KB), inteira sem
  corte (`object-contain`, altura pela proporção) na web e no
  celular. Origem: disposição pelo modelo de referência dele,
  arte própria gerada para o projeto no padrão escuro e
  dourado, sem copiar a referência; sem selo sobre a imagem,
  legenda curta embaixo declarando ilustração didática de
  reconstrução. A imagem lateral anterior saiu do projeto.
- Etiquetas reposicionadas para a vista frontal, nome embaixo
  de cada peça, tocáveis e abrindo a ficha: porta do cercado,
  altar de bronze, pia de bronze, candelabro, mesa dos pães,
  altar do incenso, véu e arca da aliança; compartimentos
  átrio, Lugar Santo e Santo dos Santos também tocáveis. No
  celular fica o número na peça e a legenda com os nomes
  embaixo da imagem, como já preparado, para a etiqueta não
  cobrir a peça nem cortar na margem.
- Cards dos assuntos com imagem, já aprovados por ele, entram
  junto como preparados (13 miniaturas `mini-assunto-*.webp`
  entre 8 e 17 KB). Plantas de Salomão, Pós-Exílico e Herodes
  e a comparação de escala mantêm o padrão escuro/dourado já
  preparado, sem duplicar.
- Arquivos: `TabernacleFloorplanDiagram.tsx`,
  `scripts/check-linha-tempo.ts` e este registro, mais a imagem
  frontal e as 13 miniaturas. Sem `package-lock`/`dist`/
  `node_modules` nas mudanças da etapa; na publicação a imagem
  e as miniaturas vão por upload ao GitHub.
- **Provas e limites honestos:** `npm run check` inteiro verde.
  Publicação aprovada por Genildo em 18 dez 2026 às 21:59 -03;
  imagem frontal e miniaturas enviadas por upload ao GitHub.
  **Não testado:** celular e web de Genildo — posição
  das etiquetas sobre cada peça na vista frontal, legenda do
  celular e toque nas etiquetas no aparelho só o olho dele
  prova. A imagem é ilustração didática gerada, não
  reconstrução arqueológica exata.

## Templo de Salomão frontal de pedra com nome embaixo de cada peça (18 dez 2026, 22:30, preparado localmente)

- Com dois prints da web, Genildo pediu a mesma posição das
  peças do Tabernáculo também no Templo de Salomão. Entrou a
  imagem de pedra criada na conversa — construção enorme de
  pedra, muros de pedra, cidade ao redor, sem cerca de tecido;
  só o véu é de tecido — otimizada em
  `src/assets/images/tabernaculo/templo-salomao-3d-frontal.webp`
  (1280 × 720, 144 KB, abaixo do teto de 150 KB), inteira sem
  corte (`object-contain`) na web e no celular, no lugar do
  esboço da aba do Templo de Salomão. Origem: arte própria
  gerada para o projeto no padrão escuro e dourado; sem selo
  sobre a imagem, legenda curta embaixo declarando ilustração
  didática de reconstrução.
- Nomes embaixo de cada peça, clicáveis abrindo a ficha, nas
  mesmas posições relativas do Tabernáculo e na ordem do
  caminho: portão do pátio, altar de bronze, mar de fundição,
  colunas Jaquim e Boaz, candelabro à esquerda, mesa dos pães
  à direita, altar do incenso no centro de frente para o véu,
  véu e arca da aliança; compartimentos pátio, Lugar Santo e
  Santo dos Santos também clicáveis. No celular, número na
  peça e legenda com os nomes embaixo da imagem, como no
  Tabernáculo. Um desenho só de vista frontal para os dois,
  sem duplicar; Tabernáculo publicado sem mudança de
  comportamento, Pós-Exílico, Herodes e comparação mantêm o
  padrão preparado.
- Arquivos: `TabernacleFloorplanDiagram.tsx`,
  `scripts/check-linha-tempo.ts` e este registro, mais a
  imagem frontal do Templo. Sem `package-lock`/`dist`/
  `node_modules` nas mudanças da etapa; na publicação a imagem
  vai por upload ao GitHub.
- **Provas e limites honestos:** `npm run check` inteiro verde.
  Publicação aprovada por Genildo em 18 dez 2026 às 22:34 -03,
  só a aba do Templo de Salomão; imagem enviada por upload ao
  GitHub. **Não testado:** celular e web de Genildo — posição
  das etiquetas sobre cada peça do Templo, legenda do celular
  e toque nas etiquetas no aparelho só o olho dele prova. A
  imagem é ilustração didática gerada, não reconstrução
  arqueológica exata.

## Troca da imagem errada do Templo de Salomão (18 dez 2026, 22:47, preparado localmente)

- Genildo apontou que a imagem do Templo de Salomão publicada
  estava errada — peças em andar de cima e outras embaixo —,
  mandou tirar e aprovou a imagem corrigida criada na conversa,
  com as peças nas mesmas posições do Tabernáculo, todas no
  mesmo chão, e só a construção de pedra. A referência à imagem
  errada saiu do código e o arquivo antigo saiu da cópia local.
- A corrigida entrou com nome versionado novo,
  `src/assets/images/tabernaculo/templo-salomao-3d-frontal-v2.webp`
  (1280 × 720, 133 KB, abaixo do teto de 150 KB), inteira sem
  corte (`object-contain`) na web e no celular, para não cair
  no cache da imagem errada. Origem: arte própria gerada para o
  projeto no padrão escuro e dourado; sem selo sobre a imagem,
  legenda curta embaixo declarando ilustração didática de
  reconstrução.
- Etiquetas com nome embaixo de cada peça, clicáveis abrindo a
  ficha, nas mesmas posições relativas do Tabernáculo e na
  ordem do caminho: portão do pátio, altar de bronze, mar de
  fundição, colunas Jaquim e Boaz, candelabro à esquerda, mesa
  dos pães à direita, altar do incenso no centro de frente
  para o véu, véu e arca da aliança; compartimentos pátio,
  Lugar Santo e Santo dos Santos também clicáveis. No celular,
  número na peça e legenda com os nomes embaixo da imagem. A
  aba do Tabernáculo não foi mexida.
- Arquivos: `TabernacleFloorplanDiagram.tsx`,
  `scripts/check-linha-tempo.ts` e este registro, mais a
  imagem corrigida v2. Sem `package-lock`/`dist`/
  `node_modules` nas mudanças da etapa; na publicação a imagem
  nova vai por upload ao GitHub.
- **Provas e limites honestos:** `npm run check` inteiro verde.
  Troca aprovada por Genildo em 18 dez 2026 às 22:47 -03 e
  preparada localmente, aguardando a publicação. **Não
  testado:** celular e web de Genildo — posição das etiquetas
  sobre cada peça do Templo corrigido, legenda do celular e
  toque nas etiquetas no aparelho só o olho dele prova. A
  imagem é ilustração didática gerada, não reconstrução
  arqueológica exata.

## Referência do Tabernáculo abre o texto bíblico (18 dez 2026, 23:06, preparado localmente)

- Print da web de Genildo: na animação, o botão da referência no
  canto direito de cada parada (ex.: "Êxodo 27:1" no Altar do
  holocausto) não direcionava à página do texto bíblico.
- Causa: a ponte do módulo (`TabernaculoTemploModule.tsx`)
  navegava para o Leitor **sem destino tipado** — o Leitor abria
  na última posição salva, não na passagem tocada — e ainda abria
  o painel de contexto por cima do texto. Os ids de livro das
  paradas e fichas já estavam no padrão do aplicativo
  (`exo`, `lev`, `heb` etc.), conferidos um a um contra os 66
  livros.
- Correção na ponte única, que serve as 11 paradas da animação,
  as referências das fichas dos assuntos e as do
  histórico/comparação: navega com `abrirVersiculo(bookId,
  chapter, verse)` de `core/destinos.ts` (o Leitor abre no livro,
  capítulo e versículo certos e rola até o versículo), sai da
  tela cheia da animação antes de trocar de tela e não abre
  painel de contexto sobre o texto. Etiquetas clicáveis das
  imagens frontais continuam abrindo a ficha da peça, como
  aprovado. Sem funcionalidade duplicada.
- Arquivos: `src/dalet/modules/TabernaculoTemploModule.tsx`,
  `scripts/check-linha-tempo.ts` (3 verificações novas, 232 no
  total) e este registro. Sem `package-lock`/`dist`/
  `node_modules` nas mudanças da etapa.
- **Provas e limites honestos:** `npm run check` inteiro verde.
  Preparado localmente, aguardando aprovação dele para
  publicar; nada enviado ao GitHub, sem deploy e sem SQL nesta
  etapa. **Não testado:** celular e web de Genildo — tocar na
  referência em cada parada, nas fichas e dentro da tela cheia
  só o olho dele prova. A edição aberta é a padrão do destino
  tipado (ARC), como nas demais aberturas de versículo do
  aplicativo.

## Janela flutuante do versículo no Tabernáculo e Templo (18 dez 2026, 23:44, preparado localmente)

- Pedido de Genildo: ao clicar no link do texto bíblico, abrir
  janela flutuante com possibilidade de deixar fixa na direita e
  de ir ao texto completo, sem sair da página.
- Nova `src/dalet/components/JanelaVersiculoFlutuante.tsx`:
  referência, texto do versículo na edição que ele usa no Leitor
  (ARC/CVC salva na posição de leitura, pela mesma fonte do
  Leitor), carregando/erro honesto com tentar de novo, fechar,
  arrastar pelo título no mesmo padrão da janela flutuante do
  assunto da Linha do Tempo (a pasta isolada não importa de fora,
  então o arrasto é o mesmo desenho, não componente compartilhado).
  Dentro da tela cheia da animação a janela entra por portal no
  elemento em tela cheia; saindo, volta para a página.
- "Fixar na direita" encosta a janela na margem direita como
  painel lateral e a página continua utilizável; "Desafixar"
  volta a flutuar. A escolha persiste em
  `dalet_janela_versiculo_fixada_v1`, como ele deixar. No celular,
  fixar vira faixa inferior contida, sem corte nem rolagem
  horizontal — escolha declarada.
- "Ir ao texto completo" abre o Leitor no livro, capítulo e
  versículo certos pelo destino tipado `abrirVersiculo` na edição
  dele, saindo da tela cheia antes e sem painel de contexto sobre
  o texto, como corrigido na etapa anterior.
- Vale para o conjunto pela ponte única do módulo: 11 paradas da
  animação inclusive em tela cheia, fichas dos 13 assuntos e
  histórico/comparação. Etiquetas das imagens frontais continuam
  abrindo a ficha da peça.
- Arquivos: `src/dalet/components/JanelaVersiculoFlutuante.tsx`
  (novo), `src/dalet/modules/TabernaculoTemploModule.tsx`,
  `scripts/check-linha-tempo.ts` (3 verificações novas) e este
  registro. Sem `package-lock`/`dist`/`node_modules` nas
  mudanças da etapa.
- **Provas e limites honestos:** `npm run check` inteiro verde.
  Preparado localmente, aguardando aprovação dele para publicar;
  nada enviado ao GitHub, sem deploy e sem SQL nesta etapa.
  **Não testado:** celular e web de Genildo — arrastar com o dedo,
  fixar na direita, janela dentro da tela cheia e texto do
  versículo no aparelho só o olho dele prova.

## Símbolos no topo da janela flutuante do versículo (18 dez 2026, 23:52, preparado localmente)

- Correção pedida por Genildo: os textos "Fixar na direita" e
  "Ir ao texto completo" sujavam a janela. O rodapé com botões
  de texto saiu; no topo da janela ficam só símbolos, como nas
  outras janelas flutuantes do aplicativo: painel/janelinha
  (`window-drawer`) para fixar na direita e janelinha solta
  (`window-popup`) quando já está fixada, com fundo dourado e
  `aria-pressed` deixando o estado claro sem palavra; tela
  cheia (`fullscreen`) para ir ao texto completo no Leitor; e
  fechar (`close`). Sem texto visível nos botões; o nome fica
  no rótulo acessível e na dica ao passar o mouse. Toque de
  44 × 44px em cada símbolo, inclusive no celular.
- Conferidas as outras janelas: `DaletBottomSheet` e as janelas
  do Workspace já usam só símbolos no topo
  (`window-popup`/`window-drawer`, `fullscreen`/`restore-window`,
  fechar), então nada mudou nelas. Os botões de modo do assunto
  da Linha do Tempo (Popup/Tela cheia/Janela flutuante) são a
  escolha do modo, aprovada como está, e não foram mexidos.
- Arquivos: `src/dalet/components/JanelaVersiculoFlutuante.tsx`,
  `scripts/check-linha-tempo.ts` (1 verificação nova, 236 no
  total) e este registro. Sem `package-lock`/`dist`/
  `node_modules` nas mudanças da etapa.
- **Provas e limites honestos:** `npm run check` inteiro verde.
  Preparado localmente, aguardando aprovação dele para
  publicar; nada enviado ao GitHub, sem deploy e sem SQL nesta
  etapa. **Não testado:** celular e web de Genildo — símbolos
  no topo, estado fixado e toque no aparelho só o olho dele
  prova.

## “Viva o Tabernáculo” no lugar dos cards (19 dez 2026, 00:06, preparado localmente)

- Genildo apontou a triplicação: a explicação de cada peça se
  alcançava pela animação (“Detalhes desta peça”), pela planta
  interativa e pelos cards do índice. Animação e planta
  permanecem; os cards do índice saíram, com a busca e os
  filtros que só serviam a eles. Nenhuma informação se perdeu:
  as 13 fichas continuam abrindo pela animação, pelas etiquetas
  da planta e pelas abas dos templos, com anterior/próximo na
  ficha e busca universal abrindo o assunto exato.
- No lugar entrou a edição **“Viva o Tabernáculo”**, visual de
  revista eletrônica (capa da edição, chamadas, seções com
  respiro, imagens grandes no padrão escuro/dourado):
  **Jornada do Sacerdote jogável** sobre a imagem frontal 3D —
  o sacerdote se locomove até cada peça pelo caminho certo
  (porta, altar de bronze, pia, entrada, candelabro à esquerda,
  mesa à direita, incenso de frente para o véu), destino
  pulsante tocável, texto curto, referência na janela flutuante,
  ficha da peça e quiz de 3 perguntas no fim; segundo percurso,
  **Dia da Expiação**, até atrás do véu e o bode emissário.
  Percurso escolhido persiste
  (`dalet-viva-tabernaculo-jornada-v1`). Leve por camadas: só a
  cena do passo e a próxima, reaproveitando as cenas da
  animação.
- **Comparação viva dos quatro santuários**: controle deslizante
  sobrepondo Tabernáculo × Salomão nas mesmas posições (tecido
  vira pedra) e os quatro santuários com época, medida e ficha.
  **Vestes do sumo sacerdote**: imagem própria gerada no padrão
  (`vestes-sumo-sacerdote.webp`, 1280 × 720, 131 KB, rosto
  inteiro, doze pedras), itens clicáveis e as doze tribos do
  peitoral. **Tipologia** sombra/cumprimento com selo honesto
  texto × interpretação. **Escala humana** com comparação de
  altura e conversor de côvados. **Sacrifícios e festas** cada
  um no lugar onde acontecia. **Arqueologia** com grau de
  certeza declarado por item.
- Arquivos: `src/dalet/tabernacle/VivaTabernaculo.tsx` (novo),
  `TabernacleWorkspaceView.tsx` (cards/busca/filtros fora,
  cabeçalho de revista, bloco novo), `scripts/check-linha-tempo.ts`
  (9 verificações novas, 245 no total) e este registro, mais a
  imagem das vestes. Sem `package-lock`/`dist`/`node_modules`
  nas mudanças; na publicação a imagem das vestes vai por upload
  ao GitHub. Amostra visual em
  `~/workspace/amostra-viva-tabernaculo.jpg`.
- **Provas e limites honestos:** `npm run check` inteiro verde.
  Preparado localmente, aguardando aprovação dele para publicar;
  nada enviado ao GitHub, sem deploy e sem SQL nesta etapa.
  **Não testado:** celular e web de Genildo — locomover o
  sacerdote com o dedo, controle deslizante, quiz e respiro da
  revista no aparelho só o olho dele prova. A jornada é guiada
  por passos sobre a imagem 3D, não um jogo 3D livre de andar
  pelo cenário; se ele quiser o andar livre, é lote seguinte.
  Datas e medidas seguem o texto com “cerca de” e datação
  debatida declaradas; a altura do candelabro é estimativa
  tradicional declarada, sem medida no texto.

## Curiosidades no lugar do joguinho e da comparação (19 dez 2026, 00:31, preparado localmente)

- Genildo não gostou do joguinho do sacerdote nem da
  comparação dos quatro santuários, porque a imagem frontal 3D
  se repetia várias vezes na página. Saíram a Jornada do
  Sacerdote jogável, o controle deslizante Tabernáculo ×
  Salomão e os cartões dos quatro santuários que repetiam as
  imagens frontais. A imagem frontal continua só onde já
  estava aprovada: planta interativa e aba do templo. Nenhuma
  informação se perdeu: as 13 fichas continuam abrindo pela
  animação, pelas etiquetas da planta e pelas abas, com
  anterior/próximo e busca universal.
- O título do bloco deixou de ser “Viva o Tabernáculo” e
  virou **“Tabernáculo: uma figura do verdadeiro”**, ligando
  à figura de Cristo e combinando com a tipologia existente.
  O arquivo do bloco foi renomeado para
  `FiguraDoVerdadeiro.tsx`; na publicação, o arquivo antigo
  `VivaTabernaculo.tsx` precisa sair do repositório junto.
- No lugar entrou a área **“Você sabia?”**, visual de revista
  eletrônica, com 16 curiosidades sobre o sacerdote, o
  santuário, o sacrifício e a cultura judaica: resguardo do
  sumo sacerdote (sete dias na tradição posterior; consagração
  de sete dias no texto), animal observado pela família (sem
  período geral; cordeiro da Páscoa separado no dia 10),
  dois bodes e Azazel com sentido debatido declarado, entrar
  sem santidade, roupas normais × linho do Dia da Expiação,
  sinos na orla, corda no tornozelo declarada tradição
  posterior sem base no texto, fogo estranho de Nadabe e
  Abiú, idade de serviço dos levitas, cordeiro do dia 10,
  sal em toda oferta de cereais, cinzas, lenha e fogo
  contínuo, 24 turnos dos sacerdotes, pia feita dos espelhos
  das mulheres e pães trocados no sábado. Cada curiosidade
  tem selo curto — texto bíblico, tradição judaica ou texto +
  tradição — e referência clicável abrindo na janela
  flutuante do versículo já existente, com símbolo de fixar
  na direita na web, faixa embaixo no celular e símbolo de
  tela cheia para o texto completo.
- Vestes, tipologia, escala humana, sacrifícios/festas e
  arqueologia permanecem, sem repetir imagem frontal.
  Arquivos: `src/dalet/tabernacle/FiguraDoVerdadeiro.tsx`
  (novo, substituindo `VivaTabernaculo.tsx`),
  `TabernacleWorkspaceView.tsx`, `scripts/check-linha-tempo.ts`
  (provas refeitas, 247 no total) e este registro. Sem
  `package-lock`/`dist`/`node_modules` nas mudanças da etapa.
  Amostra visual em `~/workspace/amostra-curiosidades-tabernaculo.jpg`.
- **Provas e limites honestos:** `npm run check` inteiro
  verde. Preparado localmente, aguardando aprovação dele para
  publicar; nada enviado ao GitHub, sem deploy e sem SQL
  nesta etapa. **Não testado:** celular e web de Genildo —
  leitura das curiosidades, janela flutuante a partir de cada
  referência e respiro da revista no aparelho só o olho dele
  prova.

## DALET | SANTUÁRIO — lote 1 da revista (19 dez 2026, 00:54, preparado localmente)

- Genildo aprovou começar o lote 1 já incorporando as
  curiosidades. Estrutura da revista eletrônica **DALET |
  SANTUÁRIO** — Arquitetura, Sacerdócio, Sacrifícios e
  História dos Templos Bíblicos — dentro da pasta da página,
  sem tocar no core e sem recriar o que existe.
- **Quatro capas editoriais**: Tabernáculo de Moisés com capa
  nova própria no padrão escuro/dourado
  (`capa-tabernaculo-moises.webp`, 960×540, 64 KB, sem texto
  na imagem, coluna de fogo sobre a tenda; na publicação vai
  por upload ao GitHub); Salomão, Pós-Exílico e Herodes
  reaproveitam as imagens de assunto já existentes, distintas
  entre si e sem repetir a imagem frontal da planta.
  Carregamento preguiçoso por camadas.
- **Sumário navegável por publicação**, com capítulos
  numerados: o que já existe entra como seção sem duplicar —
  planta interativa, fichas, curiosidades “Você sabia?”,
  vestes, tipologia, escala humana, sacrifícios/festas,
  arqueologia, comparação e histórico — e o clique leva à
  seção, à ficha ou à vista existente; referências continuam
  na janela flutuante já existente. Capítulo futuro aparece
  nomeado como **“em breve”**, sem fingir artigo pronto e sem
  bastidores na tela: sacerdócio, Enciclopédia dos
  Sacrifícios, rituais, atlas de materiais, rotina do
  sacerdote, Davi e preparação, decreto de Ciro, átrios e
  acessos, portas históricas, Monte das Oliveiras e Jesus e
  o templo, entre outros.
- Publicação escolhida persiste em
  `dalet-santuario-publicacao-v1`, como o usuário deixar.
  Cabeçalho da página passou a identificar a revista.
  Arquivos: `src/dalet/tabernacle/SantuarioRevista.tsx`
  (novo), `TabernacleWorkspaceView.tsx`,
  `FiguraDoVerdadeiro.tsx` (âncoras das seções),
  `scripts/check-linha-tempo.ts` (5 verificações novas, 252
  no total) e este registro, mais a capa nova. Sem
  `package-lock`/`dist`/`node_modules` nas mudanças da etapa.
  Amostra visual em `~/workspace/amostra-dalet-santuario-lote1.jpg`.
- **Provas e limites honestos:** `npm run check` inteiro
  verde; chunk do módulo emitido no build local com a capa.
  Preparado localmente, aguardando aprovação dele para
  publicar; nada enviado ao GitHub, sem deploy e sem SQL
  nesta etapa. **Não testado:** celular e web de Genildo —
  capas, sumário, rolagem até cada seção e respiro da
  revista no aparelho só o olho dele prova. A amostra é uma
  folha visual da estrutura, não captura do aplicativo
  rodando. As capas dos templos reaproveitam as imagens das
  fichas daqueles assuntos, então abrir a ficha do templo
  mostra a mesma imagem da capa mais abaixo na página.

## DALET | SANTUÁRIO, lote 2 — sacerdócio e Enciclopédia dos Sacrifícios (19 dez 2026, preparado localmente, aguardando aprovação)

- Aprovado por Genildo em 19 dez 2026 à 01:02 -03 preparar o lote 2, sem publicar. Nada enviado ao GitHub, sem deploy e sem SQL nesta etapa; `main` publicada segue em `84eb786`, com o lote 1 no ar.
- Novo componente independente `src/dalet/tabernacle/SacerdocioSacrificios.tsx`, só na pasta da página, sem tocar no core e sem duplicar vestes clicáveis, curiosidades, sacrifícios/festas curtos e tipologia já existentes — referenciados como seção da mesma publicação.
- **O sacerdócio** em artigo de revista com 8 seções: origem e instituição, Arão e filhos, sacerdotes × levitas, coatitas/gersonitas/meraritas, consagração e lavagem cerimonial, vestes/Urim e Tumim/lâmina de ouro, sumo sacerdote e limites de acesso, serviço diário/turnos/proibições. Selo curto texto/tradição/interpretação e referência clicável na janela flutuante já existente em cada afirmação principal.
- **Enciclopédia dos Sacrifícios**: os cinco de Levítico com nome em português, hebraico, pronúncia, significado, finalidade, quem oferecia, animal/material, procedimento passo a passo, participação do sacerdote e do ofertante, destino do sangue, da carne e das cinzas, aliança e relação com o Novo Testamento sem forçar; voluntário × obrigatório declarado em cada ficha e explicado no fecho.
- Três imagens próprias novas no padrão escuro/dourado, sem texto dentro, rosto inteiro, conferidas visualmente, carregadas por camadas: `consagracao-arao.webp` (92 KB), `levitas-transporte.webp` (97 KB) e `ofertante-cordeiro.webp` (80 KB), em `src/assets/images/tabernaculo/`; na publicação vão por upload ao GitHub. Sem repetir a imagem frontal nem a das vestes na mesma tela.
- Capítulos “O sacerdócio” e “Enciclopédia dos Sacrifícios” do sumário deixam de ser “em breve” e levam aos artigos pelas âncoras `santuario-sacerdocio` e `santuario-enciclopedia-sacrificios`.
- Arquivos da etapa: `src/dalet/tabernacle/SacerdocioSacrificios.tsx` (novo), `TabernacleWorkspaceView.tsx`, `SantuarioRevista.tsx`, `scripts/check-linha-tempo.ts` (5 verificações novas) e este registro, mais as 3 imagens. Sem `package-lock`/`dist`/`node_modules`.
- Limites honestos: sem prova no celular e na web de Genildo — leitura dos artigos, troca de ficha de sacrifício, janela flutuante por referência e respiro da revista no aparelho só o olho dele prova. Amostra visual é folha do bloco, não captura do aplicativo rodando. Publicação aprovada às 17:51 -03.

## DALET | SANTUÁRIO, lote 3 — rituais, materiais e rotina do sacerdote (19 dez 2026, preparado localmente, aguardando aprovação)

- Aprovado por Genildo em 19 dez 2026 à 01:08 -03 preparar o lote 3, sem publicar. Nada enviado ao GitHub, sem deploy e sem SQL nesta etapa; `main` publicada segue em `0c1d708`, com o lote 2 no ar.
- Novo componente independente `src/dalet/tabernacle/RituaisMateriaisRotina.tsx`, só na pasta da página, sem tocar no core e sem duplicar curiosidades, sacerdócio, enciclopédia, vestes, tipologia e sacrifícios/festas curtos já existentes — referenciados como seção da mesma publicação.
- **Rituais e cerimônias** em 9 artigos: Dia da Expiação com bode emissário e purificação do santuário (Azazel debatido declarado, cordão escarlate como tradição posterior), consagração do altar, ofertas contínuas da manhã e da tarde, incenso, purificação de pessoas e objetos, pureza ritual, votos e ofertas especiais, Páscoa/Pentecostes/Tabernáculos no santuário, ano sabático e Jubileu — cada um com como acontecia, quem participava, finalidade, selo texto/tradição/interpretação e referência clicável na janela flutuante.
- **Atlas dos materiais** com 13 materiais selecionáveis e amostra de cor: azul, púrpura, carmesim, linho fino, ouro, prata, bronze, acácia, peles de carneiro tingidas, peles da cobertura externa com discussão das traduções de tahash e possíveis espécies sem fingir certeza, pedras preciosas, óleos e especiarias, incenso aromático — origem, características, utilização, posição e simbolismo separando explícito de interpretação posterior.
- **Um dia de serviço do sacerdote** em sequência visual de 10 passos: preparação e sorteio (tradição declarada), cinzas e fogo, lavagem e vestimenta, cordeiro da manhã, lâmpadas e incenso, ofertas e ensino, pães trocados no sábado, cordeiro da tarde, guarda da noite e encerramento — reaproveitando cenas da animação em miniatura onde servem, sem repetir a imagem frontal.
- Três imagens próprias novas no padrão escuro/dourado, sem texto dentro, rosto inteiro, conferidas visualmente, carregadas por camadas: `bode-emissario.webp` (73 KB), `materiais-sagrados.webp` (83 KB) e `sacerdote-amanhecer.webp` (75 KB), em `src/assets/images/tabernaculo/`; na publicação vão por upload ao GitHub. Observação visual menor: bordado dos tecidos na imagem dos materiais imita escrita decorativa, sem palavra legível.
- Capítulos “Rituais e cerimônias”, “Atlas dos materiais” e “Um dia de serviço do sacerdote” do sumário deixam de ser “em breve” e levam aos artigos pelas âncoras `santuario-rituais`, `santuario-materiais` e `santuario-rotina`.
- Arquivos da etapa: `src/dalet/tabernacle/RituaisMateriaisRotina.tsx` (novo), `TabernacleWorkspaceView.tsx`, `SantuarioRevista.tsx`, `scripts/check-linha-tempo.ts` (6 verificações novas) e este registro, mais as 3 imagens. Sem `package-lock`/`dist`/`node_modules`.
- Limites honestos: sem prova no celular e na web de Genildo — leitura dos artigos, troca de material no atlas, sequência da rotina e janela flutuante por referência no aparelho só o olho dele prova. Amostra visual é folha do bloco, não captura do aplicativo rodando. Publicação aprovada às 17:51 -03.

## DALET | SANTUÁRIO, lote 4 — Salomão e Pós-Exílico (19 dez 2026, preparado localmente, aguardando aprovação)

- Aprovado por Genildo em 19 dez 2026 à 01:25 -03 preparar o lote 4, sem publicar. Nada enviado ao GitHub, sem deploy e sem SQL nesta etapa; `main` publicada segue em `e506495`, com o lote 3 no ar.
- Novo componente independente `src/dalet/tabernacle/SalomaoPosExilico.tsx`, só na pasta da página, sem tocar no core e sem duplicar imagem frontal de Salomão já aprovada, planta, fichas, comparação e histórico — referenciados, não recriados; a frontal não se repete nesta tela.
- **Templo de Salomão** em artigo completo com 5 seções: Davi e a preparação (eira de Araúna, Monte Moriá), construção e artesãos (dimensões, pórtico, Lugar Santo, Santo dos Santos, câmaras laterais, cedro do Líbano, cipreste, pedras lavradas, Hirão e trabalhadores), utensílios de bronze e ouro (Jaquim e Boaz, mar de fundição com divergência de capacidade declarada, dez pias e dez bases, sacerdotes e levitas organizados), dedicação e oração de Salomão (transporte da arca, glória) e destruição pelos babilônios (arca desaparecida do relato e tradição declarada, 586/587 a.C. declarado). Referências 1 Reis 5–8, 2 Crônicas 2–7 e 1 Reis 7.
- **Templo Pós-Exílico** em artigo completo com 5 seções: decreto de Ciro e o retorno (Zorobabel e Josué filho de Jozadaque, altar reconstruído antes dos muros), fundamentos lançados entre choro e alegria, oposição e interrupção da obra, Ageu e Zacarias, conclusão, dedicação e diferenças do primeiro templo (lista das ausências como tradição posterior declarada, domínio persa, continuidade até a ampliação de Herodes), mais cronologia dos marcos de 605 a.C. a cerca de 20 a.C. Referências Esdras 1–6, Ageu 1–2 e Zacarias 3–4.
- **Capas próprias** de Salomão e do Pós-Exílico, substituindo o reaproveitamento da imagem da ficha, para não repetir na mesma página; capa de Herodes segue reaproveitando a ficha até o lote dele. Quatro imagens próprias novas no padrão escuro/dourado, sem texto dentro, rosto inteiro, conferidas visualmente, carregadas por camadas: `capa-templo-salomao.webp` (85 KB), `capa-templo-pos-exilico.webp` (101 KB), `dedicacao-salomao.webp` (86 KB) e `fundamentos-segundo-templo.webp` (87 KB), em `src/assets/images/tabernaculo/`; na publicação vão por upload ao GitHub.
- Capítulos das duas publicações deixam de ser “em breve” e levam aos artigos pelas âncoras `santuario-salomo-*` e `santuario-posexilico-*`, incluindo a cronologia.
- Arquivos da etapa: `src/dalet/tabernacle/SalomaoPosExilico.tsx` (novo), `TabernacleWorkspaceView.tsx`, `SantuarioRevista.tsx`, `scripts/check-linha-tempo.ts` (6 verificações novas, 269 no total; prova antiga das capas atualizada para as capas próprias) e este registro, mais as 4 imagens. Sem `package-lock`/`dist`/`node_modules`.
- Limites honestos: sem prova no celular e na web de Genildo — leitura dos artigos, capas novas, cronologia e janela flutuante por referência no aparelho só o olho dele prova. Amostra visual é folha do bloco, não captura do aplicativo rodando. Publicação aprovada às 17:51 -03.

## DALET | SANTUÁRIO, lote 5 — Templo de Herodes (19 dez 2026, preparado localmente, aguardando aprovação)

- Aprovado por Genildo em 19 dez 2026 à 01:31 -03 preparar o lote 5, sem publicar. Nada enviado ao GitHub, sem deploy e sem SQL nesta etapa; `main` publicada segue em `7ab3f40`, com o lote 4 no ar.
- Novo componente independente `src/dalet/tabernacle/TemploHerodes.tsx`, só na pasta da página, sem tocar no core e sem duplicar planta, fichas, comparação e histórico já existentes.
- **Templo de Herodes** em artigo completo com 6 seções: arquitetura geral (plataforma, muros, pórticos, dimensões, 46 anos de João 2:20), divisões e acessos com quadro de quem podia entrar em cada área (gentios, soreg com pedra de aviso, mulheres, Israel, sacerdotes, Lugar Santo, Santo dos Santos), portas históricas (Formosa de Atos 3 com identificação debatida declarada, portas do complexo e orientais, Porta Dourada/Misericórdia com história e tradição messiânica separada de fato, sem afirmar fechamento para impedir o Messias como fato comprovado), pedras e construção (cantaria herodiana, blocos gigantes, ouro e mármore, Lucas 21:5–6), vista do Monte das Oliveiras (fachada oriental, cidade, discurso da destruição) e Jesus e o templo (apresentação, purificação, ensino, viúva, tesouro, destruição e 70 d.C.). Texto bíblico primário, Josefo em domínio público e arqueologia com grau de certeza, selo curto texto/fonte histórica/arqueologia/tradição/interpretação, referência clicável na janela flutuante já existente.
- **Imagem do complexo com etiquetas em português clicáveis**: santuário, átrio dos sacerdotes e altar, porta de Nicanor, átrio das mulheres, câmaras dos cantos, átrio dos gentios, pórtico de Salomão e pórtico Real, cada nome sobre a parte abrindo popup com explicação reescrita em português e referência clicável. Imagens próprias geradas no padrão escuro/dourado seguindo a disposição das referências enviadas por Genildo (átrios, portas, câmaras, pórticos, vista aérea), sem copiar arte nem textos; referência com marca e direitos de terceiros não entrou no aplicativo.
- **Capa própria de Herodes**, substituindo o reaproveitamento da imagem da ficha. Quatro imagens próprias novas, sem texto dentro, conferidas visualmente peça por peça, carregadas por camadas e emitidas no build local: `capa-templo-herodes.webp` (99 KB), `herodes-complexo-aereo.webp` (92 KB), `herodes-monte-oliveiras.webp` (101 KB) e `jesus-no-templo.webp` (89 KB), em `src/assets/images/tabernaculo/`; na publicação vão por upload ao GitHub.
- Capítulos da publicação IV deixam de ser “em breve” e levam aos artigos pelas âncoras `santuario-herodes-*`, incluindo capítulo novo de arquitetura geral e complexo com etiquetas.
- Arquivos da etapa: `src/dalet/tabernacle/TemploHerodes.tsx` (novo), `TabernacleWorkspaceView.tsx`, `SantuarioRevista.tsx` (capa própria e âncoras dos capítulos), `scripts/check-linha-tempo.ts` (6 verificações novas, 275 no total; prova antiga das capas e da contagem das 11 cenas atualizadas) e este registro, mais as 4 imagens. Sem `package-lock`/`dist`/`node_modules` nas mudanças da etapa. Amostra visual em `~/workspace/amostra-dalet-santuario-lote5.jpg`, incluindo a imagem com etiquetas.
- Limites honestos: sem prova no celular e na web de Genildo — etiquetas clicáveis com o dedo, popup, quadro de acessos, leitura dos artigos e janela flutuante por referência no aparelho só o olho dele prova. A imagem aérea é reconstrução ilustrada esquemática a partir da disposição descrita por Josefo, não levantamento arqueológico; posição das etiquetas é aproximada sobre a ilustração. A amostra é folha visual do bloco, não captura do aplicativo rodando. Publicação aprovada às 17:51 -03.


## DALET | SANTUÁRIO, lote 6 — fechamento editorial (19 dez 2026, preparado localmente, aguardando aprovação)

- Glossário hebraico com 34 termos das quatro publicações, em ordem alfabética, com busca, hebraico, transliteração, pronúncia, significado curto e referência clicável na janela flutuante já existente. Shekinah declarada termo posterior, sem fingir palavra bíblica.
- Bibliografia verificável por publicação: texto bíblico como fonte primária, Josefo e Mishná em domínio público/tradição declarada, arqueologia com grau de certeza e limite declarado (Cilindro de Ciro não menciona Jerusalém pelo nome). Nenhuma obra protegida copiada nem citada como consultada sem ter sido base do artigo.
- Marcadores de leitura por capítulo/seção, lista que leva de volta ao ponto, persistidos em `dalet-santuario-marcadores-v1` como ele deixar; continuar de onde parou pela seção visível guardada em `dalet-santuario-ultima-leitura-v1`, sem apagar a escolha dele.
- Notas de pesquisa ligadas ao Caderno já existente pela ponte do módulo (`anotarNoCaderno` no adaptador, `gravarEntradaNaBase`/`salvarCaderno` na base única `dalet_caderno_v1`), sem segunda base e sem a página importar o core.
- Exportação em PDF pela impressão do navegador (`window.print`), folha de impressão só da página da revista, sem botões nem bastidores, capas/artigos/referências legíveis; declarado na tela que o PDF sai pela tela de impressão do aparelho, escolhendo “Salvar como PDF”. Sem biblioteca pesada.
- Fechamento ligado ao sumário por faixa “Fechamento editorial” valendo para as quatro publicações, sem repetir capítulo em cada sumário. Arquivos da etapa: `src/dalet/tabernacle/FechamentoEditorial.tsx` (novo), `contracts.ts`, `SantuarioRevista.tsx`, `TabernacleWorkspaceView.tsx`, `src/dalet/modules/TabernaculoTemploModule.tsx`, `scripts/check-linha-tempo.ts` (6 verificações novas) e este registro. Sem imagem nova, sem `package-lock`/`dist`/`node_modules`. Amostra visual em `~/workspace/amostra-dalet-santuario-lote6.jpg`.
- Limites honestos: sem prova no celular e na web de Genildo — busca do glossário, marcar e voltar, continuar lendo, nota no Caderno e PDF pela impressão do aparelho só o olho dele prova; a folha de impressão depende do navegador e de “gráficos de fundo” desligado/ligado no aparelho. A amostra é folha visual do bloco, não captura do aplicativo rodando. Publicação aprovada às 17:51 -03.

## Tabernáculo e Templo — uma rolagem só, banner sem detalhes e altar antigo fora (19 dez 2026, preparado localmente, aguardando aprovação)

- A partir dos prints da web de Genildo em 19 dez 2026 às 02:16 -03, sem publicar: nada enviado ao GitHub, sem deploy e sem SQL nesta etapa; `main` publicada segue em `759f613`, com a revista DALET | SANTUÁRIO completa no ar.
- **Duas barras de rolagem:** a área central do aplicativo já rola por dentro (`main#dalet-workspace`, `overflow-y-auto`) e a janela também ganhava a barra dela ao lado. Enquanto esta página está aberta, a rolagem da janela fica travada e só a rolagem normal da página anda; ao sair, o estado anterior da janela volta como estava. Sem tocar no core.
- **Banner animado:** da versão antiga fica só o banner do começo, sem o botão de detalhes da peça. Permanecem cena, título e texto da parada, referência clicável na janela flutuante, tocar/pausar, velocidade, chips das paradas e tela cheia só símbolo.
- **Planta interativa clicável permanece**, com as respostas: clicar numa peça abre a ficha dela e rola até a resposta. Nenhuma ficha antiga abre por padrão ocupando a página; a resposta aparece pelo clique.
- **Assunto antigo do altar de bronze removido** dos dados e, com isso, da busca: restam 12 fichas antigas como resposta da planta. O clique no altar da planta não fica sem resposta — vai ao conteúdo correspondente da revista, a Enciclopédia dos Sacrifícios, sem duplicar a ficha antiga. Nenhuma informação da revista foi apagada: as quatro publicações, capítulos, curiosidades, sacerdócio, enciclopédia, rituais, materiais, rotina, Salomão, Pós-Exílico, Herodes etiquetado, glossário, bibliografia, marcadores, notas e PDF permanecem.
- Arquivos da etapa: `src/dalet/tabernacle/TabernaculoAnimado.tsx`, `TabernacleWorkspaceView.tsx`, `tabernacleData.ts`, `FechamentoEditorial.tsx` (impressão libera a rolagem para o PDF não cortar), `scripts/check-linha-tempo.ts` e este registro. Sem `package-lock`/`dist`/`node_modules`. As imagens do assunto removido deixaram de ser importadas e não entram no pacote da página.
- Limites honestos: sem prova no celular e na web de Genildo — uma barra só, banner sem o botão, clique de cada peça da planta e do altar até a Enciclopédia só o olho dele prova. Publicação aprovada às 17:51 -03.

## DALET | GENEALOGIAS, lote 1 — estrutura da revista, navegação e janela completa (19 dez 2026, preparado localmente, aguardando aprovação)

- Autorizado por Genildo em 19 dez 2026 às 02:27 -03 preparar localmente, sem publicar. Nada enviado ao GitHub, sem deploy e sem SQL nesta etapa; `main` publicada segue em `2c57322`.
- **Estrutura da revista substituindo a página antiga**, sem nada antigo por baixo e com uma linguagem de rolagem só: masthead DALET | GENEALOGIAS — “Das origens da humanidade à genealogia de Jesus Cristo”, oito publicações com capa própria (Adão a Noé; Noé a Abraão; Abraão, patriarcas e doze tribos; reis de Israel e de Judá; pós-exílico; genealogia de Jesus; profecias messiânicas; curiosidades), seleção persistida, sumário navegável com capítulos numerados e futuro como “em breve” honesto. Árvore focal, busca, 71 pessoas, índice e 4 comparações atuais entram como recursos dentro da revista; ficha vira seção da própria página, sem gaveta; rolagem interna vertical da árvore removida — rolagem própria só no gesto lateral da árvore horizontal, declarada na tela; janela travada enquanto a revista está aberta, estado anterior restaurado ao sair.
- Oito capas próprias novas no padrão escuro/dourado, sem texto dentro, rostos inteiros, conferidas visualmente, WebP 960×540 entre 85 e 132 KB, carregadas por camadas (`loading="lazy"`) em `src/assets/images/genealogias/`; na publicação vão por upload ao GitHub. Amostra visual em `~/workspace/amostra-dalet-genealogias-lote1.jpg` (folha das capas/estrutura, não captura do aplicativo rodando).
- **Navegação editorial única das duas revistas** (`NavegacaoEditorialRevista.tsx`): índice/sumário, barra de progresso de leitura, voltar/avançar de seção, acesso rápido ao sumário e botão flutuante discreto de retorno ao topo na parte inferior, web e celular, aparecendo após rolar; escondida na impressão. Aplicada também ao DALET | SANTUÁRIO sem alterar conteúdo nem funcionalidades dele.
- **Janela flutuante do versículo completa, uma vez só para as duas revistas:** Genealogias passa a usar a janela já existente no lugar da ponte antiga (sem painel de contexto por cima), ids de livro fora do padrão corrigidos nos dados (`1ch→1cr`, `act→ato`, `jdg→jui`, `luk→luc`, `rev→apo`); acrescentados escolha da tradução disponível (ARC/CVC, persistida, padrão na edição do Leitor), versículo anterior/próximo atravessando capítulo e livro, copiar o texto com confirmação e expandir/recolher para leitura maior (persistido). Símbolos no topo sem texto sujando, como ele aprovou; fixar na direita na web e faixa embaixo no celular permanece.
- **Retorno exato ao ir ao texto completo** (`retornoRevista.ts` + botão visível no Leitor): publicação, capítulo/seção, rolagem, busca, árvore e personagem preservados em Genealogias; vista, elemento e rolagem no Santuário; botão “Voltar a …” continua visível no Leitor, com opção de descartar; ao voltar, a página restaura o ponto e limpa a marca.
- Mínimo declarado fora da pasta: largura da revista e botão de retorno em `CentralWorkspace.tsx`, nome/descrição do módulo no registro e no menu (sem duplicar menu), adaptadores de Genealogias e do Santuário. Arquivos da etapa: `GenealogiasRevista.tsx`, `GenealogyWorkspaceView.tsx`, `GenealogyTreeCanvas.tsx`, `GenealogyComparisonView.tsx`, `genealogyData.ts`, `NavegacaoEditorialRevista.tsx`, `retornoRevista.ts`, `JanelaVersiculoFlutuante.tsx`, `TabernacleWorkspaceView.tsx`, `GenealogiasBiblicasModule.tsx`, `TabernaculoTemploModule.tsx`, `CentralWorkspace.tsx`, `modulesRegistry.ts`, `navigationMenuData.ts`, `scripts/check-linha-tempo.ts` (7 verificações novas, 289 no total; prova antiga da tradução do Santuário atualizada para a tradução escolhida na janela) e este registro, mais as 8 capas. Sem `package-lock`/`dist`/`node_modules` nas mudanças.
- **Provas e limites honestos:** `npm run check` inteiro verde (289 verificações na suíte da Linha do Tempo/revistas). **Não testado:** celular e web de Genildo — capas, sumário, navegação com progresso e topo, janela com tradução/vizinhos/copiar/expandir, retorno exato e uma rolagem só no aparelho só o olho dele prova. Capítulos futuros seguem “em breve”: artigos, tabelas, calculadora, laboratório das tradições, reis, pós-exílico, comparador nome a nome, profecias e curiosidades ainda não existem. Publicação aprovada às 17:51 -03.

## DALET | GENEALOGIAS, lote 2 — Adão até Noé completo (19 dez 2026, preparado localmente, aguardando aprovação)

- Aprovado por Genildo em 19 dez 2026 às 02:37 -03 preparar localmente, sem publicar. Nada enviado ao GitHub, sem deploy e sem SQL nesta etapa; `main` publicada segue em `6057e79`, com o lote 1 das Genealogias no ar.
- Novo componente independente `src/dalet/genealogies/AdaoNoe.tsx`, só na pasta de genealogias, sem tocar no core e sem duplicar árvore, busca, fichas e comparações atuais nem deixar página antiga por baixo. Renderizado quando a Publicação I está escolhida, com capítulos do sumário e seções da navegação editorial ligados por âncoras `genealogias-adao-noe-*`; capítulos da publicação saem do “em breve”.
- **Artigo aprofundado de Gênesis 1–5** em 6 seções: Adão e Eva, Caim e Abel (ramo que se encerra, sem idades), Sete e Enos, Cainã/Maalalel/Jarede, Enoque e Matusalém/Lameque/Noé, diferenciando os ramos de Caim e Sete, selo curto texto/interpretação e referência clicável na janela flutuante já existente em todo dado.
- **Tabela cronológica de Gênesis 5** com geração, patriarca, idade ao gerar o descendente mencionado, descendente, anos depois, total de vida e referência; no celular vira cartões sem corte. Idades como números estruturados **por tradição** — Massorético, Samaritano e Septuaginta em conjuntos separados, nunca misturados nem somados entre tradições; tradição em uso declarada na tela e persistida em `dalet-genealogias-tradicao-gn5-v1`, preparando o laboratório do lote 3.
- **Calculadora cronológica interativa**: soma acumulada desde Adão passo a passo, ano de nascimento de cada patriarca em relação a Adão, intervalo entre gerações, idade ao gerar, fim da vida na contagem, total até o nascimento de Noé e até o Dilúvio (+600). Descendente mencionado não é confundido com primeiro filho; cálculo separado de hipótese e sem conversão para data do calendário moderno. Totais declarados: Dilúvio no ano 1.656 (Massorético), 1.307 (Samaritano) e 2.242 (Septuaginta) da contagem desde Adão.
- **Sobreposição de gerações** em gráfico leve de barras nascimento–fim da vida na tradição em uso, marca do Dilúvio, quem ainda vivia quando Noé nasceu e até onde Adão alcançou, calculados dos números — sem redesenhar a página a cada gesto.
- **Curiosidades em artigos**: quem viveu mais, Matusalém e o ano do Dilúvio (etimologia popular declarada hipótese sem prova), Enoque e andar com Deus, anos entre Adão e o Dilúvio nas três tradições, importância da linhagem de Sete e por que Caim e Sete são apresentados separados.
- Três imagens próprias novas no padrão escuro/dourado, sem texto dentro, rosto inteiro, conferidas visualmente, WebP 960×540 por camadas: `adao-eva-jardim.webp` (116 KB), `caim-abel-ofertas.webp` (85 KB) e `enoque-andando-com-deus.webp` (89 KB), em `src/assets/images/genealogias/`; na publicação vão por upload ao GitHub. Origem: ilustrações geradas para o projeto, registradas aqui, sem selo sobre a imagem.
- Arquivos da etapa: `src/dalet/genealogies/AdaoNoe.tsx` (novo), `GenealogiasRevista.tsx` (capítulos com âncoras), `GenealogyWorkspaceView.tsx` (renderização e navegação), `scripts/check-linha-tempo.ts` (5 verificações novas) e este registro, mais as 3 imagens. Sem `package-lock`/`dist`/`node_modules` nas mudanças da etapa. Amostra visual em `~/workspace/amostra-dalet-genealogias-lote2.jpg`.
- Limites honestos: sem prova no celular e na web de Genildo — tabela/cartões, calculadora, gráfico de sobreposição, troca de tradição e janela por referência no aparelho só o olho dele prova. A amostra é folha visual do bloco, não captura do aplicativo rodando. Publicação aprovada às 17:51 -03.

## DALET | GENEALOGIAS, lote 3 — Noé até Abraão e laboratório das tradições (19 dez 2026, preparado localmente, aguardando aprovação)

- Aprovado por Genildo em 19 dez 2026 às 02:46 -03 preparar localmente, sem publicar. Nada enviado ao GitHub, sem deploy e sem SQL nesta etapa; `main` publicada segue em `52bb91c`, com o lote 2 no ar.
- Novo componente independente `src/dalet/genealogies/NoeAbraao.tsx`, só na pasta de genealogias, sem tocar no core e sem duplicar árvore, busca, fichas e comparações atuais nem deixar página antiga por baixo. Renderizado quando a Publicação II está escolhida, capítulos do sumário e seções da navegação editorial ligados por âncoras `genealogias-noe-abraao-*` e `genealogias-laboratorio-tradicoes`; capítulos da publicação saem do “em breve”.
- **Fonte única dos números**: os números estruturados de Gênesis 5 do lote 2 foram extraídos para `cronologiaTradicoes.ts`, agora também com Gênesis 11 número por número por tradição e a soma completa Gn 5 + Gn 11 dentro de uma só tradição; peças editoriais partilhadas (referência clicável, selo, figura) extraídas para `RevistaGenealogiasUi.tsx`. Nenhum dado duplicado entre publicações.
- **Artigo aprofundado de Gênesis 6–11** em 5 seções: Noé e a aliança, Sem/Cam/Jafé (maldição sobre Canaã, ordem de nascimento debatida declarada), origem das nações com quadro dos três ramos sem transformar lista antiga em mapa moderno, Torre de Babel e dispersão (identificação arqueológica como hipótese declarada) e de Sem a Terá; selo curto texto/interpretação e referência clicável na janela flutuante já existente em todo dado.
- **Tabela de Gênesis 11** com idade ao gerar, descendente, anos depois, total de vida, ano de nascimento na contagem desde Adão e referência; no celular vira cartões sem corte. Cainã II consta só na Septuaginta e aparece como “não consta” nas outras tradições; variantes de manuscritos declaradas. Cronologia pós-diluviana calculada por tradição: do Dilúvio a Abrão, 292 anos (Massorético), 942 (Samaritano) e 1.072 (Septuaginta) contando Terá aos 70 anos nomeados — modelo declarado, sem data absoluta como certeza.
- **Seção “O QUE A GENEALOGIA NÃO CONTA”**: gerações omitidas e outros filhos e filhas sem nome, “gerou” e “filho de” nem sempre pai imediato, genealogias seletivas e diferença entre biológica, familiar, legal e dinástica, sem preencher lacuna com nome, data ou mapa inventado.
- **Laboratório cronológico das tradições**: selecionar pessoa de Adão a Jacó, posição estimada na contagem desde Adão, intervalo da geração anterior, idade ao gerar o descendente registrado, soma acumulada, referência e confiabilidade declarada por pessoa — nas três tradições lado a lado, conjuntos separados, nunca misturados nem somados entre tradições. Quadro de totais Adão ao Dilúvio, Dilúvio a Abrão e Adão a Abrão por tradição (1.948 / 2.249 / 3.314 anos no modelo Terá aos 70), como a diferença altera a cronologia e o modelo de Terá declarado (Abrão aos 70 nomeados × 130 pela saída de Harã, +60 no Massorético e na Septuaginta; Samaritano fecha nos 70). Idade de Jacó ao gerar Judá não registrada, declarada sem inventar intervalo.
- Três imagens próprias novas no padrão escuro/dourado, sem texto dentro, rosto inteiro, conferidas visualmente, WebP 960×540 por camadas: `noe-familia-arca.webp` (79 KB), `babel-dispersao.webp` (80 KB) e `tera-abraao-caravana.webp` (77 KB), em `src/assets/images/genealogias/`; na publicação vão por upload ao GitHub. Origem: ilustrações geradas para o projeto, registradas aqui, sem selo sobre a imagem.
- Arquivos da etapa: `src/dalet/genealogies/NoeAbraao.tsx` (novo), `cronologiaTradicoes.ts` (novo), `RevistaGenealogiasUi.tsx` (novo), `AdaoNoe.tsx` (passa a usar a fonte única), `GenealogiasRevista.tsx` (capítulos com âncoras), `GenealogyWorkspaceView.tsx` (renderização e navegação), `scripts/check-linha-tempo.ts` (6 verificações novas, 300 no total; provas do lote 2 atualizadas para a fonte única sem enfraquecer) e este registro, mais as 3 imagens. Sem `package-lock`/`dist`/`node_modules` nas mudanças da etapa. Amostra visual em `~/workspace/amostra-dalet-genealogias-lote3.jpg`.
- Limites honestos: sem prova no celular e na web de Genildo — tabela/cartões, troca de tradição, laboratório pessoa por pessoa e janela por referência no aparelho só o olho dele prova. A amostra é folha visual do bloco, não captura do aplicativo rodando. Publicação aprovada às 17:51 -03.

## DALET | GENEALOGIAS, lote 4 — Abraão, patriarcas e doze tribos (19 dez 2026, preparado localmente, aguardando aprovação)

- Aprovado por Genildo em 19 dez 2026 às 03:03 -03 preparar localmente, sem publicar. Nada enviado ao GitHub, sem deploy e sem SQL nesta etapa; `main` publicada segue em `8f37b28`, com o lote 3 no ar.
- Novo componente independente `src/dalet/genealogies/AbraaoPatriarcas.tsx`, só na pasta de genealogias, sem tocar no core e sem duplicar árvore focal, busca, fichas, comparações e laboratório nem deixar página antiga por baixo. Renderizado quando a Publicação III está escolhida, capítulos do sumário e seções da navegação editorial ligados por âncoras `genealogias-abraao-patriarcas-*`; capítulos da publicação saem do “em breve”.
- **Artigo completo da família de Abraão** em 7 seções: Abraão e Sara; Ló e Ismael (doze príncipes nomeados, Quetura e Midiã); Isaque e Rebeca; Esaú e Edom; Jacó com Lia, Raquel, Bila e Zilpa e os nomes dos filhos; José, Efraim e Manassés; Judá, Tamar e Perez até Davi. Selo curto texto/interpretação e referência clicável na janela flutuante já existente em todo dado.
- **Mulheres como pessoas próprias nas fichas**: Sara, Agar, Rebeca, Lia, Raquel, Bila, Zilpa, Diná, Tamar e Azenate entram em `genealogyData.ts`, mais Ló, Efraim e Manassés separados e Zerá — 14 pessoas novas, **85 fichadas** no total; `motherId` ligado em Ismael, Isaque, Esaú, Jacó, os doze filhos, Perez, Efraim e Manassés, e `childrenIds` de Harã, Jacó (com Diná), Judá e José completados. Parentesco de Sara declarado nas duas formas do texto, sem fechar o que o texto não fecha; nenhum dado inventado.
- **Árvore interativa das doze tribos** agrupada pelas quatro mães, com Diná assinalada, tocar numa tribo abre a ficha logo abaixo e a escolha persiste em `dalet-genealogias-tribo-v1`. **Ficha de cada tribo**: nome, hebraico com transliteração, significado pelo relato do nascimento, pai e mãe, descendência, território posteriormente associado, participação na história de Israel, bênção de Jacó (Gn 49) e bênção de Moisés (Dt 33), cada uma com referência clicável. Simeão sem bênção em Deuteronômio 33 e Dã ausente em Apocalipse 7 declarados como ausência, sem explicação inventada; leitura de Juízes 18:30 declarada debatida nos manuscritos.
- **Curiosidades em artigos**: por que Efraim e Manassés viraram tribos (adoção e conta das listas), função diferente de Levi, primogenitura e seu direito (porção dobrada × cetro separados, 1Cr 5:1–2), destaque de Judá com “Siló” declarado debatido, descendência natural × direito familiar (adoção, servas, levirato) e casamentos e relações familiares dos patriarcas.
- Três imagens próprias novas no padrão escuro/dourado, sem texto dentro, rosto inteiro, conferidas visualmente, WebP 960×540 por camadas: `abraao-sara-tendas.webp` (85 KB), `jose-jaco-egito.webp` (77 KB) e `jaco-bencao-filhos.webp` (80 KB), em `src/assets/images/genealogias/`; na publicação vão por upload ao GitHub. Origem: ilustrações geradas para o projeto, registradas aqui, sem selo sobre a imagem.
- Arquivos da etapa: `src/dalet/genealogies/AbraaoPatriarcas.tsx` (novo), `genealogyData.ts` (14 pessoas e ligações), `GenealogiasRevista.tsx` (capítulos com âncoras), `GenealogyWorkspaceView.tsx` (renderização e navegação), `scripts/check-linha-tempo.ts` (6 verificações novas, 306 no total) e este registro, mais as 3 imagens. Sem `package-lock`/`dist`/`node_modules` nas mudanças da etapa. Amostra visual em `~/workspace/amostra-dalet-genealogias-lote4.jpg`.
- Limites honestos: sem prova no celular e na web de Genildo — árvore das tribos com o dedo, ficha de cada tribo, persistência da tribo escolhida e janela por referência no aparelho só o olho dele prova. A amostra é folha visual do bloco, não captura do aplicativo rodando. Publicação aprovada às 17:51 -03.

## DALET | GENEALOGIAS, lote 5 — Reis de Israel e de Judá (19 dez 2026, preparado localmente, aguardando aprovação)

- Aprovado por Genildo em 19 dez 2026 às 03:11 -03 preparar localmente, sem publicar. Nada enviado ao GitHub, sem deploy e sem SQL nesta etapa; `main` publicada segue em `361618d`, com o lote 4 no ar.
- Novo componente independente `src/dalet/genealogies/ReisIsraelJuda.tsx`, só na pasta de genealogias, sem tocar no core e sem duplicar árvore focal, busca, fichas, comparações e laboratório nem deixar página antiga por baixo. Renderizado quando a Publicação IV está escolhida, capítulos do sumário e seções da navegação editorial ligados por âncoras `genealogias-reis-*`; capítulos da publicação saem do “em breve”.
- **Artigo completo de Davi ao exílio** em 7 seções: Jessé e Davi; Salomão e Natã (dois filhos, dois fios — Mateus pela linha real, Lucas por Natã sem trono); Roboão e Jeroboão e a divisão; o Norte e suas nove casas; o Sul, Atalia e o menino Joás escondido por Jeoseba; Ezequias, Manassés e Josias; Jeconias, Zedequias e o exílio. Selo curto texto/interpretação e referência clicável na janela flutuante já existente em todo dado.
- **Duas árvores separadas e clicáveis**: Reino do Norte com os 19 reis de Jeroboão I a Oseias, agrupados por dinastia, e Reino do Sul com Davi e Salomão no reino unido e os 20 governantes de Roboão a Zedequias, Atalia assinalada como exceção da casa de Acabe. Tocar num rei abre a ficha dele logo abaixo — parentesco, sucessão ao trono, duração do reinado, nota e referências clicáveis — e a escolha persiste em `dalet-genealogias-rei-v1`.
- **Tabelas cronológicas dos dois reinos** com parentesco, sucessão e duração de cada reinado; no celular viram cartões sem corte. Durações como Reis e Crônicas as registram; co-regências e sincronismos declarados como motivo de as somas simples não fecharem, e nenhuma data absoluta apresentada como certeza.
- **Investigação**: descendência familiar × sucessão política ao trono (golpes no Norte, Atalia, reis nomeados e renomeados por faraó e Nabucodonosor, Natã sem trono); reis sem sucessor direto e onde a linha quebra; divergências Reis × Crônicas declaradas sem correção silenciosa — Abias/Abijão, Uzias/Azarias, idade de Acazias 22 × 42, idade de Jeconias 18 × 8, arrependimento de Manassés e carta de Elias só em Crônicas.
- Três imagens próprias novas no padrão escuro/dourado, sem texto dentro, rosto inteiro, conferidas visualmente, WebP 960×540 por camadas: `jesse-davi-samuel.webp` (71 KB), `divisao-do-reino.webp` (100 KB) e `josias-livro-da-lei.webp` (64 KB), em `src/assets/images/genealogias/`; na publicação vão por upload ao GitHub. Origem: ilustrações geradas para o projeto, registradas aqui, sem selo sobre a imagem.
- Arquivos da etapa: `src/dalet/genealogies/ReisIsraelJuda.tsx` (novo), `GenealogiasRevista.tsx` (capítulos com âncoras), `GenealogyWorkspaceView.tsx` (renderização e navegação), `scripts/check-linha-tempo.ts` (5 verificações novas, 311 no total) e este registro, mais as 3 imagens. Sem `package-lock`/`dist`/`node_modules` nas mudanças da etapa. Amostra visual em `~/workspace/amostra-dalet-genealogias-lote5.jpg`.
- Limites honestos: sem prova no celular e na web de Genildo — árvores com o dedo, ficha de cada rei, tabelas/cartões, persistência do rei escolhido e janela por referência no aparelho só o olho dele prova. A amostra é folha visual do bloco, não captura do aplicativo rodando. Publicação aprovada às 17:51 -03.

## DALET | GENEALOGIAS, lote 6 — Genealogias pós-exílicas (19 dez 2026, preparado localmente, aguardando aprovação)

- Aprovado por Genildo em 19 dez 2026 às 08:16 -03 preparar localmente, sem publicar. Nada enviado ao GitHub, sem deploy e sem SQL nesta etapa; `main` publicada segue em `f992d62`, com o lote 5 no ar.
- Novo componente independente `src/dalet/genealogies/PosExilico.tsx`, só na pasta de genealogias, sem tocar no core e sem duplicar árvore focal, busca, fichas, comparações e laboratório nem deixar página antiga por baixo. Renderizado quando a Publicação V está escolhida, capítulos do sumário e seções da navegação editorial ligados por âncoras `genealogias-pos-exilico-*`; capítulos da publicação saem do “em breve”.
- **Artigo completo a partir de 1 Crônicas 1–9, Esdras 2 e 8, Neemias 7 e 12** em 6 seções: o retorno como documento de viagem (assembleia de 42.360, segunda caravana de Esdras); famílias por casa paterna e por cidade; sacerdotes das quatro casas (Jedaías 973, Imer 1.052, Pasur 1.247, Harim 1.017) e a linha de Arão até Jeozadaque e Jesua; levitas (74), cantores de Asafe, porteiros e netinins/servos de Salomão como escala de serviço; descendentes de Davi depois de Jeconias — Salatiel, Zorobabel e gerações sem trono; quem não comprovou a genealogia (Delaías, Tobias e Necoda, 652 em Esdras e 642 em Neemias) e os sacerdotes Habaías, Coz e Barzilai excluídos até um sacerdote com Urim e Tumim. Selo curto texto/interpretação e referência clicável na janela flutuante já existente em todo dado.
- **Quadro interativo dos grupos do retorno**: famílias, sacerdotes, levitas e servidores, descendentes de Davi e quem não comprovou, tocar abre o quadro do grupo logo abaixo e a escolha persiste em `dalet-genealogias-grupo-retorno-v1`; famílias em conjunto, sem fingir ficha de cada retornado.
- **Esdras 2 × Neemias 7**: tabela das divergências declaradas sem correção silenciosa (Ara 775 × 652, Azgade 1.222 × 2.322, Senaa 3.630 × 3.930, cantores, porteiros, sem prova 652 × 642 e total 42.360 nas duas), com a nota de que a soma dos itens não fecha com o total em nenhuma das listas; no celular vira cartões sem corte.
- **Investigação especial da identidade familiar após o exílio** em 4 artigos: o nome como documento sem rei e sem terra; genealogia, terra e função (o que a prova garantia e o caso do nome trocado de Barzilai); listas vivas e por que Esdras 2 e Neemias 7 divergem, explicações como hipóteses declaradas; fronteira e memória (Esdras 9–10 e Neemias 13 sem suavizar, Rute como contraponto interno, cantoras e servos nomeados).
- Três imagens próprias novas no padrão escuro/dourado, sem texto dentro, rosto inteiro, conferidas visualmente, WebP 960×540 por camadas: `retorno-familias-jerusalem.webp` (84 KB), `sacerdotes-levitas-retorno.webp` (80 KB) e `registro-das-familias.webp` (59 KB), em `src/assets/images/genealogias/`; na publicação vão por upload ao GitHub. Origem: ilustrações geradas para o projeto, registradas aqui, sem selo sobre a imagem.
- Arquivos da etapa: `src/dalet/genealogies/PosExilico.tsx` (novo), `GenealogiasRevista.tsx` (capítulos com âncoras), `GenealogyWorkspaceView.tsx` (renderização e navegação), `scripts/check-linha-tempo.ts` (5 verificações novas) e este registro, mais as 3 imagens. Sem `package-lock`/`dist`/`node_modules` nas mudanças da etapa. Amostra visual em `~/workspace/amostra-dalet-genealogias-lote6.jpg`.
- Limites honestos: sem prova no celular e na web de Genildo — quadro dos grupos com o dedo, tabela/cartões das listas, persistência do grupo escolhido e janela por referência no aparelho só o olho dele prova. A amostra é folha visual do bloco, não captura do aplicativo rodando. Publicação aprovada às 17:51 -03.

## DALET | GENEALOGIAS, lote 7 — Genealogia de Jesus Cristo (19 dez 2026, preparado localmente, aguardando aprovação)

- Aprovado por Genildo em 19 dez 2026 às 08:55 -03 preparar localmente, sem publicar. Nada enviado ao GitHub, sem deploy e sem SQL nesta etapa; `main` publicada segue em `f736bad`, com o lote 6 no ar.
- Novo componente independente `src/dalet/genealogies/GenealogiaJesus.tsx`, só na pasta de genealogias, sem tocar no core e sem duplicar árvore focal, busca, fichas, comparação escrita e laboratório nem deixar página antiga por baixo. Renderizado quando a Publicação VI está escolhida, capítulos do sumário e seções da navegação editorial ligados por âncoras `genealogias-jesus-*`; capítulos da publicação saem do “em breve”.
- **Mateus 1:1–17 completo nome a nome** nos três blocos de quatorze declarados pelo evangelista: Abraão a Davi com Tamar, Raabe e Rute nomeadas; Davi a Jeconias pela linha de Salomão com “a mulher de Urias”; exílio, Salatiel, Zorobabel e descendentes até José e Jesus, com a quebra do padrão em Mt 1:16. Filho de Davi e filho de Abraão como tese da lista; por que quatorze como hipóteses declaradas (memória, valor do nome Davi). **Nomes omitidos declarados** com referência: Acazias, Joás e Amazias entre Jorão e Uzias e Jeoiaquim entre Josias e Jeconias; “gerou” como “foi ancestral de”.
- **As mulheres da genealogia**: Tamar, Raabe, Rute e Bate-Seba em artigo próprio, interpretação declarada, sem apagar escândalo nem estrangeiridade; Maria como quinta mulher e a quebra do padrão “gerou”.
- **Lucas 3:23–38 completo nome a nome em sentido inverso**, 76 nomes de Jesus a Adão e o último elo Deus, árvore clicável nome por nome; “como se cuidava, filho de José” com a ressalva do evangelista; quem é Eli sem inventar explicação que o texto não dá (tradição de Joaquim declarada apócrifa); Natã filho de Davi sem trono; Cainã só na Septuaginta e em Lucas declarado.
- **Comparador interativo Mateus × Lucas por trechos** — Abraão a Davi (coincidência completa), Davi a Salatiel (Salomão × Natã, só Salatiel coincide e com pai diferente), Zorobabel a José e Jesus (Jacó × Eli), antes de Abraão (só Lucas) — listas lado a lado na mesma direção do tempo, coincidentes em dourado escuro, referência clicável de cada nome, escolha do trecho persistida em `dalet-genealogias-comparador-jesus-v1`. Hipóteses em artigos com dificuldades e limites: levirato de Júlio Africano, Maria/Eli sogro, linha real × familiar e fontes independentes — **sem apresentar Maria × José como fato comprovado**.
- Três imagens próprias novas no padrão escuro/dourado, sem texto dentro, rosto inteiro, conferidas visualmente, WebP 960×540 por camadas: `jose-maria-belem.webp` (57 KB), `mulheres-genealogia-jesus.webp` (54 KB) e `batismo-jordao-lucas.webp` (66 KB), em `src/assets/images/genealogias/`; na publicação vão por upload ao GitHub. Origem: ilustrações geradas para o projeto, registradas aqui, sem selo sobre a imagem.
- Arquivos da etapa: `src/dalet/genealogies/GenealogiaJesus.tsx` (novo), `GenealogiasRevista.tsx` (capítulos com âncoras), `GenealogyWorkspaceView.tsx` (renderização e navegação), `scripts/check-linha-tempo.ts` (5 verificações novas, 321 no total) e este registro, mais as 3 imagens. Sem `package-lock`/`dist`/`node_modules` nas mudanças da etapa. Amostra visual em `~/workspace/amostra-dalet-genealogias-lote7.jpg`.
- Limites honestos: sem prova no celular e na web de Genildo — blocos de nomes, árvore inversa de Lucas, comparador trecho por trecho com o dedo, persistência do trecho escolhido e janela por referência no aparelho só o olho dele prova. A amostra é folha visual do bloco, não captura do aplicativo rodando. Publicação aprovada às 17:51 -03.

## DALET | GENEALOGIAS, lote 8 — Profecias messiânicas e grandes curiosidades (19 dez 2026, preparado localmente, aguardando aprovação)

- Aprovado por Genildo em 19 dez 2026 às 09:10 -03 preparar localmente, sem publicar. Nada enviado ao GitHub, sem deploy e sem SQL nesta etapa; `main` publicada segue em `1ccefea`, com o lote 7 no ar.
- Novos componentes independentes `src/dalet/genealogies/ProfeciasMessianicas.tsx` e `CuriosidadesGenealogicas.tsx`, só na pasta de genealogias, sem tocar no core e sem duplicar comparador Mateus × Lucas, tabelas de Gênesis 5/11, laboratório das tradições nem deixar página antiga por baixo. Renderizados quando as Publicações VII e VIII estão escolhidas, capítulos do sumário e seções da navegação editorial ligados por âncoras `genealogias-profecias-*` e `genealogias-curiosidades-*`; capítulos das duas publicações saem do “em breve”. Peça editorial `BlocoArtigo` partilhada em `RevistaGenealogiasUi.tsx` para os dois componentes não duplicarem a renderização de artigos.
- **Publicação VII — genealogia e profecias messiânicas** em 4 seções, com quadro “O fio da promessa, elo por elo” ligando descendência da mulher, descendência de Abraão, tribo de Judá, casa de Davi, raiz e rebento de Jessé, Belém, Filho de Davi/Filho de Abraão e último Adão. Artigos completos de Gênesis 3:15, 12:1–3, 17, 22:18, 49:10, Números 24:17, 2 Samuel 7, Salmo 89, Isaías 11:1, 7:14, 9:6–7, Jeremias 23:5 e Miquéias 5:2, cada afirmação com fundamento bíblico clicável na janela flutuante já existente e explicação no contexto. Interpretação declarada sem forçar: protoevangelho como leitura posterior e debate coletivo × singular; “Siló” debatido; Mateus não cita Números 24:17 diretamente; Salomão como horizonte imediato de 2 Samuel 7 e tensão do exílio no Salmo 89; `almah` × `parthenos` e horizonte de Acaz em Isaías 7:14; origem antiga/eternidade em Miquéias 5:2 como tradução debatida.
- **Publicação VIII — grandes curiosidades genealógicas** em 4 seções e artigos completos, não respostas curtas: gerações e tempo entre Adão, Abraão e Jesus com lista, tradição, critério e modelo declarados (20/21 nomes Adão–Abraão conforme a tradição; 41 nomes únicos em Mateus de Abraão a Jesus; 56 em Lucas; 76 de Jesus a Adão; 1.948/2.249/3.314 anos Adão–Abraão no modelo Terá aos 70 e cerca de 3,9–5,3 mil anos Adão–Jesus apenas em modelo ilustrativo com Abraão por volta de 2000 a.C., sem data absoluta como certeza); por que Mateus e Lucas contam gerações diferentes, em síntese sem repetir o comparador; quem viveu na mesma época e quantas gerações poderiam conviver pela soma massorética, com limite declarado; genealogias com mulheres; genealogia mais extensa por critério; genealogias interrompidas; começar pelo pai ou pelo filho; primogênitos; identidade das tribos; genealogia, herança e sacerdócio; por que genealogias eram tão importantes para Israel.
- Quatro imagens próprias novas no padrão escuro/dourado, sem texto dentro, rosto inteiro, conferidas visualmente, WebP 960×540 por camadas: `promessa-descendencia-abraao.webp` (89 KB), `rebento-jesse-belem.webp` (98 KB), `geracoes-mesma-epoca.webp` (91 KB) e `heranca-tribo-sacerdocio.webp` (96 KB), em `src/assets/images/genealogias/`; na publicação vão por upload ao GitHub. Origem: ilustrações geradas para o projeto, registradas aqui, sem selo sobre a imagem.
- Arquivos da etapa: `src/dalet/genealogies/ProfeciasMessianicas.tsx` (novo), `CuriosidadesGenealogicas.tsx` (novo), `RevistaGenealogiasUi.tsx` (`BlocoArtigo` partilhado), `GenealogiasRevista.tsx` (capítulos VII/VIII com âncoras), `GenealogyWorkspaceView.tsx` (renderização e navegação), `scripts/check-linha-tempo.ts` (6 verificações novas, 327 no total) e este registro, mais as 4 imagens. Sem `package-lock`/`dist`/`node_modules` nas mudanças da etapa. Amostra visual em `~/workspace/amostra-dalet-genealogias-lote8.jpg` (folha dos blocos/imagens, não captura do aplicativo rodando).
- **Provas e limites honestos:** `npm run check` inteiro verde, incluindo 327 verificações na suíte da Linha do Tempo/revistas, lint e build. **Não testado:** celular e web de Genildo — capítulos VII/VIII no sumário, navegação editorial, artigos, quadro do fio da promessa, cartões de contagem/tempo, imagens e janela por referência no aparelho só o olho dele prova. Publicação aprovada às 17:51 -03.

## DALET | GENEALOGIAS, lote 9 — Fechamento da revista (19 dez 2026, preparado localmente, aguardando aprovação)

- Aprovado por Genildo em 19 dez 2026 às 14:47 -03 preparar localmente, sem publicar. Nada enviado ao GitHub, sem deploy e sem SQL nesta etapa; `main` publicada segue em `72fb406`, com as oito publicações no ar.
- **Fichas biográficas completas das 85 pessoas fichadas** (`fichasData.ts` novo + `GenealogyPersonInspector.tsx`): nome, nome original hebraico ou grego, transliteração, pronúncia, significado — debatido ou não explicado no texto declarado como tal —, período, tribo/família, número Strong quando registrado na ficha, pai e mãe quando conhecidos (Eva declarada sem ficha própria; mãe não informada declarada), cônjuge clicável quando fichado, filhos, irmãos, antepassados clicáveis, descendentes fichados, idades quando registradas, acontecimentos/contexto/participação, curiosidade e nota acadêmica das omissões/variantes, referências clicáveis na janela flutuante e conexões com referências cruzadas dentro da revista. Nenhum dado inventado para fechar a ficha.
- **Pesquisa acadêmica** reaproveitando a busca atual sem duplicar: nome, família, tribo, linhagem, período, personagem, referência bíblica (livro capítulo:versículo), palavra hebraica e grega, Strong quando registrado, referências cruzadas e notas acadêmicas, com filtros de período e tribo/família na mesma seção de investigação.
- **Fechamento editorial** (`FechamentoGenealogias.tsx` novo, faixa ligada ao sumário): glossário hebraico e grego com 30 termos, busca e referência clicável; bibliografia verificável das oito publicações com selo do tipo de fonte (texto bíblico, tradição textual, fonte antiga em domínio público, obra de referência); marcadores de leitura persistidos em `dalet-genealogias-marcadores-v1` levando de volta ao ponto inclusive trocando de publicação; continuar de onde parou em `dalet-genealogias-ultima-leitura-v1`; notas de pesquisa no Caderno já existente pela ponte `anotarNoCaderno` do adaptador, base única `dalet_caderno_v1`, sem segunda base e sem a página importar o core; PDF pela impressão do aparelho (`window.print`), folha só da página da revista sem botões e aviso honesto de que sai a publicação aberta com investigação e fechamento.
- Uma rolagem só, nada antigo por baixo, sem corte web/celular, leve por camadas; sem imagem nova nesta etapa.
- Arquivos da etapa: `src/dalet/genealogies/fichasData.ts` (novo), `FechamentoGenealogias.tsx` (novo), `GenealogyPersonInspector.tsx`, `genealogyProvider.ts`, `contracts.ts`, `GenealogyWorkspaceView.tsx`, `GenealogiasRevista.tsx`, `src/dalet/modules/GenealogiasBiblicasModule.tsx` (ponte do Caderno), `scripts/check-linha-tempo.ts` (6 verificações novas, 333 no total) e este registro. Sem `package-lock`/`dist`/`node_modules` nas mudanças da etapa. Amostra visual em `~/workspace/amostra-dalet-genealogias-lote9.jpg` (folha visual do bloco, não captura do aplicativo rodando).
- **Limites honestos:** sem prova no celular e na web de Genildo — ficha completa com o dedo, filtros de período/tribo, busca por Strong e referência, marcadores trocando de publicação, continuar lendo, nota no Caderno e PDF pela impressão do aparelho só o olho dele prova; a folha de impressão depende do navegador e da opção de gráficos de fundo do aparelho. Publicação aprovada às 17:51 -03.

### Correção das Genealogias: auditoria do antigo e nomes de Caim e de Sete — preparada localmente em 19 dez 2026 às 14:58 -03, aguardando aprovação

- **Auditoria do que ficou da página antiga:** árvore, pesquisa acadêmica, índice de personagens e fichas das 85 pessoas são recursos aprovados dentro da revista e permanecem como recurso, sem página antiga por baixo. O que saiu foi o **bloco antigo de comparações escritas** (`GenealogyComparisonView.tsx` removido), que aparecia depois de toda publicação e duplicava conteúdo novo: Caim × Sete duplicava artigo/curiosidades/nomes da Publicação I; Massorético × Septuaginta em Gênesis 11 duplicava tabela e laboratório da Publicação II; variações das tribos duplicavam árvore/fichas/curiosidades da Publicação III; Mateus × Lucas escrito duplicava o comparador da Publicação VI. Nenhuma informação das oito publicações ou do fechamento foi apagada. Destinos antigos da busca universal (`comparacao:<id>`) redirecionam às seções novas correspondentes — nomes de Caim e de Sete, laboratório das tradições, curiosidades das tribos e comparador Mateus × Lucas — e os capítulos do sumário apontam para essas seções, sem capítulo duplicado de comparação escrita.
- **Rótulos antigos limpos:** “Pesquisa acadêmica, árvore e comparações” virou “Pesquisa acadêmica e árvore genealógica”; “personagem(ns) no recorte” virou “personagens nesta seleção”; siglas TM/LXX/NT/AT expandidas nas fichas e dados visíveis para Texto Massorético, Septuaginta, Novo Testamento e Antigo Testamento; “Linhagem Cainita” virou “Linhagem de Caim”.
- **Nomes das duas descendências de Adão** em seção nova da Publicação I (`genealogias-adao-noe-nomes`, capítulo no sumário e na navegação editorial): descendência por Caim em Gênesis 4 — Adão, Caim, Abel sem descendência registrada, Enoque, Irade, Meujael, Metusael, Lameque, Jabal, Jubal, Tubalcaim e Naamá — e descendência por Sete até Noé em Gênesis 4:25–5:32 — Adão, Sete, Enos, Cainã, Maalalel, Jarede, Enoque, Matusalém, Lameque e Noé. Cada nome com português, hebraico, transliteração, pronúncia, significado e referência clicável na janela flutuante, reaproveitando `fichasData.ts` e `genealogyData.ts` sem duplicar dado nem tabela. Significado debatido ou não explicado no texto declarado como tal; nenhuma frase profética forçada a partir da sequência dos nomes; nomes iguais/parecidos dos dois ramos assinalados como listas distintas.
- Uma rolagem só, nada antigo por baixo, sem corte web/celular, sem tocar no core e sem imagem nova.
- Arquivos da etapa: `src/dalet/genealogies/AdaoNoe.tsx`, `GenealogyWorkspaceView.tsx`, `GenealogiasRevista.tsx`, `genealogyData.ts`, remoção de `src/dalet/genealogies/GenealogyComparisonView.tsx`, `scripts/check-linha-tempo.ts` (2 verificações novas, 335 no total) e este registro. Sem `package-lock`/`dist`/`node_modules` nas mudanças da etapa. Amostra visual em `~/workspace/amostra-dalet-genealogias-nomes-caim-sete.jpg` (folha visual do bloco, não captura do aplicativo rodando). Na publicação, a remoção do arquivo antigo precisa ir junto, além do código em texto.
- **Limites honestos:** sem prova no celular e na web de Genildo — listas de nomes com o dedo, hebraico da direita para a esquerda, referência por nome, ausência do bloco antigo depois das publicações e destinos da busca caindo nas seções novas só o olho dele prova. Publicação aprovada às 17:51 -03.

### Retorno ao ponto exato de leitura nas revistas — preparado localmente em 19 dez 2026 às 15:12 -03, aguardando aprovação

- Pedido de Genildo: nas páginas de Genealogias e Tabernáculo/Santuário já existe a seta de retorno ao topo; ao clicar em algo do texto e a página levar a outro ponto, um elementozinho perto da seta de topo deve voltar exatamente para onde ele estava lendo. Preparado localmente, sem publicar; `main` publicada segue em `ea82be0`.
- **Como funciona:** botão discreto só com símbolo (seta de desfazer), ao lado esquerdo da seta de topo, sem texto visível (nome só no rótulo acessível/dica “Voltar ao ponto onde eu estava lendo”), aparecendo quando há ponto anterior guardado — inclusive quando a seta de topo ainda não aparece. Qualquer clique dentro da revista que faça a página saltar para outro ponto (capítulo, sumário, nome, ficha, peça da planta, marcador, continuar lendo, seção anterior/próxima e a própria seta de topo) guarda antes o ponto exato de rolagem e o estado da revista naquele momento; clique que não move a página, como abrir a janela flutuante do versículo, não guarda nada, sem duplicar o retorno exato que a janela já tem nem o retorno do Leitor.
- **Pilha de retornos** por revista (`dalet-pontos-leitura-<módulo>-v1`, só nesta sessão, até 20 pontos, sem duplicar o mesmo ponto seguido): cada toque no botão volta um passo, inclusive trocando de publicação quando o salto trocou — Genealogias restaura publicação, busca, linhagem, personagem e ficha aberta; Santuário restaura modo, peça selecionada e publicação (evento `dalet-santuario-restaurar-publicacao` ouvido por `SantuarioRevista.tsx`, sem rolar por conta própria).
- Uma rolagem só, sem corte web/celular, leve, sem tocar no core; reaproveita a navegação editorial existente (`NavegacaoEditorialRevista.tsx` + `retornoRevista.ts`), sem duplicar.
- Arquivos da etapa: `src/dalet/components/NavegacaoEditorialRevista.tsx`, `src/dalet/components/retornoRevista.ts`, `src/dalet/genealogies/GenealogyWorkspaceView.tsx`, `src/dalet/tabernacle/TabernacleWorkspaceView.tsx`, `src/dalet/tabernacle/SantuarioRevista.tsx`, `scripts/check-linha-tempo.ts` (2 verificações novas, 337 no total) e este registro. Sem imagem nova, sem `package-lock`/`dist`/`node_modules` nas mudanças da etapa. Amostra visual em `~/workspace/amostra-dalet-retorno-ponto-leitura.jpg` (folha visual do botão, não captura do aplicativo rodando).
- **Limites honestos:** salto curto, menor que cerca de 180 px de rolagem, não guarda ponto (evita guardar clique que não tirou ele do lugar); rolagem manual grande logo depois de um clique pode guardar o ponto daquele clique, sem prejuízo — o botão só volta para onde ele estava. Sem prova no celular e na web de Genildo: botão ao lado da seta de topo, voltar passo a passo e troca de publicação com o dedo só o olho dele prova. Publicação aprovada às 17:51 -03.

### DALET | OS TEMPOS DE DEUS, lote 1 — estrutura da revista (19 dez 2026, preparado localmente, aguardando aprovação)

- Autorizado por Genildo em 19 dez 2026 às 15:21 -03 preparar localmente, sem publicar. Nada enviado ao GitHub, sem deploy e sem SQL nesta etapa; `main` publicada segue em `389b926`.
- **Estrutura da revista substituindo a página antiga de Calendário e Festas**, sem resto do antigo por baixo e com uma linguagem de rolagem só: masthead DALET | OS TEMPOS DE DEUS — “Da criação dos luminares à consumação de todas as coisas em Jesus Cristo”, onze publicações (quarto dia; laboratório astronômico; tempo na redenção; festas do Senhor; símbolos; Jesus e as festas; calendário no ministério; festas e Apocalipse; calendários da antiguidade; sacrifícios e sacerdócio; calendário e Daniel) e fechamento editorial, cada um com capa própria, seleção persistida, sumário navegável com capítulos numerados e futuro como “em breve” honesto, sem bastidor na tela.
- **Doze capas próprias novas** no padrão escuro/dourado, sem texto dentro, rostos inteiros quando há pessoa, conferidas visualmente uma a uma (símbolos e calendários refeitas: cordeiro vivo ao lado da mesa e pergaminhos em branco), WebP 960×540 entre 72 e 147 KB, carregadas por camadas (`loading="lazy"`) em `src/assets/images/tempos-de-deus/`; na publicação vão por upload ao GitHub. Amostra visual em `~/workspace/amostra-dalet-tempos-de-deus-lote1.jpg` (folha das capas/estrutura, não captura do aplicativo rodando).
- **Navegação editorial reaproveitada com os dois botões desde este lote**: sumário rápido, barra de progresso, anterior/próxima de seção, seta de retorno ao topo e botão ↩ de voltar ao último ponto de leitura, só símbolos, com pilha de retornos e restauração de publicação, vista, busca, filtro, mês e ficha. Tipo `calendario-festas` acrescentado ao retorno compartilhado das revistas.
- **Janela flutuante do versículo completa** (ARC/CVC, anterior/próximo, copiar, expandir, fixar na direita na web e embaixo no celular, retorno exato) no lugar da saída direta para o Leitor com painel de contexto por cima; ir ao texto completo guarda o retorno com botão visível no Leitor.
- **Base reaproveitada dentro da revista**: grade dos 12 meses com mês em foco controlado, linha do tempo anual sem rolagem lateral, comparação bíblico × rabínico × gregoriano, busca e filtros atuais e as 10 fichas de festas/ciclos como seção da própria página — gaveta inferior e rolagem interna da ficha removidas. Destinos da busca universal `festa:<id>` e `mes:<ordem>` continuam funcionando, abrindo a publicação das festas e a ficha ou o mês exato nas seções novas; caminho da busca atualizado para DALET | OS TEMPOS DE DEUS.
- **Classificação da evidência em 5 níveis** preparada como selo reutilizável (`SeloEvidencia.tsx`: declaração explícita; citação ou alusão identificável; correspondência tipológica; interpretação acadêmica ou teológica; hipótese investigativa), com legenda do método na página.
- Toques mínimos declarados fora da pasta do módulo: nome/descrição no registro e no menu (DALET | OS TEMPOS DE DEUS / Os Tempos de Deus), tipo de revista do retorno compartilhado e caminho do índice da busca. Core, `App.tsx` e `main.tsx` intocados; módulo continua preguiçoso.
- Provas: 6 verificações novas na suíte da Linha do Tempo/revistas. Limites honestos: artigos das publicações ainda “em breve” — só estrutura, capas, sumário, evidência e recursos atuais; sem prova no celular e na web de Genildo (capas duas a duas no celular, primeira tela, dois botões, janela, ficha sem gaveta e destinos da busca só o olho dele prova).

### DALET | OS TEMPOS DE DEUS — lote 2 preparado localmente (19 dez 2026, aguardando aprovação)

- Publicação I, O Quarto Dia, completa em `src/dalet/calendar/QuartoDia.tsx` (carregamento preguiçoso, pedaço próprio), capítulos fora do “em breve”, referência clicável na janela flutuante e selo da evidência em 5 níveis em cada conexão. Sem publicar, sem GitHub, sem deploy, sem SQL; main publicada segue em 9b70dd8.
- Exegese de Gênesis 1:14–19 palavra por palavra (ma’or, shemesh, yareach, kochavim, otot, mo’adim, yamim, shanim) com hebraico, pronúncia, raiz, traduções e ocorrências conferidas em verbetes Strong públicos (WLC etiquetado; critério declarado na tela), incluindo a declaração de que shemesh/yareach não aparecem no texto. Mo’adim comparado com Levítico 23:2,4,37,44 como mesmo vocabulário (selo 2), sem afirmar mais do que os textos permitem.
- Por que o quarto dia, luminares e calendário com diagrama lunissolar leve em SVG, panorama de 29 conexões no AT e 16 no NT com natureza e selo declarados, e consumação (Gn 1 × Is 60 × Ap 21:23; 22:5) distinguindo ausência de necessidade de iluminação de extinção dos astros.
- Três imagens próprias novas conferidas visualmente (quarto-dia-luminares/calendario/consumacao.webp, 98–108 KB, sem texto; na consumação sem Sol nem Lua), por camadas com loading lazy. Na publicação vão por upload ao GitHub, preferencialmente pelo navegador do celular.
- Provas: `npm run check` inteiro verde, suíte em 352 verificações (9 novas). Limites honestos: sem prova no celular e na web de Genildo — artigo, fichas das palavras, diagrama, selos, imagens e os dois botões de retorno só o olho dele prova. Aguardando aprovação para publicar.

### DALET | OS TEMPOS DE DEUS — lote 3 preparado localmente (19 dez 2026, aguardando aprovação)

- Aprovado por Genildo em 19 dez 2026 às 15:35 -03 preparar localmente, sem publicar. Nada enviado ao GitHub, sem deploy e sem SQL nesta etapa; `main` publicada segue em `9972f5e`, com o lote 2 no ar.
- Publicação II, Laboratório Astronômico, completa em `src/dalet/calendar/LaboratorioAstronomico.tsx` (carregamento preguiçoso, pedaço próprio), capítulos fora do “em breve” (cinco capítulos: ciclo lunar, lua nova, estações, ano agrícola e simulador), dentro da pasta de calendário, sem tocar no core, SVG/CSS leve sem biblioteca 3D, todo o cálculo local no aparelho. Uma rolagem só, sem corte web/celular, os dois botões de retorno (topo e ↩) pela navegação editorial existente, referência clicável na janela flutuante e selo de evidência nas conexões bíblicas.
- **Ciclo lunar animado Sol–Terra–Lua** com as 8 fases, avanço/recuo por controle deslizante e chips de fase, iluminação e idade média, disco como se vê da Terra com escolha persistida de hemisfério (sul/Brasil por padrão, norte), posição relativa na órbita, duração sinódica média de 29,53 dias declarada e a diferença entre fase e posição no céu. **Lua nova e meses**: conjunção invisível × primeiro crescente visível × calendário calculado sem confundir os três, comparador de horas desde a conjunção com faixas de visibilidade qualitativas declaradas, observação com testemunhas e mês intercalar como reconstrução histórica (selo 4). **Sol e estações**: translação animada, eixo de 23,44° sempre para o mesmo lado, equinócios e solstícios, declinação e duração do dia em Jerusalém por fórmula média declarada, distinguindo calendário astronômico moderno das observações agrícolas do antigo Israel. **Ano agrícola** mês a mês (cevada, trigo, vindima, azeitonas, chuvas temporãs/serôdias e seca) ligado às festas, calendário de Gezer com datação debatida declarada e separação honesta: sem evidência de que a fase da Lua determine produtividade — Lua como relógio, não causa. **Simulador lunissolar**: ano gregoriano (1900–2100) e mês hebraico selecionáveis, incluindo Adar II com aviso honesto quando o ano não é intercalar, dia a dia com data gregoriana, fase média e festas assinaladas; método declarado (calendário calculado rabínico do navegador, idade média da Lua pelo ciclo sinódico) e limites (não é o observacional do Segundo Templo, dia hebraico começa ao pôr do sol da véspera, Primícias/Pentecostes na contagem rabínica com a saduceia declarada debatida).
- Animações com pausar e velocidade −/+ persistidos por ferramenta (`dalet-tempos-lab-*`), seleções do estudante persistidas, respeito à redução de movimento do aparelho (nada anda sozinho; só toca quando ele tocar).
- Duas imagens próprias novas no padrão escuro/dourado, sem texto dentro, conferidas visualmente, WebP 960×540 por camadas: `laboratorio-primeiro-crescente.webp` (56 KB) e `laboratorio-ano-agricola.webp` (107 KB), em `src/assets/images/tempos-de-deus/`; na publicação vão por upload ao GitHub, preferencialmente pelo navegador do celular. Origem: ilustrações geradas para o projeto, registradas aqui, sem selo sobre a imagem.
- Arquivos da etapa: `src/dalet/calendar/LaboratorioAstronomico.tsx` (novo), `TemposDeDeusRevista.tsx` (capítulos da Publicação II com âncoras), `CalendarWorkspaceView.tsx` (renderização preguiçosa e seções de navegação), `scripts/check-linha-tempo.ts` (10 verificações novas, 362 no total) e este registro, mais as 2 imagens. Sem `package-lock`/`dist`/`node_modules` nas mudanças da etapa. Amostra visual em `~/workspace/amostra-dalet-tempos-lote3.jpg` (folha visual do bloco, não captura do aplicativo rodando).
- **Limites honestos:** valores astronômicos médios (mês sinódico real varia cerca de 29,2–29,8 dias; fase do simulador com aproximação de horas; duração do dia por fórmula média, erro de poucos minutos); sem prova no celular e na web de Genildo — animações, controles com o dedo, simulador ano a ano e os dois botões de retorno só o olho dele prova. Publicação aprovada às 17:51 -03.

### DALET | OS TEMPOS DE DEUS — lote 4 preparado localmente (19 dez 2026, aguardando aprovação)

- Aprovado por Genildo em 19 dez 2026 às 15:53 -03 preparar localmente, sem publicar. Nada enviado ao GitHub, sem deploy e sem SQL nesta etapa; `main` publicada segue em `fb6af6c`, com o lote 3 no ar.
- Publicação III, Do Princípio ao Fim — o tempo na história da redenção, completa em `src/dalet/calendar/TempoRedencao.tsx` (carregamento preguiçoso, pedaço próprio), capítulos fora do “em breve” (quatro capítulos: origens; Êxodo; reinos; Cristo), dentro da pasta de calendário, sem tocar no core e sem duplicar Linha do Tempo, Santuário ou Genealogias — liga para elas em nota curta onde serve. Uma rolagem só, sem corte web/celular, os dois botões de retorno (topo e ↩) pela navegação editorial existente.
- **Cronologia navegável nas 18 etapas dele**, com índice tocável 01–18 no topo da publicação e cada etapa em artigo próprio: 1 criação e organização do tempo (Gn 1–2); 2 dilúvio e ciclos naturais (Gn 7–8); 3 aliança com Abraão (Gn 12–17, 400 × 430 anos sem harmonização silenciosa); 4 libertação do Egito (Êx 12); 5 instituição do calendário religioso (Êx 12:2, dupla contagem e nomes dos meses sem anacronismo); 6 tempos determinados (Lv 23); 7 calendário sacerdotal (Nm 28–29); 8 descanso e jubileu (Lv 25, prática histórica debatida declarada); 9 monarquia (festa do oitavo mês de Jeroboão, Páscoas de Ezequias e Josias); 10 exílio (setenta anos e sábado da terra); 11 restauração (altar antes do templo, Neemias 8); 12 Segundo Templo (Purim, Dedicação, calendário de 364 dias de Qumran, observação reconstruída declarada); 13 festas no ministério; 14 morte e ressurreição (divergência João × sinóticos declarada, sem fechar aqui); 15 Pentecostes (Sinai como interpretação nível 4); 16 comunidade apostólica (sábado, primeiro dia e liberdade do calendário); 17 tempos proféticos sem calendário inventado (Mt 24:36 como limite do próprio texto); 18 nova criação (fruto mês a mês, sem extinção dos astros afirmada).
- Cada etapa com quadro “O tempo nesta etapa”, artigo em dois parágrafos, conexão com **selo de evidência** (18 selos) e referências clicáveis na janela flutuante. Data absoluta nunca como certeza quando depende de pressupostos; tradição e reconstrução declaradas; divergências sem correção silenciosa.
- Quatro imagens próprias novas no padrão escuro/dourado, sem texto dentro, rostos inteiros ou de costas, conferidas visualmente uma a uma, WebP 960×540 por camadas: `redencao-origens.webp` (100 KB), `redencao-exodo.webp` (64 KB), `redencao-restauracao.webp` (110 KB) e `redencao-nova-criacao.webp` (107 KB), em `src/assets/images/tempos-de-deus/`; na publicação vão por upload ao GitHub, preferencialmente pelo navegador do celular. Origem: ilustrações geradas para o projeto, registradas aqui, sem selo sobre a imagem.
- Arquivos da etapa: `src/dalet/calendar/TempoRedencao.tsx` (novo), `TemposDeDeusRevista.tsx` (capítulos da Publicação III com âncoras), `CalendarWorkspaceView.tsx` (renderização preguiçosa e seções de navegação), `scripts/check-linha-tempo.ts` (7 verificações novas, 369 no total) e este registro, mais as 4 imagens. Sem `package-lock`/`dist`/`node_modules` nas mudanças da etapa. Amostra visual em `~/workspace/amostra-dalet-tempos-lote4.jpg` (folha visual do bloco, não captura do aplicativo rodando).
- **Limites honestos:** sem prova no celular e na web de Genildo — índice das 18 etapas com o dedo, artigos, selos, imagens e os dois botões de retorno só o olho dele prova. Publicação aprovada às 17:51 -03.

### DALET | OS TEMPOS DE DEUS — lote 5 preparado localmente (19 dez 2026, aguardando aprovação)

- Aprovado por Genildo em 19 dez 2026 às 16:01 -03 preparar localmente, sem publicar. Nada enviado ao GitHub, sem deploy e sem SQL nesta etapa; `main` publicada segue em `a3bb633`, com o lote 4 no ar.
- Publicação IV, As Festas do Senhor — festas de primavera em artigo completo em `src/dalet/calendar/FestasPrimavera.tsx` (carregamento preguiçoso, pedaço próprio), capítulos fora do “em breve” (Páscoa, Ázimos, Primícias, Shavuot e calculadora do Ômer), dentro da pasta de calendário, sem tocar no core e sem duplicar Santuário, Simbolismo ou as fichas atuais — as fichas de consulta são a base expandida, sem ficha e artigo repetindo o mesmo texto; ligação em nota curta onde serve. Uma rolagem só, sem corte web/celular, os dois botões de retorno (topo e ↩) pela navegação editorial existente.
- **Cada festa nas quatro dimensões** — instituição no Antigo Testamento; significado histórico e ritual para Israel; desenvolvimento na história judaica; relação com Cristo e o Novo Testamento — com quadro de dados (data e mês, duração, texto de instituição, elementos materiais, alimentos, sacrifícios de Números 28–29, função sacerdotal e contexto agrícola), termos hebraicos com transliteração e pronúncia, referência clicável na janela flutuante e selo de evidência em cada conexão. Páscoa distinguindo ritual original de interpretação cristológica e o Seder pós-70 declarado como desenvolvimento, não como ritual do Êxodo; Ázimos com fermento, pureza e pressa; Primícias com molho movido, cevada e o debate fariseus × saduceus × Qumran do dia da contagem; Shavuot com contagem do Ômer, trigo, Rute, Êxodo 19, Joel 2 e Atos 2, Sinai × Pentecostes como conexão interpretativa nível 4 com evidências e limites. Divergência das listas de sacrifícios de Levítico 23 × Números 28 em Shavuot declarada, sem harmonização silenciosa. Bibliografia verificável ao fim da publicação, com tipo de fonte declarado e obra moderna só como referência e síntese em palavras próprias.
- **Calculadora da contagem do Ômer**: métodos rabínico (16 de Nisã) e saduceu (domingo dentro da semana dos Ázimos) declarados, cinquenta dias dia a dia com semanas completas assinaladas, ano gregoriano com −/+ (1900–2100), método, ano e dia escolhido persistidos como ele deixou (`dalet-tempos-omer-*`), cálculo local leve a partir do calendário hebraico calculado do aparelho, metodologia e limites na tela (não é o observacional do Segundo Templo; dia hebraico começa ao pôr do sol da véspera; Qumran fica para a Publicação IX).
- Quatro imagens próprias novas no padrão escuro/dourado, sem texto dentro, rostos inteiros, cordeiro vivo na Páscoa, conferidas visualmente uma a uma, WebP 960×540 por camadas: `festas-pascoa.webp` (75 KB), `festas-paes-asmos.webp` (102 KB), `festas-primicias.webp` (105 KB) e `festas-pentecostes.webp` (135 KB), em `src/assets/images/tempos-de-deus/`; na publicação vão por upload ao GitHub, preferencialmente pelo navegador do celular. Origem: ilustrações geradas para o projeto, registradas aqui, sem selo sobre a imagem. Ressalva para o olho dele: na imagem de Shavuot, o templo ao longe saiu com fachada de colunas em estilo clássico.
- Arquivos da etapa: `src/dalet/calendar/FestasPrimavera.tsx` (novo), `TemposDeDeusRevista.tsx` (capítulos da Publicação IV com âncoras), `CalendarWorkspaceView.tsx` (renderização preguiçosa e seções de navegação), `scripts/check-linha-tempo.ts` (10 verificações novas, 379 no total) e este registro, mais as 4 imagens. Sem `package-lock`/`dist`/`node_modules` nas mudanças da etapa. Amostra visual em `~/workspace/amostra-dalet-tempos-lote5.jpg` (folha das imagens, não captura do aplicativo rodando).
- **Limites honestos:** sem prova no celular e na web de Genildo — artigos, quadros de dados, selos, imagens, calculadora dia a dia nos dois métodos e os dois botões de retorno só o olho dele prova. Publicação aprovada às 17:51 -03.

### DALET | OS TEMPOS DE DEUS — lote 6 preparado localmente (19 dez 2026, aguardando aprovação)

- Aprovado por Genildo em 19 dez 2026 às 16:13 -03 preparar localmente, sem publicar. Nada enviado ao GitHub, sem deploy e sem SQL nesta etapa; `main` publicada segue em `413b28a`, com o lote 5 no ar.
- Publicação IV, As Festas do Senhor — festas de outono e ciclos de descanso em artigo completo em `src/dalet/calendar/FestasOutono.tsx` (carregamento preguiçoso, pedaço próprio confirmado no build), capítulos fora do “em breve” (Trombetas, Expiação, diagrama de Levítico 16, Tabernáculos, sábados/shemitá/jubileu e Dedicação/Purim), dentro da pasta de calendário, sem tocar no core e sem duplicar Santuário, Simbolismo ou as fichas atuais — ligação em nota curta onde serve. Uma rolagem só, sem corte web/celular, os dois botões de retorno (topo e ↩) pela navegação editorial existente.
- **Cada festa nas quatro dimensões** — instituição no Antigo Testamento; significado histórico e ritual para Israel; desenvolvimento na história judaica; relação com Cristo e o Novo Testamento — com quadro de dados (data e mês, duração, texto de instituição, elementos materiais, alimentos, sacrifícios de Números 29, função sacerdotal e contexto agrícola), termos hebraicos com transliteração e pronúncia, referência clicável na janela flutuante e selo de evidência em cada conexão. Trombetas com Rosh Hashaná declarado como desenvolvimento posterior e trombetas proféticas sem forçar cumprimento (Apocalipse 8–11 como hipótese, selo 5); Expiação com Levítico 16 completo, Azazel debatido declarado, Daniel 8–9 e Hebreus 7–10 com declaração do próprio texto (selo 1); Tabernáculos com libação de água e iluminação declaradas como tradição do Segundo Templo, não texto de Levítico, e João 7–8 no contexto da festa.
- **Diagrama animado do ritual de Levítico 16** passo a passo em 10 passos (preparação e vestes de linho; novilho pelo próprio pecado; dois bodes e sortes; incenso dentro do véu; sangue do novilho; bode do Senhor e purificação do santuário; confissão sobre o bode vivo; banho e holocaustos; restos fora do arraial; estatuto perpétuo), esquema SVG leve do percurso átrio → porta → Lugar Santo → Santo dos Santos, com tocar/pausar, passo anterior/próximo, chips dos 10 passos e velocidade −/+ persistidos como ele deixou (`dalet-tempos-expiacao-*`); nada anda sozinho ao abrir. Esquema do percurso, não planta do santuário — planta e peças no DALET | SANTUÁRIO.
- **Sábados, ano sabático/shemitá e jubileu** em artigo próprio nas quatro dimensões, prática histórica debatida declarada (negligência registrada, jubileu sem registro claro de celebração); **seção declarada fora de Levítico 23**: Dedicação/Hanucá (1 Macabeus 4, deuterocanônico declarado; milagre do azeite como tradição posterior) e Purim (Ester 9), sem enfiar as duas na lista do Sinai. Bibliografia verificável ao fim, com tipo de fonte declarado e obra moderna só como referência e síntese em palavras próprias.
- Quatro imagens próprias novas no padrão escuro/dourado, sem texto dentro, rostos inteiros ou de costas, conferidas visualmente uma a uma, WebP 960×540 por camadas: `festas-trombetas.webp` (73 KB), `festas-expiacao.webp` (91 KB, dois bodes vivos), `festas-tabernaculos.webp` (136 KB) e `festas-descanso-jubileu.webp` (142 KB), em `src/assets/images/tempos-de-deus/`; na publicação vão por upload ao GitHub, preferencialmente pelo navegador do celular. Origem: ilustrações geradas para o projeto, registradas aqui, sem selo sobre a imagem. A seção Dedicação/Purim ficou sem imagem própria para não repetir a de Tabernáculos na mesma página. Ressalvas para o olho dele: na Expiação o sumo sacerdote aparece com peitoral dourado sobre as vestes brancas (em Levítico 16 ele entra só de linho) e em Tabernáculos há um grande candelabro aceso ao longe sobre Jerusalém.
- Arquivos da etapa: `src/dalet/calendar/FestasOutono.tsx` (novo), `TemposDeDeusRevista.tsx` (capítulos da Publicação IV com âncoras), `CalendarWorkspaceView.tsx` (renderização preguiçosa e seções de navegação), `scripts/check-linha-tempo.ts` (10 verificações novas, 389 no total) e este registro, mais as 4 imagens. Sem `package-lock`/`dist`/`node_modules` nas mudanças da etapa. Amostra visual em `~/workspace/amostra-dalet-tempos-lote6.jpg` (folha das imagens, não captura do aplicativo rodando).
- Provas: `npm run check` inteiro verde (389 verificações na suíte da Linha do Tempo/revistas, lint e build, pedaço preguiçoso próprio das festas de outono confirmado). **Limites honestos:** sem prova no celular e na web de Genildo — artigos, quadros de dados, selos, imagens, diagrama animado com o dedo e os dois botões de retorno só o olho dele prova. Publicação aprovada às 17:51 -03.

## DALET | OS TEMPOS DE DEUS, lote 7 — Símbolos das festas (19 dez 2026, publicação aprovada às 17:51 -03)

- Aprovado por Genildo em 19 dez 2026 às 17:32 -03 preparar localmente, sem publicar; autorizações expressas às 17:35 e 17:40 -03 para trabalhar sobre o código atual do GitHub mesmo com o aviso da trava de segurança. Publicação aprovada por Genildo em 19 dez 2026 às 17:51 -03 sobre a `main` remota em `88a782b` (só as 4 imagens do lote, um commit acima do lote 6 `e8cd4e8`), reaproveitadas sem duplicar.
- Publicação V completa em componente preguiçoso próprio `src/dalet/calendar/SimbolosFestas.tsx`, tipos em `simbolosTipos.ts` e dados em 4 arquivos por grupo (`simbolosDadosCordeiro/Colheita/Santuario/Cabanas.ts`), só na pasta do calendário, sem tocar no core. Capítulos do sumário e seções da navegação editorial ligados por âncoras `tempos-simbolos-*`; capítulos da publicação saem do “em breve”.
- **26 símbolos nomeados** (a lista combinada nomeia 26, embora o plano dissesse 25 — divergência declarada, nenhum símbolo cortado): cordeiro, sangue, pães sem fermento, fermento, água, vinho, trigo, cevada, frutos, primeira colheita, sete semanas, cinquenta dias, trombetas, som, fogo, incenso, sangue no santuário, véu, sacerdote, bode emissário, cabanas, ramos, luz, descanso, alegria e peregrinação. Cada um nas **oito dimensões** (função original; Antigo Testamento; profetas; Evangelhos; cartas; Apocalipse; relações cristológicas; explícito × interpretação posterior), 208 textos, cerca de 14 mil palavras, ausências honestas declaradas e tradição posterior nunca como texto de Levítico.
- **Rede de conexões interativa**: 78 conexões, cada uma com selo de evidência (44 nível 1, 19 nível 2, 11 nível 3, 4 nível 4, nenhuma nível 5 nesta rede) e 156 referências clicáveis na janela flutuante existente; símbolo escolhido persiste em `dalet-tempos-simbolo-v1`; tocar no símbolo ligado segue a rede. Módulo Simbolismo ligado em nota nas fichas correspondentes, sem repetir o conteúdo dele; Santuário não duplicado.
- Quatro imagens já enviadas em `88a782b`, conferidas uma a uma (sem texto dentro, sem rosto cortado, combinando com os grupos), WebP por camadas: `simbolos-cordeiro-azimos.webp` (67 KB), `simbolos-colheita.webp` (86 KB), `simbolos-santuario.webp` (81 KB) e `simbolos-cabanas-luz.webp` (122 KB), em `src/assets/images/tempos-de-deus/`. Ressalvas para o olho dele: em Cabanas, a cúpula dourada ao longe é construção muito posterior ao tempo bíblico; no Santuário, o altar de incenso aparece grande, em primeiro plano.
- Arquivos da etapa: `SimbolosFestas.tsx`, `simbolosTipos.ts` e os 4 `simbolosDados*.ts` (novos), `TemposDeDeusRevista.tsx` (capítulos com âncoras), `CalendarWorkspaceView.tsx` (renderização preguiçosa e seções), `scripts/check-linha-tempo.ts` (7 verificações novas, 396 no total; mais a exclusão da imagem órfã antiga do Templo na contagem das cenas do tabernáculo, que fazia a prova falhar no topo) e este registro. Sem `package-lock`/`dist`/`node_modules` nas mudanças da etapa. Amostra visual em `~/workspace/amostra-dalet-tempos-lote7.jpg`.
- **Limites honestos:** sem prova no celular e na web de Genildo e sem largura verdadeira de celular obtida nesta preparação — rede com o dedo, artigos, selos, imagens e os dois botões de retorno só o olho dele prova. A amostra é folha visual das imagens e dos blocos, não captura do aplicativo rodando. Publicação aprovada às 17:51 -03.

## Revistas — margens unificadas (19 dez 2026, publicação aprovada às 18:18 -03)

- Pedido de Genildo com dois prints em 19 dez 2026 às 18:17 -03: Tempos de Deus centralizado e estreito na web; Genealogias com cards mais largos e visual amplo. Todas as páginas de revista com as mesmas margens da página Tabernáculo e Templo (Santuário). Questão só visual, nenhum conteúdo muda. Preparado localmente e publicação aprovada por Genildo às 18:18 -03; `main` remota conferida em `7072e56` (lote 7 publicado) antes do envio.
- Causa medida no código: o shell (`CentralWorkspace.tsx`) dava margem ampla só a Santuário (`max-w-none`, respiro do contêiner) e Genealogias (`max-w-none px-4 sm:px-6 lg:px-10`, sem contêiner interno nem teto); Tempos de Deus caía no padrão estreito `max-w-[1160px]` e ainda somava o contêiner interno `max-w-[1440px] px-4 sm:px-6 lg:px-8` — margem dupla no celular (32px por lado) e teto de 1160px na web. Santuário: contêiner `max-w-[1440px] px-4 py-3 sm:px-5 sm:py-4 lg:px-6`.
- Unificação: as três revistas (Santuário, Genealogias, Tempos de Deus — únicas no padrão de revista com navegação editorial) na mesma regra do shell do Santuário e no mesmo contêiner interno de 1440px com o mesmo respiro lateral (`px-4 sm:px-5 lg:px-6`). Genealogias ganhou o contêiner que não tinha; Tempos saiu do teto de 1160px e da margem dupla. Medida de leitura longa (`max-w-3xl` nos parágrafos) intacta nas três. Cena do Santuário segue margem a margem no celular; persistência, dois botões e janela flutuante intactos.
- Observações da verificação do lote 7 incluídas por serem do mesmo visual: barra fixa do sumário sólida (sem translucidez sobre o texto ao rolar) e subtítulo da janela do versículo quebrando em vez de cortar com reticências.
- Arquivos da etapa: `src/dalet/components/CentralWorkspace.tsx`, `src/dalet/calendar/CalendarWorkspaceView.tsx`, `src/dalet/genealogies/GenealogyWorkspaceView.tsx`, `src/dalet/components/NavegacaoEditorialRevista.tsx`, `src/dalet/components/JanelaVersiculoFlutuante.tsx`, `scripts/check-linha-tempo.ts` (3 verificações novas) e este registro. Sem `package-lock`/`dist`/`node_modules`.
- **Limites honestos:** sem prova no celular e na web de Genildo e sem largura verdadeira de celular obtida nesta preparação — cards largos e margens iguais nas três revistas só o olho dele prova. Amostra visual antes/depois em `~/workspace/amostra-margens-revistas.jpg` (folha de medidas, não captura do aplicativo rodando).

## Genealogias — imagem de Adão e Eva com peles (19 dez 2026, publicação aprovada às 18:35 -03)

- Correção pedida por Genildo com print em 19 dez 2026 às 18:31 -03: no artigo "Adão até Noé" (Publicação I), Adão e Eva vestiam tecido muito além do tempo deles; depois do pecado Deus os vestiu com peles (Gênesis 3:21). Preparado localmente e publicação aprovada por Genildo em 19 dez 2026 às 18:35 -03; `main` remota conferida em `b7ec2d4` (margens das revistas) antes do envio e `npm run check` inteiro verde de novo.
- A imagem antiga `adao-eva-jardim.webp` aparecia só nesse artigo (`AdaoNoe.tsx`, Figura abaixo do título) e na prova; capa da Publicação I é outro arquivo, fichas de Adão/Eva não têm imagem, Linha do Tempo/busca/Personagens não a usam. Trocada pela nova `adao-eva-peles-v2.webp` (nome versionado contra cache), WebP 960×540, 124 KB, em `src/assets/images/genealogias/`; alt e legenda atualizados citando Gênesis 3:21; prova `scripts/check-linha-tempo.ts` atualizada. O arquivo antigo ficará órfão no GitHub após a publicação — remover só se Genildo pedir.
- Imagem nova gerada para o projeto, registrada aqui, sem selo sobre a imagem, conferida visualmente peça por peça na primeira geração: túnicas de peles de animais com pelo, costuras rústicas e cordões, sem tecido tecido, bordado, joias ou sandálias modernas; rostos inteiros com folga acima da cabeça, mãos naturais, jardim ao entardecer dourado, sem texto e sem maçã mordida. Amostra em `~/workspace/amostra-adao-eva-peles.jpg` (imagem em tamanho grande, não captura do aplicativo).
- Casos parecidos auditados e declarados para o olho dele, sem troca nesta etapa (gerações seguintes, tecido já plausível; estender a regra das peles é decisão dele): Caim/Abel, Enoque, capa Adão–Noé (patriarcas idosos), Noé e família, capa Noé–Abraão, gerações da mesma época e origens da redenção, todos de túnicas/mantos. Éden/Criação na Linha do Tempo e capas dos Tempos sem humanos ou sem tecido discernível. Obras clássicas externas (Cranach, Michelangelo) são arte histórica creditada, fora desta correção.
- Arquivos da etapa: `src/dalet/genealogies/AdaoNoe.tsx`, `scripts/check-linha-tempo.ts`, este registro e a imagem nova (binária, sobe na publicação aprovada pelo caminho estabelecido). Sem `package-lock`/`dist`/`node_modules`.
- **Limites honestos:** sem prova no celular e na web de Genildo — imagem, legenda e artigo só o olho dele prova.

## DALET | OS TEMPOS DE DEUS, lote 8 — Jesus e as festas + calendário no ministério (19 dez 2026, publicação aprovada às 20:32 -03)

- Aprovado por Genildo em 19 dez 2026 às 20:17 -03 preparar localmente, sem publicar; confirmação expressa às 20:26 -03, ciente do risco apontado pela trava de segurança sobre a cópia local, para trabalhar sobre o código atual dela e rodar conferências. Preparado localmente sobre o topo remoto `e52c15d`. **Publicação aprovada por Genildo às 20:32 -03**: as 4 imagens subiram ao GitHub no commit `1309485` e o código da etapa segue em lotes pequenos de texto, com deploy manual de produção na Vercel.
- **Publicação VI completa** em componente preguiçoso próprio `src/dalet/calendar/JesusFestas.tsx` (pedaço de 54 KB no build): tabela comparativa sombra × realidade com **12 festas/ritos** (Páscoa, ázimos, primícias, Pentecostes, trombetas, expiação, tabernáculos, sábado/descanso, Dedicação, Purim, jubileu, sacrifícios diários), cada linha com sombra no AT, realidade no NT e **limite honesto** do que o texto não afirma; **45 conexões** com natureza declarada e selo (13 cumprimento explícito nível 1, 8 alusão nível 2, 6 tipologia nível 3, 15 interpretação nível 4, 3 hipótese nível 5) e 90 referências clicáveis. Trombetas, Dedicação e Purim declaram que o NT não declara cumprimento delas em Jesus — nenhuma festa apresentada como cumprimento individual e cronológico declarado sem texto. Filtro por natureza da relação persistido (`dalet-tempos-jesus-natureza-v1`). **3 artigos** de aprofundamento (Colossenses 2:16–17; Hebreus 8–10; Gálatas 4 + Efésios 1), 5 parágrafos cada, com o que os textos afirmam e não afirmam.
- **Publicação VII completa** em `src/dalet/calendar/CalendarioMinisterio.tsx` (pedaço próprio no build): **12 eventos** da Páscoa da infância ao Pentecostes, **comparador Mateus × Marcos × Lucas × João** com 48 presenças (28 com referência clicável, 20 sem registro declaradas), evento escolhido persistido (`dalet-tempos-ministerio-evento-v1`), cronologia completa evento por evento e **24 conexões** com selo (7 nível 1, 3 nível 2, 7 nível 3, 4 nível 4, 3 nível 5). Divergências declaradas sem harmonização: purificação do templo no início (João) × no fim (sinóticos), festa sem nome de João 5:1 como hipótese histórica, última ceia sinóticos × João 13:1/18:28 com hipóteses (calendários diferentes, refeição antecipada, leitura teológica) e limites, "sábado grande" debatido, dia do Ômer fariseus × saduceus, duração de cerca de três anos e meio como estimativa calculada das três Páscoas nomeadas de João. Natureza nova `hipotese-historica` nos tipos, para hipótese de cronologia não aparecer como escatológica na tela.
- Tipos em `jesusTipos.ts`, dados em `jesusDadosSombras.ts` e `jesusDadosMinisterio.ts`, só na pasta do calendário, sem tocar no core. Capítulos das Publicações VI e VII com âncoras no sumário e seções na navegação editorial; saem do "em breve". Margens amplas de 1440px, uma rolagem só, dois botões de retorno e janela flutuante existentes; Simbolismo, Santuário e Linha do Tempo ligados em nota, sem repetir conteúdo.
- Quatro imagens próprias novas no padrão escuro/dourado, sem texto dentro, conferidas visualmente uma a uma, WebP 960×540: `jesus-cordeiro-ceia.webp` (85 KB), `jesus-veu-rasgado.webp` (59 KB), `ministerio-peregrinos.webp` (121 KB, segunda geração — a primeira veio com colunata greco-romana no templo e foi reprovada) e `ministerio-ressurreicao-amanhecer.webp` (142 KB), em `src/assets/images/tempos-de-deus/`; na publicação vão por upload ao GitHub, preferencialmente pelo navegador do celular. Origem: ilustrações geradas para o projeto, registradas aqui, sem selo sobre a imagem. Ressalvas para o olho dele: na ceia o cordeiro está nítido em plano médio e a mesa traz itens extras; o véu tem trama bem ornamentada; nos peregrinos o templo ao longe ficou simples/blocado, preço de tirar a colunata; o amanhecer da ressurreição é a imagem mais clara das quatro e as espigas podem lembrar trigo.
- Arquivos da etapa: `JesusFestas.tsx`, `CalendarioMinisterio.tsx`, `jesusTipos.ts`, `jesusDadosSombras.ts`, `jesusDadosMinisterio.ts` (novos), `TemposDeDeusRevista.tsx` (capítulos VI/VII com âncoras), `CalendarWorkspaceView.tsx` (renderização preguiçosa e seções), `scripts/check-linha-tempo.ts` (8 verificações novas, 407 no total) e este registro, mais as 4 imagens. Os demais arquivos alterados na cópia são de etapas já publicadas (lote 7, margens, imagem de Adão e Eva), não reenviar. Sem `package-lock`/`dist`/`node_modules` nas mudanças da etapa. Amostra visual em `~/workspace/amostra-dalet-tempos-lote8.jpg` (folha das imagens e dos blocos, não captura do aplicativo rodando).
- Provas: `npm run check` inteiro verde (407 verificações na suíte da Linha do Tempo/revistas, lint e build, pedaços preguiçosos próprios de VI e VII confirmados). **Limites honestos:** sem prova no celular e na web de Genildo e sem largura verdadeira de celular obtida nesta preparação — tabela, comparador com o dedo, selos, imagens e os dois botões de retorno só o olho dele prova.

## Revistas + Linha do Tempo — correções das observações do lote 8 e tela cheia de revista (19 dez 2026, publicação aprovada às 20:55 -03)

- Aprovado por Genildo em 19 dez 2026 às 20:47 -03 preparar localmente, sem publicar (correção das observações do lote 8 e, com três prints repetidos às 20:48, tela cheia do evento da Linha do Tempo no formato de página/cabeçalho dos Tempos de Deus). **Publicação aprovada por Genildo às 20:55 -03**; topo remoto conferido em `a2ce6bc` (lote 8 publicado) antes do envio, sem avanço.
- **Parte A — observações do lote 8, nas três revistas:** (1) escolher publicação no card agora rola ao sumário da publicação (Tempos e Genealogias adotaram o padrão que o Santuário já tinha; helper `rolarParaAncoraRevista` em `retornoRevista.ts`, respeita movimento reduzido; restaurar estado guardado não rola); (2) barra fixa do sumário sem vão: faixa opaca `sticky top-0` na cor do fundo cobrindo o respiro lateral, sem a faixa fina de texto cortado entre cabeçalho e barra; âncoras do Santuário e mês do calendário com `scroll-mt-20`, mesmo valor das outras revistas; (3) retorno exato do ↩ e dos retornos do Leitor: `rolarParaPontoExatoRevista` reaplica a posição quadro a quadro até o layout assentar (máx. 3,5s), cancela a gesto do usuário. Conteúdo e persistência intactos, nenhuma chave guardada mudou.
- **Parte B — Linha do Tempo, tela cheia do evento como página de revista:** só o modo tela cheia (`enciclopedia`) de `AssuntoEventoTempo.tsx` mudou, valendo para os 93 eventos sem tocar nas fichas; popup e janela flutuante como estavam. Barra escura arredondada fixa no padrão das revistas com Popup/Tela cheia/Janela flutuante e fechar integrados; contêiner amplo de 1440px; cabeçalho igual ao dos Tempos de Deus (linha fina, "Revista eletrônica de estudos bíblicos" dourado, título do evento serifado grande, era · data, resumo); imagem do evento inteira na largura ampla (`object-contain`, sem laterais desfocadas e sem corte de rosto); ficha em card largo com rótulos dourados, texto de leitura da revista, Ver no mapa, Pesquisa por IA e referências clicáveis mantidos. Fechar volta ao mesmo ponto da Linha do Tempo. Ressalva declarada: duas imagens quase quadradas (Queda e Êxodo/Sinai) ficam bem altas na largura ampla de computador, inteiras com rolagem da página.
- Arquivos da etapa: `src/dalet/components/retornoRevista.ts`, `src/dalet/components/NavegacaoEditorialRevista.tsx`, `src/dalet/calendar/CalendarWorkspaceView.tsx`, `src/dalet/calendar/CalendarVisualGrid.tsx`, `src/dalet/genealogies/GenealogyWorkspaceView.tsx`, `src/dalet/tabernacle/SantuarioRevista.tsx`, `TabernacleWorkspaceView.tsx`, `FechamentoEditorial.tsx`, `RituaisMateriaisRotina.tsx`, `SacerdocioSacrificios.tsx`, `SalomaoPosExilico.tsx`, `TemploHerodes.tsx`, `FiguraDoVerdadeiro.tsx` (só `scroll-mt` nos últimos seis), `src/dalet/linha-do-tempo/AssuntoEventoTempo.tsx`, `scripts/check-linha-tempo.ts` (4 verificações novas e 2 atualizadas para o formato de revista, 411 no total) e este registro. Os demais arquivos alterados na cópia são de etapas já publicadas (lote 7, margens, imagem de Adão e Eva, lote 8), não reenviar. Sem `package-lock`/`dist`/`node_modules`. Amostra visual antes/depois em `~/workspace/amostra-linha-tempo-tela-cheia-revista.jpg` (folha de amostra, não captura do aplicativo rodando).
- **Limites honestos:** sem prova no celular e na web de Genildo e sem largura verdadeira de celular obtida nesta preparação — rolagem ao abrir publicação, barra sem cortar texto, ↩ exato e a página de revista do evento com o dedo só o olho dele prova.

## Linha do Tempo — imagens sem laterais desfocadas (19 dez 2026, publicação aprovada às 22:09 -03)

- Aprovado por Genildo em 19 dez 2026 às 22:02 -03 preparar localmente, sem publicar. **Publicação aprovada por Genildo às 22:09 -03**; as 3 imagens subiram por upload ao GitHub em `406502f`, topo remoto conferido nela antes do envio do texto, sem avanço.
- Defeito achado na verificação visual em computador 1600×739: na página de revista do evento, Viagens missionárias de Paulo aparecia com a cena nítida estreita no centro e laterais desfocadas grandes; a Criação, deitada, ocupava a largura inteira certa.
- Causa medida nos arquivos: o código da tela cheia já mostrava a imagem inteira na largura ampla (`object-contain`); o desfoque estava **embutido no arquivo**. Medição das 93 imagens de evento: **91 deitadas, 2 quase quadradas** (Queda 803×715 e Êxodo/Sinai 960×976), **nenhuma em retrato** nas dimensões do arquivo. Análise de detalhe por coluna achou só **3 arquivos** com laterais desfocadas embutidas, todos 1280×580 com a cena nítida em faixa central: `era-patriarcas.webp` (Chamado de Abraão, faixa nítida de cerca de 451px), `era-monarquia.webp` (Davi rei, cerca de 662px) e `era-atos.webp` (Viagens missionárias de Paulo, cerca de 309px). Varredura das 219 imagens do aplicativo pelo mesmo padrão não achou outro caso desse tipo; capas das revistas sem laterais desfocadas embutidas.
- Correção do conjunto: os 3 arquivos trocados por imagens deitadas novas 960×540 no padrão escuro/dourado, cena inteira de margem a margem, sem texto dentro, rosto inteiro com folga acima da cabeça, conferidas visualmente uma a uma: `era-patriarcas-v2.webp` (107 KB, Abraão sob as estrelas com acampamento), `era-monarquia-v2.webp` (115 KB, Davi diante de Jerusalém com soldados) e `era-atos-v2.webp` (119 KB, Paulo sobre a estrada olhando o porto e o navio), em `src/assets/images/linha-do-tempo/`; na publicação vão por upload ao GitHub, preferencialmente pelo navegador do celular. Origem: ilustrações geradas para o projeto, registradas aqui, sem selo sobre a imagem. Recortar só a faixa nítida antiga foi descartado: com 309–662px de largura, a imagem ocuparia a largura ampla borrada pela ampliação. Ponto focal dos três eventos e das três eras ajustado para o rosto à esquerda (`18% 30%`), para popup, janela flutuante e card não cortarem o rosto. Como a troca é na fonte única (`imagens.ts`), vale ao mesmo tempo para card, popup, janela flutuante, tela cheia e referência da era — o mesmo defeito existia em todos esses lugares, porque vinha do arquivo. Os 3 arquivos antigos ficam órfãos no GitHub após a publicação — remover só se Genildo pedir. Conteúdo das fichas intacto.
- Arquivos da etapa: `src/dalet/linha-do-tempo/imagens.ts`, `scripts/check-linha-tempo.ts` (1 verificação nova e 1 atualizada para o novo ponto focal), este registro e as 3 imagens novas. Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar. Sem `package-lock`/`dist`/`node_modules` nas mudanças da etapa. Amostra visual antes/depois em `~/workspace/amostra-linha-tempo-sem-desfoque.jpg` (folha de amostra, não captura do aplicativo rodando).
- Provas: `npm run check` inteiro verde (412 verificações na suíte da Linha do Tempo/revistas, lint e build). **Limites honestos:** sem prova no celular e na web de Genildo e sem largura verdadeira de celular obtida nesta preparação — as três imagens novas na tela cheia, no popup e no card só o olho dele prova.

## Tela inicial — novo visual verde e cards vivos (19 dez 2026, LOCAL aguardando aprovação)

- Pedido de Genildo em 19 dez 2026 às 22:42 -03, com imagem de referência do próprio aplicativo: refazer o visual da tela inicial em estilo de aplicação eletrônica, cores mais vivas e imagens mais aparentes dentro dos balões/cards, funções permanecendo e mudança apenas visual. Se ficar bom, ele decide migrar para as outras páginas depois. Preparado localmente, sem publicar; topo remoto conferido em `28c0126`, sem avanço. Confirmação dele ciente do risco sobre a cópia local foi às 20:26 -03.
- **Alcance exato:** só a tela inicial e a lateral/cabeçalho que a servem. O visual novo liga por `visualInicio={activeModuleId === 'inicio'}` no shell: fora da inicial, lateral e cabeçalho seguem como estavam, e nenhuma outra tela foi redesenhada. No celular, a gaveta do menu aberta a partir da inicial também fica verde; a barra inferior não mudou.
- **Lateral:** verde escura em degradê, símbolo Dalet (ד) grande em desenho vetorial no topo, "Dalet" serifado e "ESTUDOS" dourado espaçado, item ativo em pílula verde viva, ícones dourados, categorias maiores em branco e divisórias claras. Recolhida, mantém só o símbolo e os ícones. **Cabeçalho:** verde mais profundo, menu, "Dalet / Início" serifado, Aa e tema em círculos com contorno claro; nenhum botão novo de função (sem perfil fingido).
- **Conteúdo:** contêiner amplo de 1440px; balão de boas-vindas com imagem aparente à direita (cruz e amanhecer, reaproveitando `evento-ultima-semana.webp` da Linha do Tempo, espelhada para a cruz ficar à direita, sem o crédito errado da imagem de referência), rótulo dourado, título serifado maior, busca em pílula branca com botão circular verde de seta. Cards grandes coloridos com imagem aparente dentro: continuar em verde, descobrir em azul, biblioteca em vinho, atalhos com cores vivas (verde, azul, vinho, roxo, dourado) e imagem mais presente, botões dourados em pílula. Imagens reaproveitadas do próprio aplicativo (hero, Esdras com a Lei, registro das famílias e arte clássica já creditada nos atalhos); nenhuma imagem nova, nenhum binário nesta etapa. Ressalva honesta: hero e os dois cards principais repetem imagens que também aparecem na Linha do Tempo/Genealogias; trocar por imagens próprias da inicial é decisão dele depois de ver.
- **Correção pedida por Genildo às 22:48 -03, ainda LOCAL sem publicar:** ele apontou na amostra que faltavam as bordas arredondadas e que o símbolo não era o Dalet. Ele tinha razão nos dois. O símbolo antigo era dois traços finos em ângulo, sem a perna esquerda, e lia como “7”; `DaletSymbol.tsx` agora desenha o ד como silhueta preenchida fiel à referência — barra superior cheia, ponta esquerda descendo em diagonal curta para a perna esquerda e haste vertical direita longa — valendo na lateral grande (128px), na recolhida e em todo lugar que usa o mesmo componente/marca. As bordas: o código já tinha raio de 1,75rem e recorte no hero/cards, mas a amostra desenhava os balões de cantos retos; para código e amostra coincidirem sem dúvida, o raio subiu para **2rem** no hero, nos cards grandes e no botão de destaque, **1,75rem** nos atalhos e demais cartões da inicial, com `border-radius` e `overflow: hidden` também no CSS da inicial (`inicio-home.css`), para imagem/véu não vazarem canto reto nem no celular. Amostra refeita fiel ao código em `~/workspace/amostra-tela-inicial-nova.jpg` (folha visual, não captura do aplicativo rodando).
- **Correção pedida por Genildo às 23:00 -03, ainda LOCAL sem publicar:** comparando a amostra com a referência dele, ele apontou que o verde não era o verde degradê da referência, que o símbolo Dalet estava quadrado (o símbolo é a letra hebraica Dalet) e que havia overlay demais sobre as imagens. Corrigido nos três: (1) verde amostrado da própria imagem de referência — lateral em degradê verde-oliva luminoso no topo/esquerda (`#23400A` → `#223D08` → `#1F340D` → `#1A2E0B`, com luz radial `rgba(74,118,25,0.42)` no topo), cabeçalho `#1A300A` → `#1C320D` → `#213917` → `#2B431F`, item ativo `#3F680F` → `#4A7619`; (2) símbolo agora é o caractere **ד** renderizado pela fonte hebraica serifada do aparelho (`'Noto Serif Hebrew', 'Frank Ruhl Libre', 'David Libre', serif`, peso 700) em `DaletSymbol.tsx` — letra com curvas e serifas, ponta esquerda curva e haste direita afilando, não silhueta quadrada de blocos retos, valendo na lateral grande, na recolhida e em toda a marca; (3) overlay muito reduzido no hero e nos cards (véu só localizado atrás do texto à esquerda, de 0,88/0,86 na borda a zero em 70–78% da largura, contra 0,97/0,96 antes cobrindo quase tudo), imagens em opacidade cheia com filtro de vivacidade (`saturate(1.22) contrast(1.06) brightness(1.07)`) e sombra localizada atrás do texto para contraste legível do branco/dourado sobre o véu escuro da esquerda, sem escurecer a imagem inteira; atalhos, Palavra de hoje, No original, Descobrir e Em preparação também com véu/opacidade aliviados. Bordas arredondadas mantidas. Amostra refeita fiel ao código em `~/workspace/amostra-tela-inicial-nova.jpg` (folha visual, não captura do aplicativo rodando), com a mesma letra, os mesmos tons amostrados e os mesmos véus/filtro.
- **Ajuste pedido por Genildo às 23:13 -03, ainda LOCAL sem publicar:** modelo de cores da barra lateral e da barra superior (topbar) da **primeira imagem** (tela de Gênesis 1), com os balões e todas as informações da **segunda imagem** (tela inicial), cores e fotos dentro dos balões mais vivas. Cores amostradas da primeira imagem: lateral verde-oliva profunda com luz à esquerda (`#193112` na borda clara, `#173011` no topo, aprofundando a `#142C0E`/`#12290D`), item ativo verde vivo arredondado (`#699A30`→`#4F7F29`→`#3E6B25`), ícones claros/dourados mantidos. Topbar no modelo da primeira: fundo de natureza viva ao amanhecer reaproveitando `era-eden.webp` já do aplicativo (nenhuma imagem nova, nenhum binário nesta etapa; o CSS referencia o arquivo existente e o build o emite), com menu, "Dalet / Início", Aa, tema e nota de música existentes sobre véu escuro translúcido arredondado (`rgba(9,28,11,0.62)` com desfoque leve, classe `dalet-topbar-inicio-pill` em `inicio-home.css`/`WorkspaceHeader.tsx`); nenhum botão de função novo fingido. Balões/informações da segunda intactos: hero de boas-vindas com busca, continuar/descobrir, biblioteca, atalhos e demais, bordas arredondadas e símbolo letra Dalet ד mantidos. Fotos mais vivas: filtro `saturate(1.38) contrast(1.10) brightness(1.10)` e overlay mínimo só atrás do texto (hero de 0,78 na borda a zero em 66%; cards grandes de 0,76/0,78 a zero em 72%; Palavra de hoje, atalhos, No original e Em preparação também aliviados), sombra localizada atrás do texto para contraste legível sem escurecer a foto inteira. Amostra refeita fiel ao código em `~/workspace/amostra-tela-inicial-nova.jpg` (folha visual, não captura do aplicativo rodando), com a natureza do Éden na topbar, as pílulas translúcidas, os tons amostrados e as fotos vivas.
- **Correção pedida por Genildo às 23:23 -03, ainda LOCAL sem publicar:** ele apontou que a barra superior não copiava a imagem, que o símbolo da letra hebraica estava grosseiro (ela é arredondada) e pediu fontes das duas barras no estilo da referência, fundo como imagem de paisagem por trás, imagem de uma Bíblia na parte inferior da barra lateral e foco na letra Dalet exatamente igual. Corrigido: (1) topbar com a paisagem do Éden viva por trás de toda a barra, véu só um fio nas bordas (0,30→0,05→0,22) e pílulas translúcidas bem leves (`rgba(9,28,11,0.26)`, desfoque 3px), sem pílula verde opaca cobrindo; (2) letra Dalet ד em vetor de curvas desenhado a partir da referência recortada e conferido lado a lado ampliado — traços grossos arredondados, ponta esquerda de cima curvada, haste direita com leve curva e pé arredondado afilando, ponta esquerda descendo em traço curvo separado — em `DaletSymbol.tsx`, mesmo desenho em todo aparelho, sem fonte fina nem silhueta quadrada; (3) fontes das duas barras: marca/títulos em Cormorant Garamond serifada elegante, itens em Plus Jakarta Sans limpa; (4) rodapé da lateral com cartão de Bíblia aberta ao amanhecer e a frase "Conheça a Palavra de Deus em profundidade", bordas arredondadas e imagem viva — imagem nova gerada para o projeto, conferida, `src/assets/images/inicio-biblia-amanhecer.webp` (960×540, ~85 KB, sem texto dentro; binário sobe na publicação aprovada). No celular, o cartão aparece na gaveta do menu aberta a partir da inicial; recolhida no computador, a lateral mostra só símbolo e ícones, sem cartão. Amostra refeita fiel ao código em `~/workspace/amostra-tela-inicial-nova.jpg` (folha visual, não captura), com detalhe ampliado da letra ao lado da referência.
- **Refação pedida por Genildo às 23:30 -03, ainda LOCAL sem publicar:** ele relatou que a amostra não mudou o que pediu e repetiu os erros; pedido exato: modelo exato da **primeira imagem**, com os balões da **segunda** no lugar da Bíblia ao centro, recriando a paisagem com árvores e o sol ao fundo. Refeito: (1) paisagem **nova gerada para o projeto** e conferida contra a referência — sol baixo ao centro ao fundo, céu dourado, colinas e campo verdes, árvores escuras emoldurando as duas pontas, sem texto — `src/assets/images/inicio-paisagem-amanhecer.webp` (1920×640, ~210 KB; binário sobe na publicação aprovada), substituindo o close amarelo estourado do Éden com sol à esquerda; ela é o fundo por trás de toda a barra superior e emoldura o topo do conteúdo desvanecendo para o fundo (faixa de 13rem no escopo da inicial, com desvanecimento próprio nos temas escuro/preto), elementos sobre véu translúcido leve (`rgba(9, 28, 11, 0.38)`); (2) barra superior mais alta no modelo da primeira imagem (`h-24 lg:h-28` só na inicial, demais páginas `h-16`); (3) letra Dalet ד **retraçada do contorno da referência** e conferida ampliada lado a lado (ponta esquerda curvada para cima, barra arredondada, haste direita afilando com pé arredondado, perna esquerda separada em folha) em `DaletSymbol.tsx`; (4) lateral no modelo da primeira (verde-oliva degradê, Dalet ESTUDOS, ícones, ativo em pílula verde viva, Bíblia aberta com frase no rodapé) e centro com os balões/informações da segunda, bordas arredondadas, fotos vivas e overlay mínimo. Amostra refeita fiel ao código em `~/workspace/amostra-tela-inicial-nova.jpg` (folha visual, não captura), com detalhe ampliado da letra ao lado da referência e da paisagem recriada.
- **Funções intactas:** busca universal, continuar na posição real, troca Simples/Estudo, navegação inteira da lateral, Aa, tema, persistência e estado como o usuário deixou; nenhuma função nova ou removida, nenhuma duplicidade de menu/card, sem bastidores. Contraste: texto branco sobre véus escuros à esquerda dos cards e dourado sobre verde/azul/vinho; temas escuro/preto mantêm fundo escuro com os mesmos cards vivos.
- Arquivos da etapa: `src/dalet/modules/InicioModule.tsx`, `src/dalet/modules/inicio-home.css`, `src/dalet/components/DaletShell.tsx`, `src/dalet/components/DaletNavigationMenu.tsx`, `src/dalet/components/WorkspaceHeader.tsx`, `src/dalet/components/ModoAppButton.tsx`, `src/dalet/ui/DaletSymbol.tsx`, `scripts/check-modo-app.ts` (10 verificações novas da inicial, 67 no total), `src/assets/images/inicio-biblia-amanhecer.webp` e `src/assets/images/inicio-paisagem-amanhecer.webp` (imagens novas geradas para o projeto, binários que sobem na publicação aprovada) e este registro. Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar. Sem `package-lock`/`dist`/`node_modules` nas mudanças da etapa. Amostra visual em `~/workspace/amostra-tela-inicial-nova.jpg` (folha visual do novo arranjo com as imagens reais, não captura do aplicativo rodando).
- Provas: `npm run check` inteiro verde (67 verificações na suíte do modo/inicial, lint e build; a paisagem nova é emitida pelo build). **Limites honestos:** sem prova no celular e na web de Genildo e sem largura verdadeira de celular obtida nesta preparação — lateral verde, hero, cards com o dedo e primeira tela no aparelho só o olho dele prova.

### Tela inicial — ajuste à imagem aprovada às 23:46 (19 dez 2026, LOCAL aguardando aprovação para publicar)

- Genildo aprovou em 19 dez 2026 às 23:46 -03 a imagem da tela inicial (`~/workspace/imagine_media/media-generation-crie-uma-imagem-de-tela-inicia-0-1c953519-055c-4db4-90b3-8632a19211c3.webp`) e mandou ajustar a preparação local para coincidir com ela, sem publicar. Confirmação dele ciente do risco sobre a cópia local foi às 20:26 -03. Nada enviado ao GitHub, sem commit, sem deploy, sem SQL, sem gasto; `package-lock` fora.
- **Divergências reais corrigidas comparando código e imagem:** lateral era verde escura chapada e virou degradê verde-oliva vivo (`#3A5F1B`→`#1A380B`, luz à esquerda), largura 268px, ד branco arredondado grande (104px) com "Dalet" serifado maior e "ESTUDOS" dourado espaçado, sem linha divisória; "Página Inicial" com I maiúsculo em pílula verde viva (`#57A639`); itens alinhados com ícones dourados maiores, sem contagem das categorias, "Ler a Bíblia", estrela no Hebraico, Σ no Grego, א nos Idiomas Originais, "Comparação de traduções" quebrando em duas linhas; troca de modo saiu da lateral da inicial (já mora no centro, sem duplicar) e "Todas as ferramentas" ficou legível sobre o verde; rodapé na ordem da imagem — "Navegação independente" com seta acima do cartão da Bíblia aberta ao amanhecer, frase serifada branca centrada "Conheça a Palavra de Deus em profundidade". Topbar baixou de `h-24 lg:h-28` para `h-[72px] lg:h-[92px]`, paisagem viva por trás de toda a barra (árvores nas pontas, sol baixo ao centro, colinas/campo) sem as pílulas translúcidas que cobriam a paisagem, menu + "Dalet / Início" serifados à esquerda e Aa/ícones existentes em círculos translúcidos de 52px à direita, nenhum botão fingido. Centro voltou a creme limpo (`#F7F1E3`), sem a paisagem vazando atrás do balão. Hero com foto nova de cruz/amanhecer viva à direita, título serifado em uma linha nas telas largas, busca em pílula branca com **um só** botão circular verde de seta dentro dela (a imagem tinha um segundo botão fora; vale o pedido de um só). "Voltar ao modo simples" com ícone de livro dourado e serifada maior. Balão verde "Continue em Gênesis 1" com Bíblia aberta sobre verde e balão azul "Palavras no original, em português" com pergaminhos, botões dourados maiores; logo depois, balões vinho "Dicionário Strong" (Estudos avançados) e roxo "Bíblia Interlinear" (Ferramentas), que saíram dos atalhos para não duplicar; Biblioteca deixou o vinho e virou verde-azulado. Demais informações existentes mantidas sem duplicar (Palavra de hoje, atalhos, No original, quiz, Sua semana, Descobrir, Retome, Em preparação). Bordas bem arredondadas (1,75rem) com recorte, fotos vivas, overlay mínimo só atrás do texto, serifada/sans como na imagem.
- **Imagens novas geradas para o projeto, conferidas, sem texto legível, WebP leve (binários que sobem só na publicação aprovada):** `src/assets/images/inicio-hero-cruz-amanhecer.webp` (1440×810, ~111 KB), `src/assets/images/inicio-continuar-biblia-verde.webp` (1024×576, ~33 KB), `src/assets/images/inicio-descobrir-pergaminhos-azul.webp` (1024×576, ~25 KB), `src/assets/images/inicio-strong-biblia-vinho.webp` (1024×288, ~17 KB) e `src/assets/images/inicio-interlinear-pergaminho-roxo.webp` (1024×288, ~19 KB). Somam-se às já preparadas `inicio-paisagem-amanhecer.webp` e `inicio-biblia-amanhecer.webp`. As imagens reaproveitadas antes (última semana, Esdras com a Lei, registro das famílias) saíram da inicial e seguem nos seus módulos.
- **Funções e alcance:** só inicial + lateral/cabeçalho que a servem (`visualInicio` só com a inicial ativa); busca universal, continuar na posição real, troca Simples/Estudo, navegação inteira da lateral (demais categorias seguem rolando abaixo), Aa, tema, música quando ativa e persistência intactos; no celular, lateral recolhida/gaveta verde e centro sem rolagem horizontal. Arquivos da etapa: `src/dalet/modules/InicioModule.tsx`, `src/dalet/modules/inicio-home.css`, `src/dalet/components/DaletNavigationMenu.tsx`, `src/dalet/components/WorkspaceHeader.tsx`, `src/dalet/components/ModoAppButton.tsx`, `scripts/check-modo-app.ts` e as 5 imagens novas acima (mais `DaletShell.tsx`/`DaletSymbol.tsx` das preparações anteriores desta mesma tela). Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar.
- **Provas:** `npm run check` inteiro verde, suíte do modo/inicial com 68 verificações (11 da imagem aprovada). Amostra final em `~/workspace/amostra-tela-inicial-nova.jpg`: folha visual lado a lado com a imagem aprovada, declarando na própria folha que não é captura do aplicativo rodando. **Limites honestos:** sem prova no celular e na web de Genildo — lateral, topbar, hero, balões com o dedo e primeira tela no aparelho só o olho dele prova. **Publicação aprovada por Genildo em 20 dez 2026 às 00:30 -03**, com condições firmes: só visual, informações/funções intactas, retorno visível, sem bonequinho; se não funcionar, voltar ao anterior. **Plano de volta:** estado anterior em `0d12123`; reverter esta etapa e republicar esse estado, sem tocar em dados nem funções.

### Tela inicial — publicação liberada às 23:57 com condições (19 dez 2026)

- **Publicação liberada por Genildo em 19 dez 2026 às 23:57 -03**, com condições expressas: informações e funções não podem ser mexidas, só o visual; falta botão de retorno; o bonequinho no lado direito do topo da imagem não deve existir; se não funcionar, voltaremos ao que estava.
- **Bonequinho/perfil:** conferido no código — não existe ícone de perfil no topo direito da inicial nem foi acrescentado nesta etapa; era só da imagem gerada. No topo direito seguem só música (quando ativa), Aa e tema, como antes. Prova nova na suíte cobre a ausência.
- **Botão de retorno:** a seta de retorno já existia e funcionava nas demais páginas, mas era escondida na inicial (`onGoBack` nulo só nela). Agora o shell passa a mesma função de retorno também na inicial, e a seta fica visível no topo dela, voltando à página anterior pela mesma pilha de navegação de antes, sem função nova. Na abertura direta do aplicativo, sem página anterior, não há para onde voltar. Prova nova cobre retorno presente na inicial.
- **Auditoria de funções/informações:** busca universal, continuar na posição real, troca Simples/Estudo, navegação inteira da lateral, Aa, tema, música quando ativa e persistência conferidos no código e intactos; mudança só visual, alcance só inicial + lateral/cabeçalho que a servem.
- **Plano de volta:** se não funcionar, voltar ao anterior — `main` anterior à publicação em `28c0126`; reverter a etapa e republicar esse estado, sem tocar em dados nem funções.
- Arquivos texto exatos da etapa: `src/dalet/modules/InicioModule.tsx`, `src/dalet/modules/inicio-home.css`, `src/dalet/components/DaletShell.tsx`, `src/dalet/components/DaletNavigationMenu.tsx`, `src/dalet/components/WorkspaceHeader.tsx`, `src/dalet/components/ModoAppButton.tsx`, `src/dalet/ui/DaletSymbol.tsx`, `scripts/check-modo-app.ts` e `CONTINUIDADE.md`. Imagens novas (7, em `src/assets/images/`): `inicio-paisagem-amanhecer.webp`, `inicio-biblia-amanhecer.webp`, `inicio-hero-cruz-amanhecer.webp`, `inicio-continuar-biblia-verde.webp`, `inicio-descobrir-pergaminhos-azul.webp`, `inicio-strong-biblia-vinho.webp`, `inicio-interlinear-pergaminho-roxo.webp`. Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar. Sem `package-lock`/`dist`/`node_modules`.

### Tela inicial — revista digital (20 dez 2026, publicação aprovada às 00:30 -03)

- Genildo aprovou em 20 dez 2026 às 00:26 -03 a imagem da tela inicial em estilo revista digital (`~/workspace/imagine_media/media-generation-crie-uma-imagem-de-tela-inicia-0-b0be4379-12ed-41d6-8e99-3234f266cc03.webp`) e mandou implementar localmente, **sem publicar**, sobre o visual anterior já publicado (`main` remota conferida em `0d12123`, sem avanço; confirmação dele ciente do risco sobre a cópia local foi às 20:26 de 19 dez 2026). Nada enviado ao GitHub, sem commit, sem deploy, sem SQL, sem gasto; `package-lock` fora; **nenhum binário novo** — reaproveitadas as imagens já publicadas.
- **Condições firmes cumpridas:** informações e funções não mexidas, só visual; botão de retorno visível e funcionando como está (mesma pilha de navegação); nenhum bonequinho/perfil no topo direito (só música quando ativa, Aa e tema); busca universal, continuar na posição real, Simples/Estudo, navegação lateral, Aa, tema, música e persistência intactos. Alcance só tela inicial + lateral/cabeçalho que a servem.
- **O que mudou no visual:** cabeçalho editorial com filete dourado, "EDIÇÃO DE HOJE · BIBLIOTECA DALET" à esquerda e "ESTUDOS BÍBLICOS · ORIGINAIS · FERRAMENTAS" à direita; manchete serifada grande com a saudação real conforme a hora ("Boa noite. O que você quer estudar hoje?" no Estudo, "ler" no Simples) e o subtítulo real existente, sobre o creme; sumário "Nesta edição" à direita ligando só às seções reais da inicial e rolando até o balão (Estudo: continuar na posição real, Palavras no original, Dicionário Strong, Bíblia Interlinear; Simples: continuar, Buscar na Bíblia, Biblioteca, Palavra de hoje), **sem número de página fingido** (o 01–04 é só a ordem do sumário) e sem número de edição inventado; busca em pílula branca com um só botão circular verde de seta; **matéria de capa** larga arredondada com a foto da cruz/amanhecer já publicada (`inicio-hero-cruz-amanhecer.webp`), rótulo "MATÉRIA DE CAPA", título "Retome a leitura de hoje" e botão dourado "Continuar em {posição real}" — **destino real declarado: continuar a leitura na posição salva, o mesmo do balão verde**; nada de artigo inventado ("A cruz no alto da montanha"/"Ler matéria de capa" da imagem não entraram). Balões como artigos (rótulo de seção dourado, título serifado, texto real existente, botão dourado, fotos vivas já publicadas, bordas bem arredondadas) e rodapé editorial discreto "DALET ESTUDOS — REVISTA DIGITAL DE PESQUISA BÍBLICA" com a letra Dalet e "EDIÇÃO DE HOJE", sem número inventado. Lateral verde, letra Dalet arredondada, Bíblia no rodapé da lateral e topbar com paisagem árvores/sol como publicados, sem regressão.
- **Contraste corrigido** (trechos brancos sobre céu claro apontados na verificação de 20 dez 2026 às 00:10): na capa, véu localizado só atrás do texto reforçado (0,84 na borda, zero em 72%) + véu radial atrás do bloco de texto e sombra localizada, mantendo a foto viva à direita; no cartão da Bíblia da lateral, véu do topo reforçado (0,68→0 em 78%) e sombra do título reforçada, foto viva embaixo.
- **Celular:** sem rolagem horizontal (contêiner com `overflow-x-clip` como estava); sumário **empilhado abaixo da manchete, em 2 colunas compactas** (lista lateral só no computador); lateral gaveta como está; manchete/busca/sumário/capa na primeira tela. **Largura verdadeira de celular não obtida nesta preparação** — declarado não verificado no aparelho.
- Arquivos exatos da etapa: `src/dalet/modules/InicioModule.tsx`, `src/dalet/modules/inicio-home.css`, `src/dalet/components/DaletNavigationMenu.tsx` (só o véu/sombra do cartão da Bíblia), `scripts/check-modo-app.ts` (8 verificações novas da revista, 79 no total na suíte do modo/inicial) e este registro. Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar. Sem `package-lock`/`dist`/`node_modules` e sem binário novo.
- Amostra visual lado a lado com a imagem aprovada em `~/workspace/amostra-tela-inicial-revista.jpg` (folha visual fiel ao código com as imagens reais, declarando na própria folha que não é captura do aplicativo rodando).
- **Limites honestos:** sem prova no celular e na web de Genildo — manchete, sumário com o dedo, capa, balões e primeira tela no aparelho só o olho dele prova. **Publicação aprovada por Genildo em 20 dez 2026 às 00:30 -03**, com condições firmes: só visual, informações/funções intactas, retorno visível, sem bonequinho; se não funcionar, voltar ao anterior. **Plano de volta:** estado anterior em `0d12123`; reverter esta etapa e republicar esse estado, sem tocar em dados nem funções.

## Correções da tela inicial revista — publicação aprovada às 01:02 (20 dez 2026, prints das 00:56)

- **Estado: publicação aprovada por Genildo em 20 dez 2026 à 01:02 -03.** Topo remoto conferido em `7b2aa9b` antes do envio, sem avanço. Preparado na cópia `~/workspace/dalet-tempos-lote7`; `package-lock` fora. Só visual/arranjo da inicial e da lateral/cabeçalho que a servem: informações, funções, destinos e persistência intactos; botão de retorno visível; sem bonequinho/perfil no topo.
- **1) Tom natural:** filtro das fotos dos balões/capa/Palavra de hoje/Descobrir de `saturate(1.38) contrast(1.10) brightness(1.10)` para `saturate(1.02) contrast(1.00) brightness(0.98)`; cartão da Bíblia da lateral idem (era 1.3/1.08/1.08); topbar paisagem com véu suave `rgba(24,38,20,0.10)` sobre a foto (sem filtrar o texto).
- **2–4) Lateral mais fina, fontes e Dalet menores:** largura 268→224px (recolhida 76→64px); itens 14,5→13px, categorias/Página Inicial 15,5→13,5px; letra Dalet 104→72px, "Dalet" 2,6→1,9rem, "ESTUDOS" 0,92→0,72rem; cartão da Bíblia 136→112px.
- **5) Cinco primeiros balões mais baixos:** capa 17,5/21→13,5/15,5rem; Continuar/Descobrir 15/16,5→11,5/12,5rem; Strong/Interlinear 13,5→11,5/12,5rem, com títulos/botões proporcionalmente menores. Altura mínima apenas: no celular o balão cresce se o texto pedir, sem cortar texto, botão ou assunto da foto.
- **6) Lateral recolhida (print 3):** a causa era cor do tema claro (texto/ícone escuros) sobre o verde escuro. Ícones das categorias dourados `#E8C476` (brancos no ativo/hover, fundo `white/12–16`), "Todas as ferramentas" e botão de expandir brancos/dourados, alvos de 44px, Dalet recolhida visível com 36px. Fora da inicial, recolhida como estava.
- **7) Carrosséis com rodinha:** "Para hoje" (era grade), "No original" e "Descobrir" (já rolavam na horizontal) agora no mesmo componente `CarrosselInicio`: rodinha sobre o carrossel move na horizontal (`passive:false`), libera a rolagem da página no fim/início, não rouba Ctrl+rodinha (zoom) nem prende fora dos carrosséis; arraste/toque nativos com encaixe; setas ‹ › novas (não existiam). Decisão pura em `src/dalet/core/carrosselInicio.ts` (`decidirRolagemCarrossel`), provada por casos. Nenhum item removido, nenhum destino alterado. Os três blocos existem com esses nomes exatos no código.
- **8) Margens menores:** inicial sem o teto de 1160px do contêiner central (ramo próprio no `CentralWorkspace`, só para `inicio`), respiro 12/20/24px e teto interno 1440→1600px; topbar da inicial `lg:px-8→lg:px-6`. Sem rolagem horizontal (`overflow-x-clip` mantido).
- **Arquivos exatos desta etapa:** `src/dalet/modules/InicioModule.tsx`, `src/dalet/modules/inicio-home.css`, `src/dalet/core/carrosselInicio.ts` (novo), `src/dalet/components/DaletNavigationMenu.tsx`, `src/dalet/components/CentralWorkspace.tsx` (só o ramo da inicial), `src/dalet/components/WorkspaceHeader.tsx` (só o respiro da topbar da inicial), `scripts/check-modo-app.ts` (7 verificações novas das correções + 2 expectativas atualizadas; 86 no total na suíte do modo/inicial) e este registro. Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar.
- **Verificação:** `npm run check` inteiro verde na cópia (fronteiras, servidor, portal, Strong, referências, destinos, semântica, modo 86, biblioteca, comentários, Henry, cores, leitura, persistência, áudio, caderno, linha do tempo, lint `tsc --noEmit` e build Vite). Amostra antes/depois em `~/workspace/amostra-tela-inicial-revista-correcoes.jpg` (folha visual declarada na própria imagem como não sendo captura do aplicativo), conferida abrindo a imagem.
- **Limites honestos:** sem prova no celular e na web de Genildo; largura verdadeira de celular não obtida nesta preparação — primeira tela, rodinha com o mouse dele, toque/arraste e lateral recolhida no aparelho só o olho dele prova.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `7b2aa9b` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções.

## Tela inicial — padrão das Genealogias, imagens recriadas e margens afastadas (20 dez 2026, LOCAL aguardando aprovação)

- **Aprovação e referência:** Genildo aprovou em 20 dez 2026 às 01:28 -03 implementar a inicial como a imagem `~/workspace/imagine_media/media-generation-crie-uma-imagem-de-como-ficari-0-f3ac882f-6157-4b60-82d6-60f939f7b858.webp`: layout que já existe, padrão gráfico das Genealogias, área de trabalho mais afastada das margens laterais com respiro generoso (reclamação dele: estava muito próxima) e todas as imagens recriadas coerentes com o assunto. **LOCAL, aguardando aprovação para publicar — nada enviado, sem commit, deploy, SQL ou gasto.** Estado publicado de referência: `main` em `aad77a8`.
- **Condições firmes mantidas:** só visual, informações/funções intactas, botão de retorno visível, sem bonequinho, carrosséis Para hoje/No original/Descobrir com rodinha mantidos, lateral fina/fontes menores/ícones da recolhida mantidos, balões baixos e tom natural mantidos.
- **1) Imagens recriadas (-v2):** imports/CSS apontando para `inicio-hero-cruz-amanhecer-v2.webp`, `inicio-continuar-biblia-verde-v2.webp`, `inicio-descobrir-pergaminhos-azul-v2.webp`, `inicio-strong-biblia-vinho-v2.webp`, `inicio-interlinear-pergaminho-roxo-v2.webp` (em `InicioModule.tsx`), `inicio-paisagem-amanhecer-v2.webp` (topbar em `inicio-home.css`) e `inicio-biblia-amanhecer-v2.webp` (rodapé da lateral em `DaletNavigationMenu.tsx`). Os 7 arquivos existem em `src/assets/images/` (gerados em trabalho paralelo); nenhuma referência às imagens antigas restou na inicial. As antigas continuam na cópia até decisão de limpeza.
- **2) Margens afastadas só um pouco (microajuste de 20 dez 2026 às 01:41 -03, LOCAL aguardando aprovação):** Genildo disse que só falta afastar só um pouco a área de trabalho das margens. Publicado: `lg:px-6` (24px) + teto interno de 1600px. Preparado anterior (01:28): `lg:px-16` (64px) / `xl:px-24` (96px) + teto de 1320px — reduzido nesta microetapa para respiro moderado `lg:px-10` (40px) / `xl:px-12` (48px) + teto de 1480px, com `mx-auto` e `overflow-x-clip` mantido (sem rolagem horizontal). No celular, `p-3 sm:p-5` como estava, sem apertar. `sizes` da capa acompanhando o teto: 1480px. Nada mais mudou nesta microetapa: imagens `-v2`, layout, informações, funções, carrosséis com rodinha, lateral fina, retorno visível e sem bonequinho seguem como preparados. Arquivos tocados só nesta microetapa: `src/dalet/modules/InicioModule.tsx` (classes/comentário/`sizes`), `scripts/check-modo-app.ts` (expectativas 40/48px + teto 1480px, com negativos para 64/96px e tetos 1320/1600px) e este registro; amostra das margens em `~/workspace/amostra-tela-inicial-margens-moderadas.jpg` (folha visual declarada na própria imagem como não sendo captura do aplicativo). Os 7 binários `-v2` seguem só locais, aguardando aprovação de publicação; sem commit, envio, deploy, SQL ou gasto; `package-lock` fora.
- **3) Auditoria das demais imagens (arte clássica em domínio público, crédito visível em cada cartão):** mantidas — Palavra de hoje (`dailyWord.ts`, arte casada com o tema/versículo do dia), Para hoje (atalhos com arte do assunto), No original (Sinai para hebraico, Sermão do Monte para grego), Descobrir (7 passagens com a arte da própria passagem), Retome (fundos tênues com crédito) e Sua semana (Monet, amanhecer). Já combinam com o padrão das Genealogias e com os assuntos; créditos verdadeiros preservados. **Uma troca por incoerência real:** São Jerônimo Escrevendo repetia em Caderno, atalho Biblioteca e Prateleiras (assuntos diferentes na mesma tela); Caderno fica com Jerônimo e Biblioteca/Prateleiras (mesmo destino) passam ao Códice Sinaítico (`ART.codex`, já definido e creditado, antes sem uso).
- **Arquivos exatos desta etapa:** `src/dalet/modules/InicioModule.tsx`, `src/dalet/modules/inicio-home.css` (só a URL da topbar), `src/dalet/components/DaletNavigationMenu.tsx` (só o import da Bíblia da lateral), `scripts/check-modo-app.ts` (expectativas -v2/margens atualizadas + 3 verificações novas; 89 no total na suíte do modo/inicial), as 7 imagens `-v2` em `src/assets/images/` e este registro. Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar; `package-lock` fora.
- **Verificação:** amostra lado a lado com a imagem aprovada em `~/workspace/amostra-tela-inicial-padrao-genealogias.jpg` (folha visual declarada na própria imagem como não sendo captura do aplicativo), usando as imagens `-v2`, conferida abrindo a imagem. Resultado do `npm run check` inteiro registrado no relatório da etapa.
- **Limites honestos:** sem prova no celular e na web de Genildo; respiro final, recorte das imagens -v2 nos balões e primeira tela só o olho dele prova.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `aad77a8` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções.

## Tela inicial — letra Dalet da lateral um pouco menor (20 dez 2026 à 01:43 -03, LOCAL aguardando aprovação)

- **Pedido e estado:** Genildo pediu em 20 dez 2026 à 01:43 -03 diminuir um pouco mais só a letra Dalet da lateral. **LOCAL, aguardando aprovação para publicar — nada enviado, sem commit, deploy, SQL ou gasto.** Estado publicado de referência: `main` em `aad77a8`. Etapa local anterior (7 imagens `-v2` no padrão das Genealogias + margens moderadas 40px lg / 48px xl, teto 1480px) intacta, sem desfazer nem alterar.
- **Tamanhos antes/depois:** expandida 72 → **60px**, recolhida 36 → **30px** (16,7% menor nas duas, proporcional). Mesmo vetor arredondado de `DaletSymbol` (traços grossos com curvas suaves, ponta esquerda curvada descendo, haste direita com pé arredondado; nada quadrado/grosseiro nem forma de "7") — só `width`/`height` mudaram na lateral da inicial.
- **Intacto:** nome "Dalet"/"ESTUDOS" e fontes da lateral, largura da lateral (224px expandida / 64px recolhida), ícones da recolhida, imagens `-v2`, margens, layout, informações e funções. Nada mais mudou nesta microetapa.
- **Arquivos exatos desta microetapa:** `src/dalet/components/DaletNavigationMenu.tsx` (só os dois tamanhos da letra), `scripts/check-modo-app.ts` (3 expectativas atualizadas para 60/30px com negativos para 72/36px + 1 verificação nova "inicial 01:43"; 90 no total na suíte do modo/inicial) e este registro. Amostra antes/depois (expandida e recolhida) em `~/workspace/amostra-letra-dalet-menor.jpg` (folha visual fiel ao código, declarada na própria imagem como não sendo captura do aplicativo), conferida abrindo a imagem. `package-lock` fora.
- **Verificação:** `npm run check` inteiro verde na cópia (fronteiras, suítes, lint `tsc --noEmit` e build Vite; modo/inicial com 90 verificações aprovadas).
- **Limites honestos:** sem prova no celular e na web de Genildo; o tamanho final da letra na tela dele só o olho dele prova.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `aad77a8` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções.

## Tela inicial — aprovação para publicar (20 dez 2026 à 01:45 -03)

- Genildo aprovou publicar neste gráfico com as imagens no nosso padrão: gráfico atual da inicial, 7 imagens `-v2` no padrão das Genealogias, margens só um pouco afastadas (40px lg / 48px xl, teto 1480px) e letra Dalet menor (60px expandida / 30px recolhida). Topo remoto conferido em `aad77a8` antes do envio; `npm run check` inteiro verde de novo na cópia. Imagens antigas da inicial **não** remover nesta etapa — ele não aprovou a remoção; ficam órfãs no GitHub até decisão dele.
- Plano de volta: se não funcionar, voltar ao estado publicado `aad77a8`, sem tocar em dados nem funções.

## Tela inicial — ajustes das 02:13 (20 dez 2026, LOCAL aguardando aprovação)

- **Pedido e estado:** Genildo pediu em 20 dez 2026 às 02:13 -03, a partir do print dele (`~/workspace/user/media_library/image/image-605bd328.png`): afastar só um pouco mais a área de trabalho das margens, diminuir uma vez a letra Dalet, diminuir só um pouco as fontes da barra lateral, banner da Biblioteca com imagem de biblioteca e fim do livro repetido 4 vezes nos balões (imagens diferentes umas das outras; se uma for livro, a outra pode ser símbolo). **LOCAL, aguardando aprovação para publicar — nada enviado, sem commit, deploy, SQL ou gasto; `package-lock` fora.** Estado publicado de referência: `main` em `7f59f89`. Cópia de trabalho `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026).
- **Condições firmes mantidas:** só visual, informações/funções intactas, botão de retorno visível, sem bonequinho, carrosséis Para hoje/No original/Descobrir com rodinha mantidos, lateral fina (224/64px) e ícones da recolhida mantidos, balões baixos e tom natural mantidos.
- **1) Margens um pouco maiores:** respiro 40px (lg) / 48px (xl) + teto de 1480px → **48px (lg) / 56px (xl) + teto de 1440px** (`lg:px-12 xl:px-14`, `max-w-[1440px]`, `sizes` da capa acompanhando). No celular, `p-3 sm:p-5` como estava, sem apertar; `overflow-x-clip` mantido, sem rolagem horizontal.
- **2) Letra Dalet um degrau menor:** 60 → **52px** expandida, 30 → **26px** recolhida (proporcional). Mesmo vetor arredondado de `DaletSymbol`; só `width`/`height` na lateral da inicial.
- **3) Fontes da lateral só um pouco menores:** categorias e Página Inicial 13,5 → **13px**; itens 13 → **12,5px** (só no visual da inicial; fora dela, como estava). Nome "Dalet"/"ESTUDOS" e largura da lateral intactos.
- **4–5) Imagens sem livro repetido (-v3, pintura clássica sóbria, sem texto legível, espaço calmo à esquerda para o texto, conferidas visualmente uma a uma contra o assunto):** Continuar = caminho de pedra entre oliveiras ao amanhecer (`inicio-continuar-caminho-verde-v3.webp`, 1200×514, 50.534 bytes); Descobrir mantém os pergaminhos atuais (`inicio-descobrir-pergaminhos-azul-v2.webp`); Strong = chave antiga sobre pedra com tábuas ao fundo (`inicio-strong-chave-vinho-v3.webp`, 1200×571, 29.574 bytes, recorte `center 68%` para a chave aparecer); Interlinear = duas colunas ligadas por arco de luz (`inicio-interlinear-colunas-roxo-v3.webp`, 1200×514, 36.372 bytes); banner Biblioteca/Prateleiras para ler = sala de biblioteca com prateleiras, escada e globo (`inicio-biblioteca-prateleiras-v3.webp`, 1600×761, 85.658 bytes), no lugar do Códice Sinaítico aberto. Fontes geradas em `~/workspace/imagine_media/` convertidas para WebP leve em `src/assets/images/`.
- **Auditoria dos demais balões da inicial:** capa (cruz ao amanhecer), Palavra de hoje (arte do dia), Para hoje (atalhos com arte clássica creditada do assunto, sem motivo repetido lado a lado; no Simples, o Sermão do Monte reaparece em Ouvir e Assistente, não lado a lado), No original (Sinai/Sermão alternados com crédito), Descobrir (7 passagens, arte da própria passagem), Retome e Sua semana (fundos tênues creditados) e Em preparação (Comunidade/Cursos distintos) — artes clássicas em domínio público creditadas mantidas, sem repetição declarada além do livro já corrigido. O atalho Biblioteca do Simples segue com o Códice Sinaítico creditado, agora sem repetir o banner (prateleiras).
- **Arquivos exatos desta etapa:** `src/dalet/modules/InicioModule.tsx`, `src/dalet/components/DaletNavigationMenu.tsx` (só tamanhos da letra e fontes da lateral da inicial), `scripts/check-modo-app.ts` (expectativas atualizadas + 2 verificações novas das 02:13; 92 no total na suíte do modo/inicial), as 4 imagens `-v3` em `src/assets/images/` e este registro. Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar; `package-lock` fora.
- **Amostra visual antes/depois** em `~/workspace/amostra-tela-inicial-ajustes-0213.jpg` (folha visual fiel ao código com as imagens reais e o print dele no antes, declarada na própria imagem como não sendo captura do aplicativo), conferida abrindo a imagem.
- **Limites honestos:** sem prova no celular e na web de Genildo; respiro final, recorte das imagens -v3 nos balões, tamanho da letra/fontes e primeira tela só o olho dele prova. As imagens antigas dos balões trocados continuam na cópia/GitHub até decisão de limpeza dele.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `7f59f89` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções.

## Tela inicial — aprovação para publicar ajustes das 02:13 (20 dez 2026 às 02:17 -03)

- Genildo aprovou publicar os ajustes das 02:13: margens um pouco maiores (48px lg / 56px xl, teto 1440px), letra Dalet um degrau menor (52px expandida / 26px recolhida), fontes da lateral só um pouco menores (13px / 12,5px), banner da Biblioteca com imagem de biblioteca e imagens dos balões sem livro repetido (4 imagens `-v3`, já enviadas ao GitHub em `07233ab` sobre `7f59f89`). Topo remoto da `main` conferido em `07233ab` antes do envio dos arquivos texto; `npm run check` inteiro verde na cópia antes da publicação. Imagens antigas **não** remover nesta etapa.
- Arquivos texto desta publicação: `src/dalet/modules/InicioModule.tsx`, `src/dalet/components/DaletNavigationMenu.tsx`, `scripts/check-modo-app.ts` e este registro. Sem binários, `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `7f59f89` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções.
- **Limite honesto:** publicação verificada por código/HTTP e deploy; sem prova no celular e na web de Genildo.

## Tela inicial — imagens de Para hoje até o fim (20 dez 2026 às 15:13 -03, LOCAL aguardando aprovação)

- Pedido de Genildo com 4 prints: imagens da faixa do módulo Para hoje até o final fora do padrão da aplicação; recriar todas, sem duplicar, cada uma tendo tudo a ver com o assunto. LOCAL, aguardando aprovação — nada enviado, sem commit, deploy, SQL ou gasto. Publicado segue `926ad02`; plano de volta a esse estado.
- Inventário e recriação: 39 imagens `-v4` novas em `src/assets/images/` — Para hoje 8 (Bíblia, Descobrir, Pesquisa, Caderno, Ouvir, Morfologia, Biblioteca e Assistente do Simples), No original 14 fundos distintos um por palavra do carrossel, Quiz 3 níveis, Sua semana 1, Descobrir 7 passagens, Retome 4 e Em preparação 2 (Comunidade/Cursos). Pintura clássica sóbria, tons naturais, luz suave, sem texto legível, conferidas visualmente uma a uma. Palavra de hoje fica antes da faixa pedida e não foi mexida.
- Créditos das artes externas substituídas retirados dos cartões da faixa; nenhum crédito falso. Só visual: informações, funções, destinos e carrosséis intactos. Amostras por módulo em `~/workspace/amostra-inicial-faixa-1.jpg` a `-5.jpg` (folhas visuais, não capturas).
- Arquivos texto: `src/dalet/modules/InicioModule.tsx`, `src/dalet/components/QuizBiblico.tsx`, `scripts/check-modo-app.ts` e este registro, mais os 39 binários `-v4`. As artes antigas eram externas (Wikimedia), sem arquivo no GitHub para ficar órfão nesta faixa.
- Limite: sem prova no celular/web de Genildo.

## Tela inicial — aprovação para publicar imagens -v4 (20 dez 2026 às 15:17 -03)

- Genildo aprovou publicar em 20 dez 2026 às 15:17 -03 as 39 imagens `-v4` da tela inicial (faixa do módulo Para hoje até o final, sem duplicar, cada uma coerente com o assunto), preparadas às 15:13 do mesmo dia. As 39 imagens já subiram ao GitHub em `814cf28` sobre o estado publicado `926ad02`; topo remoto da `main` conferido em `814cf28` antes do envio dos arquivos texto e `npm run check` inteiro verde na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026).
- Arquivos texto desta publicação, em lotes pequenos: `src/dalet/modules/InicioModule.tsx`, `src/dalet/components/QuizBiblico.tsx`, `scripts/check-modo-app.ts` e este registro. Sem binários novos, `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`; imagens antigas **não** remover nesta etapa.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `926ad02` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções.
- **Limite honesto:** publicação verificada por código/HTTP e deploy; sem prova no celular e na web de Genildo.

## Tela inicial — sol na barra web + margens só mais um pouco (20 dez 2026 às 15:44 -03, LOCAL aguardando aprovação)

- **Pedido e estado:** Genildo pediu em 20 dez 2026 às 15:44 -03, com print da web (`~/workspace/user/media_library/image/image-617778bd.png`): (1) na versão celular a imagem da barra superior mostra o sol no horizonte e na web não — deixar a web igual ao celular, só na barra superior, sem mexer no celular; (2) diminuir mais um pouco a área de trabalho nas margens. **LOCAL, aguardando aprovação para publicar — nada enviado, sem commit, deploy, SQL ou gasto; `package-lock` fora.** Estado publicado de referência: `main` em `d2629ef`. Cópia de trabalho `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026).
- **Causa medida:** a imagem `inicio-paisagem-amanhecer-v2.webp` (1600×686) tem o sol baixo ao centro, a 60,5% da altura (y≈415). Com `background-size: cover` e `background-position: center 42%`, o celular (390×72) mostra a fatia de 24–67% da imagem e o sol aparece a 87% da barra; na web larga (ex.: 1376×92, janela de 1600px menos lateral de 224px) a mesma posição mostra só 35–51% (céu e nuvens) e o sol fica abaixo do recorte — é o que o print dele mostra. Não é defeito do arquivo; é o recorte.
- **1) Sol na web:** só de 640px em diante (`@media (min-width: 640px)` em `inicio-home.css`), `background-position: center 57%` na `.dalet-topbar-inicio`. Sol calculado a 70% da barra em 800×92, 75% em 1056×92, 81% em 1376×92, 85% em 1696×92 e 86% em 1856×92 (lateral recolhida), com as colinas logo abaixo, árvores nas pontas e o mesmo véu — texto e círculos sem perder contraste (o sol fica ao centro e abaixo da linha do texto, como no celular). Abaixo de 640px nada muda: o celular continua a 42%, exatamente como estava. Só a barra superior da inicial; nenhuma outra página.
- **2) Margens só mais um pouco:** respiro 48px (lg) / 56px (xl) + teto de 1440px → **56px (lg) / 64px (xl) + teto de 1400px** (`lg:px-14 xl:px-16`, `max-w-[1400px]`, `sizes` da capa acompanhando). No celular, `p-3 sm:p-5` como estava, sem apertar; `overflow-x-clip` mantido, sem rolagem horizontal. Letra Dalet 52/26px e fontes da lateral 13/12,5px sem mexer.
- **Condições firmes mantidas:** só visual, informações/funções intactas, botão de retorno visível, sem bonequinho.
- **Arquivos exatos desta etapa:** `src/dalet/modules/inicio-home.css` (só a regra `@media` do recorte web + comentário), `src/dalet/modules/InicioModule.tsx` (classes de respiro/teto, comentário e `sizes` da capa), `scripts/check-modo-app.ts` (2 expectativas de margens atualizadas para 56/64px + teto 1400px com negativos para 48/56px e 1440px, + 1 verificação nova "inicial 15:44"; 93 no total na suíte do modo/inicial) e este registro. Sem imagem nova. Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar; `package-lock` fora.
- **Amostra visual antes/depois** em `~/workspace/amostra-topbar-sol-margens.jpg` (folha visual declarada na própria imagem como não sendo captura do aplicativo; recortes calculados do CSS real sobre a imagem real — celular 390×72, web 800/1376/1696×92 antes e depois — e esquema das margens em escala), conferida abrindo a imagem.
- **Verificação:** `npm run check` inteiro verde na cópia (fronteiras, suítes, lint `tsc --noEmit` e build Vite; modo/inicial com 93 verificações aprovadas).
- **Limites honestos:** sem prova no celular e na web de Genildo; largura verdadeira de celular em navegador não foi obtida nesta etapa — o recorte do celular foi calculado por código (390×72 CSS) e ele não foi alterado. O sol final na tela dele e o respiro final só o olho dele prova.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `d2629ef` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções.

## Tela inicial — aprovação para publicar sol na barra web + margens (20 dez 2026 às 15:47 -03)

- Genildo aprovou publicar em 20 dez 2026 às 15:47 -03 o ajuste preparado às 15:44 do mesmo dia: (1) sol no horizonte também na barra superior da web (recorte `background-position: center 57%` só de 640px em diante em `inicio-home.css`; celular abaixo de 640px sem mexer, continua a 42%); (2) margens só mais um pouco: respiro 56px (lg) / 64px (xl) + teto de 1400px, no lugar de 48/56px + 1440px. Só visual, informações e funções intactas, botão de retorno visível, sem bonequinho.
- Topo remoto da `main` conferido em `d2629ef` antes do envio e `npm run check` inteiro verde na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026).
- Arquivos texto desta publicação, em lotes pequenos: `src/dalet/modules/inicio-home.css`, `src/dalet/modules/InicioModule.tsx`, `scripts/check-modo-app.ts` e este registro. Sem binários, `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `d2629ef` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções.
- **Limite honesto:** publicação verificada por código/HTTP e deploy; sem prova no celular e na web de Genildo.

## Tela inicial — letra Dalet da lateral mais um degrau menor (20 dez 2026 às 16:05 -03, LOCAL aguardando aprovação)

- **Pedido e estado:** Genildo pediu em 20 dez 2026 às 16:05 -03 diminuir mais a letra Dalet do topo da barra lateral. **LOCAL, aguardando aprovação para publicar — nada enviado, sem commit, deploy, SQL ou gasto; `package-lock` fora.** Estado publicado de referência: `main` em `9c3b39d`. Cópia de trabalho `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026).
- **Conferência antes de mexer:** os tamanhos moram só em `src/dalet/components/DaletNavigationMenu.tsx`, no ramo `visualInicio` do topo da lateral (aberta e recolhida). Fora da inicial, o topo usa `DaletBrandMark` tamanho `sm` (outro lugar, sem mexer); os demais usos de `DaletSymbol` (painel contextual, rodapé da inicial, sistema visual, carregamento) não são o topo da lateral e ficaram intactos. Nenhuma outra página nem símbolo alterado.
- **Mudança:** letra Dalet 52 → **44px** com a lateral aberta e 26 → **22px** recolhida (15,4% menor nas duas, mesmo degrau proporcional das reduções anteriores). Só `width`/`height`; mesmo vetor arredondado de `DaletSymbol.tsx` (arquivo sem mexer), nome "Dalet/ESTUDOS", fontes, largura da lateral (224/64px) e todo o resto intactos.
- **Arquivos exatos desta etapa:** `src/dalet/components/DaletNavigationMenu.tsx` (2 valores), `scripts/check-modo-app.ts` (5 expectativas atualizadas para 44/22px, com negativos para 52/26px) e este registro. Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar.
- **Amostra visual antes/depois** em `~/workspace/amostra-letra-dalet-44-22.jpg` (folha visual declarada na própria imagem como não sendo captura do aplicativo; painéis e letra em tamanho real, 1 px da folha = 1 px do código, cores e vetor do código; fonte do nome aproximada na folha), conferida abrindo a imagem.
- **Verificação:** `npm run check` inteiro verde na cópia (fronteiras, suítes, lint `tsc --noEmit` e build Vite; modo/inicial com 93 verificações aprovadas).
- **Limites honestos:** sem prova no celular e na web de Genildo; a lateral verde com a letra grande é da tela inicial na web — no celular o menu sobe de baixo e não mostra essa letra no topo. O tamanho final só o olho dele prova.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `9c3b39d` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções.

## Tela inicial — aprovação para publicar letra Dalet menor 44/22px (20 dez 2026 às 16:08 -03)

- Genildo aprovou publicar em 20 dez 2026 às 16:08 -03 o ajuste preparado às 16:05 do mesmo dia: letra Dalet do topo da barra lateral da tela inicial mais um degrau menor, 52 → **44px** com a lateral aberta e 26 → **22px** recolhida. Só `width`/`height` em `src/dalet/components/DaletNavigationMenu.tsx`; mesmo vetor arredondado, nome "Dalet/ESTUDOS", fontes, largura da lateral (224/64px), informações e funções intactos.
- Topo remoto da `main` conferido em `9c3b39d` antes do envio e `npm run check` inteiro verde na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026).
- Arquivos texto desta publicação, em lotes pequenos: `src/dalet/components/DaletNavigationMenu.tsx`, `scripts/check-modo-app.ts` e este registro. Sem binários, `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `9c3b39d` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções.
- **Limite honesto:** publicação verificada por código/HTTP e deploy; sem prova no celular e na web de Genildo.

## Casca única — padrão da tela inicial em todas as páginas (20 dez 2026 às 16:18 -03, LOCAL aguardando aprovação)

- **Pedido e estado:** Genildo pediu em 20 dez 2026 às 16:18 -03, com prints da inicial e da revista Tempos de Deus: TODAS as páginas seguem o padrão gráfico/cores/barra superior com imagem/barra lateral verde da tela inicial, só visual, sem mexer em lógica/funções; o miolo da direita permanece o mesmo modelo (a revista continua igual por dentro), só a casca ao redor muda, com cuidado para não quebrar. **LOCAL, aguardando aprovação para publicar — nada enviado, sem commit, deploy, SQL ou gasto; `package-lock` fora.** Estado publicado de referência: `main` em `14ccbeb`. Cópia de trabalho `~/workspace/dalet-tempos-lote7`, que acumula etapas já publicadas não commitadas localmente — não reenviar nem desfazer; o diff conferido é só o desta etapa.
- **Inventário da casca (antes):** a casca compartilhada é `DaletShell` (menu global + `WorkspaceHeader`, exceto no Leitor, + `CentralWorkspace` + barra inferior do celular). O padrão da inicial era condicional `visualInicio={activeModuleId === 'inicio'}`: lateral verde 224px/Dalet 44-22px/fontes 13-12,5px/Bíblia no rodapé e topo paisagem 72/92px só na inicial; fora dela, lateral clara de 280px, marca menor e topo oliva liso de 64px. O CSS da casca morava em `inicio-home.css`, importado só pelo `InicioModule`. O Leitor tem barra própria: sem `WorkspaceHeader`, menu global escondido no desktop (`desktopHidden`), lateral própria de livros/capítulos (300/64px, clara) e cabeçalho fixo próprio oliva com todos os controles. Revistas (Santuário, Genealogias, Tempos de Deus), Linha do Tempo, Atlas, Workspace e demais páginas usam a casca compartilhada, com contêineres de miolo próprios no `CentralWorkspace`. Simples × Estudo muda categorias/abas e o botão de troca mora no centro da inicial e na lateral das demais. A barra inferior do celular já era igual na inicial e nas demais páginas, seguindo o tema.
- **O que foi feito (só casca):** (1) CSS da casca movido, sem duplicar, para `src/styles/dalet-casca.css` (`.dalet-casca-lateral`, `.dalet-casca-topo`, `.dalet-casca-biblia`), importado sempre por `src/index.css`; `inicio-home.css` guarda só o miolo da inicial. (2) `visualInicio` removido de `DaletShell`, `DaletNavigationMenu` e `WorkspaceHeader`: lateral verde-oliva sempre (aberta 224px, recolhida 64px só com Dalet 22px e ícones dourados, folha do celular verde, Bíblia no rodapé, rótulos/ícones da inicial em todas — "Ler a Bíblia", א, Σ — mesmo destino) e barra superior com paisagem/sol sempre onde há `WorkspaceHeader` (72px celular / 92px web, retorno visível, hambúrguer de recolher, Dalet, título da página, música/Aa/tema nos mesmos lugares, sem bonequinho). (3) A troca Simples × Estudo continua na lateral fora da inicial, agora sobre o verde (`sobreVerde`, inclusive recolhida), e não duplica na inicial, onde já mora no centro. (4) Leitor, visual equivalente sem tocar função/controle: paisagem atrás do cabeçalho fixo próprio (mesma altura/largura/controles/Aa próprio/música/tema) e lateral própria de livros vestida do verde da casca (tokens remapeados para texto claro, marca clara, capítulo ativo na pílula verde), mantendo 300/64px, itens, buscas e rodapé — sem cartão da Bíblia ali, porque a lista de livros ocupa o rodapé. (5) Barra inferior do celular sem mexer: já era a mesma na inicial e nas demais, seguindo o tema.
- **Tema/cor (conflito declarado):** a casca verde com paisagem é o pedido expresso dele e não muda com o tema; o miolo e os painéis mantêm o tema claro/escuro/linho/preto e a cor de painel que o usuário deixou. Persistência (menu recolhido, favoritos, recentes, modo, preferências do Leitor), contraste dos painéis e estados intactos; nenhum destino alterado, nenhuma função nova.
- **Miolo intacto:** `CentralWorkspace`, `InicioModule`, `DaletBottomNav` e os módulos/revistas/Atlas/Linha do Tempo não foram tocados nesta etapa (conferido por hash antes/depois); o miolo só ganha a casca ao redor — a lateral mais fina (280→224px) e o topo mais alto (64→72/92px) mudam o respiro ao redor, sem mudar o modelo de dentro.
- **Arquivos exatos desta etapa:** `src/styles/dalet-casca.css` (novo), `src/index.css`, `src/dalet/modules/inicio-home.css`, `src/dalet/components/DaletShell.tsx`, `src/dalet/components/DaletNavigationMenu.tsx`, `src/dalet/components/WorkspaceHeader.tsx`, `src/dalet/components/ModoAppButton.tsx`, `src/dalet/components/reader/ReaderWebSidebar.tsx`, `src/dalet/modules/LeituraBiblicaModule.tsx` (só a classe do fundo no cabeçalho fixo), `scripts/check-modo-app.ts` (expectativas da casca atualizadas + 8 verificações novas "casca única 16:18": sem `visualInicio`, CSS sempre carregado sem duplicar, lateral/topo sempre, modo preservado, Leitor equivalente, miolo intacto, barra inferior igual, tema/persistência), `scripts/check-caderno.ts` (1 expectativa da coluna do Leitor atualizada para a casca verde) e este registro. Sem imagem nova (paisagem e Bíblia são as já publicadas). Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar; `package-lock` fora.
- **Amostra visual antes/depois** em `~/workspace/amostra-casca-padrao-inicial-1.jpg` (inicial sem mudança; revista com recortes reais dos prints) e `~/workspace/amostra-casca-padrao-inicial-2.jpg` (Leitor, demais páginas e celular em esquema com as imagens reais da casca), declaradas nas próprias folhas como folhas visuais, não capturas do aplicativo, conferidas abrindo as imagens.
- **Verificação:** `npm run check` inteiro verde na cópia (fronteiras, todas as suítes, lint `tsc --noEmit` e build Vite; 988 linhas "ok", modo/inicial/casca com 101 verificações aprovadas — 93 de antes + 8 novas). A paisagem da casca entrou no CSS principal do build (sempre carregado), não mais só no pedaço da inicial.
- **Limites honestos:** sem prova no celular e na web de Genildo; a leitura final do texto sobre a paisagem em cada página (principalmente títulos longos de revista e o cabeçalho alto do Leitor expandido, onde a paisagem fica só na faixa do cabeçalho, sem vazar para as laterais do miolo) e o respiro novo ao redor do miolo só o olho dele prova. No Leitor a lateral mantém a largura e a marca compacta próprias (não vira a lateral global) e não leva o cartão da Bíblia; a barra inferior do celular segue o tema, como já era na inicial.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `14ccbeb` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções.

## Casca única — aprovação para publicar (20 dez 2026 às 16:24 -03)

- Genildo aprovou publicar em 20 dez 2026 às 16:24 -03 a casca única preparada às 16:18 do mesmo dia: lateral verde-oliva e barra superior com paisagem/sol em todas as páginas, só visual, miolo/funções/destinos intactos (Leitor com visual equivalente na barra e na lateral próprias, sem cartão da Bíblia ali).
- Topo remoto da `main` conferido em `14ccbeb` antes do envio e `npm run check` inteiro verde na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026).
- Arquivos texto desta publicação, em lotes pequenos: `src/styles/dalet-casca.css` (novo), `src/index.css`, `src/dalet/modules/inicio-home.css`, `src/dalet/components/DaletShell.tsx`, `src/dalet/components/DaletNavigationMenu.tsx`, `src/dalet/components/WorkspaceHeader.tsx`, `src/dalet/components/ModoAppButton.tsx`, `src/dalet/components/reader/ReaderWebSidebar.tsx`, `src/dalet/modules/LeituraBiblicaModule.tsx`, `scripts/check-modo-app.ts`, `scripts/check-caderno.ts` e este registro. Sem binários, `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `14ccbeb` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções.
- **Limite honesto:** publicação verificada por código/HTTP e deploy; sem prova no celular e na web de Genildo.

## Lateral do texto bíblico igual à da inicial (20 dez 2026 às 16:39 -03, LOCAL aguardando aprovação)

- **Pedido e estado:** Genildo pediu em 20 dez 2026 às 16:39 -03, com print (`~/workspace/user/media_library/image/image-1ae6f753.png`): a barra lateral da tela do texto bíblico na mesma largura da lateral da inicial, fontes um degrau menores e rolagem sem a barrinha aparecer. **LOCAL, aguardando aprovação para publicar — nada enviado, sem commit, deploy, SQL ou gasto; `package-lock` fora.** Estado publicado de referência: `main` em `dbbd883`. Cópia de trabalho `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026).
- **Antes/depois (medido no código):** largura aberta 300 → **224px** (igual à lateral global da inicial); recolhida segue **64px** (já era igual). Fontes: itens principais, ferramentas (Prancheta/Telão/Torre de Oração), campos de busca/ir para, nomes de livros e "Entrar ou criar conta" 14 → **13px**; abas Antigo/Novo Testamento e números de capítulo 13 → **12,5px**; aviso honesto 12 → **11,5px**; marca compacta DALET ESTUDOS um degrau menor (1,28 → 1,1rem e 0,72 → 0,64rem) para caber em 224px sem cortar ao lado do botão de recolher; selo Ctrl K segue 10px (já é o mínimo). Respiros internos um fio menores (nav e itens px-3 → px-2,5; grade de capítulos px-2,5/gap-1,5 → px-1,5/gap-1) para nada cortar: célula de capítulo ≈28,7px (número 150 em 12,5px cabe em 100% e 115%) e "Testamento" inteiro nas abas em 100% e 115% (contas nas provas).
- **Rolagem sem barrinha, alcance exato:** classe nova `dalet-casca-lateral-leitor` no `aside` do `ReaderWebSidebar` e regra em `dalet-casca.css` (`scrollbar-width: none`, `-ms-overflow-style: none` e `::-webkit-scrollbar` oculto) só para o `nav` dessa lateral, junto da regra que já existia para o menu global. `overflow-y-auto` intacto: rodinha, toque e teclado (foco nos botões) seguem rolando. Casos parecidos conferidos e **não** mexidos: painéis do texto (Painel 1/2 do print), folhas do Leitor, listas transitórias da barra de anotações e faixa interlinear horizontal mantêm a barrinha — ali ela é o sinal de que há mais conteúdo, fora deste pedido. No celular estreito esta lateral não aparece (é `hidden lg:flex`; o menu do celular é a folha global, que já escondia a barrinha); a regra vale onde a lateral aparece (web/tablet e celular deitado largo).
- **Só visual:** itens, destinos, buscas, livros/capítulos, tema, conta, miolo do texto, painéis e persistência (recolher salvo) exatamente como estavam; nenhum destino alterado, nenhuma função nova.
- **Arquivos exatos desta etapa:** `src/dalet/components/reader/ReaderWebSidebar.tsx`, `src/styles/dalet-casca.css`, `scripts/check-modo-app.ts` (1 expectativa de largura atualizada para 224px + 4 verificações novas "lateral do Leitor 16:39": largura, fontes, barrinha oculta só nela, funções/persistência; 105 no total), `scripts/check-caderno.ts` (contas de abas/capítulos refeitas para a coluna de 224px e fontes 12,5px) e este registro. Sem imagem nova no app. Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar.
- **Amostra visual antes/depois** em `~/workspace/amostra-lateral-texto-biblico.jpg` (folha visual declarada na própria imagem como não sendo captura do aplicativo; esquema em escala 1px = 1px do código, antes 300px com barrinha e depois 224px sem, recolhida 64px), conferida abrindo a imagem.
- **Verificação:** `npm run check` inteiro verde na cópia (fronteiras, todas as suítes, lint `tsc --noEmit` e build Vite; 992 linhas "ok"; modo/casca com 105 verificações e Caderno com 138). CSS do build conferido: regra da barrinha oculta, `w-[224px]` e marca menor presentes.
- **Limites honestos:** sem prova no celular e na web de Genildo; cabimento conferido por conta e código, não pelo olho em navegador — o tamanho final e a rolagem sem barrinha na tela dele só o teste dele prova.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `dbbd883` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções.

## Lateral do texto bíblico — aprovação para publicar (20 dez 2026 às 16:42 -03)

- Genildo aprovou publicar em 20 dez 2026 às 16:42 -03 o ajuste preparado às 16:39 do mesmo dia: lateral do texto bíblico de 300 → **224px** aberta (igual à lateral da inicial), recolhida **64px**, fontes um degrau menores (itens 14 → 13px; abas/capítulos 13 → 12,5px) e rolagem sem barrinha visível nessa lateral. Só visual, informações e funções intactas.
- Topo remoto da `main` conferido em `dbbd883` antes do envio e `npm run check` inteiro verde na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026).
- Arquivos texto desta publicação, em lotes pequenos: `src/dalet/components/reader/ReaderWebSidebar.tsx`, `src/styles/dalet-casca.css`, `scripts/check-modo-app.ts`, `scripts/check-caderno.ts` e este registro. Sem binários, `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `dbbd883` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções.
- **Limite honesto:** publicação verificada por código/HTTP e deploy; sem prova no celular e na web de Genildo.

## Texto bíblico em duas colunas como livro digital (20 dez 2026 às 16:46 -03, LOCAL aguardando aprovação)

- **Pedido e estado:** Genildo pediu em 20 dez 2026 às 16:46 -03, com print (`~/workspace/user/media_library/image/image-d04f6186.png`), uma função na tela do texto bíblico que deixe o texto em duas colunas como um livro digital. **LOCAL, aguardando aprovação para publicar — nada enviado, sem commit, deploy, SQL ou gasto; `package-lock` fora.** Estado publicado de referência: `main` em `9e48d07`. Cópia de trabalho `~/workspace/dalet-tempos-lote7`, que acumula etapas já publicadas não commitadas localmente — não reenviar nem desfazer.
- **Varredura antes de criar:** não havia duas colunas no Leitor; os únicos usos de colunas eram grade de livros, tabelas e grade do menu Aa. Reaproveitado o Aa existente, sem controle duplicado e sem módulo novo: Simples e Estudo usam o mesmo interruptor e a mesma lista de versículos.
- **Desenho:** interruptor único **Aa → Texto em duas colunas**, com descrição honesta. Nasce desligado; ligado/desligado fica salvo nas preferências do Leitor (`twoColumns` em `dalet_reader_display_prefs_v1`) e volta igual ao fechar e reabrir, só mudando quando o usuário mudar. Desligado volta exatamente ao atual (coluna de 800px; justificado continua largo como já era). Ligado, a área do texto alarga para até 1080px e **só a lista de versículos** entra em duas colunas com filete central, leitura da esquerda para a direita e rolagem normal — sem virar página fingida. Versículo/subtítulo não parte entre colunas (`break-inside: avoid` por linha).
- **Celular/painel estreito (decisão declarada):** a regra olha a largura da área do texto por consulta de contêiner, não a da tela. Com **700px ou mais** na área do texto, duas colunas; abaixo disso — celular em pé ou painel estreito do Workspace — fica **uma coluna** para não apertar o texto, sem apagar a escolha salva, que volta a valer quando houver largura. O aviso está na descrição do interruptor no Aa.
- **Sem quebrar:** cartões do capítulo, ferramentas, painéis do Workspace, áudio, anotações/marcações, janela flutuante e navegação entre capítulos ficam fora das colunas e intactos; nenhum destino alterado.
- **Arquivos exatos desta etapa:** `src/dalet/services/readerDisplayPrefs.ts` (preferência `twoColumns`), `src/dalet/components/reader/ReaderReadingSettings.tsx` (interruptor no Aa), `src/dalet/components/reader/ReaderVerseList.tsx` (contêiner + classe na lista), `src/dalet/modules/LeituraBiblicaModule.tsx` (largura 1080px ligado e repasse da escolha), `src/index.css` (regra de colunas por contêiner), `scripts/check-leitura-aa.ts` (6 verificações novas: padrão desligado, persistência, interruptor único, alcance só na lista, regra 700px, desligado/painéis intactos; 46 no total na suíte) e este registro. Sem imagem nova no app. Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar.
- **Amostra visual antes/depois** em `~/workspace/amostra-texto-duas-colunas.jpg` (folha visual declarada na própria imagem como não sendo captura do aplicativo; Gênesis 1 em uma coluna × duas, interruptor e regras), conferida abrindo a imagem.
- **Verificação:** `npm run check` inteiro verde na cópia (fronteiras, todas as suítes, lint `tsc --noEmit` e build Vite; 998 linhas "ok").
- **Limites honestos:** sem prova no celular e na web de Genildo; largura verdadeira de celular em navegador não foi obtida — a regra do estreito foi conferida por código/conta (700px da área do texto) e o equilíbrio final das colunas, a seleção de texto entre colunas e o toque nas palavras só o olho dele prova. Virar página como livro físico **não** foi implementado; se ele quiser, é opção separada.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `9e48d07` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções.

## Texto em duas colunas — aprovação para publicar (20 dez 2026 às 16:48 -03)

- Genildo aprovou publicar em 20 dez 2026 às 16:48 -03 o texto em duas colunas preparado às 16:46 do mesmo dia: interruptor único **Aa → Texto em duas colunas**, nos modos Simples e Estudo, nascendo desligado e com a escolha salva nas preferências do Leitor. Ligado, só a lista de versículos entra em duas colunas com filete central e rolagem normal, com a área do texto alargando até 1080px; abaixo de 700px na área do texto fica uma coluna, sem apagar a escolha. Cartões, ferramentas, painéis, áudio, anotações, marcações, janela flutuante e navegação intactos.
- Topo remoto da `main` conferido em `9e48d07` antes do envio e `npm run check` inteiro verde na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026).
- Arquivos texto desta publicação, em lotes pequenos: `src/dalet/services/readerDisplayPrefs.ts`, `src/dalet/components/reader/ReaderReadingSettings.tsx`, `src/dalet/components/reader/ReaderVerseList.tsx`, `src/dalet/modules/LeituraBiblicaModule.tsx`, `src/index.css`, `scripts/check-leitura-aa.ts` e este registro. Sem binários, `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `9e48d07` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções.
- **Limite honesto:** publicação verificada por código/HTTP e deploy; sem prova no celular e na web de Genildo.

## Velocidade — gargalos medidos e corrigidos (20 dez 2026 às 16:59 -03, LOCAL aguardando aprovação)

- **Pedido e estado:** Genildo pediu em 20 dez 2026 às 16:59 -03 analisar toda a aplicação e preparar localmente, sem publicar, correções dos gargalos que deixam o Dalet Estudos um pouco lento. **LOCAL, aguardando aprovação para publicar — nada enviado, sem commit, deploy, SQL ou gasto; `package-lock` fora.** Estado publicado de referência: `main` em `9743961`. Cópia de trabalho `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026), que acumula etapas já publicadas não commitadas localmente — não reenviar nem desfazer; a lista exata abaixo é só desta etapa (conferida por hash antes/depois de 849 arquivos).
- **Medido antes de corrigir:** abertura = `index.js` 379.561 bytes (114.749 gzip) + CSS 225.078 (33.125 gzip), 2 arquivos; inicial 55.954 (15.652 gzip) com 42 imagens somando 2.758.022 bytes, todas lazy — inclusive a capa de 95.934 bytes, que pintava atrasada; paisagem da barra superior 132.734 bytes (1600×686) em toda página e Bíblia da lateral 91.870 bytes (800×1000) num cartão de 224×112px; Leitor 191.762 (49.170 gzip) carregando sempre barra de anotações e seletor de livros fechados; pedir 1 versículo baixava o capítulo inteiro (Palavra de hoje na abertura, comparação ARC × CVC, quiz); vitrine do Descobrir (28 palavras) pedida de novo a cada volta à inicial/Descobrir, sem dedupe nem validade; virar capítulo esperava a rede; rolagem das revistas redesenhava a barra a cada quadro e media todas as seções. Já estavam certos e **não foram mexidos**: módulos sob demanda (mapa MapLibre de 1.035.661 bytes só no Atlas/Linha do Tempo, comentários clássicos de 352.402 só ao abrir, Genealogias 331.848, Santuário 229.357, quiz ocioso), imagens das revistas lazy, animação do Santuário a ~20 quadros/s pausando fora da tela, linhas de versículo memoizadas, música com `preload='none'`, cache imutável de `/assets/` e fontes (visual aprovado). Não mexidos também, por risco maior que o ganho medido: `DaletBottomSheet`/música na casca (estado e animação sempre vivos), `content-visibility` nas revistas (quebraria o retorno exato ao ponto de leitura), recomprimir as 42 imagens da inicial (lazy e abaixo da dobra; só capa/casca pesam na abertura) e CSS principal (34 KB gzip, é a casca de todas as páginas).
- **Correções (só gargalo medido, sem mudar função, destino, visual, persistência ou conteúdo):** (1) capa da inicial `eager` + prioridade alta, resto lazy como estava; (2) paisagem da casca recomprimida nas mesmas dimensões 1600×686, 132.734 → **87.466 bytes (−34%)**, e Bíblia da lateral em 448×560 (2× o cartão), 91.870 → **23.882 (−74%)** — mesma imagem, conferidas lado a lado no recorte exibido; arquivos antigos ficam no repositório, remover só se ele pedir; (3) React e ícones em pedaços próprios (`vendor-react` 217.836/67.032 gzip, `vendor-icones` 23.622/7.905 gzip) para o cache imutável valer entre publicações: primeira abertura 147.874 → **151.310 bytes gzip (+3.436, 9 pedidos em paralelo em vez de 2)**, mas voltar depois de publicar baixa ~71 KB gzip a menos, porque só o pedaço do aplicativo (`index.js` 140.379/39.560 gzip) muda; (4) versículo único pede só a linha (`select=id,verse,text`, `limit=1`), reaproveita capítulo já em memória/sessão/caminho e não guarda resultado — pedido repetido busca de novo, nunca texto velho; versículo inexistente volta vazio em vez de erro de capítulo vazio; (5) vitrine do Descobrir com validade de 5 minutos em memória e dedupe de pedidos iguais, depois busca de novo; (6) barra de anotações, seletor de livros e história da Palavra de hoje sob demanda, com pré-carga em tempo ocioso (nunca com economia de dados; seletor continua montado depois da primeira abertura, mesma animação de fechar); (7) próximo capítulo baixado em tempo ocioso depois de o atual carregar (nunca com economia de dados) — custa 1 capítulo de texto por leitura, em troca de virar a página e a voz contínua não esperarem a rede; (8) progresso das revistas arredondado ao milésimo e medição de seções encerrando na seção atual.
- **Números depois (build local):** Leitor 191.762 → **154.285 bytes (49.170 → 40.597 gzip)**; barra de anotações vira pedaço próprio de 19.662 e seletor de 9.615, baixados no ocioso/toque; inicial 55.954 → **49.739 (15.652 → 13.635 gzip)**, história da Palavra em pedaço próprio de 6.898 só ao abrir. Sem promessa de velocidade no aparelho dele: os números são de tamanho/pedido medidos aqui, não de tempo no celular.
- **Arquivos exatos desta etapa:** `vite.config.ts`, `package.json` (suíte `velocidade` ligada no `check`), `src/dalet/modules/InicioModule.tsx`, `src/dalet/modules/LeituraBiblicaModule.tsx`, `src/dalet/components/reader/ReaderSheets.tsx`, `src/dalet/components/NavegacaoEditorialRevista.tsx`, `src/dalet/components/DaletNavigationMenu.tsx` (só o nome da imagem leve), `src/styles/dalet-casca.css` (só o nome da imagem leve), `src/dalet/services/biblicalTextService.ts`, `src/dalet/services/discoverService.ts`, `src/dalet/core/strongService.ts`, `src/assets/images/inicio-paisagem-amanhecer-v3-leve.webp` (novo), `src/assets/images/inicio-biblia-amanhecer-v3-leve.webp` (novo), `scripts/check-velocidade.ts` (novo, 21 verificações), `scripts/check-modo-app.ts` e `scripts/check-linha-tempo.ts` (expectativas dos nomes novos/cadeia do `check`) e este registro. Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar; sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Verificação:** `npm run check` inteiro verde na cópia (fronteiras, todas as suítes, lint `tsc --noEmit` e build Vite; 1.019 linhas "ok", 21 novas de velocidade cobrindo capa prioritária, imagens leves, pedaços próprios, sob demanda, versículo único, validade da vitrine com relógio falso, rolagem das revistas e não-regressão de mapa/módulos).
- **Limites honestos:** sem prova no celular e na web de Genildo e sem medição de tempo real de abertura/rolagem no aparelho dele; a pré-carga ociosa gasta os bytes dos pedaços e de 1 capítulo mesmo se ele não usar (desligada com economia de dados); a primeira abertura soma ~3,4 KB gzip pelo pedaço de ícones; imagens leves conferidas no recorte exibido, mas o olho final é o dele.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `9743961` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções.

## Velocidade — aprovação para publicar (20 dez 2026 às 17:16 -03)

- Genildo aprovou publicar em 20 dez 2026 às 17:16 -03 as correções de velocidade preparadas às 16:59 do mesmo dia, só em gargalo medido, sem mudar função, destino, visual aprovado, persistência ou conteúdo: capa da inicial prioritária; paisagem da barra superior 132.734 → 87.466 bytes e Bíblia da lateral 91.870 → 23.882 bytes (imagens `-v3-leve` novas, antigas **não** remover nesta etapa); React e ícones em pedaços próprios; Leitor 191.762 → 154.285 bytes e inicial 55.954 → 49.739 bytes; versículo único com `limit=1`; vitrine do Descobrir com validade de 5 minutos; barra de anotações, seletor de livros e história da Palavra de hoje sob demanda com pré-carga em tempo ocioso (nunca com economia de dados); próximo capítulo baixado em tempo ocioso; progresso das revistas arredondado.
- Topo remoto da `main` conferido em `9743961` antes do envio e `npm run check` inteiro verde na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026).
- Imagens novas desta publicação, só estas duas em `src/assets/images`: `inicio-paisagem-amanhecer-v3-leve.webp` e `inicio-biblia-amanhecer-v3-leve.webp`. Arquivos texto, em lotes pequenos: `vite.config.ts`, `package.json`, `src/dalet/modules/InicioModule.tsx`, `src/dalet/modules/LeituraBiblicaModule.tsx`, `src/dalet/components/reader/ReaderSheets.tsx`, `src/dalet/components/NavegacaoEditorialRevista.tsx`, `src/dalet/components/DaletNavigationMenu.tsx`, `src/styles/dalet-casca.css`, `src/dalet/services/biblicalTextService.ts`, `src/dalet/services/discoverService.ts`, `src/dalet/core/strongService.ts`, `scripts/check-velocidade.ts`, `scripts/check-modo-app.ts`, `scripts/check-linha-tempo.ts` e este registro. Sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `9743961` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções.
- **Limite honesto:** publicação verificada por código/HTTP e deploy; sem prova no celular e na web de Genildo e sem medição de tempo real no aparelho dele.

## Número Strong acima da palavra com paleta de cores (20 dez 2026 às 20:59 -03, aprovado para publicar às 21:07 -03)

- **Pedido e estado:** Genildo pediu em 20 dez 2026 às 20:59 -03 uma opção no Aa da tela do texto bíblico que, ligada, mostra o número Strong um pouquinho acima de cada palavra, em toda a Bíblia, hebraico e grego, com paleta de cores para mudar a cor desse Strong. **Aprovado por Genildo para publicar em 20 dez 2026 às 21:07 -03** (publicação desta etapa na `main` a partir do estado publicado de referência `a279313`, com deploy manual de produção na Vercel; sem SQL ou gasto; `package-lock` fora). **Plano de volta:** se não funcionar, voltar ao estado `a279313` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções. Cópia de trabalho `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026), que acumula etapas já publicadas não commitadas localmente — não reenviar nem desfazer; a lista exata abaixo é só desta etapa.
- **Varredura antes de criar:** não havia número Strong acima da palavra no texto. Já existiam a faixa interlinear embaixo do versículo (botão א/α, com o Strong de cada token do original), a pintura das palavras ligadas no Modo Estudo e o toque na palavra abrindo o estudo/verbete — nada disso foi duplicado: o número novo lê o **mesmo mapa** de códigos confirmados da pintura, da **mesma consulta** aos tokens do capítulo (`fetchChapterWordStrongCodes` em `wordStudyService`, fonte única; `fetchChapterLinkedWordKeys` virou só as chaves desse mapa) e tocar no número segue o toque de sempre da palavra, já com o verbete daquele Strong aberto no Estudo e o significado no Simples, sem caminho novo.
- **Desenho:** interruptor único **Aa → Número Strong acima da palavra**, nos modos Simples e Estudo, com descrição honesta na tela. Nasce **desligado**; interruptor e cor ficam salvos nas preferências do Leitor (`strongAboveWord`/`strongAboveWordColor` em `dalet_reader_display_prefs_v1`) e voltam iguais ao fechar e reabrir, só mudando quando o usuário mudar. Ligado, o número aparece pequeno e centrado sobre a palavra (anotação ruby, piso de 9px, sem alargar a palavra nem partir a linha; a altura da linha sobe para no mínimo 1,9 só enquanto ligado, para o número não encostar na linha de cima — espaçamento maior escolhido no Aa continua valendo). Desligado, o texto volta exatamente ao de hoje e nada é buscado. Vale também com leitura limpa ligada (interruptor próprio, ligado de propósito) e no modo de anotações o número continua visível, com o toque marcando como sempre.
- **Cobertura real (limite declarado, também na descrição do Aa):** a base interlinear tem os tokens do original de toda a Bíblia (hebraico no AT, grego no NT), mas **não há alinhamento palavra a palavra PT↔original no banco** (Fase 2b). Por isso só ganha número a palavra de conteúdo em português cuja correspondência com um token é **confirmada pelo mapeamento honesto já usado na pintura e no toque** (posição + glossário PT→EN). Palavra funcional (artigo, preposição…), palavra fora desse glossário, token sem Strong (ex.: H0853, marcador de objeto) e versículo sem tokens ficam **sem número** — nunca inventado. Na prática: palavras centrais frequentes (Deus, princípio, criou, céus, terra, Verbo…) ganham o número certo nos dois testamentos (provado em Gênesis 1:1 e João 1:1 na suíte); parte das palavras do versículo fica sem número até existir alinhamento real. Se Genildo quiser número em **toda** palavra do original, o caminho é a faixa interlinear que já existe ou uma etapa futura de alinhamento PT por palavra — decisão dele, não presumida.
- **Paleta:** **Aa → Cor do número Strong**, 8 cores vivas com prévia "H430" (vermelho vivo padrão, laranja vivo, âmbar, verde vivo, turquesa, azul vivo, roxo vivo, rosa vivo), escolha salva. Cada cor tem tom profundo para temas claros/painel claro e tom claro para Escuro/Preto/painel escuro (token `--dalet-strong-above` em `dalet-theme.css`, atributo `data-dalet-strong-above-color` no `<html>`), com contraste calculado ≥ 4,5:1 sobre Claro/Linho/Escuro/Preto e fundo/cartão/apoio/realce das 15 cores de painel (pior caso 4,63 no claro e 4,81 no escuro, provado cor a cor).
- **Sem quebrar:** duas colunas, anotações/marcações (número visível também no modo de anotações, toque marcando), áudio, janela flutuante, painéis, Workspace, faixa interlinear, pintura das ligadas (mesma consulta, sem pedido duplicado quando os dois estão ligados) e leitura limpa intactos; nenhum destino alterado. No celular estreito o número tem piso de 9px e a linha ganha respiro uniforme, sem empurrar o texto de forma quebrada (conferido por código/conta e na folha de amostra; olho no aparelho dele ainda falta).
- **Arquivos exatos desta etapa:** `src/dalet/services/readerDisplayPrefs.ts` (preferências + paleta + aplicar cor), `src/dalet/components/reader/ReaderReadingSettings.tsx` (interruptor + paleta no Aa), `src/dalet/components/reader/ReaderVerseList.tsx` (ruby sobre a palavra, toque com o verbete, respiro da linha), `src/dalet/modules/LeituraBiblicaModule.tsx` (busca única pintura+número, aplicar cor, repasse), `src/dalet/services/wordStudyService.ts` (mapa de códigos como fonte única + construtor puro provável), `src/styles/dalet-theme.css` (token da cor × tema × painel), `src/index.css` (ruby do número), `scripts/check-leitura-aa.ts` (18 verificações novas: padrão desligado, persistência de interruptor e cor, paleta/contraste em temas e painéis, CSS completo, interruptor/paleta únicos nos dois modos, busca única, ruby/toque e cobertura AT/NT/sem-correspondência; 64 no total na suíte) e este registro. Sem imagem nova no app. Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar.
- **Amostra visual antes/depois** em `~/workspace/amostra-strong-acima-palavra.jpg` (folha visual declarada na própria imagem como não sendo captura do aplicativo; Gênesis 1:1 e João 1:1 desligado × ligado, Aa com interruptor e paleta, celular estreito em azul vivo e tema escuro no tom claro), conferida abrindo a imagem.
- **Verificação:** `npm run check` inteiro verde na cópia (fronteiras, todas as suítes, lint `tsc --noEmit` e build Vite; 1.037 linhas "ok", suíte do Aa com 64 verificações).
- **Limites honestos:** sem prova no celular e na web de Genildo; cobertura parcial declarada acima (só correspondência confirmada ganha número); o desenho final do ruby (tamanho, respiro, toque no número pequeno) só o olho e o dedo dele provam.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `a279313` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções.

## Número Strong: tamanho, prévia e seleção separada (20 dez 2026 às 21:22 -03, LOCAL aguardando aprovação)

- **Pedido e estado:** Genildo pediu em 20 dez 2026 às 21:22 -03, sobre o número Strong acima da palavra já publicado: (1) aumentar/diminuir o tamanho do número com − e +, escolha salva ao fechar e reabrir; (2) número clicável — passar o mouse abre pequeno popup de prévia daquela numeração, ao lado e um pouco mais para cima, e clicar abre o popup completo do jeito que já existe; (3) seleção separada — mouse na palavra seleciona a palavra, mouse no número seleciona só o número, sem o texto bíblico junto. **LOCAL, aguardando aprovação para publicar — nada enviado, sem commit, deploy, SQL ou gasto; `package-lock` fora.** Estado publicado de referência: `main` em `b85edf3`. Cópia de trabalho `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026), que acumula etapas já publicadas não commitadas localmente — não reenviar nem desfazer; a lista exata abaixo é só desta etapa.
- **Tamanho:** **Aa → Tamanho do número Strong**, com − e + em passos de 10%, de 70% a 160%; 100% é o tamanho de sempre (0,52em da letra, piso de 9px) e nasce em 100% para ninguém ver salto. A escolha fica salva nas preferências do Leitor (`strongAboveWordSizePercent` em `dalet_reader_display_prefs_v1`, junto do interruptor e da cor) e volta igual ao fechar e reabrir, só mudando quando o usuário mudar; valor salvo fora da faixa é normalizado. No Aa há prévia "H430" no tamanho escolhido. Número maior ganha um pouco mais de respiro de linha (100% = 1,9 como já era; 160% = 2,2), sem apertar o espaçamento maior escolhido no Aa. Teto de 160% (não 180%) porque acima disso números vizinhos de palavras curtas encostam; em tamanho grande o ruby pode alargar um pouco o espaçamento entre palavras vizinhas — olho dele no aparelho decide se o teto está bom.
- **Seleção separada:** com o número ligado e fora do modo de anotações, mouse sobre a palavra pinta só a palavra; mouse sobre o número pinta só o número (pílula dourada em volta dele), sem pintar o texto bíblico junto. Sem número, o hover da palavra continua o de sempre. No modo de anotações nada disso entra: o número continua visível e o toque continua marcando/anotando como sempre.
- **Prévia e clique:** passar o mouse sobre o número (só com mouse de verdade — `hover: hover` + ponteiro fino; espera curta de 220ms para não piscar ao atravessar o texto) abre cartão pequeno de 272px ao lado do número e um pouco mais para cima (preferência à direita, virando para a esquerda perto da borda e sempre dentro da tela), com código, palavra no original, transliteração, definição curta real do verbete (cortada com reticências se longa, nunca resumida/inventada), ocorrências reais quando a base informa e selo curto do idioma da definição (português por IA não revisado / revisado / inglês original). Mesma busca e mesmo cache da ficha completa (`fetchStrongEntryResult`); sem verbete e falha de consulta são estados honestos diferentes ("Sem verbete nesta base para este número." × "Prévia indisponível agora…"). Fecha ao sair do número, rolar, redimensionar, trocar de capítulo, entrar em anotações ou apertar Escape. **Clicar no número abre o popup completo que já existe** (verbete no Estudo, significado no Simples), sem popup novo nem caminho duplicado. **Decisão declarada no celular:** toque no número abre direto o completo, como já era; toque longo **não** vira prévia, para não conflitar com marcação/anotação/seleção de texto.
- **Sem quebrar:** duas colunas, anotações/marcações, áudio, janela flutuante, painéis, Workspace, faixa interlinear, pintura das ligadas, leitura limpa e cobertura honesta (só correspondência confirmada ganha número) intactos; nenhum destino alterado; sem bastidores na tela.
- **Arquivos exatos desta etapa:** `src/dalet/services/readerDisplayPrefs.ts` (tamanho salvo, faixa/passo, respiro da linha), `src/dalet/services/strongPreview.ts` (novo: texto honesto e posição da prévia, puros e prováveis), `src/dalet/components/reader/ReaderReadingSettings.tsx` (− e + do tamanho no Aa com prévia), `src/dalet/components/reader/ReaderVerseList.tsx` (seleção separada, prévia, clique no popup existente), `src/dalet/modules/LeituraBiblicaModule.tsx` (repasse do tamanho), `src/index.css` (escala do número e pílula de seleção), `scripts/check-leitura-aa.ts` (11 verificações novas: tamanho padrão/faixa/passo, persistência ao fechar e reabrir, respiro, −/+ único no Aa, seleção separada, prévia só com mouse e sem toque longo, clique reaproveitando o popup existente, anotações fora da prévia, prévia com dado real/selo/corte, estados honestos e posição ao lado/acima/virando na borda; 75 no total na suíte) e este registro. Sem imagem nova no app. Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar; sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Amostra visual antes/depois** em `~/workspace/amostra-strong-tamanho-previa-selecao.jpg` (folha visual declarada na própria imagem como não sendo captura do aplicativo; antes com seleção conjunta, tamanhos 70/100/130/160%, seleção separada palavra × número, prévia ao lado e acima, −/+ no Aa e regra do celular), conferida abrindo a imagem.
- **Verificação:** `npm run check` inteiro verde na cópia (fronteiras, todas as suítes, lint `tsc --noEmit` e build Vite; 1.048 linhas "ok", suíte do Aa com 75 verificações).
- **Limites honestos:** sem prova no celular e na web de Genildo; o desenho final da pílula, da prévia (posição/tamanho) e do número grande só o olho e o dedo/mouse dele provam; prévia depende da mesma base do verbete completo (sem rede, estado honesto e clique continua tentando abrir o completo).
- **Plano de volta:** se não funcionar, voltar ao estado publicado `b85edf3` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções.

## Número Strong: tamanho, prévia e seleção separada — aprovação para publicar (20 dez 2026 às 21:28 -03)

- Genildo aprovou publicar em 20 dez 2026 às 21:28 -03 o tamanho e a prévia do número Strong acima da palavra preparados às 21:22 do mesmo dia: **Aa → Tamanho do número Strong** com − e + de 70% a 160% (100% é o tamanho de sempre), escolha salva; seleção separada (mouse na palavra pinta só a palavra, mouse no número pinta só o número); prévia pequena ao passar o mouse sobre o número, ao lado e um pouco mais para cima, com dado real do verbete e selo do idioma; clicar no número abre o popup completo que já existe e, no celular, o toque abre direto o completo.
- Topo remoto da `main` conferido em `b85edf3` antes do envio e `npm run check` inteiro verde na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026).
- Arquivos texto desta publicação, em lotes pequenos: `src/dalet/services/readerDisplayPrefs.ts`, `src/dalet/services/strongPreview.ts` (novo), `src/dalet/components/reader/ReaderReadingSettings.tsx`, `src/dalet/components/reader/ReaderVerseList.tsx`, `src/dalet/modules/LeituraBiblicaModule.tsx`, `src/index.css`, `scripts/check-leitura-aa.ts` e este registro. Sem binários, `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `b85edf3` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções.
- **Limite honesto:** publicação verificada por código/HTTP e deploy; sem prova no celular e na web de Genildo — tamanho, pílula de seleção, posição da prévia e toque só o olho e o mouse/dedo dele provam.

## Número Strong: frase do sistema sobre a prévia removida (20 dez 2026 às 21:40 -03, LOCAL aguardando aprovação)

- **Pedido e estado:** Genildo mandou print em 20 dez 2026 às 21:40 -03 (Gênesis 1, Modo Estudo, H6440 sobre "era"): ao passar o mouse sobre o número Strong acima da palavra, além da prévia aparecia por cima dela a frase do sistema "Estudar "era" · Strong H6440: passe o mouse no número para a prévia, clique para abrir o verbete" — essa frase não pode aparecer. **LOCAL, aguardando aprovação para publicar — nada enviado, sem commit, deploy, SQL ou gasto; `package-lock` fora.** Estado publicado de referência: `main` em `3afe78a`. Cópia de trabalho `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026), que acumula etapas já publicadas não commitadas localmente — não reenviar nem desfazer; a lista exata abaixo é só desta etapa.
- **Causa e correção:** a frase era o título nativo (`title`) do botão da palavra com número Strong em `ReaderVerseList.tsx`; o navegador mostra esse título por cima da prévia. Com número Strong, o botão agora fica **sem título nativo** (`title` indefinido) nos modos Simples e Estudo — a frase some e a prévia aparece limpa. Sem número (interruptor desligado ou palavra sem código confirmado), o título de sempre continua igual. **Acessibilidade mantida:** o nome acessível fica no `aria-label` ("Estudar a palavra …, Strong H…"; no Simples passou a incluir também o código: "Ver o significado de …, Strong H…").
- **Casos parecidos conferidos no Leitor:** a prévia de referência clicável (`TextoComReferencias.tsx`) já não tinha título nativo e mantém `aria-label` — nada a mexer; a faixa interlinear não tem prévia ao passar o mouse (o título ali mostra o significado/morfologia cortados no cartão e "Ficha Strong …" no botão, sem cobrir prévia nem popup) — mantida como está; os demais títulos do Leitor são de botões da barra/ferramentas, sem prévia por baixo. Só o caso do print foi corrigido.
- **Intactos:** prévia ao passar o mouse (posição, espera, conteúdo e selo), clique abrindo o popup completo existente (verbete no Estudo, significado no Simples), seleção separada palavra × número, tamanho/cor/interruptor do Strong e persistência, modo de anotações, visual aprovado, função, destino e conteúdo.
- **Arquivos exatos desta etapa:** `src/dalet/components/reader/ReaderVerseList.tsx` (sem título nativo com número Strong + código no `aria-label` do Simples), `scripts/check-leitura-aa.ts` (1 verificação nova: frase ausente, `title` indefinido com número e título de sempre sem número, `aria-label` com Strong nos dois modos e caso parecido da referência clicável sem título nativo; 76 no total na suíte) e este registro. Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar; sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Verificação:** `npm run check` inteiro verde na cópia (fronteiras, todas as suítes, lint `tsc --noEmit` e build Vite; 1.049 linhas "ok").
- **Limites honestos:** sem prova no celular e na web de Genildo — a frase só aparece com mouse, então a prova final é passar o mouse sobre o número na tela dele depois de publicar, se ele aprovar.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `3afe78a` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções.

## Número Strong: frase do sistema sobre a prévia removida — aprovação para publicar (20 dez 2026 às 21:42 -03)

- Genildo aprovou publicar em 20 dez 2026 às 21:42 -03 a correção preparada às 21:40 do mesmo dia: com número Strong acima da palavra, o botão fica sem título nativo, para a frase do sistema não cobrir a prévia ao passar o mouse no número; sem número, o título de sempre continua; o nome acessível fica no `aria-label` (no Simples, incluindo o código Strong). Prévia, clique no popup completo existente, seleção separada palavra × número, tamanho/cor/interruptor do Strong, visual, função, destino e conteúdo intactos — nesta etapa de publicação, nenhuma mudança de função ou visual além da correção já preparada.
- Topo remoto da `main` conferido em `3afe78a` antes do envio e `npm run check` inteiro verde na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026).
- Arquivos texto desta publicação, em lotes pequenos: `src/dalet/components/reader/ReaderVerseList.tsx`, `scripts/check-leitura-aa.ts` e este registro. Sem binários, `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `3afe78a` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções.
- **Limite honesto:** publicação verificada por código/HTTP e deploy; sem prova no aparelho de Genildo — a frase só aparece com mouse, então a prova final é passar o mouse sobre o número na tela dele.

## Minha Biblioteca profissional, lote 1 — contratos e leitura unificada (20 dez 2026, LOCAL aguardando aprovação)

- Genildo aprovou preparar localmente em 20 dez 2026 às 21:59 -03 o lote 1 da Minha Biblioteca profissional, depois da auditoria somente leitura entregue no mesmo dia. LOCAL, aguardando aprovação — nada enviado, sem commit, deploy, SQL ou gasto. Publicado segue `c46dbe9`; plano de volta a esse estado. Sem tela nova neste lote.
- Antes de mexer, os arquivos centrais da etapa foram conferidos contra a `main` publicada `c46dbe9` no GitHub (SHA do blob igual ao da cópia `~/workspace/dalet-tempos-lote7` nos 14: `src/App.tsx`, `src/main.tsx`, `CONTINUIDADE.md`, `package.json`, `scripts/check-fronteiras.mjs`, `src/dalet/busca/buscaLocal.ts`, `src/dalet/core/cadernoBase.ts`, `src/dalet/core/destinos.ts`, `src/dalet/biblioteca/bibliotecaProgresso.ts`, `src/dalet/services/readerPersistenceService.ts`, `src/dalet/modules/BibliotecaBiblicaModule.tsx`, `src/dalet/modules/NotasEstudoModule.tsx`, `src/dalet/commentary-library/CommentaryLibraryView.tsx` e `src/dalet/components/DaletShell.tsx`). A cópia segue em `88a782b` com alterações acumuladas de etapas já publicadas (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026); `npm run check` inteiro verde na cópia antes da etapa (1.049 linhas "ok").
- Pasta própria nova `src/dalet/minha-biblioteca/`, registrada como feature na cerca de fronteiras (`scripts/check-fronteiras.mjs`, sem exceção nova na baseline): `minhaBibliotecaTipos.ts` é o contrato de leitura unificada dos quatro submódulos (Favoritos, Anotações, Minha leitura, Histórico, com os destinos tipados que já existem), item normalizado com origem declarada, `armazenamento: 'neste-aparelho'` literal (local nunca apresentado como nuvem), `progresso` só onde há medição real e data ausente como `null`; `minhaBibliotecaAdaptadores.ts` traz os adaptadores somente leitura sobre as bases existentes (Caderno `dalet_caderno_v1` lido cru e saneado sem disparar migração, Leitor `dalet_reader_*_v1` com reserva das chaves antigas sem gravar envelope, Biblioteca `dalet_biblioteca_leitura_v1`, comentários, favoritos/recentes da casca e legados ainda não migrados), com o armazenamento aceito só com `getItem`/`keys` — nenhuma chave nova, nenhuma apagada, nenhuma migração destrutiva, sem duplicar Caderno, favoritos, histórico nem progresso. Entrada migrada não editada não duplica o legado; editada no Caderno, a versão nova substitui. Favoritos de comentários e ferramentas da casca entram na leitura unificada; recente de exemplo semeado não vira histórico do usuário; posição do Leitor entra em Minha leitura sem progresso de Bíblia inventado.
- Correção real: a busca universal passa a achar anotações do Caderno novo (`src/dalet/busca/buscaLocal.ts` indexa `dalet_caderno_v1` fora da lixeira, com caminho Minha Biblioteca › Anotações/Favoritos e destino exato da entrada), sem gravar nem disparar migração ao buscar e sem duplicar legado (editada no Caderno substitui o legado). Core intocável respeitado: `App.tsx`, `main.tsx`, navegação global, Workspace principal, temas globais, estado central e contratos fundamentais sem alteração; lateral verde e barra superior com imagem preservadas.
- **Arquivos exatos desta etapa:** `src/dalet/minha-biblioteca/minhaBibliotecaTipos.ts` (novo), `src/dalet/minha-biblioteca/minhaBibliotecaAdaptadores.ts` (novo), `src/dalet/busca/buscaLocal.ts`, `scripts/check-minha-biblioteca.ts` (novo, prova dos adaptadores e da busca com armazenamento falso que denuncia qualquer gravação; 36 verificações), `scripts/check-fronteiras.mjs` (zona `minha-biblioteca` na cerca), `package.json` (script `minha-biblioteca` dentro do `npm run check`) e este registro. Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar; sem binários, `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Limites honestos:** sem tela nova — os adaptadores ainda não alimentam tela nenhuma (a correção visível é só a busca achar o Caderno novo); título de leitura da Biblioteca e de verbete de comentário sai do identificador, porque o catálogo bonito mora em outra feature e resolver é do lote de tela; favorito de comentário abre a Biblioteca de Comentários, sem verbete exato (não existe hoje); favoritos/recentes de exemplo da casca sem chave salva não são inventados como dado do usuário, mas favorito semeado já gravado junto de um real não dá para distinguir; tudo continua só neste aparelho, sem sincronização e sem isolamento por usuário; sem prova no celular e na web de Genildo.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `c46dbe9` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções — nenhuma chave foi criada ou alterada, então voltar não perde dado do usuário.

## Minha Biblioteca profissional, lote 1 — aprovação para publicar (20 dez 2026 às 22:04 -03)

- Genildo aprovou publicar em 20 dez 2026 às 22:04 -03 o lote 1 da Minha Biblioteca profissional preparado localmente no mesmo dia: contratos e leitura unificada somente leitura dos quatro submódulos (Favoritos, Anotações, Minha leitura, Histórico) sobre as bases existentes, sem tela nova, sem chave nova, sem migração destrutiva e sem duplicar Caderno, favoritos, histórico nem progresso; correção real da busca universal achando anotações do Caderno novo (`dalet_caderno_v1`) sem gravar nem disparar migração. Nesta etapa de publicação, nenhuma mudança de função ou visual além do já preparado.
- Topo remoto da `main` conferido em `c46dbe9` antes do envio e `npm run check` inteiro verde na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026).
- Arquivos texto desta publicação, em lotes pequenos: `src/dalet/minha-biblioteca/minhaBibliotecaTipos.ts` (novo), `src/dalet/minha-biblioteca/minhaBibliotecaAdaptadores.ts` (novo), `src/dalet/busca/buscaLocal.ts`, `scripts/check-minha-biblioteca.ts` (novo), `scripts/check-fronteiras.mjs`, `package.json` e este registro. Sem binários, `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `c46dbe9` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções — nenhuma chave foi criada ou alterada, então voltar não perde dado do usuário.
- **Limite honesto:** publicação verificada por código/HTTP e deploy; sem prova no celular e na web de Genildo. Sem tela nova neste lote — os adaptadores ainda não alimentam tela nenhuma; a correção visível é só a busca achar o Caderno novo.

## Minha Biblioteca profissional, lote 2 — Favoritos completos (20 dez 2026 às 22:15 -03, LOCAL aguardando aprovação)

- Genildo aprovou preparar localmente em 20 dez 2026 às 22:15 -03 o lote 2 da Minha Biblioteca profissional (Favoritos completos). LOCAL, aguardando aprovação — nada enviado, sem commit, deploy, SQL ou gasto. Publicado segue `8d813c4`; plano de volta a esse estado. Cópia de trabalho `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026), que acumula etapas já publicadas não commitadas localmente — não reenviar nem desfazer; a lista exata abaixo é só desta etapa.
- **Tela Favoritos reunida:** a aba Favoritos da Biblioteca passa a reunir as fontes reais que já existem — versículos do Leitor, leituras da Biblioteca (com o título do catálogo), comentários favoritos e ferramentas da casca (que existiam mas não apareciam) e favoritos do Caderno — sem duplicar: o item da fonte manda no título e no destino exato e a entrada do Caderno entra só com a organização. Busca por referência ou conteúdo (título, referência, observação, pasta, etiquetas, coleções, categoria; sem acento), ordenação por data (recentes/antigos, sem data guardada vai para o fim sem inventar), referência/título A–Z e categoria (com agrupamento), filtro por categoria, pasta, etiqueta e coleção. Favoritos abre mesmo com o catálogo das prateleiras carregando ou em erro. Selo honesto na tela: guardados só neste aparelho, sem conta e sem sincronização.
- **Níveis progressivos, sem função fictícia:** Básico (lista, busca, ordenação, categoria, abrir, remover com confirmação), Estudante (+ pastas, etiquetas, observação, seleção múltipla real com selecionar visíveis, organização em lote de pasta/etiqueta e remoção em lote com confirmação) e Professor (+ coleções temáticas e exportação real: baixar lista `.md`, baixar dados `.json` ou copiar, dos selecionados ou dos visíveis no filtro). Nível e ordenação persistem neste aparelho (chave de preferência `dalet-favoritos-prefs-v1`, sem dado do usuário); padrão Básico no Simples e Estudante no Estudo. Estados vazios úteis (nenhum favorito; busca/filtro sem resultado com limpar), alvos de 48px, quebra de linha sem rolagem horizontal, rótulos e `aria-live` de aviso.
- **Organização sem base nova:** pasta, etiquetas, observação e coleções moram na entrada `favorito` do Caderno (`dalet_caderno_v1`), criada com o id determinístico da migração quando ainda não existe (inclusive para ferramenta da casca, `legado:ferramenta:<id>`). Coleção temática é o registro `colecoes` do Caderno com `tipo: 'favorito'` e etiqueta `colecao/<slug>`; excluir a coleção tira registro e etiqueta sem apagar favorito. Remover (um ou vários) tira da fonte real — chave do Leitor, progresso da Biblioteca mantendo o progresso lido, lista de comentários, lista de ferramentas da casca — e manda a entrada do Caderno para a lixeira, preservando pasta/etiquetas/observação/coleções; favoritar de novo traz a organização de volta. Nenhuma chave é apagada.
- **Espelho do Leitor corrigido:** favoritar pelo Leitor entra na base única na hora e desfavoritar manda a entrada para a lixeira preservando a organização (`aplicarFavoritoVersiculoNaBase` em `core/cadernoBase.ts`, chamada por `persistFavoriteToggle`), sem apagar chave nem perder dado; se o espelho falhar, o favorito do Leitor continua valendo e a migração reconcilia ao abrir o Caderno.
- **Arquivos exatos desta etapa:** `src/dalet/minha-biblioteca/FavoritosView.tsx` (novo, tela), `src/dalet/minha-biblioteca/favoritosOrganizacao.ts` (novo, busca/ordenação/seleção/exportação/níveis), `src/dalet/minha-biblioteca/favoritosEscrita.ts` (novo, remoção por fonte e organização no Caderno), `src/dalet/minha-biblioteca/minhaBibliotecaTipos.ts` (item ganha pasta/etiquetas/observação/coleções), `src/dalet/minha-biblioteca/minhaBibliotecaAdaptadores.ts` (junção com organização, ferramenta como fonte, `lerOrganizacaoFavoritos`), `src/dalet/modules/BibliotecaBiblicaModule.tsx` (aba Favoritos usa a tela nova; sem depender do catálogo), `src/dalet/core/cadernoBase.ts` (espelho do favorito de versículo), `src/dalet/services/readerPersistenceService.ts` (chama o espelho ao alternar favorito), `scripts/check-favoritos.ts` (novo, 31 verificações), `package.json` (script `favoritos` dentro do `npm run check`) e este registro. Amostra antes/depois em `~/workspace/amostra-favoritos-lote2-antes-depois.html` (folha visual desenhada, declarada não captura). Core intocável respeitado: `App.tsx`, `main.tsx`, navegação global, Workspace principal, temas globais e estado central sem alteração; lateral verde e barra superior com imagem preservadas; transformação só dentro da Workspace. Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar; sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Verificação:** `npm run check` inteiro verde na cópia (fronteiras, todas as suítes incluindo a nova `favoritos` com 31 verificações de fontes reunidas, busca, ordenação, coleções/etiquetas, seleção múltipla, remoção e espelho sem perda, lint `tsc --noEmit` e build Vite; 1.116 linhas "ok").
- **Limites honestos:** tudo continua só neste aparelho, sem conta, sem sincronização e sem isolamento por usuário; favorito de comentário abre a Biblioteca de Comentários, sem verbete exato (não existe hoje) e o título dele é o identificador do verbete; ferramenta removida daqui sai da chave da casca, mas a lateral pode mostrar o estado antigo até reabrir o aplicativo; favorito de ferramenta semeado pela casca e já gravado junto de um real não dá para distinguir de favorito do usuário; data de comentário/ferramenta/leitura favorita não é guardada na fonte e não é inventada (vai para o fim na ordenação por data); sem prova no celular e na web de Genildo — toque, rolagem e largura estreita só o aparelho dele prova.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `8d813c4` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções — nenhuma chave de dado foi apagada; organização gravada no Caderno e preferência de nível/ordenação ficam no aparelho e são ignoradas pelo estado antigo.

## Minha Biblioteca profissional, lote 2 — aprovação para publicar (20 dez 2026 às 22:21 -03)

- Genildo aprovou publicar em 20 dez 2026 às 22:21 -03 o lote 2 da Minha Biblioteca profissional (Favoritos completos) preparado localmente no mesmo dia às 22:15 -03: tela Favoritos reunindo as fontes reais existentes, busca, ordenação, níveis Básico/Estudante/Professor, pastas, etiquetas, observação, coleções temáticas, seleção múltipla, exportação real e espelho do Leitor sem perda, sobre as bases existentes e sem base nova. Nesta etapa de publicação, nenhuma mudança de função ou visual além do já preparado e aprovado.
- Topo remoto da `main` conferido em `8d813c4` antes do envio e `npm run check` inteiro verde na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026). Conferência arquivo por arquivo contra o remoto em `8d813c4`: só esta etapa difere; os arquivos novos não existiam no remoto.
- Arquivos texto desta publicação, em lotes pequenos: `src/dalet/minha-biblioteca/FavoritosView.tsx` (novo), `src/dalet/minha-biblioteca/favoritosOrganizacao.ts` (novo), `src/dalet/minha-biblioteca/favoritosEscrita.ts` (novo), `src/dalet/minha-biblioteca/minhaBibliotecaTipos.ts`, `src/dalet/minha-biblioteca/minhaBibliotecaAdaptadores.ts`, `src/dalet/modules/BibliotecaBiblicaModule.tsx`, `src/dalet/core/cadernoBase.ts`, `src/dalet/services/readerPersistenceService.ts`, `scripts/check-favoritos.ts` (novo), `package.json` e este registro. Sem binários, `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `8d813c4` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções — nenhuma chave de dado foi apagada; organização gravada no Caderno e preferência de nível/ordenação ficam no aparelho e são ignoradas pelo estado antigo.
- **Limite honesto:** publicação verificada por código/HTTP e deploy; sem prova no celular e na web de Genildo — toque, rolagem e largura estreita só o aparelho dele prova. Tudo continua só neste aparelho, sem conta e sem sincronização.

## Minha Biblioteca profissional, lote 3 — Anotações nos três níveis (20 dez 2026, publicação aprovada por Genildo às 22:31 -03)

- Genildo aprovou preparar localmente em 20 dez 2026 às 22:27 -03 e aprovou publicar em 20 dez 2026 às 22:31 -03 o lote 3 da Minha Biblioteca profissional (Anotações nos três níveis), sobre a `main` publicada `bdd168c`; plano de volta a esse estado. Sem SQL ou gasto. Cópia de trabalho `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026), que acumula etapas já publicadas não commitadas localmente — não reenviar nem desfazer; a lista exata abaixo é só desta etapa.
- **Três níveis sobre o Caderno existente, sem duplicar base nem editor:** seletor Básico/Estudante/Professor na tela de Anotações, nível e ordenação persistidos neste aparelho (`dalet-anotacoes-prefs-v1`, só preferência, sem dado do usuário; padrão Básico no Simples e Estudante no Estudo). Básico: tipos do essencial (8), busca, filtro por tipo, ordenação, fixar, lixeira, editor enxuto e cópia de segurança. Estudante: + todos os 16 tipos, pastas, etiquetas, coleções inteligentes, estatísticas, modelos do sistema, seleção múltipla real (selecionar visíveis, pasta/etiqueta/fixar/lixeira em lote com confirmação, exportar selecionadas em `.md`) e editor completo. Selo honesto na tela: salvo neste aparelho, sem conta e sem sincronização.
- **Professor como camada real:** painel dentro da Workspace sobre a base única `dalet_caderno_v1` — projetos (criar, membros, filtrar a lista pelo projeto, ligar selecionadas ao projeto, exportar projeto em `.md`/`.json`), relações entre anotações (ligar/desligar com ida e volta calculada, também no editor), referências vinculadas agrupadas abrindo no Leitor, fontes bibliográficas registradas pelo usuário (autor/obra/página como entrada `bibliografia`, vincular a anotação gravando `extra.fonte` + ligação, exportar bibliografia em `.md`; nada inventado nem buscado fora), modelos do usuário (guardar anotação como modelo sem mudar a original, criar cópia editável) e exportações do conjunto (todas/selecionadas em `.md`/`.json`; Word, PDF, imagem e slides de uma anotação continuam no editor completo). Histórico só o real da base (`versoes`, até 20 ao editar título/corpo), contado no painel e restaurável no editor — nenhum histórico fingido. Nenhuma chave apagada; migração nenhuma além da preferência nova.
- **Editor único:** `CadernoEditor` ganha a prop opcional `completo`, passada só pela tela de Anotações conforme o nível (Básico enxuto; Estudante/Professor completo, com rótulo "Editor enxuto/completo"). Sem a prop, vale o modo do aplicativo — Leitor, faixa do capítulo e painel do Workspace sem mudança. Core intocável respeitado: `App.tsx`, `main.tsx`, navegação global, Workspace principal, temas globais e estado central sem alteração; lateral verde e barra superior com imagem preservadas; transformação só dentro da Workspace.
- **Arquivos exatos desta etapa:** `src/dalet/minha-biblioteca/anotacoesOrganizacao.ts` (novo, lógica pura dos níveis e da camada Professor), `src/dalet/minha-biblioteca/AnotacoesProfessor.tsx` (novo, painel Professor), `src/dalet/modules/NotasEstudoModule.tsx` (seletor de nível persistido, seções por nível, seleção múltipla), `src/dalet/components/caderno/CadernoEditor.tsx` (prop `completo` opcional), `scripts/check-anotacoes.ts` (novo, 31 verificações), `scripts/check-caderno.ts` (prova do editor atualizada para a nova regra), `package.json` (script `anotacoes` dentro do `npm run check`) e este registro. Amostra antes/depois em `~/workspace/amostra-anotacoes-lote3-antes-depois.html` (folha visual desenhada, declarada não captura). Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar; sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Verificação:** `npm run check` inteiro verde na cópia (fronteiras, todas as suítes incluindo a nova `anotacoes` com 31 verificações de níveis, persistência, seleção, projetos, relações ida/volta, referências, fontes, modelos, exportações e histórico real, lint `tsc --noEmit` e build Vite; 1.147 linhas "ok").
- **Limites honestos:** tudo continua só neste aparelho, sem conta, sem sincronização e sem isolamento por usuário; fonte bibliográfica é só o que o usuário registrou, sem conferir existência nem formatar em norma (ABNT etc.); relação é ligação simples sem tipo de relação; modelo do usuário copia corpo, etiquetas, tarefas, tabelas e nós, não anexos nem desenhos; no Básico as pastas/etiquetas somem da tela (continuam guardadas e voltam no Estudante); sem prova no celular e na web de Genildo — toque, rolagem, selects e largura estreita só o aparelho dele prova.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `bdd168c` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções — nenhuma chave de dado foi apagada; projetos, relações, fontes, modelos e organização gravados no Caderno e a preferência de nível ficam no aparelho e são lidos/ignorados pelo estado antigo sem perda.

## Minha Biblioteca profissional, lote 4 — Minha leitura completa (20 dez 2026, publicação aprovada por Genildo às 22:40 -03)

- Genildo aprovou preparar localmente em 20 dez 2026 às 22:36 -03 e aprovou publicar em 20 dez 2026 às 22:40 -03 o lote 4 da Minha Biblioteca profissional (Minha leitura completa), sobre a `main` publicada `ff64095`; plano de volta a esse estado. Sem SQL ou gasto. Nesta etapa de publicação, nenhuma mudança de função ou visual além do já preparado. Cópia de trabalho `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026), que acumula etapas já publicadas não commitadas localmente — não reenviar nem desfazer; a lista exata abaixo é só desta etapa.
- **Continuar de verdade, sem duplicar base:** a aba Minha leitura passa a abrir mesmo com o catálogo das prateleiras carregando ou em erro (como Favoritos no lote 2) e mostra primeiro "Continuar a Bíblia" a partir da posição REAL salva no Leitor (lida pelos adaptadores do lote 1, abre no versículo exato; sem posição salva, estado honesto sem "onde você parou" inventado), depois as leituras da Biblioteca com a porcentagem real de rolagem e as concluídas, capas e progresso morando onde já moravam (`dalet_biblioteca_leitura_v1`, sem cópia). Core intocável respeitado: `App.tsx`, `main.tsx`, navegação global, Workspace principal, temas globais e estado central sem alteração; lateral verde e barra superior com imagem preservadas; transformação só dentro da Workspace.
- **Base nova só para o que não existia:** capítulos lidos, planos e metas não tinham base nenhuma (auditoria de 20 dez 2026); nascem em `dalet-minha-leitura-v1`, declarada na tela. Capítulo só conta como lido por marcação real do usuário, com a data local da marcação; desmarcar tira só aquela marcação. Nenhuma chave existente é apagada ou alterada; excluir plano/meta não apaga capítulo marcado. Nível Básico/Estudante/Professor progressivo e persistido (`dalet-minha-leitura-prefs-v1`, só preferência; padrão Básico no Simples e Estudante no Estudo, mesmo padrão de Favoritos e Anotações). Selo honesto na tela: guardado só neste aparelho, sem conta e sem sincronização.
- **Níveis, sem função fictícia:** Básico (continuar a Bíblia da posição salva, marcar/desmarcar o capítulo atual, progresso de capítulos marcados sobre os 1.189, continuar/concluídas da Biblioteca); Estudante (+ capítulos por livro em grade de toque com progresso por livro, calendário do mês com dias lidos das marcações reais e navegação de mês, sequência atual/maior discreta sem gamificação, meta diária pessoal, planos criados pelo usuário com trechos livro+capítulos, ritmo e data de início opcionais, progresso por plano, retomada no próximo capítulo não marcado, pausar/retomar/arquivar/excluir com confirmação, planos em andamento/concluídos/arquivados separados); Professor (+ plano personalizado por tema com dias da semana e cronograma previsto com data de término — previsão declarada, não marca capítulo —, vários planos ao mesmo tempo, metas por período semana/mês com progresso do período corrente, relatório/estatísticas reais com progresso por livro e exportação funcionando: baixar `.md`, baixar `.json` ou copiar).
- **Arquivos exatos desta etapa:** `src/dalet/minha-biblioteca/minhaLeituraPlanos.ts` (novo, lógica pura e escrita da base nova: marcação, planos, calendário, sequências, metas, cronograma, estatísticas e relatório), `src/dalet/minha-biblioteca/MinhaLeituraView.tsx` (novo, tela nos três níveis), `src/dalet/modules/BibliotecaBiblicaModule.tsx` (aba Minha leitura usa a tela nova, abre sem depender do catálogo e entrega capas/progresso real da Biblioteca prontos), `scripts/check-minha-leitura.ts` (novo, 43 verificações), `package.json` (script `minha-leitura` dentro do `npm run check`) e este registro. Amostra antes/depois em `~/workspace/amostra-minha-leitura-lote4-antes-depois.html` (folha visual desenhada, declarada não captura). Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar; sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Verificação:** `npm run check` inteiro verde na cópia (fronteiras, todas as suítes incluindo a nova `minha-leitura` com 43 verificações de posição/progresso reais sem duplicar, marcação real, calendário, sequências, metas, planos, cronograma, relatório e persistência sem tocar em outra chave, lint `tsc --noEmit` e build Vite; 1.190 linhas "ok").
- **Limites honestos:** tudo continua só neste aparelho, sem conta, sem sincronização e sem isolamento por usuário — trocar de aparelho ou limpar o navegador perde marcações, planos e metas; capítulo marcado conta no plano mesmo se marcado fora dele (capítulo lido é capítulo lido) e o cronograma é previsão a partir da data informada (ou de hoje, declarado, quando o plano não tem data guardada), nunca marcação automática; sequência conta dias com marcação e a atual vale até ontem quando hoje ainda não tem marcação; posição do Leitor só existe depois de abrir o Leitor e ler (antes disso a tela diz isso, sem inventar); sem prova no celular e na web de Genildo — toque na grade de capítulos, calendário, selects, campo de data e largura estreita só o aparelho dele prova.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `ff64095` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções — nenhuma chave existente foi apagada ou alterada; marcações, planos, metas e preferência de nível ficam no aparelho e são ignorados pelo estado antigo sem perda.

## Minha Biblioteca profissional, lote 5 — Histórico unificado e privacidade (20 dez 2026, LOCAL, aguardando aprovação de Genildo)

- Genildo aprovou executar localmente, SEM publicar, em 20 dez 2026 às 22:46 -03 o lote 5 da Minha Biblioteca profissional (Histórico unificado e privacidade), sobre a `main` publicada `33bc0b4`; plano de volta a esse estado. Sem commit, sem envio ao GitHub, sem deploy, sem SQL e sem gasto nesta etapa. Cópia de trabalho `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026), que acumula etapas já publicadas não commitadas localmente — não reenviar nem desfazer; a lista exata abaixo é só desta etapa.
- **Uma tela só, sem duplicar base:** a aba Histórico dentro da Workspace reúne cronologicamente as quatro fontes reais que já existiam neste aparelho, lidas pelos adaptadores do lote 1 (estendidos para as buscas recentes `dalet_busca_recentes_v1`, só o termo, sem data): passagens consultadas no Leitor (`dalet_reader_history_v1`, máx. 30, sem repetir livro:capítulo), leituras realizadas na Biblioteca (`dalet_biblioteca_leitura_v1`, 12 mais recentes com data), buscas recentes (máx. 8) e módulos recentes da casca (`dalet-shell-recentes-v1`, máx. 4). Passagem consultada e leitura realizada separadas pelo nome; busca/módulo sem data registrada, sem data inventada, depois dos registros com data. A aba abre sem depender do catálogo das prateleiras. Core intocável respeitado: `App.tsx`, `main.tsx`, navegação global, Workspace principal, temas globais e estado central sem alteração; lateral verde e barra superior com imagem preservadas; transformação só dentro da Workspace (única exceção mínima: a casca deixa de semear recentes de exemplo, abaixo).
- **Privacidade real, só neste aparelho:** remover registro individual, limpar por fonte e limpar tudo sempre com confirmação em dois toques; nenhuma chave é apagada (limpar grava lista vazia na mesma chave; histórico legado do Leitor fica onde estava, mas a chave atual manda na leitura). Remover/limpar LEITURA não apaga progresso nem favorito: só zera a data de "recente" dela, sai do histórico e continua em Minha leitura/Favoritos. Fim dos 3 recentes de exemplo semeados: a casca nasce vazia, lista vazia salva continua vazia, exemplos antigos saem da leitura e da gravação sem tocar em nenhum recente real. Retenção configurável real no Estudante (sem limite, 7/30/90/365 dias; padrão sem limite): aplicada ao abrir a tela e ao mudar a escolha, só nas fontes com data (passagens e leituras); buscas e módulos sem data só saem na limpeza, declarado na tela. Nível Básico/Estudante/Professor progressivo e persistido com a retenção (`dalet-historico-prefs-v1`, só preferência; padrão Básico no Simples e Estudante no Estudo, como nos lotes anteriores). Selo honesto na tela: guardado só neste aparelho, sem conta e sem sincronização; local nunca apresentado como nuvem.
- **Níveis, sem função fictícia:** Básico (lista reunida cronológica com contagem por tipo, busca por texto, abrir no lugar certo — passagem no versículo, leitura na Biblioteca, busca na pesquisa com o termo, módulo na ferramenta —, remover registro e limpar por fonte/tudo com confirmação); Estudante (+ filtros por tipo, livro e período — período deixa fora quem não tem data, declarado — e retenção configurável); Professor (+ agrupamento por livro/assunto ou período, livros mais consultados por capítulos distintos reais do histórico guardado, relatório de atividade — totais por fonte, com/sem data, hoje/7/30 dias, livros consultados, primeira/última data — e exportação funcionando em Markdown/JSON dos registros na tela, com os filtros de agora).
- **Arquivos exatos desta etapa:** novos `src/dalet/minha-biblioteca/historicoUnificado.ts` (lógica pura, níveis/retenção, filtros, agrupamento, frequentes, relatório, exportação e escrita nas fontes reais), `src/dalet/minha-biblioteca/HistoricoView.tsx` (tela nos três níveis) e `scripts/check-historico.ts` (49 verificações); alterados `src/dalet/minha-biblioteca/minhaBibliotecaAdaptadores.ts` (buscas recentes no retrato e no histórico unificado), `src/dalet/minha-biblioteca/minhaBibliotecaTipos.ts` (tipo `busca` no contrato), `src/dalet/minha-biblioteca/favoritosOrganizacao.ts` (categoria do tipo novo), `src/dalet/modules/BibliotecaBiblicaModule.tsx` (aba Histórico usa a tela nova, sem depender do catálogo; seção antiga de passagens/leituras recentes removida), `src/dalet/components/DaletShell.tsx` (recentes nascem vazios, lista vazia salva continua vazia, exemplos antigos fora da leitura), `scripts/check-minha-biblioteca.ts` (chaves lidas declaradas 12→13 com a chave existente das buscas), `package.json` (script `historico` dentro do `npm run check`) e este registro. Amostra antes/depois em `~/workspace/amostra-lote5-historico-unificado-antes-depois.html` (folha visual desenhada, declarada não captura do aplicativo). Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar; sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Verificação:** `npm run check` inteiro verde na cópia (fronteiras, todas as suítes incluindo a nova `historico` com 49 verificações de unificação, filtros, remoção, limpeza por fonte e tudo, fim dos exemplos sem apagar real, retenção, agrupamento/frequentes/relatório/exportação e persistência do nível, lint `tsc --noEmit` e build Vite; 1.239 linhas "ok").
- **Limites honestos:** tudo continua só neste aparelho, sem conta, sem sincronização e sem isolamento por usuário — trocar de aparelho ou limpar o navegador perde o histórico; buscas e módulos não guardam data (ficam fora de filtro de período, agrupados em "sem data registrada" e fora do alcance da retenção); leituras no histórico são as 12 mais recentes com data (progresso antigo sem data recente não aparece aqui, continua em Minha leitura); frequência de livro é capítulos distintos consultados, não visitas contadas, porque o histórico do Leitor não repete livro:capítulo; retenção só roda ao abrir a tela de Histórico e ao mudar a escolha (não há processo em segundo plano); sem prova no celular e na web de Genildo — toque, selects, confirmações, baixar exportação e largura estreita só o aparelho dele prova.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `33bc0b4` (reverter esta etapa e republicar esse estado). Nenhuma chave de dado foi apagada; preferência de nível/retenção fica no aparelho e é ignorada pelo estado antigo. Atenção: registros que o usuário remover/limpar e exemplos semeados retirados não voltam com a reversão — é o efeito pedido da privacidade, não perda de dado real.

## Minha Biblioteca profissional, lote 5 — aprovação para publicar (20 dez 2026 às 22:53 -03)

- Genildo aprovou publicar em 20 dez 2026 às 22:53 -03 o lote 5 da Minha Biblioteca profissional (Histórico unificado e privacidade) preparado localmente no mesmo dia às 22:46 -03: aba Histórico reunindo passagens consultadas, leituras realizadas, buscas recentes e módulos recentes neste aparelho, níveis Básico/Estudante/Professor, remover/limpar por fonte e limpar tudo com confirmação, retenção configurável e fim dos recentes de exemplo semeados. Nesta etapa de publicação, nenhuma função nem visual muda além do já preparado e do registro.
- Topo remoto da `main` conferido em `33bc0b4` antes do envio e conferência arquivo por arquivo contra o remoto nesse estado: só esta etapa difere e os arquivos novos não existem no remoto. Cópia de trabalho `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026).
- Arquivos texto desta publicação, em lotes pequenos: `src/dalet/minha-biblioteca/historicoUnificado.ts` (novo), `src/dalet/minha-biblioteca/HistoricoView.tsx` (novo), `src/dalet/minha-biblioteca/minhaBibliotecaAdaptadores.ts`, `src/dalet/minha-biblioteca/minhaBibliotecaTipos.ts`, `src/dalet/minha-biblioteca/favoritosOrganizacao.ts`, `src/dalet/modules/BibliotecaBiblicaModule.tsx`, `src/dalet/components/DaletShell.tsx`, `scripts/check-historico.ts` (novo), `scripts/check-minha-biblioteca.ts`, `package.json` e este registro. Sem binários, `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `33bc0b4` (reverter esta etapa e republicar esse estado), sem perda de dados — nenhuma chave de dado foi apagada; preferência de nível/retenção fica no aparelho e é ignorada pelo estado antigo. Registros que o usuário remover/limpar e exemplos semeados retirados não voltam com a reversão, efeito pedido da privacidade.
- **Limite honesto:** publicação verificada por código/HTTP e deploy; sem prova no celular e na web de Genildo — toque, selects, confirmações, baixar exportação e largura estreita só o aparelho dele prova. Tudo continua só neste aparelho, sem conta e sem sincronização.

## Minha Biblioteca profissional, lote 6 — níveis unificados (20 dez 2026 às 23:02 -03, LOCAL, aguardando aprovação de Genildo)

- Genildo aprovou preparar localmente, SEM publicar, em 20 dez 2026 às 23:02 -03 o lote 6 da Minha Biblioteca profissional (níveis Básico/Estudante/Professor unificados), sobre a `main` publicada `267a335`; plano de volta a esse estado. Sem commit, sem envio ao GitHub, sem deploy, sem SQL e sem gasto nesta etapa. Cópia de trabalho `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026), que acumula etapas já publicadas não commitadas localmente — não reenviar nem desfazer; a lista exata abaixo é só desta etapa, conferida arquivo por arquivo por hash antes/depois.
- O que entrou: fonte única da verdade do nível em `src/dalet/minha-biblioteca/nivelMinhaBiblioteca.ts` (chave própria neste aparelho `dalet-minha-biblioteca-nivel-v1`, lógica pura de resolução/migração/escrita) e seletor único em `src/dalet/minha-biblioteca/NivelMinhaBiblioteca.tsx` ("Nível da Minha Biblioteca", botões de 48px com `aria-pressed`, descrição do que o nível abre em cada tela reaproveitada das listas dos lotes 2 a 5, selo "só neste aparelho, sem conta e sem sincronização, e continua ao reabrir"). Favoritos, Anotações, Minha leitura e Histórico usam o mesmo seletor e o mesmo estado compartilhado: trocar numa tela vale na hora para as quatro e persiste ao fechar e reabrir. Os tipos de nível das quatro telas viraram apelidos do tipo unificado; nenhuma função nova nem botão decorativo — cada nível continua mostrando só o que já funcionava nos lotes 2 a 5, e o avançado não prejudica o básico.
- Regra de migração, honesta e declarada na tela quando há divergência: a chave unificada válida manda; sem ela, vale o nível MAIS ALTO entre os salvos por tela nos lotes 2 a 5 (`dalet-favoritos-prefs-v1`, `dalet-anotacoes-prefs-v1`, `dalet-minha-leitura-prefs-v1`, `dalet-historico-prefs-v1`), para não rebaixar a pessoa nem esconder função que ela já usava, com aviso visível ("Você tinha um nível diferente em cada tela; mantive o mais alto…"). A migração grava só a chave unificada, com o registro do nível de cada tela (`migradoDe`) e da divergência; as chaves antigas ficam intactas, então apagar a chave unificada volta exatamente ao comportamento anterior (reversível). Ordenação (Favoritos/Anotações) e retenção (Histórico) continuam nas chaves das telas, sem perda, gravadas por mescla que preserva os outros campos e nunca sobrescreve chave corrompida. Quando a pessoa troca o nível no seletor unificado, a escolha também é espelhada no campo `nivel` das chaves antigas (preservando ordenação/retenção), para um retorno à versão anterior continuar com o nível que ela deixou. Sem escolha salva nenhuma, nada é gravado e o padrão deriva do modo atual, na convenção que as quatro telas já usavam: Simples → Básico, Estudo → Estudante; o padrão acompanha o modo até a pessoa escolher.
- Core intocável respeitado: `App.tsx`, `main.tsx`, `core/modoApp.ts` (modo global Simples/Estudo só é lido para o padrão, nunca trocado), navegação global, Workspace principal, temas globais e estado central sem alteração — hashes de `src/App.tsx`, `src/main.tsx`, `src/dalet/core/modoApp.ts`, `src/dalet/components/DaletShell.tsx` e `src/dalet/components/CentralWorkspace.tsx` idênticos antes e depois da etapa. Lateral verde e barra superior com imagem preservadas; transformação só dentro da Workspace. Tudo neste aparelho, sem conta/sincronização fingida.
- **Arquivos exatos desta etapa:** novos `src/dalet/minha-biblioteca/nivelMinhaBiblioteca.ts`, `src/dalet/minha-biblioteca/NivelMinhaBiblioteca.tsx` e `scripts/check-nivel-minha-biblioteca.ts` (prova nova, 28 verificações); alterados `src/dalet/minha-biblioteca/FavoritosView.tsx`, `src/dalet/minha-biblioteca/HistoricoView.tsx`, `src/dalet/minha-biblioteca/MinhaLeituraView.tsx`, `src/dalet/modules/NotasEstudoModule.tsx` (quatro telas no seletor/nível unificados; ordenação/retenção por mescla), `src/dalet/minha-biblioteca/favoritosOrganizacao.ts`, `src/dalet/minha-biblioteca/anotacoesOrganizacao.ts`, `src/dalet/minha-biblioteca/minhaLeituraPlanos.ts`, `src/dalet/minha-biblioteca/historicoUnificado.ts` (tipo de nível unificado e comentário), `scripts/check-anotacoes.ts` e `scripts/check-minha-leitura.ts` (asserções do seletor antigo atualizadas para o unificado), `package.json` (script `nivel-biblioteca` dentro do `npm run check`) e este registro. Amostra antes/depois em `~/workspace/dalet-minha-biblioteca-lote6-antes-depois.png` (folha visual desenhada, declarada na própria imagem como não sendo captura do aplicativo). Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar; sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock` nesta etapa.
- **Verificação:** `npm run check` inteiro verde na cópia (exit 0; fronteiras, todas as suítes incluindo a nova `nivel-biblioteca` com 28 verificações de preferência única nas quatro telas, migração igual/divergente/parcial/corrompida sem perda e reversível, padrão derivado do modo, persistência ao fechar/reabrir, espelho sem apagar ordenação/retenção nem chave corrompida, fiação do seletor único e ausência de toque no core/modo global; lint `tsc --noEmit` 0 erros e build Vite OK, com o aviso pré-existente de chunk grande; 1.267 linhas "ok"). Provas dos lotes 2 a 5 seguem verdes (Favoritos 31, Anotações 31, Minha leitura 43, Histórico 49).
- **Limites honestos:** tudo continua só neste aparelho, sem conta e sem sincronização — trocar de aparelho ou limpar o navegador perde a escolha (as chaves antigas também). Quem tinha níveis diferentes por tela passa a ver o mais alto nas quatro até trocar no seletor; é a regra declarada, com aviso na tela, e a troca é um toque. Sem prova no celular e na web de Genildo — toque nos botões, aviso de migração, largura estreita sem rolagem horizontal e persistência fechando e reabrindo no aparelho dele só ele prova.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `267a335` (reverter esta etapa e republicar esse estado). Nenhuma chave foi apagada: a chave unificada fica no aparelho e é ignorada pelo estado antigo, e o espelho nas chaves antigas mantém o último nível escolhido nas quatro telas; ordenação e retenção não são tocadas pela reversão.

## Minha Biblioteca profissional, lote 6 — aprovação para publicar (20 dez 2026 às 23:06 -03)

- Genildo aprovou publicar em 20 dez 2026 às 23:06 -03 o lote 6 da Minha Biblioteca (níveis Básico/Estudante/Professor unificados nas quatro telas: Favoritos, Anotações, Minha leitura e Histórico), preparado localmente às 23:02 do mesmo dia sobre a `main` publicada `267a335`, topo remoto conferido antes do envio.
- Arquivos texto desta publicação, em lotes pequenos, só os da etapa listados na seção anterior: `src/dalet/minha-biblioteca/nivelMinhaBiblioteca.ts`, `src/dalet/minha-biblioteca/NivelMinhaBiblioteca.tsx`, `src/dalet/minha-biblioteca/FavoritosView.tsx`, `src/dalet/minha-biblioteca/HistoricoView.tsx`, `src/dalet/minha-biblioteca/MinhaLeituraView.tsx`, `src/dalet/minha-biblioteca/favoritosOrganizacao.ts`, `src/dalet/minha-biblioteca/anotacoesOrganizacao.ts`, `src/dalet/minha-biblioteca/minhaLeituraPlanos.ts`, `src/dalet/minha-biblioteca/historicoUnificado.ts`, `src/dalet/modules/NotasEstudoModule.tsx`, `scripts/check-nivel-minha-biblioteca.ts`, `scripts/check-anotacoes.ts`, `scripts/check-minha-leitura.ts`, `package.json` e este registro. Sem binários, `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `267a335` (reverter esta etapa e republicar esse estado), sem apagar chaves do aparelho nem tocar em dados.
- **Limite honesto:** tudo só neste aparelho, sem conta e sem sincronização; sem prova no celular e na web de Genildo — toque no seletor, aviso de migração, largura estreita e persistência ao fechar/reabrir só ele prova.

## Minha Biblioteca profissional, lote 7 — cópia de segurança local (20 dez 2026 às 23:17 -03, LOCAL, aguardando aprovação de Genildo)

- Genildo aprovou preparar localmente, SEM publicar, em 20 dez 2026 às 23:17 -03 o lote 7 da Minha Biblioteca profissional (exportar e importar a Minha Biblioteca inteira), sobre a `main` publicada `a945abf`; plano de volta a esse estado. Sem commit, sem envio ao GitHub, sem deploy, sem SQL e sem gasto nesta etapa. Cópia de trabalho `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026), que acumula etapas já publicadas não commitadas localmente — não reenviar nem desfazer; a lista exata abaixo é só desta etapa, conferida por hash antes/depois (core `App.tsx`, `main.tsx`, `DaletShell.tsx` e `CentralWorkspace.tsx` idênticos).
- O que entrou: arquivo único de cópia de segurança local dos quatro submódulos (Favoritos, Anotações, Minha leitura e Histórico), com nível unificado e preferências relacionadas (ordenação das telas e retenção do Histórico), formato próprio com versão 1 e data de exportação, nome `dalet-minha-biblioteca-AAAA-MM-DD.json`. Lista fechada de 20 chaves atuais que já existem neste aparelho mais os 4 prefixos de notas por verbete/passagem, conferida no código dos lotes 1 a 6: base única do Caderno `dalet_caderno_v1` (pastas, etiquetas, coleções e lixeira) e legados que ela migra, favoritos/anotações/destaques/histórico/posição do Leitor, progresso+favorito+recente das leituras da Biblioteca, favoritos de comentários e ferramentas, buscas e módulos recentes, capítulos/planos/metas de Minha leitura, nível e as quatro preferências por tela. Nada de fora da Minha Biblioteca entra (tema, modo global e qualquer chave fora da lista ficam de fora na exportação e na importação). Espelho antigo do Leitor só entra sem a chave atual, gravado com o nome atual, e do monolito antigo só o campo da Minha Biblioteca — o resto não é arrastado. Parte ilegível neste aparelho fica fora da cópia e é declarada no aviso de exportação.
- Importar com conferência antes de gravar: formato, versão e forma de cada parte conferidos, resumo claro por submódulo como as telas mostram (adaptadores do lote 1, sem duplicar espelho) com a data da cópia, e escolha clara entre **Juntar sem duplicar** (mescla sem apagar: mesmo registro fica o mais recente, sem data para decidir fica o deste aparelho, progresso fica o maior com favorito de qualquer lado, capítulos unidos com a marcação mais antiga, nível e preferências daqui mandam e o arquivo completa o que falta) e **Substituir tudo** (troca os quatro submódulos pelo arquivo e apaga o que não estiver nele, inclusive espelhos antigos e os campos da Minha Biblioteca dentro do monolito antigo do Leitor, preservando o resto dele; só depois de confirmação expressa em dois toques, com aviso para exportar antes). Arquivo inválido, corrompido, de outra versão ou com dado de fora é recusado com estado honesto e nada é gravado. Gravação tudo ou nada: se o aparelho recusar no meio, volta o que estava. Depois de importar, as quatro telas, o nível e as capas da Biblioteca relêem na hora por aviso interno, sem recarregar na mão (editor de anotação aberto fecha para texto velho não sobrescrever o importado). Sem sincronização inventada: selo na tela de que é arquivo guardado pela pessoa, sem conta e sem nuvem.
- Níveis progressivos sem função fictícia: a cópia de segurança aparece nas quatro telas e em TODOS os níveis (Básico, Estudante e Professor), com a mesma função — guardar o próprio estudo não é recurso avançado; fora do Básico entra só a explicação detalhada do que entra, da regra de conflito e dos tetos. Core intocável respeitado: `App.tsx`, `main.tsx`, navegação global, Workspace principal, temas globais e estado central sem alteração; lateral verde e barra superior com imagem preservadas; transformação só dentro da Workspace.
- **Arquivos exatos desta etapa:** novos `src/dalet/minha-biblioteca/copiaSeguranca.ts` (lista fechada, exportar, conferir, resumo, mescla sem duplicar, substituir e gravação tudo ou nada), `src/dalet/minha-biblioteca/CopiaSegurancaMinhaBiblioteca.tsx` (tela nos três níveis, resumo antes de gravar, confirmação de substituir e estados honestos de erro) e `scripts/check-copia-seguranca.ts` (prova nova, 41 verificações); alterados `src/dalet/minha-biblioteca/FavoritosView.tsx`, `src/dalet/minha-biblioteca/HistoricoView.tsx`, `src/dalet/minha-biblioteca/MinhaLeituraView.tsx`, `src/dalet/modules/NotasEstudoModule.tsx` (cópia nas quatro telas e releitura ao importar), `src/dalet/minha-biblioteca/NivelMinhaBiblioteca.tsx` (nível relido ao importar), `src/dalet/modules/BibliotecaBiblicaModule.tsx` (progresso das capas relido ao importar), `package.json` (script `copia-seguranca` dentro do `npm run check`) e este registro. Amostra antes/depois em `~/workspace/amostra-lote7-copia-seguranca-minha-biblioteca-antes-depois.html` (folha visual desenhada, declarada na própria folha como não sendo captura do aplicativo). Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar; sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock` nesta etapa.
- **Verificação:** `npm run check` inteiro verde na cópia (exit 0; fronteiras, todas as suítes incluindo a nova `copia-seguranca` com 41 verificações de lista fechada sem dado de fora, ida e volta sem perda em aparelho vazio, juntar a mesma cópia sem duplicar, juntar com dado diferente sem apagar e conflito pelo mais recente, substituir apagando o que não está no arquivo inclusive espelho/monolito sem tocar o resto, espelho antigo só sem a chave atual, arquivo inválido/corrompido/outra versão/com dado de fora sem gravar nada, gravação recusada voltando o que estava, parte ilegível declarada e fiação das quatro telas; lint `tsc --noEmit` 0 erros e build Vite OK, com o aviso pré-existente de chunk grande; 1.308 linhas "ok").
- **Limites honestos:** tudo continua só neste aparelho, sem conta, sem sincronização e sem isolamento por usuário — a cópia é um arquivo que a pessoa guarda onde quiser, sem senha nem criptografia (quem tiver o arquivo lê o conteúdo; declarado pelo desenho, guardar em lugar seguro é decisão dela). Juntar mantém nível e preferências deste aparelho; substituir é o caminho para o arquivo mandar em tudo. Histórico do Leitor, buscas recentes e módulos recentes têm os tetos que já têm hoje (30, 8 e 4): ao juntar além do teto, fica o deste aparelho primeiro e o excedente do arquivo não entra. Espelho antigo do Leitor com a chave atual presente continua ignorado, como na leitura de hoje. Arquivo aceito até 25 MB declarados. Sem prova no celular e na web de Genildo — baixar o arquivo, escolher o arquivo no aparelho, confirmações, largura estreita sem rolagem horizontal e as quatro telas refletindo o importado só o aparelho dele prova.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `a945abf` (reverter esta etapa e republicar esse estado). Nenhuma chave nova foi criada e nenhuma existente é apagada pela reversão; arquivo de cópia já baixado continua no aparelho da pessoa e pode ser importado quando a função voltar. Atenção: dado que a pessoa substituir/apagar importando não volta com a reversão — é o efeito pedido e confirmado na tela, não perda silenciosa.

## Minha Biblioteca profissional, lote 7 — aprovação para publicar (20 dez 2026 às 23:21 -03)

- Genildo aprovou publicar em 20 dez 2026 às 23:21 -03 o lote 7 da Minha Biblioteca profissional (exportar e importar a Minha Biblioteca inteira — cópia de segurança local), preparado localmente às 23:17 do mesmo dia sobre a `main` publicada `a945abf`; topo remoto conferido em `a945abf` antes de qualquer envio e `npm run check` inteiro verde na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026).
- Arquivos texto desta publicação, em lotes pequenos, conferidos arquivo por arquivo contra o remoto: `src/dalet/minha-biblioteca/copiaSeguranca.ts`, `src/dalet/minha-biblioteca/CopiaSegurancaMinhaBiblioteca.tsx`, `src/dalet/minha-biblioteca/FavoritosView.tsx`, `src/dalet/minha-biblioteca/HistoricoView.tsx`, `src/dalet/minha-biblioteca/MinhaLeituraView.tsx`, `src/dalet/minha-biblioteca/NivelMinhaBiblioteca.tsx`, `src/dalet/modules/NotasEstudoModule.tsx`, `src/dalet/modules/BibliotecaBiblicaModule.tsx`, `scripts/check-copia-seguranca.ts`, `package.json` e este registro. Sem binários, `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `a945abf` (reverter esta etapa e republicar esse estado), sem tocar em dados nem funções. Nenhuma chave nova foi criada; arquivo de cópia já baixado continua no aparelho da pessoa.
- **Limite honesto:** tudo neste aparelho, sem conta e sem sincronização; publicação verificada por código/HTTP e deploy; sem prova no celular e na web de Genildo.

## Minha Biblioteca em revista digital — visual das quatro páginas (20 dez 2026 às 23:44 -03, LOCAL, aguardando aprovação de Genildo)

- Genildo pediu preparar localmente, SEM publicar, em 20 dez 2026 às 23:44 -03 o visual da Minha Biblioteca no modelo da imagem de referência dele (inicial no padrão gráfico das Genealogias): estilo revista digital com todas as funcionalidades que já temos, só visual, nas quatro páginas Favoritos, Anotações, Minha leitura e Histórico dentro da Workspace, sobre a `main` publicada `1c0cd61`; plano de volta a esse estado. Sem commit, sem envio ao GitHub, sem deploy, sem SQL e sem gasto nesta etapa. Cópia de trabalho `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026), que acumula etapas já publicadas não commitadas localmente — não reenviar nem desfazer; a lista exata abaixo é só desta etapa.
- O que entrou, só visual: barra escura arredondada de sumário (degradê verde-escuro `#2c4423`→`#1c2a17`, raio total, sombra, rótulo "Sumário" em serifada dourada; em Favoritos/Minha leitura/Histórico a barra são as abas reais da Biblioteca, com a ativa em dourado claro `#e8c476` e texto escuro, na ordem visual do topo sem mudar a ordem do documento; em Anotações a barra traz o selo que a página já mostrava, "MINHA BIBLIOTECA · MODO SIMPLES/ESTUDO"), filete editorial, selo "Minha Biblioteca" em caixa-alta espaçada dourada, manchete serifada centrada com o título atual de cada página (`clamp(2,35rem, 6vw, 3,9rem)`, quebra palavra longa no celular), faixa de imagem da casa de cada assunto (104–168px, cantos de 20px) e subtítulos existentes centrados em Anotações. Busca em pílula branca com círculo verde de lupa desenhado no próprio campo (a busca segue ao digitar, sem botão novo; no Caderno o botão real de limpar cai sobre o círculo e continua funcionando); demais campos em pílula e área de texto com cantos de 16px. Cartões claros que as quatro páginas já têm ganham cantos de 20px e sombra suave, títulos de seção/cartão em serifada editorial (título do favorito, do registro do Histórico e da posição de Minha leitura incluídos). CSS isolado sob `.dalet-mb-revista`; cartões e manchete usam as variáveis do tema, então claro, linho, escuro, preto e painéis coloridos seguem legíveis — barra do sumário e pílula de busca são fixas como na referência.
- Imagens só as já existentes, uma por página, sem motivo duplicado entre as quatro e sem binário novo: Favoritos `inicio-retome-favoritos-v4.webp`, Anotações `inicio-retome-anotacoes-v4.webp`, Minha leitura `inicio-retome-biblia-v4.webp`, Histórico `inicio-retome-marcacoes-v4.webp` — as mesmas que a tela inicial já usa para esses assuntos no "Retome", decorativas (`alt=""`) e com queda honesta se falharem. Nenhum texto inventado como conteúdo: títulos, selos, subtítulos e contagens são os que as páginas já mostravam; o único rótulo novo é "Sumário", do modelo da referência. Cartão de dado da pessoa não ganha foto de estoque — a imagem entra na faixa do cabeçalho e, em Minha leitura, nas capas que já existiam.
- Nenhuma função, destino, dado, nível ou persistência mudou: abas, buscas ao digitar, filtros, ordenação, seleção, nível unificado, cópia de segurança, editor do Caderno (o cabeçalho some ao editar, como antes; campos e cartões do editor seguem o mesmo desenho) e destinos continuam os mesmos. Ler, Livros da Bíblia e Comentários da Biblioteca ficam exatamente como estavam — a revista vale só nas três abas da Minha Biblioteca e em Anotações. Core intocável respeitado: `App.tsx`, `main.tsx`, navegação global, Workspace principal, temas globais e estado central sem alteração — hashes de `src/App.tsx`, `src/main.tsx`, `src/dalet/components/DaletShell.tsx`, `src/dalet/components/CentralWorkspace.tsx` e `src/styles/dalet-casca.css` idênticos antes e depois da etapa. Lateral verde e barra superior atuais preservadas (a lateral clara da imagem de referência não foi copiada); transformação só dentro da Workspace.
- **Arquivos exatos desta etapa:** novos `src/dalet/minha-biblioteca/minha-biblioteca-revista.css` (desenho isolado da revista), `src/dalet/minha-biblioteca/MinhaBibliotecaRevista.tsx` (filete, selo, manchete e faixa de imagem compartilhados) e `scripts/check-minha-biblioteca-revista.ts` (prova nova, 28 verificações); alterados `src/dalet/modules/BibliotecaBiblicaModule.tsx` (revista condicional nas três abas, sumário com as abas reais, cabeçalho editorial; Ler/Livros intactos), `src/dalet/modules/NotasEstudoModule.tsx` (barra de sumário com o selo existente, manchete e subtítulos centrados), `src/dalet/minha-biblioteca/FavoritosView.tsx`, `src/dalet/minha-biblioteca/HistoricoView.tsx` e `src/dalet/minha-biblioteca/MinhaLeituraView.tsx` (escopo da revista e título de cartão serifado, uma linha cada), `package.json` (script `minha-biblioteca-revista` dentro do `npm run check`) e este registro. Amostra antes/depois das quatro páginas em `~/workspace/amostra-minha-biblioteca-revista-antes-depois.html` (folha visual desenhada, declarada na própria folha como não sendo captura do aplicativo; valores copiados do código e imagens reais da casa). Os demais arquivos alterados na cópia são de etapas já publicadas, não reenviar; sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock` nesta etapa.
- **Verificação:** `npm run check` inteiro verde na cópia (exit 0; fronteiras, todas as suítes incluindo a nova `minha-biblioteca-revista` com 28 verificações de desenho da referência, isolamento total do CSS sob o escopo, ligação só nas quatro páginas, imagens distintas já existentes, buscas/nível/cópia/destinos preservados e core/casca sem a revista; lint `tsc --noEmit` 0 erros e build Vite OK, com o aviso pré-existente de chunk grande; 1.336 linhas "ok"). Provas dos lotes 1 a 7 seguem verdes dentro do check inteiro.
- **Limites honestos:** visual conferido por código e folha desenhada, sem captura do aplicativo rodando e sem prova no celular e na web de Genildo — largura estreita, rolagem das abas dentro da barra escura, manchete longa, busca em pílula com o círculo verde, botão de limpar do Caderno sobre o círculo e temas escuro/preto/coloridos só o aparelho dele prova. A faixa de imagem empurra o conteúdo um pouco para baixo no celular (104px na largura estreita); se ele preferir sem faixa ou menor, é ajuste de uma linha. Tudo continua só neste aparelho, sem conta e sem sincronização.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `1c0cd61` (reverter esta etapa e republicar esse estado), sem tocar em dados, funções, nível ou preferências — nenhuma chave nova foi criada e nenhuma existente é lida ou gravada pelo visual.

## Minha Biblioteca em revista digital — aprovação para publicar (20 dez 2026 às 23:48 -03)

- Genildo aprovou publicar em 20 dez 2026 às 23:48 -03 a Minha Biblioteca em revista digital preparada localmente no mesmo dia às 23:44 -03: visual das quatro páginas Favoritos, Anotações, Minha leitura e Histórico dentro da Workspace, só visual, com todas as funcionalidades que já temos, sobre a `main` publicada `1c0cd61`. Nesta etapa de publicação, nenhuma mudança de função ou visual além do já preparado.
- Topo remoto da `main` conferido em `1c0cd61` antes do envio e `npm run check` inteiro verde na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026).
- Arquivos texto desta publicação, em lotes pequenos: `src/dalet/minha-biblioteca/minha-biblioteca-revista.css` (novo), `src/dalet/minha-biblioteca/MinhaBibliotecaRevista.tsx` (novo), `src/dalet/minha-biblioteca/FavoritosView.tsx`, `src/dalet/minha-biblioteca/HistoricoView.tsx`, `src/dalet/minha-biblioteca/MinhaLeituraView.tsx`, `src/dalet/modules/BibliotecaBiblicaModule.tsx`, `src/dalet/modules/NotasEstudoModule.tsx`, `scripts/check-minha-biblioteca-revista.ts` (novo), `package.json` e este registro. Sem binários, `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `1c0cd61` (reverter esta etapa e republicar esse estado), sem tocar em dados, funções, nível ou preferências — nenhuma chave nova foi criada e nenhuma existente é lida ou gravada pelo visual.
- **Limite honesto:** publicação verificada por código/HTTP e deploy; visual conferido por código e folha desenhada, sem captura do aplicativo rodando e sem prova no celular e na web de Genildo. Tudo continua só neste aparelho, sem conta e sem sincronização.

## Biblioteca em revista digital — Ler, Livros da Bíblia e Comentários (21 dez 2026 às 00:08 -03, LOCAL aguardando aprovação)

- Genildo pediu em 21 dez 2026 às 00:08 -03, com print da aba Ler, o mesmo modelo de página em revista digital da Minha Biblioteca (publicado em `1ba1ea2`) para o módulo Biblioteca, com imagem nova da estante seguindo os modelos de imagens da aplicação. Preparado LOCALMENTE na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026), aguardando aprovação — nada enviado, sem commit, deploy, SQL ou gasto. Publicado segue `1ba1ea2`.
- **Mesmo modelo, só visual:** barra escura arredondada de sumário com as abas reais, filete, selo em caixa-alta, manchete serifada centrada, busca em pílula branca com círculo verde e cartões claros de cantos generosos nas abas Ler e Livros da Bíblia, na página Comentários e, por herança do escopo, em coleção, ficha e leitura abertas a partir do Ler. CSS novo isolado sob `.dalet-bib-revista` (`src/dalet/biblioteca/biblioteca-revista.css`) complementando o `.dalet-mb-revista` já publicado, sem duplicar o modelo. As quatro páginas da Minha Biblioteca (Favoritos, Anotações, Minha leitura, Histórico) não foram tocadas além da imagem do cabeçalho compartilhado virar opcional, sem mudar o que elas mostram. Lateral verde-oliva, barra superior com paisagem/sol e core (`App.tsx`, `main.tsx`, navegação global, Workspace, temas, estado central) intocados; micronúcleo de comentários sem edição, só cabeçalho e CSS em volta no módulo adaptador.
- **Estante nova:** pintura clássica sóbria gerada para esta etapa (`biblioteca-estante-globo-mapa-v1.webp`, 1600 × 761, 96 KB) — estante de madeira com livros antigos, globo terrestre de latão e mapa antigo de pergaminho sobre a mesa, sem texto legível nas lombadas nem no mapa, conferida visualmente no arquivo. Ela compõe o bloco da estante como capa, com título sobre véu escuro à esquerda e globo/mapa visíveis à direita; as seis lombadas coloridas reais continuam logo abaixo, com nome, contagens reais, foco visível e os mesmos destinos de abrir cada prateleira — sem botão decorativo nem destino novo. No celular estreito as lombadas seguem `flex-1 min-w-0` e as contagens quebram de linha, sem rolagem horizontal da página; o sumário rola por dentro da própria barra, como na Minha Biblioteca. Faixas de cabeçalho distintas por assunto, sem duplicar motivo das vizinhas: Livros da Bíblia com a Bíblia aberta e lamparina já existente da casa (`inicio-hoje-biblia-v4.webp`), Comentários com pergaminho e lupa já existente (`inicio-hoje-pesquisa-v4.webp`) e Ler sem faixa no cabeçalho, porque a imagem do assunto é a própria estante.
- **Funções intactas:** buscas, filtros de tempo/favoritos/começados, destaque, continuar lendo, prateleiras, grade dos 66 livros, seletor de capítulos, pesquisa e categorias dos comentários, destinos, nível, cópia de segurança e persistência exatamente como estavam; nenhuma chave nova criada, lida ou gravada pelo visual.
- **Prova:** `npm run check` inteiro verde na cópia, com prova nova só visual `scripts/check-biblioteca-revista.ts` (31 verificações: isolamento do CSS, ligação nas páginas, imagem nova leve e distinta, lombadas nos mesmos destinos, buscas/filtros/destinos preservados, core/casca/micronúcleo sem a revista) ligada ao `check` em `package.json`; prova anterior da Minha Biblioteca atualizada em duas afirmações que diziam que Ler/Livros ficavam no visual antigo (28 verificações, sem afrouxar as proteções das quatro páginas). Amostra antes/depois em folha visual declarada não captura: `~/workspace/amostra-biblioteca-revista-antes-depois.html` (fora do repositório, não entra na publicação).
- **Arquivos exatos desta etapa:** `src/assets/images/biblioteca-estante-globo-mapa-v1.webp` (novo, binário), `src/dalet/biblioteca/biblioteca-revista.css` (novo), `src/dalet/biblioteca/BibliotecaHero.tsx`, `src/dalet/modules/BibliotecaBiblicaModule.tsx`, `src/dalet/modules/BibliotecaComentariosModule.tsx`, `src/dalet/minha-biblioteca/MinhaBibliotecaRevista.tsx`, `scripts/check-biblioteca-revista.ts` (novo), `scripts/check-minha-biblioteca-revista.ts`, `package.json` e este registro. Sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`. A cópia acumula etapas já publicadas não commitadas localmente — não reenviar nem desfazer; a lista acima é só desta etapa.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `1ba1ea2` (reverter esta etapa e republicar esse estado), sem tocar em dados, funções, nível ou preferências.
- **Limite honesto:** visual conferido por código, folha desenhada e imagem aberta no arquivo; sem captura do aplicativo rodando e sem prova no celular e na web de Genildo. Publicar é etapa separada, só com aprovação dele.

## Biblioteca em revista digital — correção da estante: livros clicáveis dentro da imagem (21 dez 2026 às 00:21 -03, LOCAL aguardando aprovação)

- Genildo corrigiu em 21 dez 2026 às 00:21 -03 a amostra da etapa local anterior: ele pediu imagem com os livros numa estante no modelo de imagem da aplicação e os livros clicáveis dentro da própria imagem; a amostra mostrou a imagem, mas os livros clicáveis (lombadas coloridas) ficaram fora dela, abaixo da capa. Correção preparada LOCALMENTE na mesma cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026), aguardando aprovação — nada enviado, sem commit, deploy, SQL ou gasto. Publicado segue `1ba1ea2`; plano de volta a esse estado.
- **Imagem nova:** a pintura anterior (`biblioteca-estante-globo-mapa-v1.webp`) não tinha grupos de livros distintos suficientes para as seis prateleiras, então saiu e entrou `biblioteca-estante-livros-clicaveis-v2.webp` (1440 × 900, proporção 8:5, 137 KB) — pintura clássica sóbria da casa, estante frontal com seis grupos de livros bem distintos em grade 3 × 2 (vermelho, dourado, oliva; roxo, verde-azulado, marrom), globo de latão e mapa antigo com pergaminhos na mesa, sem texto legível, conferida visualmente abrindo o arquivo final.
- **Livros clicáveis dentro da imagem:** cada grupo pintado é uma área clicável sobre os próprios livros, em coordenadas proporcionais (%) medidas sobre a imagem, com o contêiner mantendo a proporção 8:5 sem corte para a área cair sempre no mesmo grupo em qualquer tela. Ordem e destinos exatamente os de antes (`onAbrirColecao`): Clássicos da fé, Sermões de Spurgeon, Notas de Mackintosh, Personagens da Bíblia, Povos e mundos, Conheça cada livro. Cada área tem nome acessível com a contagem real, rótulo visível discreto sobre o grupo, foco visível dourado e indicação discreta ao passar o mouse ou tocar; sem botão decorativo. As seis lombadas coloridas fora da imagem saíram; abaixo da imagem fica só a linha de contagens como legenda, sem função duplicada. Título e instrução ("Toque nos livros da estante para abrir a prateleira.") ficam acima da imagem, sem cobrir livro nenhum. No celular estreito cada grupo ocupa um terço da largura (alvo tocável largo), sem rolagem horizontal.
- **Resto intacto:** visual revista digital das abas Ler, Livros da Bíblia e Comentários, buscas, filtros, destinos, nível, cópia de segurança e persistência como estavam; core, lateral verde-oliva e barra superior preservados; nenhuma chave nova criada, lida ou gravada.
- **Prova:** `npm run check` inteiro verde na cópia, com a prova `scripts/check-biblioteca-revista.ts` atualizada (36 verificações: seis áreas proporcionais dentro da imagem sem sobrepor em grade 3 × 2, botões dentro do contêiner da imagem, mesmos destinos, nome acessível e rótulo visível, sem lombada fora da imagem, imagem antiga removida, isolamento do CSS, buscas/filtros/destinos preservados, core/casca/micronúcleo sem a revista). Amostra corrigida com as áreas marcadas em folha visual declarada não captura: `~/workspace/amostra-biblioteca-estante-livros-clicaveis.html` (fora do repositório, não entra na publicação; no aplicativo o tracejado e o número da amostra não aparecem).
- **Arquivos exatos da etapa local da Biblioteca em revista digital, já com esta correção:** `src/assets/images/biblioteca-estante-livros-clicaveis-v2.webp` (novo, binário), `src/dalet/biblioteca/biblioteca-revista.css` (novo), `src/dalet/biblioteca/BibliotecaHero.tsx`, `src/dalet/modules/BibliotecaBiblicaModule.tsx`, `src/dalet/modules/BibliotecaComentariosModule.tsx`, `src/dalet/minha-biblioteca/MinhaBibliotecaRevista.tsx`, `scripts/check-biblioteca-revista.ts` (novo), `scripts/check-minha-biblioteca-revista.ts`, `package.json` e este registro. A imagem `biblioteca-estante-globo-mapa-v1.webp` da amostra anterior foi removida localmente e não entra. Sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`. A cópia acumula etapas já publicadas não commitadas localmente — não reenviar nem desfazer; a lista acima é só desta etapa.
- **Limite honesto:** visual conferido por código, folha desenhada e imagem aberta no arquivo; sem captura do aplicativo rodando e sem prova no celular e na web de Genildo — toque em cada grupo, rótulo no celular estreito e realce ao tocar só o aparelho dele prova. Publicar é etapa separada, só com aprovação dele.

## Biblioteca em revista digital — correção da estante pela foto de referência (21 dez 2026 às 00:34 -03, LOCAL aguardando aprovação)

- Genildo corrigiu de novo em 21 dez 2026 às 00:34 -03, mandando a foto de referência: a foto é essa — fazer exatamente essa imagem no modelo de imagem da aplicação e colocar na estante, com os seis livros da nossa biblioteca clicáveis dentro da imagem, com os respectivos nomes. Textos mantidos: "Sua estante · 184 leituras" (contagem real calculada pelo aplicativo, não número fingido), "Escolha um livro e comece a ler" e "Toque numa lombada para abrir a prateleira."
- **Imagem nova:** `src/assets/images/biblioteca-estante-referencia-seis-livros-v3.webp` (1280 × 800, proporção 8:5, 185 KB) — a cena da foto dele refeita no modelo de imagem da aplicação: biblioteca clássica, janela arqueada com cidade antiga, mesa com mapa antigo, globo, cadeira de couro e estante de madeira. Em vez dos doze livros da referência, a estante traz seis livros grandes (2 colunas × 3 fileiras), cada um com ícone dourado e nome legível na própria capa, conferidos um a um abrindo o arquivo final, todos escritos certos sem compor rótulo por cima: Clássicos da fé (livro aberto, vinho), Sermões de Spurgeon (púlpito, verde), Notas de Mackintosh (caderno e lápis, marrom-dourado), Personagens da Bíblia (pessoas, roxo), Povos e mundos (mapa com marcador, azul), Conheça cada livro (pergaminho, verde-oliva). A imagem anterior `biblioteca-estante-livros-clicaveis-v2.webp` saiu localmente e não entra; nada antigo por baixo do novo.
- **Livros clicáveis dentro da imagem:** cada livro é uma área clicável sobre a própria capa, em coordenadas proporcionais (%) medidas sobre a imagem, contêiner 8:5 sem corte (largura máxima 1080px) para a área cair sempre no mesmo livro em qualquer tela. Ordem e destinos exatamente os de antes (`onAbrirColecao`): Clássicos da fé, Sermões de Spurgeon, Notas de Mackintosh, Personagens da Bíblia, Povos e mundos, Conheça cada livro. Cada área tem nome acessível com a contagem real, foco visível dourado e indicação discreta ao passar o mouse ou tocar; o rótulo em pílula sobre o livro saiu, porque o nome já está na capa — sem duplicar. Título e instrução ficam acima da imagem; abaixo, só a linha de contagens como legenda. No celular estreito cada livro ocupa cerca de um sexto da largura e um quarto da altura da imagem (alvo tocável), sem rolagem horizontal.
- **Resto intacto:** visual revista digital das abas Ler, Livros da Bíblia e Comentários, buscas, filtros, destinos, nível, cópia de segurança e persistência como estavam; core (`App.tsx`, `main.tsx`, navegação global, Workspace principal, temas, estado central), lateral verde-oliva e barra superior preservados.
- **Prova:** `npm run check` inteiro verde na cópia, com `scripts/check-biblioteca-revista.ts` atualizada (36 verificações: seis áreas proporcionais dentro da imagem sem sobrepor em grade 2 × 3 sobre os livros, botões dentro do contêiner da imagem, mesmos destinos, nome acessível e contagem real, sem rótulo repetido sobre a capa, imagens antigas da estante removidas, isolamento do CSS, buscas/filtros/destinos preservados, core/casca/micronúcleo sem a revista). Amostra corrigida com as áreas marcadas em folha visual declarada não captura: `~/workspace/amostra-biblioteca-estante-referencia-seis-livros.html` (fora do repositório, não entra na publicação; no aplicativo o tracejado e o número da amostra não aparecem).
- **Arquivos exatos da etapa local da Biblioteca em revista digital, já com esta correção:** `src/assets/images/biblioteca-estante-referencia-seis-livros-v3.webp` (novo, binário), `src/dalet/biblioteca/biblioteca-revista.css` (novo), `src/dalet/biblioteca/BibliotecaHero.tsx`, `src/dalet/modules/BibliotecaBiblicaModule.tsx`, `src/dalet/modules/BibliotecaComentariosModule.tsx`, `src/dalet/minha-biblioteca/MinhaBibliotecaRevista.tsx`, `scripts/check-biblioteca-revista.ts` (novo), `scripts/check-minha-biblioteca-revista.ts`, `package.json` e este registro. As imagens `biblioteca-estante-globo-mapa-v1.webp` e `biblioteca-estante-livros-clicaveis-v2.webp` das amostras anteriores foram removidas localmente e não entram. Sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`. A cópia acumula etapas já publicadas não commitadas localmente — não reenviar nem desfazer; a lista acima é só desta etapa.
- **Limite honesto:** visual conferido por código, folha desenhada e imagem aberta no arquivo, nomes conferidos um a um; sem captura do aplicativo rodando e sem prova no celular e na web de Genildo — no celular estreito os nomes nas capas ficam pequenos (a cena inteira cabe sem rolagem horizontal; a legenda abaixo traz nomes e contagens legíveis), e toque em cada livro e realce ao tocar só o aparelho dele prova. Publicar é etapa separada, só com aprovação dele. Sem commit, envio, deploy, SQL ou gasto nesta etapa.

## Biblioteca em revista digital — movimento lento da estante (21 dez 2026 às 00:38 -03, LOCAL aguardando aprovação)

- Pedido de Genildo: o globo da imagem da estante girando lentamente e as árvores em movimento lento. Preparado localmente sobre a etapa da Biblioteca em revista digital ainda não publicada, sem commit, envio, deploy, SQL ou gasto; publicado segue `1ba1ea2`, plano de volta a esse estado.
- Honestidade técnica: a imagem é estática. O globo gira por canvas leve sobre a esfera (uma volta em 60 segundos, cerca de 30 quadros/s, resolução limitada), com textura amostrada da própria imagem; a foto só mostra a frente, então o verso é a frente espelhada, sem mapa novo inventado. As árvores e plantas balançam por camadas recortadas da própria imagem (máscaras sobre janela e plantas penduradas), amplitude mínima para não deformar janela, mesa, livros nem nomes. Áreas clicáveis dos seis livros intactas por cima, mesmos destinos.
- Pausa fora da tela e com a aba escondida, respeito à redução de movimento do aparelho e botão “Pausar/Retomar movimento” com a escolha guardada neste aparelho (`dalet-biblioteca-estante-movimento-v1`). Se a textura não carregar, fica a imagem estática de sempre.
- Arquivos desta correção, somados aos da etapa da Biblioteca em revista digital: `src/assets/images/biblioteca-estante-globo-textura-v1.webp` (novo, binário leve), `src/dalet/biblioteca/BibliotecaHero.tsx`, `src/dalet/biblioteca/biblioteca-revista.css`, `scripts/check-biblioteca-revista.ts` e este registro. Amostra animada fora do repositório: `~/workspace/amostra-biblioteca-estante-movimento.html` (folha desenhada, não captura do aplicativo).
- Limite honesto: conferido por código, quadros de prova do giro e amostra animada; sem captura do aplicativo rodando e sem prova no celular e na web de Genildo — leveza no aparelho dele, toque nos livros com o movimento ligado e o balanço das árvores só o olho dele prova. Publicar é etapa separada, só com aprovação dele.

## Biblioteca em revista digital — imagem da estante refeita, globo redondo (21 dez 2026 às 00:47 -03, LOCAL aguardando aprovação)

- Genildo reprovou a etapa local anterior: o globo ficou com imagem amassada; pediu refazer a imagem toda nos padrões de imagem da aplicação e no modelo de página eletrônica dos outros módulos. Causa achada: o canvas do giro estava em elipse 202 × 160 sobre a esfera, achatando o globo na vertical. Correção preparada LOCALMENTE na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026), aguardando aprovação — nada enviado, sem commit, deploy, SQL ou gasto. Publicado segue `1ba1ea2`; plano de volta a esse estado.
- **Imagem inteira nova:** `src/assets/images/biblioteca-estante-referencia-seis-livros-v4.webp` (1440 × 900, proporção 8:5, 169 KB) — a cena da referência dele refeita no padrão da casa, pintura clássica sóbria de cores contidas, sem o dourado saturado da anterior: biblioteca clássica, janela arqueada com árvores e cidade antiga, mesa com mapa antigo, globo perfeitamente redondo (esfera medida no arquivo: 200 × 200 em 1600 × 1000), cadeira de couro e estante com os seis livros grandes clicáveis dentro da imagem, nomes certos na própria capa conferidos um a um abrindo o arquivo final, sem rótulo composto por cima: Clássicos da fé, Sermões de Spurgeon, Notas de Mackintosh, Personagens da Bíblia, Povos e mundos, Conheça cada livro. Áreas clicáveis remedidas sobre a imagem nova, mesmos destinos de sempre; textos da estante mantidos (“Sua estante · contagem real”, “Escolha um livro e comece a ler”, “Toque numa lombada para abrir a prateleira.”) e resto da revista digital intacto, core/lateral verde/barra superior preservados. A imagem anterior `biblioteca-estante-referencia-seis-livros-v3.webp` saiu localmente e não entra; nada antigo por baixo do novo.
- **Movimento sem amassar:** canvas do globo agora em círculo 1:1 sobre a esfera medida (left 29,9%, top 39,5%, largura 12,5%), giro lento de uma volta em 60 segundos. A textura antiga amostrada e espelhada da frente deformava no quarto de volta (quadros de prova mostraram o espalhamento), então entrou `src/assets/images/biblioteca-estante-globo-textura-v2.webp` (720 × 360, 26 KB), textura de mapa-múndi antigo gerada no mesmo estilo sóbrio, com a África de frente no início como na imagem; quadros de prova do giro inteiro conferidos redondos e naturais. Árvores e plantas seguem balançando por camadas recortadas da própria imagem, máscaras reposicionadas na imagem nova. Pausa fora da tela/aba escondida, redução de movimento e botão pausar/retomar com escolha guardada seguem como estavam; sem textura, fica a imagem estática. A textura `biblioteca-estante-globo-textura-v1.webp` saiu localmente e não entra.
- **Arquivos exatos desta correção, somados aos da etapa da Biblioteca em revista digital:** `src/assets/images/biblioteca-estante-referencia-seis-livros-v4.webp` e `src/assets/images/biblioteca-estante-globo-textura-v2.webp` (novos, binários), `src/dalet/biblioteca/BibliotecaHero.tsx`, `src/dalet/biblioteca/biblioteca-revista.css`, `scripts/check-biblioteca-revista.ts` e este registro; a lista completa da etapa segue a das correções anteriores, trocando a imagem v3 e a textura v1 pelas novas. Amostra corrigida animada, folha visual declarada não captura, fora do repositório: `~/workspace/amostra-biblioteca-estante-globo-redondo.html` (tracejado e números só na amostra). Sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`. A cópia acumula etapas já publicadas não commitadas localmente — não reenviar nem desfazer.
- **Limite honesto:** imagem final aberta e conferida no arquivo, nomes um a um, globo redondo medido e quadros de prova do giro; sem captura do aplicativo rodando e sem prova no celular e na web de Genildo — toque nos livros, leveza do movimento e balanço das árvores no aparelho dele só o olho dele prova. Publicar é etapa separada, só com aprovação dele.

## Biblioteca em revista digital — estante na largura dos outros banners, mais larga e mais baixa (21 dez 2026 às 00:54 -03, LOCAL aguardando aprovação)

- Genildo pediu em 21 dez 2026 às 00:54 -03 ajustar a imagem da estante da Biblioteca: mesma largura dos outros banners da aplicação, criar o restante da imagem do lado direito, diminuir a altura e alargar mais, sem perder qualidade. Correção preparada LOCALMENTE na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026), aguardando aprovação — nada enviado, sem commit, deploy, SQL ou gasto. Publicado segue `1ba1ea2`; plano de volta a esse estado.
- **Medida dos outros banners:** a faixa de imagem das revistas (`.mb-imagem`) ocupa 100% da largura do conteúdo (altura `clamp(104px, 18vw, 168px)`), a capa da inicial ocupa a largura inteira do bloco e os cartões das revistas são `w-full` em 16/10, dentro do contêiner de até 1440px. A estante era a exceção: imagem 1440 × 900 (8:5) presa a `max-w-[1080px]` com respiro lateral de 12/24px — mais estreita e mais alta que os vizinhos.
- **Imagem larga nova:** `src/assets/images/biblioteca-estante-larga-seis-livros-v5.webp` (1920 × 913, proporção 2,10 contra 8:5 de antes, 295 KB) — a mesma cena estendida para a direita com a continuação natural da estante de madeira, no padrão da casa: janela arqueada com árvores e cidade antiga, mesa com mapa antigo, globo perfeitamente redondo (esfera medida no arquivo: cerca de 205px de diâmetro), cadeira de couro e os seis livros espalhados em 3 colunas × 2 fileiras na parte estendida, nomes certos na própria capa conferidos um a um abrindo o arquivo final, sem esticar nem amassar globo, livros ou nomes e sem rótulo composto por cima: Clássicos da fé, Sermões de Spurgeon, Notas de Mackintosh, Personagens da Bíblia, Povos e mundos, Conheça cada livro. A imagem anterior `biblioteca-estante-referencia-seis-livros-v4.webp` saiu localmente e não entra; nada antigo por baixo do novo.
- **Largura e altura no código:** contêiner sem teto de largura e sem respiro lateral, `w-full` de ponta a ponta do bloco como os outros banners, proporção fixa 1920/913 sem corte. Na prática, num bloco de 1280px a imagem sai de 1080 × 675 para 1280 × 609 (mais larga e mais baixa); no celular de 360px, de cerca de 336 × 210 para 360 × 171, sem rolagem horizontal, e cada livro segue alvo tocável (cerca de um sexto da largura e um terço da altura da imagem). Áreas clicáveis remedidas sobre a imagem nova em grade 3 × 2, mesmos destinos de sempre; textos mantidos ("Sua estante · contagem real", "Escolha um livro e comece a ler", "Toque numa lombada para abrir a prateleira.") e resto da revista digital intacto, core/lateral verde/barra superior preservados.
- **Movimento sem deformar:** canvas do globo em círculo 1:1 sobre a esfera medida na imagem larga (left 23,2%, top 38,9%, largura 10,7%), giro lento de uma volta em 60 segundos com a mesma textura v2; árvores da janela e plantas penduradas (inclusive a trepadeira da direita, na parte estendida) balançando por camadas recortadas da própria imagem, máscaras reposicionadas. Pausa fora da tela/aba escondida, redução de movimento e botão pausar/retomar com escolha guardada seguem como estavam; sem textura, fica a imagem estática.
- **Prova:** `npm run check` inteiro verde na cópia (exit 0, 1.380 linhas "ok", build Vite OK com o aviso pré-existente de chunk grande), com `scripts/check-biblioteca-revista.ts` atualizada (44 verificações: seis áreas proporcionais sem sobrepor em grade 3 × 2, imagem na largura dos outros banners sem teto de 1080px, botões dentro do contêiner, mesmos destinos, nome acessível e contagem real, imagens antigas removidas, globo 1:1 nas novas coordenadas, isolamento do CSS, buscas/filtros/destinos preservados, core/casca/micronúcleo sem a revista). Amostra corrigida animada, folha visual declarada não captura, fora do repositório: `~/workspace/amostra-biblioteca-estante-larga.html` (tracejado e números só na amostra; inclui a mesma imagem em largura de celular de 360px).
- **Arquivos exatos desta correção, somados aos da etapa da Biblioteca em revista digital:** `src/assets/images/biblioteca-estante-larga-seis-livros-v5.webp` (novo, binário), `src/dalet/biblioteca/BibliotecaHero.tsx`, `src/dalet/biblioteca/biblioteca-revista.css`, `scripts/check-biblioteca-revista.ts` e este registro; a lista completa da etapa segue a das correções anteriores, trocando a imagem v4 pela v5 larga. Sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`. A cópia acumula etapas já publicadas não commitadas localmente — não reenviar nem desfazer.
- **Limite honesto:** imagem final aberta e conferida no arquivo, nomes um a um, globo redondo medido e áreas remedidas; sem captura do aplicativo rodando e sem prova no celular e na web de Genildo — no celular estreito os nomes nas capas ficam pequenos (a cena inteira cabe sem rolagem horizontal; a legenda abaixo traz nomes e contagens legíveis), e toque nos livros, leveza do movimento e balanço das árvores no aparelho dele só o olho dele prova. Publicar é etapa separada, só com aprovação dele.

## Biblioteca em revista digital — chama da lamparina e vegetação da janela em movimento (21 dez 2026 às 00:58 -03, LOCAL aguardando aprovação)

- Pedido de Genildo em 21 dez 2026 às 00:58 -03: dar movimento também à chama acesa da lamparina na parede e à vegetação lá fora da janela da estante larga. Preparado localmente sobre a etapa da Biblioteca em revista digital ainda não publicada (imagem `biblioteca-estante-larga-seis-livros-v5.webp`, 1920 × 913), na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026), sem commit, envio, deploy, SQL ou gasto. `main` publicada segue em `1ba1ea2`.
- **Chama da lamparina:** camadas leves de CSS sobre o vidro da lamparina (chama pintada medida no arquivo, centro em cerca de 31,8% × 19,2%; caixa em left 30,5%, top 13,2%, largura 2,6%), abaixo das áreas clicáveis dos seis livros: chama em gota com gradiente quente tremulando devagar e natural (ciclo irregular de 2,9s, inclinação e escala mínimas, origem na base), núcleo mais claro acompanhando com atraso e luz quente em volta variando pouco (3,8s), sem piscar forte, tudo em `mix-blend-mode: screen` sobre a chama já pintada. Parada, fica só um brilho suave sobre a pintura.
- **Vegetação lá fora:** máscaras recortadas da própria imagem ampliadas para a copa da árvore à esquerda, a folhagem do meio e os arbustos embaixo da janela, sem tocar na cidade ao fundo, no caixilho nem no vidro; balanço lento de 11s com amplitude mínima (0,18% e 0,16°), origem na base da janela. Plantas penduradas e globo redondo girando devagar seguem como estavam; livros, nomes, destinos e áreas clicáveis intactos.
- **Pausa valendo para tudo:** fora da tela, o observador agora pausa também as animações de CSS (vegetação, plantas e chama, via classe `bib-estante-fora-tela` e `animation-play-state: paused`), além do canvas do globo; aba escondida, redução de movimento do aparelho e botão pausar/retomar com escolha guardada valem para globo, vegetação, plantas e chama.
- **Prova:** `scripts/check-biblioteca-revista.ts` atualizada (46 verificações, incluindo chama/luz, pausa fora da tela para tudo e redução de movimento com a chama; a prova de isolamento aceita percentuais de `@keyframes`) e `npm run check` inteiro verde na cópia. Amostra animada corrigida, folha visual declarada não captura, fora do repositório: `~/workspace/amostra-biblioteca-estante-larga.html` (mesmo CSS do código, tracejado e números só na amostra, inclui a mesma imagem em largura de celular de 360px com chama e vegetação).
- **Arquivos exatos desta correção, somados aos da etapa da Biblioteca em revista digital:** `src/dalet/biblioteca/BibliotecaHero.tsx`, `src/dalet/biblioteca/biblioteca-revista.css`, `scripts/check-biblioteca-revista.ts` e este registro. Nenhuma imagem nova. Sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`. A cópia acumula etapas já publicadas não commitadas localmente — não reenviar nem desfazer.
- **Limite honesto:** conferido por código, prova automática e amostra animada com o mesmo CSS; sem captura do aplicativo rodando e sem prova no celular e na web de Genildo — naturalidade da chama, balanço da vegetação e leveza no aparelho dele só o olho dele prova. Publicar é etapa separada, só com aprovação dele.

## Biblioteca em revista digital — aprovação para publicar (21 dez 2026 à 01:02 -03)

- Genildo aprovou publicar em 21 dez 2026 à 01:02 -03 a Biblioteca em revista digital com a estante larga em movimento, preparada localmente nas etapas de 21 dez 2026 às 00:08, 00:21, 00:34, 00:38, 00:47, 00:54 e 00:58 -03 sobre a `main` publicada `1ba1ea2`: módulo Biblioteca (Ler, Livros da Bíblia, Comentários e páginas abertas por herança) no modelo revista digital da Minha Biblioteca, só visual, funcionalidades intactas. Estante larga na mesma largura dos outros banners, imagem `biblioteca-estante-larga-seis-livros-v5.webp` (1920 × 913) com seis livros clicáveis dentro da imagem com nomes na capa (Clássicos da fé, Sermões de Spurgeon, Notas de Mackintosh, Personagens da Bíblia, Povos e mundos, Conheça cada livro), globo redondo girando devagar com a textura `biblioteca-estante-globo-textura-v2.webp`, árvores/plantas e vegetação lá fora balançando, chama da lamparina tremulando, pausa fora da tela, redução de movimento e pausar/retomar. Nesta etapa de publicação, nenhuma mudança de função ou visual além do já preparado.
- Topo remoto da `main` conferido em `1ba1ea2` antes de qualquer envio; as duas imagens subiram primeiro em `2593206` sobre `1ba1ea2`, e o texto desta etapa segue esse commit. `npm run check` inteiro verde na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026), com a prova da Biblioteca em 46 verificações.
- Arquivos exatos desta publicação: binários novos `src/assets/images/biblioteca-estante-larga-seis-livros-v5.webp` e `src/assets/images/biblioteca-estante-globo-textura-v2.webp`; texto `src/dalet/biblioteca/biblioteca-revista.css` (novo), `src/dalet/biblioteca/BibliotecaHero.tsx`, `src/dalet/modules/BibliotecaBiblicaModule.tsx`, `src/dalet/modules/BibliotecaComentariosModule.tsx`, `src/dalet/minha-biblioteca/MinhaBibliotecaRevista.tsx`, `scripts/check-biblioteca-revista.ts` (novo), `scripts/check-minha-biblioteca-revista.ts`, `package.json` e este registro. Sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`. A cópia acumula etapas já publicadas não commitadas localmente — não reenviar nem desfazer; a lista acima é só desta etapa.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `1ba1ea2` (reverter esta etapa e republicar esse estado), sem tocar em dados, funções, nível ou preferências.
- **Limite honesto:** publicação verificada por código/HTTP e deploy; sem prova no celular e na web de Genildo.

## Etapa 1 das plataformas — instalável e sem internet (21 dez 2026 à 01:24 -03, publicação aprovada à 01:28 -03)

- Genildo aprovou preparar localmente, sem publicar, a etapa 1 do plano de plataformas (`~/workspace/your_files/plano-plataformas-dalet-estudos-2026-12-21.md`): Dalet instalável no celular/tablet/PC pelo navegador, abrindo em tela cheia pelo ícone, e funcionando sem internet para o que já foi aberto neste aparelho. Preparado sobre a `main` publicada `1e42261`, na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026). Sem commit, envio ao GitHub, deploy, SQL, conta, loja ou gasto.
- **O que entrou:** manifesto (`public/manifest.webmanifest`, tela cheia/standalone, verde-oliva `#2C3B24`) e ícones gerados da mesma letra Dalet vetorial do aplicativo (192, 512, maskable 512 com zona segura e Apple 180, em `public/icons/`); trabalhador de cache `public/sw.js` com casca mínima de 8 itens na instalação e cache **sob demanda** do que a pessoa abre — nada de baixar a aplicação inteira (imagens somam ~25 MB) de uma vez. Página e texto bíblico/dados de leitura (Supabase GET) são rede primeiro com cópia do já aberto sem internet; arquivos com nome de versão (`/assets/`) guardam uma vez e reusam sem rede; capas/músicas/ícones/fontes mostram o guardado e atualizam por trás; IA (`/api/`), pedidos que não são leitura e pedaço de áudio (Range) nunca entram no cache. Tetos de 400 itens (recursos) e 300 (dados), saindo os mais antigos. Página de aviso honesto `public/offline.html` para quando nada foi aberto ainda.
- **Atualização segura:** página rede primeiro (versão nova entra na próxima abertura com internet), trabalhador novo espera e a tela oferece "Atualizar agora"/"Depois" — nunca troca debaixo da leitura; ao assumir, apaga caches de versões anteriores. Para forçar a limpeza numa publicação futura, mudar `VERSAO` em `public/sw.js`. Servidor manda `sw.js` e manifesto sempre revalidados (`vercel.json`).
- **Na tela** (`src/instalavel.tsx`, ligado em `src/main.tsx`, registro só na versão publicada): três avisos pequenos embaixo, sem cobrir a leitura — instalar neste aparelho (só quando o navegador oferece, "Agora não" fica guardado em `dalet-nao-instalar-v1`), "Sem internet agora. O que você já abriu neste aparelho continua disponível. Texto novo, busca e IA precisam de internet." e versão nova pronta. Sem bastidores, sem função duplicada, nenhuma mudança de função/dado/preferência.
- **Limites honestos:** sem internet funciona o que já foi aberto neste aparelho (telas, capítulos e dados já lidos, imagens/músicas já abertas) e tudo o que já era deste aparelho (Favoritos, Anotações, Minha leitura, Histórico). Capítulo nunca aberto e a Bíblia inteira **não** estão no aparelho — baixar por escolha da pessoa, mostrando o tamanho antes, é o passo seguinte do plano, fora desta etapa. Busca no servidor e IA precisam de internet. No iPhone/iPad a instalação é pelo menu do Safari ("Adicionar à Tela de Início"), sem aviso automático. Sem prova no celular/tablet/PC de Genildo: instalar de verdade, abrir pelo ícone, modo avião e atualização só o aparelho dele prova.
- **Prova:** `scripts/check-instalavel.ts` nova (27 verificações), executando o `public/sw.js` num aparelho falso com caches e rede simulados (casca mínima, página rede primeiro e cópia sem internet, arquivo de versão baixado uma vez, capítulo aberto legível sem internet, capítulo nunca aberto falhando sem inventar, IA/POST/Range fora do cache, atualização só ao pedir apagando caches velhos, aviso honesto sem nada guardado) e conferindo manifesto/ícones/ligação. Ligada no `npm run check` (`package.json`; uma linha da prova da Linha do Tempo atualizada para a nova cadeia). `npm run check` inteiro verde na cópia, build incluído, com `sw.js`, manifesto, `offline.html` e ícones na saída; servido localmente, os seis endereços responderam 200. A prova pegou e corrigiu defeito real antes de entregar: a cópia da página era clonada tarde demais e se perdia.
- **Amostra:** folha visual antes/depois declarada não captura, fora do repositório: `~/workspace/amostra-dalet-instalavel-sem-internet.html` (celular de 360px, ícone real, textos e cores do código, tabela do que funciona sem internet).
- **Arquivos exatos desta etapa:** novos `public/manifest.webmanifest`, `public/sw.js`, `public/offline.html`, `public/icons/dalet-192.png`, `public/icons/dalet-512.png`, `public/icons/dalet-maskable-512.png`, `public/icons/apple-touch-icon.png`, `src/instalavel.tsx` e `scripts/check-instalavel.ts`; alterados `index.html`, `src/main.tsx`, `vercel.json`, `package.json`, `scripts/check-linha-tempo.ts` (uma linha) e este registro. Sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`. A cópia acumula etapas já publicadas não commitadas localmente — não reenviar nem desfazer; a lista acima é só desta etapa.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `1e42261` (reverter esta etapa e republicar esse estado), sem tocar em dados, funções ou preferências. Se esta etapa já tiver sido publicada e o problema for o cache, publicar uma versão com `public/sw.js` que apague os caches `dalet-*` e se desregistre, para nenhum aparelho ficar preso.
- **Publicação aprovada por Genildo em 21 dez 2026 à 01:28 -03.** Topo remoto da `main` conferido em `1e42261` e `npm run check` inteiro verde na cópia antes de qualquer envio. Os 4 ícones PNG binários já subiram ao GitHub em commit `dff82f3` sobre `1e42261` (`public/icons/`); só depois o texto vai em lotes pequenos, para a `main` não referenciar ícone ausente. Em seguida, deploy manual de produção na Vercel até READY com alias confirmado e conferência HTTP de manifesto, `sw.js`, `offline.html` e ícones. Plano de volta: estado publicado `1e42261`, sem tocar em dados, funções ou preferências. Sem prova no aparelho de Genildo até ele provar no celular (instalar pelo aviso, abrir pelo ícone, modo avião num capítulo já lido e num nunca aberto). Depois, baixar por escolha (Bíblia inteira/livro/comentário com tamanho antes) é etapa própria do plano.

## Correção do ícone instalável: era Hê, agora Dalet — LOCAL aguardando aprovação (21 dez 2026 à 01:46 -03)

- Genildo apontou em 21 dez 2026 à 01:46 -03 que o ícone instalável publicado não é a letra Dalet, é um Hê (ה, com a perna esquerda solta), e mandou a imagem da Dalet de pedra dourada como porta (`ChatGPT_Image_May_7__2026__03_53_54_AM.png`, 941×1672). Conferido no arquivo: o ícone anterior tinha mesmo a perna esquerda do Hê; a imagem dele é Dalet (ד) — uma só haste vertical à direita, topo horizontal com a ponta esquerda curvada, sem perna esquerda.
- **Preparado localmente, SEM publicar** (sem commit, envio ao GitHub, deploy, SQL, conta ou gasto), sobre a cópia de trabalho com as etapas já publicadas acumuladas — nenhuma etapa anterior reenviada ou desfeita. Base publicada: `6fe9d4f`.
- **Recorte declarado:** a imagem inteira é vertical e ilegível como ícone pequeno; foi feito recorte quadrado da largura inteira na faixa central (y 360–1301 de 1672), mantendo a Dalet inteira como porta, com pergaminho, lamparina, planeta e muda. Parede esquerda com texto decorativo da imagem desfocada e escurecida para não parecer texto legível; nenhum texto foi acrescentado. Paleta reduzida para o arquivo ficar leve. O maskable traz a mesma imagem a 80% sobre fundo desfocado/escurecido da própria imagem, para a Dalet caber na zona segura do recorte do aparelho.
- **Arquivos exatos desta etapa:** refeitos `public/icons/dalet-192.png` (192×192, 20.830 bytes), `public/icons/dalet-512.png` (512×512, 113.359 bytes), `public/icons/dalet-maskable-512.png` (512×512, 80.585 bytes) e `public/icons/apple-touch-icon.png` (180×180, 18.634 bytes); alterado `scripts/check-instalavel.ts` só no teto de peso dos ícones (512 abaixo de 120 mil, maskable abaixo de 90 mil, 192 e Apple seguem abaixo de 30 mil — o desenho chapado do Hê cabia em 60 mil, a foto da Dalet legível em 48px não cabe; o teto continua existindo, nenhuma outra proteção foi afrouxada) e este registro. Amostra antes/depois em tamanhos reais (192/96/48px) em `~/workspace/amostra-icone-dalet-antes-depois.html` (folha visual declarada na própria folha como não sendo captura do aplicativo nem da tela inicial).
- **Verificação:** arquivos finais abertos e conferidos visualmente em 512, 192, 96 e 48px e no recorte redondo simulado do maskable — em 48px a Dalet continua reconhecível (barra de cima, haste só à direita, porta luminosa, sem perna esquerda). `npm run check` inteiro verde na cópia (exit 0; 1.409 linhas "ok", incluindo as 27 verificações do instalável/sem internet com os ícones novos nos tamanhos declarados; lint `tsc --noEmit` 0 erros e build Vite OK, com o aviso pré-existente de chunk grande).
- **Limites honestos:** sem prova no aparelho de Genildo — o recorte real da tela inicial, a troca do ícone já instalado (pode exigir remover e instalar de novo, conforme o aparelho) e a leitura no olho dele só o celular dele prova. O ícone de 512 ficou mais pesado que o desenho anterior (113 mil contra 22 mil), baixado uma vez e guardado no aparelho.
- **Plano de volta:** se não funcionar ou Genildo não aprovar, voltar ao estado publicado `6fe9d4f` (descartar esta etapa local; se já tiver sido publicada, reverter os 4 ícones e o teto da prova e republicar esse estado), sem tocar em dados, funções ou preferências.

## Ícone instalável na forma exata do Dalet — LOCAL aguardando aprovação (21 dez 2026 à 01:51 -03)

- Genildo firmou em 21 dez 2026 à 01:51 -03 a forma exata da letra (`~/workspace/user/media_library/image/images.jpg1.jpg`, 409×750): Dalet branca arredondada sobre preto, topo com ponta esquerda curvada para cima, canto direito arredondado descendo em haste única curvada com pé arredondado. Esta etapa substitui a correção local anterior da Dalet de pedra como porta (seção das 01:46, que aguardava aprovação e não foi publicada): nada dela fica por baixo do novo nos ícones.
- **Preparado localmente, SEM publicar** (sem commit, envio ao GitHub, deploy, SQL, conta ou gasto), sobre a cópia de trabalho `~/workspace/dalet-tempos-lote7` com as etapas já publicadas acumuladas — nenhuma etapa anterior reenviada ou desfeita. Base publicada: `6fe9d4f`.
- **Desenho:** contorno retraçado da própria imagem dele (máscara da letra extraída e suavizada, sem fonte do aparelho e sem redesenho por geração), letra em degradê dourado da casa (`#FFF3CD`→`#E8C476`→`#C99A34`) sobre verde-oliva da casa (`#3A5F1B`→`#2C3B24` do manifesto→verde profundo), brilho dourado suave atrás e sombra leve. Letra com 74% da altura nos ícones comuns e 60% no maskable, para caber na zona segura do recorte redondo/quadrado do aparelho. Sem perna esquerda (não é Hê), sem forma quadrada/grosseira, sem texto.
- **Arquivos exatos desta etapa:** refeitos `public/icons/dalet-192.png` (192×192, 12.758 bytes), `public/icons/dalet-512.png` (512×512, 39.335 bytes), `public/icons/dalet-maskable-512.png` (512×512, 37.415 bytes) e `public/icons/apple-touch-icon.png` (180×180, 11.832 bytes); alterado `scripts/check-instalavel.ts` apertando os tetos de peso de volta (512 e maskable abaixo de 60 mil — antes 120/90 mil para a foto da pedra; 192 e Apple seguem abaixo de 30 mil) e acrescentando prova de forma nos pixels (barra de cima e haste única à direita em dourado, nada dourado onde ficaria a perna esquerda do Hê, nos dois ícones de 512) — nenhuma proteção afrouxada; e este registro. Amostra em tamanhos reais (192/96/64/48/32px) lado a lado com a forma que ele mandou, recorte redondo do maskable e cantos do aparelho, em `~/workspace/amostra-icone-dalet-forma-exata.html` (folha visual declarada na própria folha como não sendo captura do aplicativo nem da tela inicial). A amostra anterior da pedra (`~/workspace/amostra-icone-dalet-antes-depois.html`) ficou superada; não apagar sem ele pedir.
- **Verificação:** arquivos finais abertos e conferidos visualmente em 512, 192 e 180px e em 96/64/48/32px — reconhecível em tamanho pequeno (barra, ponta esquerda curvada, haste só à direita). `npm run check` inteiro verde na cópia (exit 0; 1.411 linhas "ok", incluindo 29 verificações do instalável/sem internet com a prova de forma nova; lint `tsc --noEmit` 0 erros e build Vite OK com os 4 ícones novos na saída, aviso pré-existente de chunk grande).
- **Limites honestos:** sem prova no aparelho de Genildo — recorte real da tela inicial, troca do ícone já instalado (pode exigir remover e instalar de novo, conforme o aparelho) e o olho dele só o celular prova. O símbolo Dalet dentro do aplicativo (`DaletSymbol.tsx`) não foi mexido nesta etapa, que é só do ícone instalável.
- **Plano de volta:** se não funcionar ou Genildo não aprovar, voltar ao estado publicado `6fe9d4f` (descartar esta etapa local; se já tiver sido publicada, reverter os 4 ícones e a prova e republicar esse estado), sem tocar em dados, funções ou preferências.

## Ícone Dalet forma exata — publicação aprovada (21 dez 2026 à 01:54 -03)

- Genildo aprovou publicar em 21 dez 2026 à 01:54 -03 o ícone instalável na forma exata do Dalet, preparado localmente à 01:51 -03 sobre a base publicada `6fe9d4f`, na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026). Os 4 ícones PNG já subiram ao GitHub em `2847d35` sobre `6fe9d4f`; topo remoto da `main` conferido em `2847d35` antes de qualquer envio de texto e `npm run check` inteiro verde na cópia. O texto desta etapa segue em lote pequeno: só `scripts/check-instalavel.ts` (tetos de peso apertados e prova de forma nos pixels) e este registro. Sem binários novos, `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`. Em seguida, deploy manual de produção na Vercel a partir do commit final até READY, com alias `dalet-estudos.vercel.app` confirmado e conferência HTTP do ícone publicado e da página inicial.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `6fe9d4f` (reverter os 4 ícones e a prova e republicar esse estado), sem tocar em dados, funções ou preferências.
- **Limite honesto:** sem prova no aparelho de Genildo — recorte real da tela inicial, troca do ícone já instalado (pode exigir remover e instalar de novo, conforme o aparelho) e o olho dele só o celular prova.

## Estante da Biblioteca estática, sem animação — LOCAL aguardando aprovação (21 dez 2026 às 08:34 -03)

- Genildo pediu em 21 dez 2026 às 08:34 -03 tirar a animação colocada na estante da Biblioteca, deixar a imagem estática funcionando apenas com os livros clicáveis, e voltar a imagem do globo à imagem original que estava no começo. Preparado localmente, SEM publicar (sem commit, envio ao GitHub, deploy, SQL ou gasto), na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026), sobre a `main` publicada `8b0ce5a`. A cópia acumula etapas já publicadas não commitadas localmente — nenhuma foi desfeita nem reenviada.
- **O que saiu:** o canvas do globo girando com a textura `biblioteca-estante-globo-textura-v2.webp`, as camadas recortadas das árvores/vegetação da janela e das plantas balançando, as camadas da chama da lamparina tremulando com a luz acompanhando, o botão Pausar/Retomar movimento sobre a imagem, o estado/observador de pausa fora da tela e a escolha guardada de movimento (`dalet-biblioteca-estante-movimento-v1` não é mais lida nem gravada; o valor que já estiver num aparelho fica inerte). No CSS saíram todas as camadas, máscaras, quadros de animação, o botão e a regra de redução de movimento da estante — nada antigo por baixo do novo.
- **O que ficou:** a imagem larga estática original `biblioteca-estante-larga-seis-livros-v5.webp` (1920 × 913, mesma largura dos outros banners, sem corte), com o globo original pintado nela como estava no começo, sem camada nem textura por cima; os seis livros clicáveis dentro da imagem nas mesmas áreas proporcionais e nos mesmos destinos (Clássicos da fé, Sermões de Spurgeon, Notas de Mackintosh, Personagens da Bíblia, Povos e mundos, Conheça cada livro), com nome acessível, foco visível e indicação discreta ao passar o mouse ou tocar; textos da estante e contagens reais mantidos ("Sua estante · contagem real", "Escolha um livro e comece a ler", "Toque numa lombada para abrir a prateleira." e a linha de contagens). Nenhuma função, destino, busca, filtro ou dado mudou; core, lateral verde-oliva e barra superior preservados.
- **Celular estreito (360px):** imagem 360 × 171px na largura inteira, sem rolagem horizontal; cada livro com cerca de 59 × 53px de área tocável (acima de 44px), conferido por cálculo sobre as áreas proporcionais na prova automática. Sem prova no celular de Genildo.
- **Arquivo órfão:** `src/assets/images/biblioteca-estante-globo-textura-v2.webp` não é mais referenciado pelo código nem entra no build; o arquivo continua no GitHub/local e só sai com aprovação separada de Genildo — não foi apagado nesta etapa.
- **Prova:** `scripts/check-biblioteca-revista.ts` atualizada (45 verificações: uma só imagem sem canvas/textura, globo original na imagem larga, nenhuma camada/classe de movimento no código nem na tela, CSS sem animação/máscaras/redução de movimento da estante, sem botão/estado/escolha guardada de movimento, textura fora do código, alvos tocáveis e sem rolagem horizontal em 360px, seis áreas sem sobrepor nos mesmos destinos, textos/contagens preservados, isolamento do CSS e core/casca/micronúcleo sem regressão) e `npm run check` inteiro verde na cópia (exit 0, 1.410 linhas "ok", lint `tsc --noEmit` 0 erros e build Vite OK com o aviso pré-existente de chunk grande; no `dist` entra a estante v5 e não entra a textura do globo). Amostra antes/depois fora do repositório: `~/workspace/amostra-biblioteca-estante-estatica-antes-depois.html` (folha visual declarada na própria folha como não sendo captura do aplicativo; tracejados, números e selos só na folha; inclui a imagem em largura de celular de 360px).
- **Arquivos exatos desta etapa:** `src/dalet/biblioteca/BibliotecaHero.tsx`, `src/dalet/biblioteca/biblioteca-revista.css`, `scripts/check-biblioteca-revista.ts` e este registro (`CONTINUIDADE.md`). Nenhuma imagem nova ou alterada; sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Plano de volta:** se não funcionar ou Genildo não aprovar, voltar ao estado publicado `8b0ce5a` (descartar esta etapa local; se já tiver sido publicada, reverter os três arquivos de código/prova e republicar esse estado), sem tocar em dados, funções ou preferências.
- **Limite honesto:** conferido por código, prova automática, build e folha visual com a imagem real; sem captura do aplicativo rodando e sem prova no celular e na web de Genildo — toque nos seis livros, leitura dos nomes nas capas em tela pequena e o olho dele sobre a imagem parada só o aparelho dele prova. Publicar é etapa separada, só com aprovação dele.

## Estante da Biblioteca estática — publicação aprovada (21 dez 2026 às 08:38 -03)

- Genildo aprovou publicar em 21 dez 2026 às 08:38 -03 a estante estática da Biblioteca preparada localmente às 08:34 -03 sobre a `main` publicada `8b0ce5a`, na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026). Topo remoto da `main` conferido em `8b0ce5a` antes de qualquer envio e `npm run check` inteiro verde na cópia (exit 0, 1.410 linhas "ok"). Nesta etapa de publicação, nenhuma mudança de função ou visual além do já preparado: sai a animação inteira da estante (sem globo girando, árvores/vegetação balançando, chama da lamparina tremulando nem botão Pausar/Retomar), fica a imagem larga estática original `biblioteca-estante-larga-seis-livros-v5.webp` com o globo original pintado nela e os seis livros clicáveis dentro da imagem nos mesmos destinos.
- Arquivos exatos desta publicação, só texto, em lotes pequenos: `src/dalet/biblioteca/BibliotecaHero.tsx`, `src/dalet/biblioteca/biblioteca-revista.css`, `scripts/check-biblioteca-revista.ts` e este registro (`CONTINUIDADE.md`). Sem binários, `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`. A cópia acumula etapas já publicadas não commitadas localmente — nenhuma reenviada nem desfeita; a lista acima é só desta etapa. Em seguida, deploy manual de produção na Vercel a partir do commit final até READY, com alias `dalet-estudos.vercel.app` confirmado e conferência HTTP.
- **Arquivo órfão listado, não apagado:** `src/assets/images/biblioteca-estante-globo-textura-v2.webp` não é mais referenciado pelo código; continua no GitHub/local e só sai com aprovação separada de Genildo.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `8b0ce5a` (reverter os três arquivos de código/prova e este registro e republicar esse estado), sem tocar em dados, funções ou preferências.
- **Limite honesto:** sem prova no celular de Genildo — toque nos seis livros, leitura dos nomes nas capas em tela pequena e o olho dele sobre a imagem parada só o aparelho dele prova.

## Estante da Biblioteca: imagem maior, sem descrições embaixo — LOCAL aguardando aprovação (21 dez 2026 às 12:19 -03)

- Genildo pediu em 21 dez 2026 às 12:19 -03, com print: retirar as descrições embaixo da imagem da estante (a linha de contagens "Clássicos da fé: 24 · Sermões de Spurgeon: 6 · ...", que ocupa muito espaço), deixar a imagem mais aparente, diminuir o espaço verde-oliva em cima da imagem e, no mesmo espaço, aumentar mais a imagem, mantendo títulos necessários sem ocupar demais. Preparado localmente, SEM publicar (sem commit, envio ao GitHub, deploy, SQL ou gasto), na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026), sobre a `main` publicada `c6a3ebd`. A cópia acumula etapas já publicadas não commitadas localmente — nenhuma foi desfeita nem reenviada.
- **O que saiu:** a linha de contagens embaixo da imagem (nome e número de cada uma das seis prateleiras) e a descrição "Toque numa lombada para abrir a prateleira." — a imagem é agora o fim do bloco, sem nada embaixo. A contagem de cada prateleira continua no nome acessível de cada livro e dentro da prateleira aberta; o total continua no selo "Sua estante · N leituras".
- **Faixa verde-oliva de cima menor:** selo (11px, antes 12px) e título "Escolha um livro e comece a ler" (22px no celular e 26px na web, antes 30/36px) lado a lado numa faixa só, respiros 12/8px no celular e 14/10px na web (antes 16/12 e 24/16). Altura da faixa: no celular de 360px, de ≈155px (título em 2 linhas + descrição) para ≈65px; na web (bloco de 1100px), de 137px para ≈57px.
- **Imagem maior no mesmo espaço:** contêiner de 1920/913 (proporção 2,10) para 1920/1024 (1,875), imagem centrada (`object-position: 50% 50%`), 12% maior em largura e altura, com corte declarado de 5,4% em cada lateral (ponta da cortina à esquerda e da hera à direita) — os seis livros e o globo original continuam inteiros, sem esticar nem amassar. Celular de 360px: imagem de 360 × 171px para 360 × 192px; bloco inteiro de ≈413px para ≈257px, com a imagem passando de 41% para 74% do bloco. Web (bloco de 1100px): imagem de 1100 × 523px para 1100 × 587px; bloco de ≈712px para ≈644px. Áreas clicáveis recalculadas do corte (largura de cada livro de ≈16,5% para ≈18,5% do contêiner), sem sobrepor e nos mesmos destinos.
- **O que ficou:** imagem estática original `biblioteca-estante-larga-seis-livros-v5.webp` com o globo original pintado nela, sem animação nem botão de movimento; seis livros clicáveis dentro da imagem nos mesmos destinos (Clássicos da fé, Sermões de Spurgeon, Notas de Mackintosh, Personagens da Bíblia, Povos e mundos, Conheça cada livro), com nome acessível, foco visível e indicação discreta ao passar o mouse ou tocar; selo com total e título. Nenhuma função, destino, busca, filtro ou dado mudou; core, lateral verde-oliva e barra superior preservados. O arquivo órfão `biblioteca-estante-globo-textura-v2.webp` continua sem referência e só sai com aprovação separada.
- **Celular estreito (360px) e web:** imagem na largura inteira, sem rolagem horizontal; cada livro com ≈67 × 60px de área tocável no celular (antes ≈60 × 53px, acima de 44px), conferido por cálculo sobre as áreas proporcionais na prova automática. Sem prova no celular e na web de Genildo.
- **Prova:** `scripts/check-biblioteca-revista.ts` atualizada (46 verificações: sem linha de contagens nem descrição embaixo, faixa de cima compacta com selo e título lado a lado, imagem maior 1920/1024 centrada sem a proporção antiga, seis áreas recalculadas sem sobrepor nos mesmos destinos, imagem estática com globo original e sem movimento, alvos tocáveis e sem rolagem horizontal em 360px, isolamento do CSS e core/casca/micronúcleo sem regressão) e `npm run check` inteiro verde na cópia (exit 0, 1.411 linhas "ok", lint `tsc --noEmit` 0 erros e build Vite OK com o aviso pré-existente de chunk grande). Amostra antes/depois fora do repositório: `~/workspace/amostra-biblioteca-estante-imagem-maior-antes-depois.html` (folha visual declarada na própria folha como não sendo captura do aplicativo; imagem real e medidas exatas em 360px, tracejados só na folha).
- **Arquivos exatos desta etapa:** `src/dalet/biblioteca/BibliotecaHero.tsx`, `src/dalet/biblioteca/biblioteca-revista.css`, `scripts/check-biblioteca-revista.ts` e este registro (`CONTINUIDADE.md`). Nenhuma imagem nova ou alterada; sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Plano de volta:** se não funcionar ou Genildo não aprovar, voltar ao estado publicado `c6a3ebd` (descartar esta etapa local; se já tiver sido publicada, reverter os três arquivos de código/prova e republicar esse estado), sem tocar em dados, funções ou preferências.
- **Limite honesto:** conferido por código, prova automática, build e folha visual com a imagem real; sem captura do aplicativo rodando e sem prova no celular e na web de Genildo — toque nos seis livros, leitura dos nomes nas capas e o olho dele sobre o corte lateral de 5,4% só o aparelho dele prova. Publicar é etapa separada, só com aprovação dele.

## Estante da Biblioteca: imagem maior, sem descrições embaixo — publicação aprovada (21 dez 2026 às 12:22 -03)

- Genildo aprovou publicar em 21 dez 2026 às 12:22 -03 a estante com imagem maior preparada localmente às 12:19 -03 sobre a `main` publicada `c6a3ebd`, na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026). Topo remoto da `main` conferido em `c6a3ebd` antes de qualquer envio, arquivo por arquivo contra o remoto sem divergência. Nesta etapa de publicação, nenhuma mudança de função ou visual além do já preparado: descrições embaixo da imagem removidas (linha de contagens e "Toque numa lombada para abrir a prateleira."), faixa verde-oliva de cima menor com selo e título lado a lado, imagem maior e mais aparente (1920/1024 centrada, corte lateral declarado de 5,4%), seis livros clicáveis dentro da imagem nos mesmos destinos, imagem estática original com o globo original, sem animação nem botão de movimento.
- Arquivos exatos desta publicação, só texto, em lotes pequenos: `src/dalet/biblioteca/BibliotecaHero.tsx`, `src/dalet/biblioteca/biblioteca-revista.css`, `scripts/check-biblioteca-revista.ts` e este registro (`CONTINUIDADE.md`). Sem binários, `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`. A cópia acumula etapas já publicadas não commitadas localmente — nenhuma reenviada nem desfeita; a lista acima é só desta etapa. Em seguida, deploy manual de produção na Vercel a partir do commit final até READY, com alias `dalet-estudos.vercel.app` confirmado e conferência HTTP.
- **Arquivo órfão listado, não apagado:** `src/assets/images/biblioteca-estante-globo-textura-v2.webp` continua sem referência; só sai com aprovação separada de Genildo.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `c6a3ebd` (reverter os três arquivos de código/prova e este registro e republicar esse estado), sem tocar em dados, funções ou preferências.
- **Limite honesto:** sem prova no celular de Genildo — toque nos seis livros, leitura dos nomes nas capas em tela pequena, o corte lateral de 5,4% e o olho dele sobre a imagem maior só o aparelho dele prova.

## Tela inicial no celular: fontes dentro da tela — LOCAL aguardando aprovação (21 dez 2026 às 12:27 -03)

- Genildo mandou print em 21 dez 2026 às 12:27 -03: na tela inicial do celular, as fontes saíam da tela — selo "EDIÇÃO DE HOJE · BIBLIOTECA DA" cortado à direita, manchete grande, texto de apoio, busca com o exemplo cortado e sumário "Nesta edição" em duas colunas apertadas — e pediu organizar para a versão mobile. Preparado localmente, SEM publicar (sem commit, envio ao GitHub, deploy, SQL ou gasto), na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026), sobre a `main` publicada `b09b5e7`. A cópia acumula etapas já publicadas não commitadas localmente — nenhuma foi desfeita nem reenviada. Só celular estreito muda; a web fica como estava, e nenhuma função, destino ou texto mudou.
- **Causa:** o selo editorial tinha 0,72rem com espaçamento de 0,32em e `white-space: nowrap` — mais largo que a tela do celular, cortado pelo `overflow-x-clip`; a manchete tinha 2,35rem (37,6px) no celular; o exemplo da busca (52 letras) não cabia no campo; o sumário forçava 2 colunas em qualquer largura.
- **O que mudou no celular (abaixo de 640px; sumário até 1023px):** selo de 0,63rem (10,1px) com espaçamento de 0,09em, filete de 20px e quebra em duas linhas centradas em vez de cortar, mesmo com a fonte do aparelho ampliada; manchete de 37,6px para 30,7px (1,92rem) e apoio de 16px para 15px; busca com exemplo curto e inteiro ("Ex.: graça · Romanos 8:1" no Estudo, "Ex.: Romanos 8:1 · graça" no Simples, a 14px, botão tocável de 44px) — na web o exemplo longo de sempre continua; sumário em 1 coluna tocável (linhas de 48px) no celular estreito, 2 colunas de 480px em diante e lista à direita na web como estava.
- **Casos parecidos conferidos na inicial inteira:** capa (selo, título de 32px para 28px e pílula "Continuar em …" quebrando dentro da tela mesmo com livro de nome longo, ex.: 1 Tessalonicenses), quatro balões seguintes (título de 26,4px para 24px), Biblioteca, Palavra de hoje (selo e frase menores), títulos de seção (26,4px para 23,2px), palavra no original sem estourar o cartão, círculos de "Sua semana" fluidos dentro do cartão (os fixos de 40px estouravam em 360px), cartões do Descobrir de 288px para 264px, Retome com respiro menor e nome do livro quebrando, rodapé editorial menor com quebra centrada e "Voltar ao modo simples" de 30,4px para 23,2px sem corte. Sem rolagem horizontal da página; os carrosséis seguem rolando só dentro deles. Conferido por cálculo em 360px (conteúdo de 336px) e 320px (296px).
- **Prova:** `scripts/check-modo-app.ts` atualizada (verificação do sumário e da busca no novo arranjo, sem afrouxar, mais 5 verificações novas da correção mobile: selo cabendo em 320px pela estimativa conservadora, manchete/apoio, exemplo curto × longo, casos parecidos e web sem regressão) e `npm run check` inteiro verde na cópia (exit 0, 1.416 linhas "ok", lint `tsc --noEmit` 0 erros e build Vite OK com o aviso pré-existente de chunk grande; no build entram a regra de 0,63rem, o corte de 480px do sumário e o exemplo curto). Amostra antes/depois fora do repositório: `~/workspace/amostra-inicial-mobile-antes-depois.html` (folha visual declarada na própria folha como não sendo captura do aplicativo; quadros de 360px com as medidas exatas do código e tabela de medidas).
- **Arquivos exatos desta etapa:** `src/dalet/modules/InicioModule.tsx`, `src/dalet/modules/inicio-home.css`, `src/dalet/components/ModoAppButton.tsx` (só o tamanho mobile da variante discreta, usada na inicial), `scripts/check-modo-app.ts` e este registro (`CONTINUIDADE.md`). Nenhuma imagem nova ou alterada; sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Plano de volta:** se não funcionar ou Genildo não aprovar, voltar ao estado publicado `b09b5e7` (descartar esta etapa local; se já tiver sido publicada, reverter os quatro arquivos de código/prova e este registro e republicar esse estado), sem tocar em dados, funções ou preferências.
- **Limite honesto:** conferido por código, cálculo em largura verdadeira de celular (360px e 320px), prova automática, build e folha visual com as medidas do código; sem captura do aplicativo rodando e sem prova no celular de Genildo — o olho dele no aparelho (selo inteiro, manchete, busca legível, sumário tocável e fonte ampliada do aparelho) é a prova final. Publicar é etapa separada, só com aprovação dele.

## Tela inicial no celular: fontes dentro da tela — publicação aprovada (21 dez 2026 às 12:30 -03)

- Genildo aprovou publicar em 21 dez 2026 às 12:30 -03 a tela inicial organizada no mobile preparada localmente às 12:27 -03 sobre a `main` publicada `b09b5e7`, na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026). Topo remoto da `main` conferido em `b09b5e7` antes de qualquer envio e `npm run check` inteiro verde na cópia antes da publicação.
- Arquivos exatos desta publicação, só texto, em lotes pequenos: `src/dalet/modules/InicioModule.tsx`, `src/dalet/modules/inicio-home.css`, `src/dalet/components/ModoAppButton.tsx`, `scripts/check-modo-app.ts` e este registro (`CONTINUIDADE.md`). Sem binários, `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`. A cópia acumula etapas já publicadas não commitadas localmente — nenhuma reenviada fora desta lista.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `b09b5e7` (reverter os quatro arquivos de código/prova e este registro e republicar esse estado), sem tocar em dados, funções ou preferências.
- **Limite honesto:** sem prova no celular de Genildo — selo inteiro, manchete, busca legível, sumário tocável e fonte ampliada do aparelho só o aparelho dele prova.

## Cérebro de respostas: entender a pergunta, contar na base e usar os comentários existentes — aprovado para publicar (21 dez 2026 às 12:39 -03)

- **Aprovação:** Genildo aprovou publicar esta etapa em 21 dez 2026 às 12:39 -03, sobre a `main` publicada `f3138ba`, enviando só os arquivos exatos listados abaixo e fazendo o deploy manual de produção na Vercel do commit final.

- Genildo pediu em 21 dez 2026 às 12:35 -03: quando o usuário perguntar sobre textos bíblicos, usar os comentários que já tem na aplicação e os textos bíblicos para responder, entendendo o que ele quer. Exemplo dele: perguntou quantos versículos tem na Bíblia que ocupam apenas uma linha e ela não soube responder. Preparado localmente, SEM publicar (sem commit, envio ao GitHub, deploy, SQL, conta ou gasto), na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026), sobre a `main` publicada `f3138ba`. A cópia acumula etapas já publicadas não commitadas localmente — nenhuma foi desfeita nem reenviada.
- **Auditoria do que já existia (sem duplicar):** o Assistente já consultava no servidor texto ARC/CVC, interlinear, Strong, referências cruzadas e comentários clássicos internos (`api/_lib/grounding.ts`), com chave de IA só no servidor e selo honesto. Os buracos: (1) pergunta sem referência caía na concordância pelas primeiras palavras soltas — "quantos versículos... uma linha" virava busca por "quantos/versículos/ocupam" e ninguém contava nada; (2) comentário só entrava pela referência ou pelos versículos da concordância, nunca pelo tema; (3) o Henry completo já traduzido (Gênesis 1–2 na base) não era buscado pela pergunta; (4) referências citadas pela IA iam à tela sem conferência contra o catálogo.
- **O que mudou:** cérebro de intenção no servidor (`api/_lib/questionBrain.ts`, puro, sem rede): entende contagem/lista de versículos curtos, total de versículos, contagem de palavra, estrutura (livros/capítulos), explicação, comentários e tema, com escopo (Bíblia inteira, testamento, livro, capítulo), critério explícito ("até cinco palavras", "até 40 letras") e português informal/erro de ditado ("versiculo curtinho", "versos de uma linhazinha", "me esplica o que siguinifica"). As palavras da própria pergunta ("quantos", "versículos", "linha", "comentários") não são mais tratadas como tema.
- **Contagem medida na base real, sem IA:** pergunta só de número/lista é calculada no servidor sobre o texto ARC (leitura pública, sem SQL novo: filtro por tamanho do texto pede só os candidatos curtos; cache de 6h na instância) e responde direto, sem chamar o provedor — sem custo novo e sem estimativa. "Uma linha" tem critério declarado na tela: até 6 palavras na ARC (o que cabe numa linha de celular em letra comum), porque linha depende da tela e da letra; a resposta mostra as faixas vizinhas (até 2, 3, 4, 5, 8 e 10 palavras) e exemplos com referência clicável para o Leitor. Selo honesto próprio: "Contagem feita na base do Dalet · confira nos versículos" — não finge que foi a IA. Palavra é contada pela concordância real, declarando que conta versículos que contêm a palavra inteira.
- **Explicação/tema/comentários:** seguem para a IA (chave só no servidor, como já era), agora com os comentários existentes buscados também pelo tema — seções clássicas já publicadas (9 autores, 604 seções) e Henry completo já traduzido pela busca da base — sempre com crédito do autor e selo (resumo/tradução nossa não revisado; Henry completo, tradução por IA não revisada). Número medido, quando a pergunta mistura contagem e explicação, entra no contexto como fato que a IA deve usar sem recalcular. Referências clicáveis são conferidas contra o catálogo dos 66 livros (livro e capítulo válidos, sem duplicar); referência fora do catálogo é descartada no servidor. Critério medido aparece na tela da resposta e no estudo salvo/exportado, quebrando linha sem rolagem horizontal no celular estreito. Nenhuma opção nova foi criada; as existentes (modo do assistente etc.) seguem persistindo como estavam. Core preservado; mudança só no micronúcleo do Assistente e nas rotas de IA do servidor.
- **Prova:** `scripts/check-cerebro-respostas.ts` nova (32 verificações, ligada ao `npm run check` como `cerebro-respostas`): 13 perguntas informais/com ditado entendidas, contagem exata e faixas numa base simulada com versículos reais curtos, total e palavra contados, rota respondendo número puro sem chave de IA com selo e critério, comentários existentes por tema com crédito, Henry completo buscado, explicação com referência trazendo comentário, critério na tela sem rolagem horizontal e nenhuma chave no cliente. `npm run check` inteiro verde na cópia (exit 0, 1.448 linhas "ok", lint `tsc --noEmit` 0 erros, build Vite OK com o aviso pré-existente de chunk grande; grafo do servidor com 58 arquivos e 7 rotas importadas com Node puro). Amostra antes/depois fora do repositório: `~/workspace/amostra-cerebro-respostas-antes-depois.html` (folha visual declarada na própria folha como não sendo captura; números da prova simulada rotulados, contagem real só na base publicada).
- **Arquivos exatos desta etapa:** `api/_lib/questionBrain.ts` (novo), `api/_lib/grounding.ts`, `api/_lib/aiHandlers.ts`, `src/dalet/assistant/contracts.ts`, `src/dalet/assistant/assistantAiService.ts`, `src/dalet/assistant/InvestigationDossierView.tsx`, `src/dalet/assistant/savedStudiesStore.ts`, `scripts/check-cerebro-respostas.ts` (novo), `package.json` (script da prova no check) e este registro (`CONTINUIDADE.md`). Sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`. Nenhum SQL nesta etapa: a contagem usa leitura pública já existente; um RPC de contagem no banco só seria otimização futura, com aprovação e SQL rodado por Genildo.
- **Plano de volta:** se não funcionar, voltar ao estado publicado `f3138ba` (reverter os arquivos acima e republicar esse estado), sem tocar em dados do usuário, funções ou preferências.
- **Limite honesto:** sem prova no celular de Genildo — a contagem real da Bíblia inteira, o tempo da primeira contagem (depois fica em cache na instância) e o olho dele na resposta só a publicação aprovada e o aparelho dele provam.

## Letra Dalet da marca: era Hê, corrigida para Dalet — APROVADA às 13:34, publicando (21 dez 2026)

- Genildo apontou em 21 dez 2026 às 13:27 -03: a letra colocada como identidade não era o Dalet (ד), era o Hê (ה, com perna esquerda solta); corrigir e colocar o Dalet. Preparado localmente, SEM publicar (sem commit, envio ao GitHub, deploy, SQL ou gasto), na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026), sobre a `main` publicada `a442fb3`. A cópia acumula etapas já publicadas não commitadas localmente — nenhuma foi desfeita nem reenviada.
- **Auditoria de todos os lugares da marca:** a letra da interface mora num componente só, `src/dalet/ui/DaletSymbol.tsx`, usado na lateral aberta (44px) e recolhida (22px), no rodapé editorial da inicial (20px), na lateral do leitor e demais usos com moldura via `DaletBrandMark` (28–40px), painel contextual, carregamento e sistema visual. O desenho antigo tinha dois traços: barra+haste e um segundo traço descendo à esquerda — a perna solta do Hê. A barra superior não tem a letra (só o nome "Dalet" em texto). Ícone instalável, favicon e ícone Apple (`public/icons/`, ligados no `index.html` e no manifesto) já estavam certos desde a correção do ícone: Dalet dourado de haste única sobre verde-oliva, conferidos por pixel na prova do instalável — mantidos sem mudança. Os `ד` em texto são conteúdo/rótulo corretos (alfabeto, léxico, títulos), não desenho da marca.
- **Correção:** `DaletSymbol.tsx` redesenhado em contorno único de curvas na forma exata da referência dele: barra de cima grossa e arredondada, ponta esquerda curvada para cima, canto direito arredondado descendo em haste única com leve curva e pé arredondado afilando, sem perna esquerda e sem forma quadrada. Mesmos tamanhos, cores, moldura e funções — só a forma da letra muda; nenhum outro arquivo de tela foi tocado.
- **Prova de forma:** `scripts/check-modo-app.ts` atualizada sem afrouxar — exige exatamente um `<path>` no símbolo (contorno só; a perna do Hê era um segundo traço e não pode voltar), o contorno novo presente e os dois traços antigos ausentes; a segunda citação antiga do desenho também foi trocada pela nova. A prova de pixel dos ícones (`check-instalavel`) segue verde. `npm run check` inteiro verde na cópia (exit 0, 1.448 linhas "ok", lint `tsc --noEmit` 0 erros, build Vite OK com o aviso pré-existente de chunk grande; o pacote gerado traz o contorno novo e não traz o traço antigo). Amostra fora do repositório: `~/workspace/your_files/amostra-dalet-correcao-2026-12-21.png` — folha visual desenhada, declarada na própria folha como não sendo captura do aplicativo: forma dele × antes (Hê) × depois (Dalet), tamanhos reais 44/22/20px sobre o verde da lateral e com moldura ampliado 2x.
- **Arquivos exatos desta etapa:** `src/dalet/ui/DaletSymbol.tsx`, `scripts/check-modo-app.ts` e este registro (`CONTINUIDADE.md`). Sem imagem nova ou alterada, sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Plano de volta:** se Genildo não aprovar a forma, voltar ao estado publicado `a442fb3` (descartar esta etapa local; se já tiver sido publicada, reverter os dois arquivos de código/prova e este registro e republicar esse estado), sem tocar em dados, funções ou preferências.
- **Limite honesto:** conferido por código, prova automática, build e folha visual desenhada com as medidas do código; sem captura do aplicativo rodando e sem prova no celular de Genildo — o olho dele na lateral aberta/recolhida e na inicial é a prova final. Genildo aprovou publicar em 21 dez 2026 às 13:34 -03; publicação a partir da `main` `a442fb3`, só com os três arquivos desta etapa, e plano de volta a `a442fb3` se não funcionar.

## Ícone da aba do navegador (favicon): Hê guardado no cache, Dalet com nome novo — aprovado para publicar (21 dez 2026)

- Genildo apontou em 21 dez 2026 às 14:11 -03: no navegador, o ícone da aba ainda está com o Hê (ה, perna esquerda solta); colocar o Dalet (ד). Preparado localmente, SEM publicar (sem commit, envio ao GitHub, deploy, SQL, conta ou gasto), na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026), sobre a `main` publicada `342e1e3` (letra da interface já corrigida para Dalet). A cópia acumula etapas já publicadas não commitadas localmente — nenhuma foi desfeita nem reenviada.
- **Causa achada (auditoria de todos os ícones servidos ao navegador):** nenhum arquivo do repositório desenha mais o Hê — `public/icons/` já traz o Dalet dourado de haste única sobre verde-oliva, na forma da referência dele, conferido por pixel. O problema é o endereço: a aba apontava para `/icons/dalet-192.png`, o mesmo endereço que antes servia o Hê e foi corrigido no lugar, sem nome novo e sem regra de cache para `/icons/` no `vercel.json`; o navegador (cache de favicon, bem grudado) e o trabalhador de cache (guardado primeiro, atualiza por trás) seguiram mostrando o desenho antigo guardado. O mesmo valia para o ícone de atalho Apple e os do manifesto, todos corrigidos no mesmo endereço. Faltava também o `/favicon.ico` padrão que o navegador pede sozinho (favoritos, página sem ligação de ícone) e a página sem internet (`public/offline.html`) não tinha ligação de ícone nenhuma.
- **Correção (conjunto inteiro com nome versionado novo, mesmo contorno/cores/fundo do ícone instalável já aprovado):** favicon da aba `public/icons/favicon-dalet-v2.png` (192) + `favicon-dalet-v2-32.png` (32, tamanho de aba), atalho Apple `apple-touch-icon-dalet-v2.png` (180), manifesto `dalet-192-v2.png`/`dalet-512-v2.png`/`dalet-maskable-512-v2.png` e `public/favicon.ico` novo (16/32/48) no endereço padrão. Referências atualizadas em `index.html`, `public/manifest.webmanifest`, casca mínima do `public/sw.js` (9 itens, com o favicon novo) e `public/offline.html`; `vercel.json` ganhou cache longo só para `/icons/(.*)` e `/favicon.ico`, seguro porque troca futura ganha nome novo em vez de corrigir no mesmo endereço. Arquivos antigos ficaram órfãos, sem apagar (remover só se Genildo pedir): `public/icons/dalet-192.png`, `dalet-512.png`, `dalet-maskable-512.png` e `apple-touch-icon.png` — nenhum é mais referenciado.
- **Prova de forma:** `scripts/check-instalavel.ts` atualizada sem afrouxar — prova de pixel (barra e haste direita douradas, nada onde ficaria a perna do Hê) estendida ao favicon e ao ícone Apple novos, tamanhos e tetos de peso dos arquivos novos, `favicon.ico` com 16/32/48, nenhuma referência ao endereço antigo sem versão, casca mínima só com ícones versionados e regra de cache dos ícones no servidor. `npm run check` inteiro verde na cópia (exit 0, 1.454 linhas "ok", lint `tsc --noEmit` 0 erros, build Vite OK com o aviso pré-existente de chunk grande; o pacote gerado traz os ícones novos e as referências novas, sem o endereço antigo). Amostra fora do repositório: `~/workspace/your_files/amostra-favicon-dalet-v2-2026-12-21.png` — folha visual desenhada, declarada na própria folha como não sendo captura do aplicativo nem do navegador: forma dele × antes (Hê, reconstruído para comparação porque o arquivo antigo não está mais no repositório) × depois (arquivo novo de verdade), aba simulada em 16px real e ampliada 8x, mais 32px real.
- **Arquivos exatos desta etapa:** novos `public/icons/favicon-dalet-v2.png`, `public/icons/favicon-dalet-v2-32.png`, `public/icons/apple-touch-icon-dalet-v2.png`, `public/icons/dalet-192-v2.png`, `public/icons/dalet-512-v2.png`, `public/icons/dalet-maskable-512-v2.png` e `public/favicon.ico`; editados `index.html`, `public/manifest.webmanifest`, `public/sw.js`, `public/offline.html`, `vercel.json`, `scripts/check-instalavel.ts` e este registro (`CONTINUIDADE.md`). Sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Plano de volta:** se Genildo não aprovar, voltar ao estado publicado `342e1e3` (descartar esta etapa local; se já tiver sido publicada, reverter os arquivos acima e republicar esse estado), sem tocar em dados, funções ou preferências. Os arquivos antigos órfãos continuam no repositório, então voltar não exige recriar ícone nenhum.
- **Limite honesto:** conferido por código, prova automática de pixel, build e folha visual desenhada; sem prova no navegador de Genildo. Mesmo depois de publicar, aba já aberta pode guardar o ícone antigo até recarregar, ou fechar e reabrir a aba/navegador; favorito/atalho já criado no aparelho pode manter o desenho guardado até ser refeito.
- **Aprovação e publicação (21 dez 2026):** Genildo aprovou publicar esta etapa em 21 dez 2026 às 14:13 -03. Os ícones versionados v2 já subiram ao GitHub no commit `76046ba` e o `public/favicon.ico` no commit `ad2fc31`, sobre a `main` `342e1e3` (topo remoto conferido em `ad2fc31` antes do envio dos textos). O envio seguinte leva só os sete arquivos de texto desta etapa — `index.html`, `public/manifest.webmanifest`, `public/sw.js`, `public/offline.html`, `vercel.json`, `scripts/check-instalavel.ts` e este registro (`CONTINUIDADE.md`) — sem binários, `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`, e sem apagar os ícones antigos órfãos. **Plano de volta:** voltar ao estado publicado `342e1e3` (reverter os arquivos desta etapa e republicar esse estado), sem tocar em dados, funções ou preferências; os ícones antigos órfãos continuam no repositório, então voltar não exige recriar ícone nenhum.

## Cérebro de respostas, evolução máxima — aprovado para publicar (21 dez 2026 às 15:20 -03)

- **Aprovação:** Genildo aprovou publicar esta etapa em 21 dez 2026 às 15:20 -03, sobre a `main` publicada `3302ae1` (topo remoto conferido antes de qualquer envio), enviando só os arquivos exatos listados abaixo, só texto, e fazendo o deploy manual de produção na Vercel a partir do commit final. **Plano de volta:** se não funcionar, voltar ao estado publicado `3302ae1` (reverter os arquivos desta etapa e republicar esse estado), sem tocar em dados, funções ou preferências; voltar também devolve a contagem truncada de 358, declarada abaixo.

- Genildo perguntou em 21 dez 2026 às 15:12 -03 "liste para mim os 10 menores versículos da bíblia" e o Assistente publicado (`a442fb3`, sobre a `main` `3302ae1`) não listou: caiu na contagem de versículos curtos até 6 palavras, com só 8 exemplos. Conferido ao vivo na rota publicada antes de mexer.
- **Defeito achado na medição antiga:** a leitura dos "candidatos curtos" usava filtro `not.ilike` com sublinhados que a base não aplica como o código supunha, e parava em 24 páginas de 1.000 — a contagem de até 6 palavras saiu **358, truncada antes do fim do Novo Testamento** (faltavam, por exemplo, João 11:35 e 1 Tessalonicenses 5:16 nos exemplos). Medição completa sobre os 31.104 versículos ARC da base: **418** até 6 palavras (até 2: 8; até 3: 112; até 4: 150; até 5: 209; até 8: 973; até 10: 2.203). A evolução corrige a leitura: lê todos os versículos do escopo em páginas paralelas, confere o total recebido contra a contagem da própria base e, se não bater, declara que não mediu — nunca responde truncado em silêncio.
- **Preparado localmente antes da aprovação** (sem commit, envio ao GitHub, deploy, SQL, conta ou gasto na preparação), sobre a cópia de trabalho com as etapas já publicadas acumuladas. Base publicada: `3302ae1`. Amostra antes/depois com a lista real em `~/workspace/amostra-cerebro-respostas-v2-antes-depois.html` (folha visual declarada na própria folha como não sendo captura do aplicativo nem do celular).
- **O que o cérebro passa a entender e medir na base real, sem a IA inventar número/lista:** listas ordenadas de versículos (menores/maiores/primeiros/últimos) por palavras ou por caracteres, com quantidade pedida (teto de 50 por vez, declarado), desempate declarado e empate no corte declarado; filtros por livro, capítulo, testamento e palavra do tema (filtro pela palavra no texto, com plural simples, declarado — não pega "amou/amam" ao buscar "amor"); contagens (total, curtos/"uma linha" com critério assumido declarado, palavra/tema com versículos e ocorrências, livros/capítulos); tamanho do texto em palavras/caracteres (versículo a Bíblia inteira); ranking de livros e capítulos (mais/menos versículos, capítulos, palavras, caracteres; primeiros/últimos livros pelo catálogo); comparações medidas (Antigo × Novo Testamento, livro × livro, capítulo, versículo × versículo); português informal e ditado deformado ("dez menorez versicolos", "versos de uma linhazinha"); e **pergunta de seguimento na conversa** ("e no Novo Testamento?", "e os maiores?", "mostra mais 10", "e por caracteres?", "e só em Salmos?", "e quantos são?"), com faixa "Continuando a conversa" e botão "Nova conversa" na tela — estado passageiro, não persiste ao fechar o app, e pergunta completa nova não herda a anterior. A tela mostra "Entendi assim: ..." para a pessoa conferir o entendimento.
- **Lista real dos 10 menores (ARC, por palavras; desempate por caracteres e ordem da Bíblia), medida em 21 dez 2026:** 1. Êxodo 20:13 "Não matarás." (2 palavras, 12 caracteres); 2. Deuteronômio 5:17 (2, 12); 3. Êxodo 20:15 "Não furtarás." (2, 13); 4. Deuteronômio 5:19 (2, 13); 5. João 11:35 "Jesus chorou." (2, 13); 6. Êxodo 20:14 (2, 16); 7. Deuteronômio 5:18 (2, 16); 8. 1 Tessalonicenses 5:16 "Regozijai-vos sempre." (2, 21); 9. Neemias 10:26 (3, 16); 10. Jó 35:1 (3, 16). Empate no corte: mais 102 versículos com 3 palavras. Maior versículo: Ester 8:9 (90 palavras, 503 caracteres). Maior livro por versículos: Salmos (2.461). Maior capítulo: Salmos 119 (176 versículos). Antigo Testamento 23.148 versículos × Novo Testamento 7.956 na base ARC do Dalet (31.104 no total, como está na base).
- **Explicação e comentários:** quando a pessoa pede explicação/comentários junto da lista/contagem, a medição vai intacta na frente da resposta (a IA explica, não reordena nem resume a lista), as referências clicáveis são as da lista inteira e os comentários que já existem no Dalet (clássicos e Henry completo) são buscados pelo tema e pelos versículos da lista, com crédito e selo. Pergunta só de número/lista responde sem chamar a IA (sem custo novo); medição que falhar vira resposta honesta de indisponibilidade, sem estimativa. Chave só no servidor, como já era; nenhuma chave nova, nenhum custo novo.
- **Cache e tempo honestos:** a primeira medição de um escopo lê a base dele (Bíblia inteira medida em 4,4 s daqui; comparação de testamentos em 2,3 s) e fica em cache na instância do servidor por até 6 horas (conjunto do escopo e resposta medida); repetir sai na hora. A tela declara qual dos dois aconteceu, com o tempo medido. Cache é por instância do servidor: instância nova mede de novo.
- **Arquivos exatos desta etapa:** `api/_lib/questionBrain.ts` (entendimento, ditado, seguimento, contexto validado no servidor), `api/_lib/grounding.ts` (medição completa com total conferido, listas/contagens/ranking/comparações, cache e tempo), `api/_lib/aiHandlers.ts` (contexto da conversa na rota, lista intacta com explicação, falha honesta), `src/dalet/assistant/contracts.ts`, `src/dalet/assistant/assistantAiService.ts`, `src/dalet/assistant/AssistantWorkspaceView.tsx` (faixa da conversa e Nova conversa), `src/dalet/assistant/InvestigationDossierView.tsx` (lista com quebra de linha, "Entendi assim", critério e tempo), `src/dalet/assistant/savedStudiesStore.ts` (tempo/cache no estudo salvo/exportado), `scripts/check-cerebro-respostas.ts` (bateria ampliada) e este registro (`CONTINUIDADE.md`). Sem `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock`.
- **Verificação:** bateria do cérebro com 84 verificações (pergunta exata dele, ordens, critérios, filtros, contagens, ranking, comparações, seguimento, rota sem chave de IA, comentários/Henry, tela e ausência de chave no cliente) e prova na base real por leitura pública (lista dos 10, contagem corrigida 418, maiores, ranking, comparação, tema, seguimento e "mostra mais 10"). `npm run check` inteiro verde na cópia (exit 0; 1.506 linhas "ok", incluindo as 84 do cérebro; lint `tsc --noEmit` 0 erros e build Vite OK, com o aviso pré-existente de chunk grande).
- **Limites honestos:** sem prova no celular de Genildo (faixa da conversa e lista longa na tela estreita só conferidas por código); filtro de tema é pela palavra no texto, não por sentido; a primeira medição de cada escopo pode levar alguns segundos; total de versículos é o da base ARC como está (31.104), outra edição pode dividir diferente.
- **Plano de volta:** voltar ao estado publicado `3302ae1` (reverter os arquivos acima e republicar esse estado), sem tocar em dados, funções ou preferências. Voltar também devolve a contagem truncada de 358 — por isso a correção da leitura está declarada acima.

## Fidelidade às perguntas na busca/Descobrir — LOCAL, aguardando aprovação de Genildo (21 dez 2026 às 15:37 -03)

- Genildo mostrou com print em 21 dez 2026 às 15:37 -03: no Descobrir, "quem foi Jesus?" devolveu 408 resultados de busca, sem resposta. Etapa preparada localmente, SEM publicar, sobre a `main` publicada `1e82d92` (cérebro de respostas v2), na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026). Sem commit, sem envio ao GitHub, sem deploy, sem SQL, sem conta e sem gasto nesta etapa. **Não está publicado** — aguarda aprovação dele para publicar.
- **Causa, confirmada por código:** `BuscaUniversalView` sempre chamava `buscarUniversal`; `buscaTexto.ts` apaga "quem/foi" como palavras vazias e sobrava só "Jesus"; a IA só existia num botão depois de todos os resultados. No cérebro, "quem foi Jesus?" caía em tema genérico e `questionTerms` devolvia vazio (Jesus era palavra vazia), então concordância e comentários não consultavam fonte nenhuma.
- **O que mudou, só nesta etapa:** classificador puro novo `src/dalet/busca/perguntaBusca.ts` separa pergunta (quem/o que/por que/como/onde/quando/quantos, explique, liste, compare, conversa e seguimento, com informal/ditado já suportado) de busca comum (termo, nome, frase, referência e código Strong continuam busca). Pergunta identificada mostra primeiro o painel de resposta novo `src/dalet/assistant/RespostaPerguntaBusca.tsx`, que reaproveita o mesmo serviço/cérebro do Assistente (`createAssistantAiService`, sem segundo Assistente e sem chamada própria de rede), com selo, "Entendi assim", critério medido quando houver, referências clicáveis, comentários existentes com crédito/selo e limite honesto; resultados vêm depois em "Explorar no Dalet", sem substituir a resposta. Enter numa pergunta responde (não abre o primeiro resultado); a resposta só é pedida no toque em "Responder" ou no Enter, nunca digitando. Seguimento herda a pergunta anterior pelo contexto do Assistente e o painel fica montado oculto na busca comum para não perder a conversa ao apagar e redigitar. Modo de investigação que a pessoa deixou no Assistente continua valendo (só lê `dalet-assistente-modo-v1`, nunca grava). Cérebro: identidade/fato ("quem foi", "onde/quando/como era", inclusive verbo afastado) vira explicação, e assunto central sozinho (Jesus/Deus/Cristo/Senhor) volta como termo de fonte quando não há outro tema. Composição pelas entradas, sem nova aresta de fronteira: Descobrir e lupa do Leitor compõem o painel preguiçoso; a folha da busca só repassa.
- **Arquivos exatos desta etapa** (separados do acúmulo antigo da árvore, que não é lista da etapa): `src/dalet/busca/perguntaBusca.ts` (novo), `src/dalet/assistant/RespostaPerguntaBusca.tsx` (novo), `src/dalet/busca/BuscaUniversalView.tsx`, `src/dalet/busca/BuscaUniversalSheet.tsx`, `src/dalet/modules/BuscaDescobrirModule.tsx`, `src/dalet/modules/LeituraBiblicaModule.tsx`, `api/_lib/questionBrain.ts`, `scripts/check-fidelidade-perguntas.ts` (novo), `package.json` (script `fidelidade-perguntas` ligado no `check`) e este registro. Amostra visual fora da cópia: `~/workspace/amostra-fidelidade-pergunta-quem-foi-jesus-2026-12-21.html` (folha antes/depois declarada não captura; não inventa texto de resposta, que depende da IA no servidor). Sem binários, `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock` na etapa.
- **Verificação:** bateria nova `npm run fidelidade-perguntas` com 76 verificações (34 perguntas, 15 buscas comuns, seguimentos, conversa, referência dentro de pergunta, cérebro de identidade, fontes da pergunta exata em fixture com concordância real por "jesus", tela/painel/hosts e ausência de chave no cliente) e `npm run check` inteiro verde na cópia (exit 0, incluindo cérebro com 84 verificações, fronteiras, lint `tsc --noEmit` e build Vite; painel sai em pedaço preguiçoso próprio, `RespostaPerguntaBusca`).
- **Limites honestos:** sem prova no celular de Genildo; resposta de explicação/tema depende da IA no servidor (contagem/lista é medida na base, sem IA) e só é pedida no toque/Enter, não automaticamente ao terminar de digitar; frase bíblica começando com palavra de pergunta pode ser tratada como pergunta, com os resultados logo abaixo para explorar; comentários só entram quando a base existente cobre o assunto, com crédito/selo, e sem cobertura a tela declara o limite em vez de inventar.
- **Plano de volta:** voltar ao estado publicado `1e82d92` (reverter só os arquivos desta etapa e republicar esse estado), sem tocar em dados, funções ou preferências. Voltar devolve o defeito: pergunta no Descobrir vira só busca.
- **Próximo passo:** aprovação de Genildo para publicar esta etapa; silêncio não é autorização.

## Página da pergunta em revista eletrônica — LOCAL, aguardando aprovação visual de Genildo (21 dez 2026 às 15:51 -03)

- Genildo aprovou publicar a fidelidade às perguntas (etapa local anterior, acima), mas nesse modelo de página: a imagem dele de 21 dez 2026 às 15:51 -03, DALET | GENEALOGIAS — revista eletrônica, barra escura de sumário, título serifado central, subtítulo, cartões largos com imagem e texto. Por isso esta etapa visual foi preparada localmente, SEM publicar, sobre a etapa da fidelidade ainda aguardando na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026) e sobre a `main` publicada `1e82d92`. Sem commit, sem envio ao GitHub, sem deploy, sem SQL, sem conta e sem gasto. **Não está publicado** — volta para aprovação visual dele; só depois publicar fidelidade + modelo visual juntos.
- **O que mudou, só apresentação da página da pergunta:** em `BuscaUniversalView.tsx`, quando a consulta é pergunta (e só então), a página ganha cabeçalho de revista entre filetes (“Revista eletrônica de estudos bíblicos” / “DALET | PERGUNTAS” serifado central / subtítulo honesto das fontes e do selo), barra escura de sumário no padrão das Genealogias (`#14100A`, dourado `#DFB85C`, creme `#F5EBD0`) com a pergunta da pessoa como manchete serifada e capítulos numerados reais — 01 Resposta e um capítulo por área de exploração com resultado que abre no modo atual, contagem verdadeira e toque rolando ao trecho exato da página (`data-pergunta-ancora`, busca dentro da própria tela para não confundir Descobrir com a folha da lupa); sem resultado ainda, o capítulo 02 declara buscando ou nada encontrado, sem inventar capítulo. A frase de estado que repetia o sumário saiu da tela da pergunta. “Explorar no Dalet” vira abertura editorial central (“Depois da resposta”) e cada área vira cartão largo com capa própria, título serifado, descrição honesta da área e resultados dentro do cartão; o convite “No Modo Estudo” vira cartão largo tracejado sem capa, porque o assunto já está coberto nos capítulos e imagem ali repetiria motivo. Em `RespostaPerguntaBusca.tsx`, a resposta vira o artigo principal largo: capa de estudo com legenda honesta (“não retrata a resposta nem as pessoas citadas nela”), “01 · Artigo principal”, título serifado, selo como estava, síntese em leitura de revista e seções “Para conferir na Bíblia”, “Nos comentários que já existem no Dalet” e “No original” com título serifado e filete; comentários em cartão largo com autor serifado. Casca lateral verde-oliva e barra superior com paisagem intactas (não tocadas); campo de busca e chips ficam no topo como estavam, para o campo não pular enquanto a pessoa digita.
- **Imagens:** nenhuma imagem nova, nenhuma licença inventada — reuso de imagens que já existem na aplicação, conferidas uma a uma no arquivo, motivo diferente em cada uma e sem texto legível: capa da resposta `inicio-hoje-assistente-v4.webp` (caminho entre oliveiras, a mesma do Assistente na inicial) e capas por área `inicio-hoje-biblia-v4.webp` (Bíblia aberta), `inicio-descobrir-sinai-v4.webp` (montanha e tábuas lisas — original), `inicio-comunidade-v4.webp` (família à mesa — pessoas e povos), `inicio-original-01-v4.webp` (oliveira sobre colinas — lugares), `inicio-hoje-biblioteca-v4.webp` (prateleiras — Biblioteca), `inicio-cursos-v4.webp` (mestre e discípulos — comentários), `inicio-descobrir-criacao-v4.webp` (criação — assuntos), `inicio-hoje-caderno-v4.webp` (caderno e pena — suas notas) e `inicio-hoje-pesquisa-v4.webp` (pergaminho e lupa — ferramentas), todas com `loading="lazy"` e alt descrevendo a ilustração, sem fingir retrato do resultado.
- **Lógica aprovada intacta:** classificador, Enter respondendo, resposta só no toque/Enter, cérebro/serviço do Assistente, seguimento, modo deixado no Assistente, destinos, contagens, chips, convite ao Estudo e busca comum sem nenhuma mudança de comportamento — a busca comum mantém a tela anterior (sem cabeçalho, sem sumário, sem capas); conferido por diferença de código contra a etapa anterior (só apresentação, capítulos do sumário derivados dos mesmos grupos/contagens e rolagem ao capítulo). Sem componente duplicado: cabeçalho/sumário/capítulos moram na tela da busca, que conhece os grupos; o artigo mora no painel composto pelo Descobrir e pela lupa do Leitor, como já era.
- **Arquivos exatos desta etapa visual** (somados aos da etapa da fidelidade, sem reenviar o acúmulo antigo da árvore): `src/dalet/busca/BuscaUniversalView.tsx`, `src/dalet/assistant/RespostaPerguntaBusca.tsx`, `scripts/check-fidelidade-perguntas.ts` (8 verificações visuais novas) e este registro. Amostra antes/depois fora da cópia: `~/workspace/amostra-pergunta-revista-2026-12-21.html` (folha visual declarada não captura, largura de celular, sem inventar texto de resposta, contagem ou resultado; casca declarada não reproduzida). Sem binários novos, `.env`, chaves, `node_modules`, `dist`, prints ou `package-lock` na etapa.
- **Verificação:** `npm run fidelidade-perguntas` com 84 verificações (76 da fidelidade + 8 do modelo visual: cabeçalho só na pergunta, barra escura com manchete, sumário para trechos reais, capa própria por área sem repetição, artigo com legenda honesta, largura estreita e sem bastidores na tela) e `npm run check` inteiro verde na cópia (exit 0, 1.590 linhas “ok”, incluindo fronteiras, cérebro com 84, lint `tsc --noEmit` e build Vite com as capas emitidas como arquivos próprios preguiçosos).
- **Limites honestos:** conferido por código e pela folha em largura de celular (título e manchete quebram sem estourar, sumário em grade 40px + texto + seta, capas com altura fixa e corte central, cartões com `min-w-0`), sem captura do aplicativo rodando e **sem prova no celular e na web de Genildo** — no aparelho dele, a página da pergunta fica mais longa (cabeçalho + sumário + capa antes do botão Responder) e só o olho dele prova se o tamanho está bom; na folha da lupa do Leitor o mesmo modelo aparece em largura menor. Resposta continua dependendo da IA no servidor para explicação/tema e da base para contagem/lista, como já declarado.
- **Plano de volta:** voltar ao estado publicado `1e82d92` (reverter só os arquivos da fidelidade + desta etapa visual e republicar esse estado), sem tocar em dados, funções ou preferências. Voltar devolve o defeito: pergunta no Descobrir vira só busca.
- **Próximo passo:** aprovação visual de Genildo desta etapa; com o ok dele, publicar fidelidade + modelo visual juntos. Silêncio não é autorização.

## Fidelidade às perguntas + revista DALET | PERGUNTAS — aprovação de publicação (21 dez 2026 às 15:57 -03)

- Genildo aprovou em 21 dez 2026 às 15:57 -03 publicar as duas etapas locais acima juntas (fidelidade às perguntas + página da pergunta no modelo revista DALET | PERGUNTAS), sobre a `main` publicada `1e82d92`. Publicação autorizada nesta etapa; sem SQL, conta ou gasto.
- **Plano de volta:** voltar ao estado publicado `1e82d92` (reverter só os arquivos da fidelidade + modelo visual e republicar esse estado), sem tocar em dados, funções ou preferências.

## IA não funcionando — diagnóstico e correção LOCAL, aguardando aprovação de Genildo (21 dez 2026 às 16:12 -03)

- Genildo relatou em 21 dez 2026 às 16:12 -03 que a IA não estava funcionando. Diagnóstico e correção preparados localmente, SEM publicar, sobre a `main` publicada `1f08eaf`, na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026). Sem commit, sem envio ao GitHub, sem deploy, sem SQL, sem conta e sem gasto. **Não está publicado** — aguarda aprovação dele para publicar. Nenhuma senha, código, chave ou cartão foi pedido, visto ou registrado.
- **Testes ao vivo nas rotas publicadas (21 dez 2026, tarde):** contagem sem IA ("quantos versículos ocupam apenas uma linha?") respondeu em 2,4s, medida na base (418 versículos com até 6 palavras na ARC, critério declarado, nenhuma chamada de IA). "quem foi Jesus?" falhou na 1ª tentativa (502 `provider_error` em 3,4s) e respondeu na repetição em 12,6s, com a resposta primeiro. "explique Gênesis 1:1" respondeu em 56,9s. Caderno de Anotações (resumir) respondeu em 49,8s. "o que significa graça na Bíblia?" falhou após 50,5s (502 `provider_error`). Pesquisa por IA da Linha do Tempo respondeu em 12,3s com fontes consultadas. Todas as respostas de IA vieram do modelo reserva `gemini-3.5-flash-lite`, nunca do configurado `gemini-3.8-flash`.
- **Causa real, confirmada nos logs de runtime da Vercel (só códigos, sem segredo):** o provedor (Gemini) estava devolvendo 503 UNAVAILABLE e 504 em todos os modelos, de forma intermitente — sobrecarga do provedor, limite externo. Não era a chave (presente e válida em Production: a IA respondeu; nenhum erro de chave inválida, cota 429 ou modelo 404 apareceu), não era a pergunta e não era a contagem (que nem chama a IA). O código amplificava: cada modelo esperava até 45s um depois do outro, sem orçamento total, numa função de 60s — por isso a espera passava de 50s, encostava no teto da função e a tela só via "A IA não respondeu agora", sem dizer que era o provedor.
- **Correção mínima local, só no provedor compartilhado:** orçamento total de 50s para todas as tentativas somadas (abaixo dos 60s da função), teto de 25s por modelo, segunda rodada curta com pausa breve quando todos falham rápido com 503 (a janela em que o provedor volta), modelo indisponível (404) fora da segunda rodada, resposta vazia sem bloqueio tenta o próximo modelo (bloqueio declarado continua erro imediato) e mensagem honesta de limite externo quando esgota: "O provedor da IA está sobrecarregado agora… Não é a sua pergunta: tente de novo em instantes", com `Retry-After` de 30s. A Pesquisa por IA da Linha do Tempo passa o orçamento total dela (25s + 20s enxuta, como já era o desenho). Limites por IP (8/minuto, 80/dia), origem, validação, fundamentação nas bases, selos e telas intactos.
- **Arquivos exatos desta etapa:** `api/_lib/aiProvider.ts`, `api/_lib/aiHandlers.ts` (só repassar o orçamento total), `scripts/check-cerebro-respostas.ts` (3 provas novas com cliente falso: 503 em todos e sucesso na 2ª rodada; modelo pendurado para no orçamento e declara sobrecarga; 404 sem segunda rodada) e este registro. Sem binários, `.env`, chaves, `node_modules`, `dist` ou prints na etapa.
- **Verificação:** `npm run cerebro-respostas` com 87 verificações (84 + 3 novas) e `npm run check` inteiro verde na cópia (exit 0, incluindo fronteiras, fidelidade, linha do tempo com a prova antiga do reserva, lint `tsc --noEmit` e build Vite).
- **Limites honestos:** a correção não faz o provedor parar de devolver 503/504 — se a sobrecarga continuar, a IA ainda pode falhar, mas falha dentro do tempo, tenta de novo sozinha uma rodada curta e a tela diz a verdade (provedor sobrecarregado, não a pergunta). Sem prova no celular de Genildo; os tempos ao vivo acima são do estado publicado antes desta correção. A listagem de variáveis da Vercel travou nesta sessão e não foi repetida; a presença da chave foi provada pelo funcionamento, sem ver valor nenhum.
- **Plano de volta:** voltar ao estado publicado `1f08eaf` (reverter só os arquivos desta etapa e republicar esse estado), sem tocar em dados, funções ou preferências. Voltar devolve a espera de 45s por modelo sem orçamento total.
- **Próximo passo:** aprovação de Genildo para publicar esta etapa; silêncio não é autorização.

## IA sobrecarregada — aprovação de publicação (21 dez 2026 às 16:22 -03)

- Genildo aprovou em 21 dez 2026 às 16:22 -03 publicar a correção local da IA acima (orçamento total de 50s, teto de 25s por modelo, segunda rodada curta quando todos falham rápido com 503 e mensagem honesta de sobrecarga do provedor), sobre a `main` publicada `1f08eaf`. Publicação autorizada nesta etapa; sem SQL, conta ou gasto. Nenhuma senha, código, chave ou cartão foi pedido ou registrado.
- **Arquivos exatos:** `api/_lib/aiProvider.ts`, `api/_lib/aiHandlers.ts`, `scripts/check-cerebro-respostas.ts` e este registro.
- **Plano de volta:** voltar ao estado publicado `1f08eaf` (reverter só os arquivos desta etapa e republicar esse estado), sem tocar em dados, funções ou preferências. Voltar devolve a espera de 45s por modelo sem orçamento total.

## DALET | NOMES — Dicionário de Nomes Bíblicos, lote 1 LOCAL, aguardando aprovação de Genildo (21 dez 2026 às 16:31 -03)

- Genildo aprovou em 21 dez 2026 às 16:31 -03 **preparar** o Dicionário de Nomes Bíblicos. Preparado localmente, SEM publicar, sobre a `main` publicada `4dfe550`, na cópia `~/workspace/dalet-tempos-lote7` (confirmação dele ciente do risco sobre a cópia às 20:26 de 19 dez 2026). Sem commit, sem envio ao GitHub, sem deploy, sem SQL, sem conta e sem gasto. **Não está publicado** — aguarda aprovação dele para publicar. Nenhuma senha, código, chave ou cartão foi pedido, visto ou registrado.
- **Auditoria antes de construir (sem duplicar):** Personagens já tem fichas de pessoas, Genealogias as linhagens, Povos os 15 povos, Atlas os lugares no mapa, Strong o léxico do original com ocorrências medidas na base e a busca universal já indexa o acervo. O módulo novo é só o significado do nome e aponta para esses destinos quando eles já existem (vínculo no cartão), sem copiar conteúdo deles. Easton/Smith/ISBE não entraram neste lote (não conferidos um a um); só Hitchcock.
- **Fonte e licença conferidas na própria fonte (21 dez 2026):** Roswell D. Hitchcock, "An Interpreting Dictionary of Scripture Proper Names", em *Hitchcock's New and Complete Analysis of the Holy Bible* (Nova York: A. J. Johnson, 1874, c.1869, pp. 1104–1113); texto eletrônico da Christian Classics Ethereal Library (CCEL), digitalizado por Brad Haugaard, declarado em domínio público na página da fonte (https://www.ccel.org/h/hitchcock/bible_names/title.html). A fonte declara mais de 2.500 nomes e que alguns nomes hebraicos de significado incerto ficaram de fora dela.
- **Cobertura real, sem fingir:** estrutura completa da revista DALET | NOMES (capa, sumário editorial, índice A–Z com contagem por letra, busca com/sem acento também pelo nome da fonte e pelo significado, filtro pessoa/lugar/povo/outro, cartão com selo "Tradução por IA, não revisada", original hebraico/grego + transliteração + Strong só onde confirmado, referências clicáveis na mesma janela flutuante das Genealogias com retorno exato do Leitor, opção "mostrar significado na fonte (inglês)" salva neste aparelho) e **amostra verificável de 61 verbetes em 22 letras** (A–Z menos K, W, X, Y, que aparecem tracejadas e declaradas sem verbete neste lote). Cada significado foi conferido no texto da fonte; nome em português só com correspondência segura; incerteza declarada no cartão onde a fonte só remete a outro verbete (Maria→Miriã) ou a etimologia é debatida (Arão, Canaã, Corinto, Ester, Faraó, Golias, Herodes, Israel, Jerusalém, José, Miqueias, Nazaré, Rute, Uzias, Vasti, Zacarias). Ocorrências não são estimadas aqui: o botão Strong abre o verbete com a contagem medida na base. Dados leves e preguiçosos (módulo lazy, índice da busca só na primeira busca), sem SQL nesta etapa.
- **Busca universal:** os 61 verbetes entram no índice estático com selo de tradução por IA e destino tipado novo `nome`, abrindo o verbete exato na letra dele. Isso exigiu uma aresta nova revisada à mão na baseline de fronteiras (`busca -> nomes/nomesData`), mesmo padrão das outras fontes que o índice já lê; a zona `nomes` entrou na cerca como feature isolada.
- **Arquivos exatos desta etapa:** novos `src/dalet/nomes/nomesData.ts`, `src/dalet/nomes/NomesWorkspaceView.tsx`, `src/dalet/modules/DicionarioNomesModule.tsx`, `scripts/check-nomes.ts`; editados `src/dalet/core/navigation.ts`, `src/dalet/core/modulesRegistry.ts`, `src/dalet/core/navigationMenuData.ts`, `src/dalet/core/destinos.ts`, `src/dalet/components/retornoRevista.ts`, `src/dalet/components/CentralWorkspace.tsx`, `src/dalet/busca/buscaIndiceEstatico.ts`, `scripts/check-fronteiras.mjs`, `scripts/fronteiras-baseline.json` (+1 aresta revisada), `scripts/check-modo-app.ts` (34→35 módulos), `package.json` (prova `nomes` ligada no `check`) e este registro. Amostra antes/depois fora da cópia: `~/workspace/amostra-dalet-nomes-lote1-2026-12-21.html` (folha visual declarada não captura, cores e textos dos valores do código). Sem binários, `.env`, chaves, `node_modules`, `dist` ou prints na etapa.
- **Verificação:** `npm run nomes` ok (61 verbetes, 22 letras, ids únicos, referências dentro dos livros/capítulos reais, Strong H/G com original, busca com/sem acento e ligações) e `npm run check` inteiro verde na cópia (exit 0, 1.593 linhas "ok", incluindo fronteiras, modo com 35 módulos, lint `tsc --noEmit` e build Vite).
- **Limites honestos:** 61 de mais de 2.500 nomes — o restante entra letra a letra em lotes seguintes, cada um com aprovação própria; tradução dos significados por IA não revisada (selo na tela e na busca); sem prova no celular e na web de Genildo, sem captura do aplicativo rodando (só a folha visual declarada).
- **Plano de volta:** voltar ao estado publicado `4dfe550` (reverter só os arquivos desta etapa e republicar esse estado), sem tocar em dados, funções ou preferências; a opção salva "mostrar fonte" fica órfã e inofensiva neste aparelho.
- **Próximo passo:** aprovação de Genildo para publicar este lote 1; depois, lotes por letra até completar a fonte. Silêncio não é autorização.

- **Aprovação para publicar:** Genildo aprovou publicar o lote 1 DALET | NOMES em 21 dez 2026 às 16:37 -03, sobre a `main` publicada `4dfe550`. Publicação só dos arquivos exatos desta etapa listados acima, em lotes pequenos direto na `main`, depois deploy manual de produção na Vercel a partir do commit final e verificação HTTP do endereço principal. Plano de volta: voltar a `4dfe550` (reverter só os arquivos desta etapa e republicar esse estado), sem tocar em dados, funções ou preferências. Sem prova no celular/web de Genildo.
