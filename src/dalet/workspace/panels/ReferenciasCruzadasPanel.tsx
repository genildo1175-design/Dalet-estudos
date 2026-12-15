/**
 * Adaptador de painel: Referências Cruzadas seguindo o versículo do
 * contexto do painel (a view já reage à troca de referência).
 */
import { useMemo } from 'react';
import { CrossReferencesWorkspaceView } from '../../cross-references/CrossReferencesWorkspaceView';
import type { CrossRefHostBridge } from '../../cross-references/contracts';
import { createCrossRefProvider } from '../../cross-references/crossRefProvider';
import {
  panelBookOptions,
  type PanelToolProps,
} from './panelTipos';

export default function ReferenciasCruzadasPanel(
  props: PanelToolProps,
) {
  const books = useMemo(panelBookOptions, []);
  const provider = useMemo(
    () => createCrossRefProvider(books),
    [books],
  );
  const { onJumpToReference } = props;
  const hostBridge = useMemo<CrossRefHostBridge>(
    () => ({
      openVerseInReader: ({ bookId, chapter, verse }) =>
        onJumpToReference(bookId, chapter, verse),
    }),
    [onJumpToReference],
  );
  return (
    <CrossReferencesWorkspaceView
      books={books}
      provider={provider}
      hostBridge={hostBridge}
      initialBookId={props.context.bookId}
      initialChapter={props.context.chapter}
      initialVerse={props.context.verse}
      keywordRequest={
        props.seed?.term
          ? { term: props.seed.term, nonce: props.seed.nonce }
          : null
      }
    />
  );
}
