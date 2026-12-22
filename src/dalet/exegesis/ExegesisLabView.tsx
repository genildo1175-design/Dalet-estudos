import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from 'react';
import {
  BookMarked,
  BookOpen,
  Check,
  Copy,
  Download,
  GitFork,
  Loader2,
  ScrollText,
  SlidersHorizontal,
} from 'lucide-react';
import type { BibleTranslationId } from '../services/biblicalTextService';
import { normalizeCanonicalBookId } from '../services/studyContextBridge';
import { ExegesisGeminiPanel } from './ExegesisGeminiPanel';
import type {
  ExegesisBookOption,
  ExegesisDataProvider,
  ExegesisGeminiAssistResult,
  ExegesisHostBridge,
  ExegesisPassageDossier,
  ExegesisResearcherNotes,
} from './contracts';

export interface ExegesisLabViewProps {
  books: ExegesisBookOption[];
  provider: ExegesisDataProvider;
  hostBridge: ExegesisHostBridge;
  initialBookId?: string;
  initialChapter?: number;
  initialVerse?: number;
  initialTranslationId?: BibleTranslationId;
  /**
   * Workspace (Lote 2): no painel, o botão de Análise Sintática some
   * porque a Sintaxe ainda é demonstrativa e ficou fora do lote.
   * Fora do Workspace, o botão continua como sempre.
   */
  syntaxAvailable?: boolean;
  /**
   * Página cheia no padrão revista Genealogias: a manchete
   * DALET | LABORATÓRIO DE EXEGESE vem do módulo, então aqui
   * o título repetido sai e fica só o seletor de passagem com
   * copiar/exportar. No painel do Workspace (padrão), o
   * cabeçalho enxuto continua como sempre.
   */
  variante?: 'pagina' | 'painel';
}

const EMPTY_NOTES: ExegesisResearcherNotes = {
  textoBiblico: '',
  observacao: '',
  contexto: '',
  investigacaoLinguistica: '',
  interpretacao: '',
  relacoesBiblicas: '',
  conclusao: '',
  updatedAt: '',
};

function readStoredNotes(
  bookId: string,
  chapter: number,
  verse: number,
): ExegesisResearcherNotes {
  try {
    const raw = window.localStorage.getItem(
      `dalet_exegesis_notes:${bookId}:${chapter}:${verse}`,
    );
    if (!raw) return EMPTY_NOTES;
    return { ...EMPTY_NOTES, ...(JSON.parse(raw) as Partial<ExegesisResearcherNotes>) };
  } catch {
    return EMPTY_NOTES;
  }
}

function saveStoredNotes(
  bookId: string,
  chapter: number,
  verse: number,
  notes: ExegesisResearcherNotes,
): void {
  try {
    window.localStorage.setItem(
      `dalet_exegesis_notes:${bookId}:${chapter}:${verse}`,
      JSON.stringify(notes),
    );
  } catch {
    // Silencioso caso storage esteja indisponível
  }
}

