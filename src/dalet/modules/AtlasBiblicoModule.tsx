import { useCallback, useMemo } from 'react';
import {
  SatelliteAtlasView,
  type SatelliteAtlasInitialFocus,
} from '../atlas/SatelliteAtlasView';
import { READER_ATLAS_FOCUS_KEY } from '../components/reader/readerShared';
import type { MapStop } from '../atlas/journeyMaps';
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
  initialSectionId,
  sectionRequestNonce,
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
      onNavigateModule('leitura-biblica');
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

  return (
    <SatelliteAtlasView
      onOpenPassage={openPassage}
      initialFocus={initialFocus}
      initialSectionId={initialSectionId}
      sectionRequestNonce={sectionRequestNonce}
    />
  );
}
