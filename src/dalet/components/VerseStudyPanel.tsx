import { useEffect, useRef, useState } from 'react';
import {
  VERSE_HIGHLIGHT_OPTIONS,
  type BiblicalBook,
  type ReaderVerse,
  type VerseHighlightTone,
} from '../data/biblicalBooks';
import type { DaletModuleId } from '../types/navigation';
import type { ReaderHistoryEntry } from '../services/readerPersistenceService';
import { parseBibleReference } from '../services/advancedSearchService';
import type { VerseStrongOccurrence } from '../services/wordStudyService';
import { DaletButton } from '../ui/DaletButton';
import { DaletIcon } from '../ui/DaletIcons';
import { CrossReferencesList } from './CrossReferencesList';

export interface VerseAnnotation {
  key: string;
  reference: string;
  text: string;
  updatedAt: string;
}

function formatSavedTimestamp(value: string): string {
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return value;
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date(parsed));
  } catch {
    return value;
  }
}

function parseAnnotationLocation(
  key: string,
): { bookId: string; chapter: number; verse: number } | null {
  const parts = key.split(':');
  if (parts.length !== 3) return null;
  const chapter = Number.parseInt(parts[1], 10);
  const verse = Number.parseInt(parts[2], 10);
  if (!parts[0] || !Number.isInteger(chapter) || !Number.isInteger(verse)) return null;
  return { bookId: parts[0], chapter, verse };
}

interface VerseStudyPanelProps {
  book: BiblicalBook;
  chapter: number;
  selectedVerse: ReaderVerse | null;
  translationCode?: string;
  highlightTone: VerseHighlightTone;
  isFavorite: boolean;
  noteText: string;
  onChangeHighlight: (tone: VerseHighlightTone) => void;
  onToggleFavorite: () => void;
  onSaveNote: (text: string) => void;
  onShareVerse: () => void;
  copiedFeedback: boolean;
  onNavigateModule: (moduleId: DaletModuleId) => void;
  onOpenStudyTool?: (moduleId: DaletModuleId, selectedTerm?: string) => void;
  selectedTerm?: string;
  onChangeSelectedTerm?: (term: string) => void;
  favoriteReferences: { key: string; reference: string; bookId: string; chapter: number; verse: number }[];
  annotations: VerseAnnotation[];
  onJumpToReference: (bookId: string, chapter: number, verse: number) => void;
  readingHistory?: ReaderHistoryEntry[];
  onJumpToHistory?: (entry: ReaderHistoryEntry) => void;
  onClearHistory?: () => void;
  onClearSelectedVerse: () => void;
  onClosePanel?: () => void;
  /** Abre o seletor de livros (66 livros → capítulo → versículo). */
  onOpenBookSelector?: () => void;
  /**
   * Ocorrências dos Strong deste versículo em toda a Bíblia (contagem de
   * strong_entries + até 3 referências de amostra por código). Quando
   * undefined, a seção ainda não carregou; quando lista vazia, o
   * versículo não tem tokens interlineares com Strong.
   */
  verseOccurrences?: VerseStrongOccurrence[];
  verseOccurrencesLoading?: boolean;
  /** Abre o estudo da palavra/Strong (sheet de baixo para cima no Leitor). */
  onOpenStrongStudy?: (code: string) => void;
  tabRequest?: {
    tab: 'contexto' | 'salvos' | 'historico';
    focusNote?: boolean;
    nonce: number;
  } | null;
}

type StudyPanelTab = 'contexto' | 'salvos' | 'historico';

/**
 * Painel complementar do Leitor Bíblico.
 * Mantém marcação colorida, favoritos, compartilhamento, anotações, histórico
 * e acessos por ícones às ferramentas exegéticas e painéis complementares.
 */
