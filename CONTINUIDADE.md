# Dalet Estudos — Documento de Continuidade

**Última atualização:** 12 dez 2026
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
- **Descobrir/Busca:** campo "Buscar na Bíblia e no acervo", abas Para você / Esboços / Original / Estudos, 29 cartões de vitrine do original com tradução PT e ocorrências reais, busca real por palavra PT, referência ("Romanos 8:1"), código Strong, transliteração e significado PT. Esboços/Estudos mostram só notas reais do usuário, senão estado honesto.
- **Pesquisa Avançada:** real (palavra, expressão, número Strong, referência com parser em português, raízes via morfologia, referências cruzadas). Ferramenta "tema" segue sem base (0 itens, mensagem honesta).
- **Estudo & Exegese / Laboratório de Exegese:** real para qualquer versículo — texto e comparação ARC × CVC, todas as palavras no original com morfologia/categoria/significado PT/ocorrências, referências cruzadas reais, sequência morfológica. A parte de IA e o gênero/contexto editorial mostram estado honesto onde não há base.
- **Caderno de Estudos:** real, salvo em `localStorage` no aparelho (criar/editar/buscar/excluir, referência com parser PT, "Abrir no Leitor"). Sem sincronização na nuvem (precisa de login).
- **Referências Cruzadas (módulo):** real via RPC. A base não classifica a natureza da ligação (citação/alusão/tipologia), então tudo sai como relação temática com justificativa explícita — não inventar classificação.
- **Tela inicial (redesenhada em 12 dez 2026, pedido de Genildo a partir dos prints do Strong):** colorida, com imagens e seções reveladas pelo scroll, só com dados reais — saudação + busca que abre o Descobrir com o termo; "Continue lendo" com a posição real salva; Palavra de hoje (versículo real ARC do Supabase, determinístico pelo dia do ano, abre no Leitor); atalhos coloridos (Bíblia, Interlinear, Strong, Descobrir, Pesquisa, Caderno, Ouvir, Morfologia); cartões do original da vitrine real do Descobrir; **quiz bíblico em português brasileiro em 3 níveis escolhidos pelo usuário** (baixo/crianças, médio/adolescentes e jovens, avançado/adultos e estudantes — pedido de Genildo em 12 dez 2026, substituindo o quiz do original): rodadas de 10 perguntas sorteadas sem repetir na rodada, alternativas embaralhadas, placar, feedback imediato com referência e botão "Abrir no Leitor"; perguntas geradas das bases reais (completar/identificar versículo com texto ARC do Supabase, catálogo dos 66 livros, fatos bíblicos curados sempre com referência comprobatória; no avançado também significado no original em português da base Strong PT com selo "PT · IA", contagens reais de ocorrências e referências cruzadas reais com atribuição OpenBible); sem fingir IA escolhendo idade — quem escolhe o nível é o usuário (`src/dalet/services/quizService.ts` + `src/dalet/components/QuizBiblico.tsx`; reformulado e **publicado no link em 12 dez 2026 à tarde**, com aprovação de Genildo); "Sua semana" a partir do histórico real de leitura do aparelho (sem fingir sequência); Descobrir com arte clássica em domínio público via Wikimedia Commons e crédito visível em cada cartão (Michelangelo, Rembrandt, Doré, Caravaggio, Carl Bloch — se a imagem não carregar, o gradiente sustenta o cartão); "Retome de onde parou" com marcações/notas/favoritos reais do aparelho. Comunidade, Cursos e Harpa aparecem como **"Em preparação"**, sem conteúdo fingido.

### O que ainda é demonstração ou estado honesto (não fingir que está pronto)

