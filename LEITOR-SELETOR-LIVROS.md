# Leitor: seletor de livros escondido atrás de outra tela

Relato de Genildo (11 dez 2026, no link de teste): na tela do texto
bíblico, o seletor de livros ficava escondido por trás de outra tela —
não dava para ver os livros para selecionar. Exigência dele: o seletor
tem que ficar POR CIMA de tudo, abrir mostrando os 66 livros, e o fluxo
é livro → capítulo → versículo.

## Causa raiz

1. **O painel de estudo cobria o botão do seletor.** Tocar num
   versículo abre o painel "Estudo do Versículo" (bottom sheet com
   scrim em tela cheia). Enquanto ele está aberto, o botão
   "Romanos 8 / Gênesis 1" do cabeçalho fica atrás do scrim — não dá
   nem para tocar nele. O seletor estava, literalmente, atrás de
   outra tela.
2. **Nenhum sheet usava portal.** Todos os `DaletBottomSheet`
   nasciam dentro da área rolável do módulo
   (`main#dalet-workspace`, `overflow-y-auto` / `overflow-x-hidden`),
   dentro do shell `h-dvh overflow-hidden`. O `fixed inset-0`
   dependia de nenhum ancestral criar contexto de empilhamento — no
   celular, frágil.
3. **Sem hierarquia de camadas.** Estudo do Versículo, pesquisa no
   capítulo e seletor de livros usavam todos o mesmo `z-50`; o
   painel contextual do shell (z-40) e o menu lateral (z-40, com
   painel interno z-50) disputavam a mesma faixa. Quem pintava por
   último ganhava — sem garantia nenhuma de que seria o seletor.

## Correção (só local, sem login, sem Supabase)

- `src/dalet/ui/DaletBottomSheet.tsx`
  - O sheet agora é renderizado por **portal direto no
    `<body>`** (`createPortal`): o `fixed inset-0` passa a ser
    sempre relativo à janela, nunca preso à área rolável do módulo.
  - Nova prop `layer`: `'sheet'` (z-50, padrão) ou `'top'` (z-80).
- `src/dalet/components/ReaderBookSelector.tsx`
  - Usa `layer="top"`: o seletor fica acima do Estudo do Versículo,
    da pesquisa, do painel contextual e do menu lateral.
  - Lista de livros no celular: `max-h-[34dvh]` → `max-h-[40dvh]`
    (mais dos 66 livros visíveis de uma vez).
  - Ao tocar num livro no celular, o painel rola até a grade de
    capítulos, para o fluxo livro → capítulo → versículo não exigir
    procurar a grade na tela.
- `src/dalet/components/VerseStudyPanel.tsx`
  - Nova prop opcional `onOpenBookSelector` + botão "Trocar livro ·
    ver os 66 livros" logo abaixo das abas: dá para abrir o seletor
    sem sair do estudo, já que o botão do cabeçalho fica atrás do
    scrim enquanto o painel está aberto.
- `src/dalet/modules/LeituraBiblicaModule.tsx`
  - Novo helper `openBookSelector()`: fecha estudo, pesquisa,
    tipografia e configurações e abre só o seletor (um painel por
    vez). Usado pelo botão do cabeçalho e passado ao painel de
    estudo via `onOpenBookSelector`.

O fluxo livro → capítulo → versículo já existia no seletor (lista dos
66 livros com busca, grade de capítulos, grade de versículos com a
contagem real do capítulo) e foi mantido: tocar no livro mostra os
capítulos, tocar no capítulo mostra os versículos, tocar no versículo
abre o capítulo naquele versículo no Leitor.

## Validação

- `npx tsc --noEmit`: 0 erros.
- `npm run build`: OK em 6,29 s; `z-[80]` presente no chunk do
  `DaletBottomSheet` no build.
- Conferido por diff contra o GitHub: esta correção toca 4 arquivos
  (`DaletBottomSheet.tsx`, `ReaderBookSelector.tsx`,
  `VerseStudyPanel.tsx`, `LeituraBiblicaModule.tsx`). Os dois últimos
  também carregam a correção pendente de destaque/compartilhar
  (relatório `LEITOR-DESTAQUE-COMPARTILHAR.md`) — as duas publicam
  juntas, sem conflito.
- Sem push/commit no GitHub, sem deploy na Vercel.

## Pendente

- Teste de toque no navegador/celular não feito (só build). Confirmar
  no link após o deploy: abrir o Leitor, tocar num versículo (abre o
  estudo), tocar em "Trocar livro" — o seletor tem que abrir por cima
  mostrando os 66 livros; tocar em Romanos → capítulo 8 → versículo 28
  tem que abrir Rm 8:28 no Leitor.
- A correção anterior de destaque/compartilhar segue pendente de
  publicação junto com esta.
