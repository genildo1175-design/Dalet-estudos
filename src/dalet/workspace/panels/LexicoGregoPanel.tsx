/** Adaptador de painel: Léxico Grego (view + provider existentes). */
import { useMemo } from 'react';
import { GreekLexiconView } from '../../greek-lexicon/GreekLexiconView';
import type { GreekLexiconHostBridge } from '../../greek-lexicon/contracts';
import { createGreekLexiconProvider } from '../../greek-lexicon/lexiconProvider';
import type { PanelToolProps } from './panelTipos';

export default function LexicoGregoPanel(props: PanelToolProps) {
  const provider = useMemo(() => createGreekLexiconProvider(), []);
  const { onJumpToReference, onOpenModule } = props;
  const hostBridge = useMemo<GreekLexiconHostBridge>(
    () => ({
      openStrongEntry: (strongCode) =>
        onOpenModule('catalogo:strong', { strongCode }),
      openVerseInReader: ({ bookId, chapter, verse }) =>
        onJumpToReference(bookId, chapter, verse),
      openConcordanceForWord: ({ greekWord, strongCode }) =>
        onOpenModule('catalogo:concordancia', {
          term: greekWord,
          strongCode,
        }),
    }),
    [onJumpToReference, onOpenModule],
  );
  return (
    <GreekLexiconView
      key={props.seed?.nonce ?? 0}
      provider={provider}
      hostBridge={hostBridge}
      initialStrongOrTerm={
        props.seed?.strongCode ??
        props.seed?.term ??
        props.context.strongCode ??
        props.context.word
      }
      pageSize={12}
    />
  );
}