- **Comentários bíblicos** (módulo e aba do painel do Leitor): sem base; RPC `dalet_commentary_library_search` não existe. Exceção inicial: a folha Descobrir ganhou seção "Comentário" com 22 seções do Matthew Henry condensado (domínio público, resumo/tradução nossa, crédito e selo na tela — ver atualização do fim da tarde de 12 dez 2026 no fim deste documento; publicada em 12 dez 2026, commit `7c3595fb`; depois ampliada para acordeão de vários autores — ver fim do documento).
- **Mapas/Atlas, História/Cronologia, Arqueologia, Personagens, Calendário, Civilizações, Genealogias, Tabernáculo, Simbolismo:** módulos existem, RPCs não; caem para dados demonstrativos embutidos ou estado honesto.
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
2. Push dos arquivos alterados/novos para o GitHub (`main`). **Não** subir `node_modules/`, `dist/`, `.env`, chaves nem os lotes grandes de dados (seção 5.3).
3. Deploy na Vercel a partir do Git (projeto `dalet-estudos`). As variáveis `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` já estão configuradas para production + preview; se um dia mudarem, é preciso rebuild.
4. Aguardar o deploy ficar READY e **verificar ao vivo** antes de reportar: página responde, e a funcionalidade alterada funciona (ex.: Gn 1:1, H1254, busca). Declarar a largura de tela verificada — o teste de toque no celular de verdade é feito por Genildo no aparelho dele.

### 5.3 Importar dados no Supabase (disciplina que funcionou)

1. Prepare a migration SQL **idempotente** (rodar duas vezes não quebra nem duplica) e os lotes de dados em arquivos pequenos o bastante para o SQL Editor no celular. Lotes de ~550–600 KB / 20.000 linhas simples funcionaram; tokens do interlinear precisaram de arquivos de 2.000 linhas. Um lote grande demais pode mostrar "Success" no celular **sem importar nada** — já aconteceu.
2. Entregue **um arquivo por vez** para Genildo rodar no SQL Editor, dizendo a contagem total esperada depois dele.
3. **Verifique a contagem e a fronteira no servidor** (leitura via anon: `GET /rest/v1/<tabela>?select=...` com `Prefer: count=exact`, lendo `Content-Range`; RPCs via `POST /rest/v1/rpc/<nome>`) antes de entregar o próximo. Nunca confie só no "Ok"/"Success" do celular.
4. Migrations já aplicadas, em ordem: `001` base Strong, `002` RPCs, `003` interlinear, `004` correção de desempenho da morfologia, `005` status da tradução PT, `006` exibição PT nas RPCs, `007` categoria/raiz/derivação, `008` referências cruzadas. A próxima é a `009`.

**O que NÃO está no GitHub:** os lotes grandes de dados — interlinear (~160 MB nos 45 lotes originais; a pasta local `supabase/phase2-interlinear/data/` é ainda maior com os arquivos divididos), e por tamanho também ficaram fora outros lotes e o `package-lock.json` regenerado. Para regenerar: `supabase/phase2-interlinear/import_interlinear.py` (interlinear, a partir de MorphHB/MorphGNT), `supabase/cross-references/generate_cross_references.py` (OpenBible.info), `supabase/import_strong.mjs` (Strong), geradores em `supabase/phase1-pt/`. Os dados já estão no Supabase; os lotes só são necessários para recriar o banco do zero — nesse caso, suba-os via Release do GitHub ou Git LFS, não no repositório comum.

### 5.4 Relatórios (leia o da etapa antes de mexer nela)

Na raiz: `ANALISE-DALET.md` (análise inicial), `TESTE-APP.md`, `ROADMAP-STRONG.md`, `DEPLOY.md`, `FASE1-PT-PLANO.md`, `DESCOBRIR-BUSCA.md`, `ESTUDO-EXEGESE.md`, `REVISAO-PAINEL-PALAVRA.md`, `PESQUISA-AVANCADA.md`, `CADERNO-ESTUDOS.md`, `LIGACAO-INTERLINEAR.md`, `AJUSTE-BASE-NOVA.md`, `CORRECAO-NPM-INSTALL.md`, `AUDIO-CAPITULO-FASE3A.md`, `LEITOR-NAVEGACAO-LIMPA.md`, `LEITOR-ANOTACOES.md`, `FASE4-COMENTARIO-MATTHEW-HENRY.md` (licença verificada e plano do piloto, aguardando decisão) e os `LEITOR-*.md` (destaque/compartilhar, seletor de livros, palavra clicada, modelo Strong, topo limpo, abertura, etapas, grade/fonte 18). Em `supabase/`: `README_SUPABASE_STRONG.md`, `RESUMO_STRONG.md`, `phase2-interlinear/README_FASE2.md`, `phase1-pt/README_FASE1_PT.md`, `cross-references/README_REFERENCIAS_CRUZADAS.md`. Validadores locais (PGlite) acompanham cada base: `validate_*.mjs`.

