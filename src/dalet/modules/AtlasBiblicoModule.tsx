import { useMemo } from 'react';
import { AtlasWorkspaceView } from '../atlas/AtlasWorkspaceView';
import { createAtlasProvider } from '../atlas/atlasProvider';
import type { AtlasHostBridge } from '../atlas/contracts';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino do micronúcleo independente Atlas Bíblico Interativo.
 * Comunica-se exclusivamente por contratos sem alterar CORE, App.tsx ou main.tsx.
 */
export default function AtlasBiblicoModule({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
}: DaletModuleProps) {
  const provider = useMemo(() => createAtlasProvider(), []);

  const hostBridge = useMemo<AtlasHostBridge>(
    () => ({
      openVerseInReader: ({ bookName, chapter, verse, placeName }) => {
        onSelectTool({
          id: `atlas-ref-${bookName}-${chapter}-${verse}`,
          code: 'ATL-REF',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Atlas Bíblico',
          summary: `Referência geográfica vinculada a ${placeName} aberta pelo Atlas Bíblico Interativo.`,
          availabilityLabel: 'Via Atlas Bíblico',
          iconName: 'map',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Localidade / Elemento: ${placeName}`,
            `Passagem selecionada: ${bookName} ${chapter}:${verse}`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule('leitura-biblica');
      },
    }),
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  return <AtlasWorkspaceView provider={provider} hostBridge={hostBridge} />;
}
