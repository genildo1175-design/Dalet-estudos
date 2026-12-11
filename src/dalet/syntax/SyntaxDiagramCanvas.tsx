import { ArrowRight, GitFork } from 'lucide-react';
import type {
  SyntaxClauseUnit,
  SyntaxPassageAnalysis,
  SyntaxRelationEdge,
  SyntaxTokenNode,
} from './contracts';

export type SelectedSyntaxElement =
  | { kind: 'token'; token: SyntaxTokenNode }
  | { kind: 'relation'; relation: SyntaxRelationEdge }
  | { kind: 'clause'; clause: SyntaxClauseUnit };

export interface SyntaxDiagramCanvasProps {
  passage: SyntaxPassageAnalysis;
  selected: SelectedSyntaxElement | null;
  onSelect: (element: SelectedSyntaxElement) => void;
}

export function SyntaxDiagramCanvas({
  passage,
  selected,
  onSelect,
}: SyntaxDiagramCanvasProps) {
  const isRtl = passage.language === 'hebraico';
  const tokenMap = new Map(passage.tokens.map((t) => [t.id, t]));

  const highlightedTokenIds = new Set<string>();
  if (selected?.kind === 'token') {
    highlightedTokenIds.add(selected.token.id);
    passage.relations.forEach((rel) => {
      if (rel.fromTokenId === selected.token.id) highlightedTokenIds.add(rel.toTokenId);
      if (rel.toTokenId === selected.token.id) highlightedTokenIds.add(rel.fromTokenId);
    });
  } else if (selected?.kind === 'relation') {
    highlightedTokenIds.add(selected.relation.fromTokenId);
    highlightedTokenIds.add(selected.relation.toTokenId);
  } else if (selected?.kind === 'clause') {
    passage.tokens
      .filter((t) => t.clauseId === selected.clause.id)
      .forEach((t) => highlightedTokenIds.add(t.id));
  }

  // Coordenadas horizontais proporcionais para os arcos SVG em telas médias/grandes
  const orderedTokens = [...passage.tokens].sort((a, b) =>
    isRtl ? b.originalOrder - a.originalOrder : a.originalOrder - b.originalOrder,
  );
  const indexById = new Map(orderedTokens.map((t, idx) => [t.id, idx]));
  const totalCols = Math.max(1, orderedTokens.length);

  return (
    <div className="space-y-6">
      {/* 1. Mapa visual de orações (Principais, Coordenadas e Subordinadas) */}
      <section className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--dalet-border)] pb-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--dalet-gold)]">
              Estrutura das Cláusulas
            </p>
            <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
              Orações Principais, Coordenadas e Subordinadas
            </h3>
          </div>
          <span className="font-mono text-xs tabular-nums text-[var(--dalet-text-subtle)]">
            {passage.clauses.length} cláusula(s)
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {passage.clauses.map((clause) => {
            const isSelected =
              selected?.kind === 'clause' && selected.clause.id === clause.id;
            const isSub = clause.kind === 'Oração Subordinada';

            return (
              <button
                key={clause.id}
                type="button"
                onClick={() => onSelect({ kind: 'clause', clause })}
                className={[
                  'w-full rounded-md border p-4 text-left transition-colors',
                  isSub ? 'sm:ml-6 sm:w-[calc(100%-1.5rem)]' : '',
                  isSelected
                    ? 'border-[var(--dalet-olive)] bg-[var(--dalet-surface-subtle)]'
                    : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] hover:border-[var(--dalet-border-strong)]',
                ].join(' ')}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[var(--dalet-gold)]">
                      {clause.code}
                    </span>
                    <span className="text-xs font-semibold text-[var(--dalet-olive)]">
                      {clause.kind}
                    </span>
                  </div>
                  <span className="text-[11px] text-[var(--dalet-text-subtle)]">
                    Clique para explicação contextual
                  </span>
                </div>

                <p
                  dir={isRtl ? 'rtl' : 'ltr'}
                  lang={isRtl ? 'he' : 'el'}
                  className="dalet-serif mt-1.5 text-lg font-medium text-[var(--dalet-text)]"
                >
                  {clause.title}
                </p>
                <p className="mt-1 text-xs text-[var(--dalet-text-muted)]">
                  {clause.verbalConstruction}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Diagrama conectado de palavras e dependências sintáticas */}
      <section className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--dalet-border)] pb-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--dalet-gold)]">
              Relações Sintáticas Conectadas · Ordem Original (
              {isRtl ? 'RTL Hebraico' : 'LTR Grego'})
            </p>
            <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
              Diagrama de Funções & Dependências
            </h3>
          </div>
          <span className="text-xs text-[var(--dalet-text-subtle)]">
            Selecione qualquer palavra ou relação abaixo
          </span>
        </div>

        {/* Camada SVG com arcos de dependência em telas médias/grandes */}
        <div className="mt-4 hidden md:block">
          <svg
            viewBox="0 0 1000 92"
            className="h-24 w-full overflow-visible"
            aria-hidden="true"
          >
            {passage.relations.map((rel, idx) => {
              const fromIdx = indexById.get(rel.fromTokenId);
              const toIdx = indexById.get(rel.toTokenId);
              if (fromIdx === undefined || toIdx === undefined) return null;

              const x1 = ((fromIdx + 0.5) / totalCols) * 1000;
              const x2 = ((toIdx + 0.5) / totalCols) * 1000;
              const midX = (x1 + x2) / 2;
              const span = Math.abs(x2 - x1);
              const arcY = Math.max(12, 82 - Math.min(68, span * 0.14 + idx * 6));

              const isRelActive =
                (selected?.kind === 'relation' && selected.relation.id === rel.id) ||
                (selected?.kind === 'token' &&
                  (rel.fromTokenId === selected.token.id ||
                    rel.toTokenId === selected.token.id));

              return (
                <path
                  key={rel.id}
                  d={`M ${x1} 86 Q ${midX} ${arcY} ${x2} 86`}
                  fill="none"
                  stroke={isRelActive ? '#2C3B24' : '#C4A259'}
                  strokeWidth={isRelActive ? 2.4 : 1.35}
                  strokeOpacity={isRelActive ? 1 : 0.65}
                  strokeDasharray={isRelActive ? undefined : '4 3'}
                />
              );
            })}
          </svg>
        </div>

        {/* Grade alinhada dos constituintes na ordem exibida */}
        <div
          className="mt-1 grid gap-2.5"
          style={{
            gridTemplateColumns: `repeat(${Math.min(totalCols, 4)}, minmax(0, 1fr))`,
          }}
        >
          {orderedTokens.map((token) => {
            const isSelected =
              selected?.kind === 'token' && selected.token.id === token.id;
            const isRelated = highlightedTokenIds.has(token.id);

            return (
              <button
                key={token.id}
                type="button"
                onClick={() => onSelect({ kind: 'token', token })}
                className={[
                  'flex flex-col justify-between rounded-md border p-3 text-left transition-colors',
                  isSelected
                    ? 'border-[var(--dalet-olive)] bg-[var(--dalet-olive)] text-[var(--dalet-on-olive)]'
                    : isRelated
                      ? 'border-[var(--dalet-gold)] bg-[var(--dalet-surface-subtle)] text-[var(--dalet-text)]'
                      : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-text)] hover:border-[var(--dalet-border-strong)]',
                ].join(' ')}
              >
                <div className="flex items-center justify-between gap-1 text-[10px]">
                  <span
                    className={
                      isSelected
                        ? 'font-mono text-[var(--dalet-on-olive)]/80'
                        : 'font-mono text-[var(--dalet-text-subtle)]'
                    }
                  >
                    #{token.originalOrder}
                  </span>
                  <span
                    className={
                      isSelected
                        ? 'font-medium text-[var(--dalet-on-olive)]'
                        : 'font-medium text-[var(--dalet-gold)]'
                    }
                  >
                    {token.syntacticRole}
                  </span>
                </div>

                <p
                  dir={isRtl ? 'rtl' : 'ltr'}
                  lang={isRtl ? 'he' : 'el'}
                  className="dalet-serif mt-1.5 text-xl font-semibold leading-snug"
                >
                  {token.surfaceForm}
                </p>

                <div className="mt-1.5 space-y-0.5 text-xs">
                  <p
                    className={
                      isSelected
                        ? 'font-medium text-[var(--dalet-on-olive)]'
                        : 'font-medium text-[var(--dalet-text)]'
                    }
                  >
                    {token.portugueseGloss}
                  </p>
                  <p
                    className={
                      isSelected
                        ? 'font-mono text-[10px] text-[var(--dalet-on-olive)]/75'
                        : 'font-mono text-[10px] text-[var(--dalet-text-subtle)]'
                    }
                  >
                    {token.morphTag}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Lista interativa de conexões entre palavras */}
        <div className="mt-6 border-t border-[var(--dalet-border)] pt-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--dalet-text)]">
            <GitFork className="h-3.5 w-3.5 text-[var(--dalet-olive)]" strokeWidth={1.75} />
            <span>Conexões Direcionadas entre Palavras e Cláusulas</span>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {passage.relations.map((rel) => {
              const fromTok = tokenMap.get(rel.fromTokenId);
              const toTok = tokenMap.get(rel.toTokenId);
              const isSelected =
                selected?.kind === 'relation' && selected.relation.id === rel.id;

              return (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelect({ kind: 'relation', relation: rel })}
                  className={[
                    'rounded-md border p-3 text-left transition-colors',
                    isSelected
                      ? 'border-[var(--dalet-olive)] bg-[var(--dalet-surface-subtle)]'
                      : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] hover:border-[var(--dalet-border-strong)]',
                  ].join(' ')}
                >
                  <p className="text-[11px] font-semibold text-[var(--dalet-gold)]">
                    {rel.relationLabel}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-medium text-[var(--dalet-text)]">
                    <span dir={isRtl ? 'rtl' : 'ltr'} lang={isRtl ? 'he' : 'el'}>
                      {fromTok?.surfaceForm ?? rel.fromTokenId}
                    </span>
                    <ArrowRight className="h-3 w-3 shrink-0 text-[var(--dalet-text-subtle)]" />
                    <span dir={isRtl ? 'rtl' : 'ltr'} lang={isRtl ? 'he' : 'el'}>
                      {toTok?.surfaceForm ?? rel.toTokenId}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
