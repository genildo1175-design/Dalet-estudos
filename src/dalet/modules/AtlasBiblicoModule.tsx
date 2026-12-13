import { useCallback } from 'react';
import { SatelliteAtlasView } from '../atlas/SatelliteAtlasView';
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
export default function AtlasBiblicoModule({ onNavigateModule }: DaletModuleProps) {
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

  return <SatelliteAtlasView onOpenPassage={openPassage} />;
}
