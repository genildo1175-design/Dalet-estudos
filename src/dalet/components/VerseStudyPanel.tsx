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
  onCopyVerse?: () => void;
  onShareVerse: () => void;
  copiedFeedback: boolean;
  onNavigateModule: (moduleId: DaletModuleId) => void;
  onOpenStudyTool?: (moduleId: DaletModuleId, selectedTerm?: string) => void;
  selectedTerm?: string;
  onChangeSelectedTerm?: (term: string) => void;
  favoriteReferences: {
    key: string;
    reference: string;
    bookId: string;
    chapter: number;
    verse: number;
  }[];
  annotations: VerseAnnotation[];
  onJumpToReference: (bookId: string, chapter: number, verse: number) => void;
  readingHistory?: ReaderHistoryEntry[];
  onJumpToHistory?: (entry: ReaderHistoryEntry) => void;
  onClearHistory?: () => void;
  onClearSelectedVerse: () => void;
  onClosePanel?: () => void;
  /** Botão textual "Trocar livro · ver os 66 livros" no topo do painel. */
  onOpenBookSelector?: () => void;
  verseOccurrences?: VerseStrongOccurrence[];
  verseOccurrencesLoading?: boolean;
  onOpenStrongStudy?: (code: string) => void;
  onOpenVerseScope?: () => void;
  tabRequest?: {
    tab: 'contexto' | 'salvos' | 'historico';
    focusNote?: boolean;
    nonce: number;
  } | null;
}

type StudyPanelTab = 'contexto' | 'salvos' | 'historico';

const HIGHLIGHT_COLOR_SWATCHES = VERSE_HIGHLIGHT_OPTIONS.filter(
  (opt) => opt.id !== 'none',
);

