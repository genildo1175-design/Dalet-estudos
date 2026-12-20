/**
 * Menu lateral esquerdo do Leitor — só na versão web (lg+).
 *
 * Extraído de LeituraBiblicaModule.tsx em 12 dez 2026, sem mudar
 * comportamento: o módulo passou de ~145 KB e o envio ao GitHub pelo
 * conector tem limite de ~128 KB por chamada. Manter cada arquivo do
 * Leitor abaixo de ~90 KB para a publicação continuar funcionando.
 *
 * Recolher o menu (13 dez 2026, pedido de Genildo): a seta << ao
 * lado da marca recolhe o menu para uma faixa estreita só com o
 * símbolo do Dalet e os ícones (nome no title/aria-label); a seta
 * >> traz o menu completo de volta. A escolha fica salva no
 * aparelho (webSidebarCollapsed nas preferências do Leitor).
 *
 * Casca única (20 dez 2026 às 16:18): esta lateral própria do
 * Leitor veste o verde-oliva da tela inicial (dalet-casca.css,
 * com os tokens remapeados para texto claro). Sem cartão da
 * Bíblia aqui, porque a lista de livros ocupa o rodapé.
 *
 * Lateral igual à da inicial (20 dez 2026 às 16:39, print de
 * Genildo): largura 300 -> 224px aberta (recolhida segue 64px,
 * igual à inicial), fontes um degrau menores (itens/buscas/
 * livros/conta 14 -> 13px; abas e números de capítulo 13 ->
 * 12,5px; aviso 12 -> 11,5px; marca compacta um degrau menor
 * para caber sem cortar; Ctrl K segue 10px, já é o mínimo) e
 * rolagem sem a barrinha aparecer (dalet-casca-lateral-leitor
 * em dalet-casca.css; overflow-y-auto intacto: rodinha, toque
 * e teclado seguem rolando). Só visual: itens, destinos,
 * buscas, livros/capítulos, tema, conta e persistência
 * exatamente como estavam.
 */
import { useRef, type Dispatch, type RefObject, type SetStateAction } from 'react';
import { DaletBrandMark } from '../../ui/DaletBrandMark';
import { DaletIcon, type DaletIconName } from '../../ui';
import type { BiblicalBook } from '../../data/biblicalBooks';
import type { BibleTranslationId } from '../../services/biblicalTextService';
import {
  DALET_THEME_LABELS,
  getNextDaletTheme,
  type DaletHomeTheme,
} from '../../services/homeTheme';
import type { DaletModuleId } from '../../types/navigation';

export interface ReaderWebSidebarProps {
  /** Menu recolhido: faixa estreita só com símbolo e ícones. */
  collapsed: boolean;
  onToggleCollapsed: () => void;
  currentBook: BiblicalBook;
  currentChapter: number;
  goToQuery: string;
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
  /** Modo Simples (lote 3): sem Estudos, Curso nem ferramentas futuras. */
  modoSimples?: boolean;
}

