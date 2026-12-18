import { Suspense, lazy, useCallback, useMemo } from 'react';
import { LinhaDoTempoView } from '../linha-do-tempo/LinhaDoTempoView';
import type { PonteLinhaTempo } from '../linha-do-tempo/contracts';
import type { MapStop } from '../atlas/journeyMaps';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Adaptador fino da Linha do Tempo (pasta isolada `linha-do-tempo/`).
 * Traduz as props do aplicativo para o contrato da pasta e entrega o
 * mapa: um mapa só na aplicação — o do Atlas (MapLibre com Mapa,
 * Relevo e Satélite, o mesmo do menu lateral e da tela do texto
 * bíblico), carregado preguiçosamente e compartilhando o chunk do
 * Atlas, com as 17 eras no seletor e a animação da rota. Nada de
 * segundo motor de mapa (correção de Genildo, 18 dez 2026).
 */
const SatelliteAtlasView = lazy(() =>
  import('../atlas/SatelliteAtlasView').then((modulo) => ({
    default: modulo.SatelliteAtlasView,
  })),
);

export default function CronologiaBiblicaModule({
  onSelectTool,
  onNavigateModule,
  onOpenContextPanel,
  initialDestino,
  destinoRequestNonce,
}: DaletModuleProps) {
  const abrirVersiculo = useCallback<PonteLinhaTempo['abrirVersiculo']>(
    (referencia, tituloEvento) => {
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
    [onNavigateModule, onOpenContextPanel, onSelectTool],
  );

  const ponte = useMemo<PonteLinhaTempo>(
    () => ({
      abrirVersiculo,
      renderMapa: (pedido) => (
        <div className="overflow-hidden rounded-2xl border border-[#D8DFCE]">
          <Suspense
            fallback={
              <p className="flex h-[68dvh] min-h-[480px] items-center justify-center bg-[#eef3ea] text-sm font-semibold text-[#374151]">
                Abrindo o mapa…
              </p>
            }
          >
            <SatelliteAtlasView
              modoLinhaTempo
              alturaClassName="h-[68dvh] min-h-[480px]"
              eraControladaId={pedido.eraId}
              rotaControladaId={pedido.rotaId}
              controleNonce={pedido.nonce}
              onOpenPassage={(stop: MapStop) =>
                abrirVersiculo(
                  {
                    bookId: stop.bookId,
                    bookName: stop.refLabel,
                    chapter: stop.chapter,
                    verse: stop.verse,
                    rotulo: stop.refLabel,
                  },
                  stop.name,
                )
              }
            />
          </Suspense>
        </div>
      ),
    }),
    [abrirVersiculo],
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