## 6. Decisões e regras combinadas com Genildo

Estas regras vieram de testes reais dele no celular. Não as desfaça sem ele pedir:

1. **Telas firmes:** nenhuma rolagem horizontal no celular, em nenhuma tela. Conteúdo quebra linha e cabe na largura.
2. **Painéis abrem de baixo para cima** (bottom sheet), por cima de tudo quando preciso (camadas do `DaletBottomSheet`: `sheet` z-50, `top` z-80, `max` z-100, com portal no body). O seletor de livros fica na camada máxima.
3. **Seletor de livros em etapas e grade:** tocar no título do livro abre os 66 livros em grade de cartões (como capítulos/versículos), depois capítulos, depois versículos. Áreas de toque grandes (≥48px).
4. **Fontes grandes e legíveis**, com padrão de leitura **18px ajustável pelo usuário** (Aa) e salvo no aparelho. A palavra original no painel é gigante; o português, menor acima dela.
5. **Nenhum item sem resposta:** nada de "não categorizado" quando o dado existe; e onde o dado não existe, dizer isso honestamente em vez de inventar.
6. **Tudo da palavra na tela, revelado pelo scroll:** ao abrir o painel, a palavra original gigante já está visível no topo; descendo vêm significados, ocorrências e referências cruzadas no final, sem nada cortado nem escondido.
7. **Topo do Leitor limpo, com anotações acessíveis:** propriedades do versículo só aparecem ao tocar no versículo; nada duplicado na barra fixa. Decisão de Genildo (12 dez 2026, modelo Strong): estrela e ícone de anotações ficam acessíveis na tela do texto — o ícone de anotações abre o modo de anotações (marcador/borracha/desfazer/nota escrita).
8. **Nada de conteúdo inventado como pronto:** estudos, comentários, notas e classificações só entram com base real e fonte/licença verificadas; demonstração tem que estar rotulada como demonstração.
9. **Tradução da SBB nunca copiar nem consultar** para conferir tradução. Fontes usadas são domínio público ou licença aberta, com atribuição quando exigida (ex.: OpenBible.info CC BY 4.0).
10. **Segurança:** chaves secretas nunca no chat, no código ou em relatórios; escrita no banco só via SQL rodado por Genildo; IA só com chave no servidor.
11. **O app final mantém todas as telas** das fotos do Google AI Studio (Início, Bíblia, Curso, Esboços, Estudos, Eu; menu lateral completo; painel Estudo do Versículo). A prévia de 4 abas feita no caminho não é o app final.
12. **Publicação com aprovação:** propor a mudança, Genildo aprova, publica e verifica ao vivo antes de reportar.
13. **Nada de bastidor na tela (12 dez 2026):** elemento interno de sistema/desenvolvimento não aparece para o usuário — saiu o botão "Painel contextual" do topo (o painel de detalhes continua abrindo ao selecionar uma ferramenta), o menu não tem mais "Sistema Visual"/"Ambiente & sistema"/"Arquitetura modular" e os textos visíveis não citam Supabase, RPC nem "micronúcleo". Selos de honestidade ("PT · IA", "Piloto editorial · não revisado", "Em preparação") ficam.

## 7. Roteiro do que falta (na ordem; detalhe em ROADMAP-STRONG.md)

