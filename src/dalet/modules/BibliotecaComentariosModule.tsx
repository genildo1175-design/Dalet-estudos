import { useMemo } from 'react';
import { CommentaryLibraryView } from '../commentary-library/CommentaryLibraryView';
import { createCommentaryProvider } from '../commentary-library/commentaryProvider';
import type {
  CommentaryBookOption,
  CommentaryHostBridge,
} from '../commentary-library/contracts';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino do micronúcleo independente Biblioteca de Comentários.
 * Comunica-se exclusivamente por contratos sem alterar o CORE ou outros módulos.
 */
export default function BibliotecaComentariosModule({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
  initialSectionId,
  sectionRequestNonce,
}: DaletModuleProps) {
  const provider = useMemo(() => createCommentaryProvider(), []);

  const books = useMemo<CommentaryBookOption[]>(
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

  const hostBridge = useMemo<CommentaryHostBridge>(
    () => ({
      openPassageInReader: ({ bookName, chapter, verse, workTitle }) => {
        onSelectTool({
          id: `com-leitor-${bookName}-${chapter}-${verse}`,
          code: 'COM-REF',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Biblioteca de Comentários',
          summary: `Leitura contextual de ${bookName} ${chapter}:${verse} acionada a partir da obra "${workTitle}".`,
          availabilityLabel: 'Via Biblioteca de Comentários',
          iconName: 'commentary',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Passagem de estudo: ${bookName} ${chapter}:${verse}`,
            `Obra consultada: ${workTitle}`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule('leitura-biblica');
      },
    }),
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  return (
    <CommentaryLibraryView
      books={books}
      provider={provider}
      hostBridge={hostBridge}
      initialSectionId={initialSectionId}
      sectionRequestNonce={sectionRequestNonce}
    />
  );
}
