# Core e fronteiras de módulos — mapa

Isolamento do core (15 dez 2026, aprovado por Genildo): Lote 1 criou a cerca
automática e o CI; Lote 2 criou a pasta `src/dalet/core/` com os contratos do
núcleo; Lote 3 criou o portal de dados único no core e o Lote 4 deu ao Strong
dono único no core (preparado localmente, aguardando aprovação de
Genildo para publicar). Este documento é o mapa; a cerca é `scripts/check-fronteiras.mjs`
(`npm run fronteiras`), rodada também no CI (`.github/workflows/ci.yml`).
Nada aqui muda comportamento nem tela: é proteção e organização para os lotes
seguintes do isolamento.

## O core isolado: `src/dalet/core/` (Lote 2)

Os contratos que todas as áreas compartilham moram agora numa pasta só, sem
depender de ferramenta, entrada nem das pastas do núcleo antigo:

| Arquivo | Contrato |
|---|---|
| `navigation.ts` | Tipos de navegação e de módulo (`DaletModuleId`, `DaletToolItem`, `DaletModuleDefinition`, `DaletModuleProps`…) |
| `navigationHistory.ts` | Pilha de navegação (voltar/avançar) e retrato de página |
| `navigationMenuData.ts` | Categorias e itens do menu de navegação |
| `modulesRegistry.ts` | Registro central dos 34 módulos com `React.lazy` (raiz de composição) |
| `iconName.ts` | Tipo `DaletIconName` (a implementação visual fica em `ui/DaletIcons.tsx`) |
| `appAppearance.ts` | Aparência da letra do app (escala e estilo, salvos no aparelho) |
| `homeTheme.ts` | Tema do app (claro/linho/escuro/preto, salvo no aparelho) |
| `biblicalContext.ts` | Contexto bíblico compartilhado (`BibleTranslationId`) |
| `studyContextBridge.ts` | Entrega de contexto de estudo entre módulos (handoff) |
| `biblicalBooks.ts` | Catálogo dos 66 livros (veio de `data/` no Lote 3) |
| `dataPortal.ts` | Portal de dados único: Supabase REST/RPC direto com `fetch`, sem a biblioteca cliente no pacote, cabeçalhos, configuração, cache opt-in, cancelamento e erro tipado (Lote 3; biblioteca fora do cliente em 15 dez 2026) |
| `strongService.ts` | Dono único do Strong: verbete, busca, linhas da tabela, RPCs de léxico, cache e resultado tipado que separa falha de ausência (Lote 4) |
| `interlinearService.ts` | Dono único do interlinear: tipos do token e consulta de versículo/capítulo pelo portal de dados, para Leitor, Exegese e módulo consultarem sem importar a ferramenta (arquitetura lote 3) |
| `bibleReference.ts` | Reconhecimento leve de referência bíblica ("Romanos 8:1") |
| `workspaceContrato.ts` | Contratos do Workspace multijanelas (contexto de painel, modelos, configuração), lidos também pelo cabeçalho do Leitor (arquitetura lote 5) |

Regras desta pasta, cobradas pela cerca:

- `core/` não importa módulo de entrada, ferramenta nem as pastas do núcleo
  antigo (`components`, `navigation`, `registry`, `services`, `types`, `ui`,
  `interfaces`, `data`).
- Única exceção de desenho: `core/modulesRegistry.ts` importa as entradas
  somente com `import()` preguiçoso (`React.lazy`); import estático ali é
  proibido, para o pacote inicial não arrastar os 34 módulos.
- A ponte temporária para `data/` foi resolvida no Lote 3: o catálogo dos 66
  livros mora em `core/biblicalBooks.ts` (o lugar antigo reexporta) e a cerca
  agora proíbe `core/` → `data/` também.
- Sem arquivo `index.ts` de barril de propósito: importar direto do arquivo
  do contrato evita arrastar o registro de módulos para quem só quer um tipo
  e protege o pacote inicial.

