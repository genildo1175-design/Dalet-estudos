import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LinhaDoTempoView } from '../linha-do-tempo/LinhaDoTempoView';
import type {
  EventoTempo,
  PonteLinhaTempo,
} from '../linha-do-tempo/contracts';
import { CartaoEventoTempo } from '../linha-do-tempo/CartaoEventoTempo';
import { EVENTOS } from '../linha-do-tempo/dados';
import { eraForMapId } from '../atlas/atlasTimeline';
import type { JourneyMap, MapStop } from '../atlas/journeyMaps';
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

  // Card específico do ponto tocado no mapa: o mesmo card flutuante
  // da Perspectiva, aberto sobre o mapa (uma ficha só).
  const [cardMapa, setCardMapa] = useState<EventoTempo | null>(null);
  const abrirCardParada = useCallback((stop: MapStop, journey: JourneyMap) => {
    const evento =
      EVENTOS.find(
        (e) =>
          e.rotaId === journey.id &&
          e.referencias.some(
            (r) =>
              r.bookId === stop.bookId &&
              r.chapter === stop.chapter &&
              r.verse === stop.verse,
          ),
      ) ??
      EVENTOS.find(
        (e) =>
          e.rotaId === journey.id &&
          e.lugares.some((l) => l.nome.startsWith(stop.name)),
      );
    setCardMapa(
      evento ?? {
        id: `parada-${journey.id}-${stop.name}`,
        eraId: eraForMapId(journey.id),
        titulo: stop.name,
        data: journey.subtitle,
        certeza: 'cerca-de',
        anoOrdem: 0,
        resumo: stop.note,
        detalhe: stop.detalhe ?? stop.note,
        pessoas: [],
        lugares: [{ nome: stop.name, lat: stop.lat, lon: stop.lon }],
        referencias: [
          {
            bookId: stop.bookId,
            bookName: stop.refLabel,
            chapter: stop.chapter,
            verse: stop.verse,
            rotulo: stop.refLabel,
          },
        ],
        rotaId: journey.id,
      },
    );
  }, []);

  // Tela cheia do mapa (pedido de Genildo): botão claro sobre o
  // mapa; sem suporte a fullscreen, expande na própria página.
  const mapaWrapRef = useRef<HTMLDivElement | null>(null);
  const [mapaExpandido, setMapaExpandido] = useState(false);
  useEffect(() => {
    const aoMudar = () => {
      if (!document.fullscreenElement) setMapaExpandido(false);
    };
    document.addEventListener('fullscreenchange', aoMudar);
    return () => document.removeEventListener('fullscreenchange', aoMudar);
  }, []);
  const alternarTelaCheiaMapa = useCallback(async () => {
    const wrap = mapaWrapRef.current;
    if (!wrap) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        setMapaExpandido(false);
        return;
      }
      if (wrap.requestFullscreen) {
        await wrap.requestFullscreen();
        setMapaExpandido(true);
        return;
      }
      throw new Error('sem fullscreen');
    } catch {
      setMapaExpandido((valor) => !valor);
    }
  }, []);

  const ponte = useMemo<PonteLinhaTempo>(
    () => ({
      abrirVersiculo,
      renderMapa: (pedido) => (
        <div
          ref={mapaWrapRef}
          className={
            mapaExpandido
              ? 'fixed inset-0 z-[90] bg-[#eef3ea]'
              : 'relative overflow-hidden rounded-2xl border border-[#D8DFCE]'
          }
        >
          <button
            type="button"
            onClick={alternarTelaCheiaMapa}
            aria-pressed={mapaExpandido}
            className="absolute bottom-3 right-3 z-50 flex min-h-[44px] items-center gap-2 rounded-full bg-black/65 px-4 text-sm font-bold text-amber-100 shadow-lg"
          >
            <span aria-hidden="true">{mapaExpandido ? '⤢' : '⛶'}</span>
            {mapaExpandido ? 'Sair da tela cheia' : 'Tela cheia'}
          </button>
          <Suspense
            fallback={
              <p className="flex h-[68dvh] min-h-[480px] items-center justify-center bg-[#eef3ea] text-sm font-semibold text-[#374151]">
                Abrindo o mapa…
              </p>
            }
          >
            <SatelliteAtlasView
              modoLinhaTempo
              alturaClassName={
                mapaExpandido ? 'h-full min-h-0' : 'h-[76dvh] min-h-[520px]'
              }
              eraControladaId={pedido.eraId}
              rotaControladaId={pedido.rotaId}
              controleNonce={pedido.nonce}
              onParadaLinhaTempo={abrirCardParada}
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
          {cardMapa ? (
            <div className="absolute inset-x-2 bottom-16 z-40 flex max-h-[80%] flex-col overflow-hidden rounded-3xl border border-[#D8DFCE] bg-white shadow-2xl sm:inset-x-auto sm:bottom-3 sm:right-16 sm:w-[420px]">
              <CartaoEventoTempo
                key={cardMapa.id}
                evento={cardMapa}
                detalhesAbertos
                capaPrioritaria
                onAbrirVersiculo={abrirVersiculo}
                onFechar={() => setCardMapa(null)}
              />
            </div>
          ) : null}
        </div>
      ),
    }),
    [abrirVersiculo, abrirCardParada, cardMapa, mapaExpandido, alternarTelaCheiaMapa],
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
