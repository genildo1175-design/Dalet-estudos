import { useCallback, useMemo, useState } from 'react';
import { CalendarWorkspaceView } from '../calendar/CalendarWorkspaceView';
import { createCalendarProvider } from '../calendar/calendarProvider';
import type { CalendarHostBridge } from '../calendar/contracts';
import { abrirVersiculo } from '../core/destinos';
import {
  JanelaVersiculoFlutuante,
  type ReferenciaJanelaVersiculo,
} from '../components/JanelaVersiculoFlutuante';
import {
  guardarRetornoRevista,
  lerEstadoRevista,
} from '../components/retornoRevista';
import type { BibleTranslationId } from '../services/biblicalTextService';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino do DALET | OS TEMPOS DE DEUS (lote 1,
 * 19 dez 2026). Referência tocada abre a mesma janela
 * flutuante do versículo das outras revistas, sem sair da
 * página nem abrir painel de contexto por cima. Ir ao texto
 * completo guarda o retorno exato — publicação, vista, busca,
 * mês, ficha e rolagem — com botão visível no Leitor para
 * voltar ao ponto de leitura.
 */
export default function CalendarioFestasModule({
  onSelectTool,
  onNavigateModule,
  initialDestino,
  destinoRequestNonce,
}: DaletModuleProps) {
  const provider = useMemo(() => createCalendarProvider(), []);
  const [versiculoAberto, setVersiculoAberto] =
    useState<ReferenciaJanelaVersiculo | null>(null);

  const hostBridge = useMemo<CalendarHostBridge>(
    () => ({
      openVerseInReader: ({ bookId, bookName, chapter, verse, feastName }) => {
        setVersiculoAberto({
          bookId,
          bookName,
          chapter,
          verse,
          elementName: feastName,
        });
      },
    }),
    [],
  );

  const irAoTextoCompleto = useCallback(
    (referencia: ReferenciaJanelaVersiculo, traducao: BibleTranslationId) => {
      guardarRetornoRevista(
        'calendario-festas',
        'DALET | OS TEMPOS DE DEUS',
        lerEstadoRevista('dalet-tempos-estado-v1'),
      );
      onSelectTool({
        id: `tempos-ref-${referencia.bookName}-${referencia.chapter}-${referencia.verse}`,
        code: 'TEMPOS-REF',
        title: `${referencia.bookName} ${referencia.chapter}:${referencia.verse}`,
        category: 'DALET | OS TEMPOS DE DEUS',
        // "aberta a partir de" é o sinal que o shell usa para não
        // abrir o painel de contexto por cima do texto bíblico.
        summary: `Passagem aberta a partir de "${referencia.elementName}" no Leitor Bíblico.`,
        availabilityLabel: 'Via DALET | OS TEMPOS DE DEUS',
        iconName: 'calendar',
        targetModuleId: 'leitura-biblica',
        contextNotes: [
          `Solenidade / Mês: ${referencia.elementName}`,
          `Referência bíblica selecionada: ${referencia.bookName} ${referencia.chapter}:${referencia.verse}`,
        ],
      });
      onNavigateModule(
        'leitura-biblica',
        abrirVersiculo(
          referencia.bookId,
          referencia.chapter,
          referencia.verse,
          traducao,
        ),
      );
      setVersiculoAberto(null);
    },
    [onNavigateModule, onSelectTool],
  );

  return (
    <>
      <CalendarWorkspaceView
        provider={provider}
        hostBridge={hostBridge}
        initialDestino={initialDestino}
        destinoRequestNonce={destinoRequestNonce}
      />
      {versiculoAberto ? (
        <JanelaVersiculoFlutuante
          referencia={versiculoAberto}
          onFechar={() => setVersiculoAberto(null)}
          onIrTextoCompleto={irAoTextoCompleto}
        />
      ) : null}
    </>
  );
}