Os lugares antigos (`types/navigation.ts`, `navigation/navigationHistory.ts`,
`navigation/navigationMenuData.ts`, `registry/modulesRegistry.ts`,
`services/appAppearance.ts`, `services/homeTheme.ts`,
`services/studyContextBridge.ts`, `services/bibleReference.ts`) viraram
reexportações temporárias de uma linha, para nenhum importador quebrar de uma
vez. Importador novo importa de `core/` direto; os atalhos saem nos lotes
seguintes, quando os importadores migrarem. `ui/DaletIcons.tsx` e
`services/biblicalTextService.ts` também reexportam os tipos que saíram
deles (`DaletIconName` e `BibleTranslationId`).

## O núcleo antigo (ainda zona core da cerca)

O resto do núcleo continua espalhado nestas pastas de `src/dalet/`, que com
`core/` formam a zona **core** da cerca, até os lotes seguintes darem casa a
cada parte:

| Pasta | Papel hoje |
|---|---|
| `components/` | Casca (shell), cabeçalho, menu, folhas e peças do Leitor |
| `services/` | Dados e regras compartilhadas (texto bíblico, Strong, música…) |
| `ui/` | Primitivas visuais (botão, folha inferior, ícones) |
| `interfaces/` | Pontes declaradas entre áreas |
| `data/` | Acervo compartilhado (livros, comentários clássicos, catálogos) |
| `navigation/`, `registry/`, `types/` | Só as reexportações temporárias do Lote 2 |

## O que é módulo e o que é ferramenta

- **Entrada** (`modules/`): um arquivo por módulo da tela (34 módulos). A entrada
  compõe a sua ferramenta e o core; entrada não importa outra entrada.
- **Ferramenta/domínio (feature)**: `archaeology`, `atlas`,
  `biblioteca`, `calendar`, `characters`, `chronology`, `civilizations`,
  `commentary-library`, `concordance`, `cross-references`, `exegesis`,
  `genealogies`, `greek-lexicon`, `hebrew-lexicon`, `hermeneutics`,
  `interlinear`, `morphology`, `notes`, `symbolism`, `syntax`, `tabernacle`,
  `translation-comparator`. Várias já têm `contracts.ts` e provedor
  próprios — é o desenho certo, ainda não uniforme.
- **Composição**: `centro/` (bancadas do Centro de Estudos, lote 1 da
  arquitetura), `workspace/` (ambiente multijanelas, lote 4), `busca/`
  (busca universal) e `assistant/` (assistente), estes dois no lote 6.
  Composição compõe as vistas/acervos das ferramentas como uma entrada,
  sem ser módulo da tela e sem base de conteúdo própria: pode importar
  ferramenta e core; não importa entrada, e ferramenta nem core
  importam composição. Busca universal e assistente são agregadores por
  desenho — o índice da busca e a recuperação de fontes do assistente
  leem todas as ferramentas; nenhuma ferramenta os importa (só entradas
  e o painel do Workspace os compõem).
- **Servidor** (`api/`): fronteira limpa, chave de IA só no servidor. De `src/`
  só pode importar a zona `data` (acervo compartilhado) e o catálogo dos
  66 livros do core (`core/biblicalBooks.ts`, contrato compartilhado).

## Regras da cerca

1. Entrada não importa entrada (`modules/` → `modules/` é proibido).
2. Core não importa ferramenta nem entrada. Única exceção de desenho:
   `core/modulesRegistry.ts` importa as entradas somente com `import()`
   preguiçoso (`React.lazy`); import estático de módulo no registro é proibido.
3. `core/` não importa as pastas do núcleo antigo (`components`, `navigation`,
   `registry`, `services`, `types`, `ui`, `interfaces`, `data`).
4. Ferramenta não importa outra ferramenta nem entrada; fala com o core.
   Composição (`centro/`, `workspace/`, `busca/`, `assistant/`) pode
   importar ferramenta e core;
   composição não importa entrada, e ferramenta nem core importam
   composição (`core->composicao` entrou na cerca no lote 4).