Já concluídos do roteiro original: **Fase 1** (verbetes em português — falta a parte por palavra e a revisão humana), **Fase 2** (tela Descobrir/Busca), **Fase 3A** (áudio do capítulo com síntese de voz do aparelho), **referências cruzadas** (que estavam na Fase 7) e o **modo de anotações do Leitor** (modelo Strong). Áudio gravado por voz humana (Fase 3B) é opcional e só entra se Genildo decidir licenciar/contratar. Próximos passos, na ordem combinada:

1. **Conteúdo editorial (Fase 4)** — próximo passo único do roteiro. Licença já verificada em 12 dez 2026 (ver `FASE4-COMENTARIO-MATTHEW-HENRY.md`, ainda só local): a tradução em português do Matthew Henry é da CPAD, com direitos reservados — **não copiar nem consultar**, mesma regra da SBB; o original em inglês é domínio público e a edição condensada (66 livros, 3.571 seções) é o tamanho certo para começar, com tradução própria do Dalet e selo "PT · IA — não revisado". Proposta aguardando decisão de Genildo (pergunta feita em 12 dez 2026, 10:34 -03): piloto pequeno com Gênesis 1, Salmo 23 e João 1 no painel Comentários antes de traduzir o restante. Depois: estudos/aulas/esboços/perguntas/raio-X próprios com formato fixo, autor e revisão. É a fase mais longa e depende de pessoas, não de código.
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

**Fechamento da tarde de 12 dez 2026:** as cinco entregas acima (quiz em português em 3 níveis, Descobrir de verdade com painéis só de baixo para cima, Palavra de hoje compartilhável, cartões da tela inicial ilustrados e subtítulos de seção nos 66 livros) foram **aprovadas por Genildo uma a uma e publicadas no link** na mesma tarde; o que falta é a conferência de toque dele no celular. Continuam pendentes, sem resposta e sem consentimento presumido: (a) trocar o nome visível "Gemini" por só "IA" nas telas de IA (mapa em `PENDENTE-GEMINI-CONTINUIDADE.md`, só local); (b) o piloto do Matthew Henry condensado (Gn 1, Sl 23, Jo 1) da Fase 4 (licença verificada em `FASE4-COMENTARIO-MATTHEW-HENRY.md`, só local). Esta correção de registro do CONTINUIDADE é local e deve ir no próximo push que Genildo aprovar, sem pedir uma aprovação separada só para ela.

**Atualização (12 dez 2026, fim da tarde — aprovada e publicada, commit `7c3595fb`, deploy `dpl_AHZZQqN38ss9S5yULQpJyGfCrhUn` READY):** **seção "Comentário" na folha Descobrir**, a pedido de Genildo (sentiu falta de um comentário sobre o assunto/passagem na descoberta, com base em comentaristas conhecidos e crédito do livro logo abaixo). Fonte: **Matthew Henry (1662–1714), comentário condensado** (*Concise Commentary on the Bible*), original em inglês em **domínio público**, conferido no texto integral do Internet Archive (declarado domínio público no próprio arquivo). Cada texto é **resumo/tradução nossa a partir desse original livre**, com crédito na tela ("Matthew Henry (1662–1714) · Comentário condensado da Bíblia · original em inglês em domínio público") e selo honesto ("Resumo/tradução nossa a partir do original · não revisado"). A tradução brasileira da CPAD **não foi copiada nem consultada** (mesma regra da SBB). Cobertura inicial: **22 seções** em `src/dalet/data/classicCommentary.ts` — Gênesis 1 inteiro (8 seções), Salmo 23, João 1 (1:1–5, 6–14, 15–18), os cartões do Descobrir da home (Lc 15:11–16/17–24/25–32, Êx 20:1–2/3–11, Mt 9:9, Mc 4:35–41, 1Sm 17:40–47, Mt 5:3–12) e Rm 8:28–31; a seção aparece na folha Descobrir entre "Sobre o livro" e as palavras-chave. Passagem sem cobertura mostra estado honesto ("comentário em preparação para esta passagem"), nunca texto inventado. Caminho para os 66 livros: traduzir/resumir as 3.571 seções do condensado em lotes por livro (mesmo método dos verbetes Strong), importar no Supabase na disciplina de sempre e ligar também o painel Comentários do Leitor — decisão/ritmo de Genildo. O módulo/aba Comentários do Leitor continua sem base (RPC inexistente). Validado localmente: tsc 0 erros, build OK.


