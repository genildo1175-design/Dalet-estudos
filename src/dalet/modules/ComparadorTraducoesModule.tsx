import { useMemo } from 'react';
import { abrirVersiculo } from '../core/destinos';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import { TranslationComparatorView } from '../translation-comparator/TranslationComparatorView';
import { createTranslationComparatorProvider } from '../translation-comparator/comparatorProvider';
import type {
  ComparatorBookOption,
  TranslationComparatorHostBridge,
} from '../translation-comparator/contracts';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino do micronúcleo independente Comparador de Traduções.
 * Comunica-se exclusivamente por contratos sem alterar CORE, App.tsx ou main.tsx.
 */
export default function ComparadorTraducoesModule({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
}: DaletModuleProps) {
  const provider = useMemo(() => createTranslationComparatorProvider(), []);

  const books = useMemo<ComparatorBookOption[]>(
    () =>
      BIBLICAL_BOOKS.map((book) => ({
        id: book.id,
        order: book.order,
        name: book.name,
        abbr: book.abbr,
        testament: book.testament,
        chapters: book.chapters,
      })),
    [],
  );

  const hostBridge = useMemo<TranslationComparatorHostBridge>(
    () => ({
      openStrongEntry: (strongCode, surfaceForm) => {
        onSelectTool({
          id: `comp-strong-${strongCode}`,
          code: strongCode,
          title: `Strong ${strongCode} (${surfaceForm})`,
          category: 'Dicionário Strong',
          summary: `Verbete Strong ${strongCode} aberto pelo Comparador de Traduções.`,
          availabilityLabel: 'Via Comparador de Traduções',
          iconName: 'book-marked',
          targetModuleId: 'dicionario-strong',
          contextNotes: [
            `Código Strong: ${strongCode}`,
            `Termo original: ${surfaceForm}`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule('dicionario-strong');
      },
      openVerseInReader: ({ bookId, bookName, chapter, verse }) => {
        onSelectTool({
          id: `comp-leitor-${bookName}-${chapter}-${verse}`,
          code: 'COMP-REF',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Comparador de Traduções',
          summary: `Leitura contextual de ${bookName} ${chapter}:${verse} acionada a partir do comparador.`,
          availabilityLabel: 'Via Comparador de Traduções',
          iconName: 'columns',
          targetModuleId: 'leitura-biblica',
          contextNotes: [`Passagem selecionada: ${bookName} ${chapter}:${verse}`],
        });
        onOpenContextPanel();
        onNavigateModule('leitura-biblica', abrirVersiculo(bookId, chapter, verse));
      },
    }),
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  return (
    <TranslationComparatorView
      books={books}
      provider={provider}
      hostBridge={hostBridge}
      initialBookId="jhn"
      initialChapter={1}
      initialVerse={1}
    />
  );
}