5. `api/` só importa `data` de `src/` e o catálogo `core/biblicalBooks.ts`.
6. Supabase/REST (`/rest/v1`) no cliente só no portal de dados designado
   (`core/dataPortal.ts`); fora dele, só os arquivos da lista permitida da
   baseline (hoje só 1 do servidor `api/`). A biblioteca cliente do
   Supabase não entra em `src/` (velocidade da abertura, 15 dez 2026):
   o portal fala REST/RPC direto e a biblioteca fica só no servidor.
   Lugar novo chamando o banco fora do portal quebra a cerca.
7. Strong (Lote 4): no cliente, só `core/strongService.ts` consulta a
   tabela `strong_entries` e as RPCs de léxico hebraico/grego. Ficha,
   concordância, busca, Workspace, léxicos, morfologia, exegese e
   assistente pedem ao dono; as amostras demonstrativas de fallback
   continuam em `services/strongLexiconService.ts`, sem consulta. O
   servidor (`api/`) é fronteira separada, com variáveis próprias, e
   consulta a mesma tabela pela sua via — o contrato compartilhado é o
   formato da base, não código. Ocorrências por código na concordância
   continuam do domínio da concordância (RPC própria), não do Strong.
8. Grafo do servidor (correção da IA, 15 dez 2026): todo import relativo
   de valor alcançável de `api/` tem extensão explícita (`.ts`). O Node
   ESM da Vercel não resolve import sem extensão: um único
   `export * from '../core/biblicalBooks'` na reexportação em `data/`
   derrubou todas as rotas `api/` com HTTP 500, sem `tsc` nem build
   pegarem. A cerca varre o grafo (`scripts/check-servidor.mjs`,
   `import type` fora por ser apagado) e `npm run servidor` ainda
   importa as 5 rotas com Node puro, como a Vercel carrega. Sem
   baseline: import sem extensão no grafo é erro, não dívida.

## Baseline: dívida explícita, só diminui

`scripts/fronteiras-baseline.json` (datada de 2026-12-15) lista aresta por aresta
as violações que já existiam quando a cerca nasceu, para ela nascer verde sem
esconder dívida:

- **78 arestas de exceção**: 59 ferramenta→ferramenta (agregadores como busca
  universal, assistente e painéis do Workspace, e biblioteca→personagens/povos),
  16 core→ferramenta (casca/Leitor conhecendo Workspace e interlinear, serviços
  conhecendo o provedor interlinear, comentários do Mackintosh lendo os arquivos
  da prateleira) e 3 ferramenta→entrada (painéis do Workspace reaproveitando
  módulos inteiros: Interlinear, Pesquisa Avançada e Strong).
- **1 arquivo com Supabase/REST permitido**: só 1 do servidor (`api/`).

Histórico: a baseline nasceu 78/17 no Lote 1; o Lote 2 não a mudou (78/17);
o Lote 3 (portal de dados) tirou os 15 arquivos do cliente da lista
permitida, ficando **78 arestas / 2 arquivos** — as arestas de exceção de
import não mudaram neste lote, pois as migrações foram de chamada de dados,
não de import entre ferramentas. O Lote 4 (Strong com dono único) também
não mudou a baseline (**78/2**): as migrações foram de consulta dentro de
zonas já permitidas, e a proteção nova é a regra 7 da cerca, sem exceção.
Tirar a biblioteca cliente do Supabase do cliente (15 dez 2026, velocidade)
encolheu a lista permitida para **78/1**: o arquivo do servidor que só
continha a biblioteca saiu da lista de REST, e a cerca passou a proibir a
biblioteca em qualquer arquivo de `src/`.

