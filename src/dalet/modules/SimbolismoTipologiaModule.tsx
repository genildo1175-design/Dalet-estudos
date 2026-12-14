import { useMemo } from 'react';
import { SymbolismWorkspaceView } from '../symbolism/SymbolismWorkspaceView';
import { createSymbolismProvider } from '../symbolism/symbolismProvider';
import type { SymbolismHostBridge } from '../symbolism/contracts';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino do micronúcleo independente Simbolismo e Tipologia Bíblica.
 * Comunica-se exclusivamente por contratos sem alterar o CORE ou módulos existentes.
 */
export default function SimbolismoTipologiaModule({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
  initialSectionId,
  sectionRequestNonce,
}: DaletModuleProps) {
  const provider = useMemo(() => createSymbolismProvider(), []);

  const hostBridge = useMemo<SymbolismHostBridge>(
    () => ({
      openVerseInReader: ({ bookName, chapter, verse, symbolTitle }) => {
        onSelectTool({
          id: `sym-ref-${bookName}-${chapter}-${verse}`,
          code: 'SYM-REF',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Simbolismo e Tipologia Bíblica',
          summary: `Passagem associada a "${symbolTitle}" aberta no Leitor Bíblico.`,
          availabilityLabel: 'Via Simbolismo e Tipologia',
          iconName: 'layers',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Símbolo / Tema investigado: ${symbolTitle}`,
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
    <SymbolismWorkspaceView
      provider={provider}
      hostBridge={hostBridge}
      initialSectionId={initialSectionId}
      sectionRequestNonce={sectionRequestNonce}
    />
  );
}
