import { useMemo } from 'react';
import { TabernacleWorkspaceView } from '../tabernacle/TabernacleWorkspaceView';
import { createTabernacleProvider } from '../tabernacle/tabernacleProvider';
import type { TabernacleHostBridge } from '../tabernacle/contracts';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino do micronúcleo independente Tabernáculo e Templo.
 * Comunica-se exclusivamente por contratos sem alterar o CORE ou módulos existentes.
 */
export default function TabernaculoTemploModule({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
  initialSectionId,
  sectionRequestNonce,
}: DaletModuleProps) {
  const provider = useMemo(() => createTabernacleProvider(), []);

  const hostBridge = useMemo<TabernacleHostBridge>(
    () => ({
      openVerseInReader: ({ bookName, chapter, verse, elementName }) => {
        onSelectTool({
          id: `tab-ref-${bookName}-${chapter}-${verse}`,
          code: 'TAB-REF',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Tabernáculo e Templo',
          summary: `Passagem associada a "${elementName}" aberta no Leitor Bíblico.`,
          availabilityLabel: 'Via Tabernáculo e Templo',
          iconName: 'landmark',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Elemento / Estrutura: ${elementName}`,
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
    <TabernacleWorkspaceView
      provider={provider}
      hostBridge={hostBridge}
      initialSectionId={initialSectionId}
      sectionRequestNonce={sectionRequestNonce}
    />
  );
}