**Atualização (12 dez 2026, fim da tarde — acordeão de comentaristas, local, aguardando aprovação para publicar):** a pedido de Genildo, a seção "Comentário" da folha Descobrir virou **acordeão de vários comentaristas em domínio público**: Matthew Henry aberto primeiro, os outros autores fechados só com nome/anos/obra; tocar num autor fecha o aberto e abre o dele (um aberto por vez, alvo de toque de 52px, `aria-expanded`). Entraram, além das 22 seções do Henry: **Jamieson, Fausset e Brown** (1871, 10 seções — mesmas passagens; edição eletrônica CCEL declarada domínio público), **Albert Barnes** (1798–1870, 7 seções — Salmo 23 + passagens do NT; Barnes escreveu o NT inteiro e, no AT, só Jó/Salmos/Isaías/Daniel, por isso ele **não** entra em Gn 1/Êx 20/1Sm 17, onde o texto da coleção completa é de outros autores), **John Wesley** (1703–1791, 6 seções do NT, conferidas no CCEL) e **Charles H. Spurgeon** (1834–1892, Salmo 23, *O Tesouro de Davi*, conferido no Spurgeon Archive). Total: **46 seções** em `src/dalet/data/classicCommentary.ts` (estrutura por autor: `CLASSIC_COMMENTARY_AUTHORS` + `classicCommentariesFor`), acordeão em `PassageDiscoverSheet.tsx`. Cada texto é resumo/tradução nossa do original livre, com crédito do autor/obra e selo "não revisado" na tela; nenhuma tradução protegida foi copiada ou consultada. Passagem sem nenhum autor mostra o estado honesto; autor sem cobertura na passagem simplesmente não aparece. **Relação completa de comentaristas em domínio público** (conferidos × candidatos futuros, com obra, cobertura, idioma e fonte livre): `COMENTARISTAS-DOMINIO-PUBLICO.md` na raiz — primeira leva sugerida para crescer: Clarke, Gill, Keil & Delitzsch (AT), Calvino (só tradução inglesa antiga), Mackintosh (Pentateuco, citado por Genildo); método em lotes por livro + Supabase, como nos verbetes Strong. Validado localmente: `npx tsc --noEmit` 0 erros, `npm run build` OK. **Não publicado** — aguardando aprovação de Genildo; depois de publicar, conferir no celular: Henry aberto, tocar troca o aberto, crédito/selo em cada autor.

**Atualização (12 dez 2026, fim da tarde — cor dos subtítulos, local, aguardando aprovação para publicar):** a pedido de Genildo, os subtítulos de seção no Leitor ganharam cor própria da paleta para diferenciar claramente o subtítulo (editorial) do texto bíblico: novo token `--dalet-wine` em `dalet-theme.css` — **vinho/bordô #7A2434** no tema claro (contraste 9,0:1 sobre o marfim) e **vinho claro #E8A3AD** no tema escuro (8,8:1 sobre o fundo), aplicado no `h3` do subtítulo em `LeituraBiblicaModule.tsx`, mantendo fonte serifada semibold, tamanho (um ponto menor que o texto, acompanha o Aa, mínimo 15px) e espaçamento. Antes era verde-oliva escuro, quase igual à tinta do texto. A nota de rodapé sobre a fonte dos subtítulos continua discreta em cinza. Validado: `npx tsc --noEmit` 0 erros, `npm run build` OK. **Não publicado** — aguardando aprovação de Genildo.
