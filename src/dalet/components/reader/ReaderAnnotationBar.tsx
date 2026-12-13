/**
 * Barra escura do modo de anotações (marcador, borracha, desfazer, anotação escrita e ajuda).
 *
 * Extraído de LeituraBiblicaModule.tsx em 12 dez 2026, sem mudar
 * comportamento: o módulo passou de ~145 KB e o envio ao GitHub pelo
 * conector tem limite de ~128 KB por chamada. Manter cada arquivo do
 * Leitor abaixo de ~90 KB para a publicação continuar funcionando.
 */
import type { Dispatch, SetStateAction } from 'react';
import { DaletIcon } from '../../ui';
import {
  VERSE_HIGHLIGHT_OPTIONS,
  type VerseHighlightTone,
} from '../../data/biblicalBooks';

export interface ReaderAnnotationBarProps {
  annotationHelpOpen: boolean;
  annotationMode: boolean;
  annotationTone: VerseHighlightTone;
  annotationTool: 'marker' | 'eraser' | 'note';
  canUndoAnnotation: boolean;
  exitAnnotationMode: () => void;
  openPanelTab: (tab: 'contexto' | 'salvos' | 'historico', options?: { focusNote?: boolean }) => void;
  setAnnotationHelpOpen: Dispatch<SetStateAction<boolean>>;
  setAnnotationTone: Dispatch<SetStateAction<VerseHighlightTone>>;
  setAnnotationTool: Dispatch<SetStateAction<'marker' | 'eraser' | 'note'>>;
  undoAnnotation: () => void;
}

export function ReaderAnnotationBar({
  annotationHelpOpen,
  annotationMode,
  annotationTone,
  annotationTool,
  canUndoAnnotation,
  exitAnnotationMode,
  openPanelTab,
  setAnnotationHelpOpen,
  setAnnotationTone,
  setAnnotationTool,
  undoAnnotation,
}: ReaderAnnotationBarProps) {
  return (
    <>
      {annotationMode && (
        <div className="sticky top-2 z-30 space-y-1.5">
          <div
            role="toolbar"
            aria-label="Ferramentas de anotações"
            className="flex items-center justify-between gap-1 rounded-xl bg-[var(--dalet-annotation-bar-bg)] px-2 py-1.5 shadow-lg text-[var(--dalet-annotation-bar-text)]"
          >
            <button
              type="button"
              onClick={exitAnnotationMode}
              aria-label="Sair do modo de anotações"
              title="Voltar à leitura"
              className="inline-flex h-11 w-10 shrink-0 items-center justify-center rounded-full hover:bg-white/10 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-500)]"
            >
              <DaletIcon name="arrow-left" size={20} />
            </button>
            <button
              type="button"
              onClick={() => setAnnotationTool('marker')}
              aria-pressed={annotationTool === 'marker'}
              aria-label="Marcador — tocar numa palavra ou no número do versículo destaca"
              title="Marcador"
              className={`inline-flex h-11 w-10 shrink-0 items-center justify-center rounded-full cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-500)] ${
                annotationTool === 'marker'
                  ? 'bg-white/20 text-white'
                  : 'hover:bg-white/10'
              }`}
            >
              <DaletIcon name="highlighter" size={20} />
            </button>
            <div
              className="flex items-center gap-1.5 px-0.5"
              role="group"
              aria-label="Cor do marcador"
            >
              {VERSE_HIGHLIGHT_OPTIONS.filter((opt) => opt.id !== 'none').map(
                (opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setAnnotationTone(opt.id);
                      setAnnotationTool('marker');
                    }}
                    aria-pressed={
                      annotationTool === 'marker' && annotationTone === opt.id
                    }
                    aria-label={`Cor ${opt.label}`}
                    title={opt.label}
                    className={`h-7 w-7 shrink-0 rounded-full border cursor-pointer touch-manipulation ${opt.swatchClass} ${
                      annotationTool === 'marker' && annotationTone === opt.id
                        ? 'ring-2 ring-white scale-110'
                        : 'hover:scale-110'
                    }`}
                  />
                ),
              )}
            </div>
            <button
              type="button"
              onClick={() => setAnnotationTool('eraser')}
              aria-pressed={annotationTool === 'eraser'}
              aria-label="Borracha — tocar numa palavra ou versículo apaga a marcação"
              title="Borracha"
              className={`inline-flex h-11 w-10 shrink-0 items-center justify-center rounded-full cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-500)] ${
                annotationTool === 'eraser'
                  ? 'bg-white/20 text-white'
                  : 'hover:bg-white/10'
              }`}
            >
              <DaletIcon name="eraser" size={20} />
            </button>
            <button
              type="button"
              onClick={undoAnnotation}
              disabled={!canUndoAnnotation}
              aria-label="Desfazer última anotação"
              title="Desfazer"
              className="inline-flex h-11 w-10 shrink-0 items-center justify-center rounded-full hover:bg-white/10 disabled:opacity-35 disabled:pointer-events-none cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-500)]"
            >
              <DaletIcon name="undo" size={20} />
            </button>
            <button
              type="button"
              onClick={() => setAnnotationTool('note')}
              aria-pressed={annotationTool === 'note'}
              aria-label="Anotação escrita — tocar num versículo escreve a nota"
              title="Anotação escrita"
              className={`inline-flex h-11 w-10 shrink-0 items-center justify-center rounded-full cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-500)] ${
                annotationTool === 'note'
                  ? 'bg-white/20 text-white'
                  : 'hover:bg-white/10'
              }`}
            >
              <DaletIcon name="notes" size={20} />
            </button>
            <button
              type="button"
              onClick={() => setAnnotationHelpOpen((prev) => !prev)}
              aria-expanded={annotationHelpOpen}
              aria-label="Como funciona o modo de anotações"
              title="Mais opções e ajuda"
              className="inline-flex h-11 w-10 shrink-0 items-center justify-center rounded-full hover:bg-white/10 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-500)]"
            >
              <DaletIcon name="more" size={20} />
            </button>
          </div>
          <p className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] px-3 py-1.5 text-[13px] leading-snug text-[var(--dalet-ink-muted)]">
            {annotationTool === 'marker'
              ? 'Marcador: toque numa palavra para destacar só ela, ou no número para destacar o versículo inteiro. Tocar de novo na mesma cor apaga.'
              : annotationTool === 'eraser'
                ? 'Borracha: toque numa palavra destacada ou no número do versículo para apagar a marcação.'
                : 'Anotação escrita: toque num versículo para escrever ou editar a nota dele.'}{' '}
            Fica neste aparelho, sem sincronização.
          </p>
          {annotationHelpOpen && (
            <div className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] px-3 py-2 text-[13px] leading-relaxed text-[var(--dalet-ink-muted)] space-y-1.5">
              <p>
                As marcações e notas são salvas neste aparelho (sem login e
                sem sincronização na nuvem). A seta volta à leitura normal
                sem perder a posição nem o áudio.
              </p>
              <button
                type="button"
                onClick={() => {
                  exitAnnotationMode();
                  openPanelTab('salvos');
                }}
                className="font-semibold text-[var(--dalet-olive-900)] underline underline-offset-2 cursor-pointer"
              >
                Ver favoritos e anotações salvas
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
