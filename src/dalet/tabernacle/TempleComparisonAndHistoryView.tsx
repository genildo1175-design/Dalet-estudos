import type {
  ConstructionHistoryEntry,
  TabernacleHostBridge,
  TempleComparisonRow,
} from './contracts';

interface TempleComparisonTableProps {
  rows: TempleComparisonRow[];
}

export function TempleComparisonTable({ rows }: TempleComparisonTableProps) {
  return (
    <section
      aria-labelledby="comparacao-templos-heading"
      className="rounded-xl border border-[#E5E3DC] bg-white p-5 space-y-4 dark:border-[#323B36] dark:bg-[#1D2320]"
    >
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
          Quadro Comparativo Estrutural
        </p>
        <h2
          id="comparacao-templos-heading"
          className="mt-1 font-serif text-2xl font-semibold text-[#1E241C] dark:text-[#F0EDE4]"
        >
          Comparação entre Tabernáculo e Templos Bíblicos
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
          Contraste sistemático entre o santuário portátil do Sinai e as três fases históricas do
          Templo em Jerusalém: Salomão, Pós-Exílico (Zorobabel) e Herodes.
        </p>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[#E5E3DC] dark:border-[#323B36]">
        <table className="w-full min-w-[760px] border-collapse text-left text-xs leading-relaxed">
          <thead>
            <tr className="border-b border-[#E5E3DC] bg-[#FAF8F2] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#2C3B24] dark:border-[#323B36] dark:bg-[#242B27] dark:text-[#82D0C2]">
              <th className="w-[18%] px-3.5 py-3">Critério</th>
              <th className="w-[20%] px-3.5 py-3">Tabernáculo</th>
              <th className="w-[20%] px-3.5 py-3">Templo de Salomão</th>
              <th className="w-[21%] px-3.5 py-3">Templo Pós-Exílico</th>
              <th className="w-[21%] px-3.5 py-3">Templo de Herodes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFECE4] text-[#383C34] dark:divide-[#323B36] dark:text-[#D5DAD2]">
            {rows.map((row) => (
              <tr key={row.criterion} className="align-top hover:bg-[#FCFBF8] dark:hover:bg-[#242B27]">
                <th scope="row" className="px-3.5 py-3 font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
                  {row.criterion}
                </th>
                <td className="px-3.5 py-3 tabular-nums">{row.tabernacle}</td>
                <td className="px-3.5 py-3 tabular-nums">{row.solomonTemple}</td>
                <td className="px-3.5 py-3 tabular-nums">{row.postExilicTemple}</td>
                <td className="px-3.5 py-3 tabular-nums">{row.herodTemple}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

interface ConstructionHistoryTimelineProps {
  entries: ConstructionHistoryEntry[];
  hostBridge: TabernacleHostBridge;
}

export function ConstructionHistoryTimeline({
  entries,
  hostBridge,
}: ConstructionHistoryTimelineProps) {
  return (
    <section
      aria-labelledby="historico-construcoes-heading"
      className="rounded-xl border border-[#E5E3DC] bg-white p-5 space-y-4 dark:border-[#323B36] dark:bg-[#1D2320]"
    >
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
          Diacronia Arquitetônica
        </p>
        <h2
          id="historico-construcoes-heading"
          className="mt-1 font-serif text-2xl font-semibold text-[#1E241C] dark:text-[#F0EDE4]"
        >
          Histórico das Construções, Destruições e Reconstruções
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#52564E] dark:text-[#C2C7C0]">
          Trajetória histórica desde a ereção da Tenda da Congregação no deserto do Sinai até a
          demolição romana do complexo herodiano em 70 d.C.
        </p>
      </div>

      <ol className="relative space-y-4 border-l border-[#D8D3C4] pl-5 dark:border-[#424E47]">
        {entries.map((entry) => (
          <li key={entry.id} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[26px] top-3.5 h-3 w-3 rounded-sm border border-white bg-[#2C3B24] dark:border-[#1D2320] dark:bg-[#6BC2B2]"
            />
            <article className="rounded-xl border border-[#E5E3DC] bg-[#FCFAF6] p-4 space-y-2 dark:border-[#323B36] dark:bg-[#242B27]">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-serif text-xl font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
                  {entry.title}
                </h3>
                <span className="font-mono text-xs font-medium tabular-nums text-[#8B6B2B] dark:text-[#DFB85C]">
                  {entry.periodLabel}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-[#383C34] dark:text-[#D5DAD2]">
                {entry.textualAndHistoricalSummary}
              </p>

              <p className="rounded-md border border-[#E4DEC9] bg-[#FAF7EE] px-3 py-2 text-xs text-[#4E4A3E] dark:border-[#594722] dark:bg-[#282215] dark:text-[#EFE4CA]">
                <strong className="font-semibold text-[#2C3B24] dark:text-[#DFB85C]">Base Documental:</strong>{' '}
                {entry.epistemicNote}
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {entry.references.map((ref) => (
                  <button
                    key={`${entry.id}-${ref.bookId}-${ref.chapter}-${ref.verse}`}
                    type="button"
                    onClick={() =>
                      hostBridge.openVerseInReader({
                        bookId: ref.bookId,
                        bookName: ref.bookName,
                        chapter: ref.chapter,
                        verse: ref.verse,
                        elementName: entry.title,
                      })
                    }
                    className="rounded-md border border-[#D4D0C5] bg-white px-2.5 py-1 text-xs font-medium text-[#1A524F] transition-colors hover:border-[#1A524F] hover:bg-[#EEF6F5] cursor-pointer dark:border-[#3A453F] dark:bg-[#1D2320] dark:text-[#6BC2B2] dark:hover:border-[#6BC2B2] dark:hover:bg-[#1D312D]"
                  >
                    {ref.bookName} {ref.chapter}:{ref.verse} — {ref.note}
                  </button>
                ))}
              </div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
