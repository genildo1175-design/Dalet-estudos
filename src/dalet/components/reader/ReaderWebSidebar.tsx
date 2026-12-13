/**
 * Menu lateral esquerdo do Leitor — só na versão web (lg+).
 *
 * Extraído de LeituraBiblicaModule.tsx em 12 dez 2026, sem mudar
 * comportamento: o módulo passou de ~145 KB e o envio ao GitHub pelo
 * conector tem limite de ~128 KB por chamada. Manter cada arquivo do
 * Leitor abaixo de ~90 KB para a publicação continuar funcionando.
 */
import type { Dispatch, RefObject, SetStateAction } from 'react';
import { DaletBrandMark } from '../../ui/DaletBrandMark';
import { DaletIcon } from '../../ui';
import type { BiblicalBook } from '../../data/biblicalBooks';
import type { BibleTranslationId } from '../../services/biblicalTextService';
import {
  DALET_THEME_LABELS,
  getNextDaletTheme,
  type DaletHomeTheme,
} from '../../services/homeTheme';
import type { DaletModuleId } from '../../types/navigation';

export interface ReaderWebSidebarProps {
  currentBook: BiblicalBook;
  currentChapter: number;
  goToQuery: string;
  handleOpenStudyTool: (targetModuleId: DaletModuleId, explicitTerm?: string) => void;
  handleSelectLocation: (book: BiblicalBook, chapter: number, verse?: number, editionOverride?: BibleTranslationId) => void;
  homeTheme: DaletHomeTheme;
  onNavigateModule: (moduleId: DaletModuleId) => void;
  setGoToQuery: Dispatch<SetStateAction<string>>;
  setSidebarExpandedBookId: Dispatch<SetStateAction<string | null>>;
  setSidebarTestament: Dispatch<SetStateAction<'AT' | 'NT'>>;
  setWebSearchQuery: Dispatch<SetStateAction<string>>;
  setWebSidebarNotice: Dispatch<SetStateAction<string | null>>;
  sidebarBooks: BiblicalBook[];
  sidebarExpandedBookId: string | null;
  sidebarTestament: 'AT' | 'NT';
  submitGoTo: () => void;
  submitWebSearch: () => void;
  toggleHomeTheme: () => void;
  webSearchInputRef: RefObject<HTMLInputElement | null>;
  webSearchQuery: string;
  webSidebarNotice: string | null;
}

