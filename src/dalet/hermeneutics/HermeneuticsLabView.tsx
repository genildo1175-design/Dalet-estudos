import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from 'react';
import {
  BookCheck,
  BookOpen,
  Check,
  Compass,
  Copy,
  Download,
  GitBranch,
  HelpCircle,
  Loader2,
  Plus,
  Scale,
  Trash2,
} from 'lucide-react';
import { HermeneuticsGeminiPanel } from './HermeneuticsGeminiPanel';
import type {
  EpistemicTier,
  HermeneuticsBookOption,
  HermeneuticsConclusionsNotes,
  HermeneuticsDataProvider,
  HermeneuticsGeminiAssistResult,
  HermeneuticsGeminiEpistemicSuggestion,
  HermeneuticsHostBridge,
  HermeneuticsPassageDossier,
  HermeneuticsPossibilityItem,
  LiteraryDeviceType,
} from './contracts';

export interface HermeneuticsLabViewProps {
  books: HermeneuticsBookOption[];
  provider: HermeneuticsDataProvider;
  hostBridge: HermeneuticsHostBridge;
  initialBookId?: string;
  initialChapter?: number;
  initialVerse?: number;
}

const EMPTY_NOTES: HermeneuticsConclusionsNotes = {
  immediateContextNotes: '',
  literaryDevicesNotes: '',
  testamentRelationsNotes: '',
  synthesisAffirms: '',
  synthesisInferred: '',
  synthesisTheological: '',
  synthesisControversial: '',
  finalConclusion: '',
  updatedAt: '',
};

const EPISTEMIC_TIER_META: Array<{
  id: EpistemicTier;
  label: string;
  shortLabel: string;
  criterion: string;
}> = [
  {
    id: 'text_affirms',
    label: 'O que o texto afirma',
    shortLabel: 'Texto afirma',
    criterion: 'Proposições explícitas, vocabulário direto e dados verificáveis na perícope.',
  },
  {
    id: 'can_be_inferred',
    label: 'O que pode ser inferido',
    shortLabel: 'Pode ser inferido',
    criterion: 'Implicações lógicas, contextuais ou estruturais coerentes com o texto.',
  },
  {
    id: 'theological_interpretation',
    label: 'O que é interpretação teológica',
    shortLabel: 'Interpretação teológica',
    criterion: 'Leituras sistemáticas, tipológicas ou confessionais construídas no conjunto canônico.',
  },
  {
    id: 'remains_controversial',
    label: 'O que permanece controverso',
    shortLabel: 'Permanece controverso',
    criterion: 'Pontos abertos com divergência legítima entre traduções, manuscritos ou escolas.',
  },
];

const DEVICE_LABELS: Record<LiteraryDeviceType, string> = {
  linguagem_figurada: 'Linguagem figurada',
  metafora: 'Metáfora',
  parabola: 'Parábola',
  simbolismo: 'Simbolismo',
  tipologia: 'Tipologia bíblica',
  profecia: 'Profecia',
};

const ORIGIN_LABELS: Record<HermeneuticsPossibilityItem['origin'], string> = {
  specimen: 'Dossiê demonstrativo',
  researcher: 'Registro do pesquisador',
  ai_suggested: 'Organizado com IA (verificar)',
};

function TierIcon({ tier }: { tier: EpistemicTier }) {
  switch (tier) {
    case 'text_affirms':
      return <BookCheck className="h-3.5 w-3.5 text-[var(--dalet-olive)]" strokeWidth={1.75} />;
    case 'can_be_inferred':
      return <GitBranch className="h-3.5 w-3.5 text-[var(--dalet-gold)]" strokeWidth={1.75} />;
    case 'theological_interpretation':
      return <Scale className="h-3.5 w-3.5 text-[var(--dalet-text)]" strokeWidth={1.75} />;
    case 'remains_controversial':
      return <HelpCircle className="h-3.5 w-3.5 text-[var(--dalet-danger)]" strokeWidth={1.75} />;
  }
}

function readStoredNotes(
  bookId: string,
  chapter: number,
  verse: number,
): HermeneuticsConclusionsNotes {
  try {
    const raw = window.localStorage.getItem(
      `dalet_hermeneutics_notes:${bookId}:${chapter}:${verse}`,
    );
    if (!raw) return EMPTY_NOTES;
    return {
      ...EMPTY_NOTES,
      ...(JSON.parse(raw) as Partial<HermeneuticsConclusionsNotes>),
    };
  } catch {
    return EMPTY_NOTES;
  }
}

function saveStoredNotes(
  bookId: string,
  chapter: number,
  verse: number,
  notes: HermeneuticsConclusionsNotes,
): void {
  try {
    window.localStorage.setItem(
      `dalet_hermeneutics_notes:${bookId}:${chapter}:${verse}`,
      JSON.stringify(notes),
    );
  } catch {
    // Silencioso caso storage esteja bloqueado
  }
}

function readCustomPossibilities(
  bookId: string,
  chapter: number,
  verse: number,
): HermeneuticsPossibilityItem[] | null {
  try {
    const raw = window.localStorage.getItem(
      `dalet_hermeneutics_board:${bookId}:${chapter}:${verse}`,
    );
    if (!raw) return null;
    return JSON.parse(raw) as HermeneuticsPossibilityItem[];
  } catch {
    return null;
  }
}

function saveCustomPossibilities(
  bookId: string,
  chapter: number,
  verse: number,
  items: HermeneuticsPossibilityItem[],
): void {
  try {
    window.localStorage.setItem(
      `dalet_hermeneutics_board:${bookId}:${chapter}:${verse}`,
      JSON.stringify(items),
    );
  } catch {
    // Silencioso
  }
}

