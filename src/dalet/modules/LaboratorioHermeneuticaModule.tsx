import { useMemo } from 'react';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import { HermeneuticsLabView } from '../hermeneutics/HermeneuticsLabView';
import type {
  HermeneuticsBookOption,
  HermeneuticsHostBridge,
} from '../hermeneutics/contracts';
import { createHermeneuticsProvider } from '../hermeneutics/hermeneuticsProvider';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino do micronúcleo independente Laboratório de Hermenêutica.
 * Comunica-se exclusivamente por contratos sem alterar o CORE ou outros módulos.
 */
export default function LaboratorioHermeneuticaModule({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
}: DaletModuleProps) {
  const provider = useMemo(() => createHermeneuticsProvider(), []);

  const books = useMemo<HermeneuticsBookOption[]>(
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

  const hostBridge = useMemo<HermeneuticsHostBridge>(
    () => ({
      openVerseInReader: ({ bookName, chapter, verse }) => {
        onSelectTool({
          id: `herm-leitor-${bookName}-${chapter}-${verse}`,
          code: 'HRM-REF',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Laboratório de Hermenêutica',
          summary: `Leitura contextual de ${bookName} ${chapter}:${verse} acionada a partir do Laboratório de Hermenêutica.`,
          availabilityLabel: 'Via Laboratório de Hermenêutica',
          iconName: 'book',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Passagem selecionada: ${bookName} ${chapter}:${verse}`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule('leitura-biblica');
      },
      openExegesisModule: (reference) => {
        onSelectTool({
          id: `herm-exegese-${reference}`,
          code: 'HRM-EXE',
          title: reference,
          category: 'Laboratório de Exegese',
          summary: `Investigação exegética de ${reference} aberta a partir da Hermenêutica.`,
          availabilityLabel: 'Via Laboratório de Hermenêutica',
          iconName: 'compass',
          targetModuleId: 'laboratorio-exegese',
          contextNotes: [`Passagem de origem: ${reference}`],
        });
        onOpenContextPanel();
        onNavigateModule('laboratorio-exegese');
      },
    }),
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  return (
    <HermeneuticsLabView
      books={books}
      provider={provider}
      hostBridge={hostBridge}
      initialBookId="psa"
      initialChapter={23}
      initialVerse={1}
    />
  );
}
