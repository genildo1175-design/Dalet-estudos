import { useEffect, useMemo, useState } from 'react';
import { abrirVersiculo } from '../core/destinos';
import { BIBLICAL_BOOKS } from '../core/biblicalBooks';
import { parseBibleReference } from '../services/advancedSearchService';
import {
  loadReaderHighlights,
  loadReaderNotes,
} from '../services/readerPersistenceService';
import type { DaletModuleProps } from '../types/navigation';
import {
  DaletButton,
  DaletSearchInput,
  EmptyState,
} from '../ui';
import {
  createStudyNote,
  loadStudyNotes,
  parseTagsInput,
  persistStudyNotes,
  searchStudyNotes,
  updateStudyNote,
  type StudyNote,
  type StudyNoteInput,
} from '../notes/studyNotesStore';

interface NoteDraft {
  title: string;
  reference: string;
  body: string;
  tags: string;
}

const EMPTY_DRAFT: NoteDraft = {
  title: '',
  reference: '',
  body: '',
  tags: '',
};

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function excerpt(body: string, max = 160): string {
  const flat = body.replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max)}…` : flat;
}

/**
 * Anotações — casa única (notas do caderno, anotações em
 * versículos e marcações) com persistência local.
 * As notas ficam salvas neste aparelho (localStorage). Sem notas de
 * exemplo: o caderno começa vazio. A sincronização na nuvem (Supabase)
 * é um passo posterior e não é prometida aqui.
 */
export default function NotasEstudoModule({
  onNavigateModule,
  onSelectTool,
  initialDestino,
  destinoRequestNonce,
}: DaletModuleProps) {
  const [notes, setNotes] = useState<StudyNote[]>(() => loadStudyNotes());
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<NoteDraft>(EMPTY_DRAFT);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [verseNotes] = useState(() => Object.values(loadReaderNotes()));
  const [highlights] = useState(() => loadReaderHighlights());
  const [formError, setFormError] = useState<string | null>(null);

  const visibleNotes = useMemo(
    () => searchStudyNotes(notes, search),
    [notes, search],
  );

  const editingNote = editingId
    ? notes.find((n) => n.id === editingId) ?? null
    : null;

  function startNewNote() {
    setEditingId('new');
    setDraft(EMPTY_DRAFT);
    setFormError(null);
    setSaveError(null);
    setConfirmDeleteId(null);
  }

  function startEditNote(note: StudyNote) {
    setEditingId(note.id);
    setDraft({
      title: note.title,
      reference: note.reference,
      body: note.body,
      tags: note.tags.join(', '),
    });
    setFormError(null);
    setSaveError(null);
    setConfirmDeleteId(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setDraft(EMPTY_DRAFT);
    setFormError(null);
  }

  function saveNote() {
    if (!draft.title.trim()) {
      setFormError('Dê um título para a anotação.');
      return;
    }
    if (!draft.body.trim()) {
      setFormError('Escreva o conteúdo da anotação antes de salvar.');
      return;
    }
    const parsed = draft.reference.trim()
      ? parseBibleReference(draft.reference)
      : null;
    const input: StudyNoteInput = {
      title: draft.title,
      reference: draft.reference,
      bookId: parsed?.bookId ?? null,
      chapter: parsed?.chapter ?? null,
      verse: parsed?.verse ?? null,
      body: draft.body,
      tags: parseTagsInput(draft.tags),
    };
    const next =
      editingId === 'new'
        ? [createStudyNote(input), ...notes]
        : notes.map((n) =>
            n.id === editingId ? updateStudyNote(n, input) : n,
          );
    if (!persistStudyNotes(next)) {
      setSaveError(
        'Não foi possível salvar no armazenamento deste aparelho. A anotação não foi gravada.',
      );
      return;
    }
    setNotes(next);
    setEditingId(null);
    setDraft(EMPTY_DRAFT);
    setFormError(null);
    setSaveError(null);
  }

  function deleteNote(note: StudyNote) {
    if (confirmDeleteId !== note.id) {
      setConfirmDeleteId(note.id);
      return;
    }
    const next = notes.filter((n) => n.id !== note.id);
    if (!persistStudyNotes(next)) {
      setSaveError(
        'Não foi possível excluir no armazenamento deste aparelho. Tente novamente.',
      );
      return;
    }
    setNotes(next);
    setConfirmDeleteId(null);
    if (editingId === note.id) cancelEdit();
  }

  function openReferenceInReader(note: StudyNote) {
    if (!note.bookId || !note.chapter) return;
    const reference =
      note.reference ||
      `${note.bookId} ${note.chapter}${note.verse ? `:${note.verse}` : ''}`;
    onSelectTool({
      id: `study-note-${note.id}`,
      code: reference,
      title: reference,
      category: 'Anotações',
      summary: `Abrir a referência da anotação "${note.title}" no Leitor Bíblico.`,
      availabilityLabel: 'Anotações',
      iconName: 'book',
      targetModuleId: 'leitura-biblica',
      contextNotes: [`Anotação: ${note.title}.`],
    });
    onNavigateModule('leitura-biblica');
  }

  // Busca universal: `nota:<id>` abre a nota exata no editor (sem
  // apagar nada: só carrega o conteúdo dela para a tela de edição).
  // Recarrega do aparelho para achar nota criada em outra tela.
  useEffect(() => {
    if (initialDestino?.tipo !== 'nota') return;
    const id = initialDestino.id;
    const atuais = loadStudyNotes();
    const alvo = atuais.find((note) => note.id === id);
    if (!alvo) return;
    setNotes(atuais);
    setSearch('');
    startEditNote(alvo);
    // startEditNote só usa setters estáveis.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDestino, destinoRequestNonce]);

  const isEditing = editingId !== null;

  return (
    <div className="space-y-6">
      <header className="space-y-1.5 pb-6 border-b border-[var(--dalet-border)]">
        <p className="text-xs font-medium tracking-[0.06em] text-[var(--dalet-gold-700)]">
          MINHA BIBLIOTECA
        </p>
        <h2 className="font-dalet-display text-3xl font-semibold text-[var(--dalet-olive-950)]">
          Anotações
        </h2>
        <p className="max-w-2xl text-sm text-[var(--dalet-ink-muted)]">
          Tudo que você escreveu e marcou num lugar só: notas do
          caderno, anotações em versículos e marcações, com referência
          bíblica, texto e etiquetas.
        </p>
        <p className="max-w-2xl text-xs leading-relaxed text-[var(--dalet-ink-subtle)]">
          As notas ficam salvas neste aparelho. A sincronização na nuvem
          ainda não está disponível.
        </p>
      </header>

      {saveError && (
        <div
          role="alert"
          className="rounded-md bg-[var(--dalet-surface)] border border-red-300 px-4 py-3 text-sm text-red-800"
        >
          {saveError}
        </div>
      )}

      {isEditing ? (
        <section
          aria-label={editingNote ? 'Editar anotação' : 'Nova anotação'}
          className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-5 space-y-4"
        >
          <h3 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
            {editingNote ? 'Editar anotação' : 'Nova anotação'}
          </h3>

          <div className="space-y-1.5">
            <label
              htmlFor="study-note-title"
              className="text-xs font-medium text-[var(--dalet-ink-muted)]"
            >
              Título
            </label>
            <input
              id="study-note-title"
              type="text"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              placeholder="Ex.: A criação em Gênesis 1"
              className="w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-ivory)] px-3 py-2 text-sm text-[var(--dalet-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="study-note-reference"
              className="text-xs font-medium text-[var(--dalet-ink-muted)]"
            >
              Referência bíblica (opcional)
            </label>
            <input
              id="study-note-reference"
              type="text"
              value={draft.reference}
              onChange={(e) =>
                setDraft({ ...draft, reference: e.target.value })
              }
              placeholder="Ex.: Romanos 8:28"
              className="w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-ivory)] px-3 py-2 text-sm text-[var(--dalet-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            />
            <p className="text-[11px] text-[var(--dalet-ink-subtle)]">
              Se a referência for reconhecida, você poderá abri-la no Leitor
              Bíblico a partir da lista.
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="study-note-body"
              className="text-xs font-medium text-[var(--dalet-ink-muted)]"
            >
              Anotação
            </label>
            <textarea
              id="study-note-body"
              value={draft.body}
              onChange={(e) => setDraft({ ...draft, body: e.target.value })}
              placeholder="Escreva sua observação, exegese ou pergunta de estudo..."
              rows={8}
              className="w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-ivory)] px-3 py-2 text-sm leading-relaxed text-[var(--dalet-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="study-note-tags"
              className="text-xs font-medium text-[var(--dalet-ink-muted)]"
            >
              Etiquetas (opcional, separadas por vírgula)
            </label>
            <input
              id="study-note-tags"
              type="text"
              value={draft.tags}
              onChange={(e) => setDraft({ ...draft, tags: e.target.value })}
              placeholder="Ex.: criação, fé, exegese"
              className="w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-ivory)] px-3 py-2 text-sm text-[var(--dalet-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            />
          </div>

          {formError && (
            <p role="alert" className="text-sm text-red-800">
              {formError}
            </p>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            <DaletButton variant="primary" onClick={saveNote}>
              Salvar anotação
            </DaletButton>
            <DaletButton variant="ghost" onClick={cancelEdit}>
              Cancelar
            </DaletButton>
          </div>
        </section>
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="w-full sm:max-w-sm">
              <DaletSearchInput
                value={search}
                onChange={setSearch}
                onClear={() => setSearch('')}
                placeholder="Buscar nas anotações..."
                aria-label="Buscar nas anotações"
              />
            </div>
            <DaletButton variant="primary" onClick={startNewNote}>
              Nova anotação
            </DaletButton>
          </div>

          <p className="text-xs text-[var(--dalet-ink-subtle)]">
            {notes.length === 0
              ? 'Nenhuma anotação salva neste aparelho.'
              : search.trim()
                ? `${visibleNotes.length} de ${notes.length} ${notes.length === 1 ? 'anotação' : 'anotações'}`
                : `${notes.length} ${notes.length === 1 ? 'anotação salva' : 'anotações salvas'} neste aparelho.`}
          </p>

          {notes.length === 0 ? (
            <EmptyState
              iconName="notes"
              title="Você ainda não tem anotações"
              description="Crie sua primeira anotação de estudo. Ela fica salva neste aparelho."
              actionLabel="Criar primeira anotação"
              onAction={startNewNote}
            />
          ) : visibleNotes.length === 0 ? (
            <EmptyState
              iconName="search"
              title="Nenhuma anotação encontrada"
              description="Nada corresponde à busca atual. Tente outro termo ou limpe a busca."
              actionLabel="Limpar busca"
              onAction={() => setSearch('')}
            />
          ) : (
            <ul className="space-y-3">
              {visibleNotes.map((note) => (
                <li
                  key={note.id}
                  className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-5 space-y-2"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <h3 className="font-dalet-display text-lg font-semibold text-[var(--dalet-olive-950)]">
                        {note.title}
                      </h3>
                      <p className="text-xs text-[var(--dalet-ink-subtle)]">
                        {note.reference ? `${note.reference} · ` : ''}
                        Atualizada em {formatDate(note.updatedAt)}
                      </p>
                    </div>
                    {note.bookId && note.chapter && (
                      <DaletButton
                        variant="subtle"
                        size="sm"
                        onClick={() => openReferenceInReader(note)}
                      >
                        Abrir no Leitor
                      </DaletButton>
                    )}
                  </div>

                  <p className="text-sm leading-relaxed text-[var(--dalet-ink)]">
                    {excerpt(note.body)}
                  </p>

                  {note.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {note.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] px-2.5 py-0.5 text-[11px] text-[var(--dalet-ink-muted)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 pt-2">
                    <DaletButton
                      variant="subtle"
                      size="sm"
                      onClick={() => startEditNote(note)}
                    >
                      Editar
                    </DaletButton>
                    <DaletButton
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteNote(note)}
                    >
                      {confirmDeleteId === note.id
                        ? 'Confirmar exclusão?'
                        : 'Excluir'}
                    </DaletButton>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <section aria-label="Anotações em versículos" className="space-y-3 pt-4">
            <h3 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
              Em versículos ({verseNotes.length})
            </h3>
            {verseNotes.length === 0 ? (
              <p className="text-sm text-[var(--dalet-ink-muted)]">Nenhuma anotação em versículo ainda. No Leitor, toque num versículo e anote.</p>
            ) : (
              <ul className="divide-y divide-[var(--dalet-border)] overflow-hidden rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)]">
                {verseNotes.map((note) => {
                  const [bookId, chapter, verse] = note.key.split(':');
                  return (
                    <li key={note.key}>
                      <button type="button" onClick={() => onNavigateModule('leitura-biblica', abrirVersiculo(bookId, Number(chapter), Number(verse)))} className="min-h-[56px] w-full cursor-pointer px-4 py-2 text-left">
                        <span className="block font-semibold text-[var(--dalet-ink)]">{note.reference}</span>
                        <span className="block truncate text-sm text-[var(--dalet-ink-muted)]">{note.text}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
          <section aria-label="Marcações" className="space-y-3">
            <h3 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
              Marcações ({Object.keys(highlights).length})
            </h3>
            {Object.keys(highlights).length === 0 ? (
              <p className="text-sm text-[var(--dalet-ink-muted)]">Nenhum versículo marcado ainda. As cores que você aplicar no Leitor aparecem aqui.</p>
            ) : (
              <ul className="divide-y divide-[var(--dalet-border)] overflow-hidden rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)]">
                {Object.keys(highlights).map((key) => {
                  const [bookId, chapter, verse] = key.split(':');
                  const book = BIBLICAL_BOOKS.find((b) => b.id === bookId);
                  const rotulo = `${book?.name ?? bookId} ${chapter}:${verse}`;
                  return (
                    <li key={key}>
                      <button type="button" onClick={() => onNavigateModule('leitura-biblica', abrirVersiculo(bookId, Number(chapter), Number(verse)))} className="min-h-[52px] w-full cursor-pointer px-4 py-2 text-left font-semibold text-[var(--dalet-ink)]">
                        {rotulo}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
