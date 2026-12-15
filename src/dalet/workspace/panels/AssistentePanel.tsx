/**
 * Adaptador de painel: Assistente de Estudo Bíblico existente,
 * semeado com a referência do contexto ao abrir. Trocar de
 * versículo depois não apaga a conversa em andamento.
 */
import { useMemo, useState } from 'react';
import { AssistantWorkspaceView } from '../../assistant/AssistantWorkspaceView';
import type { AssistantHostBridge } from '../../assistant/contracts';
import type { PanelToolProps } from './panelTipos';

export default function AssistentePanel(props: PanelToolProps) {
  const [initialReference] = useState(
    () => props.seed?.referenceLabel ?? props.contextLabel,
  );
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
      key={props.seed?.nonce ?? 0}
      hostBridge={hostBridge}
      initialReference={initialReference}
      initialStrongCode={
        props.seed?.strongCode ?? props.context.strongCode ?? ''
      }
      initialQuery={props.seed?.term ?? ''}
    />
  );
}
