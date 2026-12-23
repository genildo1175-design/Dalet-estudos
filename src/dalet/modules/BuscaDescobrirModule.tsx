import { abrirBusca, abrirLeitura, abrirStrong, abrirVersiculo } from '../core/destinos';
import { parseBibleReference } from '../core/bibleReference';
import {
  abaDescobrirVisivelNoModo,
  moduloVisivelNoModo,
  useModoApp,
} from '../core/modoApp';
import { DALET_MODULES } from '../core/modulesRegistry';
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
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
  fetchFeaturedDiscoverWords,
  fetchFrequentDiscoverWords,
  type DiscoverWord,
} from '../services/discoverService';
import { loadReaderPosition } from '../services/readerPersistenceService';
import type { DaletModuleId, DaletModuleProps } from '../types/navigation';
import { ASSISTANT_PREFILL_KEY } from '../assistant/contracts';
import { BannerRevista, EmptyState, SumarioRevista } from '../ui';
import IMG_PATRIARCAS from '../../assets/images/genealogias/capa-abraao-patriarcas.webp';
import IMG_ADAO_NOE from '../../assets/images/genealogias/capa-adao-noe.webp';
import IMG_NOE_ABRAAO from '../../assets/images/genealogias/capa-noe-abraao.webp';
import IMG_REIS from '../../assets/images/genealogias/capa-reis-israel-juda.webp';
import IMG_REGISTRO from '../../assets/images/genealogias/registro-das-familias.webp';
import IMG_CARAVANA from '../../assets/images/genealogias/tera-abraao-caravana.webp';
import IMG_JOSE from '../../assets/images/genealogias/jose-jaco-egito.webp';

// Busca universal sob demanda: fora do pedaço inicial do Descobrir;
// baixa ao abrir esta página (o campo mora aqui) ou reaproveita o
// pedaço já baixado pela lupa/Leitor.
const BuscaUniversalView = lazy(() =>
  import('../busca/BuscaUniversalView').then((m) => ({
    default: m.BuscaUniversalView,
  })),
);

// Resposta à pergunta na busca (21 dez 2026): painel do Assistente
// composto aqui, na entrada, para a busca não importar a ferramenta.
// Só baixa quando uma pergunta é identificada na tela.
const RespostaPerguntaBusca = lazy(() =>
  import('../assistant/RespostaPerguntaBusca').then((m) => ({
    default: m.RespostaPerguntaBusca,
  })),
);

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
  imagem: string;
  imagemAlt: string;
}

