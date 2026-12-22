import { getRelatedSymbols } from './symbolismProvider';
import type { BiblicalSymbolEntry, SymbolismHostBridge } from './contracts';
import { useDaletWindowMode } from '../ui/DaletBottomSheet';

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
  // Na janela da web (popup/gaveta/tela cheia) quem rola é o corpo
  // da casca: o sticky com altura e rolagem próprias do `xl:` —
  // pensado para coluna fixa da página — viraria segunda rolagem
  // dentro dela, com teto maior que o corpo do popup.
  const { isWeb } = useDaletWindowMode();

  if (!entry) {
    return (
      <aside className="rounded-xl border border-[#E5E3DC] bg-white p-6 text-center xl:sticky xl:top-4 dark:border-[#323B36] dark:bg-[#1D2320]">
        <p className="font-serif text-lg font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
          Nenhum símbolo selecionado
        </p>
        <p className="mt-1.5 text-sm text-[#52564E] dark:text-[#C2C7C0]">
          Selecione um símbolo, número ou relação tipológica à esquerda para abrir a ficha analítica completa.
        </p>
      </aside>
    );
  }

  const relatedSymbols = getRelatedSymbols(entry.relatedIds);

  return (
    <aside
      aria-labelledby="symbol-dossier-heading"
      className={`space-y-4 rounded-xl border border-[#E5E3DC] bg-white p-5 ${
        isWeb
          ? ''
          : 'xl:sticky xl:top-4 xl:max-h-[calc(100vh-2rem)] xl:overflow-y-auto'
      } dark:border-[#323B36] dark:bg-[#1D2320]`}
    >
      {/* Cabeçalho sem pílulas decorativas */}
      <div className="border-b border-[#ECE8DD] pb-4 dark:border-[#323B36]">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
            {entry.categoryLabel}
          </span>
          {entry.numericKeys && entry.numericKeys.length > 0 && (
            <span className="font-mono text-xs font-semibold tabular-nums text-[#2C3B24] dark:text-[#6BC2B2]">
              Números: {entry.numericKeys.join(' · ')}
            </span>
          )}
        </div>

        <h2
          id="symbol-dossier-heading"
          className="mt-1.5 font-serif text-2xl font-semibold leading-snug text-[#1E241C] dark:text-[#F0EDE4]"
        >
          {entry.title}
        </h2>

        <p className="mt-1.5 font-mono text-xs leading-relaxed text-[#52564E] dark:text-[#9AA39C]">
          {entry.hebrewAndGreekTerms}
        </p>

        <p className="mt-2.5 text-sm leading-relaxed text-[#383C34] dark:text-[#D5DAD2]">
          {entry.summary}
        </p>
      </div>

      {/* Separação Epistêmica em 3 Níveis */}
      <div className="space-y-3">
        <div className="rounded-lg border border-[#D4E2DC] bg-[#F4F9F6] p-3.5 dark:border-[#314A43] dark:bg-[#192824]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#2C3B24] dark:text-[#6BC2B2]">
            1. Simbolismo Explícito no Texto
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#25312D] dark:text-[#CDE0D9]">
            {entry.explicitTextualSymbolism}
          </p>
        </div>

        <div className="rounded-lg border border-[#E5DEC9] bg-[#FBF9F3] p-3.5 dark:border-[#594722] dark:bg-[#282215]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8F6C24] dark:text-[#DFB85C]">
            2. Padrões Interpretativos e Tipológicos
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#3B3629] dark:text-[#EFE4CA]">
            {entry.interpretivePatterns}
          </p>
        </div>

        <div className="rounded-lg border border-[#E4D5CF] bg-[#FCF7F5] p-3.5 dark:border-[#5D362E] dark:bg-[#2B1B19]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#844332] dark:text-[#F09B8C]">
            3. Limites, Especulações e Uso Literal
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#412E28] dark:text-[#E8CAC2]">
            {entry.speculationsAndLimits}
          </p>
        </div>
      </div>

      {/* Paralelos entre Livros */}
      <div className="border-t border-[#ECE8DD] pt-3.5 dark:border-[#323B36]">
        <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2C3B24] dark:text-[#DFB85C]">
          Paralelos entre Livros
        </h3>
        <div className="mt-2 space-y-1.5">
          {entry.bookParallels.map((parallel) => (
            <div
              key={parallel}
              className="rounded-md border border-[#E5E3DC] bg-[#FAF9F5] px-2.5 py-1.5 text-xs text-[#383C34] dark:border-[#323B36] dark:bg-[#242B27] dark:text-[#D5DAD2]"
            >
              {parallel}
            </div>
          ))}
        </div>
      </div>

      {/* Relações Temáticas Clicáveis */}
      {relatedSymbols.length > 0 && (
        <div className="border-t border-[#ECE8DD] pt-3.5 dark:border-[#323B36]">
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2C3B24] dark:text-[#DFB85C]">
            Conexões Temáticas Relacionadas
          </h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {relatedSymbols.map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => onSelectSymbol(rel)}
                className="whitespace-nowrap rounded-md border border-[#D4DDD9] bg-[#F5F9F7] px-2.5 py-1.5 text-xs font-medium text-[#2C3B24] transition-colors hover:border-[#2C3B24] hover:bg-[#EAF2EE] cursor-pointer dark:border-[#314A43] dark:bg-[#192824] dark:text-[#6BC2B2] dark:hover:border-[#6BC2B2] dark:hover:bg-[#213630]"
              >
                {rel.categoryLabel.replace(/^\d+\.\s*/, '')} →
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Comparação entre Interpretações */}
      <div className="border-t border-[#ECE8DD] pt-3.5 dark:border-[#323B36]">
        <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2C3B24] dark:text-[#DFB85C]">
          Comparação entre Interpretações
        </h3>
        <div className="mt-2 space-y-2">
          {entry.interpretations.map((item) => (
            <div
              key={item.tradition}
              className="rounded-lg border border-[#E5E3DC] bg-[#FCFAF6] p-3 dark:border-[#323B36] dark:bg-[#242B27]"
            >
              <p className="text-xs font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
                {item.tradition}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
                {item.reading}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Referências Cruzadas e Ocorrências Clicáveis */}
      <div className="border-t border-[#ECE8DD] pt-3.5 dark:border-[#323B36]">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2C3B24] dark:text-[#DFB85C]">
            Ocorrências e Referências Cruzadas
          </h3>
          <span className="font-mono text-[11px] tabular-nums text-[#787B72] dark:text-[#9AA39C]">
            {entry.occurrences.length} passagens
          </span>
        </div>

        <div className="mt-2.5 space-y-2">
          {entry.occurrences.map((occ) => (
            <div
              key={`${occ.bookId}-${occ.chapter}-${occ.verse}`}
              className="rounded-lg border border-[#E5E3DC] bg-[#FAF9F5] p-3 text-xs dark:border-[#323B36] dark:bg-[#242B27]"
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
                  className="font-semibold text-[#2C3B24] hover:underline cursor-pointer dark:text-[#6BC2B2]"
                >
                  {occ.bookName} {occ.chapter}:{occ.verse} →
                </button>
                <span className="text-[11px] font-medium text-[#787B72] dark:text-[#9AA39C]">
                  {occ.stage}
                </span>
              </div>
              <p className="mt-1 leading-relaxed text-[#383C34] dark:text-[#D5DAD2]">
                {occ.contextSummary}
              </p>
              <p className="mt-1 text-[11px] italic text-[#6B6F66] dark:text-[#9AA39C]">
                {occ.literalOrSymbolicNote}
              </p>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
