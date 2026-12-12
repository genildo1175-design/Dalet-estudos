# Leitor Bíblico — Topo Limpo, Barra Inferior Compartilhada e Painel do Versículo

**Data:** 12 dez 2026
**Status:** Implementado e validado (`tsc --noEmit` + `vite build` + SSR); pronto para envio ao GitHub (`main`) e atualização na Vercel.

## O que foi entregue

1. **Limpeza visual do Painel do Versículo (`src/dalet/components/VerseStudyPanel.tsx`, `src/dalet/ui/DaletBottomSheet.tsx`)**
   - Removida a barra superior verde pesada e as pílulas grandes de abas; mantidas as abas limpas por sublinhado (`Estudo`, `Salvos`, `Histórico`).
   - Corpo com rolagem independente (`bodyScroll={false}`) exibindo ocorrências reais do dicionário Strong e referências cruzadas, com barra de propriedades fixada no rodapé (cores de destaque, Favoritar, Anotar, Copiar, Enviar, Conexões, Exegese) e o cartão **"Até onde o texto vai"**.

2. **Folha "Até onde o texto vai" (`src/dalet/components/VerseScopeSheet.tsx`, `src/dalet/data/verseScopePilots.ts`)**
   - Abertura em `DaletBottomSheet` (`layer="top"`) com alternância entre **Em 30 segundos** e **Ver as provas**.
   - Exibe palavras no original com significados em português do Supabase, comparação ARC × CVC, referências cruzadas clicáveis e pilotos estruturados para `gen:1:1`, `jhn:1:1` e `eph:2:8`, com estado honesto nos demais versículos.
   - Carregada sob demanda (`React.lazy` + `Suspense`) no Leitor Bíblico para manter o uso de memória leve no celular.

3. **Leitor Bíblico com mais espaço e topo limpo (`src/dalet/modules/LeituraBiblicaModule.tsx`, `src/dalet/components/DaletShell.tsx`, `src/dalet/components/WorkspaceHeader.tsx`)**
   - Na tela de texto bíblico (`leitura-biblica`), o cabeçalho global (`DALET`, símbolo `ד` e barra superior extra) é ocultado, iniciando direto no nome do livro (`Livro Capítulo`), controles `[א]`, `[ARC/CVC]` e ajustes (`sliders`, incluindo alternância de tema claro/escuro), e uma linha única com todos os ícones alinhados lado a lado (`Favoritos`, `Anotações`, `Pesquisar`, `<`, `>`, `Áudio`, `Aa`).
   - O botão lateral de três traços (`≡`) no `WorkspaceHeader` passa a aparecer **exclusivamente na tela inicial** (`inicio`).

4. **Barra inferior compartilhada no celular/tablet (`src/dalet/components/DaletBottomNav.tsx`, `src/dalet/components/CentralWorkspace.tsx`, `src/dalet/components/ChapterAudioBar.tsx`, `src/dalet/modules/InicioModule.tsx`)**
   - A barra inferior antes isolada em `InicioModule.tsx` foi movida para o shell (`DaletBottomNav`), permanecendo fixa em todas as telas no celular/tablet (`< lg`), inclusive no Leitor Bíblico.
   - Traz a **casinha roxa** de Início à esquerda e as abas **Bíblia**, **Curso**, **Esboços**, **Estudos** e **Eu** com marcação ativa discreta, além de espaçamento inferior (`pb-24`) e ajuste do mini-player `ChapterAudioBar` (`bottom-[64px]`) para nunca sobrepor a barra.

## Verificações executadas

- `npm run lint` (`tsc --noEmit`): 0 erros.
- `npm run build` (`vite build`): compilação concluída com sucesso.
- Renderização SSR (`renderToString`) de `App` e `DaletBottomNav` nos estados `inicio` e `leitura-biblica`: OK.
- Servidor de desenvolvimento reiniciado e validado com resposta `HTTP 200` em `/`, `DaletShell.tsx`, `DaletBottomNav.tsx`, `InicioModule.tsx` e `LeituraBiblicaModule.tsx`.
- *Observação de publicação:* este ambiente do Google AI Studio não possui acesso de escrita ao repositório GitHub nem à conta Vercel; o código está salvo e validado aqui, pronto para ser enviado à branch `main` e publicado na Vercel.
