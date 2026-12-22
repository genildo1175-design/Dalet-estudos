/**
 * Adaptador de painel: Assistente de Estudo Bíblico existente.
 * Ligação com o texto (21 dez 2026): a referência acompanha o
 * versículo clicado e o Strong acompanha a palavra clicada, sem
 * apagar a conversa nem a pergunta em andamento — só os campos
 * de contexto mudam. Antes a referência ficava congelada na
 * abertura do painel.
 */
import { useMemo } from 'react';
import { AssistantWorkspaceView } from '../../assistant/AssistantWorkspaceView';
import type { AssistantHostBridge } from '../../assistant/contracts';
import type { PanelToolProps } from './panelTipos';

export default function AssistentePanel(props: PanelToolProps) {
  const { onJumpToReference, onOpenModule, onOpenAtlas } = props;
  const hostBridge = useMemo<AssistantHostBridge>(
    () => ({
      openVerseInReader: ({ bookId, chapter, verse }) =>
        onJumpToReference(bookId, chapter, verse),
      openStrongEntry: (strongCode) =>
        onOpenModule('catalogo:strong', { strongCode }),
      openAtlas: () => onOpenAtlas(),
    }),
    [onJumpToReference, onOpenModule, onOpenAtlas],
  );
  return (
    <AssistantWorkspaceView
      variante="painel"
      hostBridge={hostBridge}
      initialReference={props.seed?.referenceLabel ?? props.contextLabel}
      initialStrongCode={
        props.seed?.strongCode ?? props.context.strongCode ?? ''
      }
      initialQuery={props.seed?.term ?? ''}
    />
  );
}
