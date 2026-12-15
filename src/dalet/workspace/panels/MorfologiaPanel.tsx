/** Adaptador de painel: Análise Morfológica (view + provider existentes). */
import { useMemo } from 'react';
import { MorphologyWorkspaceView } from '../../morphology/MorphologyWorkspaceView';
import type { MorphologyHostBridge } from '../../morphology/contracts';
import { createMorphologyProvider } from '../../morphology/morphologyProvider';
import type { PanelToolProps } from './panelTipos';

export default function MorfologiaPanel(props: PanelToolProps) {
  const provider = useMemo(() => createMorphologyProvider(), []);
  const { onJumpToReference, onOpenModule } = props;
  const hostBridge = useMemo<MorphologyHostBridge>(
    () => ({
      openStrongEntry: (strongCode) =>
        onOpenModule('catalogo:strong', { strongCode }),
      openLexiconEntry: (language, lemma, strongCode) =>
        onOpenModule(
          language === 'hebraico'
            ? 'catalogo:lexico-hebraico'
            : 'catalogo:lexico-grego',
          { term: lemma, strongCode },
        ),
      openVerseInReader: ({ bookId, chapter, verse }) =>
        onJumpToReference(bookId, chapter, verse),
    }),
    [onJumpToReference, onOpenModule],
  );
  return (
    <MorphologyWorkspaceView
      key={props.seed?.nonce ?? 0}
      provider={provider}
      hostBridge={hostBridge}
      initialQueryText={
        props.seed?.strongCode ??
        props.seed?.term ??
        props.context.strongCode ??
        props.context.word
      }
      pageSize={16}
    />
  );
}
