# Core e fronteiras de módulos — mapa

Isolamento do core (15 dez 2026, aprovado por Genildo): Lote 1 criou a cerca
automática e o CI; Lote 2 criou a pasta `src/dalet/core/` com os contratos do
núcleo. Este documento é o mapa; a cerca é `scripts/check-fronteiras.mjs`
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
| `bibleReference.ts` | Reconhecimento leve de referência bíblica ("Romanos 8:1") |

Regras desta pasta, cobradas pela cerca:

- `core/` não importa módulo de entrada, ferramenta nem as pastas do núcleo
  antigo (`components`, `navigation`, `registry`, `services`, `types`, `ui`,
  `interfaces`).
- Única exceção de desenho: `core/modulesRegistry.ts` importa as entradas
  somente com `import()` preguiçoso (`React.lazy`); import estático ali é
  proibido, para o pacote inicial não arrastar os 34 módulos.
- Única ponte temporária: `data/` (acervo compartilhado — hoje só o catálogo
  dos 66 livros, usado por `studyContextBridge.ts`). O lote do portal de
  dados deve resolver essa ponte.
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
- **Ferramenta/domínio (feature)**: `archaeology`, `assistant`, `atlas`,
  `biblioteca`, `busca`, `calendar`, `characters`, `chronology`, `civilizations`,
  `commentary-library`, `concordance`, `cross-references`, `exegesis`,
  `genealogies`, `greek-lexicon`, `hebrew-lexicon`, `hermeneutics`,
  `interlinear`, `morphology`, `notes`, `symbolism`, `syntax`, `tabernacle`,
  `translation-comparator`, `workspace`. Várias já têm `contracts.ts` e provedor
  próprios — é o desenho certo, ainda não uniforme.
- **Servidor** (`api/`): fronteira limpa, chave de IA só no servidor. De `src/`
  só pode importar a zona `data` (acervo compartilhado).

## Regras da cerca

1. Entrada não importa entrada (`modules/` → `modules/` é proibido).
2. Core não importa ferramenta nem entrada. Única exceção de desenho:
   `core/modulesRegistry.ts` importa as entradas somente com `import()`
   preguiçoso (`React.lazy`); import estático de módulo no registro é proibido.
3. `core/` não importa as pastas do núcleo antigo (`components`, `navigation`,
   `registry`, `services`, `types`, `ui`, `interfaces`); só `data/` como ponte
   temporária até o portal de dados.
4. Ferramenta não importa outra ferramenta nem entrada; fala com o core.
5. `api/` só importa `data` de `src/`.
6. Supabase/REST (`/rest/v1`, `@supabase/supabase-js`) só nos arquivos da lista
   permitida da baseline. Lugar novo chamando o banco quebra a cerca.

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
- **17 arquivos com Supabase/REST permitido**: 8 serviços, 6 provedores de
  ferramenta, a concordância da busca e 2 arquivos do servidor.

O Lote 2 não mudou a baseline (78/17 antes e depois): os contratos movidos não
participavam de nenhuma aresta de exceção, e as reexportações temporárias
mantêm os caminhos antigos vivos. A redução vem nos lotes que migrarem
importadores, criarem o portal de dados e derem dono único ao Strong.

A cerca falha se surgir violação nova **e** se uma exceção da baseline sumir sem
ser removida dela — ou seja, exceção resolvida tem que sair da lista, e a lista
só pode diminuir. `npm run fronteiras:baseline` regrava a baseline somente se o
resultado for subconjunto da atual; aumentar exceção exige editar o JSON à mão,
em revisão, com justificativa. Nos lotes seguintes do isolamento (portal de
dados, Strong com dono único, destinos tipados, registro de armazenamento,
quebra do Leitor, casca enxuta), cada lote deve fazer a baseline encolher,
nunca crescer.

## O que ficou para os lotes seguintes

- Migrar os importadores antigos para `core/` e remover as reexportações
  temporárias (com isso `navigation/`, `registry/` e `types/` somem).
- Ponte `core/` → `data/biblicalBooks.ts`: resolver no lote do portal de dados.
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