export function ReaderWebSidebar({
  currentBook,
  currentChapter,
  goToQuery,
  handleOpenStudyTool,
  handleSelectLocation,
  homeTheme,
  onNavigateModule,
  setGoToQuery,
  setSidebarExpandedBookId,
  setSidebarTestament,
  setWebSearchQuery,
  setWebSidebarNotice,
  sidebarBooks,
  sidebarExpandedBookId,
  sidebarTestament,
  submitGoTo,
  submitWebSearch,
  toggleHomeTheme,
  webSearchInputRef,
  webSearchQuery,
  webSidebarNotice,
}: ReaderWebSidebarProps) {
  return (
    <>
      {/* ===== Menu lateral esquerdo — só na versão web (lg+) ===== */}
      <aside
        aria-label="Menu do Leitor"
        className="hidden lg:flex w-[300px] shrink-0 flex-col border-r border-[var(--dalet-border)] bg-[var(--dalet-reader-sidebar)]"
      >
        <div className="flex h-16 shrink-0 items-center border-b border-[var(--dalet-border)] px-4">
          <DaletBrandMark size="sm" tone="olive" />
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-3">
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => onNavigateModule('inicio')}
              className="flex min-h-[40px] w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-[var(--dalet-ink)] hover:bg-[var(--dalet-ivory)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="home" size={17} className="text-[var(--dalet-olive-800)]" />
              Início
            </button>
            <button
              type="button"
              aria-current="page"
              className="flex min-h-[40px] w-full items-center gap-3 rounded-md bg-[var(--dalet-olive-100)] px-3 py-2 text-sm font-semibold text-[var(--dalet-olive-950)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="book" size={17} className="text-[var(--dalet-gold-700)]" />
              Bíblia
            </button>
            <button
              type="button"
              onClick={() =>
                setWebSidebarNotice('Harpa Cristã: em preparação.')
              }
              className="flex min-h-[40px] w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="scroll" size={17} className="text-[var(--dalet-olive-800)]" />
              Harpa Cristã
              <span className="ml-auto rounded-full bg-[var(--dalet-gold-100)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--dalet-gold-700)]">
                Em preparação
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateModule('laboratorio-exegese')}
              className="flex min-h-[40px] w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-[var(--dalet-ink)] hover:bg-[var(--dalet-ivory)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="layers" size={17} className="text-[var(--dalet-olive-800)]" />
              Estudos
            </button>
            <button
              type="button"
              onClick={() => onNavigateModule('descobrir')}
              className="flex min-h-[40px] w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-[var(--dalet-ink)] hover:bg-[var(--dalet-ivory)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="notes" size={17} className="text-[var(--dalet-olive-800)]" />
              Esboços
            </button>
            <button
              type="button"
              onClick={() =>
                setWebSidebarNotice('Curso de Teologia: em preparação.')
              }
              className="flex min-h-[40px] w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="theology" size={17} className="text-[var(--dalet-olive-800)]" />
              Curso de Teologia
              <span className="ml-auto rounded-full bg-[var(--dalet-gold-100)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--dalet-gold-700)]">
                Em preparação
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                setWebSidebarNotice(
                  'Minha conta: em preparação — o app ainda não tem login; suas notas e marcações ficam neste aparelho.',
                )
              }
              className="flex min-h-[40px] w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="users" size={17} className="text-[var(--dalet-olive-800)]" />
              Minha conta
              <span className="ml-auto rounded-full bg-[var(--dalet-gold-100)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--dalet-gold-700)]">
                Em preparação
              </span>
            </button>
          </div>

          <form
            className="mt-4"
            onSubmit={(e) => {
              e.preventDefault();
              submitWebSearch();
            }}
          >
            <label className="flex items-center gap-2 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] px-3 py-2 focus-within:border-[var(--dalet-gold-600)]">
              <DaletIcon name="search" size={15} className="text-[var(--dalet-ink-subtle)]" />
              <input
                ref={webSearchInputRef}
                value={webSearchQuery}
                onChange={(e) => setWebSearchQuery(e.target.value)}
                placeholder="Buscar na Bíblia"
                aria-label="Buscar na Bíblia"
                className="min-w-0 flex-1 bg-transparent text-sm text-[var(--dalet-ink)] placeholder:text-[var(--dalet-ink-subtle)] focus:outline-none"
              />
              <kbd className="shrink-0 rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-1.5 py-0.5 font-dalet-mono text-[10px] text-[var(--dalet-ink-subtle)]">
                Ctrl K
              </kbd>
            </label>
          </form>

          <div className="mt-3 space-y-0.5">
            {(
              [
                { label: 'Caderno de Estudos', icon: 'notes', moduleId: 'notas-estudo' },
                { label: 'Descobrir', icon: 'compass', moduleId: 'descobrir' },
                { label: 'Pesquisa Avançada', icon: 'search', moduleId: 'pesquisa-avancada' },
                { label: 'Dicionário Strong', icon: 'book-marked', moduleId: 'dicionario-strong' },
                { label: 'Bíblia Interlinear', icon: 'columns', moduleId: 'biblia-interlinear' },
              ] as const
            ).map((item) => (
              <button
                key={item.moduleId}
                type="button"
                onClick={() => handleOpenStudyTool(item.moduleId)}
                className="flex min-h-[38px] w-full items-center gap-3 rounded-md border border-[var(--dalet-border)]/70 px-3 py-1.5 text-left text-[13px] text-[var(--dalet-ink)] hover:bg-[var(--dalet-ivory)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                <DaletIcon name={item.icon} size={15} className="text-[var(--dalet-olive-800)]" />
                {item.label}
              </button>
            ))}
          </div>

          <form
            className="mt-3"
            onSubmit={(e) => {
              e.preventDefault();
              submitGoTo();
            }}
          >
            <label className="flex items-center gap-2 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] px-3 py-2 focus-within:border-[var(--dalet-gold-600)]">
              <DaletIcon name="compass" size={15} className="text-[var(--dalet-ink-subtle)]" />
              <input
                value={goToQuery}
                onChange={(e) => setGoToQuery(e.target.value)}
                placeholder="Ir para... Jo 3:16"
                aria-label="Ir para uma referência"
                className="min-w-0 flex-1 bg-transparent text-sm text-[var(--dalet-ink)] placeholder:text-[var(--dalet-ink-subtle)] focus:outline-none"
              />
            </label>
          </form>

          {webSidebarNotice && (
            <p
              role="status"
              className="mt-3 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-gold-100)]/60 px-3 py-2 text-xs leading-relaxed text-[var(--dalet-ink-muted)]"
            >
              {webSidebarNotice}
            </p>
          )}

          <div
            className="mt-5 flex gap-4 border-b border-[var(--dalet-border)]"
            role="tablist"
            aria-label="Testamento"
          >
            {(
              [
                { id: 'AT', label: 'Antigo Testamento' },
                { id: 'NT', label: 'Novo Testamento' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={sidebarTestament === tab.id}
                onClick={() => setSidebarTestament(tab.id)}
                className={`-mb-px border-b-2 pb-2 text-[13px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                  sidebarTestament === tab.id
                    ? 'border-[var(--dalet-gold-600)] font-semibold text-[var(--dalet-olive-950)]'
                    : 'border-transparent text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-olive-950)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-1">
            {sidebarBooks.map((book) => {
              const expanded = sidebarExpandedBookId === book.id;
              const isCurrent = currentBook.id === book.id;
              return (
                <div key={book.id}>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() =>
                      setSidebarExpandedBookId(expanded ? null : book.id)
                    }
                    className={`flex min-h-[36px] w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                      isCurrent
                        ? 'font-semibold text-[var(--dalet-olive-950)]'
                        : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
                    }`}
                  >
                    {book.name}
                    <DaletIcon
                      name={expanded ? 'chevron-up' : 'chevron-down'}
                      size={14}
                      className="text-[var(--dalet-ink-subtle)]"
                    />
                  </button>
                  {expanded && (
                    <div className="grid grid-cols-6 gap-1.5 px-2.5 pb-3 pt-1">
                      {Array.from({ length: book.chapters }, (_, i) => i + 1).map(
                        (chapter) => {
                          const active =
                            isCurrent && currentChapter === chapter;
                          return (
                            <button
                              key={chapter}
                              type="button"
                              aria-current={active ? 'true' : undefined}
                              aria-label={`${book.name} ${chapter}`}
                              onClick={() =>
                                handleSelectLocation(book, chapter)
                              }
                              className={`flex h-9 items-center justify-center rounded-md border text-[13px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                                active
                                  ? 'border-[var(--dalet-gold-600)] bg-[var(--dalet-gold-600)] font-bold text-white'
                                  : 'border-[var(--dalet-border)] bg-[var(--dalet-ivory)] text-[var(--dalet-ink)] hover:border-[var(--dalet-gold-600)]'
                              }`}
                            >
                              {chapter}
                            </button>
                          );
                        },
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>

        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[var(--dalet-border)] px-4 py-3">
          <button
            type="button"
            onClick={() =>
              setWebSidebarNotice(
                'Entrar ou criar conta: em preparação — o app ainda não tem login; suas notas e marcações ficam neste aparelho.',
              )
            }
            className="text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] rounded-md"
          >
            <span className="block text-sm font-semibold text-[var(--dalet-olive-950)]">
              Entrar ou criar conta
            </span>
            <span className="block text-[11px] text-[var(--dalet-ink-subtle)]">
              Em preparação · sem login por enquanto
            </span>
          </button>
          <button
            type="button"
            onClick={toggleHomeTheme}
            aria-label={`Tema atual: ${DALET_THEME_LABELS[homeTheme]}. Usar tema ${DALET_THEME_LABELS[getNextDaletTheme(homeTheme)]}`}
            title={`Tema: ${DALET_THEME_LABELS[homeTheme]} · tocar para ${DALET_THEME_LABELS[getNextDaletTheme(homeTheme)]}`}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--dalet-border)] text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
          >
            <DaletIcon name="palette" size={16} />
          </button>
        </div>
      </aside>
    </>
  );
}
