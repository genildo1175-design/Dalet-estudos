import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Compass,
  Layers,
  NotebookPen,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
  type LucideIcon,
} from 'lucide-react';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import {
  CLASSIC_CONTENT_SEAL,
  classicContentOfDay,
  type ClassicContentItem,
} from '../data/classicSermonsStudies';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { loadStudyNotes, type StudyNote } from '../notes/studyNotesStore';
import {
  DEFAULT_SEARCH_FILTERS,
  executeAdvancedSearch,
  parseBibleReference,
  type AdvancedSearchResponse,
  type AdvancedSearchResultItem,
  type SearchToolId,
} from '../services/advancedSearchService';
import {
  fetchFeaturedDiscoverWords,
  fetchFrequentDiscoverWords,
  searchDiscoverWords,
  type DiscoverWord,
} from '../services/discoverService';
import { loadReaderPosition } from '../services/readerPersistenceService';
import { parseStrongCode } from '../services/strongLexiconService';
import type { DaletModuleId, DaletModuleProps } from '../types/navigation';
import { ASSISTANT_PREFILL_KEY } from '../assistant/contracts';
import { EmptyState } from '../ui';

type DiscoverTab = 'para-voce' | 'esbocos' | 'original' | 'estudos';

const TABS: Array<{ id: DiscoverTab; label: string }> = [
  { id: 'para-voce', label: 'Para você' },
  { id: 'esbocos', label: 'Esboços' },
  { id: 'original', label: 'Original' },
  { id: 'estudos', label: 'Estudos' },
];

interface ModuleShortcut {
  moduleId: DaletModuleId;
  kicker: string;
  title: string;
  description: string;
  icon: LucideIcon;
  className: string;
}

const MODULE_SHORTCUTS: ModuleShortcut[] = [
  {
    moduleId: 'leitura-biblica',
    kicker: 'BÍBLIA',
    title: 'Leitor Bíblico',
    description: 'Leia ARC e CVC e toque numa palavra para estudar o original.',
    icon: BookOpen,
    className: 'bg-[#2C3B24] text-[#F5F5F0]',
  },
  {
    moduleId: 'biblia-interlinear',
    kicker: 'ORIGINAL',
    title: 'Bíblia Interlinear',
    description: 'Hebraico e grego palavra por palavra, com Strong e morfologia.',
    icon: Layers,
    className: 'bg-[#243A4D] text-[#F5F5F0]',
  },
  {
    moduleId: 'dicionario-strong',
    kicker: 'LÉXICO',
    title: 'Dicionário Strong',
    description: '14.197 verbetes hebraicos e gregos, agora com definição em português.',
    icon: BookMarked,
    className: 'bg-[#5B2A35] text-[#FFF7ED]',
  },
  {
    moduleId: 'analise-morfologica',
    kicker: 'GRAMÁTICA',
    title: 'Morfologia',
    description: 'Formas, classes e ocorrências no texto original.',
    icon: SlidersHorizontal,
    className: 'bg-[#4A3B22] text-[#FFF7ED]',
  },
  {
    moduleId: 'pesquisa-avancada',
    kicker: 'PESQUISA',
    title: 'Pesquisa Avançada',
    description: 'Palavra, expressão, referência, raiz e número Strong com filtros.',
    icon: Search,
    className: 'bg-[#31524B] text-[#F5F5F0]',
  },
  {
    moduleId: 'notas-estudo',
    kicker: 'SEU CADERNO',
    title: 'Caderno de Estudos',
    description: 'Suas anotações salvas neste aparelho, com referência bíblica.',
    icon: NotebookPen,
    className: 'bg-[#ECE7D8] text-[#2C3B24]',
  },
];

const CARD_BACKGROUNDS = [
  'bg-[#2C3B24] text-[#F5F5F0]',
  'bg-[#243A4D] text-[#F5F5F0]',
  'bg-[#5B2A35] text-[#FFF7ED]',
  'bg-[#3E3358] text-[#F5F3FF]',
  'bg-[#31524B] text-[#F5F5F0]',
  'bg-[#4A3B22] text-[#FFF7ED]',
];

interface SearchState {
  query: string;
  words: DiscoverWord[];
  bible: AdvancedSearchResponse | null;
  wordError: string | null;
}

function formatCount(value: number): string {
  return value.toLocaleString('pt-BR');
}