function buildHermeneuticsExportMarkdown(
  dossier: HermeneuticsPassageDossier,
  possibilities: HermeneuticsPossibilityItem[],
  notes: HermeneuticsConclusionsNotes,
): string {
  const lines: string[] = [
    `# Investigação Hermenêutica — ${dossier.reference}`,
    '',
    `Gênero literário: ${dossier.contextLayers.literaryGenre}`,
    '',
    '## Texto Selecionado',
    dossier.passageText,
    '',
    '## 1. Camadas de Contexto & Gênero',
    `- **Contexto Imediato**: ${dossier.contextLayers.immediateContext}`,
    `- **Contexto Histórico**: ${dossier.contextLayers.historicalContext}`,
    `- **Contexto Cultural**: ${dossier.contextLayers.culturalContext}`,
    `- **Contexto Literário**: ${dossier.contextLayers.literaryContext}`,
    `- **Diretrizes do Gênero**: ${dossier.contextLayers.genrePrinciples}`,
    notes.immediateContextNotes ? `\n**Notas do pesquisador**: ${notes.immediateContextNotes}` : '',
    '',
  ];

  if (dossier.literaryDevices.length > 0) {
    lines.push('## 2. Linguagem Figurada, Metáforas, Parábolas, Simbolismos, Tipologia & Profecia');
    dossier.literaryDevices.forEach((d) => {
      lines.push(
        `- **[${DEVICE_LABELS[d.deviceType]}] ${d.termOrMotif}**: ${d.hermeneuticFunction} (Cautela: ${d.caution})`,
      );
    });
    if (notes.literaryDevicesNotes) {
      lines.push('', `**Notas do pesquisador**: ${notes.literaryDevicesNotes}`);
    }
    lines.push('');
  }

  if (dossier.testamentRelations.length > 0) {
    lines.push('## 3. Relações entre Antigo e Novo Testamento');
    dossier.testamentRelations.forEach((r) => {
      lines.push(
        `- **${r.targetBookName} ${r.targetChapter}:${r.targetVerse}** (${r.directionLabel} · ${r.relationCategory}): ${r.continuityNote} | ${r.fulfillmentOrContrastNote}`,
      );
    });
    if (notes.testamentRelationsNotes) {
      lines.push('', `**Notas do pesquisador**: ${notes.testamentRelationsNotes}`);
    }
    lines.push('');
  }

  if (dossier.historicalInterpretations.length > 0) {
    lines.push('## 4. Comparação de Interpretações Históricas');
    dossier.historicalInterpretations.forEach((h) => {
      lines.push(
        `- **${h.eraLabel} (${h.periodRange})** — ${h.representativeSource}: ${h.summary} [${h.methodologicalBasis}]`,
      );
    });
    lines.push('');
  }

  if (dossier.interpretiveSchools.length > 0) {
    lines.push('## 5. Escolas Interpretativas Identificadas');
    dossier.interpretiveSchools.forEach((s) => {
      lines.push(
        `- **${s.schoolName}**: ${s.applicationToPassage} (Princípio: ${s.corePrinciple} | Limites: ${s.strengthsAndLimits})`,
      );
    });
    lines.push('');
  }

  lines.push('## 6. Distinção Epistêmica das Possibilidades Interpretativas');
  EPISTEMIC_TIER_META.forEach((tierMeta) => {
    lines.push(`### ${tierMeta.label}`);
    const matching = possibilities.filter((p) => p.epistemicTier === tierMeta.id);
    if (matching.length === 0) {
      lines.push('_Nenhum item classificado neste nível._');
    } else {
      matching.forEach((p) => {
        lines.push(
          `- **${p.title}** (${ORIGIN_LABELS[p.origin]}): ${p.description} — _Base: ${p.textualBasis}_`,
        );
      });
    }
    lines.push('');
  });

  lines.push(
    '## 7. Registro de Conclusões do Pesquisador',
    notes.synthesisAffirms ? `- **O que o texto afirma**: ${notes.synthesisAffirms}` : '',
    notes.synthesisInferred ? `- **O que pode ser inferido**: ${notes.synthesisInferred}` : '',
    notes.synthesisTheological
      ? `- **Interpretação teológica**: ${notes.synthesisTheological}`
      : '',
    notes.synthesisControversial
      ? `- **O que permanece controverso**: ${notes.synthesisControversial}`
      : '',
    '',
    '### Conclusão Final',
    notes.finalConclusion || '_Sem conclusão registrada._',
    '',
  );

  return lines.filter((line) => line !== undefined).join('\n');
}