Nos lotes da arquitetura de 1 jan 2027 a baseline voltou a encolher: ela
tinha crescido para 105 arestas com módulos novos fora das zonas; o lote 1
fechou a cerca (22 violações novas resolvidas, 5 pastas registradas) e a
deixou em **100/1**; o lote 2 moveu o acervo das Notas de Mackintosh da
Biblioteca para o acervo compartilhado (`data/mackintosh/`, mesmo desenho
dos textos da Pregação), resolvendo as 31 arestas core→Biblioteca de uma
vez e deixando **69/1**; o lote 3 deu ao interlinear dono único no
core (`core/interlinearService.ts`), resolvendo as 4 arestas
core→interlinear e a da Exegese, e deixando **64/1**; o lote 4
registrou `workspace/` como composição — o hospedeiro multijanelas e os
adaptadores em `workspace/panels/` só compõem as vistas que cada
ferramenta já expõe, como as bancadas do `centro/` compõem as camadas —
resolvendo por desenho as 22 arestas painel→ferramenta e deixando
**42/1**, com as dívidas reais dessa fronteira explícitas e renomeadas
para as regras novas sem dívida nova: 4 painéis ainda importando módulo
de entrada inteiro (Interlinear, Nomes, Pesquisa Avançada e Strong —
`composicao->entrada`) e o cabeçalho do Leitor importando o menu do
Workspace (`core->composicao`). O lote 5 moveu o catálogo dos 15 povos
e seus tipos para o acervo compartilhado (`data/povos/catalogoPovos.ts`
e `data/povos/tipos.ts`, junto dos textos completos dos povos) e os
contratos do Workspace para o core (`core/workspaceContrato.ts`),
resolvendo Biblioteca→Povos (2), busca→tipos de Povos (1) e cabeçalho
do Leitor→tipos do Workspace (1), e deixando **38/1**; lugares antigos
reexportam, nenhum arquivo apagado. O lote 6 registrou `busca/` e
`assistant/` como composição — agregadores por desenho, como o
Workspace no lote 4 — resolvendo por desenho as 31 arestas
agregador→ferramenta (busca 21, assistente 10) e deixando **7/1**.
O lote 7 zerou as 7 últimas: os 4 painéis (Interlinear, Nomes,
Pesquisa Avançada e Strong) compõem o módulo pelo registro central
(`core/modulesRegistry.ts`, raiz de composição — mesmo chunk
preguiçoso, Suspense do catálogo cobre a espera); a consulta de
exegese ganhou dono no núcleo antigo (`services/exegesisService.ts`
+ `services/exegesisContratos.ts`, corpo idêntico, lugares antigos
reexportam), resolvendo VerseScopeSheet→exegese (2); e o menu de
layouts do Workspace passou a chegar ao cabeçalho do Leitor por
encaixe (`menuWorkspace`) montado na entrada do Leitor, preguiçoso
como antes. Baseline em **0/1**: nenhuma aresta de exceção; resta
só o arquivo do servidor com Supabase/REST permitido.

A cerca falha se surgir violação nova **e** se uma exceção da baseline sumir sem
ser removida dela — ou seja, exceção resolvida tem que sair da lista, e a lista
só pode diminuir. `npm run fronteiras:baseline` regrava a baseline somente se o
resultado for subconjunto da atual; aumentar exceção exige editar o JSON à mão,
em revisão, com justificativa. Nos lotes seguintes do isolamento (portal de
dados, Strong com dono único, destinos tipados, registro de armazenamento,
quebra do Leitor, casca enxuta), cada lote deve fazer a baseline encolher,
nunca crescer. O Strong tem prova própria em `scripts/check-strong.ts` (`npm run strong`,
incluído no `npm run check`): H7225 encontrado, ausência real, falha de
rede/HTTP/configuração nunca virando ausência e falha fora do cache. O
portal de dados tem prova própria em
`scripts/check-portal-dados.ts` (`npm run portal`, incluído no
`npm run check`): casos controlados sem rede real provando que falha de
consulta nunca vira ausência (404/406 = `absent`; HTTP/rede/cancelamento/
resposta inválida = `error` tipado; sem configuração = `not_configured`).

## O que ficou para os lotes seguintes

- Migrar os importadores antigos para `core/` e remover as reexportações
  temporárias (com isso `navigation/`, `registry/` e `types/` somem).
- `interfaces/biblicalLibraryBridge.ts` continua fora do `core/` (conhece o
  acervo da Biblioteca); destino no lote da casca enxuta.
