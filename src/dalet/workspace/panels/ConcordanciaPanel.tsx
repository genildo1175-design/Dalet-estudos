/** Adaptador de painel: Concordância Bíblica (view + provider existentes). */
import { useMemo } from 'react';
import { ConcordanceView } from '../../concordance/ConcordanceView';
import type { ConcordanceHostBridge } from '../../concordance/contracts';
import { createSupabaseConcordanceProvider } from '../../concordance/supabaseProvider';
import {
  panelBookOptions,
  type PanelToolProps,
} from './panelTipos';

export default function ConcordanciaPanel(props: PanelToolProps) {
  const provider = useMemo(
    () => createSupabaseConcordanceProvider(),
    [],
  );
  const books = useMemo(panelBookOptions, []);
  const { onJumpToReference, onOpenModule } = props;
  const hostBridge = useMemo<ConcordanceHostBridge>(
    () => ({
      openVerseInReader: ({ bookId, chapter, verse }) =>
        onJumpToReference(bookId, chapter, verse),
      openStrongEntry: (strongCode) =>
        onOpenModule('catalogo:strong', { strongCode }),
    }),
    [onJumpToReference, onOpenModule],
  );
  return (
    <ConcordanceView
      key={props.seed?.nonce ?? 0}
      books={books}
      provider={provider}
      hostBridge={hostBridge}
      pageSize={20}
      initialTerm={props.seed?.term ?? props.context.word}
      initialStrongFilter={
        props.seed?.strongCode ?? props.context.strongCode
      }
      initialBookId={props.context.bookId}
      initialChapter={props.context.chapter}
      initialVerse={props.context.verse}
    />
  );
}
