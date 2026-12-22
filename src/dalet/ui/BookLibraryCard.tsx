import type { BibliotecaBookEntry } from '../data/bibliotecaBiblicaData';
import { DaletIcon } from './DaletIcons';

interface BookLibraryCardProps {
  book: BibliotecaBookEntry;
  isSelected?: boolean;
  onSelectBook: (book: BibliotecaBookEntry) => void;
}

/**
 * Cartão de livro da página "Livros e capítulos" (arranjo aprovado
 * em 22 dez 2026): ordem canônica, abreviação em selo verde/dourado,
 * testamento, nome, categoria e número real de capítulos. O cartão
 * inteiro é um só botão — nenhum controle interno disputa o toque —
 * e o clique abre a folha de capítulos do livro.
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
      aria-label={`Abrir capítulos de ${book.name}, ${chaptersLabel}`}
      className={`group flex w-full min-w-0 cursor-pointer flex-col justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] sm:p-4 ${
        isSelected
          ? 'border-[var(--dalet-gold-600)] bg-[var(--dalet-surface-subtle)] ring-1 ring-[var(--dalet-gold-500)]/45'
          : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] hover:-translate-y-[1px] hover:border-[var(--dalet-olive-700)]/75'
      }`}
    >
      <div className="w-full min-w-0 space-y-2">
        <div className="flex items-center gap-2">
          <span className="font-dalet-mono text-[11px] text-[var(--dalet-ink-subtle)]">
            {String(book.order).padStart(2, '0')}
          </span>
          <span className="rounded-md bg-[var(--dalet-olive-900)] px-2 py-0.5 font-dalet-mono text-xs font-semibold text-[#e4c77b]">
            {book.abbr}
          </span>
          <span className="ml-auto rounded-full border border-[var(--dalet-gold-500)]/60 px-2 py-0.5 font-dalet-mono text-[10px] font-semibold tracking-[0.12em] text-[var(--dalet-gold-700)]">
            {book.testament}
          </span>
        </div>

        <h4 className="break-words font-dalet-display text-xl leading-snug font-semibold text-[var(--dalet-olive-950)] transition-colors group-hover:text-[var(--dalet-olive-800)] sm:text-[1.35rem]">
          {book.name}
        </h4>

        <p className="truncate text-xs text-[var(--dalet-ink-muted)]">
          {book.libraryCategoryLabel}
        </p>
      </div>

      <div className="flex w-full items-center justify-between gap-2 border-t border-[var(--dalet-border)] pt-3">
        <span className="font-dalet-mono text-xs whitespace-nowrap text-[var(--dalet-ink)]">
          {chaptersLabel}
        </span>

        <span className="inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap text-[var(--dalet-gold-700)] transition-colors group-hover:text-[var(--dalet-olive-800)]">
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
