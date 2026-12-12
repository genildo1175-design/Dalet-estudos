# Seletor de livros em etapas no celular

Data: 12 dez 2026. Relato de Genildo (print do celular): ao abrir o
seletor apareciam busca e abas Todos (66) / Antigo (39) / Novo (27),
mas NÃO a lista dos livros — só o painel de capítulos de Gênesis
(1–50) com "Abrir Gn 1". "Quando clique no nome Gênesis, abra uma aba
para eu escolher qual livro eu quero ir, se eu quero ir para Números,
se eu quero ir para Apocalipse. Ele não abre, ele permanece em
Gênesis."

## Causa

Layout de desktop empilhado no celular: grade de uma coluna com a
lista de livros (`max-h-[40dvh]` + rolagem própria) em cima do painel
de capítulos/versículos (sem rolagem própria no celular, só
`md:overflow-y-auto`). Dentro do sheet de altura limitada, o painel
de capítulos — conteúdo enorme, sem poder encolher abaixo do seu
conteúdo mínimo — espremia a lista de livros até virar uma faixa
escura de poucos pixels (visível no print, acima de "Gênesis 1": é o
botão do livro ativo cortado). Os livros existiam no código, mas não
cabiam na tela.

## Correção (só `ReaderBookSelector.tsx`)

Celular: seletor em ETAPAS, uma coisa por vez, largura total, rolagem
vertical própria em cada etapa, sem rolagem horizontal:

1. **Livros** (abre nesta): busca + abas Todos/Antigo/Novo no topo e a
   lista completa dos 66 livros, nome em 17px, toque mínimo de 54px.
   Tocar num livro avança para os capítulos dele.
2. **Capítulos**: botão "‹ Livros" para voltar, nome do livro,
   "Abrir Gn 1", grade de capítulos (botões de 48px, fonte 16px).
   Tocar num capítulo avança para os versículos.
3. **Versículos**: botão "‹ Capítulos", nome do livro e capítulo,
   "Abrir Gn 1", grade de versículos (48px). Tocar no versículo abre
   o Leitor nele, como já funcionava.

Desktop (md+): layout lado a lado mantido, lista de livros visível à
esquerda e capítulos/versículos à direita; a etapa é ignorada (as
classes `hidden` do celular são anuladas com `md:block`/`md:flex`).

Detalhes:
- Ao abrir, volta sempre para a etapa Livros, sem busca/filtro
  guardados (comportamento anterior mantido).
- Busca e abas só aparecem na etapa Livros no celular.
- Painel continua abrindo de baixo para cima na camada 'max' (z-100).
- Saiu o `scrollIntoView` antigo ao tocar no livro (não faz mais
  sentido com etapas).

## Validação

- `npx tsc --noEmit`: 0 erros.
- `npm run build`: OK (6,12 s).
- Sem navegador local neste ambiente para conferir em 360–400px —
  conferir no celular de Genildo após publicar: tocar em "Gênesis 1"
  → lista dos 66 livros → Números (ou Apocalipse) → capítulo →
  versículo → Leitor abre no versículo; voltar com "‹ Livros" e
  "‹ Capítulos"; sem rolagem horizontal em nenhuma etapa.

Sem push/deploy — aguardando aprovação de Genildo.
