/**
 * Adaptador de painel: Laboratório de Exegese seguindo o versículo
 * do contexto. O botão de Análise Sintática não aparece no painel:
 * a Sintaxe ainda é demonstrativa e ficou fora deste lote.
 */
import { useMemo } from 'react';
import { ExegesisLabView } from '../../exegesis/ExegesisLabView';
import type { ExegesisHostBridge } from '../../exegesis/contracts';
import { createExegesisProvider } from '../../exegesis/exegesisProvider';
import type { BibleTranslationId } from '../../services/biblicalTextService';
import {
  panelBookOptions,
  type PanelToolProps,
} from './panelTipos';

export default function LaboratorioExegesePanel(
  props: PanelToolProps,
) {
  const provider = useMemo(() => createExegesisProvider(), []);
  const books = useMemo(panelBookOptions, []);
  const { onJumpToReference, onOpenModule } = props;
  const hostBridge = useMemo<ExegesisHostBridge>(
    () => ({
      openVerseInReader: ({ bookId, chapter, verse }) =>
        onJumpToReference(bookId, chapter, verse),
      openStrongEntry: (strongCode) =>
        onOpenModule('catalogo:strong', { strongCode }),
      openLexicon: (language, lemma, strongCode) =>
        onOpenModule(
          language === 'hebraico'
            ? 'catalogo:lexico-hebraico'
            : 'catalogo:lexico-grego',
          { term: lemma, strongCode },
        ),
      openMorphology: (surfaceForm, strongCode) =>
        onOpenModule('catalogo:morfologia', {
          term: surfaceForm,
          strongCode,
        }),
      openSyntax: () => undefined,
    }),
    [onJumpToReference, onOpenModule],
  );
  const translationId = (
    props.context.translationId === 'CVC' ? 'CVC' : 'ARC'
  ) as BibleTranslationId;
  return (
    <ExegesisLabView
      books={books}
      provider={provider}
      hostBridge={hostBridge}
      initialBookId={props.context.bookId}
      initialChapter={props.context.chapter}
      initialVerse={props.context.verse ?? 1}
      initialTranslationId={translationId}
      syntaxAvailable={false}
    />
  );
}
