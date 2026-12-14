import { useMemo } from 'react';
import { CalendarWorkspaceView } from '../calendar/CalendarWorkspaceView';
import { createCalendarProvider } from '../calendar/calendarProvider';
import type { CalendarHostBridge } from '../calendar/contracts';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino do micronúcleo independente Calendário e Festas Bíblicas.
 * Comunica-se exclusivamente por contratos sem alterar o CORE ou módulos existentes.
 */
export default function CalendarioFestasModule({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
  initialSectionId,
  sectionRequestNonce,
}: DaletModuleProps) {
  const provider = useMemo(() => createCalendarProvider(), []);

  const hostBridge = useMemo<CalendarHostBridge>(
    () => ({
      openVerseInReader: ({ bookName, chapter, verse, feastName }) => {
        onSelectTool({
          id: `cal-ref-${bookName}-${chapter}-${verse}`,
          code: 'CAL-REF',
          title: `${bookName} ${chapter}:${verse}`,
          category: 'Calendário e Festas Bíblicas',
          summary: `Passagem associada a "${feastName}" aberta no Leitor Bíblico.`,
          availabilityLabel: 'Via Calendário e Festas',
          iconName: 'calendar',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Solenidade / Mês: ${feastName}`,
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
    <CalendarWorkspaceView
      provider={provider}
      hostBridge={hostBridge}
      initialSectionId={initialSectionId}
      sectionRequestNonce={sectionRequestNonce}
    />
  );
}
