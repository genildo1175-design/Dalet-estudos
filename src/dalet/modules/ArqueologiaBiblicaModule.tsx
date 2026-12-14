import { useMemo } from 'react';
import { ArchaeologyWorkspaceView } from '../archaeology/ArchaeologyWorkspaceView';
import { createArchaeologyProvider } from '../archaeology/archaeologyProvider';
import type { ArchaeologyHostBridge } from '../archaeology/contracts';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino do micronúcleo independente Arqueologia Bíblica.
 * Comunica-se exclusivamente por contratos sem alterar o CORE.
 */
export default function ArqueologiaBiblicaModule({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
  initialSectionId,
  sectionRequestNonce,
}: DaletModuleProps) {
  const provider = useMemo(() => createArchaeologyProvider(), []);

  const hostBridge = useMemo<ArchaeologyHostBridge>(
    () => ({
      openVerseInReader: ({ bookName, chapter, verse, artifactTitle }) => {
        onSelectTool({
          id: `arq-ref-${bookName}-${chapter}-${verse}`,
          code: 'ARQ-REF',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Arqueologia Bíblica',
          summary: `Passagem associada ao achado "${artifactTitle}" aberta a partir do módulo de Arqueologia Bíblica.`,
          availabilityLabel: 'Via Arqueologia Bíblica',
          iconName: 'landmark',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Achado arqueológico: ${artifactTitle}`,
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
    <ArchaeologyWorkspaceView
      provider={provider}
      hostBridge={hostBridge}
      initialSectionId={initialSectionId}
      sectionRequestNonce={sectionRequestNonce}
    />
  );
}
