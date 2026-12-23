import { useMemo } from 'react';
import { abrirVersiculo } from '../core/destinos';
import { CivilizationWorkspaceView } from '../civilizations/CivilizationWorkspaceView';
import { createCivilizationProvider } from '../civilizations/civilizationProvider';
import type { CivilizationHostBridge } from '../civilizations/contracts';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino do micronúcleo independente Povos e Civilizações Bíblicas.
 * Comunica-se exclusivamente por contratos sem alterar o CORE ou módulos existentes.
 */
export default function PovosCivilizacoesModule({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
  initialDestino,
  destinoRequestNonce,
}: DaletModuleProps) {
  const provider = useMemo(() => createCivilizationProvider(), []);

  const hostBridge = useMemo<CivilizationHostBridge>(
    () => ({
      openVerseInReader: ({ bookId, bookName, chapter, verse, civilizationName }) => {
        onSelectTool({
          id: `civ-ref-${bookName}-${chapter}-${verse}`,
          code: 'POV-REF',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Povos e Civilizações Bíblicas',
          summary: `Passagem relacionada a "${civilizationName}" aberta no Leitor Bíblico.`,
          availabilityLabel: 'Via Povos e Civilizações',
          iconName: 'globe',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Povo / Civilização: ${civilizationName}`,
            `Referência bíblica selecionada: ${bookName} ${chapter}:${verse}`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule('leitura-biblica', abrirVersiculo(bookId, chapter, verse));
      },
    }),
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  return (
    <CivilizationWorkspaceView
      provider={provider}
      hostBridge={hostBridge}
      initialDestino={initialDestino}
      destinoRequestNonce={destinoRequestNonce}
    />
  );
}
