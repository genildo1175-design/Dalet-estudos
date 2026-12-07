import { useEffect, useState } from 'react';
import {
  BIBLIOTECA_BOOKS,
  type BibliotecaBookEntry,
} from '../data/bibliotecaBiblicaData';
import { DaletButton } from '../ui/DaletButton';
import { DaletIcon } from '../ui/DaletIcons';

interface BookChapterModalProps {
  book: BibliotecaBookEntry | null;
  onClose: () => void;
  onSwitchBook: (book: BibliotecaBookEntry) => void;
  onOpenInReader: (book: BibliotecaBookEntry, chapter: number) => void;
}

/**
 * Painel modal de seleção de capítulos e navegação visual entre os 66 livros.
 * Adaptável para celular, tablet e computador.
 */
export function BookChapterModal({
  book,
  onClose,
  onSwitchBook,
  onOpenInReader,
}: BookChapterModalProps) {
  const [selectedChapter, setSelectedChapter] = useState<number>(1);

  useEffect(() => {
    setSelectedChapter(1);
  }, [book?.id]);

  useEffect(() => {
    if (!book) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [book, onClose]);

  if (!book) return null;

  const currentIndex = BIBLIOTECA_BOOKS.findIndex((item) => item.id === book.id);
  const previousBook = currentIndex > 0 ? BIBLIOTECA_BOOKS[currentIndex - 1] : null;
  const nextBook =
    currentIndex >= 0 && currentIndex < BIBLIOTECA_BOOKS.length - 1
      ? BIBLIOTECA_BOOKS[currentIndex + 1]
      : null;

  const chapters = Array.from({ length: book.chapters }, (_, i) => i + 1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Capítulos de ${book.name}`}
    >
      <div
        className="fixed inset-0 bg-[var(--dalet-olive-950)]/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex w-full max-w-2xl max-h-[88vh] flex-col rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] overflow-hidden">
        {/* Cabeçalho do livro */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--dalet-border)] px-5 py-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--dalet-ink-subtle)]">
              <span className="font-dalet-mono text-[var(--dalet-gold-700)] font-medium">
                Livro {String(book.order).padStart(2, '0')} de 66
              </span>
              <span aria-hidden="true">·</span>
              <span>{book.testamentLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{book.libraryCategoryLabel}</span>
            </div>

            <h3 className="font-dalet-display text-2xl sm:text-3xl font-semibold text-[var(--dalet-olive-950)]">
              {book.name}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar seleção de capítulos"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-ink)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
          >
            <DaletIcon name="close" size={18} />
          </button>
        </div>

        {/* Navegação visual entre livros vizinhos */}
        <div className="bg-[var(--dalet-ivory)]/75 border-b border-[var(--dalet-border)] px-5 py-3 flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={!previousBook}
            onClick={() => previousBook && onSwitchBook(previousBook)}
            className="inline-flex items-center gap-1.5 min-h-[36px] rounded px-2.5 py-1 text-xs font-medium text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-surface)] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <DaletIcon name="arrow-left" size={14} />
            <span className="truncate max-w-[110px] sm:max-w-[160px]">
              {previousBook ? previousBook.name : 'Início do cânon'}
            </span>
          </button>

          <span className="font-dalet-mono text-xs text-[var(--dalet-ink-muted)] whitespace-nowrap">
            {book.chapters} {book.chapters === 1 ? 'capítulo' : 'capítulos'}
          </span>

          <button
            type="button"
            disabled={!nextBook}
            onClick={() => nextBook && onSwitchBook(nextBook)}
            className="inline-flex items-center gap-1.5 min-h-[36px] rounded px-2.5 py-1 text-xs font-medium text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-surface)] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <span className="truncate max-w-[110px] sm:max-w-[160px]">
              {nextBook ? nextBook.name : 'Fim do cânon'}
            </span>
            <DaletIcon name="arrow-right" size={14} />
          </button>
        </div>

        {/* Grade responsiva de capítulos */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          <p className="text-xs font-medium text-[var(--dalet-ink-muted)]">
            Selecione um capítulo de {book.name} para abrir no Leitor Bíblico:
          </p>

          <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
            {chapters.map((chapter) => {
              const active = chapter === selectedChapter;
              return (
                <button
                  key={chapter}
                  type="button"
                  onClick={() => setSelectedChapter(chapter)}
                  aria-pressed={active}
                  className={`h-10 rounded-md font-dalet-mono text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                    active
                      ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)] border border-[var(--dalet-olive-900)]'
                      : 'bg-[var(--dalet-surface)] text-[var(--dalet-ink)] border border-[var(--dalet-border)] hover:border-[var(--dalet-olive-700)] hover:bg-[var(--dalet-ivory)]'
                  }`}
                >
                  {chapter}
                </button>
              );
            })}
          </div>
        </div>

        {/* Rodapé com ação de abertura via interface independente */}
        <div className="border-t border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-5 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-[var(--dalet-ink-muted)]">
            Selecionado:{' '}
            <strong className="font-semibold text-[var(--dalet-olive-950)]">
              {book.name} {selectedChapter}
            </strong>
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <DaletButton variant="ghost" size="sm" onClick={onClose}>
              Fechar
            </DaletButton>
            <DaletButton
              variant="primary"
              size="md"
              trailingIcon={<DaletIcon name="arrow-right" size={15} />}
              onClick={() => onOpenInReader(book, selectedChapter)}
            >
              Abrir no Leitor Bíblico
            </DaletButton>
          </div>
        </div>
      </div>
    </div>
  );
}
