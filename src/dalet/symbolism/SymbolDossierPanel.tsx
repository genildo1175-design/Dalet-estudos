import { getRelatedSymbols } from './symbolismProvider';
import type { BiblicalSymbolEntry, SymbolismHostBridge } from './contracts';

interface SymbolDossierPanelProps {
  entry: BiblicalSymbolEntry | null;
  onSelectSymbol: (symbol: BiblicalSymbolEntry) => void;
  hostBridge: SymbolismHostBridge;
}

export function SymbolDossierPanel({
  entry,
  onSelectSymbol,
  hostBridge,
}: SymbolDossierPanelProps) {
  if (!entry) {
    return (
      <aside className="rounded-xl border border-[#E5E3DC] bg-white p-6 text-center xl:sticky xl:top-4">
        <p className="font-serif text-lg font-semibold text-[#1E241C]">
          Nenhum símbolo selecionado
        </p>
        <p className="mt-1.5 text-sm text-[#52564E]">
          Selecione um símbolo, número ou relação tipológica à esquerda para abrir a ficha analítica completa.
        </p>
      </aside>
    );
  }

  const relatedSymbols = getRelatedSymbols(entry.relatedIds);

  return (
    <aside
      aria-labelledby="symbol-dossier-heading"
      className="space-y-4 rounded-xl border border-[#E5E3DC] bg-white p-5 xl:sticky xl:top-4 xl:max-h-[calc(100vh-2rem)] xl:overflow-y-auto"
    >
      {/* Cabeçalho sem pílulas decorativas */}
      <div className="border-b border-[#ECE8DD] pb-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A6843E]">
            {entry.categoryLabel}
          </span>
          {entry.numericKeys && entry.numericKeys.length > 0 && (
            <span className="font-mono text-xs font-semibold tabular-nums text-[#1A524F]">
              Números: {entry.numericKeys.join(' · ')}
            </span>
          )}
        </div>

        <h2
          id="symbol-dossier-heading"
          className="mt-1.5 font-serif text-2xl font-semibold leading-snug text-[#1E241C]"
        >
          {entry.title}
        </h2>

        <p className="mt-1.5 font-mono text-xs leading-relaxed text-[#52564E]">
          {entry.hebrewAndGreekTerms}
        </p>

        <p className="mt-2.5 text-sm leading-relaxed text-[#383C34]">
          {entry.summary}
        </p>
      </div>

      {/* Separação Epistêmica em 3 Níveis */}
      <div className="space-y-3">
        <div className="rounded-lg border border-[#D4E2DC] bg-[#F4F9F6] p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1A524F]">
            1. Simbolismo Explícito no Texto
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#25312D]">
            {entry.explicitTextualSymbolism}
          </p>
        </div>

        <div className="rounded-lg border border-[#E5DEC9] bg-[#FBF9F3] p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8F6C24]">
            2. Padrões Interpretativos e Tipológicos
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#3B3629]">
            {entry.interpretivePatterns}
          </p>
        </div>

        <div className="rounded-lg border border-[#E4D5CF] bg-[#FCF7F5] p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#844332]">
            3. Limites, Especulações e Uso Literal
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#412E28]">
            {entry.speculationsAndLimits}
          </p>
        </div>
      </div>

      {/* Paralelos entre Livros */}
      <div className="border-t border-[#ECE8DD] pt-3.5">
        <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2C3B24]">
          Paralelos entre Livros
        </h3>
        <div className="mt-2 space-y-1.5">
          {entry.bookParallels.map((parallel) => (
            <div
              key={parallel}
              className="rounded-md border border-[#E5E3DC] bg-[#FAF9F5] px-2.5 py-1.5 text-xs text-[#383C34]"
            >
              {parallel}
            </div>
          ))}
        </div>
      </div>

      {/* Relações Temáticas Clicáveis */}
      {relatedSymbols.length > 0 && (
        <div className="border-t border-[#ECE8DD] pt-3.5">
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2C3B24]">
            Conexões Temáticas Relacionadas
          </h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {relatedSymbols.map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => onSelectSymbol(rel)}
                className="whitespace-nowrap rounded-md border border-[#D4DDD9] bg-[#F5F9F7] px-2.5 py-1.5 text-xs font-medium text-[#1A524F] transition-colors hover:border-[#1A524F] hover:bg-[#EAF2EE] cursor-pointer"
              >
                {rel.categoryLabel.replace(/^\d+\.\s*/, '')} →
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Comparação entre Interpretações */}
      <div className="border-t border-[#ECE8DD] pt-3.5">
        <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2C3B24]">
          Comparação entre Interpretações
        </h3>
        <div className="mt-2 space-y-2">
          {entry.interpretations.map((item) => (
            <div
              key={item.tradition}
              className="rounded-lg border border-[#E5E3DC] bg-[#FCFAF6] p-3"
            >
              <p className="text-xs font-semibold text-[#1E241C]">
                {item.tradition}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#52564E]">
                {item.reading}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Referências Cruzadas e Ocorrências Clicáveis */}
      <div className="border-t border-[#ECE8DD] pt-3.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2C3B24]">
            Ocorrências e Referências Cruzadas
          </h3>
          <span className="font-mono text-[11px] tabular-nums text-[#787B72]">
            {entry.occurrences.length} passagens
          </span>
        </div>

        <div className="mt-2.5 space-y-2">
          {entry.occurrences.map((occ) => (
            <div
              key={`${occ.bookId}-${occ.chapter}-${occ.verse}`}
              className="rounded-lg border border-[#E5E3DC] bg-[#FAF9F5] p-3 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    hostBridge.openVerseInReader({
                      bookId: occ.bookId,
                      bookName: occ.bookName,
                      chapter: occ.chapter,
                      verse: occ.verse,
                      symbolTitle: entry.title,
                    })
                  }
                  className="font-semibold text-[#1A524F] hover:underline cursor-pointer"
                >
                  {occ.bookName} {occ.chapter}:{occ.verse} →
                </button>
                <span className="text-[11px] font-medium text-[#787B72]">
                  {occ.stage}
                </span>
              </div>
              <p className="mt-1 leading-relaxed text-[#383C34]">
                {occ.contextSummary}
              </p>
              <p className="mt-1 text-[11px] italic text-[#6B6F66]">
                {occ.literalOrSymbolicNote}
              </p>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
