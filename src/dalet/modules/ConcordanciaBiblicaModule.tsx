import { useMemo } from 'react';
import { abrirVersiculo } from '../core/destinos';
import { ConcordanceView } from '../concordance/ConcordanceView';
import type {
  ConcordanceBookOption,
  ConcordanceHostBridge,
} from '../concordance/contracts';
import { createSupabaseConcordanceProvider } from '../concordance/supabaseProvider';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino que conecta o micronúcleo independente de Concordância Bíblica
 * aos contratos de navegação da plataforma, sem acoplamento direto a outros módulos.
 */
export default function ConcordanciaBiblicaModule({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
}: DaletModuleProps) {
  const provider = useMemo(() => createSupabaseConcordanceProvider(), []);

  const books = useMemo<ConcordanceBookOption[]>(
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

  const hostBridge = useMemo<ConcordanceHostBridge>(
    () => ({
      openVerseInReader: ({ bookId, bookName, chapter, verse, strongCodes }) => {
        onSelectTool({
          id: `concordancia-leitor-${bookName}-${chapter}-${verse}`,
          code: 'CONC-REF',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Concordância Bíblica',
          summary: `Passagem aberta a partir da Concordância Bíblica para leitura integral em ${bookName} ${chapter}:${verse}.`,
          availabilityLabel: 'Via Concordância',
          iconName: 'book',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Referência localizada: ${bookName} ${chapter}:${verse}`,
            strongCodes.length > 0
              ? `Códigos Strong associados: ${strongCodes.join(', ')}`
              : 'Sem códigos Strong adicionais selecionados.',
          ],
        });
        onOpenContextPanel();
        onNavigateModule('leitura-biblica', abrirVersiculo(bookId, chapter, verse));
      },
      openStrongEntry: (strongCode, contextReference) => {
        onSelectTool({
          id: `concordancia-strong-${strongCode}`,
          code: strongCode,
          title: `Strong ${strongCode}`,
          category: 'Dicionário Strong',
          summary: `Verbete ${strongCode} acionado a partir da ocorrência em ${contextReference}.`,
          availabilityLabel: 'Via Concordância',
          iconName: 'book-marked',
          targetModuleId: 'dicionario-strong',
          contextNotes: [
            `Código Strong: ${strongCode}`,
            `Ocorrência de origem: ${contextReference}`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule('dicionario-strong');
      },
    }),
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  return (
    <ConcordanceView
      books={books}
      provider={provider}
      hostBridge={hostBridge}
      pageSize={20}
      aberturaRevista
    />
  );
}
