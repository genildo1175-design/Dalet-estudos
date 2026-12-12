# Fase 3A — Áudio do Capítulo com a Voz do Aparelho

**Data:** 12 dez 2026
**Status:** Implementado e compilado localmente (`tsc --noEmit` + `vite build`); pronto para revisão e aprovação antes da publicação.

## O que foi entregue

1. **Catálogo de ícones (`src/dalet/ui/DaletIcons.tsx`)**
   - Adicionados os ícones `volume`, `play`, `pause`, `stop`, `skip-back` e `skip-forward`.

2. **Serviço de síntese e preferências (`src/dalet/services/chapterAudioService.ts`)**
   - Utiliza exclusivamente a API nativa `window.speechSynthesis` do navegador/aparelho (custo zero, sem API externa, sem licença de áudio de terceiros).
   - Detecta suporte real do navegador (`isChapterSpeechSupported`).
   - Lista e prioriza vozes em português (`pt-BR` primeiro, dando preferência a vozes locais offline quando disponíveis).
   - Salva velocidade (`0,85x`, `1x`, `1,25x`, `1,5x`) e voz escolhida em `localStorage` (`dalet_reader_audio_prefs_v1`).

3. **Mini-player inferior e seletor de voz (`src/dalet/components/ChapterAudioBar.tsx`)**
   - Barra inferior compacta (`sticky bottom-2`), sem rolagem horizontal e com áreas de toque `>= 44px`.
   - Controles: versículo anterior, ouvir/pausar (ou ouvir de novo ao fim), próximo versículo, ciclo de velocidade, botão de voz e botão fechar/parar.
   - Seletor de voz em `DaletBottomSheet` (`Voz da narração`), seguindo o padrão de janelas inferiores do app.
   - Estado honesto caso o aparelho/navegador não ofereça síntese de voz.

4. **Integração no Leitor Bíblico (`src/dalet/modules/LeituraBiblicaModule.tsx`)**
   - Botão discreto de áudio na barra superior, mantendo o topo limpo.
   - Narração fila a fila (versículo por versículo) para evitar cortes comuns em capítulos longos no celular; pausa segura cancelando e retomando do versículo exato.
   - Destaque visual e rolagem automática suave (`scrollIntoView`) no versículo que está sendo narrado.
   - Encerra automaticamente ao trocar de livro, capítulo, tradução ou sair da tela; pausa automaticamente ao abrir a pronúncia de uma palavra no original (`WordStudySheet`).

## Verificações executadas

- `npm run lint` (`tsc --noEmit`): 0 erros.
- `npm run build` (`vite build`): compilação concluída com sucesso.
- Validação programática via `tsx` do serviço e ligações de interface (`FASE_3A_CHECKS_PASSED`).
- *Observação:* o teste real de voz em celular Android/iOS depende da interação direta no aparelho do usuário após publicação.
