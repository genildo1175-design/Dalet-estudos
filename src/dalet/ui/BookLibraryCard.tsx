import type { BibliotecaBookEntry } from '../data/bibliotecaBiblicaData';
import { DaletIcon } from './DaletIcons';

interface BookLibraryCardProps {
  book: BibliotecaBookEntry;
  isSelected?: boolean;
  onSelectBook: (book: BibliotecaBookEntry) => void;
}

/**
 * Cartão individual de livro bíblico para a Biblioteca Bíblica do DALET ESTUDOS.
 * Exibe ordem canônica, nome do livro, quantidade real de capítulos e categoria.
 */
export function BookLibraryCard({
  book,
  isSelected = false,
  onSelectBook,
}: BookLibraryCardProps) {
  const chaptersLabel =
    book.chapters === 1 ? '1 capítulo' : `${book.chapters} capítulos`;

  return (
    <button
      type="button"
      onClick={() => onSelectBook(book)}
      aria-pressed={isSelected}
      className={`group w-full rounded-lg border p-4 text-left transition-all duration-150 flex flex-col justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
        isSelected
          ? 'bg-[var(--dalet-surface-subtle)] border-[var(--dalet-gold-600)] ring-1 ring-[var(--dalet-gold-500)]/45'
          : 'bg-[var(--dalet-surface)] border-[var(--dalet-border)] hover:border-[var(--dalet-olive-700)]/75 hover:-translate-y-[1px]'
      }`}
    >
      <div className="space-y-2 w-full">
        <div className="flex items-center justify-between gap-2">
          <span className="font-dalet-mono text-[11px] font-medium text-[var(--dalet-gold-700)]">
            {String(book.order).padStart(2, '0')} · {book.abbr}
          </span>
          <span className="font-dalet-mono text-[11px] text-[var(--dalet-ink-subtle)]">
            {book.testament}
          </span>
        </div>

        <h4 className="font-dalet-display text-[1.35rem] leading-snug font-semibold text-[var(--dalet-olive-950)] group-hover:text-[var(--dalet-olive-800)] transition-colors">
          {book.name}
        </h4>

        <p className="text-xs text-[var(--dalet-ink-muted)] truncate">
          {book.libraryCategoryLabel}
        </p>
      </div>

      <div className="pt-3 border-t border-[var(--dalet-border)] w-full flex items-center justify-between gap-2">
        <span className="font-dalet-mono text-xs text-[var(--dalet-ink)]">
          {chaptersLabel}
        </span>

        <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--dalet-olive-800)] group-hover:text-[var(--dalet-gold-700)] transition-colors whitespace-nowrap">
          <span>Capítulos</span>
          <DaletIcon
            name="chevron-right"
            size={14}
            className="transition-transform duration-150 group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </button>
  );
}
