import { useMemo } from 'react';
import { abrirVersiculo } from '../core/destinos';
import { CharacterWorkspaceView } from '../characters/CharacterWorkspaceView';
import { createCharacterProvider } from '../characters/characterProvider';
import type { CharacterHostBridge } from '../characters/contracts';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino do micronúcleo independente Enciclopédia de Personagens.
 * Comunica-se exclusivamente por contratos sem alterar o CORE ou módulos existentes.
 */
export default function EnciclopediaPersonagensModule({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
  initialDestino,
  destinoRequestNonce,
}: DaletModuleProps) {
  const provider = useMemo(() => createCharacterProvider(), []);

  const hostBridge = useMemo<CharacterHostBridge>(
    () => ({
      openVerseInReader: ({ bookId, bookName, chapter, verse, characterName }) => {
        onSelectTool({
          id: `char-ref-${bookName}-${chapter}-${verse}`,
          code: 'PER-REF',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Enciclopédia de Personagens',
          summary: `Referência associada a "${characterName}" aberta no Leitor Bíblico.`,
          availabilityLabel: 'Via Enciclopédia de Personagens',
          iconName: 'users',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Personagem: ${characterName}`,
            `Referência selecionada: ${bookName} ${chapter}:${verse}`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule('leitura-biblica', abrirVersiculo(bookId, chapter, verse));
      },
      openInGenealogies: (characterName) => {
        onSelectTool({
          id: `char-gen-${characterName}`,
          code: 'PER-GEN',
          title: `Genealogia · ${characterName}`,
          category: 'Genealogias Bíblicas',
          summary: `Consulta de linhagem solicitada a partir da ficha de ${characterName}.`,
          availabilityLabel: 'Via Enciclopédia de Personagens',
          iconName: 'git-fork',
          targetModuleId: 'genealogias-biblicas',
          contextNotes: [`Personagem em estudo: ${characterName}`],
        });
        onNavigateModule('genealogias-biblicas');
      },
      openInChronology: (characterName) => {
        onSelectTool({
          id: `char-cro-${characterName}`,
          code: 'PER-CRO',
          title: `Cronologia · ${characterName}`,
          category: 'Cronologia Bíblica',
          summary: `Marcos históricos associados a ${characterName}.`,
          availabilityLabel: 'Via Enciclopédia de Personagens',
          iconName: 'clock',
          targetModuleId: 'cronologia-biblica',
          contextNotes: [`Personagem em estudo: ${characterName}`],
        });
        onNavigateModule('cronologia-biblica');
      },
    }),
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  return (
    <CharacterWorkspaceView
      provider={provider}
      hostBridge={hostBridge}
      initialDestino={initialDestino}
      destinoRequestNonce={destinoRequestNonce}
    />
  );
}