- Destinos internos por texto sem tipo (`sectionId` e semelhantes): lote dos
  destinos tipados. Chaves de armazenamento no aparelho espalhadas pelos
  contratos de aparência/tema/contexto: lote do registro de armazenamento —
  as chaves atuais foram preservadas exatamente como estavam.

## CI

`.github/workflows/ci.yml` roda em push na `main` e em pull request: cerca de
fronteiras, tipos (`tsc --noEmit`) e build de produção. Sem segredos e sem
deploy — publicar continua manual, com aprovação de Genildo.

Decisão documentada: o `package-lock.json` não é publicado (regra do fluxo de
publicação) e o `bun.lock` do repositório está desatualizado (não contém
`react-resizable-panels`). O CI usa `npm install` a partir das faixas do
`package.json`. Risco conhecido: versão nova dentro da faixa pode quebrar o CI
sem mudança de código; nesse caso o CI avisa antes do deploy manual. Publicar o
lock no futuro troca isso por `npm ci` — decisão separada.

Localmente, um comando roda tudo: `npm run check`
(cerca + tipos + build).

## Lote 5 — destinos tipados (LOCAL, aguardando aprovação)

`src/dalet/core/destinos.ts` é o contrato de destino interno:
produtor declara a intenção (`abrirVersiculo`, `abrirStrong`,
`abrirNota`, `abrirLeitura`, `abrirPorId`…), consumidor lê `tipo`.
Texto livre de destino (`sectionId`) não existe mais na navegação;
o formato antigo só é lido por `decodeDestinoLegado`/`lerDestinoSalvo`
para compatibilidade com dado salvo, com recusa de forma inválida.
Baseline inalterada: 78 arestas / 2 arquivos.

## Sistema semântico isolado — camada 1 piloto (LOCAL, aguardando aprovação)

`src/dalet/semantica/` é ferramenta nova na cerca: dono único das
consultas semânticas (`semanticaService.ts`) sobre o dono do Strong e
o portal de dados, painel preguiçoso (`SentidosPanel.tsx`, chunk
próprio) e contrato no core (`core/semanticaContrato.ts`). A folha
"Palavra na Bíblia" (busca) não importa a semântica: recebe o painel
composto pelo módulo do Leitor, pelo contrato. Baseline inalterada:
78 arestas / 1 arquivo.

## Sistema semântico — camada 2 palavras ligadas (LOCAL)

Mesma fronteira da camada 1: `semanticaService.ts` continua dono
único, agora também das palavras ligadas pela família da raiz
(`root_code`/`pos_category` via dono do Strong), contrato ampliado
em `core/semanticaContrato.ts` (`PalavraLigada`), painel preguiçoso
com navegação interna por código. Baseline inalterada.

## Sistema semântico — camada 3 passagens relacionadas (publicação aprovada)

Mesma fronteira das camadas 1–2: `semanticaService.ts` continua dono
único, agora também das passagens relacionadas, consultando a RPC de
referências cruzadas pelo portal de dados (sem importar a ferramenta
de referências cruzadas nem o serviço dela), contrato ampliado em
`core/semanticaContrato.ts` (`PassagemRelacionada`), painel
preguiçoso. Sem IA e sem ligação temática inventada: só destino real
da base, fora da contagem da palavra. Baseline inalterada: 78/1.

## Arquitetura lote 1 — cerca fechada (1 jan 2027, LOCAL aguardando aprovação)

Auditoria de 1 jan 2027 achou a cerca vermelha com 22 violações novas
e 5 pastas sem zona. Este lote fecha a cerca sem mudar tela nem
comportamento:

- **Pré-carga do destino** saiu de `ui/` para `core/precargaModulo.ts`,
  junto do registro: a cerca permite `import()` preguiçoso das
  entradas só ali e no `modulesRegistry.ts`; import estático continua
  proibido nos dois.
