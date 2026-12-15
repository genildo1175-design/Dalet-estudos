# Core e fronteiras de módulos — mapa

Lote 1 do isolamento do core (15 dez 2026, aprovado por Genildo). Este documento
é o mapa; a cerca automática é `scripts/check-fronteiras.mjs` (`npm run fronteiras`),
rodada também no CI (`.github/workflows/ci.yml`). Nada aqui muda comportamento
nem tela: é proteção para os lotes seguintes do isolamento.

## O que é o core hoje

Ainda não existe uma pasta `core/` com fronteira própria. O núcleo está espalhado
nestas pastas de `src/dalet/`, que juntas formam a zona **core** da cerca:

| Pasta | Papel hoje |
|---|---|
| `components/` | Casca (shell), cabeçalho, menu, folhas e peças do Leitor |
| `navigation/` | Histórico de navegação e dados do menu |
| `registry/` | Registro central dos 34 módulos com `React.lazy` (raiz de composição) |
| `services/` | Dados e regras compartilhadas (texto bíblico, Strong, música, aparência) |
| `types/` | Tipos compartilhados, incluindo navegação |
| `ui/` | Primitivas visuais (botão, folha inferior, ícones) |
| `interfaces/` | Pontes declaradas entre áreas |
| `data/` | Acervo compartilhado (livros, comentários clássicos, catálogos) |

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
   `registry/` importa as entradas somente com `import()` preguiçoso
   (`React.lazy`); import estático de módulo no registro é proibido.
3. Ferramenta não importa outra ferramenta nem entrada; fala com o core.
4. `api/` só importa `data` de `src/`.
5. Supabase/REST (`/rest/v1`, `@supabase/supabase-js`) só nos arquivos da lista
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

A cerca falha se surgir violação nova **e** se uma exceção da baseline sumir sem
ser removida dela — ou seja, exceção resolvida tem que sair da lista, e a lista
só pode diminuir. `npm run fronteiras:baseline` regrava a baseline somente se o
resultado for subconjunto da atual; aumentar exceção exige editar o JSON à mão,
em revisão, com justificativa. Nos lotes seguintes do isolamento (contratos do
core, portal de dados, Strong com dono único, destinos tipados, registro de
armazenamento, quebra do Leitor, casca enxuta), cada lote deve fazer a baseline
encolher, nunca crescer.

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
