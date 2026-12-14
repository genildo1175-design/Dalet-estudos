import type { ReactNode } from 'react';
import type { AdvancedSearchResultItem } from '../services/advancedSearchService';
import { DaletButton } from '../ui/DaletButton';
import { DaletIcon } from '../ui/DaletIcons';

interface AdvancedSearchResultsPreviewProps {
  items: AdvancedSearchResultItem[];
  page: number;
  totalPages: number;
  totalCount: number;
  /** false = resultados reais do Supabase; true (padrão) = modelo visual. */
  isSpecimen?: boolean;
  onPageChange: (page: number) => void;
  onInspectContext: (item: AdvancedSearchResultItem) => void;
  onOpenReader: (item: AdvancedSearchResultItem) => void;
}

/** Janela compacta de páginas: 1 … p-1 p p+1 … N (evita 388 botões). */
function visiblePages(page: number, totalPages: number): (number | '…')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = new Set<number>([1, totalPages, page, page - 1, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const out: (number | '…')[] = [];
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i] > sorted[i - 1] + 1) out.push('…');
    out.push(sorted[i]);
  }
  return out;
}

/**
 * Realça de forma segura (sem HTML bruto) o termo pesquisado dentro do texto exibido.
 */
function renderHighlightedText(text: string, term: string): ReactNode {
  const cleanTerm = term.trim();
  if (!cleanTerm) return text;

  const escaped = cleanTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    const isMatch = part.toLowerCase() === cleanTerm.toLowerCase();
    if (!isMatch) return <span key={idx}>{part}</span>;
    return (
      <mark
        key={idx}
        className="rounded px-1 py-0.5 bg-[var(--dalet-gold-100)] text-[var(--dalet-olive-950)] font-semibold border border-[var(--dalet-gold-300)]"
      >
        {part}
      </mark>
    );
  });
}

/**
 * Exibe cartões de resultado com referência bíblica, texto com palavra destacada,
 * acesso ao contexto e controles de paginação.
 */
export function AdvancedSearchResultsPreview({
  items,
  page,
  totalPages,
  totalCount,
  isSpecimen = true,
  onPageChange,
  onInspectContext,
  onOpenReader,
}: AdvancedSearchResultsPreviewProps) {
  const pages = visiblePages(page, totalPages);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--dalet-ink-muted)]">
        <span>
          {isSpecimen
            ? 'Modelo visual de resultado (sem consulta real ao banco)'
            : 'Resultados reais · Bíblia ARC'}
        </span>
        <span className="font-dalet-mono">
          Página {page} de {totalPages} · {totalCount}{' '}
          {isSpecimen ? 'itens de modelo' : 'ocorrências'}
        </span>
      </div>

      <div className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] divide-y divide-[var(--dalet-border)]">
        {items.map((item) => (
          <article key={item.id} className="p-5 sm:p-6 space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <h4 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
                  {item.reference}
                </h4>
                {item.strongCode && (
                  <span className="font-dalet-mono text-xs text-[var(--dalet-gold-700)]">
                    {item.strongCode}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs text-[var(--dalet-ink-subtle)]">
                <span>{item.originalLanguage}</span>
                <span aria-hidden="true">·</span>
                <span>{item.translationLabel}</span>
              </div>
            </div>

            <p className="text-[15px] leading-relaxed text-[var(--dalet-ink)]">
              {renderHighlightedText(item.text, item.highlightedTerm)}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <DaletButton
                variant="subtle"
                size="sm"
                leadingIcon={<DaletIcon name="panel-open" size={14} />}
                onClick={() => onInspectContext(item)}
              >
                Acessar contexto
              </DaletButton>

              <DaletButton
                variant="ghost"
                size="sm"
                trailingIcon={<DaletIcon name="arrow-right" size={14} />}
                onClick={() => onOpenReader(item)}
              >
                Abrir no Leitor Bíblico
              </DaletButton>
            </div>
          </article>
        ))}
      </div>

      {/* Paginação */}
      <nav
        aria-label="Paginação dos resultados de pesquisa"
        className="flex flex-wrap items-center justify-between gap-3 pt-2"
      >
        <DaletButton
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          leadingIcon={<DaletIcon name="chevron-left" size={15} />}
          onClick={() => onPageChange(page - 1)}
        >
          Anterior
        </DaletButton>

        <div className="inline-flex items-center gap-1 rounded-md bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-1">
          {pages.map((p, idx) =>
            p === '…' ? (
              <span
                key={`ellipsis-${idx}`}
                className="h-8 min-w-[32px] px-2 inline-flex items-center justify-center font-dalet-mono text-xs text-[var(--dalet-ink-subtle)]"
              >
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => onPageChange(p)}
                aria-current={p === page ? 'page' : undefined}
                className={`h-8 min-w-[32px] px-2 rounded font-dalet-mono text-xs font-medium transition-colors cursor-pointer ${
                  p === page
                    ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                    : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-ink)]'
                }`}
              >
                {p}
              </button>
            ),
          )}
        </div>

        <DaletButton
          variant="secondary"
          size="sm"
          disabled={page >= totalPages}
          trailingIcon={<DaletIcon name="chevron-right" size={15} />}
          onClick={() => onPageChange(page + 1)}
        >
          Próxima
        </DaletButton>
      </nav>
    </div>
  );
}
