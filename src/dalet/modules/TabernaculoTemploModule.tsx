import { useMemo } from 'react';
import { TabernacleWorkspaceView } from '../tabernacle/TabernacleWorkspaceView';
import { createTabernacleProvider } from '../tabernacle/tabernacleProvider';
import type { TabernacleHostBridge } from '../tabernacle/contracts';
import { abrirVersiculo } from '../core/destinos';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino do micronúcleo independente Tabernáculo e Templo.
 * Comunica-se exclusivamente por contratos sem alterar o CORE ou módulos existentes.
 */
export default function TabernaculoTemploModule({
  onSelectTool,
  onNavigateModule,
  initialDestino,
  destinoRequestNonce,
}: DaletModuleProps) {
  const provider = useMemo(() => createTabernacleProvider(), []);

  const hostBridge = useMemo<TabernacleHostBridge>(
    () => ({
      openVerseInReader: ({ bookId, bookName, chapter, verse, elementName }) => {
        // Dentro da tela cheia da animação, sair dela antes de
        // trocar de tela: senão o Leitor abre atrás da cena cheia.
        if (document.fullscreenElement) {
          void document.exitFullscreen().catch(() => undefined);
        }
        onSelectTool({
          id: `tab-ref-${bookName}-${chapter}-${verse}`,
          code: 'TAB-REF',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Tabernáculo e Templo',
          // "aberta a partir de" é o sinal que o shell usa para não
          // abrir o painel de contexto por cima do texto bíblico.
          summary: `Passagem aberta a partir de "${elementName}" no Leitor Bíblico.`,
          availabilityLabel: 'Via Tabernáculo e Templo',
          iconName: 'landmark',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Elemento / Estrutura: ${elementName}`,
            `Referência bíblica selecionada: ${bookName} ${chapter}:${verse}`,
          ],
        });
        // Destino tipado com livro, capítulo e versículo: sem ele
        // o Leitor abria na última posição salva, não na passagem
        // tocada (print de Genildo, 18 dez 2026, 23:06 — "Êxodo
        // 27:1" não direcionava ao texto). O Leitor rola até o
        // versículo ao receber o destino.
        onNavigateModule('leitura-biblica', abrirVersiculo(bookId, chapter, verse));
      },
    }),
    [onNavigateModule, onSelectTool],
  );

  return (
    <TabernacleWorkspaceView
      provider={provider}
      hostBridge={hostBridge}
      initialDestino={initialDestino}
      destinoRequestNonce={destinoRequestNonce}
    />
  );
}