- **Seções não são entradas**: as seções do Laboratório de Idiomas
  (cursos com professor, aramaico, latim, história da escrita,
  enciclopédia de idiomas) saíram de `modules/` para a ferramenta
  `idiomas/`; os planos guiados do Devocional foram para a
  ferramenta `devocional/`. Entrada compõe ferramenta; entrada não
  importa entrada.
- **Catálogo de pessoas no core** (`core/catalogoPessoas.ts`): tipos e
  carregadores de Personagens e do Dicionário de Nomes têm dono
  único; busca ("quem foi X?") e Biblioteca pedem ao core, sem
  ferramenta importar ferramenta. Lugares antigos reexportam.
- **Sincronização pelo portal**: Auth e tabelas da conta passam por
  `dataPortal.authConta/restConta`; nenhum arquivo fora do portal
  monta URL do Supabase.
- **Pastas registradas na cerca**: `idiomas`, `devocional`, `oracao`
  e `sincronizacao` como ferramentas; `centro` como composição
  (bancadas compõem ferramentas, não importam entrada, ferramenta
  não importa centro); `player` na zona core (rádio/miniplayer é
  infraestrutura compartilhada da casca e do Leitor); textos da
  Pregação (Edwards/Spurgeon) foram para `data/pregacao/`, acervo
  compartilhado lido pela Pregação e pelos Clássicos da fé.

Resultado: cerca verde, baseline de 105 para **100 arestas** de
exceção (5 arestas busca/Biblioteca → Personagens/Nomes resolvidas
pelo catálogo no core) e 1 arquivo com Supabase/REST permitido
(servidor). Os lotes seguintes encolhem as 100 restantes.

## Arquitetura lote 3 — interlinear com dono único no core (1 jan 2027, LOCAL aguardando aprovação)

A consulta interlinear era compartilhada por Leitor, Chave
Exegética, ficha da palavra, Exegese e módulo Bíblia Interlinear,
mas morava na ferramenta `interlinear/` — o núcleo importava a
ferramenta e a Exegese importava outra ferramenta. Este lote move
a implementação e os tipos do token para
`core/interlinearService.ts` (mesmo desenho do dono único do
Strong), sem mudar consulta, tela nem comportamento:
`data/interlinearData.ts` mantém só as passagens demonstrativas e
reexporta os tipos; `interlinear/interlinearProvider.ts` vira
reexportação temporária. Resultado: cerca verde, baseline de 69
para **64 arestas** de exceção.

## Arquitetura lote 7 — baseline zerada (1 jan 2027, LOCAL aguardando aprovação)

As 7 últimas exceções resolvidas sem mudar tela nem comportamento:
painéis do Workspace compõem Interlinear, Nomes, Pesquisa Avançada
e Strong pelo registro central (`moduloDoRegistro` em
`workspace/panels/panelTipos.ts`); consulta de exegese com dono no
núcleo antigo (`services/exegesisService.ts` +
`services/exegesisContratos.ts`, corpo idêntico conferido por diff,
`exegesis/contracts.ts` e `exegesis/exegesisProvider.ts` viram
reexportações); menu do Workspace entregue ao cabeçalho do Leitor
pelo encaixe `menuWorkspace`, montado preguiçoso na entrada
`LeituraBiblicaModule`. Nenhum arquivo apagado. Resultado: cerca
verde, baseline de 7 para **0 arestas** de exceção.

## Telão Fase 1 (1 jan 2027)

Módulo novo sem dívida nova na cerca: pasta `telao/` registrada
como ferramenta (tela da TV e QR gerado no aparelho), serviço com
dono único no core (`core/telaoService.ts`, mesmo desenho do
Strong e do interlinear) para Leitor, controle e TV falarem sem
ferramenta importar ferramenta. A TV abre `/telao/<codigo>` fora
da casca, sem login, e só lê o estado daquele código pela RPC
`dalet_telao_ler` (migration 011, rodada por Genildo em 1 jan
2027); o dono controla logado pelas RPCs do próprio telão. Toda
chamada passa pelo portal de dados. Baseline inalterada: 0 arestas.