function buildExportMarkdown(
  dossier: ExegesisPassageDossier,
  notes: ExegesisResearcherNotes,
  assist: ExegesisGeminiAssistResult | null,
): string {
  const lines: string[] = [
    `# Estudo Exegético — ${dossier.reference}`,
    '',
    `Idioma original: ${dossier.language === 'hebraico' ? 'Hebraico Bíblico (AT)' : 'Grego Koiné (NT)'}`,
    `Gênero literário: ${dossier.literaryGenre}`,
    '',
    '## 1. Texto Bíblico',
    dossier.passageText,
    '',
    '### Observações Textuais',
    dossier.textualObservations,
    '',
  ];

  if (dossier.translationComparisons.length > 0) {
    lines.push('### Comparação de Traduções');
    dossier.translationComparisons.forEach((tr) => {
      lines.push(`- **${tr.approachLabel}**: ${tr.rendering} (${tr.note})`);
    });
    lines.push('');
  }

  if (notes.textoBiblico.trim()) {
    lines.push('### Anotações do Pesquisador (Texto)', notes.textoBiblico.trim(), '');
  }

  lines.push(
    '## 2. Observação',
    `Diretrizes de gênero: ${dossier.genreGuidelines}`,
    notes.observacao.trim() || '_Sem anotações registradas nesta etapa._',
    '',
    '## 3. Contexto',
    `- **Contexto Literário**: ${dossier.literaryContext}`,
    `- **Contexto Histórico**: ${dossier.historicalContext}`,
    `- **Contexto Cultural**: ${dossier.culturalContext}`,
    notes.contexto.trim() ? `\n**Notas do Pesquisador**: ${notes.contexto.trim()}` : '',
    '',
    '## 4. Investigação Linguística',
    `Síntese sintática: ${dossier.syntacticOverview}`,
    '',
  );

  if (dossier.originalWords.length > 0) {
    dossier.originalWords.forEach((w) => {
      lines.push(
        `- ${w.surfaceForm} (${w.transliteration}, ${w.strongCode}) — ${w.morphologySummary} · "${w.gloss}"`,
      );
    });
    lines.push('');
  }

  if (notes.investigacaoLinguistica.trim()) {
    lines.push(
      '### Notas Linguísticas do Pesquisador',
      notes.investigacaoLinguistica.trim(),
      '',
    );
  }

  lines.push(
    '## 5. Interpretação',
    notes.interpretacao.trim() || '_Sem síntese interpretativa registrada._',
    '',
    '## 6. Relações Bíblicas',
  );

  if (dossier.crossReferences.length > 0) {
    dossier.crossReferences.forEach((cr) => {
      lines.push(
        `- **${cr.bookName} ${cr.chapter}:${cr.verse}** (${cr.relationType}): ${cr.note}`,
      );
    });
    lines.push('');
  }

  if (notes.relacoesBiblicas.trim()) {
    lines.push(notes.relacoesBiblicas.trim(), '');
  }

  lines.push(
    '## 7. Conclusão & Bibliografia',
    notes.conclusao.trim() || '_Sem conclusão registrada._',
    '',
    '### Fontes Bibliográficas',
    ...dossier.bibliographicSources.map((b) => `- [${b.category}] ${b.citation}`),
    '',
  );

  if (assist) {
    lines.push(
      '---',
      `## Anexo Metodológico — Assistência de IA (${assist.model})`,
      `_${assist.documentedBoundaryNote}_`,
      '',
      '### Perguntas Investigativas',
      ...assist.guidingQuestions.map(
        (q) => `- **[${q.category}]** ${q.question} _(${q.methodologicalPurpose})_`,
      ),
      '',
      '### Hipóteses Interpretativas (Não equivalem a dados documentados)',
      ...assist.interpretiveHypotheses.map(
        (h) =>
          `- **${h.hypothesisTitle}** — Indícios: ${h.supportingClues} | Cautela: ${h.limitsAndCautions}`,
      ),
      '',
    );
  }

  return lines.join('\n');
}

