import { ArrowLeft, BookOpen, Tag, X } from 'lucide-react';
import type { StudyHandoffContext } from '../services/studyContextBridge';

interface StudyContextBannerProps {
  context: StudyHandoffContext;
  onReturnToReader?: () => void;
  onApplyTerm?: (term: string) => void;
  onDismiss?: () => void;
}

/**
 * Faixa discreta que exibe nos micronúcleos de estudo o contexto bíblico
 * recebido do Leitor Bíblico (referência, tradução, termo em foco e texto).
 */
export function StudyContextBanner({
  context,
  onReturnToReader,
  onApplyTerm,
  onDismiss,
}: StudyContextBannerProps) {
  return (
    <section
      aria-label="Contexto recebido do Leitor Bíblico"
      className="rounded-lg border border-[var(--dalet-gold-600)]/45 bg-[var(--dalet-ivory)]/80 px-4 py-3 text-xs text-[var(--dalet-ink)]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--dalet-olive-900)]">
              <BookOpen className="h-3.5 w-3.5 text-[var(--dalet-gold-700)] shrink-0" />
              <span>Contexto do Leitor:</span>
            </span>
            <span className="font-dalet-display text-sm font-semibold text-[var(--dalet-olive-950)]">
              {context.reference}
            </span>
            <span className="font-dalet-mono text-[11px] px-1.5 py-0.5 rounded bg-[var(--dalet-surface)] border border-[var(--dalet-border)] text-[var(--dalet-gold-700)]">
              {context.translationId}
            </span>
            {context.selectedTerm && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--dalet-surface)] border border-[var(--dalet-olive-700)]/30 text-[var(--dalet-olive-900)] font-medium">
                <Tag className="h-3 w-3 text-[var(--dalet-gold-700)]" />
                <span>Termo: {context.selectedTerm}</span>
              </span>
            )}
          </div>

          {context.verseText && (
            <p className="text-[12px] leading-relaxed text-[var(--dalet-ink-muted)] line-clamp-2">
              “{context.verseText}”
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {context.selectedTerm && onApplyTerm && (
            <button
              type="button"
              onClick={() => onApplyTerm(context.selectedTerm!)}
              className="inline-flex items-center gap-1 rounded border border-[var(--dalet-olive-700)]/40 bg-[var(--dalet-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--dalet-olive-900)] hover:border-[var(--dalet-olive-700)] cursor-pointer"
            >
              <span>Filtrar por “{context.selectedTerm}”</span>
            </button>
          )}

          {onReturnToReader && (
            <button
              type="button"
              onClick={onReturnToReader}
              className="inline-flex items-center gap-1.5 rounded border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--dalet-olive-950)] hover:border-[var(--dalet-olive-700)] cursor-pointer"
            >
              <ArrowLeft className="h-3 w-3" />
              <span>Voltar para {context.reference}</span>
            </button>
          )}

          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Ocultar aviso de contexto"
              className="inline-flex h-6 w-6 items-center justify-center rounded text-[var(--dalet-ink-subtle)] hover:bg-[var(--dalet-surface)] hover:text-[var(--dalet-ink)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