function excerpt(value: string, max = 150): string {
  const flat = value.replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max)}…` : flat;
}

function isOutlineNote(note: StudyNote): boolean {
  const haystack = [note.title, ...note.tags]
    .join(' ')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
  return /(esboco|sermao|pregacao|mensagem)/.test(haystack);
}

function OriginalWordCard({
  word,
  index,
  featured = false,
  onOpen,
}: {
  word: DiscoverWord;
  index: number;
  featured?: boolean;
  onOpen: (word: DiscoverWord) => void;
}) {
  const isHebrew = word.language === 'hebrew';
  return (
    <button
      type="button"
      onClick={() => onOpen(word)}
      aria-label={`Abrir ${word.code}, ${word.transliteration}, no Dicionário Strong`}
      className={`group flex min-h-[190px] min-w-0 flex-col overflow-hidden rounded-3xl p-4 text-left shadow-sm transition-transform active:scale-[0.99] sm:min-h-[215px] sm:p-5 ${CARD_BACKGROUNDS[index % CARD_BACKGROUNDS.length]} ${featured ? 'col-span-2 sm:col-span-1 lg:col-span-2' : ''}`}
    >
      <span className="flex min-w-0 items-start justify-between gap-2 text-[10px] font-bold tracking-[0.16em] uppercase opacity-80">
        <span className="truncate">
          {featured ? 'Palavra do original' : 'Original'} · {word.code}
        </span>
        {word.definitionPtStatus === 'ia' && (
          <span className="shrink-0 rounded-full border border-white/35 px-1.5 py-0.5 text-[9px] tracking-normal normal-case">
            PT · IA
          </span>
        )}
        {word.definitionPtStatus === 'revisada' && (
          <span className="shrink-0 rounded-full border border-white/35 px-1.5 py-0.5 text-[9px] tracking-normal normal-case">
            PT revisado
          </span>
        )}
      </span>

      <span
        dir={isHebrew ? 'rtl' : 'ltr'}
        lang={isHebrew ? 'he' : 'el'}
        className={`mt-3 block min-w-0 break-words font-dalet-display font-semibold leading-none ${featured ? 'text-6xl sm:text-7xl' : 'text-5xl sm:text-6xl'}`}
      >
        {word.originalWord}
      </span>
      <span className="mt-2 block truncate text-sm italic text-[#E4C77B]">
        {word.transliteration || (isHebrew ? 'Hebraico' : 'Grego')}
      </span>
      <span className="mt-2 line-clamp-3 min-w-0 break-words text-sm leading-snug opacity-95">
        {word.shortDefinitionPt}
      </span>

      <span className="mt-auto flex min-w-0 items-end justify-between gap-2 pt-4 text-[11px] opacity-80">
        <span className="truncate">
          {word.occurrencesCount !== null
            ? `${formatCount(word.occurrencesCount)} ${word.occurrencesCount === 1 ? 'ocorrência' : 'ocorrências'}`
            : isHebrew
              ? 'Hebraico bíblico'
              : 'Grego bíblico'}
        </span>
        <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
      </span>
    </button>
  );
}

function ModuleShortcutCard({
  shortcut,
  onOpen,
}: {
  shortcut: ModuleShortcut;
  onOpen: (moduleId: DaletModuleId) => void;
}) {
  const Icon = shortcut.icon;
  return (
    <button
      type="button"
      onClick={() => onOpen(shortcut.moduleId)}
      className={`flex min-h-[168px] min-w-0 flex-col rounded-3xl p-4 text-left shadow-sm transition-transform active:scale-[0.99] sm:p-5 ${shortcut.className}`}
    >
      <span className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold tracking-[0.16em] uppercase opacity-75">
          {shortcut.kicker}
        </span>
        <Icon className="h-5 w-5 shrink-0 opacity-85" />
      </span>
      <span className="mt-5 block break-words font-dalet-display text-2xl font-semibold leading-tight">
        {shortcut.title}
      </span>
      <span className="mt-2 line-clamp-3 break-words text-sm leading-snug opacity-85">
        {shortcut.description}
      </span>
      <span className="mt-auto pt-4 text-xs font-semibold">Abrir →</span>
    </button>
  );
}

function NoteCard({
  note,
  onOpen,
}: {
  note: StudyNote;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex min-h-[168px] min-w-0 flex-col rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 text-left shadow-sm transition-transform active:scale-[0.99] sm:p-5"
    >
      <span className="text-[10px] font-bold tracking-[0.16em] text-[var(--dalet-gold-700)] uppercase">
        Seu caderno{note.reference ? ` · ${note.reference}` : ''}
      </span>
      <span className="mt-4 line-clamp-2 break-words font-dalet-display text-2xl font-semibold leading-tight text-[var(--dalet-olive-950)]">
        {note.title}
      </span>
      <span className="mt-2 line-clamp-3 break-words text-sm leading-snug text-[var(--dalet-ink-muted)]">
        {excerpt(note.body)}
      </span>
      <span className="mt-auto pt-4 text-xs font-semibold text-[var(--dalet-olive-900)]">
        Abrir no Caderno →
      </span>
    </button>
  );
}


function ClassicContentCard({
  item,
  index,
  onOpen,
}: {
  item: ClassicContentItem;
  index: number;
  onOpen: (item: ClassicContentItem) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      aria-label={`Abrir ${item.kind === 'esboco' ? 'esboço' : 'estudo'} ${item.titlePt}, de ${item.author}`}
      className={`flex min-h-[190px] min-w-0 flex-col rounded-3xl p-4 text-left shadow-sm transition-transform active:scale-[0.99] sm:min-h-[215px] sm:p-5 ${CARD_BACKGROUNDS[index % CARD_BACKGROUNDS.length]}`}
    >
      <span className="flex min-w-0 items-start justify-between gap-2 text-[10px] font-bold tracking-[0.16em] uppercase opacity-80">
        <span className="truncate">
          {item.kind === 'esboco' ? 'Esboço' : 'Estudo'} · {item.reference}
        </span>
        <span className="shrink-0 rounded-full border border-white/35 px-1.5 py-0.5 text-[9px] tracking-normal normal-case">
          Domínio público
        </span>
      </span>
      <span className="mt-4 line-clamp-3 block break-words font-dalet-display text-2xl font-semibold leading-tight">
        {item.titlePt}
      </span>
      <span className="mt-2 line-clamp-3 break-words text-sm leading-snug opacity-90">
        {item.introPt}
      </span>
      <span className="mt-auto flex min-w-0 items-end justify-between gap-2 pt-4 text-[11px] opacity-85">
        <span className="truncate">
          {item.author} ({item.authorYears})
        </span>
        <ArrowRight className="h-4 w-4 shrink-0" />
      </span>
    </button>
  );
}

function ClassicContentSheet({
  item,
  onClose,
  onOpenInReader,
}: {
  item: ClassicContentItem | null;
  onClose: () => void;
  onOpenInReader: (item: ClassicContentItem) => void;
}) {
  return (
    <DaletBottomSheet
      isOpen={item !== null}
      onClose={onClose}
      title={item ? item.titlePt : ''}
      subtitle={
        item
          ? `${item.kind === 'esboco' ? 'Esboço clássico' : 'Estudo clássico'} · ${item.reference}`
          : undefined
      }
      size="lg"
      defaultExpanded
      footer={
        item ? (
          <button
            type="button"
            onClick={() => onOpenInReader(item)}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[var(--dalet-olive-900)] px-5 text-sm font-semibold text-white"
          >
            <BookOpen className="h-4 w-4" />
            Abrir {item.reference} no Leitor
          </button>
        ) : undefined
      }
    >
      {item && (
        <div className="min-w-0 space-y-5 pb-2">
          <p className="text-base leading-relaxed text-[var(--dalet-ink)]">
            {item.introPt}
          </p>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.08em] uppercase text-[var(--dalet-gold-700)]">
              {item.kind === 'esboco' ? 'Estrutura do esboço' : 'Tópicos do estudo'}
            </h3>
            <ol className="space-y-3">
              {item.pointsPt.map((point) => (
                <li
                  key={point}
                  className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 text-[15px] leading-relaxed text-[var(--dalet-ink)]"
                >
                  {point}
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold tracking-[0.08em] uppercase text-[var(--dalet-gold-700)]">
              Conclusão e aplicação
            </h3>
            <p className="text-base leading-relaxed text-[var(--dalet-ink)]">
              {item.conclusionPt}
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold tracking-[0.08em] uppercase text-[var(--dalet-gold-700)]">
              Para conferir na Bíblia
            </h3>
            <p className="text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
              {item.supportRefs.join(' · ')}
            </p>
          </div>

          <p className="border-t border-[var(--dalet-border)] pt-4 text-xs leading-relaxed text-[var(--dalet-ink-subtle)]">
            {item.author} ({item.authorYears}) · {item.work} · original em
            inglês em domínio público. {CLASSIC_CONTENT_SEAL}.
          </p>
        </div>
      )}
    </DaletBottomSheet>
  );
}

export default function BuscaDescobrirModule({
  selectedTool,
  onSelectTool,
  onNavigateModule,
}: DaletModuleProps) {
  const initialQuery =
    selectedTool?.targetModuleId === 'descobrir' ? selectedTool.code : '';
  const [activeTab, setActiveTab] = useState<DiscoverTab>('para-voce');
  const [query, setQuery] = useState(initialQuery);
  const [featuredWords, setFeaturedWords] = useState<DiscoverWord[]>([]);
  const [originalWords, setOriginalWords] = useState<DiscoverWord[]>([]);
  const [wordsLoading, setWordsLoading] = useState(true);
  const [wordsError, setWordsError] = useState<string | null>(null);
  const [frequentOffset, setFrequentOffset] = useState(0);
  const [hasMoreFrequent, setHasMoreFrequent] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchState, setSearchState] = useState<SearchState | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [notes] = useState<StudyNote[]>(() => loadStudyNotes());
  const [selectedClassic, setSelectedClassic] =
    useState<ClassicContentItem | null>(null);
  const classicOfDay = useMemo(() => classicContentOfDay(), []);
  const [readerPosition] = useState(() => loadReaderPosition());
  const searchSequence = useRef(0);

  const outlineNotes = useMemo(() => notes.filter(isOutlineNote), [notes]);
  const continueBook = useMemo(
    () =>
      BIBLICAL_BOOKS.find((book) => book.id === readerPosition.bookId) ??
      BIBLICAL_BOOKS[0],
    [readerPosition.bookId],
  );
  const continueReference = `${continueBook.name} ${readerPosition.chapter}${
    readerPosition.selectedVerseNumber
      ? `:${readerPosition.selectedVerseNumber}`
      : ''
  }`;

  const loadFeatured = useCallback(async () => {
    setWordsLoading(true);
    setWordsError(null);
    try {
      const words = await fetchFeaturedDiscoverWords();
      setFeaturedWords(words);
      setOriginalWords(words);
      setFrequentOffset(0);
      setHasMoreFrequent(true);
    } catch (error) {
      setWordsError(
        error instanceof Error
          ? error.message
          : 'Não foi possível consultar a base Strong.',
      );
    } finally {
      setWordsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFeatured();
  }, [loadFeatured]);

  useEffect(() => {
    if (
      selectedTool?.targetModuleId === 'descobrir' &&
      selectedTool.code &&
      selectedTool.code !== query
    ) {
      setQuery(selectedTool.code);
    }
    // Só sincroniza quando chega uma nova ferramenta de navegação.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTool]);

  const runSearch = useCallback(async (rawQuery: string) => {
    const term = rawQuery.trim();
    const sequence = ++searchSequence.current;
    if (term.length < 2) {
      setSearchState(null);
      setSearchLoading(false);
      return;
    }

    setSearchLoading(true);

    const parsedStrong = /^[HG]\d{1,4}$/i.test(term)
      ? parseStrongCode(term)
      : null;
    const parsedReference = parseBibleReference(term);

    let bibleTool: SearchToolId = term.includes(' ') ? 'expressao' : 'palavra';
    if (parsedStrong) bibleTool = 'numero-strong';
    else if (parsedReference?.chapter && parsedReference.rest === '') {
      bibleTool = parsedReference.verse ? 'versiculo' : 'capitulo';
    } else if (parsedReference?.chapter && parsedReference.rest !== '') {
      bibleTool = 'capitulo';
    }

    const [wordsResult, bibleResult] = await Promise.allSettled([
      searchDiscoverWords(term, 12),
      executeAdvancedSearch({
        query: parsedStrong?.code ?? term,
        tool: bibleTool,
        filters: { ...DEFAULT_SEARCH_FILTERS, exactMatch: true },
        page: 1,
        pageSize: 12,
      }),
    ]);

    if (sequence !== searchSequence.current) return;

    setSearchState({
      query: term,
      words:
        wordsResult.status === 'fulfilled' ? wordsResult.value : [],
      bible: bibleResult.status === 'fulfilled' ? bibleResult.value : null,
      wordError:
        wordsResult.status === 'rejected'
          ? wordsResult.reason instanceof Error
            ? wordsResult.reason.message
            : 'Não foi possível consultar o acervo Strong.'
          : null,
    });
    setSearchLoading(false);
  }, []);

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) {
      searchSequence.current += 1;
      setSearchState(null);
      setSearchLoading(false);
      return;
    }
    const timer = window.setTimeout(() => {
      void runSearch(term);
    }, 550);
    return () => window.clearTimeout(timer);
  }, [query, runSearch]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void runSearch(query);
  };

  const openWord = (word: DiscoverWord) => {
    onNavigateModule('dicionario-strong');
    onSelectTool({
      id: `descobrir-strong-${word.code}-${Date.now()}`,
      code: word.code,
      title: `${word.code} · ${word.originalWord}`,
      category: 'Descobrir',
      summary: `Verbete ${word.code} (${word.transliteration}) aberto a partir da tela Descobrir.`,
      availabilityLabel: 'Base Strong · Supabase',
      iconName: 'book-marked',
      targetModuleId: 'dicionario-strong',
      contextNotes: [
        `Código Strong: ${word.code}`,
        `Palavra original: ${word.originalWord}`,
        `Transliteração: ${word.transliteration}`,
      ],
    });
  };

  const openClassicInReader = (item: ClassicContentItem) => {
    setSelectedClassic(null);
    onNavigateModule('leitura-biblica');
    onSelectTool({
      id: `descobrir-classico-${item.id}-${Date.now()}`,
      code: item.reference,
      title: item.reference,
      category: 'Descobrir',
      summary: `Passagem ${item.reference} aberta a partir de ${
        item.kind === 'esboco' ? 'esboço' : 'estudo'
      } de ${item.author}.`,
      availabilityLabel: 'Domínio público',
      iconName: 'book',
      targetModuleId: 'leitura-biblica',
      contextNotes: [`Referência: ${item.reference}`, item.titlePt],
    });
  };

  const openVerse = (item: AdvancedSearchResultItem) => {
    onNavigateModule('leitura-biblica');
    onSelectTool({
      id: `descobrir-verse-${item.id}-${Date.now()}`,
      code: item.reference,
      title: item.reference,
      category: 'Descobrir',
      summary: `Passagem ${item.reference} aberta a partir da busca.`,
      availabilityLabel: item.translationLabel,
      iconName: 'book',
      targetModuleId: 'leitura-biblica',
      contextNotes: [`Referência: ${item.reference}`, item.text],
    });
  };

  const loadMoreOriginal = async () => {
    if (loadingMore || !hasMoreFrequent) return;
    setLoadingMore(true);
    try {
      const page = await fetchFrequentDiscoverWords(
        frequentOffset,
        new Set(originalWords.map((word) => word.code)),
        18,
      );
      setOriginalWords((current) => {
        const known = new Set(current.map((word) => word.code));
        return [
          ...current,
          ...page.words.filter((word) => !known.has(word.code)),
        ];
      });
      setFrequentOffset(page.nextOffset);
      setHasMoreFrequent(page.hasMore && page.words.length > 0);
    } catch (error) {
      setWordsError(
        error instanceof Error
          ? error.message
          : 'Não foi possível carregar mais palavras.',
      );
    } finally {
      setLoadingMore(false);
    }
  };

  const searching = query.trim().length >= 2;
  const bibleItems = searchState?.bible?.items ?? [];
  const bibleTotal = searchState?.bible?.totalCount ?? 0;

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-5 overflow-x-hidden pb-8">
      <header className="space-y-4">
        <div className="flex min-w-0 items-start gap-3">
          {/* Seta de retorno mora no cabeçalho do app (13 dez 2026),
              voltando à página anterior, não só à inicial. */}
          <form
            onSubmit={handleSubmit}
            role="search"
            aria-label="Buscar na Bíblia e no acervo"
            className="relative min-w-0 flex-1"
          >
            <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-[var(--dalet-ink-subtle)]" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar na Bíblia e no acervo"
              aria-label="Buscar na Bíblia e no acervo"
              autoComplete="off"
              className="min-h-[52px] w-full min-w-0 rounded-full border border-[var(--dalet-border)] bg-[#F0EBDD] pr-12 pl-12 text-base text-[var(--dalet-ink)] shadow-sm outline-none placeholder:text-[var(--dalet-ink-subtle)] focus:border-[var(--dalet-gold-600)] focus:ring-2 focus:ring-[var(--dalet-gold-300)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Limpar busca"
                className="absolute top-1/2 right-2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-black/5"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </form>
        </div>

        {!searching && (
          <div
            role="tablist"
            aria-label="Áreas do Descobrir"
            className="grid grid-cols-4 gap-1.5"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-w-0 truncate rounded-full px-2 py-2.5 text-[13px] font-semibold transition-colors sm:px-4 sm:text-sm ${
                    active
                      ? 'bg-[#1C2119] text-white shadow-sm'
                      : 'bg-[#F0EBDD] text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {searching ? (
        <section aria-live="polite" className="min-w-0 space-y-7">
          <div className="space-y-1">
            <p className="text-xs font-bold tracking-[0.16em] text-[var(--dalet-gold-700)] uppercase">
              Resultados reais
            </p>
            <h2 className="break-words font-dalet-display text-3xl font-semibold text-[var(--dalet-olive-950)]">
              “{query.trim()}”
            </h2>
            <p className="text-sm text-[var(--dalet-ink-muted)]">
              {searchLoading
                ? 'Consultando a Bíblia e o acervo Strong…'
                : 'Toque num cartão para abrir a ficha ou o versículo.'}
            </p>
          </div>

          {searchState?.wordError && (
            <div className="rounded-2xl border border-[var(--dalet-gold-300)] bg-[var(--dalet-gold-100)] p-4 text-sm text-[var(--dalet-ink-muted)]">
              {searchState.wordError}
            </div>
          )}

          {!searchLoading && searchState && (
            <>
              <div className="space-y-3">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
                    No original
                  </h3>
                  <span className="text-xs text-[var(--dalet-ink-subtle)]">
                    {searchState.words.length}{' '}
                    {searchState.words.length === 1 ? 'verbete' : 'verbetes'}
                  </span>
                </div>
                {searchState.words.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {searchState.words.map((word, index) => (
                      <OriginalWordCard
                        key={word.code}
                        word={word}
                        index={index}
                        onOpen={openWord}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 text-sm text-[var(--dalet-ink-muted)]">
                    Nenhum verbete Strong corresponde a essa busca.
                  </p>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
                    Na Bíblia
                  </h3>
                  <span className="text-xs text-[var(--dalet-ink-subtle)]">
                    {formatCount(bibleTotal)}{' '}
                    {bibleTotal === 1 ? 'ocorrência' : 'ocorrências'}
                  </span>
                </div>

                {searchState.bible?.status === 'error' ||
                searchState.bible?.status === 'not_connected' ? (
                  <p className="rounded-2xl border border-[var(--dalet-gold-300)] bg-[var(--dalet-gold-100)] p-4 text-sm text-[var(--dalet-ink-muted)]">
                    {searchState.bible.message}
                  </p>
                ) : bibleItems.length > 0 ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {bibleItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => openVerse(item)}
                        className="min-w-0 rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 text-left shadow-sm transition-transform active:scale-[0.99] sm:p-5"
                      >
                        <span className="flex min-w-0 items-center justify-between gap-2">
                          <span className="truncate text-xs font-bold tracking-[0.12em] text-[var(--dalet-gold-700)] uppercase">
                            {item.reference}
                          </span>
                          <span className="shrink-0 text-[11px] text-[var(--dalet-ink-subtle)]">
                            {item.translationLabel}
                          </span>
                        </span>
                        <span className="mt-3 line-clamp-4 block break-words font-serif text-base leading-relaxed text-[var(--dalet-ink)]">
                          {item.text}
                        </span>
                        <span className="mt-4 block text-xs font-semibold text-[var(--dalet-olive-900)]">
                          Abrir no Leitor →
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 text-sm text-[var(--dalet-ink-muted)]">
                    {searchState.bible?.message ??
                      'Nenhuma ocorrência encontrada no texto bíblico.'}
                  </p>
                )}

                {searchState.words.length === 0 &&
                  bibleItems.length === 0 &&
                  searchState.bible?.status !== 'error' &&
                  searchState.bible?.status !== 'not_connected' && (
                    <div className="rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5">
                      <p className="text-base leading-relaxed text-[var(--dalet-ink-muted)]">
                        A busca procura a expressão exata no texto e no dicionário.
                        Para uma pergunta como essa, quem responde é a IA do
                        Assistente, a partir das bases do Dalet.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          try {
                            window.localStorage.setItem(
                              ASSISTANT_PREFILL_KEY,
                              query.trim(),
                            );
                          } catch {
                            // sem localStorage, abre o Assistente mesmo assim
                          }
                          onNavigateModule('assistente-investigacao');
                        }}
                        className="mt-3 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[var(--dalet-olive-900)] px-5 py-2.5 text-base font-semibold text-[var(--dalet-on-olive)]"
                      >
                        <Sparkles className="h-5 w-5" aria-hidden />
                        Perguntar à IA: “{query.trim()}”
                      </button>
                    </div>
                  )}

                {bibleTotal > bibleItems.length && (
                  <button
                    type="button"
                    onClick={() => onNavigateModule('pesquisa-avancada')}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 text-sm font-semibold text-[var(--dalet-olive-950)]"
                  >
                    Ver e filtrar todas na Pesquisa Avançada
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </>
          )}
        </section>
      ) : activeTab === 'para-voce' ? (
        <section className="min-w-0 space-y-7">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => onNavigateModule('leitura-biblica')}
              className="col-span-2 flex min-h-[190px] min-w-0 flex-col rounded-3xl bg-[#243A4D] p-5 text-left text-[#F5F5F0] shadow-sm transition-transform active:scale-[0.99] sm:col-span-1 lg:col-span-2"
            >
              <span className="flex items-center justify-between gap-2 text-[10px] font-bold tracking-[0.16em] uppercase opacity-80">
                Continue lendo
                <BookOpen className="h-5 w-5" />
              </span>
              <span className="mt-6 block break-words font-dalet-display text-4xl font-semibold leading-tight">
                {continueReference}
              </span>
              <span className="mt-2 text-sm opacity-85">
                {readerPosition.translationId} · última posição salva neste
                aparelho
              </span>
              <span className="mt-auto pt-5 text-xs font-semibold">
                Abrir no Leitor →
              </span>
            </button>

            {featuredWords.slice(0, 6).map((word, index) => (
              <OriginalWordCard
                key={word.code}
                word={word}
                index={index}
                featured={index === 0}
                onOpen={openWord}
              />
            ))}
          </div>

          <div className="space-y-3">
            <div>
              <h2 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
                {classicOfDay.kind === 'esboco' ? 'Esboço' : 'Estudo'} clássico do dia
              </h2>
              <p className="text-sm text-[var(--dalet-ink-muted)]">
                Autores em domínio público, com crédito e resumo nosso.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <ClassicContentCard
                item={classicOfDay}
                index={2}
                onOpen={setSelectedClassic}
              />
            </div>
          </div>

          {wordsLoading && (
            <p className="text-sm text-[var(--dalet-ink-muted)]" role="status">
              Carregando palavras do original…
            </p>
          )}
          {wordsError && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--dalet-gold-300)] bg-[var(--dalet-gold-100)] p-4 text-sm text-[var(--dalet-ink-muted)]">
              <span>{wordsError}</span>
              <button
                type="button"
                onClick={() => void loadFeatured()}
                className="font-semibold text-[var(--dalet-olive-950)] underline underline-offset-4"
              >
                Tentar novamente
              </button>
            </div>
          )}

          <div className="space-y-3">
            <div>
              <h2 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
                Ferramentas do Dalet
              </h2>
              <p className="text-sm text-[var(--dalet-ink-muted)]">
                Só módulos que já funcionam com as bases atuais.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {MODULE_SHORTCUTS.map((shortcut) => (
                <ModuleShortcutCard
                  key={shortcut.moduleId}
                  shortcut={shortcut}
                  onOpen={onNavigateModule}
                />
              ))}
            </div>
          </div>

          {notes.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
                Do seu Caderno
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {notes.slice(0, 3).map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    onOpen={() => onNavigateModule('notas-estudo')}
                  />
                ))}
              </div>
            </div>
          )}
        </section>
      ) : activeTab === 'original' ? (
        <section className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-dalet-display text-3xl font-semibold text-[var(--dalet-olive-950)]">
                Palavras do original
              </h2>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
                Hebraico e grego com o primeiro sentido da definição em
                português. O selo “PT · IA” indica tradução ainda não
                revisada por especialista.
              </p>
            </div>
            <span className="text-xs text-[var(--dalet-ink-subtle)]">
              {originalWords.length} cartões carregados
            </span>
          </div>

          {wordsLoading ? (
            <p className="text-sm text-[var(--dalet-ink-muted)]" role="status">
              Carregando palavras do original…
            </p>
          ) : originalWords.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {originalWords.map((word, index) => (
                <OriginalWordCard
                  key={word.code}
                  word={word}
                  index={index}
                  featured={index === 0}
                  onOpen={openWord}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Palavras indisponíveis agora"
              description={
                wordsError ??
                'A base Strong não devolveu cartões nesta consulta.'
              }
              actionLabel="Tentar novamente"
              onAction={() => void loadFeatured()}
            />
          )}

          {wordsError && originalWords.length > 0 && (
            <p className="rounded-2xl border border-[var(--dalet-gold-300)] bg-[var(--dalet-gold-100)] p-4 text-sm text-[var(--dalet-ink-muted)]">
              {wordsError}
            </p>
          )}

          {hasMoreFrequent && originalWords.length > 0 && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                disabled={loadingMore}
                onClick={() => void loadMoreOriginal()}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[var(--dalet-olive-900)] px-5 text-sm font-semibold text-white disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                {loadingMore
                  ? 'Carregando…'
                  : 'Carregar palavras frequentes'}
              </button>
            </div>
          )}
        </section>
      ) : activeTab === 'esbocos' ? (
        <section className="min-w-0 space-y-5">
          <div>
            <h2 className="font-dalet-display text-3xl font-semibold text-[var(--dalet-olive-950)]">
              Esboços clássicos
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
              Esboços de sermões de pregadores clássicos — Spurgeon, Wesley,
              Moody e Finney — resumidos/traduzidos do original em domínio
              público, com crédito do autor. Toque num cartão para ver a
              estrutura completa.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigateModule('biblioteca-biblica', 'ler:classicos')}
            className="block w-full cursor-pointer rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 text-left shadow-sm"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--dalet-gold-700)]">
              Biblioteca · Clássicos da fé
            </p>
            <p className="font-dalet-display mt-1 text-2xl font-semibold text-[var(--dalet-olive-950)]">
              Ler na prateleira ilustrada
            </p>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
              Os esboços e estudos clássicos moram agora na Biblioteca, com
              capa, tempo de leitura e página de leitura. {CLASSIC_CONTENT_SEAL}.
            </p>
            <span className="mt-4 inline-flex min-h-[48px] items-center rounded-full bg-[var(--dalet-olive-900)] px-6 text-sm font-semibold text-[var(--dalet-ivory)]">
              Abrir Clássicos da fé
            </span>
          </button>

          <div className="space-y-3">
            <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
              Seus esboços
            </h3>
            {outlineNotes.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {outlineNotes.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    onOpen={() => onNavigateModule('notas-estudo')}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                title="Nenhum esboço seu ainda"
                description="Anotações suas identificadas como esboço, sermão, pregação ou mensagem aparecem aqui. Você pode criar e organizar os seus no Caderno de Estudos."
                actionLabel="Abrir o Caderno"
                onAction={() => onNavigateModule('notas-estudo')}
              />
            )}
          </div>
        </section>
      ) : (
        <section className="min-w-0 space-y-7">
          <div>
            <h2 className="font-dalet-display text-3xl font-semibold text-[var(--dalet-olive-950)]">
              Estudos
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
              Estudos bíblicos clássicos de autores em domínio público —
              Torrey, Andrew Murray, Spurgeon, Moody, Finney, Wesley, Nave
              e Easton — resumidos/traduzidos do original, com crédito.
              Abaixo também ficam suas anotações e as ferramentas do Dalet.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigateModule('biblioteca-biblica', 'ler:classicos')}
            className="block w-full cursor-pointer rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 text-left shadow-sm"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--dalet-gold-700)]">
              Biblioteca · Clássicos da fé
            </p>
            <p className="font-dalet-display mt-1 text-2xl font-semibold text-[var(--dalet-olive-950)]">
              Ler na prateleira ilustrada
            </p>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
              Os esboços e estudos clássicos moram agora na Biblioteca, com
              capa, tempo de leitura e página de leitura. {CLASSIC_CONTENT_SEAL}.
            </p>
            <span className="mt-4 inline-flex min-h-[48px] items-center rounded-full bg-[var(--dalet-olive-900)] px-6 text-sm font-semibold text-[var(--dalet-ivory)]">
              Abrir Clássicos da fé
            </span>
          </button>

          {notes.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
                Suas anotações
              </h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {notes.slice(0, 6).map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    onOpen={() => onNavigateModule('notas-estudo')}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3">
            <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
              Ferramentas de estudo disponíveis
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {MODULE_SHORTCUTS.filter((shortcut) =>
                [
                  'biblia-interlinear',
                  'dicionario-strong',
                  'analise-morfologica',
                  'pesquisa-avancada',
                  'notas-estudo',
                  'leitura-biblica',
                ].includes(shortcut.moduleId),
              ).map((shortcut) => (
                <ModuleShortcutCard
                  key={shortcut.moduleId}
                  shortcut={shortcut}
                  onOpen={onNavigateModule}
                />
              ))}
            </div>
          </div>

          <div className="flex min-w-0 gap-3 rounded-3xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5">
            <Compass className="mt-0.5 h-6 w-6 shrink-0 text-[var(--dalet-gold-700)]" />
            <div className="min-w-0">
              <h3 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
                O acervo continua crescendo
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
                Aulas, perguntas e raio-X ainda estão em preparação. Os
                estudos clássicos acima são a cobertura inicial honesta — o
                acervo cresce em lotes, sempre com autor, crédito e selo de
                resumo não revisado.
              </p>
            </div>
          </div>
        </section>
      )}
      <ClassicContentSheet
        item={selectedClassic}
        onClose={() => setSelectedClassic(null)}
        onOpenInReader={openClassicInReader}
      />
    </div>
  );
}
