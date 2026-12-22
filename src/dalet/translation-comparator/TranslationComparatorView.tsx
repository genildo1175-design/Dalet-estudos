import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import {
  BookMarked,
  BookOpen,
  Check,
  Columns2,
  Copy,
  Download,
  Eye,
  Languages,
  List,
  Loader2,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import {
  booleanValue,
  oneOf,
  usePersistedState,
} from '../core/usePersistedState';
import type {
  ComparatorBookOption,
  ComparatorViewMode,
  TranslationComparatorHostBridge,
  TranslationComparatorProvider,
  TranslationComparisonSlice,
  TranslationEditionInfo,
} from './contracts';
import { SumarioRevista } from '../ui/SumarioRevista';

export interface TranslationComparatorViewProps {
  books: ComparatorBookOption[];
  provider: TranslationComparatorProvider;
  hostBridge: TranslationComparatorHostBridge;
  initialBookId?: string;
  initialChapter?: number;
  initialVerse?: number;
}

const VIEW_MODES: Array<{ id: ComparatorViewMode; label: string }> = [
  { id: 'lado_a_lado', label: 'Lado a lado' },
  { id: 'por_versiculo', label: 'Por versículo' },
  { id: 'diferencas', label: 'Diferenças & Vocabulário' },
  { id: 'interlinear', label: 'Visualização interlinear' },
];

function normalizeToken(word: string): string {
  return word
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[.,;:!?()"'[\]«»—]/g, '');
}

/**
 * Destaca discretamente palavras divergentes em relação a uma versão de referência
 * e expressões/palavras específicas pesquisadas pelo usuário.
 */
function renderHighlightedText(
  text: string,
  referenceWordSet: Set<string> | null,
  highlightDiffs: boolean,
  focusTerm: string,
): ReactNode {
  const focusLower = focusTerm.trim().toLowerCase();

  // Caso exista expressão multi-palavra buscada pelo usuário, destaca primeiro ocorrências da expressão
  if (focusLower && focusLower.includes(' ')) {
    const idx = text.toLowerCase().indexOf(focusLower);
    if (idx >= 0) {
      const before = text.slice(0, idx);
      const match = text.slice(idx, idx + focusLower.length);
      const after = text.slice(idx + focusLower.length);
      return (
        <>
          {before}
          <mark className="rounded-xs bg-[var(--dalet-gold-100)] px-1 text-[var(--dalet-text)]">
            {match}
          </mark>
          {after}
        </>
      );
    }
  }

  const parts = text.split(/(\s+)/);
  return parts.map((part, idx) => {
    if (/^\s+$/.test(part)) return part;
    const norm = normalizeToken(part);
    const isFocusMatch =
      Boolean(focusLower) &&
      !focusLower.includes(' ') &&
      norm.includes(normalizeToken(focusLower));

    const isDiffWord =
      highlightDiffs &&
      referenceWordSet !== null &&
      norm.length > 2 &&
      !referenceWordSet.has(norm);

    if (isFocusMatch) {
      return (
        <mark
          key={`${idx}-${part}`}
          className="rounded-xs bg-[var(--dalet-gold-100)] px-0.5 font-semibold text-[var(--dalet-text)]"
        >
          {part}
        </mark>
      );
    }

    if (isDiffWord) {
      return (
        <span
          key={`${idx}-${part}`}
          className="underline decoration-[var(--dalet-gold)]/75 decoration-1 underline-offset-4"
        >
          {part}
        </span>
      );
    }

    return part;
  });
}

function buildExportMarkdown(
  slice: TranslationComparisonSlice,
  focusTerm: string,
): string {
  const lines: string[] = [
    `# Comparação de Traduções — ${slice.reference}`,
    '',
    `Idioma original: ${slice.originalLanguage === 'hebraico' ? 'Hebraico Bíblico' : 'Grego Koiné'}`,
    focusTerm.trim() ? `Palavra / expressão comparada: "${focusTerm.trim()}"` : '',
    '',
    '## Versículo Principal',
  ];

  slice.mainSegments.forEach((seg) => {
    lines.push(
      `- **${seg.translationName} (${seg.translationCode})** [${seg.licenseLabel}]: ${
        seg.text ?? `_${seg.unavailableReason}_`
      }`,
    );
  });

  if (slice.previousVerse || slice.nextVerse) {
    lines.push('', '## Contexto Adjacente');
    if (slice.previousVerse) {
      lines.push(`### ${slice.previousVerse.reference} (Anterior)`);
      slice.previousVerse.segments.forEach((seg) => {
        lines.push(`- **${seg.translationCode}**: ${seg.text ?? seg.unavailableReason}`);
      });
    }
    if (slice.nextVerse) {
      lines.push(`### ${slice.nextVerse.reference} (Posterior)`);
      slice.nextVerse.segments.forEach((seg) => {
        lines.push(`- **${seg.translationCode}**: ${seg.text ?? seg.unavailableReason}`);
      });
    }
  }

  if (slice.vocabularyDifferences.length > 0) {
    lines.push('', '## Diferenças de Vocabulário');
    slice.vocabularyDifferences.forEach((diff) => {
      const variants = Object.entries(diff.variantsByTranslation)
        .map(([k, v]) => `${k}: "${v}"`)
        .join(' | ');
      lines.push(
        `- **${diff.originalTermOrConcept}** ${diff.strongCode ? `(${diff.strongCode})` : ''}: ${variants} — _${diff.linguisticReason}_`,
      );
    });
  }

  if (slice.alignedTokens.length > 0) {
    lines.push('', '## Alinhamento Interlinear com o Texto Original');
    slice.alignedTokens.forEach((tok) => {
      const renderings = Object.entries(tok.renderingsByTranslation)
        .map(([k, v]) => `${k}="${v}"`)
        .join(', ');
      lines.push(
        `- ${tok.originalForm} (${tok.transliteration} · ${tok.strongCode}) [${tok.lexicalGloss}] → ${renderings}`,
      );
    });
  }

  lines.push('');
  return lines.filter((line) => line !== undefined).join('\n');
}

export function TranslationComparatorView({
  books,
  provider,
  hostBridge,
  initialBookId = 'jhn',
  initialChapter = 1,
  initialVerse = 1,
}: TranslationComparatorViewProps) {
  const editions = useMemo<TranslationEditionInfo[]>(
    () => provider.getAvailableTranslations(),
    [provider],
  );

  const [selectedBookId, setSelectedBookId] = useState(initialBookId);
  const [chapterInput, setChapterInput] = useState(initialChapter);
  const [verseInput, setVerseInput] = useState(initialVerse);
  // Vista, destaque e tradução base lembrados neste aparelho.
  const [viewMode, setViewMode] = usePersistedState<ComparatorViewMode>(
    'dalet-comparador-vista-v1',
    'lado_a_lado',
    oneOf(VIEW_MODES.map((item) => item.id)),
  );
  const [highlightDiffs, setHighlightDiffs] = usePersistedState(
    'dalet-comparador-destacar-diferencas-v1',
    true,
    booleanValue,
  );
  const [baseTranslationId, setBaseTranslationId] = usePersistedState(
    'dalet-comparador-traducao-base-v1',
    'almeida-dp',
    oneOf(editions.map((item) => item.id)),
  );
  // A base lembrada precisa estar entre as traduções da tela ao
  // reabrir, senão o seletor de base ficaria sem a opção escolhida.
  const [initialTranslationIds] = useState<string[]>(() => {
    const padrao = ['almeida-dp', 'literal-orig', 'equivalencia-demo'];
    return padrao.includes(baseTranslationId)
      ? padrao
      : [...padrao, baseTranslationId];
  });
  const [selectedTranslationIds, setSelectedTranslationIds] =
    useState<string[]>(initialTranslationIds);
  const [includeContext, setIncludeContext] = useState(false);
  const [focusTerm, setFocusTerm] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [slice, setSlice] = useState<TranslationComparisonSlice | null>(null);
  const [copiedFeedback, setCopiedFeedback] = useState(false);

  const currentBook = useMemo(
    () => books.find((b) => b.id === selectedBookId) ?? books[0],
    [books, selectedBookId],
  );

  const loadSlice = useCallback(
    async (
      nextBookId: string,
      nextChapter: number,
      nextVerse: number,
      nextTranslationIds: string[],
      nextIncludeContext: boolean,
    ) => {
      const targetBook = books.find((b) => b.id === nextBookId) ?? books[0];
      if (!targetBook || nextTranslationIds.length === 0) return;

      const safeChapter = Math.min(Math.max(1, nextChapter), targetBook.chapters);
      const safeVerse = Math.max(1, nextVerse);

      setIsLoading(true);
      setSelectedBookId(targetBook.id);
      setChapterInput(safeChapter);
      setVerseInput(safeVerse);

      try {
        const loaded = await provider.fetchComparisonSlice(targetBook, {
          bookId: targetBook.id,
          chapter: safeChapter,
          verse: safeVerse,
          translationIds: nextTranslationIds,
          includeContext: nextIncludeContext,
        });
        setSlice(loaded);
      } finally {
        setIsLoading(false);
      }
    },
    [books, provider],
  );

  useEffect(() => {
    void loadSlice(
      initialBookId,
      initialChapter,
      initialVerse,
      initialTranslationIds,
      false,
    );
  }, [
    initialBookId,
    initialChapter,
    initialVerse,
    initialTranslationIds,
    loadSlice,
  ]);

  const handlePassageSubmit = (event: FormEvent) => {
    event.preventDefault();
    void loadSlice(
      selectedBookId,
      chapterInput,
      verseInput,
      selectedTranslationIds,
      includeContext,
    );
  };

  const handleToggleTranslation = (id: string) => {
    const exists = selectedTranslationIds.includes(id);
    if (exists && selectedTranslationIds.length === 1) return; // Mantém ao menos 1 versão
    const nextIds = exists
      ? selectedTranslationIds.filter((item) => item !== id)
      : [...selectedTranslationIds, id];
    setSelectedTranslationIds(nextIds);
    if (!nextIds.includes(baseTranslationId)) {
      setBaseTranslationId(nextIds[0]);
    }
    void loadSlice(
      selectedBookId,
      chapterInput,
      verseInput,
      nextIds,
      includeContext,
    );
  };

  const handleToggleContext = () => {
    const nextCtx = !includeContext;
    setIncludeContext(nextCtx);
    void loadSlice(
      selectedBookId,
      chapterInput,
      verseInput,
      selectedTranslationIds,
      nextCtx,
    );
  };

  const handleBookChange = (nextBookId: string) => {
    const target = books.find((b) => b.id === nextBookId) ?? books[0];
    setSelectedBookId(nextBookId);
    if (target && chapterInput > target.chapters) {
      setChapterInput(1);
    }
  };

  const referenceWordSet = useMemo(() => {
    if (!slice) return null;
    const baseSeg =
      slice.mainSegments.find((s) => s.translationId === baseTranslationId && s.text) ??
      slice.mainSegments.find((s) => s.text);
    if (!baseSeg?.text) return null;

    const words = baseSeg.text
      .split(/\s+/)
      .map(normalizeToken)
      .filter((w) => w.length > 0);
    return new Set(words);
  }, [baseTranslationId, slice]);

  const handleCopyReference = async () => {
    if (!slice) return;
    const lines = [
      slice.reference,
      ...slice.mainSegments.map(
        (seg) =>
          `${seg.translationCode}: ${seg.text ?? `[${seg.unavailableReason}]`}`,
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedFeedback(true);
      window.setTimeout(() => setCopiedFeedback(false), 2200);
    } catch {
      // Silencioso
    }
  };

  const handleExportMarkdown = () => {
    if (!slice) return;
    const md = buildExportMarkdown(slice, focusTerm);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `comparacao-${slice.bookId}-${slice.chapter}-${slice.verse}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6 min-w-0 overflow-x-hidden pb-8">
      {/* Padrão revista Genealogias (22 dez 2026): barra de
          sumário escura, manchete DALET | página e o assunto. */}
      <SumarioRevista
        rotulo="DALET | COMPARADOR DE TRADUÇÕES"
        titulo="DALET | COMPARADOR DE TRADUÇÕES"
        chamada="Confronto paralelo com leitura confortável, destaque discreto de divergências vocabulares, comparação de palavras ou expressões, alinhamento original e acesso direto ao Dicionário Strong."
        itens={[
          { id: 'comparador-passagem', rotulo: 'Passagem e traduções' },
          { id: 'comparador-modos', rotulo: 'Modos de comparação' },
          { id: 'comparador-comparacao', rotulo: 'Comparação' },
        ]}
      />

      {/* Painel de controle superior */}
      <section id="comparador-passagem" className="scroll-mt-24 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-6 space-y-5">
        {slice && (
        <div className="flex flex-wrap items-start justify-end gap-4 border-b border-[var(--dalet-border)] pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  hostBridge.openVerseInReader({
                    bookId: slice.bookId,
                    bookName: slice.bookName,
                    chapter: slice.chapter,
                    verse: slice.verse,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--dalet-text)] hover:border-[var(--dalet-olive)] hover:text-[var(--dalet-olive)]"
              >
                <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Abrir no Leitor</span>
              </button>

              <button
                type="button"
                onClick={() => void handleCopyReference()}
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--dalet-text)] hover:border-[var(--dalet-olive)]"
              >
                {copiedFeedback ? (
                  <Check className="h-3.5 w-3.5 text-[var(--dalet-olive)]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
                <span>{copiedFeedback ? 'Copiado' : 'Copiar referência'}</span>
              </button>

              <button
                type="button"
                onClick={handleExportMarkdown}
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--dalet-olive)] bg-[var(--dalet-olive)] px-3.5 py-1.5 text-xs font-medium text-[var(--dalet-on-olive)] hover:bg-[var(--dalet-olive-deep)]"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Exportar (.md)</span>
              </button>
            </div>
        </div>
        )}

        {/* Seleção de Livro, Capítulo e Versículo + Palavra/Expressão */}
        <form
          onSubmit={handlePassageSubmit}
          className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end"
        >
          <div className="sm:col-span-4">
            <label
              htmlFor="comp-book-select"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
            >
              Livro bíblico (66 livros)
            </label>
            <select
              id="comp-book-select"
              value={selectedBookId}
              onChange={(e) => handleBookChange(e.target.value)}
              className="h-10 w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-3 text-xs text-[var(--dalet-text)] focus:border-[var(--dalet-olive)] focus:outline-none"
            >
              {books.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.order}. {b.name} ({b.testament})
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="comp-chapter-input"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
            >
              Capítulo (1–{currentBook?.chapters ?? 1})
            </label>
            <input
              id="comp-chapter-input"
              type="number"
              min={1}
              max={currentBook?.chapters ?? 150}
              value={chapterInput}
              onChange={(e) =>
                setChapterInput(
                  Math.max(1, Number.parseInt(e.target.value, 10) || 1),
                )
              }
              className="h-10 w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-3 text-xs tabular-nums text-[var(--dalet-text)] focus:border-[var(--dalet-olive)] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="comp-verse-input"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
            >
              Versículo
            </label>
            <input
              id="comp-verse-input"
              type="number"
              min={1}
              max={176}
              value={verseInput}
              onChange={(e) =>
                setVerseInput(
                  Math.max(1, Number.parseInt(e.target.value, 10) || 1),
                )
              }
              className="h-10 w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-3 text-xs tabular-nums text-[var(--dalet-text)] focus:border-[var(--dalet-olive)] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="comp-focus-term"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
            >
              Palavra / expressão
            </label>
            <input
              id="comp-focus-term"
              type="text"
              value={focusTerm}
              onChange={(e) => setFocusTerm(e.target.value)}
              placeholder="Ex.: Verbo, no princípio..."
              className="h-10 w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-3 text-xs text-[var(--dalet-text)] placeholder:text-[var(--dalet-text-subtle)] focus:border-[var(--dalet-olive)] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border border-[var(--dalet-olive)] bg-[var(--dalet-olive)] px-4 text-xs font-medium text-[var(--dalet-on-olive)] hover:bg-[var(--dalet-olive-deep)] disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              <span>Comparar</span>
            </button>
          </div>
        </form>

        {/* Seleção múltipla de traduções (carrega somente as marcadas) */}
        <div className="space-y-2 border-t border-[var(--dalet-border)] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]">
              Traduções selecionadas (carregamento seletivo)
            </span>
            <span className="text-[11px] text-[var(--dalet-text-muted)]">
              Edições protegidas só são exibidas com licença
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {editions.map((ed) => {
              const active = selectedTranslationIds.includes(ed.id);
              return (
                <button
                  key={ed.id}
                  type="button"
                  onClick={() => handleToggleTranslation(ed.id)}
                  className={`flex flex-col items-start rounded-md border p-2.5 text-left transition-colors ${
                    active
                      ? 'border-[var(--dalet-olive)] bg-[var(--dalet-surface-subtle)]'
                      : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] hover:border-[var(--dalet-border-strong)]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-[var(--dalet-olive)]">
                      {ed.code}
                    </span>
                    <span className="text-[10px] text-[var(--dalet-gold)]">
                      {active ? 'Selecionada' : 'Incluir'}
                    </span>
                  </div>
                  <span className="mt-1 line-clamp-1 text-xs font-medium text-[var(--dalet-text)]">
                    {ed.name}
                  </span>
                  <span className="mt-0.5 text-[10px] text-[var(--dalet-text-subtle)]">
                    {ed.licenseLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Barra de alternância dos 4 modos + opções de contexto/diferenças + amostras */}
        <div id="comparador-modos" className="scroll-mt-24 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--dalet-border)] pt-4">
          <div className="flex flex-wrap gap-1.5">
            {VIEW_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setViewMode(m.id)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  viewMode === m.id
                    ? 'border-[var(--dalet-olive)] bg-[var(--dalet-olive)] text-[var(--dalet-on-olive)]'
                    : 'border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] text-[var(--dalet-text-muted)] hover:border-[var(--dalet-olive)] hover:text-[var(--dalet-text)]'
                }`}
              >
                {m.id === 'lado_a_lado' && <Columns2 className="h-3.5 w-3.5" />}
                {m.id === 'por_versiculo' && <List className="h-3.5 w-3.5" />}
                {m.id === 'diferencas' && <SlidersHorizontal className="h-3.5 w-3.5" />}
                {m.id === 'interlinear' && <Languages className="h-3.5 w-3.5" />}
                <span>{m.label}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[var(--dalet-text)]">
              <input
                type="checkbox"
                checked={highlightDiffs}
                onChange={(e) => setHighlightDiffs(e.target.checked)}
                className="h-3.5 w-3.5 accent-[var(--dalet-olive)]"
              />
              <span>Destacar diferenças</span>
            </label>

            <button
              type="button"
              onClick={handleToggleContext}
              className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-medium ${
                includeContext
                  ? 'border-[var(--dalet-gold)] bg-[var(--dalet-surface-subtle)] text-[var(--dalet-olive)]'
                  : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-text-muted)] hover:border-[var(--dalet-olive)]'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>
                {includeContext ? 'Ocultar contexto (v-1 / v+1)' : 'Consultar contexto (v-1 / v+1)'}
              </span>
            </button>
          </div>
        </div>

        {/* Atalhos demonstrativos */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--dalet-border)] pt-3 text-xs">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]">
            Trechos com alinhamento original:
          </span>
          {(
            [
              { bookId: 'jhn', chapter: 1, verse: 1, label: 'João 1:1' },
              { bookId: 'gen', chapter: 1, verse: 1, label: 'Gênesis 1:1' },
              { bookId: 'psa', chapter: 23, verse: 1, label: 'Salmos 23:1' },
              { bookId: 'rom', chapter: 5, verse: 1, label: 'Romanos 5:1' },
            ] as const
          ).map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() =>
                void loadSlice(
                  sample.bookId,
                  sample.chapter,
                  sample.verse,
                  selectedTranslationIds,
                  includeContext,
                )
              }
              className="rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--dalet-olive)] hover:border-[var(--dalet-olive)]"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </section>

      {isLoading && (
        <div id="comparador-comparacao" className="scroll-mt-24 flex flex-col items-center justify-center rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] py-12">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--dalet-olive)]" />
          <p className="mt-3 text-sm text-[var(--dalet-text-muted)]">
            Carregando somente o trecho e traduções selecionados...
          </p>
        </div>
      )}

      {!isLoading && slice && (
        <div id="comparador-comparacao" className="scroll-mt-24 space-y-6">
          {/* Barra de informação da consulta atual */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-5 py-3 text-xs">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="dalet-serif text-lg font-semibold text-[var(--dalet-text)]">
                {slice.reference}
              </span>
              <span aria-hidden="true" className="text-[var(--dalet-text-subtle)]">
                ·
              </span>
              <span className="text-[var(--dalet-text-muted)]">
                {slice.notice}
              </span>
            </div>
            <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums text-[var(--dalet-text-subtle)]">
              <span>{slice.mainSegments.length} versão(ões)</span>
              {slice.fromCache && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Cache local</span>
                </>
              )}
            </div>
          </div>

          {/* MODO 1: VISUALIZAÇÃO LADO A LADO */}
          {viewMode === 'lado_a_lado' && (
            <section className="space-y-4">
              {includeContext && slice.previousVerse && (
                <div className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-5 space-y-3">
                  <p className="font-mono text-xs font-semibold text-[var(--dalet-text-subtle)] tabular-nums">
                    Contexto anterior · {slice.previousVerse.reference}
                  </p>
                  <div
                    className="grid gap-4"
                    style={{
                      gridTemplateColumns: `repeat(${Math.min(
                        slice.previousVerse.segments.length,
                        3,
                      )}, minmax(0, 1fr))`,
                    }}
                  >
                    {slice.previousVerse.segments.map((seg) => (
                      <div key={`prev-${seg.translationId}`} className="text-xs">
                        <p className="font-mono text-[11px] font-semibold text-[var(--dalet-olive)]">
                          {seg.translationCode}
                        </p>
                        <p className="mt-1 leading-relaxed text-[var(--dalet-text-muted)]">
                          {seg.text ?? seg.unavailableReason}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div
                className="grid gap-4"
                style={{
                  gridTemplateColumns: `repeat(${Math.min(
                    Math.max(1, slice.mainSegments.length),
                    3,
                  )}, minmax(0, 1fr))`,
                }}
              >
                {slice.mainSegments.map((seg) => (
                  <article
                    key={seg.translationId}
                    className="flex flex-col justify-between rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-2 border-b border-[var(--dalet-border)] pb-3">
                        <div>
                          <span className="font-mono text-xs font-semibold text-[var(--dalet-gold)]">
                            {seg.translationCode}
                          </span>
                          <h3 className="dalet-serif text-lg font-semibold text-[var(--dalet-text)]">
                            {seg.translationName}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => setBaseTranslationId(seg.translationId)}
                          className={`text-[11px] font-medium ${
                            baseTranslationId === seg.translationId
                              ? 'text-[var(--dalet-olive)] underline'
                              : 'text-[var(--dalet-text-subtle)] hover:text-[var(--dalet-olive)]'
                          }`}
                        >
                          {baseTranslationId === seg.translationId
                            ? 'Referência base'
                            : 'Definir base'}
                        </button>
                      </div>

                      {seg.text ? (
                        <p className="mt-4 text-base leading-[1.75] text-[var(--dalet-text)]">
                          <span className="mr-2 font-mono text-xs font-semibold text-[var(--dalet-gold)] tabular-nums">
                            {slice.verse}
                          </span>
                          {renderHighlightedText(
                            seg.text,
                            seg.translationId === baseTranslationId
                              ? null
                              : referenceWordSet,
                            highlightDiffs,
                            focusTerm,
                          )}
                        </p>
                      ) : (
                        <p className="mt-4 rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-3.5 text-xs leading-relaxed text-[var(--dalet-text-muted)]">
                          {seg.unavailableReason}
                        </p>
                      )}
                    </div>

                    <p className="mt-5 border-t border-[var(--dalet-border)] pt-2.5 text-[11px] text-[var(--dalet-text-subtle)]">
                      Licença: {seg.licenseLabel}
                    </p>
                  </article>
                ))}
              </div>

              {includeContext && slice.nextVerse && (
                <div className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-5 space-y-3">
                  <p className="font-mono text-xs font-semibold text-[var(--dalet-text-subtle)] tabular-nums">
                    Contexto posterior · {slice.nextVerse.reference}
                  </p>
                  <div
                    className="grid gap-4"
                    style={{
                      gridTemplateColumns: `repeat(${Math.min(
                        slice.nextVerse.segments.length,
                        3,
                      )}, minmax(0, 1fr))`,
                    }}
                  >
                    {slice.nextVerse.segments.map((seg) => (
                      <div key={`next-${seg.translationId}`} className="text-xs">
                        <p className="font-mono text-[11px] font-semibold text-[var(--dalet-olive)]">
                          {seg.translationCode}
                        </p>
                        <p className="mt-1 leading-relaxed text-[var(--dalet-text-muted)]">
                          {seg.text ?? seg.unavailableReason}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* MODO 2: VISUALIZAÇÃO POR VERSÍCULO */}
          {viewMode === 'por_versiculo' && (
            <section className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 space-y-6">
              {[
                ...(includeContext && slice.previousVerse
                  ? [{ ...slice.previousVerse, isMain: false }]
                  : []),
                {
                  verseNumber: slice.verse,
                  reference: slice.reference,
                  segments: slice.mainSegments,
                  isMain: true,
                },
                ...(includeContext && slice.nextVerse
                  ? [{ ...slice.nextVerse, isMain: false }]
                  : []),
              ].map((block) => (
                <div
                  key={`vblock-${block.verseNumber}`}
                  className="space-y-3 border-b border-[var(--dalet-border)] pb-5 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                      {block.reference}
                    </h3>
                    <span className="text-[11px] font-medium text-[var(--dalet-gold)]">
                      {block.isMain ? 'Versículo selecionado' : 'Contexto adjacente'}
                    </span>
                  </div>

                  <ul className="divide-y divide-[var(--dalet-border)]">
                    {block.segments.map((seg) => (
                      <li key={`row-${block.verseNumber}-${seg.translationId}`} className="py-3">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-[var(--dalet-olive)]">
                            {seg.translationCode} · {seg.translationName}
                          </span>
                          <span className="text-[11px] text-[var(--dalet-text-subtle)]">
                            {seg.licenseLabel}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed text-[var(--dalet-text)]">
                          {seg.text
                            ? renderHighlightedText(
                                seg.text,
                                block.isMain && seg.translationId !== baseTranslationId
                                  ? referenceWordSet
                                  : null,
                                highlightDiffs,
                                focusTerm,
                              )
                            : seg.unavailableReason}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          )}

          {/* MODO 3: VISUALIZAÇÃO DE DIFERENÇAS & VOCABULÁRIO */}
          {viewMode === 'diferencas' && (
            <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 space-y-4 lg:col-span-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--dalet-border)] pb-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--dalet-gold)]">
                      Contraste Textual
                    </p>
                    <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                      Comparação de Palavras & Expressões
                    </h3>
                  </div>

                  <select
                    aria-label="Tradução de referência para contraste"
                    value={baseTranslationId}
                    onChange={(e) => setBaseTranslationId(e.target.value)}
                    className="h-8 rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2 text-xs text-[var(--dalet-text)]"
                  >
                    {slice.selectedTranslations.map((t) => (
                      <option key={t.id} value={t.id}>
                        Base: {t.code}
                      </option>
                    ))}
                  </select>
                </div>

                <p className="text-xs text-[var(--dalet-text-muted)]">
                  Termos sublinhados em dourado diferem da tradução de referência (
                  <strong>
                    {
                      slice.selectedTranslations.find((t) => t.id === baseTranslationId)
                        ?.code
                    }
                  </strong>
                  ). Digite uma palavra ou expressão no campo superior para destacá-la
                  simultaneamente.
                </p>

                <ul className="divide-y divide-[var(--dalet-border)]">
                  {slice.mainSegments.map((seg) => (
                    <li key={`diff-seg-${seg.translationId}`} className="py-3.5">
                      <p className="font-mono text-xs font-semibold text-[var(--dalet-olive)]">
                        {seg.translationCode} · {seg.translationName}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[var(--dalet-text)]">
                        {seg.text
                          ? renderHighlightedText(
                              seg.text,
                              seg.translationId === baseTranslationId
                                ? null
                                : referenceWordSet,
                              true,
                              focusTerm,
                            )
                          : seg.unavailableReason}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 space-y-4 lg:col-span-6">
                <div className="border-b border-[var(--dalet-border)] pb-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--dalet-gold)]">
                    Divergências Lexicais
                  </p>
                  <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                    Diferenças de Vocabulário Identificadas
                  </h3>
                </div>

                {slice.vocabularyDifferences.length === 0 ? (
                  <p className="text-xs leading-relaxed text-[var(--dalet-text-muted)]">
                    Nenhuma análise lexical alinhada disponível para esta referência
                    fora dos exemplos disponíveis.
                  </p>
                ) : (
                  <ul className="divide-y divide-[var(--dalet-border)]">
                    {slice.vocabularyDifferences.map((diff) => (
                      <li key={diff.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2 text-xs">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="dalet-serif text-base font-semibold text-[var(--dalet-text)]">
                            {diff.originalTermOrConcept}
                          </span>
                          {diff.strongCode && (
                            <button
                              type="button"
                              onClick={() =>
                                hostBridge.openStrongEntry(
                                  diff.strongCode ?? '',
                                  diff.originalTermOrConcept,
                                )
                              }
                              className="inline-flex items-center gap-1 rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--dalet-olive)] hover:border-[var(--dalet-olive)]"
                            >
                              <BookMarked className="h-3 w-3" />
                              <span>{diff.strongCode}</span>
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                          {Object.entries(diff.variantsByTranslation).map(
                            ([trId, rendering]) => {
                              const ed = slice.selectedTranslations.find(
                                (t) => t.id === trId,
                              );
                              return (
                                <div
                                  key={trId}
                                  className="rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-2"
                                >
                                  <span className="font-mono text-[10px] font-semibold text-[var(--dalet-gold)]">
                                    {ed?.code ?? trId}
                                  </span>
                                  <p className="mt-0.5 font-medium text-[var(--dalet-text)]">
                                    &ldquo;{rendering}&rdquo;
                                  </p>
                                </div>
                              );
                            },
                          )}
                        </div>

                        <p className="leading-relaxed text-[var(--dalet-text-muted)]">
                          {diff.linguisticReason}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          )}

          {/* MODO 4: VISUALIZAÇÃO INTERLINEAR COMPARADA */}
          {viewMode === 'interlinear' && (
            <section className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--dalet-border)] pb-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--dalet-gold)]">
                    Texto Original ({slice.originalLanguage === 'hebraico' ? 'Hebraico Bíblico' : 'Grego Koiné'}) × Traduções
                  </p>
                  <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                    Alinhamento Interlinear & Acesso Strong
                  </h3>
                </div>
                <span className="font-mono text-xs tabular-nums text-[var(--dalet-text-subtle)]">
                  {slice.alignedTokens.length} unidade(s) alinhada(s)
                </span>
              </div>

              {slice.alignedTokens.length === 0 ? (
                <p className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-5 text-xs leading-relaxed text-[var(--dalet-text-muted)]">
                  Não há alinhamento palavra por palavra carregado para{' '}
                  <strong>{slice.reference}</strong>. Conecte os dados morfológicos no
                  ou selecione João 1:1, Gênesis 1:1, Salmos 23:1 ou Romanos
                  5:1.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[var(--dalet-border)] text-[11px] uppercase tracking-[0.06em] text-[var(--dalet-text-subtle)]">
                        <th className="py-2.5 pr-3 font-semibold">#</th>
                        <th className="py-2.5 pr-4 font-semibold">Original & Strong</th>
                        <th className="py-2.5 pr-4 font-semibold">Morfologia & Glosa</th>
                        {slice.selectedTranslations.map((tr) => (
                          <th key={`th-${tr.id}`} className="py-2.5 pr-4 font-semibold">
                            {tr.code}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--dalet-border)]">
                      {slice.alignedTokens.map((tok) => (
                        <tr key={tok.id} className="align-top">
                          <td className="py-3 pr-3 font-mono text-[11px] tabular-nums text-[var(--dalet-text-subtle)]">
                            {tok.position}
                          </td>
                          <td className="py-3 pr-4">
                            <p
                              dir={slice.originalLanguage === 'hebraico' ? 'rtl' : 'ltr'}
                              lang={slice.originalLanguage === 'hebraico' ? 'he' : 'el'}
                              className="dalet-serif text-lg font-semibold text-[var(--dalet-text)]"
                            >
                              {tok.originalForm}
                            </p>
                            <p className="text-[11px] italic text-[var(--dalet-text-muted)]">
                              {tok.transliteration}
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                hostBridge.openStrongEntry(
                                  tok.strongCode,
                                  tok.originalForm,
                                )
                              }
                              className="mt-1 inline-flex items-center gap-1 rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--dalet-olive)] hover:border-[var(--dalet-olive)]"
                            >
                              <BookMarked className="h-3 w-3" />
                              <span>{tok.strongCode}</span>
                            </button>
                          </td>
                          <td className="py-3 pr-4">
                            <p className="font-medium text-[var(--dalet-text)]">
                              {tok.lexicalGloss}
                            </p>
                            <p className="mt-0.5 font-mono text-[11px] text-[var(--dalet-text-subtle)]">
                              {tok.morphologyTag}
                            </p>
                          </td>
                          {slice.selectedTranslations.map((tr) => (
                            <td
                              key={`${tok.id}-${tr.id}`}
                              className="py-3 pr-4 text-[var(--dalet-text)]"
                            >
                              {tok.renderingsByTranslation[tr.id] ?? (
                                <span className="text-[11px] text-[var(--dalet-text-subtle)]">
                                  Requer base licenciada
                                </span>
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
