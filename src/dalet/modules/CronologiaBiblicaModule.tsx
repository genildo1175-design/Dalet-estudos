import { useMemo } from 'react';
import { LinhaDoTempoView } from '../linha-do-tempo/LinhaDoTempoView';
import type { PonteLinhaTempo } from '../linha-do-tempo/contracts';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino da Linha do Tempo (pasta isolada `linha-do-tempo/`).
 * Só traduz as props do aplicativo para o contrato da pasta:
 * abrir versículo no Leitor e o destino `evento:<id>` da busca
 * universal (ids antigos dos 14 marcos continuam valendo).
 */
export default function CronologiaBiblicaModule({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
  initialDestino,
  destinoRequestNonce,
}: DaletModuleProps) {
  const ponte = useMemo<PonteLinhaTempo>(
    () => ({
      abrirVersiculo: (referencia, tituloEvento) => {
        onSelectTool({
          id: `lt-ref-${referencia.bookName}-${referencia.chapter}-${referencia.verse}`,
          code: 'LT-REF',
          title: `${referencia.bookName} ${referencia.chapter}:${referencia.verse}`,
          category: 'Linha do Tempo',
          summary: `Evento "${tituloEvento}" aberto no Leitor Bíblico.`,
          availabilityLabel: 'Via Linha do Tempo',
          iconName: 'clock',
          targetModuleId: 'leitura-biblica',
          contextNotes: [
            `Evento da linha do tempo: ${tituloEvento}`,
            `Referência bíblica selecionada: ${referencia.rotulo}`,
          ],
        });
        onOpenContextPanel();
        onNavigateModule('leitura-biblica');
      },
    }),
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  return (
    <LinhaDoTempoView
      ponte={ponte}
      destinoEventoId={
        initialDestino?.tipo === 'evento' ? initialDestino.id : null
      }
      destinoNonce={destinoRequestNonce}
    />
  );
}
