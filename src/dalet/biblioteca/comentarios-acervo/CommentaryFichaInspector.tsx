import { useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  FileText,
  Scale,
  Star,
} from 'lucide-react';
import type {
  CommentaryCatalogEntry,
  CommentaryHostBridge,
  CommentaryResearcherAnnotation,
  CommentaryRightsStatus,
} from './contracts';

export interface CommentaryFichaInspectorProps {
  entry: CommentaryCatalogEntry | null;
  isFavorite: boolean;
  onToggleFavorite: (entryId: string) => void;
  annotation: CommentaryResearcherAnnotation;
  onUpdateAnnotation: (
    entryId: string,
    patch: Partial<Pick<CommentaryResearcherAnnotation, 'noteText' | 'customPageRef'>>,
  ) => void;
  hostBridge: CommentaryHostBridge;
}

const RIGHTS_LABEL: Record<CommentaryRightsStatus, string> = {
  dominio_publico: 'Domínio Público · Síntese autorizada',
  licenca_aberta: 'Licença Aberta',
  metadados_bibliograficos: 'Metadados Bibliográficos · Obra Protegida',
};

export function CommentaryFichaInspector({
  entry,
  isFavorite,
  onToggleFavorite,
  annotation,
  onUpdateAnnotation,
  hostBridge,
}: CommentaryFichaInspectorProps) {
  const [copiedCitation, setCopiedCitation] = useState(false);

  const handleCopyCitation = async () => {
    if (!entry) return;
    try {
      await navigator.clipboard.writeText(entry.bibliographicCitation);
      setCopiedCitation(true);
      window.setTimeout(() => setCopiedCitation(false), 2000);
    } catch {
      // Silencioso
    }
  };

  return (
    <aside
      aria-label="Ficha bibliográfica e anotações"
      className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 space-y-4 xl:sticky xl:top-6"
    >
      <div className="flex items-start justify-between gap-3 border-b border-[var(--dalet-border)] pb-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--dalet-gold)]">
            Ficha Bibliográfica & Notas
          </p>
          <h3 className="dalet-serif mt-0.5 text-xl font-semibold text-[var(--dalet-text)]">
            {entry ? entry.workTitle : 'Selecione uma obra no acervo'}
          </h3>
        </div>

        {entry && (
          <button
            type="button"
            onClick={() => onToggleFavorite(entry.id)}
            aria-label={
              isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'
            }
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] text-[var(--dalet-gold)] hover:border-[var(--dalet-olive)]"
          >
            <Star
              className="h-4 w-4"
              fill={isFavorite ? 'currentColor' : 'none'}
              strokeWidth={1.75}
            />
          </button>
        )}
      </div>

      {!entry ? (
        <p className="text-xs leading-relaxed text-[var(--dalet-text-muted)]">
          Escolha qualquer comentário ou obra de referência à esquerda para
          abrir a ficha catalográfica completa, consultar referências de página
          e registrar suas anotações de estudo.
        </p>
      ) : (
        <div className="space-y-4 text-xs">
          <div className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-3 space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-[var(--dalet-olive)]">
              <Scale className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{RIGHTS_LABEL[entry.rightsStatus]}</span>
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--dalet-text-muted)]">
              {entry.rightsNotice}
            </p>
          </div>

          <dl className="divide-y divide-[var(--dalet-border)]">
            <div className="py-2 first:pt-0">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dalet-text-subtle)]">
                Autor / Pesquisador
              </dt>
              <dd className="mt-0.5 font-medium text-[var(--dalet-text)]">
                {entry.authorName}
              </dd>
            </div>
            <div className="py-2">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dalet-text-subtle)]">
                Série / Edição · Ano
              </dt>
              <dd className="mt-0.5 text-[var(--dalet-text)] tabular-nums">
                {entry.seriesOrEdition} · {entry.publicationYear}
              </dd>
            </div>
            <div className="py-2">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dalet-text-subtle)]">
                Editora / Origem · Idioma
              </dt>
              <dd className="mt-0.5 text-[var(--dalet-text-muted)]">
                {entry.publisherOrSource} · {entry.language}
              </dd>
            </div>
            <div className="py-2">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dalet-text-subtle)]">
                Escopo Bíblico & Referência de Página
              </dt>
              <dd className="mt-0.5 font-mono text-[var(--dalet-olive)] tabular-nums">
                {entry.passageScopeLabel} — {entry.pageReference}
              </dd>
            </div>
            <div className="py-2">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dalet-text-subtle)]">
                Enfoque Metodológico
              </dt>
              <dd className="mt-0.5 leading-relaxed text-[var(--dalet-text-muted)]">
                {entry.methodologicalFocus}
              </dd>
            </div>
            <div className="pt-2">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dalet-text-subtle)]">
                Síntese / Escopo Catalográfico
              </dt>
              <dd className="mt-0.5 leading-relaxed text-[var(--dalet-text)]">
                {entry.allowedSummary}
              </dd>
            </div>
          </dl>

          {/* Citação bibliográfica */}
          <div className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dalet-olive)]">
                <FileText className="h-3 w-3" />
                <span>Referência Bibliográfica</span>
              </span>
              <button
                type="button"
                onClick={() => void handleCopyCitation()}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--dalet-olive)] hover:underline"
              >
                {copiedCitation ? (
                  <Check className="h-3 w-3" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                <span>{copiedCitation ? 'Copiada' : 'Copiar'}</span>
              </button>
            </div>
            <p className="font-mono text-[11px] leading-relaxed text-[var(--dalet-text-muted)]">
              {entry.bibliographicCitation}
            </p>
          </div>

          {entry.bookId !== 'all' && entry.chapter !== null && (
            <button
              type="button"
              onClick={() =>
                hostBridge.openPassageInReader({
                  bookId: entry.bookId,
                  bookName: entry.bookName,
                  chapter: entry.chapter ?? 1,
                  verse: entry.verse ?? 1,
                  workTitle: entry.workTitle,
                })
              }
              className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[var(--dalet-olive)] bg-[var(--dalet-olive)] px-3 py-2 text-xs font-medium text-[var(--dalet-on-olive)] hover:bg-[var(--dalet-olive-deep)]"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Abrir {entry.passageScopeLabel} no Leitor</span>
            </button>
          )}

          {/* Anotações pessoais e referência de página do pesquisador */}
          <div className="space-y-3 border-t border-[var(--dalet-border)] pt-3">
            <div>
              <label
                htmlFor="com-custom-page"
                className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dalet-text-subtle)]"
              >
                Marcador de página pessoal (sua edição)
              </label>
              <input
                id="com-custom-page"
                type="text"
                value={annotation.customPageRef}
                onChange={(e) =>
                  onUpdateAnnotation(entry.id, { customPageRef: e.target.value })
                }
                placeholder="Ex.: Ed. brasileira p. 84, §2"
                className="h-9 w-full rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 text-xs text-[var(--dalet-text)] focus:border-[var(--dalet-olive)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="com-researcher-note"
                className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dalet-text-subtle)]"
              >
                Anotações de leitura sobre esta obra
              </label>
              <textarea
                id="com-researcher-note"
                rows={4}
                value={annotation.noteText}
                onChange={(e) =>
                  onUpdateAnnotation(entry.id, { noteText: e.target.value })
                }
                placeholder="Registre observações críticas, convergências ou divergências com outros comentaristas..."
                className="w-full rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-3 text-xs leading-relaxed text-[var(--dalet-text)] focus:border-[var(--dalet-olive)] focus:outline-none"
              />
            </div>

            {annotation.updatedAt && (
              <p className="text-[11px] text-[var(--dalet-text-subtle)]">
                Anotação salva localmente às {annotation.updatedAt}.
              </p>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
