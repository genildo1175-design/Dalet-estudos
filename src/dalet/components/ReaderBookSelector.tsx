import { useEffect, useMemo, useState } from 'react';
import {
  BIBLICAL_BOOKS,
  type BiblicalBook,
  type BiblicalTestament,
} from '../data/biblicalBooks';
import { DaletIcon } from '../ui/DaletIcons';
import { DaletSearchInput } from '../ui/DaletSearchInput';
import { EmptyState } from '../ui/EmptyState';

interface ReaderBookSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  selectedBook: BiblicalBook;
  selectedChapter: number;
  onSelectLocation: (book: BiblicalBook, chapter: number, verse?: number) => void;
  demoVerseCount: number;
  verseCount?: number;
}

type TestamentFilter = 'ALL' | BiblicalTestament;

/**
 * Seletor completo dos 66 livros bíblicos, capítulos e salto rápido de versículo.
 */
export function ReaderBookSelector({
  isOpen,
  onClose,
  selectedBook,
  selectedChapter,
  onSelectLocation,
  demoVerseCount,
  verseCount,
}: ReaderBookSelectorProps) {
  const [query, setQuery] = useState('');
  const [testamentFilter, setTestamentFilter] = useState<TestamentFilter>('ALL');
  const [draftBook, setDraftBook] = useState<BiblicalBook>(selectedBook);
  const [draftChapter, setDraftChapter] = useState<number>(selectedChapter);

  useEffect(() => {
    if (isOpen) {
      setDraftBook(selectedBook);
      setDraftChapter(selectedChapter);
    }
  }, [isOpen, selectedBook, selectedChapter]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BIBLICAL_BOOKS.filter((book) => {
      const matchesTestament =
        testamentFilter === 'ALL' || book.testament === testamentFilter;
      const matchesQuery =
        q.length === 0 ||
        book.name.toLowerCase().includes(q) ||
        book.abbr.toLowerCase().includes(q) ||
        book.category.toLowerCase().includes(q);
      return matchesTestament && matchesQuery;
    });
  }, [query, testamentFilter]);

  if (!isOpen) return null;

  const totalVerses = verseCount && verseCount > 0 ? verseCount : demoVerseCount;
  const chaptersArray = Array.from({ length: draftBook.chapters }, (_, i) => i + 1);
  const versesArray = Array.from({ length: totalVerses }, (_, i) => i + 1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Selecionar livro, capítulo e versículo"
    >
      <div
        className="fixed inset-0 bg-[var(--dalet-olive-950)]/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex w-full max-w-4xl max-h-[88vh] flex-col rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[var(--dalet-border)] px-5 py-4">
          <div>
            <p className="text-[11px] font-medium tracking-[0.06em] text-[var(--dalet-gold-700)]">
              Cânon bíblico · 66 livros
            </p>
            <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
              Selecionar livro e capítulo
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar seletor bíblico"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-ink)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
          >
            <DaletIcon name="close" size={18} />
          </button>
        </div>

        {/* Search + Testament filter */}
        <div className="border-b border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/60 px-5 py-3.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <DaletSearchInput
            value={query}
            onChange={setQuery}
            placeholder="Buscar livro (ex.: Gênesis, Salmos, Romanos)..."
            containerClassName="sm:max-w-xs"
          />

          <div
            role="group"
            aria-label="Filtrar por testamento"
            className="inline-flex items-center gap-1 rounded-md bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-1 shrink-0"
          >
            {[
              { id: 'ALL' as const, label: 'Todos (66)' },
              { id: 'AT' as const, label: 'Antigo (39)' },
              { id: 'NT' as const, label: 'Novo (27)' },
            ].map((tab) => {
              const active = testamentFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTestamentFilter(tab.id)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                      : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Two-column body: Books list + Chapters & Verses grid */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[1.1fr_1fr] divide-y md:divide-y-0 md:divide-x divide-[var(--dalet-border)] overflow-hidden">
          {/* Books column */}
          <div className="overflow-y-auto p-4 space-y-2">
            {filteredBooks.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {filteredBooks.map((book) => {
                  const isActive = draftBook.id === book.id;
                  return (
                    <button
                      key={book.id}
                      type="button"
                      onClick={() => {
                        setDraftBook(book);
                        setDraftChapter(1);
                      }}
                      aria-pressed={isActive}
                      className={`w-full min-h-[40px] flex items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                        isActive
                          ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)] font-medium'
                          : 'bg-[var(--dalet-ivory)]/45 text-[var(--dalet-ink)] hover:bg-[var(--dalet-ivory)]'
                      }`}
                    >
                      <span className="truncate">{book.name}</span>
                      <span
                        className={`font-dalet-mono text-[11px] shrink-0 ${
                          isActive ? 'text-[var(--dalet-gold-300)]' : 'text-[var(--dalet-ink-subtle)]'
                        }`}
                      >
                        {book.chapters} cap.
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title="Livro não encontrado"
                description="Verifique a grafia ou limpe o campo de busca para listar os 66 livros."
                actionLabel="Limpar busca"
                onAction={() => {
                  setQuery('');
                  setTestamentFilter('ALL');
                }}
              />
            )}
          </div>

          {/* Chapters & quick verse jump column */}
          <div className="overflow-y-auto p-5 space-y-6 bg-[var(--dalet-surface-subtle)]">
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <h4 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
                  {draftBook.name}
                </h4>
                <span className="text-xs text-[var(--dalet-ink-subtle)]">
                  {draftBook.testament === 'AT' ? 'Antigo Testamento' : 'Novo Testamento'} · {draftBook.category}
                </span>
              </div>

              <p className="text-xs font-medium text-[var(--dalet-ink-muted)]">
                Selecione o capítulo (1–{draftBook.chapters})
              </p>

              <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5 pt-1">
                {chaptersArray.map((chap) => {
                  const isCurrent =
                    draftBook.id === selectedBook.id && chap === selectedChapter;
                  const isDraft = chap === draftChapter;
                  return (
                    <button
                      key={chap}
                      type="button"
                      onClick={() => {
                        setDraftChapter(chap);
                        onSelectLocation(draftBook, chap);
                        onClose();
                      }}
                      className={`h-9 rounded-md font-dalet-mono text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                        isCurrent || isDraft
                          ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)] border border-[var(--dalet-olive-900)]'
                          : 'bg-[var(--dalet-surface)] text-[var(--dalet-ink)] border border-[var(--dalet-border)] hover:border-[var(--dalet-olive-700)]'
                      }`}
                    >
                      {chap}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--dalet-border)] space-y-2">
              <p className="text-xs font-medium text-[var(--dalet-ink-muted)]">
                Ir diretamente para o versículo no capítulo {draftChapter} ({totalVerses} versículos)
              </p>
              <div className="grid grid-cols-6 gap-1.5">
                {versesArray.map((vNum) => (
                  <button
                    key={vNum}
                    type="button"
                    onClick={() => {
                      onSelectLocation(draftBook, draftChapter, vNum);
                      onClose();
                    }}
                    className="h-8 rounded bg-[var(--dalet-surface)] border border-[var(--dalet-border)] font-dalet-mono text-xs text-[var(--dalet-ink-muted)] hover:border-[var(--dalet-gold-600)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                  >
                    {vNum}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
