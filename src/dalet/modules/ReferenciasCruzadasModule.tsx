import { useMemo } from 'react';
import { CrossReferencesWorkspaceView } from '../cross-references/CrossReferencesWorkspaceView';
import type {
  CrossRefBookOption,
  CrossRefHostBridge,
} from '../cross-references/contracts';
import { createCrossRefProvider } from '../cross-references/crossRefProvider';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino do micronúcleo independente Referências Cruzadas.
 * Comunica-se exclusivamente por contratos sem alterar o CORE ou outros módulos.
 */
export default function ReferenciasCruzadasModule({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
}: DaletModuleProps) {
  const books = useMemo<CrossRefBookOption[]>(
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

  const provider = useMemo(() => createCrossRefProvider(books), [books]);

  const hostBridge = useMemo<CrossRefHostBridge>(
    () => ({
      openVerseInReader: ({ bookName, chapter, verse, relationLabel }) => {
        onSelectTool({
          id: `xref-leitor-${bookName}-${chapter}-${verse}`,
          code: 'XREF-LEITOR',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Referências Cruzadas',
          summary: `Leitura contextual de ${bookName} ${chapter}:${verse} acionada pela rede de referências cruzadas.`,
          availabilityLabel: 'Via Referências Cruzadas',
          iconName: 'link',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Passagem de destino: ${bookName} ${chapter}:${verse}`,
            relationLabel ? `Natureza da conexão: ${relationLabel}` : '',
          ].filter(Boolean),
        });
        onOpenContextPanel();
        onNavigateModule('leitura-biblica');
      },
    }),
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  return (
    <CrossReferencesWorkspaceView
      books={books}
      provider={provider}
      hostBridge={hostBridge}
      initialBookId="gen"
      initialChapter={3}
      initialVerse={null}
    />
  );
}
