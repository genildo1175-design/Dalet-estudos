/** Adaptador de painel: Léxico Hebraico (view + provider existentes). */
import { useMemo } from 'react';
import { HebrewLexiconView } from '../../hebrew-lexicon/HebrewLexiconView';
import type { HebrewLexiconHostBridge } from '../../hebrew-lexicon/contracts';
import { createHebrewLexiconProvider } from '../../hebrew-lexicon/lexiconProvider';
import type { PanelToolProps } from './panelTipos';

export default function LexicoHebraicoPanel(props: PanelToolProps) {
  const provider = useMemo(() => createHebrewLexiconProvider(), []);
  const { onJumpToReference, onOpenModule } = props;
  const hostBridge = useMemo<HebrewLexiconHostBridge>(
    () => ({
      openStrongEntry: (strongCode) =>
        onOpenModule('catalogo:strong', { strongCode }),
      openVerseInReader: ({ bookId, chapter, verse }) =>
        onJumpToReference(bookId, chapter, verse),
      openConcordanceForWord: ({ hebrewWord, strongCode }) =>
        onOpenModule('catalogo:concordancia', {
          term: hebrewWord,
          strongCode,
        }),
    }),
    [onJumpToReference, onOpenModule],
  );
  return (
    <HebrewLexiconView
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