export function ReaderWebSidebar({
  collapsed,
  onToggleCollapsed,
  currentBook,
  currentChapter,
  goToQuery,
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
  modoSimples = false,
}: ReaderWebSidebarProps) {
  const goToInputRef = useRef<HTMLInputElement | null>(null);

  // Recolhido, tocar em buscar/ir para expande o menu e já foca o
  // campo — nenhuma função some com o recolhimento.
  const expandAndFocus = (input: RefObject<HTMLInputElement | null>) => {
    if (collapsed) onToggleCollapsed();
    window.setTimeout(() => {
      input.current?.focus();
      input.current?.select();
    }, 60);
  };

  const mainItems: {
    label: string;
    icon: DaletIconName;
    current?: boolean;
    muted?: boolean;
    onClick?: () => void;
  }[] = [
    { label: 'Início', icon: 'home', onClick: () => onNavigateModule('inicio') },
    { label: 'Bíblia', icon: 'book', current: true },
    ...(modoSimples
      ? [
          {
            label: 'Biblioteca',
            icon: 'layers' as DaletIconName,
            onClick: () => onNavigateModule('biblioteca-biblica'),
          },
        ]
      : [
          {
            label: 'Estudos',
            icon: 'layers' as DaletIconName,
            onClick: () => onNavigateModule('laboratorio-exegese'),
          },
        ]),
    {
      label: 'Esboços',
      icon: 'notes',
      onClick: () => onNavigateModule('descobrir'),
    },
    ...(modoSimples
      ? []
      : [
          {
            label: 'Curso de Teologia',
            icon: 'theology' as DaletIconName,
            muted: true,
            onClick: () =>
              setWebSidebarNotice('Curso de Teologia: em breve.'),
          },
        ]),
    {
      label: 'Minha conta',
      icon: 'users',
      muted: true,
      onClick: () =>
        setWebSidebarNotice(
          'Minha conta: em breve. Suas notas e marcações ficam neste aparelho.',
        ),
    },
  ];

  const toolItems: { label: string; icon: DaletIconName; notice: string }[] = modoSimples ? [] : [
    {
      label: 'Prancheta',
      icon: 'notes',
      notice:
        'Prancheta: em breve — mesa de preparo de esboços e estudos.',
    },
    {
      label: 'Telão',
      icon: 'columns',
      notice:
        'Telão: em breve — projeção de versículos.',
    },
    {
      label: 'Torre de Oração',
      icon: 'users',
      notice:
        'Torre de Oração: em breve.',
    },
  ];

  const navButtonClass = (item: { current?: boolean; muted?: boolean }) =>
    `flex min-h-[40px] w-full items-center rounded-md text-[13px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
      collapsed ? 'justify-center px-0 py-2' : 'gap-2.5 px-2.5 py-2'
    } ${
      item.current
        ? 'bg-[var(--dalet-olive-100)] font-semibold text-[var(--dalet-olive-950)]'
        : item.muted
          ? 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)]'
          : 'text-[var(--dalet-ink)] hover:bg-[var(--dalet-ivory)]'
    }`;

  const toggleButton = (
    <button
      type="button"
      onClick={onToggleCollapsed}
      aria-expanded={!collapsed}
      aria-label={collapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'}
      title={collapsed ? 'Expandir menu' : 'Recolher menu'}
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--dalet-border)] text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
    >
      <span aria-hidden="true" className="flex -space-x-2">
        <DaletIcon name={collapsed ? 'chevron-right' : 'chevron-left'} size={14} />
        <DaletIcon name={collapsed ? 'chevron-right' : 'chevron-left'} size={14} />
      </span>
    </button>
  );

  return (
    <>
      {/* ===== Menu lateral esquerdo — só na versão web (lg+) ===== */}
      <aside
        aria-label="Menu do Leitor"
        className={`dalet-casca-lateral dalet-casca-lateral-leitor relative hidden lg:flex shrink-0 flex-col border-r border-[#0E240B] text-white transition-[width] duration-200 ${
          collapsed ? 'w-[64px]' : 'w-[224px]'
        }`}
      >
        {collapsed ? (
          <div className="flex shrink-0 flex-col items-center gap-1.5 px-1 pb-1 pt-2">
            <DaletBrandMark size="sm" tone="ivory" compact />
            {toggleButton}
          </div>
        ) : (
          <div className="flex h-12 shrink-0 items-center justify-between gap-2 px-3">
            <DaletBrandMark
              size="sm"
              tone="ivory"
              className="gap-2 [&_.font-dalet-display]:text-[1.1rem] [&_.font-dalet-sans]:text-[0.64rem] [&_.font-dalet-sans]:tracking-[0.12em]"
            />
            {toggleButton}
          </div>
        )}

        <nav className={`min-w-0 flex-1 overflow-y-auto overflow-x-hidden py-2 ${collapsed ? 'px-2' : 'px-2.5'}`}>
          <div className="space-y-0.5">
            {mainItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                aria-current={item.current ? 'page' : undefined}
                aria-label={collapsed ? item.label : undefined}
                title={collapsed ? item.label : undefined}
                className={navButtonClass(item)}
              >
                <DaletIcon
                  name={item.icon}
                  size={17}
                  className={`shrink-0 ${
                    item.current
                      ? 'text-[var(--dalet-gold-700)]'
                      : 'text-[var(--dalet-olive-800)]'
                  }`}
                />
                {!collapsed && <span className="min-w-0 leading-tight">{item.label}</span>}
              </button>
            ))}
          </div>

          {collapsed ? (
            <div className="mt-3 space-y-0.5">
              <button
                type="button"
                onClick={() => expandAndFocus(webSearchInputRef)}
                aria-label="Buscar na Bíblia"
                title="Buscar na Bíblia (Ctrl K)"
                className={navButtonClass({})}
              >
                <DaletIcon name="search" size={17} className="shrink-0 text-[var(--dalet-olive-800)]" />
              </button>
              {toolItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setWebSidebarNotice(item.notice)}
                  aria-label={item.label}
                  title={item.label}
                  className={navButtonClass({})}
                >
                  <DaletIcon name={item.icon} size={17} className="shrink-0 text-[var(--dalet-olive-800)]" />
                </button>
              ))}
              <button
                type="button"
                onClick={() => expandAndFocus(goToInputRef)}
                aria-label="Ir para uma referência"
                title="Ir para... Jo 3:16"
                className={navButtonClass({})}
              >
                <DaletIcon name="compass" size={17} className="shrink-0 text-[var(--dalet-olive-800)]" />
              </button>
            </div>
          ) : (
            <>
              <form
                className="mt-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  submitWebSearch();
                }}
              >
                <label className="flex items-center gap-1.5 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] px-2.5 py-2 focus-within:border-[var(--dalet-gold-600)]">
                  <DaletIcon name="search" size={15} className="text-[var(--dalet-ink-subtle)]" />
                  <input
                    ref={webSearchInputRef}
                    value={webSearchQuery}
                    onChange={(e) => setWebSearchQuery(e.target.value)}
                    placeholder="Buscar na Bíblia"
                    aria-label="Buscar na Bíblia"
                    className="min-w-0 flex-1 bg-transparent text-[13px] text-[var(--dalet-ink)] placeholder:text-[var(--dalet-ink-subtle)] focus:outline-none"
                  />
                  <kbd className="shrink-0 rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-1.5 py-0.5 font-dalet-mono text-[10px] text-[var(--dalet-ink-subtle)]">
                    Ctrl K
                  </kbd>
                </label>
              </form>

              <div className="mt-3 space-y-0.5">
                {toolItems.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setWebSidebarNotice(item.notice)}
                    className="flex min-h-[38px] w-full items-center gap-2.5 rounded-lg border border-[var(--dalet-border)] px-2.5 py-1.5 text-left text-[13px] text-[var(--dalet-ink)] hover:bg-[var(--dalet-ivory)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                  >
                    <DaletIcon name={item.icon} size={15} className="shrink-0 text-[var(--dalet-olive-800)]" />
                    <span className="min-w-0 leading-tight">{item.label}</span>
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
                <label className="flex items-center gap-1.5 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] px-2.5 py-2 focus-within:border-[var(--dalet-gold-600)]">
                  <DaletIcon name="compass" size={15} className="text-[var(--dalet-ink-subtle)]" />
                  <input
                    ref={goToInputRef}
                    value={goToQuery}
                    onChange={(e) => setGoToQuery(e.target.value)}
                    placeholder="Ir para... Jo 3:16"
                    aria-label="Ir para uma referência"
                    className="min-w-0 flex-1 bg-transparent text-[13px] text-[var(--dalet-ink)] placeholder:text-[var(--dalet-ink-subtle)] focus:outline-none"
                  />
                </label>
              </form>

              {webSidebarNotice && (
                <p
                  role="status"
                  className="mt-3 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-gold-100)]/60 px-3 py-2 text-[11.5px] leading-relaxed text-[var(--dalet-ink-muted)]"
                >
                  {webSidebarNotice}
                </p>
              )}

              {/* Abas em duas células iguais, palavras empilhadas
                  (17 dez 2026, verificação visual: em linha única
                  "Novo Testamento" cortava na borda da coluna de
                  300px com a letra em 115% e a coluna ganhava
                  barrinha horizontal). Na coluna de 224px
                  (16:39) o rótulo segue inteiro, sem truncar nem
                  abreviar, em 100% e 115%. */}
              <div
                className="mt-5 grid grid-cols-2 gap-2 border-b border-[var(--dalet-border)]"
                role="tablist"
                aria-label="Testamento"
              >
                {(
                  [
                    { id: 'AT', primeira: 'Antigo', segunda: 'Testamento' },
                    { id: 'NT', primeira: 'Novo', segunda: 'Testamento' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={sidebarTestament === tab.id}
                    aria-label={`${tab.primeira} ${tab.segunda}`}
                    onClick={() => setSidebarTestament(tab.id)}
                    className={`-mb-px min-w-0 border-b-2 px-1 pb-2 text-center text-[12.5px] leading-[1.2] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                      sidebarTestament === tab.id
                        ? 'border-[var(--dalet-gold-600)] font-semibold text-[var(--dalet-olive-950)]'
                        : 'border-transparent text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-olive-950)]'
                    }`}
                  >
                    <span className="block">{tab.primeira}</span>
                    <span className="block">{tab.segunda}</span>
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
                        className={`flex min-h-[36px] w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-[13px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                          isCurrent
                            ? 'font-semibold text-[var(--dalet-olive-950)]'
                            : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
                        }`}
                      >
                        <span className="min-w-0 leading-tight">{book.name}</span>
                        <DaletIcon
                          name={expanded ? 'chevron-up' : 'chevron-down'}
                          size={14}
                          className="shrink-0 text-[var(--dalet-ink-subtle)]"
                        />
                      </button>
                      {expanded && (
                        <div className="grid w-full min-w-0 grid-cols-[repeat(6,minmax(0,1fr))] gap-1 px-1.5 pb-3 pt-1">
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
                                  className={`flex h-9 min-w-0 items-center justify-center rounded-md border px-0 text-[12.5px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                                    active
                                      ? 'border-transparent bg-[linear-gradient(90deg,#699A30,#4F7F29_55%,#3E6B25)] font-bold text-white'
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
            </>
          )}
        </nav>

        {/* Recolhido, o aviso honesto (ex.: "em preparação") aparece
            flutuando ao lado da faixa de ícones, com botão de fechar —
            dentro do nav ele ficaria cortado pela largura estreita. */}
        {collapsed && webSidebarNotice && (
          <div
            role="status"
            className="absolute left-full top-24 z-50 ml-2 w-64 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 py-2.5 shadow-xl"
          >
            <p className="pr-6 text-[11.5px] leading-relaxed text-[var(--dalet-ink-muted)]">
              {webSidebarNotice}
            </p>
            <button
              type="button"
              onClick={() => setWebSidebarNotice(null)}
              aria-label="Fechar aviso"
              className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="close" size={14} />
            </button>
          </div>
        )}

        <div
          className={`flex shrink-0 border-t border-[var(--dalet-border)] ${
            collapsed
              ? 'flex-col items-center gap-2 px-1 py-3'
              : 'items-center justify-between gap-2 px-3 py-3'
          }`}
        >
          <button
            type="button"
            onClick={() =>
              setWebSidebarNotice(
                'Entrar ou criar conta: em breve. Suas notas e marcações ficam neste aparelho.',
              )
            }
            aria-label={collapsed ? 'Entrar ou criar conta' : undefined}
            title={collapsed ? 'Entrar ou criar conta' : undefined}
            className={`cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] rounded-md ${
              collapsed
                ? 'inline-flex h-9 w-9 items-center justify-center text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)]'
                : 'text-left'
            }`}
          >
            {collapsed ? (
              <DaletIcon name="users" size={17} />
            ) : (
              <span className="block text-[13px] font-semibold leading-tight text-[var(--dalet-olive-950)]">
                Entrar ou criar conta
              </span>
            )}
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
