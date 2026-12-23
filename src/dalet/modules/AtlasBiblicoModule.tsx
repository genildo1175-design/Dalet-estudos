import { useCallback, useMemo, useRef, useState } from 'react';
import { abrirVersiculo } from '../core/destinos';
import {
  SatelliteAtlasView,
  type CapturarPrintMapa,
  type PrintMapa,
  type SatelliteAtlasInitialFocus,
} from '../atlas/SatelliteAtlasView';
import {
  carregarCaderno,
  criarEntrada,
  gravarEntradaNaBase,
  salvarCaderno,
} from '../core/cadernoBase';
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

  // Print do mapa na posição/zoom atuais (pedido de Genildo,
  // 23 dez 2026): captura, mostra a imagem e oferece copiar
  // para as Anotações/Caderno, com as informações detalhadas
  // daquela posição já na nota.
  const capturarRef = useRef<CapturarPrintMapa | null>(null);
  const registrarCapturaMapa = useCallback(
    (capturar: CapturarPrintMapa | null) => {
      capturarRef.current = capturar;
    },
    [],
  );
  const [print, setPrint] = useState<PrintMapa | null>(null);
  const [gerandoPrint, setGerandoPrint] = useState(false);
  const [avisoPrint, setAvisoPrint] = useState<string | null>(null);
  const [guardado, setGuardado] = useState(false);

  const capturarPrint = useCallback(async () => {
    if (gerandoPrint) return;
    setGerandoPrint(true);
    setAvisoPrint(null);
    setGuardado(false);
    try {
      const resultado = await capturarRef.current?.();
      if (!resultado) {
        setAvisoPrint(
          'Não consegui gerar o print agora. Nada foi guardado; tente de novo em instantes.',
        );
        return;
      }
      setPrint(resultado);
    } finally {
      setGerandoPrint(false);
    }
  }, [gerandoPrint]);

  const copiarParaAnotacoes = useCallback(() => {
    if (!print || guardado) return;
    const primeiraRef = print.referencias?.[0];
    const entrada = criarEntrada({
      tipo: 'anotacao',
      titulo: print.titulo,
      corpo: `${print.detalhe}\n\nMinhas anotações:\n`,
      referencia: (print.referencias ?? [])
        .map((r) => r.rotulo)
        .join(' · '),
      bookId: primeiraRef?.bookId ?? null,
      chapter: primeiraRef?.chapter ?? null,
      verse: primeiraRef?.verse ?? null,
      tags: ['atlas'],
      origem: 'atlas',
      extra: { fonte: 'Atlas Bíblico' },
      lugares: print.lugares ?? [],
      anexos: [{
        nome: 'print-atlas.jpg',
        tipo: 'image/jpeg',
        tamanho: Math.round((print.dados.length * 3) / 4),
        dados: print.dados,
      }],
    });
    if (!salvarCaderno(gravarEntradaNaBase(carregarCaderno(), entrada))) {
      setAvisoPrint(
        'A anotação não coube no armazenamento deste aparelho. Nada foi guardado; apague anexos antigos no Caderno e tente de novo.',
      );
      return;
    }
    setAvisoPrint(null);
    setGuardado(true);
  }, [print, guardado]);

  return (
    <div className="relative">
      <SatelliteAtlasView
        onOpenPassage={openPassage}
        onAbrirLinhaTempo={abrirLinhaTempo}
        registrarCapturaMapa={registrarCapturaMapa}
        onCapturarPrint={() => void capturarPrint()}
        initialFocus={initialFocus}
        initialDestino={initialDestino}
        destinoRequestNonce={destinoRequestNonce}
      />
      {avisoPrint && !print ? (
        <p
          role="alert"
          className="absolute bottom-4 left-1/2 z-40 w-[min(92vw,420px)] -translate-x-1/2 rounded-2xl border px-4 py-3 text-sm font-semibold shadow-lg"
          style={{
            background: 'var(--dalet-surface)',
            borderColor: 'var(--dalet-border)',
            color: 'var(--dalet-ink)',
          }}
        >
          {avisoPrint}
        </p>
      ) : null}
      {print ? (
        <div
          className="absolute inset-x-0 bottom-0 z-40 max-h-[86dvh] overflow-y-auto rounded-t-3xl border-t p-4 shadow-2xl sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-[min(92vw,440px)] sm:rounded-3xl sm:border"
          style={{
            background: 'var(--dalet-surface)',
            borderColor: 'var(--dalet-border)',
            color: 'var(--dalet-ink)',
          }}
          role="dialog"
          aria-label="Print do mapa"
        >
          <h2 className="text-base font-bold">{print.titulo}</h2>
          <img
            src={print.dados}
            alt={print.titulo}
            className="mt-3 w-full rounded-2xl border"
            style={{ borderColor: 'var(--dalet-border)' }}
          />
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">
            {print.detalhe}
          </p>
          {avisoPrint ? (
            <p role="alert" className="mt-3 text-sm font-semibold">
              {avisoPrint}
            </p>
          ) : null}
          {guardado ? (
            <p className="mt-3 text-sm font-semibold" role="status">
              Guardado nas suas Anotações, com a imagem e as
              informações desta posição.
            </p>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-2">
            {!guardado ? (
              <button
                type="button"
                onClick={copiarParaAnotacoes}
                className="min-h-[44px] rounded-full px-4 text-sm font-bold text-white"
                style={{ background: 'var(--dalet-olive-800, #36472D)' }}
              >
                Copiar para as Anotações
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigateModule('notas-estudo')}
                className="min-h-[44px] rounded-full px-4 text-sm font-bold text-white"
                style={{ background: 'var(--dalet-olive-800, #36472D)' }}
              >
                Abrir as Anotações
              </button>
            )}
            <button
              type="button"
              onClick={() => setPrint(null)}
              className="min-h-[44px] rounded-full border px-4 text-sm font-bold"
              style={{ borderColor: 'var(--dalet-border)' }}
            >
              Fechar
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