/**
 * Painel de PROPRIEDADES do versículo: tocar no versículo (parte limpa,
 * número ou área) abre aqui — destaque com paleta de cores, favoritar,
 * anotar, copiar e compartilhar primeiro; o estudo (Exegese, comentários,
 * referências, ocorrências no original) entra como opção logo abaixo,
 * nunca abrindo direto sem a pessoa escolher.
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
  onCopyVerse,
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
  onOpenVerseScope,
  tabRequest,
}: VerseStudyPanelProps) {
  const [activeTab, setActiveTab] = useState<StudyPanelTab>('contexto');
  const [draftNote, setDraftNote] = useState(noteText);
  const [noteEditorOpen, setNoteEditorOpen] = useState(noteText.trim().length > 0);
  const [noteSavedFeedback, setNoteSavedFeedback] = useState(false);

  const noteTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const crossRefsSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setDraftNote(noteText);
    setNoteEditorOpen(noteText.trim().length > 0);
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
      setNoteEditorOpen(true);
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

  const handleFocusNoteEditor = () => {
    setActiveTab('contexto');
    setNoteEditorOpen(true);
    window.setTimeout(() => {
      noteTextareaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      noteTextareaRef.current?.focus();
    }, 60);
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
          className="min-h-[40px] flex items-center gap-2 rounded-lg bg-[var(--dalet-ivory)]/80 border border-[var(--dalet-border)] px-2.5 py-1.5 text-left text-xs font-medium text-[var(--dalet-olive-950)] hover:border-[var(--dalet-olive-700)] hover:bg-[var(--dalet-ivory)] transition-colors cursor-pointer"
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
      className="flex-1 min-h-0 bg-[var(--dalet-surface)] flex flex-col"
    >
      {/* Navegação leve por sublinhado — sem barra verde pesada no alto */}
      <div className="shrink-0 border-b border-[var(--dalet-border)] px-4 sm:px-5 flex items-center justify-between gap-2 bg-[var(--dalet-surface)]">
        <div
          role="tablist"
          aria-label="Modos do painel do versículo"
          className="flex items-center gap-5 min-w-0 overflow-x-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'contexto'}
            onClick={() => setActiveTab('contexto')}
            className={`py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
              activeTab === 'contexto'
                ? 'border-[var(--dalet-gold-600)] text-[var(--dalet-olive-950)]'
                : 'border-transparent text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
            }`}
          >
            Propriedades
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'salvos'}
            onClick={() => setActiveTab('salvos')}
            className={`py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
              activeTab === 'salvos'
                ? 'border-[var(--dalet-gold-600)] text-[var(--dalet-olive-950)]'
                : 'border-transparent text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
            }`}
          >
            Salvos ({favoriteReferences.length + annotations.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'historico'}
            onClick={() => setActiveTab('historico')}
            className={`py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
              activeTab === 'historico'
                ? 'border-[var(--dalet-gold-600)] text-[var(--dalet-olive-950)]'
                : 'border-transparent text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
            }`}
          >
            Histórico ({readingHistory.length})
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {selectedVerse && activeTab === 'contexto' && (
            <button
              type="button"
              onClick={onClearSelectedVerse}
              className="text-[11px] font-medium text-[var(--dalet-ink-subtle)] hover:text-[var(--dalet-ink)] cursor-pointer"
            >
              Desmarcar
            </button>
          )}

          {onClosePanel && (
            <button
              type="button"
              onClick={onClosePanel}
              aria-label="Fechar painel complementar"
              title="Fechar painel"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer"
            >
              <DaletIcon name="close" size={15} />
            </button>
          )}
        </div>
      </div>

      {onOpenBookSelector && (
        <div className="shrink-0 px-4 pt-3 sm:px-5">
          <button
            type="button"
            onClick={onOpenBookSelector}
            aria-label="Trocar livro — ver os 66 livros"
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--dalet-border-strong)] bg-[var(--dalet-ivory)] px-3 py-2 text-[15px] font-semibold text-[var(--dalet-olive-950)] hover:border-[var(--dalet-olive-700)] transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
          >
            <DaletIcon name="book" size={17} />
            <span>Trocar livro · ver os 66 livros</span>
          </button>
        </div>
      )}

      {/* Área central rolável com conteúdo real */}
      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain">
        {activeTab === 'contexto' ? (
          <div className="px-4 py-4 sm:px-5 space-y-5">
            {selectedVerse ? (
              <>
                {/* Propriedades do versículo: é isto que o toque no
                    versículo abre — paleta de cores e ações primeiro,
                    estudo só como opção abaixo. */}
                <div className="space-y-3">
                  <p className="font-serif text-[17px] leading-relaxed text-[var(--dalet-ink)]">
                    <span className="font-semibold text-[var(--dalet-gold-700)]">
                      {book.name} {chapter}:{selectedVerse.number}
                    </span>{' '}
                    {selectedVerse.text}
                  </p>

                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--dalet-gold-700)]">
                      Destaque · escolha a cor
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {HIGHLIGHT_COLOR_SWATCHES.map((opt) => {
                        const active = highlightTone === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onChangeHighlight(active ? 'none' : opt.id)}
                            aria-pressed={active}
                            aria-label={
                              active ? `Remover marcação ${opt.label}` : `Marcar com ${opt.label}`
                            }
                            title={active ? `Remover ${opt.label}` : opt.label}
                            className={`h-10 w-10 rounded-full border flex items-center justify-center transition-transform cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${opt.swatchClass} ${
                              active
                                ? 'ring-2 ring-[var(--dalet-olive-900)] scale-110'
                                : 'hover:scale-105'
                            }`}
                          >
                            {active && (
                              <DaletIcon
                                name="check"
                                size={14}
                                className="text-[var(--dalet-olive-950)]"
                              />
                            )}
                          </button>
                        );
                      })}
                      {highlightTone !== 'none' && (
                        <button
                          type="button"
                          onClick={() => onChangeHighlight('none')}
                          className="min-h-[40px] rounded-full border border-[var(--dalet-border-strong)] px-3 text-xs font-medium text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)] cursor-pointer touch-manipulation"
                        >
                          Sem marcação
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-1">
                    <button
                      type="button"
                      onClick={onToggleFavorite}
                      aria-pressed={isFavorite}
                      className="min-h-[52px] flex flex-col items-center justify-center gap-1 rounded-lg px-1 py-1.5 text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-ivory)] transition-colors cursor-pointer touch-manipulation"
                    >
                      <DaletIcon
                        name="star"
                        size={18}
                        className={isFavorite ? 'fill-[var(--dalet-gold-500)] text-[var(--dalet-gold-600)]' : ''}
                      />
                      <span className="text-[11px] font-medium leading-none">
                        {isFavorite ? 'Favoritado' : 'Favoritar'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleFocusNoteEditor}
                      className="min-h-[52px] flex flex-col items-center justify-center gap-1 rounded-lg px-1 py-1.5 text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-ivory)] transition-colors cursor-pointer touch-manipulation"
                    >
                      <DaletIcon name="highlighter" size={18} />
                      <span className="text-[11px] font-medium leading-none">Anotar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => (onCopyVerse ? onCopyVerse() : onShareVerse())}
                      className="min-h-[52px] flex flex-col items-center justify-center gap-1 rounded-lg px-1 py-1.5 text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-ivory)] transition-colors cursor-pointer touch-manipulation"
                    >
                      <DaletIcon
                        name={copiedFeedback ? 'check' : 'copy'}
                        size={18}
                        className={copiedFeedback ? 'text-[var(--dalet-gold-700)]' : ''}
                      />
                      <span className="text-[11px] font-medium leading-none">
                        {copiedFeedback ? 'Copiado' : 'Copiar'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={onShareVerse}
                      className="min-h-[52px] flex flex-col items-center justify-center gap-1 rounded-lg px-1 py-1.5 text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-ivory)] transition-colors cursor-pointer touch-manipulation"
                    >
                      <DaletIcon name="share" size={18} />
                      <span className="text-[11px] font-medium leading-none">Compartilhar</span>
                    </button>
                  </div>
                </div>

                {/* Estudo como opção: a pessoa escolhe, nada abre direto. */}
                <div className="space-y-2.5 pt-3 border-t border-[var(--dalet-border)]">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--dalet-gold-700)]">
                    Estudar este versículo
                  </p>
                  {onChangeSelectedTerm && selectedTerm.trim().length > 0 && (
                    <input
                      id="verse-focus-term-input"
                      aria-label="Termo em foco"
                      type="text"
                      value={selectedTerm}
                      onChange={(e) => onChangeSelectedTerm(e.target.value)}
                      placeholder="Termo em foco (ex.: Verbo, graça, G3056)..."
                      className="w-full h-9 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] px-3 text-xs text-[var(--dalet-ink)] placeholder:text-[var(--dalet-ink-subtle)] focus:outline-none focus:border-[var(--dalet-olive-700)]"
                    />
                  )}
                  {renderComplementaryGrid()}
                  <button
                    type="button"
                    onClick={() => {
                      if (onOpenVerseScope) {
                        onOpenVerseScope();
                      } else {
                        triggerStudyNavigation('laboratorio-exegese');
                      }
                    }}
                    className="w-full min-h-[48px] rounded-xl bg-[#5B2D90] hover:bg-[#4C2479] px-3.5 py-2.5 flex items-center justify-between gap-3 text-left text-white transition-colors cursor-pointer touch-manipulation"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15">
                        <DaletIcon name="compass" size={16} className="text-white" />
                      </span>
                      <div className="min-w-0">
                        <span className="block text-sm font-semibold truncate">
                          Até onde o texto vai
                        </span>
                        <span className="block text-[11px] text-white/85 truncate">
                          Texto, original, tradução e interpretação — cada coisa no seu lugar
                        </span>
                      </div>
                    </div>
                    <DaletIcon name="chevron-right" size={17} className="shrink-0 text-white/90" />
                  </button>
                </div>

                {/* Editor inline de Anotação — visível quando já há nota ou ao tocar em "Anotar" no rodapé */}
                {noteEditorOpen && (
                  <div className="rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/55 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="verse-note-input"
                        className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dalet-gold-700)]"
                      >
                        Sua anotação · {book.abbr} {chapter}:{selectedVerse.number}
                      </label>
                      <div className="flex items-center gap-2">
                        {noteSavedFeedback && (
                          <span className="text-[11px] font-medium text-[var(--dalet-olive-700)]">
                            Salva localmente
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setNoteEditorOpen(false)}
                          className="text-[11px] text-[var(--dalet-ink-subtle)] hover:text-[var(--dalet-ink)] cursor-pointer"
                        >
                          Ocultar
                        </button>
                      </div>
                    </div>

                    <textarea
                      id="verse-note-input"
                      ref={noteTextareaRef}
                      rows={3}
                      value={draftNote}
                      onChange={(e) => setDraftNote(e.target.value)}
                      placeholder={`Escreva uma nota para ${book.abbr} ${chapter}:${selectedVerse.number}...`}
                      className="w-full rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border-strong)] p-2.5 text-sm leading-relaxed text-[var(--dalet-ink)] placeholder:text-[var(--dalet-ink-subtle)] focus:outline-none focus:border-[var(--dalet-olive-700)] focus:ring-2 focus:ring-[var(--dalet-gold-500)]/30"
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
                )}

                {/* Ocorrências deste versículo no original (Strong + referências reais) */}
                <div className="space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--dalet-gold-700)]">
                    No original e ocorrências
                  </p>

                  {verseOccurrencesLoading ? (
                    <p className="text-xs text-[var(--dalet-ink-muted)]">
                      Consultando os termos originais deste versículo…
                    </p>
                  ) : verseOccurrences === undefined ? (
                    <p className="text-xs text-[var(--dalet-ink-muted)]">
                      Toque no número do versículo para carregar os termos no original.
                    </p>
                  ) : verseOccurrences.length === 0 ? (
                    <p className="text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
                      Este versículo não tem palavras com código Strong no interlinear —
                      nenhuma ocorrência foi inventada.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {verseOccurrences.map((occ) => (
                        <div
                          key={occ.code}
                          className="rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/55 p-3.5"
                        >
                          <button
                            type="button"
                            onClick={() => onOpenStrongStudy?.(occ.code)}
                            className="w-full text-left cursor-pointer"
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="font-dalet-mono text-xs font-semibold text-[var(--dalet-gold-700)]">
                                {occ.code}
                              </span>
                              <span className="text-xs text-[var(--dalet-ink-muted)] shrink-0">
                                {occ.count.toLocaleString('pt-BR')} ocorrências
                              </span>
                            </div>
                            <span className="block font-serif text-lg text-[var(--dalet-olive-950)] mt-1 break-words">
                              {occ.originalWord}
                              {occ.transliteration ? ` · ${occ.transliteration}` : ''}
                            </span>
                            <span className="block text-[11px] text-[var(--dalet-ink-subtle)] mt-1">
                              Toque para ver significado em português e ocorrências →
                            </span>
                          </button>

                          {occ.samples.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2.5">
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
                                  className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-2.5 py-1 font-dalet-mono text-[11px] text-[var(--dalet-olive-900)] hover:border-[var(--dalet-gold-500)] cursor-pointer"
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

                {/* Referências cruzadas / Conexões reais */}
                <div
                  ref={crossRefsSectionRef}
                  className="space-y-2.5 pt-3 border-t border-[var(--dalet-border)]"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--dalet-gold-700)]">
                    Conexões · Referências cruzadas
                  </p>
                  <CrossReferencesList
                    bookId={book.id}
                    chapter={chapter}
                    verse={selectedVerse.number}
                    onJumpToReference={onJumpToReference}
                    pageSize={10}
                  />
                </div>

              </>
            ) : (
              <div className="py-1 space-y-4">
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dalet-gold-700)]">
                    {book.name} {chapter} · {translationCode ?? 'ARC'}
                  </p>
                  <h3 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
                    Ferramentas de estudo
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
                    Toque em um versículo para destacar, favoritar, anotar e ver suas
                    conexões, ou escolha uma ferramenta abaixo.
                  </p>
                </div>

                {renderComplementaryGrid()}
              </div>
            )}
          </div>
        ) : activeTab === 'salvos' ? (
          /* Aba Salvos: Favoritos e Anotações */
          <div className="px-4 py-4 sm:px-5 space-y-4">
            <div className="space-y-2">
              <h4 className="text-xs font-semibold tracking-[0.04em] text-[var(--dalet-olive-900)]">
                Versículos favoritos ({favoriteReferences.length})
              </h4>
              {favoriteReferences.length > 0 ? (
                <div className="divide-y divide-[var(--dalet-border)] border border-[var(--dalet-border)] rounded-lg">
                  {favoriteReferences.map((fav) => (
                    <button
                      key={fav.key}
                      type="button"
                      onClick={() => onJumpToReference(fav.bookId, fav.chapter, fav.verse)}
                      className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left text-xs hover:bg-[var(--dalet-ivory)] transition-colors cursor-pointer"
                    >
                      <span className="font-medium text-[var(--dalet-olive-950)]">
                        {fav.reference}
                      </span>
                      <DaletIcon
                        name="chevron-right"
                        size={14}
                        className="text-[var(--dalet-ink-subtle)]"
                      />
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
                        className="rounded-lg bg-[var(--dalet-ivory)]/75 border border-[var(--dalet-border)] p-3 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          {target ? (
                            <button
                              type="button"
                              onClick={() =>
                                onJumpToReference(
                                  target.bookId,
                                  target.chapter,
                                  target.verse,
                                )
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
                  Selecione um versículo para registrar uma anotação salva neste
                  dispositivo.
                </p>
              )}
            </div>
          </div>
        ) : (
          /* Aba Histórico: Passagens lidas recentemente */
          <div className="px-4 py-4 sm:px-5 space-y-3.5">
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
              <div className="divide-y divide-[var(--dalet-border)] border border-[var(--dalet-border)] rounded-lg">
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
                    className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[var(--dalet-ivory)] transition-colors cursor-pointer"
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
      </div>

    </aside>
  );
}
