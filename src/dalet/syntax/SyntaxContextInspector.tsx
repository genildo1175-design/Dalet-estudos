import {
  BookOpen,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  SyntaxHostBridge,
  SyntaxPassageAnalysis,
} from './contracts';
import type { SelectedSyntaxElement } from './SyntaxDiagramCanvas';

export interface SyntaxContextInspectorProps {
  passage: SyntaxPassageAnalysis;
  selected: SelectedSyntaxElement | null;
  hostBridge: SyntaxHostBridge;
}

/**
 * Painel de explicação contextual do elemento sintático selecionado,
 * separando análise comprovada por treebank linguístico de análise assistida por IA.
 */
export function SyntaxContextInspector({
  passage,
  selected,
  hostBridge,
}: SyntaxContextInspectorProps) {
  const isRtl = passage.language === 'hebraico';

  return (
    <aside
      aria-label="Explicação contextual da análise sintática"
      className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 space-y-5"
    >
      <div className="border-b border-[var(--dalet-border)] pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--dalet-gold)]">
          Explicação Contextual · {passage.reference}
        </p>

        {!selected && (
          <>
            <h3 className="dalet-serif mt-1 text-xl font-semibold text-[var(--dalet-text)]">
              Selecione uma palavra, relação ou cláusula
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[var(--dalet-text-muted)]">
              Clique em qualquer elemento do diagrama sintático para inspecionar
              sua função gramatical, dependências e equivalência de ordem em português.
            </p>
          </>
        )}

        {selected?.kind === 'token' && (
          <div className="mt-2 space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--dalet-olive)]">
                {selected.token.syntacticRole}
              </span>
              <span className="font-mono text-xs text-[var(--dalet-text-subtle)]">
                Ordem orig. #{selected.token.originalOrder} → PT #
                {selected.token.portugueseOrder}
              </span>
            </div>
            <h3
              dir={isRtl ? 'rtl' : 'ltr'}
              lang={isRtl ? 'he' : 'el'}
              className="dalet-serif text-3xl font-semibold text-[var(--dalet-text)]"
            >
              {selected.token.surfaceForm}
            </h3>
            <p className="text-xs italic text-[var(--dalet-text-muted)]">
              {selected.token.transliteration} · &ldquo;
              {selected.token.portugueseGloss}&rdquo; ({selected.token.morphTag})
            </p>
          </div>
        )}

        {selected?.kind === 'relation' && (
          <div className="mt-2 space-y-1">
            <span className="text-xs font-semibold text-[var(--dalet-olive)]">
              Relação Sintática entre Termos
            </span>
            <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
              {selected.relation.relationLabel}
            </h3>
          </div>
        )}

        {selected?.kind === 'clause' && (
          <div className="mt-2 space-y-1">
            <span className="text-xs font-semibold text-[var(--dalet-olive)]">
              {selected.clause.code} · {selected.clause.kind}
            </span>
            <h3
              dir={isRtl ? 'rtl' : 'ltr'}
              lang={isRtl ? 'he' : 'el'}
              className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]"
            >
              {selected.clause.title}
            </h3>
          </div>
        )}
      </div>

      {/* Corpo da explicação contextual */}
      {selected && (
        <div className="space-y-3 text-xs leading-relaxed">
          <p className="text-sm text-[var(--dalet-text)]">
            {selected.kind === 'token'
              ? selected.token.contextualExplanation
              : selected.kind === 'relation'
                ? selected.relation.description
                : selected.clause.explanation}
          </p>

          {selected.kind === 'clause' && (
            <div className="border-t border-[var(--dalet-border)] pt-3 space-y-2 text-[var(--dalet-text-muted)]">
              <p>
                <strong className="text-[var(--dalet-text)]">
                  Construção verbal:
                </strong>{' '}
                {selected.clause.verbalConstruction}
              </p>
              <p>
                <strong className="text-[var(--dalet-text)]">
                  Relação entre cláusulas:
                </strong>{' '}
                {selected.clause.clauseRelationNote}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Diferenciação explícita entre dados linguísticos comprovados e IA */}
      <div className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-3.5 text-xs space-y-2">
        <div className="flex items-start gap-2">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--dalet-olive)]"
            strokeWidth={1.75}
          />
          <div>
            <p className="font-semibold text-[var(--dalet-text)]">
              {passage.provenanceType === 'attested_treebank'
                ? 'Proveniência: Análise comprovada por dados linguísticos'
                : 'Proveniência: Análise assistida por IA'}
            </p>
            <p className="mt-0.5 text-[11px] text-[var(--dalet-text-muted)]">
              {passage.classificationSystem} · {passage.sourceName}
            </p>
          </div>
        </div>
        <p className="border-t border-[var(--dalet-border)] pt-2 text-[11px] leading-relaxed text-[var(--dalet-text-subtle)]">
          {passage.aiDistinctionNote}
        </p>
      </div>

      {/* Ações via contratos */}
      <div className="flex flex-wrap gap-2 border-t border-[var(--dalet-border)] pt-3">
        <button
          type="button"
          onClick={() =>
            hostBridge.openInterlinearPassage(passage.reference, passage.language)
          }
          className="inline-flex items-center gap-1.5 rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--dalet-text)] hover:border-[var(--dalet-olive)] hover:text-[var(--dalet-olive)]"
        >
          <Layers className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Ir ao Interlinear</span>
        </button>

        {selected?.kind === 'token' && (
          <button
            type="button"
            onClick={() =>
              hostBridge.openMorphologyForToken(
                selected.token.surfaceForm,
                selected.token.strongCode,
              )
            }
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--dalet-text)] hover:border-[var(--dalet-olive)] hover:text-[var(--dalet-olive)]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Morfologia</span>
          </button>
        )}

        <button
          type="button"
          onClick={() =>
            hostBridge.openVerseInReader({
              bookId: passage.bookId,
              bookName: passage.bookName,
              chapter: passage.chapter,
              verse: passage.verse,
              strongCode:
                selected?.kind === 'token' ? selected.token.strongCode : undefined,
            })
          }
          className="inline-flex items-center gap-1.5 rounded-md border border-[var(--dalet-olive)] px-3 py-1.5 text-xs font-medium text-[var(--dalet-olive)] hover:bg-[var(--dalet-olive)] hover:text-[var(--dalet-on-olive)]"
        >
          <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Abrir no Leitor</span>
        </button>
      </div>
    </aside>
  );
}
