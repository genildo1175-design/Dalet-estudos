import { useCallback, useMemo } from 'react';
import { abrirVersiculo } from '../core/destinos';
import {
  SatelliteAtlasView,
  type SatelliteAtlasInitialFocus,
} from '../atlas/SatelliteAtlasView';
import { READER_ATLAS_FOCUS_KEY } from '../components/reader/readerShared';
import type { MapStop } from '../atlas/journeyMaps';
import {
  CHEGADA_LINHA_TEMPO_KEY,
  type ChegadaLinhaTempo,
} from '../atlas/atlasTimeline';
import {
  loadReaderPosition,
  persistReaderPosition,
} from '../services/readerPersistenceService';
import type { DaletModuleProps } from '../types/navigation';

/**
 * Atlas Bíblico: mapa sobre imagem de satélite com rotas coloridas
 * (viagens de Paulo, Êxodo, Jesus, Abraão). Tocar numa cidade mostra a
 * passagem; "Abrir no Leitor" grava a posição e navega para o Leitor,
 * que abre limpo com o versículo em foco.
 */
export default function AtlasBiblicoModule({
  onNavigateModule,
  initialDestino,
  destinoRequestNonce,
}: DaletModuleProps) {
  const openPassage = useCallback(
    (stop: MapStop) => {
      const current = loadReaderPosition();
      persistReaderPosition({
        ...current,
        bookId: stop.bookId,
        chapter: stop.chapter,
        selectedVerseNumber: stop.verse,
      });
      onNavigateModule(
        'leitura-biblica',
        abrirVersiculo(stop.bookId, stop.chapter, stop.verse),
      );
    },
    [onNavigateModule],
  );

  // Mini-mapa do Leitor: abre já enquadrado na região do livro.
  const initialFocus = useMemo<SatelliteAtlasInitialFocus | null>(() => {
    try {
      const raw = window.localStorage.getItem(READER_ATLAS_FOCUS_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<SatelliteAtlasInitialFocus>;
      if (
        typeof parsed.mapId === 'string' &&
        typeof parsed.lat === 'number' &&
        typeof parsed.lon === 'number' &&
        typeof parsed.zoom === 'number'
      ) {
        return {
          mapId: parsed.mapId,
          lat: parsed.lat,
          lon: parsed.lon,
          zoom: parsed.zoom,
        };
      }
    } catch {
      // Sem foco salvo, o Atlas abre no enquadramento padrão.
    }
    return null;
  }, []);

  // Botão “Linha do Tempo” do mapa do texto/Atlas (18 dez 2026):
  // um mapa só — leva à cronologia no modelo Mapa preservando
  // era, rota e parada tocada; a volta ao texto continua pelo
  // Leitor, como já era.
  const abrirLinhaTempo = useCallback(
    (contexto: {
      eraId: ChegadaLinhaTempo['eraId'];
      rotaId: string | null;
      parada: MapStop | null;
    }) => {
      try {
        const chegada: ChegadaLinhaTempo = {
          eraId: contexto.eraId,
          rotaId: contexto.rotaId,
          ...(contexto.parada
            ? {
                parada: {
                  nome: contexto.parada.name,
                  bookId: contexto.parada.bookId,
                  chapter: contexto.parada.chapter,
                  verse: contexto.parada.verse,
                },
              }
            : {}),
        };
        window.localStorage.setItem(
          CHEGADA_LINHA_TEMPO_KEY,
          JSON.stringify(chegada),
        );
        window.localStorage.setItem('dalet-linha-tempo-modelo-v1', 'mapa');
      } catch {
        // Sem armazenamento, a cronologia abre como estava salva.
      }
      onNavigateModule('cronologia-biblica');
    },
    [onNavigateModule],
  );

  return (
    <SatelliteAtlasView
      onOpenPassage={openPassage}
      onAbrirLinhaTempo={abrirLinhaTempo}
      initialFocus={initialFocus}
      initialDestino={initialDestino}
      destinoRequestNonce={destinoRequestNonce}
    />
  );
}
