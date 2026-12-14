import { useMemo } from 'react';
import { ChronologyWorkspaceView } from '../chronology/ChronologyWorkspaceView';
import { createChronologyProvider } from '../chronology/chronologyProvider';
import type { ChronologyHostBridge } from '../chronology/contracts';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino do micronúcleo independente Cronologia Bíblica.
 * Comunica-se exclusivamente por contratos sem alterar CORE ou módulos existentes.
 */
export default function CronologiaBiblicaModule({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
  initialSectionId,
  sectionRequestNonce,
}: DaletModuleProps) {
  const provider = useMemo(() => createChronologyProvider(), []);

  const hostBridge = useMemo<ChronologyHostBridge>(
    () => ({
      openVerseInReader: ({ bookName, chapter, verse, eventTitle }) => {
        onSelectTool({
          id: `cro-ref-${bookName}-${chapter}-${verse}`,
          code: 'CRO-REF',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Cronologia Bíblica',
          summary: `Marco cronológico "${eventTitle}" aberto no Leitor Bíblico.`,
          availabilityLabel: 'Via Cronologia Bíblica',
          iconName: 'clock',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Marco histórico: ${eventTitle}`,
            `Referência bíblica selecionada: ${bookName} ${chapter}:${verse}`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule('leitura-biblica');
      },
    }),
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  return (
    <ChronologyWorkspaceView
      provider={provider}
      hostBridge={hostBridge}
      initialSectionId={initialSectionId}
      sectionRequestNonce={sectionRequestNonce}
    />
  );
}
