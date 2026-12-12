# Leitor — seletor de livros não abria ao tocar em "Gênesis" (celular)

Relato de Genildo (12 dez 2026, 00:06 -03): "o seletor de livros não está
aparecendo os livros. Ele aparece, por exemplo, agora tem Gênesis; quando a
gente clica em Gênesis, ele não abre o seletor para a escolha dos livros."

## Causa encontrada

O nome grande do livro no topo do texto ("Gênesis 1", título da folha de
leitura) era apenas um `<h2>` **sem clique nenhum**. Só o botãozinho da
barra de controles (38 px de altura, fonte de 12 px no celular) abria o
seletor. No desktop, com mouse e tela larga, o botão da barra era achado e
as verificações passavam; no celular, o dedo toca no título grande — e nada
acontecia.

Duas causas secundárias possíveis, corrigidas junto:

1. **Clique fantasma fechando o sheet**: o fundo (scrim) do
   `DaletBottomSheet` fechava em qualquer `onClick`. No toque, um clique
   sintético logo após abrir pode cair já com o fundo montado debaixo do
   dedo — o painel abre e fecha no mesmo gesto.
2. **Busca/filtro guardados**: o `ReaderBookSelector` fica montado e
   guardava a busca e o filtro de testamento da abertura anterior; ao
   reabrir, podia mostrar a lista filtrada ("sem os livros").

## O que mudou

- `src/dalet/modules/LeituraBiblicaModule.tsx`
  - O título grande do livro virou botão (mín. 52 px de altura, área toda
    tocável): seta para baixo ao lado do nome e a dica "Toque para
    escolher outro livro". Chama o mesmo `openBookSelector()`.
  - Botão do livro na barra de controles: 38 → 48 px de altura, fonte
    12 → 16 px, ícones maiores, `touch-manipulation`.
- `src/dalet/ui/DaletBottomSheet.tsx`
  - O fundo só fecha se o toque **começou** no fundo (`onPointerDown` no
    scrim antes do `onClick`). Clique sintético do gesto que abriu é
    ignorado. Camadas/portal intactos ('sheet' z-50, 'top' z-80, 'max'
    z-100; seletor continua em 'max', abrindo de baixo para cima).
- `src/dalet/components/ReaderBookSelector.tsx`
  - Ao abrir, limpa busca e filtro: sempre os 66 livros (39 AT + 27 NT).
  - Itens da lista de livros: 40 → 50 px, fonte 14 → 16 px.
  - Abas Todos/Antigo/Novo: mín. 44 px, fonte 14 px.
  - Botão "Abrir Gn 1": mín. 48 px, fonte 14 px.
  - Capítulos e versículos: 36/32 → 44 px de altura, fonte 14 px.
  - Fluxo livro → capítulo → versículo inalterado.
- `src/dalet/components/VerseStudyPanel.tsx` / `WordStudySheet.tsx`
  - Botões "Trocar livro": 40 → 50/52 px, fonte 16 px.

## Validação

- `npx tsc --noEmit`: 0 erros.
- `npm run build`: OK (6,31 s); o bundle do Leitor contém o novo botão
  ("Toque para escolher outro livro").
- Contagem da base de livros conferida no código: 39 AT + 27 NT = 66.
- Sem navegador local neste ambiente para teste de toque em 360–400 px;
  conferir no celular após publicar: tocar no título "Gênesis 1" e no
  botão da barra, ver os 66 livros, escolher livro → capítulo → versículo
  e confirmar que chega ao versículo, sem rolagem horizontal.

Não publicado (sem push/deploy), aguardando aprovação.