export function ExegesisLabView({
  books,
  provider,
  hostBridge,
  initialBookId = 'gen',
  initialChapter = 1,
  initialVerse = 1,
  initialTranslationId,
  syntaxAvailable = true,
  variante = 'painel',
}: ExegesisLabViewProps) {
  const normalizedInitialBookId = normalizeCanonicalBookId(initialBookId);
  const [selectedBookId, setSelectedBookId] = useState(normalizedInitialBookId);
  const [chapterInput, setChapterInput] = useState(initialChapter);
  const [verseInput, setVerseInput] = useState(initialVerse);

  const [isLoadingDossier, setIsLoadingDossier] = useState(false);
  const [dossier, setDossier] = useState<ExegesisPassageDossier | null>(null);
  const [notes, setNotes] = useState<ExegesisResearcherNotes>(() =>
    readStoredNotes(normalizedInitialBookId, initialChapter, initialVerse),
  );

  const [geminiResult, setGeminiResult] =
    useState<ExegesisGeminiAssistResult | null>(null);
  const [isLoadingGemini, setIsLoadingGemini] = useState(false);
  const [geminiError, setGeminiError] = useState<string | null>(null);
  const [copiedFeedback, setCopiedFeedback] = useState(false);

  const currentBook = useMemo(
    () => books.find((b) => b.id === selectedBookId) ?? books[0],
    [books, selectedBookId],
  );

  const loadPassage = useCallback(
    async (
      bookId: string,
      chapter: number,
      verse: number,
      translationId?: BibleTranslationId,
    ) => {
      const canonicalId = normalizeCanonicalBookId(bookId);
      const targetBook =
        books.find((b) => b.id === canonicalId || b.id === bookId) ?? books[0];
      if (!targetBook) return;
      const safeChapter = Math.min(Math.max(1, chapter), targetBook.chapters);
      const safeVerse = Math.max(1, verse);

      setIsLoadingDossier(true);
      setGeminiResult(null);
      setGeminiError(null);
      setSelectedBookId(targetBook.id);
      setChapterInput(safeChapter);
      setVerseInput(safeVerse);
      setNotes(readStoredNotes(targetBook.id, safeChapter, safeVerse));

      try {
        const loaded = await provider.loadPassageDossier(
          targetBook,
          safeChapter,
          safeVerse,
          translationId ?? initialTranslationId,
        );
        setDossier(loaded);
      } finally {
        setIsLoadingDossier(false);
      }
    },
    [books, initialTranslationId, provider],
  );

  useEffect(() => {
    void loadPassage(
      initialBookId,
      initialChapter,
      initialVerse,
      initialTranslationId,
    );
  }, [
    initialBookId,
    initialChapter,
    initialVerse,
    initialTranslationId,
    loadPassage,
  ]);

  const handleBookChange = (nextBookId: string) => {
    const canonicalId = normalizeCanonicalBookId(nextBookId);
    const targetBook =
      books.find((b) => b.id === canonicalId || b.id === nextBookId) ?? books[0];
    setSelectedBookId(targetBook?.id ?? canonicalId);
    if (targetBook && chapterInput > targetBook.chapters) {
      setChapterInput(1);
    }
  };

  const handlePassageSubmit = (event: FormEvent) => {
    event.preventDefault();
    void loadPassage(selectedBookId, chapterInput, verseInput);
  };

  const updateNoteField = (
    field: keyof Omit<ExegesisResearcherNotes, 'updatedAt'>,
    value: string,
  ) => {
    if (!dossier) return;
    const nextNotes: ExegesisResearcherNotes = {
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
        notes,
        focus,
      });
      setGeminiResult(result);
    } catch (err) {
      setGeminiError(
        err instanceof Error
          ? err.message
          : 'Não foi possível concluir a solicitação à IA.',
      );
    } finally {
      setIsLoadingGemini(false);
    }
  };

  const handleAppendQuestionToNotes = (questionLine: string) => {
    const prefix = notes.observacao.trim() ? `${notes.observacao.trim()}\n` : '';
    updateNoteField('observacao', `${prefix}• ${questionLine}`);
  };

  const handleDownloadMarkdown = () => {
    if (!dossier) return;
    const md = buildExportMarkdown(dossier, notes, geminiResult);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `exegese-${dossier.bookId}-${dossier.chapter}-${dossier.verse}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopyStudy = async () => {
    if (!dossier) return;
    const md = buildExportMarkdown(dossier, notes, geminiResult);
    try {
      await navigator.clipboard.writeText(md);
      setCopiedFeedback(true);
      window.setTimeout(() => setCopiedFeedback(false), 2200);
    } catch {
      // Fallback silencioso sem window.alert
    }
  };

  return (
    <div className="@container min-w-0 space-y-6">
      {/* Cabeçalho e seletor de passagem bíblica */}
      <section
        id="lab-exegese-passagem"
        className="scroll-mt-24 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--dalet-border)] pb-4">
          {variante === 'painel' ? (
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-gold)]">
                Pesquisa
              </p>
              <h2 className="dalet-serif mt-1 text-2xl font-semibold text-[var(--dalet-text)]">
                Laboratório de Exegese
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--dalet-text-muted)]">
                Roteiro exegético em 7 etapas integrando texto bíblico, gênero
                literário, contexto histórico-cultural, investigação linguística,
                referências cruzadas, notas do pesquisador e exportação.
              </p>
            </div>
          ) : (
            <h2 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
              Passagem e roteiro em 7 etapas
            </h2>
          )}

          {dossier && (
            <div className="flex flex-wrap items-center gap-2">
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
                <span>{copiedFeedback ? 'Copiado' : 'Copiar estudo'}</span>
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

        {/* Seleção de Livro, Capítulo e Versículo */}
        <form
          onSubmit={handlePassageSubmit}
          className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end"
        >
          <div className="sm:col-span-5">
            <label
              htmlFor="exegesis-book-select"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
            >
              Livro bíblico (66 livros)
            </label>
            <select
              id="exegesis-book-select"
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
              htmlFor="exegesis-chapter-input"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
            >
              Capítulo (1–{currentBook?.chapters ?? 1})
            </label>
            <input
              id="exegesis-chapter-input"
              type="number"
              min={1}
              max={currentBook?.chapters ?? 150}
              value={chapterInput}
              onChange={(e) =>
                setChapterInput(Math.max(1, Number.parseInt(e.target.value, 10) || 1))
              }
              className="h-10 w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-3 text-xs tabular-nums text-[var(--dalet-text)] focus:border-[var(--dalet-olive)] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="exegesis-verse-input"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
            >
              Versículo
            </label>
            <input
              id="exegesis-verse-input"
              type="number"
              min={1}
              max={176}
              value={verseInput}
              onChange={(e) =>
                setVerseInput(Math.max(1, Number.parseInt(e.target.value, 10) || 1))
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
                <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              <span>Carregar Passagem</span>
            </button>
          </div>
        </form>

        {/* Exemplos guiados com análise editorial */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--dalet-border)] pt-3.5 text-xs">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]">
            Exemplos guiados (com análise editorial):
          </span>
          {(
            [
              { bookId: 'gen', chapter: 1, verse: 1, label: 'Gênesis 1:1 (AT)' },
              { bookId: 'joa', chapter: 1, verse: 1, label: 'João 1:1 (NT)' },
              { bookId: 'efe', chapter: 2, verse: 8, label: 'Efésios 2:8 (NT)' },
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
            Carregando dossiê exegético...
          </p>
        </div>
      )}

      {!isLoadingDossier && dossier && (
        <div className="grid min-w-0 grid-cols-1 gap-6 @[900px]:grid-cols-12">
          {/* Estrutura exegética em 7 etapas */}
          <div className="min-w-0 space-y-6 @[900px]:col-span-8">
            {/* Etapa 1: Texto bíblico */}
            <section id="lab-exegese-texto" className="scroll-mt-24 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--dalet-border)] pb-3">
                <div>
                  <span className="font-mono text-xs font-semibold text-[var(--dalet-gold)]">
                    01. Texto Bíblico
                  </span>
                  <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                    {dossier.reference}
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

              {/* Comparação de traduções */}
              {dossier.translationComparisons.length > 0 && (
                <div className="border-t border-[var(--dalet-border)] pt-4 space-y-2.5">
                  <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--dalet-olive)]">
                    Comparação de Traduções
                  </h4>
                  <ul className="divide-y divide-[var(--dalet-border)] text-xs">
                    {dossier.translationComparisons.map((tr) => (
                      <li key={tr.id} className="py-2.5 first:pt-0 last:pb-0">
                        <p className="font-semibold text-[var(--dalet-text)]">
                          {tr.approachLabel}: {tr.rendering}
                        </p>
                        <p className="mt-0.5 text-[var(--dalet-text-muted)]">
                          {tr.note}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Observações textuais */}
              <div className="border-t border-[var(--dalet-border)] pt-4 text-xs">
                <h4 className="font-semibold uppercase tracking-[0.08em] text-[var(--dalet-olive)]">
                  Observações Textuais
                </h4>
                <p className="mt-1 leading-relaxed text-[var(--dalet-text-muted)]">
                  {dossier.textualObservations}
                </p>
              </div>

              <ResearcherNoteField
                id="note-texto"
                label="Anotações do pesquisador sobre o texto e variantes"
                value={notes.textoBiblico}
                onChange={(val) => updateNoteField('textoBiblico', val)}
              />
            </section>

            {/* Etapa 2: Observação e Gênero Literário */}
            <section id="lab-exegese-observacao" className="scroll-mt-24 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 space-y-4">
              <div className="border-b border-[var(--dalet-border)] pb-3">
                <span className="font-mono text-xs font-semibold text-[var(--dalet-gold)]">
                  02. Observação
                </span>
                <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                  Gênero Literário & Estrutura da Perícope
                </h3>
              </div>

              <div className="space-y-2 text-xs leading-relaxed">
                <p className="text-sm font-semibold text-[var(--dalet-olive)]">
                  Gênero identificado: {dossier.literaryGenre}
                </p>
                <p className="text-[var(--dalet-text-muted)]">
                  {dossier.genreGuidelines}
                </p>
              </div>

              <ResearcherNoteField
                id="note-observacao"
                label="Observações de leitura (repetições, contrastes, verbos e conectivos)"
                value={notes.observacao}
                onChange={(val) => updateNoteField('observacao', val)}
              />
            </section>

            {/* Etapa 3: Contexto Literário, Histórico e Cultural */}
            <section id="lab-exegese-contexto" className="scroll-mt-24 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 space-y-4">
              <div className="border-b border-[var(--dalet-border)] pb-3">
                <span className="font-mono text-xs font-semibold text-[var(--dalet-gold)]">
                  03. Contexto
                </span>
                <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                  Contexto Literário, Histórico e Cultural
                </h3>
              </div>

              <dl className="divide-y divide-[var(--dalet-border)] text-xs">
                <div className="pb-3">
                  <dt className="font-semibold uppercase tracking-[0.06em] text-[var(--dalet-olive)]">
                    Contexto Literário
                  </dt>
                  <dd className="mt-1 leading-relaxed text-[var(--dalet-text)]">
                    {dossier.literaryContext}
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="font-semibold uppercase tracking-[0.06em] text-[var(--dalet-olive)]">
                    Contexto Histórico
                  </dt>
                  <dd className="mt-1 leading-relaxed text-[var(--dalet-text)]">
                    {dossier.historicalContext}
                  </dd>
                </div>
                <div className="pt-3">
                  <dt className="font-semibold uppercase tracking-[0.06em] text-[var(--dalet-olive)]">
                    Contexto Cultural
                  </dt>
                  <dd className="mt-1 leading-relaxed text-[var(--dalet-text)]">
                    {dossier.culturalContext}
                  </dd>
                </div>
              </dl>

              <ResearcherNoteField
                id="note-contexto"
                label="Anotações do pesquisador sobre o pano de fundo"
                value={notes.contexto}
                onChange={(val) => updateNoteField('contexto', val)}
              />
            </section>

            {/* Etapa 4: Investigação Linguística */}
            <section id="lab-exegese-linguistica" className="scroll-mt-24 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--dalet-border)] pb-3">
                <div>
                  <span className="font-mono text-xs font-semibold text-[var(--dalet-gold)]">
                    04. Investigação Linguística
                  </span>
                  <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                    Palavras Originais, Strong, Morfologia & Sintaxe
                  </h3>
                </div>
                {syntaxAvailable && (
                <button
                  type="button"
                  onClick={() => hostBridge.openSyntax(dossier.reference)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--dalet-text)] hover:border-[var(--dalet-olive)] hover:text-[var(--dalet-olive)]"
                >
                  <GitFork className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Abrir Análise Sintática</span>
                </button>
                )}
              </div>

              <p className="text-xs leading-relaxed text-[var(--dalet-text-muted)]">
                <strong className="text-[var(--dalet-text)]">
                  Panorama sintático:
                </strong>{' '}
                {dossier.syntacticOverview}
              </p>

              {dossier.originalWords.length === 0 && (
                <p className="border-t border-[var(--dalet-border)] pt-3 text-xs leading-relaxed text-[var(--dalet-text-muted)]">
                  Este versículo ainda não tem palavras no interlinear.
                </p>
              )}
              {dossier.originalWords.length > 0 && (
                <ul className="divide-y divide-[var(--dalet-border)] border-t border-[var(--dalet-border)]">
                  {dossier.originalWords.map((word) => (
                    <li
                      key={word.id}
                      className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <div className="flex flex-wrap items-baseline gap-2.5">
                          <span
                            dir={dossier.language === 'hebraico' ? 'rtl' : 'ltr'}
                            lang={dossier.language === 'hebraico' ? 'he' : 'el'}
                            className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]"
                          >
                            {word.surfaceForm}
                          </span>
                          <span className="text-xs italic text-[var(--dalet-text-muted)]">
                            {word.transliteration}
                          </span>
                          <span className="font-mono text-xs text-[var(--dalet-olive)]">
                            {word.strongCode}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[var(--dalet-text)]">
                          &ldquo;{word.gloss}&rdquo; · {word.partOfSpeech} ·{' '}
                          <span className="text-[var(--dalet-text-muted)]">
                            {word.morphologySummary}
                          </span>
                        </p>
                      </div>

                      {word.strongCode ? (
                      <div className="flex flex-wrap gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            hostBridge.openStrongEntry(
                              word.strongCode,
                              word.surfaceForm,
                            )
                          }
                          className="inline-flex items-center gap-1 rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2.5 py-1 text-[11px] font-medium text-[var(--dalet-olive)] hover:border-[var(--dalet-olive)]"
                        >
                          <BookMarked className="h-3 w-3" />
                          <span>Strong</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            hostBridge.openLexicon(
                              dossier.language,
                              word.lemma,
                              word.strongCode,
                            )
                          }
                          className="inline-flex items-center gap-1 rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2.5 py-1 text-[11px] font-medium text-[var(--dalet-text)] hover:border-[var(--dalet-olive)]"
                        >
                          <ScrollText className="h-3 w-3" />
                          <span>Léxico</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            hostBridge.openMorphology(
                              word.surfaceForm,
                              word.strongCode,
                            )
                          }
                          className="inline-flex items-center gap-1 rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2.5 py-1 text-[11px] font-medium text-[var(--dalet-text)] hover:border-[var(--dalet-olive)]"
                        >
                          <SlidersHorizontal className="h-3 w-3" />
                          <span>Morfologia</span>
                        </button>
                      </div>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}

              <ResearcherNoteField
                id="note-linguistica"
                label="Notas linguísticas do pesquisador (léxico, morfologia e sintaxe)"
                value={notes.investigacaoLinguistica}
                onChange={(val) => updateNoteField('investigacaoLinguistica', val)}
              />
            </section>

            {/* Etapa 5: Interpretação */}
            <section id="lab-exegese-interpretacao" className="scroll-mt-24 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 space-y-4">
              <div className="border-b border-[var(--dalet-border)] pb-3">
                <span className="font-mono text-xs font-semibold text-[var(--dalet-gold)]">
                  05. Interpretação
                </span>
                <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                  Síntese Interpretativa Fundamentada
                </h3>
              </div>

              <p className="text-xs leading-relaxed text-[var(--dalet-text-muted)]">
                Registre aqui o sentido autoral pretendido no contexto imediato,
                distinguindo o que decorre diretamente dos dados textuais das
                hipóteses explicativas.
              </p>

              <ResearcherNoteField
                id="note-interpretacao"
                label="Síntese interpretativa do pesquisador"
                value={notes.interpretacao}
                onChange={(val) => updateNoteField('interpretacao', val)}
              />
            </section>

            {/* Etapa 6: Relações Bíblicas */}
            <section id="lab-exegese-relacoes" className="scroll-mt-24 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 space-y-4">
              <div className="border-b border-[var(--dalet-border)] pb-3">
                <span className="font-mono text-xs font-semibold text-[var(--dalet-gold)]">
                  06. Relações Bíblicas
                </span>
                <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                  Referências Cruzadas & Conexões Canônicas
                </h3>
              </div>

              {dossier.crossReferences.length === 0 && (
                <p className="text-xs leading-relaxed text-[var(--dalet-text-muted)]">
                  Nenhuma referência cruzada carregada para este versículo
                  (OpenBible.info).
                </p>
              )}
              {dossier.crossReferences.length > 0 && (
                <ul className="divide-y divide-[var(--dalet-border)]">
                  {dossier.crossReferences.map((cr) => (
                    <li
                      key={cr.id}
                      className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[var(--dalet-text)]">
                          {cr.bookName} {cr.chapter}:{cr.verse}{' '}
                          <span className="text-xs font-normal text-[var(--dalet-gold)]">
                            · {cr.relationType}
                          </span>
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--dalet-text-muted)]">
                          {cr.note}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          hostBridge.openVerseInReader({
                            bookId: cr.bookId,
                            bookName: cr.bookName,
                            chapter: cr.chapter,
                            verse: cr.verse,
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

              <ResearcherNoteField
                id="note-relacoes"
                label="Anotações sobre paralelos intertestamentários e bíblicos"
                value={notes.relacoesBiblicas}
                onChange={(val) => updateNoteField('relacoesBiblicas', val)}
              />
            </section>

            {/* Etapa 7: Conclusão & Fontes Bibliográficas */}
            <section id="lab-exegese-conclusao" className="scroll-mt-24 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 space-y-4">
              <div className="border-b border-[var(--dalet-border)] pb-3">
                <span className="font-mono text-xs font-semibold text-[var(--dalet-gold)]">
                  07. Conclusão
                </span>
                <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                  Conclusão do Estudo & Fontes Bibliográficas
                </h3>
              </div>

              <ResearcherNoteField
                id="note-conclusao"
                label="Conclusão exegética final do pesquisador"
                value={notes.conclusao}
                onChange={(val) => updateNoteField('conclusao', val)}
              />

              <div className="border-t border-[var(--dalet-border)] pt-4 space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--dalet-olive)]">
                  Fontes Bibliográficas
                </h4>
                <ul className="space-y-1.5 text-xs text-[var(--dalet-text-muted)]">
                  {dossier.bibliographicSources.map((src) => (
                    <li key={src.id}>
                      <strong className="text-[var(--dalet-text)]">
                        [{src.category}]
                      </strong>{' '}
                      {src.citation}
                    </li>
                  ))}
                </ul>
              </div>

              {notes.updatedAt && (
                <p className="text-[11px] text-[var(--dalet-text-subtle)]">
                  Anotações salvas localmente às {notes.updatedAt}.
                </p>
              )}
            </section>
          </div>

          {/* Assistência Gemini à direita */}
          <div id="lab-exegese-assistencia" className="min-w-0 scroll-mt-24 @[900px]:col-span-4">
            <div className="@[900px]:sticky @[900px]:top-6">
              <ExegesisGeminiPanel
                dossier={dossier}
                assistResult={geminiResult}
                isLoading={isLoadingGemini}
                errorMessage={geminiError}
                onRequestAssist={(focus) => void handleRequestGemini(focus)}
                onAppendQuestionToNotes={handleAppendQuestionToNotes}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ResearcherNoteField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
}) {
  return (
    <div className="border-t border-[var(--dalet-border)] pt-4">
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
        placeholder="Registre suas observações de pesquisa aqui (salvas automaticamente por passagem)..."
        className="w-full rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-3 text-xs leading-relaxed text-[var(--dalet-text)] placeholder:text-[var(--dalet-text-subtle)] focus:border-[var(--dalet-olive)] focus:outline-none"
      />
    </div>
  );
}
