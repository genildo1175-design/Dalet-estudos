import { useEffect, useState } from 'react';
import {
  BIBLIOTECA_BOOKS,
  type BibliotecaBookEntry,
} from '../data/bibliotecaBiblicaData';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { DaletButton } from '../ui/DaletButton';
import { DaletIcon } from '../ui/DaletIcons';

interface BookChapterModalProps {
  book: BibliotecaBookEntry | null;
  onClose: () => void;
  onSwitchBook: (book: BibliotecaBookEntry) => void;
  onOpenInReader: (book: BibliotecaBookEntry, chapter: number) => void;
}

/**
 * Painel inferior de seleção de capítulos e navegação visual entre os 66 livros.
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

  if (!book) return null;

  const currentIndex = BIBLIOTECA_BOOKS.findIndex((item) => item.id === book.id);
  const previousBook = currentIndex > 0 ? BIBLIOTECA_BOOKS[currentIndex - 1] : null;
  const nextBook =
    currentIndex >= 0 && currentIndex < BIBLIOTECA_BOOKS.length - 1
      ? BIBLIOTECA_BOOKS[currentIndex + 1]
      : null;

  const chapters = Array.from({ length: book.chapters }, (_, i) => i + 1);

  return (
    <DaletBottomSheet
      isOpen={Boolean(book)}
      onClose={onClose}
      size="lg"
      subtitle={`Livro ${String(book.order).padStart(2, '0')} de 66 · ${book.testamentLabel} · ${book.libraryCategoryLabel}`}
      title={book.name}
      ariaLabel={`Capítulos de ${book.name}`}
      panelColorId="capitulos-do-livro"
      contentClassName="p-0 flex flex-col"
      footer={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
      }
    >
      {/* Navegação visual entre livros vizinhos */}
      <div className="shrink-0 bg-[var(--dalet-ivory)]/75 border-b border-[var(--dalet-border)] px-4 sm:px-5 py-2.5 flex items-center justify-between gap-2">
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
      <div className="p-4 sm:p-5 space-y-3">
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
    </DaletBottomSheet>
  );
}
