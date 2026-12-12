# Leitor — topo limpo + ficha Strong na 1ª abertura

## 1. Funcionalidades duplicadas no topo (pedido de Genildo, print de Rm 7)

### O que havia
A barra fixa do topo do Leitor tinha 7 ícones à direita: busca,
estrela (favoritos), notas (anotação), Aa (fonte), sliders
(configurações), compartilhar e o alternador do painel de estudo.
Estrela, notas, compartilhar e o alternador do painel são as mesmas
ações que aparecem quando se clica no versículo (micro-barra do
versículo selecionado + painel "Estudo do Versículo") — por isso a
tela parecia duplicada e poluída.

### O que saiu do topo (LeituraBiblicaModule.tsx)
- **Estrela** — abria `openPanelTab('salvos')` (favoritos do versículo).
- **Notas** — abria `openPanelTab('contexto', { focusNote: true })`
  (anotação do versículo selecionado).
- **Compartilhar** — `handleShare()` sem versículo (compartilhava a
  referência do capítulo; visualmente igual ao compartilhar do
  versículo).
- **Alternador do painel** (ícones `panel-open` / `panel-close`) —
  abria/fechava o painel de estudo; o painel agora abre clicando no
  versículo e tem o botão "Estudo & Exegese" na micro-barra.

### O que ficou no topo
- Esquerda: seletor livro/capítulo, seletor de versículo, seletor de
  tradução, capítulo anterior/próximo.
- Direita: **busca no capítulo** (filtra versículos do capítulo e pula
  para o versículo; é navegação de leitura, não propriedade de
  versículo), **Aa** (tamanho da fonte) e **sliders** (espaçamento,
  marcadores no texto, link de Histórico dentro do popover).

### O que continua funcionando (não quebrou)
- Clicar num versículo abre o painel com todas as propriedades dele:
  favorito, cores de destaque, anotação, compartilhar e
  "Estudo & Exegese" (micro-barra + VerseStudyPanel, intactos).
- `openPanelTab`, `handleShare`, `favoriteList`, `annotationsList` e
  `studyPanelOpen` continuam usados pela micro-barra, pelo painel e
  pelo popover de configurações — nada virou código morto.

## 2. Ficha Strong não carregava na 1ª abertura (WordStudySheet.tsx)

### Causa raiz — corrida entre dois efeitos
1. O sheet abre em `mode='word'`, `strongCode=null`.
2. Quando os tokens carregam, o Strong sugerido (ex.: H7225) dispara
   o efeito de auto-abertura: `setMode('strong')`,
   `setStrongCode('H7225')`, `setStrongEntry(null)`.
3. O efeito de busca `[mode, strongCode]` busca a ficha via
   `fetchStrongEntry`.
4. **Mas** se o usuário clicava na aba "No original" manualmente
   antes de o sugerido chegar, a ficha já estava carregada (ou
   carregando) — e quando o sugerido chegava, o efeito de auto-abertura
   rodava de novo e zerava `strongEntry`, SEM mudar `mode`/`strongCode`.
   O efeito de busca não re-disparava e a tela ficava em "Ficha não
   encontrada na base Strong para H7225" até o usuário voltar à aba
   "A palavra" e clicar no cartão (o que mudava `mode` e re-disparava
   a busca). O mesmo acontecia ao tocar duas vezes no mesmo chip de
   Strong em "Neste versículo".

### Correção
- **Efeito de auto-abertura:** se a ficha desse Strong já está aberta
  (`mode === 'strong' && strongCode === suggestedStrongCode`), só
  marca como auto-aberta e não zera nada. `mode`/`strongCode` entraram
  nas dependências do efeito.
- **`openStrong`:** se o Strong clicado já está aberto, retorna sem
  zerar a ficha.

## Arquivos alterados
- `src/dalet/modules/LeituraBiblicaModule.tsx` — removidos os 4 botões
  duplicados do topo; resto intacto.
- `src/dalet/components/WordStudySheet.tsx` — guardas contra a corrida
  na auto-abertura e em `openStrong`.

## Validação
- `npx tsc --noEmit`: 0 erros.
- `npm run build`: OK em 5,87 s.
- Conferido por grep: no topo restam só busca, Aa e configurações; os
  ícones `panel-open`/`panel-close` não existem mais no módulo.

## Pendente
- Teste de toque no navegador/celular após o deploy: confirmar que o
  topo do Leitor mostra só livro/capítulo/tradução/setas + busca/Aa/
  configurações, que clicar no versículo continua abrindo o painel com
  todas as propriedades, e que abrir a aba "No original" direto mostra
  a ficha na 1ª vez.
- Publicação (push + deploy na Vercel) fica para o agente principal.
