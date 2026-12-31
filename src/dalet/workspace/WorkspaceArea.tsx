/**
 * Área do Leitor que vira Workspace com o Modo Estudo ligado
 * (Lote 0). Desligado, devolve a coluna de leitura exatamente como
 * ela é; ligado, carrega sob demanda o hospedeiro do Workspace
 * (motor + biblioteca de divisórias) e encaixa a mesma coluna como
 * painel principal. Este arquivo é leve e não importa a biblioteca.
 */
import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import {
  BIBLICAL_BOOKS,
  type BiblicalBook,
  type ReaderVerse,
} from '../data/biblicalBooks';
import type {
  PanelContext,
  WorkspaceConfig,
  WorkspaceWordStudyRequest,
} from './workspaceTipos';
import { abrirPorId, normalizarBookIdCanonico, type DaletDestino } from '../core/destinos';
import type { CadernoLugarOpcao } from '../core/cadernoBase';

const WorkspaceHost = lazy(() =>
  import('./WorkspaceHost').then((m) => ({ default: m.WorkspaceHost })),
);

export interface WorkspaceAreaProps {
  studyMode: boolean;
  config: WorkspaceConfig;
  onConfigChange: (config: WorkspaceConfig) => void;
  context: PanelContext;
  /** Coluna de leitura atual, sem cópia. Recebe se os controles
   * da Bíblia já estão na barra do painel (Workspace ligado). */
  primary: (bibliaNoPainel: boolean) => ReactNode;
  /** Controles da Bíblia de leitura para a barra do painel principal. */
  primaryHeaderExtra?: ReactNode;
  currentBook: BiblicalBook;
  currentChapter: number;
  contextVerse: ReaderVerse | null;
  chapterVerseCount: number;
  chapterHeadings: Map<number, string>;
  handleSelectLocation: (
    book: BiblicalBook,
    chapter: number,
    verse?: number,
  ) => void;
  openWordStudy: (
    code: string,
    verseNumber: number,
    verseText: string,
    strongCode?: string,
  ) => void;
  onNavigateModule: (
    moduleId: import('../core/navigation').DaletModuleId,
    destino?: DaletDestino,
  ) => void;
  carregarLugaresAtlas?: () => Promise<CadernoLugarOpcao[]>;
  wordStudyRequest?: WorkspaceWordStudyRequest | null;
}

export function WorkspaceArea(props: WorkspaceAreaProps) {
  // Lote 0 é desktop: abaixo de 1024px o Leitor fica exatamente como
  // sempre foi (o interruptor do Modo Estudo nem existe no celular).
  // A experiência móvel adaptativa é lote próprio.
  const [desktop, setDesktop] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 1024px)').matches,
  );
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)');
    const update = () => setDesktop(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  if (!props.studyMode || !desktop) return <>{props.primary(false)}</>;
  const { currentBook, currentChapter, contextVerse } = props;
  return (
    <Suspense
      fallback={
        <p
          role="status"
          className="fixed bottom-24 left-1/2 z-50 max-w-[calc(100vw-16px)] -translate-x-1/2 rounded-full text-center bg-[var(--dalet-surface)] px-4 py-2 text-sm text-[var(--dalet-ink)] shadow-lg"
        >
          Carregando ambiente de estudo…
        </p>
      }
    >
      <WorkspaceHost
        config={props.config}
        onConfigChange={props.onConfigChange}
        context={props.context}
        contextLabel={
          contextVerse
            ? `${currentBook.name} ${currentChapter}:${contextVerse.number}`
            : `${currentBook.name} ${currentChapter}`
        }
        primary={props.primary(true)}
        primaryHeaderExtra={props.primaryHeaderExtra}
        currentBook={currentBook}
        currentChapter={currentChapter}
        contextVerse={contextVerse}
        chapterVerseCount={props.chapterVerseCount}
        chapterHeadings={props.chapterHeadings}
        onSelectChapter={(chapter) =>
          props.handleSelectLocation(currentBook, chapter)
        }
        onOpenWord={(code, verse) =>
          props.openWordStudy(code, verse.number, verse.text, code)
        }
        onJumpToReference={(bookId, chapterNum, verseNum) => {
          const targetBook = BIBLICAL_BOOKS.find((b) => b.id === normalizarBookIdCanonico(bookId));
          if (targetBook) {
            props.handleSelectLocation(targetBook, chapterNum, verseNum);
          }
        }}
        onOpenAtlas={(lugarId) =>
          props.onNavigateModule(
            'atlas-biblico',
            lugarId ? abrirPorId('lugar', lugarId) : undefined,
          )}
        onOpenAppModule={props.onNavigateModule}
        carregarLugaresAtlas={props.carregarLugaresAtlas}
        wordStudyRequest={props.wordStudyRequest}
      />
    </Suspense>
  );
}
