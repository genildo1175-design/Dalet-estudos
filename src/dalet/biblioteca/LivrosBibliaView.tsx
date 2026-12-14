/**
 * Aba "Livros da Bíblia" da Biblioteca: a antiga Biblioteca Bíblica,
 * intacta — 66 livros, busca, filtros e seletor de capítulos.
 */
import { useMemo, useState } from 'react';
import { BookChapterModal } from '../components/BookChapterModal';
import type { BiblicalTestament } from '../data/biblicalBooks';
import {
  BIBLIOTECA_BOOKS,
  BIBLIOTECA_CATEGORIES,
  TOTAL_BIBLICAL_CHAPTERS,
  type BibliotecaBookEntry,
  type BibliotecaCategoryId,
} from '../data/bibliotecaBiblicaData';
import { bibliotecaNavigationAdapter } from '../interfaces/biblicalLibraryBridge';
import type { DaletModuleProps } from '../types/navigation';
import {
  BookLibraryCard,
  DaletButton,
  DaletIcon,
  DaletSearchInput,
  EmptyState,
} from '../ui';

type TestamentFilter = 'ALL' | BiblicalTestament;

export function LivrosBibliaView({
  onNavigateModule,
  onSelectTool,
}: DaletModuleProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [testamentFilter, setTestamentFilter] = useState<TestamentFilter>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | BibliotecaCategoryId>('ALL');
  const [focusedBook, setFocusedBook] = useState<BibliotecaBookEntry>(BIBLIOTECA_BOOKS[0]);
  const [chapterModalBook, setChapterModalBook] = useState<BibliotecaBookEntry | null>(null);

  const availableCategories = useMemo(() => {
    if (testamentFilter === 'ALL') return BIBLIOTECA_CATEGORIES;
    return BIBLIOTECA_CATEGORIES.filter((c) => c.testament === testamentFilter);
  }, [testamentFilter]);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BIBLIOTECA_BOOKS.filter((book) => {
      const matchesTestament =
        testamentFilter === 'ALL' || book.testament === testamentFilter;
      const matchesCategory =
        categoryFilter === 'ALL' || book.libraryCategoryId === categoryFilter;
      const matchesQuery =
        q.length === 0 ||
        book.name.toLowerCase().includes(q) ||
        book.abbr.toLowerCase().includes(q) ||
        book.libraryCategoryLabel.toLowerCase().includes(q);
      return matchesTestament && matchesCategory && matchesQuery;
    });
  }, [searchQuery, testamentFilter, categoryFilter]);

  const groupedSections = useMemo(() => {
    return availableCategories
      .filter((cat) => categoryFilter === 'ALL' || cat.id === categoryFilter)
      .map((category) => ({
        category,
        books: filteredBooks.filter((b) => b.libraryCategoryId === category.id),
      }))
      .filter((section) => section.books.length > 0);
  }, [availableCategories, categoryFilter, filteredBooks]);

  const focusedIndex = BIBLIOTECA_BOOKS.findIndex((b) => b.id === focusedBook.id);
  const previousBook = focusedIndex > 0 ? BIBLIOTECA_BOOKS[focusedIndex - 1] : null;
  const nextBook =
    focusedIndex >= 0 && focusedIndex < BIBLIOTECA_BOOKS.length - 1
      ? BIBLIOTECA_BOOKS[focusedIndex + 1]
      : null;

  const handleOpenBookSelector = (book: BibliotecaBookEntry) => {
    setFocusedBook(book);
    setChapterModalBook(book);
  };

  const handleTestamentChange = (next: TestamentFilter) => {
    setTestamentFilter(next);
    setCategoryFilter('ALL');
  };

  const handleOpenInReader = (book: BibliotecaBookEntry, chapter: number) => {
    setChapterModalBook(null);
    bibliotecaNavigationAdapter.openInReader(
      { book, chapter },
      onNavigateModule,
      onSelectTool,
    );
  };

  return (
    <div className="space-y-7">
      {/* Cabeçalho estrutural da Biblioteca Bíblica */}
      <header className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-[var(--dalet-gold-700)]">
              <span>BIBLIOTECA BÍBLICA</span>
              <span aria-hidden="true">·</span>
              <span className="font-dalet-mono">66 livros · {TOTAL_BIBLICAL_CHAPTERS} capítulos</span>
            </div>

            <h2 className="font-dalet-display text-3xl sm:text-4xl font-semibold text-[var(--dalet-olive-950)]">
              Estrutura canônica das Escrituras
            </h2>

            <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--dalet-ink-muted)]">
              Explore os 66 livros organizados por testamento e categoria literária. Selecione qualquer livro para navegar entre capítulos e enviar a referência ao Leitor Bíblico.
            </p>
          </div>

          <DaletSearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Pesquisar livro por nome (ex.: Salmos, Atos)..."
            aria-label="Pesquisar livro bíblico por nome"
            containerClassName="lg:max-w-xs"
          />
        </div>

        {/* Barra de navegação visual entre livros */}
        <div className="pt-4 border-t border-[var(--dalet-border)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs text-[var(--dalet-ink-muted)] min-w-0">
            <span className="font-medium text-[var(--dalet-olive-900)] whitespace-nowrap">
              Livro em foco:
            </span>
            <span className="font-dalet-display text-base font-semibold text-[var(--dalet-olive-950)] truncate">
              {String(focusedBook.order).padStart(2, '0')}. {focusedBook.name}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-dalet-mono text-[11px] whitespace-nowrap">
              {focusedBook.chapters} {focusedBook.chapters === 1 ? 'cap.' : 'caps.'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <DaletButton
              variant="subtle"
              size="sm"
              disabled={!previousBook}
              leadingIcon={<DaletIcon name="arrow-left" size={14} />}
              onClick={() => previousBook && setFocusedBook(previousBook)}
            >
              {previousBook ? previousBook.abbr : 'Início'}
            </DaletButton>

            <DaletButton
              variant="secondary"
              size="sm"
              onClick={() => setChapterModalBook(focusedBook)}
            >
              Capítulos de {focusedBook.abbr}
            </DaletButton>

            <DaletButton
              variant="subtle"
              size="sm"
              disabled={!nextBook}
              trailingIcon={<DaletIcon name="arrow-right" size={14} />}
              onClick={() => nextBook && setFocusedBook(nextBook)}
            >
              {nextBook ? nextBook.abbr : 'Fim'}
            </DaletButton>
          </div>
        </div>
      </header>

      {/* Filtros de Testamento e Categoria */}
      <section aria-label="Filtros da Biblioteca Bíblica" className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="group"
            aria-label="Filtrar por testamento"
            className="inline-flex flex-wrap items-center gap-1 rounded-md bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-1 self-start"
          >
            {[
              { id: 'ALL' as const, label: 'Todos (66)' },
              { id: 'AT' as const, label: 'Antigo Testamento (39)' },
              { id: 'NT' as const, label: 'Novo Testamento (27)' },
            ].map((tab) => {
              const active = testamentFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTestamentChange(tab.id)}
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

          <span className="font-dalet-mono text-xs text-[var(--dalet-ink-subtle)]">
            {filteredBooks.length} {filteredBooks.length === 1 ? 'livro exibido' : 'livros exibidos'}
          </span>
        </div>

        {/* Barra de categorias */}
        <div
          role="group"
          aria-label="Filtrar por categoria bíblica"
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            onClick={() => setCategoryFilter('ALL')}
            aria-pressed={categoryFilter === 'ALL'}
            className={`px-3 py-1.5 rounded-md border text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              categoryFilter === 'ALL'
                ? 'bg-[var(--dalet-olive-900)] border-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                : 'bg-[var(--dalet-surface)] border-[var(--dalet-border)] text-[var(--dalet-ink-muted)] hover:border-[var(--dalet-olive-700)]'
            }`}
          >
            Todas as categorias
          </button>

          {availableCategories.map((cat) => {
            const active = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                aria-pressed={active}
                className={`px-3 py-1.5 rounded-md border text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--dalet-olive-900)] border-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                    : 'bg-[var(--dalet-surface)] border-[var(--dalet-border)] text-[var(--dalet-ink-muted)] hover:border-[var(--dalet-olive-700)]'
                }`}
              >
                {cat.title}
              </button>
            );
          })}
        </div>
      </section>

      {/* Grade de livros organizada por Testamento e Categoria */}
      {groupedSections.length > 0 ? (
        <div className="space-y-8">
          {groupedSections.map(({ category, books }) => {
            const sectionChapters = books.reduce((sum, b) => sum + b.chapters, 0);
            return (
              <section
                key={category.id}
                aria-labelledby={`cat-heading-${category.id}`}
                className="space-y-4"
              >
                <div className="flex flex-col gap-1 pb-2.5 border-b border-[var(--dalet-border)] sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-[11px] font-medium tracking-[0.06em] text-[var(--dalet-gold-700)]">
                      {category.testamentLabel}
                    </p>
                    <h3
                      id={`cat-heading-${category.id}`}
                      className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]"
                    >
                      {category.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--dalet-ink-muted)] mt-0.5">
                      {category.description}
                    </p>
                  </div>

                  <span className="font-dalet-mono text-xs text-[var(--dalet-ink-subtle)] shrink-0">
                    {books.length} {books.length === 1 ? 'livro' : 'livros'} · {sectionChapters}{' '}
                    {sectionChapters === 1 ? 'capítulo' : 'capítulos'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5">
                  {books.map((book) => (
                    <BookLibraryCard
                      key={book.id}
                      book={book}
                      isSelected={focusedBook.id === book.id}
                      onSelectBook={handleOpenBookSelector}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="Nenhum livro encontrado"
          description="Não há livros correspondentes ao termo pesquisado ou ao filtro de categoria selecionado."
          actionLabel="Mostrar os 66 livros"
          onAction={() => {
            setSearchQuery('');
            setTestamentFilter('ALL');
            setCategoryFilter('ALL');
          }}
        />
      )}

      {/* Modal de seleção de capítulos e navegação visual entre livros */}
      <BookChapterModal
        book={chapterModalBook}
        onClose={() => setChapterModalBook(null)}
        onSwitchBook={(nextBookSelection) => {
          setFocusedBook(nextBookSelection);
          setChapterModalBook(nextBookSelection);
        }}
        onOpenInReader={handleOpenInReader}
      />
    </div>
  );
}
