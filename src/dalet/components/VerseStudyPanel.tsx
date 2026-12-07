import { useEffect, useRef, useState } from 'react';
import {
  VERSE_HIGHLIGHT_OPTIONS,
  type BiblicalBook,
  type ReaderVerse,
  type VerseHighlightTone,
} from '../data/biblicalBooks';
import type { DaletModuleId } from '../types/navigation';
import { DaletButton } from '../ui/DaletButton';
import { DaletIcon } from '../ui/DaletIcons';

export interface VerseAnnotation {
  key: string;
  reference: string;
  text: string;
  updatedAt: string;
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
  favoriteReferences: { key: string; reference: string; bookId: string; chapter: number; verse: number }[];
  annotations: VerseAnnotation[];
  onJumpToReference: (bookId: string, chapter: number, verse: number) => void;
  onClearSelectedVerse: () => void;
}

type StudyPanelTab = 'contexto' | 'salvos';

/**
 * Painel de ferramentas de estudo e contexto do versículo no Leitor Bíblico.
 * Centraliza marcação colorida, favoritos, compartilhamento, anotações e as 5 ações exegéticas.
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
  favoriteReferences,
  annotations,
  onJumpToReference,
  onClearSelectedVerse,
}: VerseStudyPanelProps) {
  const [activeTab, setActiveTab] = useState<StudyPanelTab>('contexto');
  const [showCrossRefs, setShowCrossRefs] = useState(false);
  const [draftNote, setDraftNote] = useState(noteText);
  const [noteSavedFeedback, setNoteSavedFeedback] = useState(false);
  const noteTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setDraftNote(noteText);
    setNoteSavedFeedback(false);
    setShowCrossRefs(false);
  }, [noteText, book.id, chapter, selectedVerse?.number]);

  useEffect(() => {
    if (selectedVerse) {
      setActiveTab('contexto');
    }
  }, [selectedVerse?.number, book.id, chapter]);

  const originalLanguageLabel =
    book.testament === 'AT' ? 'Ver no hebraico' : 'Ver no grego';
  const originalLanguageModule: DaletModuleId =
    book.testament === 'AT' ? 'hebraico-biblico' : 'grego-biblico';

  const handleFocusNoteEditor = () => {
    setActiveTab('contexto');
    window.setTimeout(() => {
      noteTextareaRef.current?.focus();
    }, 40);
  };

  const handleSaveDraft = () => {
    onSaveNote(draftNote);
    setNoteSavedFeedback(true);
    window.setTimeout(() => setNoteSavedFeedback(false), 1800);
  };

  return (
    <aside
      aria-label="Painel de ferramentas de estudo"
      className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] flex flex-col overflow-hidden"
    >
      {/* Abas superiores do painel */}
      <div className="border-b border-[var(--dalet-border)] p-2.5 flex items-center justify-between gap-2 bg-[var(--dalet-surface-subtle)]">
        <div
          role="tablist"
          aria-label="Modos do painel de estudo"
          className="grid grid-cols-2 gap-1 w-full rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'contexto'}
            onClick={() => setActiveTab('contexto')}
            className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'contexto'
                ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
            }`}
          >
            Ferramentas & Contexto
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'salvos'}
            onClick={() => setActiveTab('salvos')}
            className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'salvos'
                ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
            }`}
          >
            Salvos ({favoriteReferences.length + annotations.length})
          </button>
        </div>
      </div>

      {activeTab === 'contexto' ? (
        <div className="p-5 space-y-6">
          {selectedVerse ? (
            <>
              {/* Cabeçalho do versículo selecionado */}
              <div className="space-y-2 pb-4 border-b border-[var(--dalet-border)]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--dalet-gold-700)]">
                    {selectedVerse.isDemo
                      ? 'Versículo selecionado · Demonstração'
                      : `Versículo selecionado · ${translationCode ?? 'Supabase'}`}
                  </span>
                  <button
                    type="button"
                    onClick={onClearSelectedVerse}
                    className="text-xs text-[var(--dalet-ink-subtle)] hover:text-[var(--dalet-ink)] cursor-pointer"
                  >
                    Desmarcar
                  </button>
                </div>

                <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
                  {book.name} {chapter}:{selectedVerse.number}
                </h3>

                {/* Ações rápidas: Favoritar & Compartilhar */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <DaletButton
                    variant={isFavorite ? 'gold' : 'subtle'}
                    size="sm"
                    leadingIcon={
                      <DaletIcon
                        name="star"
                        size={14}
                        className={isFavorite ? 'fill-[var(--dalet-gold-500)]' : ''}
                      />
                    }
                    onClick={onToggleFavorite}
                  >
                    {isFavorite ? 'Favoritado' : 'Favoritar'}
                  </DaletButton>

                  <DaletButton
                    variant="secondary"
                    size="sm"
                    leadingIcon={
                      <DaletIcon name={copiedFeedback ? 'check' : 'share'} size={14} />
                    }
                    onClick={onShareVerse}
                  >
                    {copiedFeedback ? 'Copiado' : 'Compartilhar'}
                  </DaletButton>
                </div>
              </div>

              {/* Marcação colorida */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-medium text-[var(--dalet-olive-950)]">
                  <DaletIcon name="highlighter" size={14} className="text-[var(--dalet-olive-700)]" />
                  <span>Marcação colorida</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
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
                        className={`h-8 w-8 rounded-md border flex items-center justify-center transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${opt.swatchClass} ${
                          active ? 'ring-2 ring-[var(--dalet-olive-900)] scale-105' : 'hover:scale-105'
                        }`}
                      >
                        {active && (
                          <DaletIcon
                            name="check"
                            size={13}
                            className="text-[var(--dalet-olive-950)]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 5 Ações Contextuais do Versículo */}
              <div className="space-y-2.5 pt-2 border-t border-[var(--dalet-border)]">
                <p className="text-xs font-medium text-[var(--dalet-olive-950)]">
                  Instrumentos para este versículo
                </p>

                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => onNavigateModule('dicionario-strong')}
                    className="w-full min-h-[40px] flex items-center justify-between gap-3 rounded-md bg-[var(--dalet-ivory)]/80 border border-[var(--dalet-border)] px-3 py-2 text-left text-sm text-[var(--dalet-olive-950)] hover:border-[var(--dalet-olive-700)] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <DaletIcon name="book-marked" size={16} className="text-[var(--dalet-olive-800)]" />
                      <span>Consultar Strong</span>
                    </span>
                    <DaletIcon name="chevron-right" size={15} className="text-[var(--dalet-ink-subtle)]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigateModule(originalLanguageModule)}
                    className="w-full min-h-[40px] flex items-center justify-between gap-3 rounded-md bg-[var(--dalet-ivory)]/80 border border-[var(--dalet-border)] px-3 py-2 text-left text-sm text-[var(--dalet-olive-950)] hover:border-[var(--dalet-olive-700)] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <DaletIcon
                        name={book.testament === 'AT' ? 'scroll' : 'lexicon'}
                        size={16}
                        className="text-[var(--dalet-olive-800)]"
                      />
                      <span>{originalLanguageLabel}</span>
                    </span>
                    <DaletIcon name="chevron-right" size={15} className="text-[var(--dalet-ink-subtle)]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigateModule('exegese')}
                    className="w-full min-h-[40px] flex items-center justify-between gap-3 rounded-md bg-[var(--dalet-ivory)]/80 border border-[var(--dalet-border)] px-3 py-2 text-left text-sm text-[var(--dalet-olive-950)] hover:border-[var(--dalet-olive-700)] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <DaletIcon name="compass" size={16} className="text-[var(--dalet-olive-800)]" />
                      <span>Fazer análise exegética</span>
                    </span>
                    <DaletIcon name="chevron-right" size={15} className="text-[var(--dalet-ink-subtle)]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCrossRefs((prev) => !prev)}
                    aria-expanded={showCrossRefs}
                    className={`w-full min-h-[40px] flex items-center justify-between gap-3 rounded-md border px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                      showCrossRefs
                        ? 'bg-[var(--dalet-olive-50)] border-[var(--dalet-gold-600)] text-[var(--dalet-olive-950)]'
                        : 'bg-[var(--dalet-ivory)]/80 border-[var(--dalet-border)] text-[var(--dalet-olive-950)] hover:border-[var(--dalet-olive-700)]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <DaletIcon name="link" size={16} className="text-[var(--dalet-olive-800)]" />
                      <span>Consultar referências cruzadas</span>
                    </span>
                    <DaletIcon
                      name={showCrossRefs ? 'chevron-down' : 'chevron-right'}
                      size={15}
                      className="text-[var(--dalet-ink-subtle)]"
                    />
                  </button>

                  {showCrossRefs && (
                    <div className="rounded-md bg-[var(--dalet-surface-subtle)] border border-[var(--dalet-border)] p-3 space-y-1.5 text-xs text-[var(--dalet-ink-muted)]">
                      <p className="font-medium text-[var(--dalet-gold-700)]">
                        Referências cruzadas · Demonstração
                      </p>
                      {selectedVerse.crossRefHints.map((hint, idx) => (
                        <p key={idx} className="leading-relaxed">
                          — {hint}
                        </p>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleFocusNoteEditor}
                    className="w-full min-h-[40px] flex items-center justify-between gap-3 rounded-md bg-[var(--dalet-ivory)]/80 border border-[var(--dalet-border)] px-3 py-2 text-left text-sm text-[var(--dalet-olive-950)] hover:border-[var(--dalet-olive-700)] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <DaletIcon name="notes" size={16} className="text-[var(--dalet-olive-800)]" />
                      <span>Adicionar anotação</span>
                    </span>
                    <DaletIcon name="chevron-right" size={15} className="text-[var(--dalet-ink-subtle)]" />
                  </button>
                </div>
              </div>

              {/* Editor de Anotação do versículo */}
              <div className="space-y-2.5 pt-3 border-t border-[var(--dalet-border)]">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="verse-note-input"
                    className="text-xs font-medium text-[var(--dalet-olive-950)]"
                  >
                    Anotação do versículo (sessão local)
                  </label>
                  {noteSavedFeedback && (
                    <span className="text-xs font-medium text-[var(--dalet-olive-700)]">
                      Salva na sessão
                    </span>
                  )}
                </div>

                <textarea
                  id="verse-note-input"
                  ref={noteTextareaRef}
                  rows={3}
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  placeholder={`Escreva uma anotação para ${book.abbr} ${chapter}:${selectedVerse.number}...`}
                  className="w-full rounded-md bg-[var(--dalet-surface)] border border-[var(--dalet-border-strong)] p-3 text-sm text-[var(--dalet-ink)] placeholder:text-[var(--dalet-ink-subtle)] focus:outline-none focus:border-[var(--dalet-olive-700)] focus:ring-2 focus:ring-[var(--dalet-gold-500)]/30"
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
            <div className="py-6 space-y-5">
              <div className="space-y-2">
                <p className="text-xs font-medium text-[var(--dalet-gold-700)]">
                  Ferramentas de estudo
                </p>
                <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
                  Selecione um versículo no texto
                </h3>
                <p className="text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
                  Clique em qualquer versículo da coluna de leitura para habilitar marcações coloridas, favoritos, compartilhamento, anotações, consulta ao Strong, língua original, análise exegética e referências cruzadas.
                </p>
              </div>

              <div className="pt-4 border-t border-[var(--dalet-border)] space-y-2.5 text-xs text-[var(--dalet-ink-muted)]">
                <div className="flex items-center justify-between">
                  <span>Favoritos marcados</span>
                  <span className="font-dalet-mono text-[var(--dalet-olive-950)]">
                    {favoriteReferences.length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Anotações na sessão</span>
                  <span className="font-dalet-mono text-[var(--dalet-olive-950)]">
                    {annotations.length}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Aba Salvos: Favoritos e Anotações */
        <div className="p-5 space-y-6">
          <div className="space-y-2.5">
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
                    className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left text-xs hover:bg-[var(--dalet-ivory)] transition-colors cursor-pointer"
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
                Nenhum versículo favoritado nesta sessão.
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-[var(--dalet-border)] space-y-2.5">
            <h4 className="text-xs font-semibold tracking-[0.04em] text-[var(--dalet-olive-900)]">
              Anotações ({annotations.length})
            </h4>
            {annotations.length > 0 ? (
              <div className="space-y-2.5">
                {annotations.map((note) => (
                  <div
                    key={note.key}
                    className="rounded-md bg-[var(--dalet-ivory)]/75 border border-[var(--dalet-border)] p-3 space-y-1"
                  >
                    <p className="text-xs font-semibold text-[var(--dalet-gold-700)]">
                      {note.reference}
                    </p>
                    <p className="text-xs leading-relaxed text-[var(--dalet-ink)]">
                      {note.text}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--dalet-ink-muted)]">
                Selecione um versículo para registrar uma anotação local.
              </p>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