const MODULE_SHORTCUTS: ModuleShortcut[] = [
  {
    moduleId: 'leitura-biblica',
    kicker: 'BÍBLIA',
    title: 'Leitor Bíblico',
    description: 'Leia e escute ARC e CVC, toque numa palavra e guarde anotações.',
    icon: BookOpen,
    imagem: IMG_ADAO_NOE,
    imagemAlt: 'Adão, Eva e as primeiras gerações em pintura clássica',
  },
  {
    moduleId: 'biblia-interlinear',
    kicker: 'ORIGINAL',
    title: 'Bíblia Interlinear',
    description: 'Hebraico e grego palavra por palavra, com Strong e morfologia.',
    icon: Layers,
    imagem: IMG_REGISTRO,
    imagemAlt: 'Registro antigo das famílias em pintura clássica',
  },
  {
    moduleId: 'dicionario-strong',
    kicker: 'LÉXICO',
    title: 'Dicionário Strong',
    description: '14.197 verbetes hebraicos e gregos, agora com definição em português.',
    icon: BookMarked,
    imagem: IMG_NOE_ABRAAO,
    imagemAlt: 'De Noé a Abraão em pintura clássica',
  },
  {
    moduleId: 'analise-morfologica',
    kicker: 'GRAMÁTICA',
    title: 'Morfologia',
    description: 'Formas, classes e ocorrências no texto original.',
    icon: SlidersHorizontal,
    imagem: IMG_REIS,
    imagemAlt: 'Reis de Israel e Judá em pintura clássica',
  },
  {
    moduleId: 'pesquisa-avancada',
    kicker: 'PESQUISA',
    title: 'Pesquisa Avançada',
    description: 'Palavra, expressão, referência, raiz e número Strong com filtros.',
    icon: Search,
    imagem: IMG_CARAVANA,
    imagemAlt: 'Caravana de Terá e Abraão em pintura clássica',
  },
  {
    moduleId: 'notas-estudo',
    kicker: 'SEU CADERNO',
    title: 'Anotações',
    description: 'Suas anotações salvas neste aparelho, com referência bíblica.',
    icon: NotebookPen,
    imagem: IMG_JOSE,
    imagemAlt: 'José e Jacó no Egito em pintura clássica',
  },
];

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
  featured = false,
  onOpen,
}: {
  word: DiscoverWord;
  featured?: boolean;
  onOpen: (word: DiscoverWord) => void;
}) {
  const isHebrew = word.language === 'hebrew';
  return (
    <button
      type="button"
      onClick={() => onOpen(word)}
      aria-label={`Abrir ${word.code}, ${word.transliteration}, no Dicionário Strong`}
      className={`group flex min-h-[190px] min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--dalet-border)] border-t-4 border-t-[var(--dalet-gold-600)] bg-[var(--dalet-surface)] p-4 text-left shadow-sm transition-transform active:scale-[0.99] sm:min-h-[215px] sm:p-5 ${featured ? 'col-span-2 sm:col-span-1 lg:col-span-2' : ''}`}
    >
      <span className="flex min-w-0 items-start justify-between gap-2 text-[10px] font-bold tracking-[0.16em] uppercase text-[var(--dalet-gold-700)]">
        <span className="truncate">
          {featured ? 'Palavra do original' : 'Original'} · {word.code}
        </span>
        {word.definitionPtStatus === 'ia' && (
          <span className="shrink-0 rounded-full border border-[var(--dalet-gold-600)] px-1.5 py-0.5 text-[9px] tracking-normal normal-case">
            PT · IA
          </span>
        )}
        {word.definitionPtStatus === 'revisada' && (
          <span className="shrink-0 rounded-full border border-[var(--dalet-gold-600)] px-1.5 py-0.5 text-[9px] tracking-normal normal-case">
            PT revisado
          </span>
        )}
      </span>

      <span
        dir={isHebrew ? 'rtl' : 'ltr'}
        lang={isHebrew ? 'he' : 'el'}
        className={`mt-3 block min-w-0 break-words font-dalet-display font-semibold leading-none text-[var(--dalet-olive-950)] ${featured ? 'text-6xl sm:text-7xl' : 'text-5xl sm:text-6xl'}`}
      >
        {word.originalWord}
      </span>
      <span className="mt-2 block truncate text-sm italic text-[var(--dalet-gold-700)]">
        {word.transliteration || (isHebrew ? 'Hebraico' : 'Grego')}
      </span>
      <span className="mt-2 line-clamp-3 min-w-0 break-words text-sm leading-snug text-[var(--dalet-ink-muted)]">
        {word.shortDefinitionPt}
      </span>

      <span className="mt-auto flex min-w-0 items-end justify-between gap-2 pt-4 text-[11px] text-[var(--dalet-ink-subtle)]">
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
      className="flex min-h-[168px] min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-left shadow-sm transition-transform active:scale-[0.99]"
    >
      <img
        src={shortcut.imagem}
        alt={shortcut.imagemAlt}
        width={1024}
        height={640}
        loading="lazy"
        decoding="async"
        className="h-28 w-full object-cover sm:h-32"
      />
      <span className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <span className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold tracking-[0.16em] uppercase text-[var(--dalet-gold-700)]">
            {shortcut.kicker}
          </span>
          <Icon className="h-5 w-5 shrink-0 text-[var(--dalet-olive-900)]" />
        </span>
        <span className="mt-3 block break-words font-dalet-display text-2xl font-semibold leading-tight text-[var(--dalet-olive-950)]">
          {shortcut.title}
        </span>
        <span className="mt-2 line-clamp-3 break-words text-sm leading-snug text-[var(--dalet-ink-muted)]">
          {shortcut.description}
        </span>
        <span className="mt-auto pt-4 text-xs font-semibold text-[var(--dalet-olive-900)]">
          Abrir →
        </span>
      </span>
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
      className="flex min-h-[168px] min-w-0 flex-col rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 text-left shadow-sm transition-transform active:scale-[0.99] sm:p-5"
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
  onOpen,
}: {
  item: ClassicContentItem;
  onOpen: (item: ClassicContentItem) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      aria-label={`Abrir ${item.kind === 'esboco' ? 'esboço' : 'estudo'} ${item.titlePt}, de ${item.author}`}
      className="flex min-h-[190px] min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-left shadow-sm transition-transform active:scale-[0.99] sm:min-h-[215px]"
    >
      <img
        src={IMG_PATRIARCAS}
        alt="Os patriarcas em pintura clássica"
        width={1024}
        height={640}
        loading="lazy"
        decoding="async"
        className="h-28 w-full object-cover sm:h-32"
      />
      <span className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <span className="flex min-w-0 items-start justify-between gap-2 text-[10px] font-bold tracking-[0.16em] uppercase text-[var(--dalet-gold-700)]">
          <span className="truncate">
            {item.kind === 'esboco' ? 'Esboço' : 'Estudo'} · {item.reference}
          </span>
          <span className="shrink-0 rounded-full border border-[var(--dalet-gold-600)] px-1.5 py-0.5 text-[9px] tracking-normal normal-case">
            Domínio público
          </span>
        </span>
        <span className="mt-3 line-clamp-3 block break-words font-dalet-display text-2xl font-semibold leading-tight text-[var(--dalet-olive-950)]">
          {item.titlePt}
        </span>
        <span className="mt-2 line-clamp-3 break-words text-sm leading-snug text-[var(--dalet-ink-muted)]">
          {item.introPt}
        </span>
        <span className="mt-auto flex min-w-0 items-end justify-between gap-2 pt-4 text-[11px] text-[var(--dalet-ink-subtle)]">
          <span className="truncate">
            {item.author} ({item.authorYears})
          </span>
          <ArrowRight className="h-4 w-4 shrink-0" />
        </span>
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
      panelColorId="leitura-classica"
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
  // Descobrir nas duas caras (lote 4 do Modo Simples): no simples
  // sem aba Original, sem vitrine do original (nem busca os dados)
  // e só atalhos de módulo simples; a busca acima separa destino
  // simples de convite ao Estudo pelo contrato do core.
  const { modo } = useModoApp();
  const simples = modo === 'simples';
  const tabsDoModo = TABS.filter((tab) =>
    abaDescobrirVisivelNoModo(tab.id, modo),
  );
  const shortcutsDoModo = MODULE_SHORTCUTS.filter((shortcut) => {
    const definicao = DALET_MODULES.find((m) => m.id === shortcut.moduleId);
    return definicao ? moduloVisivelNoModo(definicao, modo) : false;
  });
  const initialQuery =
    selectedTool?.targetModuleId === 'descobrir' ? selectedTool.code : '';
  const [activeTab, setActiveTab] = useState<DiscoverTab>('para-voce');
  const [consultaInicialBusca, setConsultaInicialBusca] = useState(initialQuery);
  const [featuredWords, setFeaturedWords] = useState<DiscoverWord[]>([]);
  const [originalWords, setOriginalWords] = useState<DiscoverWord[]>([]);
  const [wordsLoading, setWordsLoading] = useState(true);
  const [wordsError, setWordsError] = useState<string | null>(null);
  const [frequentOffset, setFrequentOffset] = useState(0);
  const [hasMoreFrequent, setHasMoreFrequent] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [buscando, setBuscando] = useState(initialQuery.trim().length >= 2);
  const [notes] = useState<StudyNote[]>(() => loadStudyNotes());
  const [selectedClassic, setSelectedClassic] =
    useState<ClassicContentItem | null>(null);
  const classicOfDay = useMemo(() => classicContentOfDay(), []);
  const [readerPosition] = useState(() => loadReaderPosition());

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
    // Vitrine do original é do Estudo: no simples nem busca os dados.
    if (simples) {
      setWordsLoading(false);
      setWordsError(null);
      return;
    }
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
          : 'Não foi possível consultar o dicionário Strong.',
      );
    } finally {
      setWordsLoading(false);
    }
  }, [simples]);

  useEffect(() => {
    void loadFeatured();
  }, [loadFeatured]);

  // Trocar para o simples estando na aba Original volta para
  // "Para você": a aba some e a tela não fica vazia.
  useEffect(() => {
    if (!abaDescobrirVisivelNoModo(activeTab, modo)) {
      setActiveTab('para-voce');
    }
  }, [activeTab, modo]);

  useEffect(() => {
    if (
      selectedTool?.targetModuleId === 'descobrir' &&
      selectedTool.code &&
      selectedTool.code !== consultaInicialBusca
    ) {
      setConsultaInicialBusca(selectedTool.code);
    }
    // Só sincroniza quando chega uma nova ferramenta de navegação.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTool]);

  const openWord = (word: DiscoverWord) => {
    onNavigateModule('dicionario-strong');
    onSelectTool({
      id: `descobrir-strong-${word.code}-${Date.now()}`,
      code: word.code,
      title: `${word.code} · ${word.originalWord}`,
      category: 'Descobrir',
      summary: `Verbete ${word.code} (${word.transliteration}) aberto a partir da tela Descobrir.`,
      availabilityLabel: 'Dicionário Strong',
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
    const ref = parseBibleReference(item.reference);
    onNavigateModule(
      'leitura-biblica',
      ref?.chapter
        ? abrirVersiculo(ref.bookId, ref.chapter, ref.verse ?? undefined)
        : undefined,
    );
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


  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6 min-w-0 pb-8">
      {/* Padrão revista Genealogias (22 dez 2026): manchete,
          busca, sumário interno único e linha fina. */}
      <SumarioRevista
        rotulo="DALET | DESCOBRIR"
        titulo="DALET | DESCOBRIR"
        chamada="Pergunte, busque uma palavra, um nome ou uma referência — e descubra onde a Bíblia fala disso."
        acompanharRolagem={false}
        secaoAtiva={activeTab}
        itens={tabsDoModo.map((tab) => ({
          id: tab.id,
          rotulo: tab.label,
          onSelecionar: () => setActiveTab(tab.id),
        }))}
      />
      <header className="space-y-4">
        {/* Busca universal (fase 1): a mesma da lupa, com resultados
            agrupados e caminho visível. As abas de descoberta voltam
            quando a consulta é limpa. */}
        <Suspense
          fallback={
            // Mesma altura do campo (56) + respiro (16) + chips (44),
            // para as abas abaixo não pularem enquanto baixa.
            <div className="space-y-4" role="status" aria-busy="true">
              <div className="flex min-h-[56px] items-center rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] px-5 text-base text-[var(--dalet-ink-muted)] shadow-sm">
                Carregando busca…
              </div>
              <div className="min-h-[44px]" aria-hidden="true" />
            </div>
          }
        >
          <BuscaUniversalView
            key={consultaInicialBusca}
            consultaInicial={consultaInicialBusca}
            autoFocus={Boolean(consultaInicialBusca)}
            onConsultaChange={(valor) => setBuscando(valor.trim().length >= 2)}
            onAbrirDestino={(destino) =>
              onNavigateModule(destino.moduleId, destino.destino)
            }
            onPerguntarIA={(consulta) => {
              try {
                window.localStorage.setItem(ASSISTANT_PREFILL_KEY, consulta);
              } catch {
                // sem localStorage, abre o Assistente mesmo assim
              }
              onNavigateModule('assistente-investigacao');
            }}
            renderRespostaPergunta={(pergunta, responderAgora, aoResponder) => (
              <Suspense
                fallback={
                  <p className="text-sm text-[var(--dalet-ink-muted)]" role="status">
                    Preparando a resposta…
                  </p>
                }
              >
                <RespostaPerguntaBusca
                  pergunta={pergunta}
                  responderAgora={responderAgora}
                  aoResponder={aoResponder}
                  onAbrirVersiculo={(bookId, chapter, verse) =>
                    onNavigateModule(
                      'leitura-biblica',
                      abrirVersiculo(bookId, chapter, verse),
                    )
                  }
                  onAbrirStrong={(code) =>
                    onNavigateModule('dicionario-strong', abrirStrong(code))
                  }
                  onContinuarNoAssistente={(consulta) => {
                    try {
                      window.localStorage.setItem(ASSISTANT_PREFILL_KEY, consulta);
                    } catch {
                      // sem localStorage, abre o Assistente mesmo assim
                    }
                    onNavigateModule('assistente-investigacao');
                  }}
                />
              </Suspense>
            )}
            onVerTodosEspecializado={(chip, consulta) => {
              if (chip === 'biblia') {
                onNavigateModule('pesquisa-avancada', abrirBusca(consulta));
              } else if (chip === 'original') {
                onNavigateModule('dicionario-strong', abrirBusca(consulta));
              }
            }}
          />
        </Suspense>
      </header>

      {buscando ? null : activeTab === 'para-voce' ? (
        <section className="min-w-0 space-y-7">
          {simples ? (
            <BannerRevista
              imagem={IMG_ADAO_NOE}
              imagemAlt="Adão, Eva e as primeiras gerações em pintura clássica"
              selo="Continue lendo"
              titulo={continueReference}
              rotuloAcessivel={`Continuar lendo ${continueReference} no Leitor`}
              onAbrir={() => onNavigateModule('leitura-biblica')}
            />
          ) : (
            <BannerRevista
              imagem={IMG_PATRIARCAS}
              imagemAlt="Os patriarcas em pintura clássica"
              selo="Comece por aqui"
              titulo="Os patriarcas: de Abraão a José"
              rotuloAcessivel="Abrir as Genealogias: os patriarcas, de Abraão a José"
              onAbrir={() => onNavigateModule('genealogias-biblicas')}
            />
          )}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {!simples && (
              <button
                type="button"
                onClick={() => onNavigateModule('leitura-biblica')}
                className="col-span-2 flex min-h-[190px] min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-left shadow-sm transition-transform active:scale-[0.99] sm:col-span-1 lg:col-span-2"
              >
                <img
                  src={IMG_NOE_ABRAAO}
                  alt="De Noé a Abraão em pintura clássica"
                  width={1024}
                  height={640}
                  loading="lazy"
                  decoding="async"
                  className="h-28 w-full object-cover sm:h-32"
                />
                <span className="flex min-w-0 flex-1 flex-col p-5">
                  <span className="flex items-center justify-between gap-2 text-[10px] font-bold tracking-[0.16em] uppercase text-[var(--dalet-gold-700)]">
                    Continue lendo
                    <BookOpen className="h-5 w-5 text-[var(--dalet-olive-900)]" />
                  </span>
                  <span className="mt-3 block break-words font-dalet-display text-4xl font-semibold leading-tight text-[var(--dalet-olive-950)]">
                    {continueReference}
                  </span>
                  <span className="mt-2 text-sm text-[var(--dalet-ink-muted)]">
                    {readerPosition.translationId} · última posição salva
                    neste aparelho
                  </span>
                  <span className="mt-auto pt-5 text-xs font-semibold text-[var(--dalet-olive-900)]">
                    Abrir no Leitor →
                  </span>
                </span>
              </button>
            )}

            {!simples && featuredWords.slice(0, 6).map((word, index) => (
              <OriginalWordCard
                key={word.code}
                word={word}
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
                Autores em domínio público, com crédito e resumo editorial.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <ClassicContentCard
                item={classicOfDay}
                onOpen={setSelectedClassic}
              />
            </div>
          </div>

          {!simples && wordsLoading && (
            <p className="text-sm text-[var(--dalet-ink-muted)]" role="status">
              Carregando palavras do original…
            </p>
          )}
          {!simples && wordsError && (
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
                {simples ? 'Para ler e anotar' : 'Ferramentas do Dalet'}
              </h2>
              <p className="text-sm text-[var(--dalet-ink-muted)]">
                {simples
                  ? 'O essencial para o dia a dia. As ferramentas de estudo ficam no Modo Estudo.'
                  : 'Só módulos que já funcionam com as bases atuais.'}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {shortcutsDoModo.map((shortcut) => (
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
                'O dicionário Strong não devolveu cartões nesta consulta.'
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
            onClick={() => onNavigateModule('biblioteca-biblica', abrirLeitura('classicos'))}
            className="block w-full cursor-pointer rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 text-left shadow-sm"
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
                description="Anotações suas identificadas como esboço, sermão, pregação ou mensagem aparecem aqui. Você pode criar e organizar os seus em Anotações."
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
              {simples
                ? ' Abaixo também ficam suas anotações.'
                : ' Abaixo também ficam suas anotações e as ferramentas Dalet.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigateModule('biblioteca-biblica', abrirLeitura('classicos'))}
            className="block w-full cursor-pointer rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 text-left shadow-sm"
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
              {simples ? 'Para ler e anotar' : 'Ferramentas de estudo disponíveis'}
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {shortcutsDoModo.filter((shortcut) =>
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

          <div className="flex min-w-0 gap-3 rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5">
            <Compass className="mt-0.5 h-6 w-6 shrink-0 text-[var(--dalet-gold-700)]" />
            <div className="min-w-0">
              <h3 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
                O acervo continua crescendo
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
                Aulas, perguntas e raio-X chegam em breve. Os
                estudos clássicos acima já estão disponíveis, sempre com
                autor, crédito e indicação de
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
