import { useMemo } from 'react';
import { ArchaeologyWorkspaceView } from '../archaeology/ArchaeologyWorkspaceView';
import { createArchaeologyProvider } from '../archaeology/archaeologyProvider';
import type { ArchaeologyHostBridge } from '../archaeology/contracts';
import type { DaletModuleProps } from '../types/navigation';
import { abrirCidade, abrirPorId, abrirVersiculo } from '../core/destinos';

/**
 * Adaptador fino do micronúcleo independente Arqueologia Bíblica.
 * Comunica-se exclusivamente por contratos sem alterar o CORE.
 */
export default function ArqueologiaBiblicaModule({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
  initialDestino,
  destinoRequestNonce,
}: DaletModuleProps) {
  const provider = useMemo(() => createArchaeologyProvider(), []);

  const hostBridge = useMemo<ArchaeologyHostBridge>(
    () => ({
      openVerseInReader: ({ bookId, bookName, chapter, verse, artifactTitle }) => {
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
        onNavigateModule('leitura-biblica', abrirVersiculo(bookId, chapter, verse));
      },
      openInAtlas: (destino) => {
        onNavigateModule(
          'atlas-biblico',
          destino.tipo === 'lugar' ? abrirPorId('lugar', destino.id) : abrirCidade(destino.nome),
        );
      },
    }),
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  return (
    <ArchaeologyWorkspaceView
      provider={provider}
      hostBridge={hostBridge}
      initialDestino={initialDestino}
      destinoRequestNonce={destinoRequestNonce}
    />
  );
}