export function HermeneuticsLabView({
  books,
  provider,
  hostBridge,
  initialBookId = 'psa',
  initialChapter = 23,
  initialVerse = 1,
}: HermeneuticsLabViewProps) {
  const [selectedBookId, setSelectedBookId] = useState(initialBookId);
  const [chapterInput, setChapterInput] = useState(initialChapter);
  const [verseInput, setVerseInput] = useState(initialVerse);

  const [isLoadingDossier, setIsLoadingDossier] = useState(false);
  const [dossier, setDossier] = useState<HermeneuticsPassageDossier | null>(null);

  const [possibilities, setPossibilities] = useState<HermeneuticsPossibilityItem[]>([]);
  const [tierFilter, setTierFilter] = useState<EpistemicTier | 'all'>('all');
  const [deviceFilter, setDeviceFilter] = useState<LiteraryDeviceType | 'all'>('all');
  const [traditionTab, setTraditionTab] = useState<'schools' | 'historical'>('schools');

  // Formulário para nova possibilidade interpretativa
  const [newTitle, setNewTitle] = useState('');
  const [newTier, setNewTier] = useState<EpistemicTier>('can_be_inferred');
  const [newDescription, setNewDescription] = useState('');
  const [newBasis, setNewBasis] = useState('');

  const [notes, setNotes] = useState<HermeneuticsConclusionsNotes>(() =>
    readStoredNotes(initialBookId, initialChapter, initialVerse),
  );

  const [geminiResult, setGeminiResult] =
    useState<HermeneuticsGeminiAssistResult | null>(null);
  const [isLoadingGemini, setIsLoadingGemini] = useState(false);
  const [geminiError, setGeminiError] = useState<string | null>(null);
  const [copiedFeedback, setCopiedFeedback] = useState(false);

  const currentBook = useMemo(
    () => books.find((b) => b.id === selectedBookId) ?? books[0],
    [books, selectedBookId],
  );

  const loadPassage = useCallback(
    async (bookId: string, chapter: number, verse: number) => {
      const targetBook = books.find((b) => b.id === bookId) ?? books[0];
      if (!targetBook) return;
      const safeChapter = Math.min(Math.max(1, chapter), targetBook.chapters);
      const safeVerse = Math.max(1, verse);

      setIsLoadingDossier(true);
      setGeminiResult(null);
      setGeminiError(null);
      setTierFilter('all');
      setDeviceFilter('all');
      setSelectedBookId(targetBook.id);
      setChapterInput(safeChapter);
      setVerseInput(safeVerse);
      setNotes(readStoredNotes(targetBook.id, safeChapter, safeVerse));

      try {
        const loaded = await provider.loadPassageDossier(
          targetBook,
          safeChapter,
          safeVerse,
        );
        setDossier(loaded);

        const savedBoard = readCustomPossibilities(
          targetBook.id,
          safeChapter,
          safeVerse,
        );
        setPossibilities(savedBoard ?? loaded.initialPossibilities);
      } finally {
        setIsLoadingDossier(false);
      }
    },
    [books, provider],
  );

  useEffect(() => {
    void loadPassage(initialBookId, initialChapter, initialVerse);
  }, [initialBookId, initialChapter, initialVerse, loadPassage]);

  const handleBookChange = (nextBookId: string) => {
    const targetBook = books.find((b) => b.id === nextBookId) ?? books[0];
    setSelectedBookId(nextBookId);
    if (targetBook && chapterInput > targetBook.chapters) {
      setChapterInput(1);
    }
  };

  const handlePassageSubmit = (event: FormEvent) => {
    event.preventDefault();
    void loadPassage(selectedBookId, chapterInput, verseInput);
  };

  const persistPossibilities = (nextList: HermeneuticsPossibilityItem[]) => {
    setPossibilities(nextList);
    if (dossier) {
      saveCustomPossibilities(
        dossier.bookId,
        dossier.chapter,
        dossier.verse,
        nextList,
      );
    }
  };

  const handleAddPossibility = (event: FormEvent) => {
    event.preventDefault();
    const title = newTitle.trim();
    const description = newDescription.trim();
    if (!title || !description) return;

    const item: HermeneuticsPossibilityItem = {
      id: `res-${Date.now()}`,
      title,
      description,
      epistemicTier: newTier,
      textualBasis: newBasis.trim() || 'Anotado pelo pesquisador para verificação.',
      origin: 'researcher',
    };

    persistPossibilities([item, ...possibilities]);
    setNewTitle('');
    setNewDescription('');
    setNewBasis('');
  };

  const handleChangeTier = (id: string, nextTier: EpistemicTier) => {
    const updated = possibilities.map((item) =>
      item.id === id ? { ...item, epistemicTier: nextTier } : item,
    );
    persistPossibilities(updated);
  };

  const handleRemovePossibility = (id: string) => {
    persistPossibilities(possibilities.filter((item) => item.id !== id));
  };

  const handleAddSuggestionToBoard = (
    suggestion: HermeneuticsGeminiEpistemicSuggestion,
  ) => {
    const validTiers: EpistemicTier[] = [
      'text_affirms',
      'can_be_inferred',
      'theological_interpretation',
      'remains_controversial',
    ];
    const safeTier: EpistemicTier = validTiers.includes(suggestion.tier)
      ? suggestion.tier
      : 'remains_controversial';

    const newItem: HermeneuticsPossibilityItem = {
      id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: suggestion.statement,
      description: suggestion.whyThisTier,
      epistemicTier: safeTier,
      textualBasis: suggestion.textualGrounding,
      origin: 'ai_suggested',
    };

    persistPossibilities([newItem, ...possibilities]);
  };

  const updateNoteField = (
    field: keyof Omit<HermeneuticsConclusionsNotes, 'updatedAt'>,
    value: string,
  ) => {
    if (!dossier) return;
    const nextNotes: HermeneuticsConclusionsNotes = {
      ...notes,
      [field]: value,
      updatedAt: new Date().toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setNotes(nextNotes);
    saveStoredNotes(dossier.bookId, dossier.chapter, dossier.verse, nextNotes);
  };

  const handleRequestGemini = async (focus: string) => {
    if (!dossier) return;
    setIsLoadingGemini(true);
    setGeminiError(null);

    try {
      const result = await provider.requestGeminiAssist({
        dossier,
        possibilities,
        notes,
        focus,
      });
      setGeminiResult(result);
    } catch (err) {
      setGeminiError(
        err instanceof Error
          ? err.message
          : 'Não foi possível concluir a solicitação ao Gemini.',
      );
    } finally {
      setIsLoadingGemini(false);
    }
  };

  const handleDownloadMarkdown = () => {
    if (!dossier) return;
    const md = buildHermeneuticsExportMarkdown(dossier, possibilities, notes);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hermeneutica-${dossier.bookId}-${dossier.chapter}-${dossier.verse}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopyStudy = async () => {
    if (!dossier) return;
    const md = buildHermeneuticsExportMarkdown(dossier, possibilities, notes);
    try {
      await navigator.clipboard.writeText(md);
      setCopiedFeedback(true);
      window.setTimeout(() => setCopiedFeedback(false), 2200);
    } catch {
      // Silencioso
    }
  };

  const filteredDevices = useMemo(() => {
    if (!dossier) return [];
    if (deviceFilter === 'all') return dossier.literaryDevices;
    return dossier.literaryDevices.filter((d) => d.deviceType === deviceFilter);
  }, [deviceFilter, dossier]);

  const filteredPossibilities = useMemo(() => {
    if (tierFilter === 'all') return possibilities;
    return possibilities.filter((p) => p.epistemicTier === tierFilter);
  }, [possibilities, tierFilter]);

  return (
    <div className="space-y-6">
      {/* Cabeçalho e seletor de passagem */}
      <section className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--dalet-border)] pb-4">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-gold)]">
              Pesquisa · Micronúcleo Independente
            </p>
            <h2 className="dalet-serif mt-1 text-2xl font-semibold text-[var(--dalet-text)]">
              Laboratório de Hermenêutica
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--dalet-text-muted)]">
              Área de investigação interpretativa estruturada para examinar
              contextos, gênero literário, linguagem figurada, relações AT/NT,
              escolas históricas e distinguir o que o texto afirma, o que pode ser
              inferido, o que é teologia e o que permanece controverso.
            </p>
          </div>

          {dossier && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => hostBridge.openExegesisModule(dossier.reference)}
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--dalet-text)] hover:border-[var(--dalet-olive)] hover:text-[var(--dalet-olive)]"
              >
                <Compass className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Abrir Exegese</span>
              </button>

              <button
                type="button"
                onClick={() => void handleCopyStudy()}
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--dalet-text)] hover:border-[var(--dalet-border-strong)]"
              >
                {copiedFeedback ? (
                  <Check className="h-3.5 w-3.5 text-[var(--dalet-olive)]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
                <span>{copiedFeedback ? 'Copiado' : 'Copiar síntese'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadMarkdown}
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--dalet-olive)] bg-[var(--dalet-olive)] px-3.5 py-1.5 text-xs font-medium text-[var(--dalet-on-olive)] hover:bg-[var(--dalet-olive-deep)]"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Exportar (.md)</span>
              </button>
            </div>
          )}
        </div>

        <form
          onSubmit={handlePassageSubmit}
          className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end"
        >
          <div className="sm:col-span-5">
            <label
              htmlFor="hermeneutics-book-select"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
            >
              Livro bíblico (66 livros)
            </label>
            <select
              id="hermeneutics-book-select"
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
              htmlFor="hermeneutics-chapter-input"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
            >
              Capítulo (1–{currentBook?.chapters ?? 1})
            </label>
            <input
              id="hermeneutics-chapter-input"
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
              htmlFor="hermeneutics-verse-input"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
            >
              Versículo
            </label>
            <input
              id="hermeneutics-verse-input"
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

          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={isLoadingDossier}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border border-[var(--dalet-olive)] bg-[var(--dalet-olive)] px-4 text-xs font-medium text-[var(--dalet-on-olive)] hover:bg-[var(--dalet-olive-deep)] disabled:opacity-50"
            >
              {isLoadingDossier ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Scale className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              <span>Investigar Passagem</span>
            </button>
          </div>
        </form>

        {/* Dossiês demonstrativos para diferentes gêneros hermenêuticos */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--dalet-border)] pt-3.5 text-xs">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]">
            Estudos de caso por gênero:
          </span>
          {(
            [
              { bookId: 'psa', chapter: 23, verse: 1, label: 'Salmos 23:1 (Poesia · Metáfora)' },
              { bookId: 'luk', chapter: 15, verse: 11, label: 'Lucas 15:11 (Parábola)' },
              { bookId: 'isa', chapter: 7, verse: 14, label: 'Isaías 7:14 (Profecia · Tipologia)' },
              { bookId: 'rev', chapter: 1, verse: 12, label: 'Apocalipse 1:12 (Apocalíptica · Símbolos)' },
            ] as const
          ).map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() =>
                void loadPassage(sample.bookId, sample.chapter, sample.verse)
              }
              className="rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--dalet-olive)] hover:border-[var(--dalet-olive)]"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </section>

      {isLoadingDossier && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] py-12">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--dalet-olive)]" />
          <p className="mt-3 text-sm text-[var(--dalet-text-muted)]">
            Preparando investigação hermenêutica...
          </p>
        </div>
      )}

      {!isLoadingDossier && dossier && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="space-y-6 xl:col-span-8">
            {/* 01. Contexto Imediato, Histórico, Cultural, Literário e Gêneros */}
            <section className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--dalet-border)] pb-3">
                <div>
                  <span className="font-mono text-xs font-semibold text-[var(--dalet-gold)]">
                    01. Contextos & Gênero Literário
                  </span>
                  <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                    {dossier.reference} · {dossier.contextLayers.literaryGenre}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    hostBridge.openVerseInReader({
                      bookId: dossier.bookId,
                      bookName: dossier.bookName,
                      chapter: dossier.chapter,
                      verse: dossier.verse,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-md border border-[var(--dalet-olive)] px-3 py-1.5 text-xs font-medium text-[var(--dalet-olive)] hover:bg-[var(--dalet-olive)] hover:text-[var(--dalet-on-olive)]"
                >
                  <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Abrir no Leitor</span>
                </button>
              </div>

              <p className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-4 text-sm leading-relaxed text-[var(--dalet-text)]">
                {dossier.passageText}
              </p>
              <p className="text-xs text-[var(--dalet-text-subtle)]">
                {dossier.textNotice}
              </p>

              <dl className="divide-y divide-[var(--dalet-border)] text-xs">
                <div className="py-3 first:pt-0">
                  <dt className="font-semibold uppercase tracking-[0.06em] text-[var(--dalet-olive)]">
                    Análise do Contexto Imediato
                  </dt>
                  <dd className="mt-1 leading-relaxed text-[var(--dalet-text)]">
                    {dossier.contextLayers.immediateContext}
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="font-semibold uppercase tracking-[0.06em] text-[var(--dalet-olive)]">
                    Contexto Histórico
                  </dt>
                  <dd className="mt-1 leading-relaxed text-[var(--dalet-text)]">
                    {dossier.contextLayers.historicalContext}
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="font-semibold uppercase tracking-[0.06em] text-[var(--dalet-olive)]">
                    Contexto Cultural
                  </dt>
                  <dd className="mt-1 leading-relaxed text-[var(--dalet-text)]">
                    {dossier.contextLayers.culturalContext}
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="font-semibold uppercase tracking-[0.06em] text-[var(--dalet-olive)]">
                    Contexto Literário
                  </dt>
                  <dd className="mt-1 leading-relaxed text-[var(--dalet-text)]">
                    {dossier.contextLayers.literaryContext}
                  </dd>
                </div>
                <div className="pt-3">
                  <dt className="font-semibold uppercase tracking-[0.06em] text-[var(--dalet-olive)]">
                    Regras do Gênero Literário
                  </dt>
                  <dd className="mt-1 leading-relaxed text-[var(--dalet-text-muted)]">
                    {dossier.contextLayers.genrePrinciples}
                  </dd>
                </div>
              </dl>

              <ResearcherConclusionInput
                id="herm-context-notes"
                label="Observações do pesquisador sobre contexto e gênero"
                value={notes.immediateContextNotes}
                onChange={(val) => updateNoteField('immediateContextNotes', val)}
              />
            </section>

            {/* 02. Linguagem Figurada, Metáforas, Parábolas, Simbolismos, Tipologia e Profecias */}
            <section className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--dalet-border)] pb-3">
                <div>
                  <span className="font-mono text-xs font-semibold text-[var(--dalet-gold)]">
                    02. Recursos Expressivos & Proféticos
                  </span>
                  <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                    Linguagem Figurada, Metáforas, Parábolas, Simbolismos, Tipologia & Profecias
                  </h3>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setDeviceFilter('all')}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                    deviceFilter === 'all'
                      ? 'border-[var(--dalet-olive)] bg-[var(--dalet-olive)] text-[var(--dalet-on-olive)]'
                      : 'border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] text-[var(--dalet-text-muted)] hover:border-[var(--dalet-olive)]'
                  }`}
                >
                  Todos ({dossier.literaryDevices.length})
                </button>
                {(Object.keys(DEVICE_LABELS) as LiteraryDeviceType[]).map(
                  (devKey) => {
                    const count = dossier.literaryDevices.filter(
                      (d) => d.deviceType === devKey,
                    ).length;
                    return (
                      <button
                        key={devKey}
                        type="button"
                        onClick={() => setDeviceFilter(devKey)}
                        className={`rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                          deviceFilter === devKey
                            ? 'border-[var(--dalet-olive)] bg-[var(--dalet-olive)] text-[var(--dalet-on-olive)]'
                            : 'border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] text-[var(--dalet-text-muted)] hover:border-[var(--dalet-olive)]'
                        }`}
                      >
                        {DEVICE_LABELS[devKey]} ({count})
                      </button>
                    );
                  },
                )}
              </div>

              {filteredDevices.length === 0 ? (
                <p className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-4 text-xs text-[var(--dalet-text-muted)]">
                  Nenhum elemento pré-catalogado nesta categoria para esta passagem.
                  Registre abaixo ocorrências de linguagem figurada, metáfora, parábola,
                  simbolismo, tipologia ou profecia identificadas na leitura.
                </p>
              ) : (
                <ul className="divide-y divide-[var(--dalet-border)]">
                  {filteredDevices.map((dev) => (
                    <li
                      key={dev.id}
                      className="py-3.5 first:pt-0 last:pb-0 text-xs space-y-1.5"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-sm font-semibold text-[var(--dalet-text)]">
                          {dev.termOrMotif}
                        </p>
                        <span className="font-mono text-[11px] font-medium text-[var(--dalet-gold)]">
                          {DEVICE_LABELS[dev.deviceType]}
                        </span>
                      </div>
                      <p className="text-[var(--dalet-text-muted)]">
                        <strong className="text-[var(--dalet-text)]">Sentido literal base:</strong>{' '}
                        {dev.literalSense}
                      </p>
                      <p className="text-[var(--dalet-text)]">
                        <strong>Função hermenêutica:</strong> {dev.hermeneuticFunction}
                      </p>
                      <p className="text-[11px] text-[var(--dalet-text-subtle)]">
                        <strong>Cautela interpretativa:</strong> {dev.caution}
                      </p>
                    </li>
                  ))}
                </ul>
              )}

              <ResearcherConclusionInput
                id="herm-devices-notes"
                label="Notas sobre metáforas, parábolas, símbolos, tipologia ou cumprimento profético"
                value={notes.literaryDevicesNotes}
                onChange={(val) => updateNoteField('literaryDevicesNotes', val)}
              />
            </section>

            {/* 03. Relações entre Antigo e Novo Testamento */}
            <section className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 space-y-4">
              <div className="border-b border-[var(--dalet-border)] pb-3">
                <span className="font-mono text-xs font-semibold text-[var(--dalet-gold)]">
                  03. Relações Intertestamentárias
                </span>
                <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                  Relações entre Antigo e Novo Testamento
                </h3>
              </div>

              {dossier.testamentRelations.length === 0 ? (
                <p className="text-xs text-[var(--dalet-text-muted)]">
                  Nenhuma conexão AT/NT pré-carregada para esta referência fora da
                  base conectada. Mapeie citações, alusões ou padrões tipológicos no campo abaixo.
                </p>
              ) : (
                <ul className="divide-y divide-[var(--dalet-border)]">
                  {dossier.testamentRelations.map((rel) => (
                    <li
                      key={rel.id}
                      className="flex flex-col gap-2 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
                    >
                      <div className="space-y-1 text-xs">
                        <p className="text-sm font-semibold text-[var(--dalet-text)]">
                          {rel.targetBookName} {rel.targetChapter}:{rel.targetVerse}{' '}
                          <span className="text-xs font-normal text-[var(--dalet-gold)]">
                            · {rel.directionLabel} · {rel.relationCategory}
                          </span>
                        </p>
                        <p className="text-[var(--dalet-text)]">
                          <strong>Continuidade:</strong> {rel.continuityNote}
                        </p>
                        <p className="text-[var(--dalet-text-muted)]">
                          <strong>Desdobramento / contraste:</strong>{' '}
                          {rel.fulfillmentOrContrastNote}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          hostBridge.openVerseInReader({
                            bookId: rel.targetBookId,
                            bookName: rel.targetBookName,
                            chapter: rel.targetChapter,
                            verse: rel.targetVerse,
                          })
                        }
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[var(--dalet-olive)] px-3 py-1 text-xs font-medium text-[var(--dalet-olive)] hover:bg-[var(--dalet-olive)] hover:text-[var(--dalet-on-olive)]"
                      >
                        <BookOpen className="h-3 w-3" />
                        <span>Ler passagem</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <ResearcherConclusionInput
                id="herm-testament-notes"
                label="Notas sobre citações, alusões e unidade AT/NT"
                value={notes.testamentRelationsNotes}
                onChange={(val) => updateNoteField('testamentRelationsNotes', val)}
              />
            </section>

            {/* 04. Comparação de Interpretações Históricas & Escolas Interpretativas */}
            <section className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--dalet-border)] pb-3">
                <div>
                  <span className="font-mono text-xs font-semibold text-[var(--dalet-gold)]">
                    04. História da Interpretação & Escolas
                  </span>
                  <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                    Comparação Histórica e Escolas Interpretativas
                  </h3>
                </div>

                <div className="flex items-center gap-1 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-1">
                  <button
                    type="button"
                    onClick={() => setTraditionTab('schools')}
                    className={`rounded px-3 py-1 text-xs font-medium whitespace-nowrap ${
                      traditionTab === 'schools'
                        ? 'bg-[var(--dalet-surface)] text-[var(--dalet-olive)] shadow-xs'
                        : 'text-[var(--dalet-text-muted)] hover:text-[var(--dalet-text)]'
                    }`}
                  >
                    Escolas Interpretativas ({dossier.interpretiveSchools.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTraditionTab('historical')}
                    className={`rounded px-3 py-1 text-xs font-medium whitespace-nowrap ${
                      traditionTab === 'historical'
                        ? 'bg-[var(--dalet-surface)] text-[var(--dalet-olive)] shadow-xs'
                        : 'text-[var(--dalet-text-muted)] hover:text-[var(--dalet-text)]'
                    }`}
                  >
                    Interpretações Históricas ({dossier.historicalInterpretations.length})
                  </button>
                </div>
              </div>

              {traditionTab === 'schools' ? (
                dossier.interpretiveSchools.length === 0 ? (
                  <p className="text-xs text-[var(--dalet-text-muted)]">
                    Nenhuma escola comparada automaticamente para esta passagem sem base conectada.
                  </p>
                ) : (
                  <ul className="divide-y divide-[var(--dalet-border)]">
                    {dossier.interpretiveSchools.map((school) => (
                      <li
                        key={school.id}
                        className="py-3.5 first:pt-0 last:pb-0 text-xs space-y-1.5"
                      >
                        <p className="text-sm font-semibold text-[var(--dalet-olive)]">
                          {school.schoolName}
                        </p>
                        <p className="text-[var(--dalet-text-muted)]">
                          <strong className="text-[var(--dalet-text)]">Princípio central:</strong>{' '}
                          {school.corePrinciple}
                        </p>
                        <p className="text-[var(--dalet-text)]">
                          <strong>Aplicação à passagem:</strong> {school.applicationToPassage}
                        </p>
                        <p className="text-[11px] text-[var(--dalet-text-subtle)]">
                          <strong>Alcance e limites:</strong> {school.strengthsAndLimits}
                        </p>
                      </li>
                    ))}
                  </ul>
                )
              ) : dossier.historicalInterpretations.length === 0 ? (
                <p className="text-xs text-[var(--dalet-text-muted)]">
                  Nenhuma recepção histórica registrada automaticamente para esta referência sem base conectada.
                </p>
              ) : (
                <ul className="divide-y divide-[var(--dalet-border)]">
                  {dossier.historicalInterpretations.map((hist) => (
                    <li
                      key={hist.id}
                      className="py-3.5 first:pt-0 last:pb-0 text-xs space-y-1.5"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-sm font-semibold text-[var(--dalet-text)]">
                          {hist.eraLabel}
                        </p>
                        <span className="font-mono text-[11px] text-[var(--dalet-gold)] tabular-nums">
                          {hist.periodRange}
                        </span>
                      </div>
                      <p className="text-[11px] font-medium text-[var(--dalet-olive)]">
                        Fontes: {hist.representativeSource} · Critério: {hist.methodologicalBasis}
                      </p>
                      <p className="leading-relaxed text-[var(--dalet-text-muted)]">
                        {hist.summary}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* 05. Área de Investigação & Matriz de Distinção Epistêmica (4 Níveis) */}
            <section className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 space-y-5">
              <div className="border-b border-[var(--dalet-border)] pb-3">
                <span className="font-mono text-xs font-semibold text-[var(--dalet-gold)]">
                  05. Área de Investigação · Distinção Epistêmica
                </span>
                <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                  Organização de Possibilidades Interpretativas
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--dalet-text-muted)]">
                  Classifique cada leitura para separar rigorosamente o enunciado textual
                  explícito das inferências, interpretações teológicas e controvérsias em aberto.
                </p>
              </div>

              {/* Guia rápido dos 4 níveis */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {EPISTEMIC_TIER_META.map((tier) => (
                  <div
                    key={tier.id}
                    className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-3 text-xs"
                  >
                    <div className="flex items-center gap-1.5 font-semibold text-[var(--dalet-text)]">
                      <TierIcon tier={tier.id} />
                      <span>{tier.label}</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[var(--dalet-text-muted)]">
                      {tier.criterion}
                    </p>
                  </div>
                ))}
              </div>

              {/* Formulário para registrar nova possibilidade */}
              <form
                onSubmit={handleAddPossibility}
                className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-4 space-y-3"
              >
                <p className="text-xs font-semibold text-[var(--dalet-olive)]">
                  Adicionar nova possibilidade interpretativa à matriz
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-7">
                    <label
                      htmlFor="new-pos-title"
                      className="mb-1 block text-[11px] font-medium text-[var(--dalet-text-subtle)]"
                    >
                      Proposição ou hipótese interpretativa
                    </label>
                    <input
                      id="new-pos-title"
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Ex.: O termo assume sentido coletivo e cúltico"
                      className="h-9 w-full rounded border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-3 text-xs text-[var(--dalet-text)] focus:border-[var(--dalet-olive)] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <label
                      htmlFor="new-pos-tier"
                      className="mb-1 block text-[11px] font-medium text-[var(--dalet-text-subtle)]"
                    >
                      Estatuto epistêmico
                    </label>
                    <select
                      id="new-pos-tier"
                      value={newTier}
                      onChange={(e) => setNewTier(e.target.value as EpistemicTier)}
                      className="h-9 w-full rounded border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-2.5 text-xs text-[var(--dalet-text)] focus:border-[var(--dalet-olive)] focus:outline-none"
                    >
                      {EPISTEMIC_TIER_META.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="new-pos-desc"
                      className="mb-1 block text-[11px] font-medium text-[var(--dalet-text-subtle)]"
                    >
                      Argumentação / explicação
                    </label>
                    <textarea
                      id="new-pos-desc"
                      rows={2}
                      value={newDescription}
                      onChange={(e) => setNewDescription(e.target.value)}
                      placeholder="Descreva os fundamentos e o alcance dessa possibilidade..."
                      className="w-full rounded border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] p-2.5 text-xs text-[var(--dalet-text)] focus:border-[var(--dalet-olive)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="new-pos-basis"
                      className="mb-1 block text-[11px] font-medium text-[var(--dalet-text-subtle)]"
                    >
                      Evidência textual / fonte
                    </label>
                    <textarea
                      id="new-pos-basis"
                      rows={2}
                      value={newBasis}
                      onChange={(e) => setNewBasis(e.target.value)}
                      placeholder="Ex.: Vocabulário do verso, paralelo em..."
                      className="w-full rounded border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] p-2.5 text-xs text-[var(--dalet-text)] focus:border-[var(--dalet-olive)] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!newTitle.trim() || !newDescription.trim()}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[var(--dalet-olive)] bg-[var(--dalet-olive)] px-3.5 py-1.5 text-xs font-medium text-[var(--dalet-on-olive)] hover:bg-[var(--dalet-olive-deep)] disabled:opacity-45"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Registrar Possibilidade</span>
                  </button>
                </div>
              </form>

              {/* Filtros da matriz */}
              <div className="flex flex-wrap gap-1.5 border-t border-[var(--dalet-border)] pt-4">
                <button
                  type="button"
                  onClick={() => setTierFilter('all')}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap tabular-nums ${
                    tierFilter === 'all'
                      ? 'border-[var(--dalet-olive)] bg-[var(--dalet-olive)] text-[var(--dalet-on-olive)]'
                      : 'border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] text-[var(--dalet-text-muted)] hover:border-[var(--dalet-olive)]'
                  }`}
                >
                  Todos os níveis ({possibilities.length})
                </button>
                {EPISTEMIC_TIER_META.map((tier) => {
                  const count = possibilities.filter(
                    (p) => p.epistemicTier === tier.id,
                  ).length;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setTierFilter(tier.id)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap tabular-nums ${
                        tierFilter === tier.id
                          ? 'border-[var(--dalet-olive)] bg-[var(--dalet-olive)] text-[var(--dalet-on-olive)]'
                          : 'border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] text-[var(--dalet-text-muted)] hover:border-[var(--dalet-olive)]'
                      }`}
                    >
                      <span>
                        {tier.shortLabel} ({count})
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Lista das possibilidades classificadas */}
              {filteredPossibilities.length === 0 ? (
                <p className="py-4 text-center text-xs text-[var(--dalet-text-muted)]">
                  Nenhuma possibilidade classificada neste nível no momento.
                </p>
              ) : (
                <ul className="divide-y divide-[var(--dalet-border)]">
                  {filteredPossibilities.map((item) => {
                    const tierInfo = EPISTEMIC_TIER_META.find(
                      (t) => t.id === item.epistemicTier,
                    );
                    return (
                      <li
                        key={item.id}
                        className="py-4 first:pt-0 last:pb-0 space-y-2 text-xs"
                      >
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-[11px]">
                              <span className="inline-flex items-center gap-1 font-semibold text-[var(--dalet-text)]">
                                <TierIcon tier={item.epistemicTier} />
                                <span>{tierInfo?.label}</span>
                              </span>
                              <span aria-hidden="true" className="text-[var(--dalet-text-subtle)]">
                                ·
                              </span>
                              <span className="text-[var(--dalet-text-subtle)]">
                                {ORIGIN_LABELS[item.origin]}
                              </span>
                            </div>
                            <h4 className="text-sm font-semibold text-[var(--dalet-text)]">
                              {item.title}
                            </h4>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <label
                              htmlFor={`reclassify-${item.id}`}
                              className="sr-only"
                            >
                              Reclassificar nível epistêmico
                            </label>
                            <select
                              id={`reclassify-${item.id}`}
                              value={item.epistemicTier}
                              onChange={(e) =>
                                handleChangeTier(
                                  item.id,
                                  e.target.value as EpistemicTier,
                                )
                              }
                              className="h-8 rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2 text-[11px] text-[var(--dalet-text)] focus:border-[var(--dalet-olive)] focus:outline-none"
                            >
                              {EPISTEMIC_TIER_META.map((t) => (
                                <option key={t.id} value={t.id}>
                                  {t.shortLabel}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              aria-label={`Remover ${item.title}`}
                              onClick={() => handleRemovePossibility(item.id)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded border border-[var(--dalet-border)] text-[var(--dalet-text-subtle)] hover:border-[var(--dalet-danger)] hover:text-[var(--dalet-danger)]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <p className="leading-relaxed text-[var(--dalet-text-muted)]">
                          {item.description}
                        </p>
                        <p className="text-[11px] text-[var(--dalet-text-subtle)]">
                          <strong>Base / evidência:</strong> {item.textualBasis}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            {/* 06. Registro de Conclusões */}
            <section className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 space-y-4">
              <div className="border-b border-[var(--dalet-border)] pb-3">
                <span className="font-mono text-xs font-semibold text-[var(--dalet-gold)]">
                  06. Registro de Conclusões
                </span>
                <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                  Síntese Hermenêutica em Quatro Níveis
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <ResearcherConclusionInput
                  id="conc-affirms"
                  label="1. O que o texto afirma diretamente"
                  value={notes.synthesisAffirms}
                  onChange={(val) => updateNoteField('synthesisAffirms', val)}
                  noTopBorder
                />
                <ResearcherConclusionInput
                  id="conc-inferred"
                  label="2. O que pode ser inferido com segurança"
                  value={notes.synthesisInferred}
                  onChange={(val) => updateNoteField('synthesisInferred', val)}
                  noTopBorder
                />
                <ResearcherConclusionInput
                  id="conc-theological"
                  label="3. Interpretação teológica fundamentada"
                  value={notes.synthesisTheological}
                  onChange={(val) => updateNoteField('synthesisTheological', val)}
                  noTopBorder
                />
                <ResearcherConclusionInput
                  id="conc-controversial"
                  label="4. Pontos que permanecem controversos"
                  value={notes.synthesisControversial}
                  onChange={(val) => updateNoteField('synthesisControversial', val)}
                  noTopBorder
                />
              </div>

              <ResearcherConclusionInput
                id="conc-final"
                label="Conclusão final da investigação hermenêutica"
                value={notes.finalConclusion}
                onChange={(val) => updateNoteField('finalConclusion', val)}
              />

              {notes.updatedAt && (
                <p className="text-[11px] text-[var(--dalet-text-subtle)]">
                  Conclusões e matriz salvas localmente às {notes.updatedAt}.
                </p>
              )}
            </section>
          </div>

          {/* Assistência Gemini à direita */}
          <div className="xl:col-span-4">
            <div className="xl:sticky xl:top-6">
              <HermeneuticsGeminiPanel
                dossier={dossier}
                assistResult={geminiResult}
                isLoading={isLoadingGemini}
                errorMessage={geminiError}
                onRequestAssist={(focus) => void handleRequestGemini(focus)}
                onAddSuggestionToBoard={handleAddSuggestionToBoard}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ResearcherConclusionInput({
  id,
  label,
  value,
  onChange,
  noTopBorder = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
  noTopBorder?: boolean;
}) {
  return (
    <div className={noTopBorder ? '' : 'border-t border-[var(--dalet-border)] pt-4'}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
      >
        {label}
      </label>
      <textarea
        id={id}
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Registre suas notas (salvas automaticamente por passagem)..."
        className="w-full rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-3 text-xs leading-relaxed text-[var(--dalet-text)] placeholder:text-[var(--dalet-text-subtle)] focus:border-[var(--dalet-olive)] focus:outline-none"
      />
    </div>
  );
}
