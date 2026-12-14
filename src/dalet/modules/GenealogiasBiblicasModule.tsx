import { useMemo } from 'react';
import { GenealogyWorkspaceView } from '../genealogies/GenealogyWorkspaceView';
import { createGenealogyProvider } from '../genealogies/genealogyProvider';
import type { GenealogyHostBridge } from '../genealogies/contracts';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino do micronúcleo independente Genealogias Bíblicas.
 * Comunica-se exclusivamente por contratos sem alterar o CORE ou módulos existentes.
 */
export default function GenealogiasBiblicasModule({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
  initialSectionId,
  sectionRequestNonce,
}: DaletModuleProps) {
  const provider = useMemo(() => createGenealogyProvider(), []);

  const hostBridge = useMemo<GenealogyHostBridge>(
    () => ({
      openVerseInReader: ({ bookName, chapter, verse, personName }) => {
        onSelectTool({
          id: `gen-ref-${bookName}-${chapter}-${verse}`,
          code: 'GEN-REF',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Genealogias Bíblicas',
          summary: `Referência genealógica associada a "${personName}" aberta no Leitor Bíblico.`,
          availabilityLabel: 'Via Genealogias Bíblicas',
          iconName: 'git-fork',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Personagem / Quadro: ${personName}`,
            `Passagem bíblica selecionada: ${bookName} ${chapter}:${verse}`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule('leitura-biblica');
      },
    }),
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  return (
    <GenealogyWorkspaceView
      provider={provider}
      hostBridge={hostBridge}
      initialSectionId={initialSectionId}
      sectionRequestNonce={sectionRequestNonce}
    />
  );
}