export function VerseStudyPanel({
  book,
  chapter,
  selectedVerse,
  translationCode,
  highlightTone,
  isFavorite,
  noteText,
  onChangeHighlight,
  onToggleFavorite,
  onSaveNote,
  onShareVerse,
  copiedFeedback,
  onNavigateModule,
  onOpenStudyTool,
  selectedTerm = '',
  onChangeSelectedTerm,
  favoriteReferences,
  annotations,
  onJumpToReference,
  readingHistory = [],
  onJumpToHistory,
  onClearHistory,
  onClearSelectedVerse,
  onClosePanel,
  onOpenBookSelector,
  verseOccurrences,
  verseOccurrencesLoading = false,
  onOpenStrongStudy,
  tabRequest,
}: VerseStudyPanelProps) {
  const [activeTab, setActiveTab] = useState<StudyPanelTab>('contexto');
  const [draftNote, setDraftNote] = useState(noteText);
  const [noteSavedFeedback, setNoteSavedFeedback] = useState(false);
  const noteTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setDraftNote(noteText);
    setNoteSavedFeedback(false);
  }, [noteText, book.id, chapter, selectedVerse?.number]);

  useEffect(() => {
    if (selectedVerse) {
      setActiveTab('contexto');
    }
  }, [selectedVerse?.number, book.id, chapter]);

  useEffect(() => {
    if (!tabRequest) return;
    setActiveTab(tabRequest.tab);
    if (tabRequest.focusNote) {
      const timer = window.setTimeout(() => {
        noteTextareaRef.current?.focus();
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [tabRequest]);

  useEffect(() => {
    if (!onClosePanel) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClosePanel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClosePanel]);

  const originalLanguageShortLabel = book.testament === 'AT' ? 'Hebraico' : 'Grego';
  const originalLanguageModule: DaletModuleId =
    book.testament === 'AT' ? 'lexico-hebraico' : 'lexico-grego';

  const triggerStudyNavigation = (targetModuleId: DaletModuleId) => {
    const windowSelection =
      typeof window !== 'undefined'
        ? window.getSelection()?.toString().trim() ?? ''
        : '';
    const effectiveTerm =
      selectedTerm.trim() ||
      (windowSelection.length > 0 && windowSelection.length <= 60
        ? windowSelection
        : '');

    if (onOpenStudyTool) {
      onOpenStudyTool(targetModuleId, effectiveTerm || undefined);
    } else {
      onNavigateModule(targetModuleId);
    }
  };

  const handleSaveDraft = () => {
    onSaveNote(draftNote);
    setNoteSavedFeedback(true);
    window.setTimeout(() => setNoteSavedFeedback(false), 1800);
  };

  const studyAndComplementaryActions: {
    moduleId: DaletModuleId;
    label: string;
    title: string;
    icon: Parameters<typeof DaletIcon>[0]['name'];
  }[] = [
    {
      moduleId: 'dicionario-strong',
      label: 'Strong',
      title: 'Consultar Dicionário Strong',
      icon: 'book-marked',
    },
    {
      moduleId: originalLanguageModule,
      label: originalLanguageShortLabel,
      title: `Abrir léxico em ${originalLanguageShortLabel.toLowerCase()}`,
      icon: book.testament === 'AT' ? 'scroll' : 'lexicon',
    },
    {
      moduleId: 'laboratorio-exegese',
      label: 'Exegese',
      title: 'Abrir Laboratório de Exegese',
      icon: 'compass',
    },
    {
      moduleId: 'referencias-cruzadas',
      label: 'Ref. cruzadas',
      title: 'Consultar referências cruzadas',
      icon: 'link',
    },
    {
      moduleId: 'biblioteca-comentarios',
      label: 'Comentários',
      title: 'Abrir Biblioteca de Comentários',
      icon: 'commentary',
    },
    {
      moduleId: 'atlas-biblico',
      label: 'Mapas',
      title: 'Abrir Atlas Bíblico',
      icon: 'map',
    },
    {
      moduleId: 'cronologia-biblica',
      label: 'História',
      title: 'Abrir Cronologia Bíblica',
      icon: 'clock',
    },
    {
      moduleId: 'assistente-investigacao',
      label: 'Resumo',
      title: 'Abrir Assistente de Investigação e Síntese',
      icon: 'layers',
    },
  ];

  const renderComplementaryGrid = () => (
    <div className="grid grid-cols-2 gap-1.5">
      {studyAndComplementaryActions.map((action) => (
        <button
          key={action.moduleId}
          type="button"
          onClick={() => triggerStudyNavigation(action.moduleId)}
          title={action.title}
          className="min-h-[38px] flex items-center gap-2 rounded-md bg-[var(--dalet-ivory)]/80 border border-[var(--dalet-border)] px-2.5 py-1.5 text-left text-xs font-medium text-[var(--dalet-olive-950)] hover:border-[var(--dalet-olive-700)] hover:bg-[var(--dalet-ivory)] transition-colors cursor-pointer"
        >
          <DaletIcon
            name={action.icon}
            size={15}
            className="text-[var(--dalet-olive-800)]"
          />
          <span className="truncate">{action.label}</span>
        </button>
      ))}
    </div>
  );

  return (
    <aside
      aria-label="Painel complementar de estudo"
      className="bg-[var(--dalet-surface)] flex flex-col"
    >
      {/* Abas superiores compactas + botão opcional de fechar */}
      <div className="border-b border-[var(--dalet-border)] px-3.5 py-2.5 flex items-center justify-between gap-1.5 bg-[var(--dalet-surface-subtle)]">
        <div
          role="tablist"
          aria-label="Modos do painel complementar"
          className="grid grid-cols-3 gap-1 flex-1 rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'contexto'}
            onClick={() => setActiveTab('contexto')}
            className={`px-1.5 py-1.5 rounded text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'contexto'
                ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
            }`}
          >
            Estudo
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'salvos'}
            onClick={() => setActiveTab('salvos')}
            className={`px-1.5 py-1.5 rounded text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'salvos'
                ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
            }`}
          >
            Salvos ({favoriteReferences.length + annotations.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'historico'}
            onClick={() => setActiveTab('historico')}
            className={`px-1.5 py-1.5 rounded text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'historico'
                ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
            }`}
          >
            Histórico ({readingHistory.length})
          </button>
        </div>

        {onClosePanel && (
          <button
            type="button"
            onClick={onClosePanel}
            aria-label="Fechar painel complementar"
            title="Fechar painel"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer"
          >
            <DaletIcon name="close" size={15} />
          </button>
        )}
      </div>

      {/* Trocar de livro sem sair do estudo: o botão do cabeçalho do Leitor
          fica atrás do scrim enquanto este painel está aberto, então o
          seletor de livros (66 livros → capítulo → versículo) também abre
          daqui, por cima de tudo. */}
      {onOpenBookSelector && (
        <div className="border-b border-[var(--dalet-border)] px-3.5 py-2 bg-[var(--dalet-surface)]">
          <button
            type="button"
            onClick={onOpenBookSelector}
            className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-md bg-[var(--dalet-olive-900)] px-3 py-2.5 text-base font-semibold touch-manipulation text-[var(--dalet-ivory)] hover:bg-[var(--dalet-olive-800)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
          >
            <DaletIcon name="book" size={15} className="text-[var(--dalet-gold-300)]" />
            <span>
              Trocar livro · {book.name} {chapter} — ver os 66 livros
            </span>
          </button>
        </div>
      )}

      {activeTab === 'contexto' ? (
        <div className="p-3.5 space-y-4">
          {selectedVerse ? (
            <>
              {/* Cabeçalho enxuto do versículo selecionado */}
              <div className="space-y-2 pb-3 border-b border-[var(--dalet-border)]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-[var(--dalet-gold-700)]">
                    {selectedVerse.isDemo
                      ? 'Demonstração'
                      : translationCode ?? 'Supabase'}
                  </span>
                  <button
                    type="button"
                    onClick={onClearSelectedVerse}
                    className="text-[11px] text-[var(--dalet-ink-subtle)] hover:text-[var(--dalet-ink)] cursor-pointer"
                  >
                    Desmarcar
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
                    {book.name} {chapter}:{selectedVerse.number}
                  </h3>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={onToggleFavorite}
                      aria-label={isFavorite ? 'Remover dos favoritos' : 'Favoritar versículo'}
                      title={isFavorite ? 'Favoritado' : 'Favoritar'}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors cursor-pointer ${
                        isFavorite
                          ? 'bg-[var(--dalet-gold-100)] border-[var(--dalet-gold-500)] text-[var(--dalet-gold-700)]'
                          : 'bg-[var(--dalet-ivory)] border-[var(--dalet-border)] text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-olive-950)]'
                      }`}
                    >
                      <DaletIcon
                        name="star"
                        size={14}
                        className={isFavorite ? 'fill-[var(--dalet-gold-500)]' : ''}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={onShareVerse}
                      aria-label={copiedFeedback ? 'Versículo copiado' : 'Compartilhar versículo'}
                      title={copiedFeedback ? 'Copiado' : 'Compartilhar'}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer"
                    >
                      <DaletIcon
                        name={copiedFeedback ? 'check' : 'share'}
                        size={14}
                        className={copiedFeedback ? 'text-[var(--dalet-gold-700)]' : ''}
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Marcação colorida compacta */}
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--dalet-olive-950)]">
                  <DaletIcon
                    name="highlighter"
                    size={13}
                    className="text-[var(--dalet-olive-700)]"
                  />
                  <span>Marcação</span>
                </span>

                <div className="flex items-center gap-1.5">
                  {VERSE_HIGHLIGHT_OPTIONS.map((opt) => {
                    const active = highlightTone === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onChangeHighlight(opt.id)}
                        aria-pressed={active}
                        aria-label={opt.label}
                        title={opt.label}
                        className={`h-7 w-7 rounded-full border flex items-center justify-center transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${opt.swatchClass} ${
                          active ? 'ring-2 ring-[var(--dalet-olive-900)] scale-110' : 'hover:scale-105'
                        }`}
                      >
                        {active && (
                          <DaletIcon
                            name="check"
                            size={11}
                            className="text-[var(--dalet-olive-950)]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Ocorrências dos assuntos deste versículo em toda a Bíblia */}
              <div className="space-y-2 pt-2.5 border-t border-[var(--dalet-border)]">
                <p className="text-xs font-medium text-[var(--dalet-olive-950)]">
                  Ocorrências neste versículo — em toda a Bíblia
                </p>
                {verseOccurrencesLoading ? (
                  <p className="text-xs text-[var(--dalet-ink-muted)]">
                    Consultando os Strong deste versículo…
                  </p>
                ) : verseOccurrences === undefined ? (
                  <p className="text-xs text-[var(--dalet-ink-muted)]">
                    Toque no número do versículo para ver as ocorrências dos
                    assuntos deste versículo.
                  </p>
                ) : verseOccurrences.length === 0 ? (
                  <p className="text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
                    Este versículo não tem palavras com número Strong no
                    interlinear — por isso não há contagem de ocorrências
                    para ele. Nenhum assunto foi inventado.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {verseOccurrences.map((occ) => (
                      <div
                        key={occ.code}
                        className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/50 px-3 py-2.5"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenStrongStudy?.(occ.code)}
                          className="w-full text-left cursor-pointer"
                        >
                          <span className="flex items-baseline justify-between gap-2">
                            <span className="font-dalet-mono text-xs font-semibold text-[var(--dalet-gold-700)]">
                              {occ.code}
                            </span>
                            <span className="text-[11px] text-[var(--dalet-ink-muted)] shrink-0">
                              {occ.count.toLocaleString('pt-BR')} ocorrências
                            </span>
                          </span>
                          <span className="block font-serif text-base text-[var(--dalet-olive-950)] mt-0.5 break-words">
                            {occ.originalWord}
                            {occ.transliteration ? ` · ${occ.transliteration}` : ''}
                          </span>
                          <span className="block text-[11px] text-[var(--dalet-ink-subtle)] mt-0.5">
                            Toque para ver todas as ocorrências →
                          </span>
                        </button>
                        {occ.samples.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {occ.samples.map((sample) => (
                              <button
                                key={sample.id}
                                type="button"
                                onClick={() => {
                                  const ref = parseBibleReference(sample.reference);
                                  if (!ref || ref.chapter === null) return;
                                  onJumpToReference(
                                    ref.bookId,
                                    ref.chapter,
                                    ref.verse ?? 1,
                                  );
                                }}
                                className="rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-2 py-1 font-dalet-mono text-[11px] text-[var(--dalet-olive-900)] hover:border-[var(--dalet-gold-500)] cursor-pointer"
                              >
                                {sample.reference}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Referências cruzadas reais deste versículo
                  (base OpenBible.info/TSK no Supabase) */}
              <div className="space-y-2 pt-2.5 border-t border-[var(--dalet-border)]">
                <p className="text-base font-semibold text-[var(--dalet-olive-950)]">
                  Referências cruzadas
                </p>
                <CrossReferencesList
                  bookId={book.id}
                  chapter={chapter}
                  verse={selectedVerse.number}
                  onJumpToReference={onJumpToReference}
                  pageSize={10}
                />
              </div>

              {/* Ferramentas exegéticas e painéis complementares */}
              <div className="space-y-2 pt-2.5 border-t border-[var(--dalet-border)]">
                <p className="text-xs font-medium text-[var(--dalet-olive-950)]">
                  Estudo & painéis complementares
                </p>

                {onChangeSelectedTerm && (
                  <input
                    id="verse-focus-term-input"
                    aria-label="Termo em foco"
                    type="text"
                    value={selectedTerm}
                    onChange={(e) => onChangeSelectedTerm(e.target.value)}
                    placeholder="Termo em foco (ex.: Verbo, graça, G3056)..."
                    className="w-full h-8 rounded-md bg-[var(--dalet-surface)] border border-[var(--dalet-border)] px-2.5 text-xs text-[var(--dalet-ink)] placeholder:text-[var(--dalet-ink-subtle)] focus:outline-none focus:border-[var(--dalet-olive-700)]"
                  />
                )}

                {renderComplementaryGrid()}
              </div>

              {/* Editor de Anotação do versículo */}
              <div className="space-y-2 pt-2.5 border-t border-[var(--dalet-border)]">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="verse-note-input"
                    className="text-xs font-medium text-[var(--dalet-olive-950)]"
                  >
                    Anotação do versículo
                  </label>
                  {noteSavedFeedback && (
                    <span className="text-[11px] font-medium text-[var(--dalet-olive-700)]">
                      Salva localmente
                    </span>
                  )}
                </div>

                <textarea
                  id="verse-note-input"
                  ref={noteTextareaRef}
                  rows={3}
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  placeholder={`Escreva uma nota para ${book.abbr} ${chapter}:${selectedVerse.number}...`}
                  className="w-full rounded-md bg-[var(--dalet-surface)] border border-[var(--dalet-border-strong)] p-2.5 text-xs leading-relaxed text-[var(--dalet-ink)] placeholder:text-[var(--dalet-ink-subtle)] focus:outline-none focus:border-[var(--dalet-olive-700)] focus:ring-2 focus:ring-[var(--dalet-gold-500)]/30"
                />

                <div className="flex items-center justify-between gap-2">
                  <DaletButton variant="primary" size="sm" onClick={handleSaveDraft}>
                    Salvar anotação
                  </DaletButton>
                  {draftNote && (
                    <DaletButton
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setDraftNote('');
                        onSaveNote('');
                      }}
                    >
                      Limpar
                    </DaletButton>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="py-2 space-y-4">
              <div className="space-y-1.5">
                <p className="text-[11px] font-medium text-[var(--dalet-gold-700)]">
                  {book.name} {chapter}
                </p>
                <h3 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
                  Painéis complementares
                </h3>
                <p className="text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
                  Acesse comentários, mapas, cronologia e exegese ou clique em um versículo para anotar e marcar.
                </p>
              </div>

              {renderComplementaryGrid()}

              <div className="pt-3 border-t border-[var(--dalet-border)] space-y-2 text-xs text-[var(--dalet-ink-muted)]">
                <button
                  type="button"
                  onClick={() => setActiveTab('salvos')}
                  className="w-full flex items-center justify-between hover:text-[var(--dalet-olive-950)] cursor-pointer"
                >
                  <span>Favoritos salvos</span>
                  <span className="font-dalet-mono text-[var(--dalet-olive-950)]">
                    {favoriteReferences.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('salvos')}
                  className="w-full flex items-center justify-between hover:text-[var(--dalet-olive-950)] cursor-pointer"
                >
                  <span>Anotações salvas</span>
                  <span className="font-dalet-mono text-[var(--dalet-olive-950)]">
                    {annotations.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('historico')}
                  className="w-full flex items-center justify-between hover:text-[var(--dalet-olive-950)] cursor-pointer"
                >
                  <span>Capítulos no histórico</span>
                  <span className="font-dalet-mono text-[var(--dalet-olive-950)]">
                    {readingHistory.length}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      ) : activeTab === 'salvos' ? (
        /* Aba Salvos: Favoritos e Anotações */
        <div className="p-3.5 space-y-4">
          <div className="space-y-2">
            <h4 className="text-xs font-semibold tracking-[0.04em] text-[var(--dalet-olive-900)]">
              Versículos favoritos ({favoriteReferences.length})
            </h4>
            {favoriteReferences.length > 0 ? (
              <div className="divide-y divide-[var(--dalet-border)] border border-[var(--dalet-border)] rounded-md">
                {favoriteReferences.map((fav) => (
                  <button
                    key={fav.key}
                    type="button"
                    onClick={() => onJumpToReference(fav.bookId, fav.chapter, fav.verse)}
                    className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left text-xs hover:bg-[var(--dalet-ivory)] transition-colors cursor-pointer"
                  >
                    <span className="font-medium text-[var(--dalet-olive-950)]">
                      {fav.reference}
                    </span>
                    <DaletIcon name="chevron-right" size={14} className="text-[var(--dalet-ink-subtle)]" />
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--dalet-ink-muted)]">
                Nenhum versículo favoritado ainda.
              </p>
            )}
          </div>

          <div className="pt-3 border-t border-[var(--dalet-border)] space-y-2">
            <h4 className="text-xs font-semibold tracking-[0.04em] text-[var(--dalet-olive-900)]">
              Anotações ({annotations.length})
            </h4>
            {annotations.length > 0 ? (
              <div className="space-y-2">
                {annotations.map((note) => {
                  const target = parseAnnotationLocation(note.key);
                  return (
                    <div
                      key={note.key}
                      className="rounded-md bg-[var(--dalet-ivory)]/75 border border-[var(--dalet-border)] p-2.5 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        {target ? (
                          <button
                            type="button"
                            onClick={() =>
                              onJumpToReference(target.bookId, target.chapter, target.verse)
                            }
                            className="text-xs font-semibold text-[var(--dalet-gold-700)] hover:underline cursor-pointer text-left"
                          >
                            {note.reference}
                          </button>
                        ) : (
                          <p className="text-xs font-semibold text-[var(--dalet-gold-700)]">
                            {note.reference}
                          </p>
                        )}
                        <span className="font-dalet-mono text-[10px] text-[var(--dalet-ink-subtle)]">
                          {formatSavedTimestamp(note.updatedAt)}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--dalet-ink)]">
                        {note.text}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-[var(--dalet-ink-muted)]">
                Selecione um versículo para registrar uma anotação salva neste dispositivo.
              </p>
            )}
          </div>
        </div>
      ) : (
        /* Aba Histórico: Passagens lidas recentemente */
        <div className="p-3.5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-semibold tracking-[0.04em] text-[var(--dalet-olive-900)]">
              Histórico ({readingHistory.length})
            </h4>
            {readingHistory.length > 0 && onClearHistory && (
              <button
                type="button"
                onClick={onClearHistory}
                className="text-[11px] font-medium text-[var(--dalet-ink-subtle)] hover:text-[var(--dalet-ink)] cursor-pointer"
              >
                Limpar
              </button>
            )}
          </div>

          {readingHistory.length > 0 ? (
            <div className="divide-y divide-[var(--dalet-border)] border border-[var(--dalet-border)] rounded-md">
              {readingHistory.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    if (onJumpToHistory) {
                      onJumpToHistory(entry);
                    } else {
                      onJumpToReference(entry.bookId, entry.chapter, entry.verse ?? 1);
                    }
                  }}
                  className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left hover:bg-[var(--dalet-ivory)] transition-colors cursor-pointer"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-[var(--dalet-olive-950)] truncate">
                        {entry.reference}
                      </span>
                      <span className="font-dalet-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--dalet-surface-subtle)] border border-[var(--dalet-border)] text-[var(--dalet-gold-700)] shrink-0">
                        {entry.translationId}
                      </span>
                    </div>
                    <p className="font-dalet-mono text-[10px] text-[var(--dalet-ink-subtle)]">
                      {formatSavedTimestamp(entry.visitedAt)}
                    </p>
                  </div>
                  <DaletIcon
                    name="chevron-right"
                    size={14}
                    className="text-[var(--dalet-ink-subtle)] shrink-0"
                  />
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[var(--dalet-ink-muted)]">
              Os capítulos abertos no leitor ficam registrados automaticamente aqui.
            </p>
          )}
        </div>
      )}
    </aside>
  );
}
