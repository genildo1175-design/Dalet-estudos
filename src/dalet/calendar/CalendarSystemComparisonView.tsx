import type { CalendarSystemComparison } from './contracts';

interface CalendarSystemComparisonViewProps {
  systems: CalendarSystemComparison[];
}

export function CalendarSystemComparisonView({
  systems,
}: CalendarSystemComparisonViewProps) {
  return (
    <section
      aria-labelledby="sistemas-calendario-heading"
      className="space-y-4"
    >
      <div className="rounded-xl border border-[#E5E3DC] dark:border-[#323B36] bg-white dark:bg-[#1D2320] p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
              Metodologia Cronológica
            </p>
            <h2
              id="sistemas-calendario-heading"
              className="mt-1 font-serif text-2xl font-semibold text-[#1E241C] dark:text-[#F0EDE4]"
            >
              Calendário Bíblico vs. Judaico Rabínico vs. Gregoriano
            </h2>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#52564E] dark:text-[#B5BDB6]">
              A comparação abaixo evita anacronismos históricos ao distinguir a contagem lunissolar
              observacional descrita nas Escrituras, o sistema matemático rabínico consolidado no
              século IV d.C. e o calendário solar civil contemporâneo.
            </p>
          </div>
          <div className="shrink-0 rounded-lg border border-[#E5E3DC] dark:border-[#323B36] bg-[#F8F6EF] dark:bg-[#242B27] px-3 py-2 text-xs text-[#4A4E46] dark:text-[#C2C7C0]">
            <span className="font-semibold text-[#2C3B24] dark:text-[#82D0C2]">Princípio Crítico:</span>{' '}
            Equivalências gregorianas variam de ano para ano (~11 dias de diferença lunar/solar).
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {systems.map((sys) => {
          const accentHeader =
            sys.id === 'biblico'
              ? 'bg-[#2C3B24] dark:bg-[#24392F] text-white'
              : sys.id === 'rabinico'
                ? 'bg-[#1A524F] dark:bg-[#1E4745] text-white'
                : 'bg-[#3C4148] dark:bg-[#2E343B] text-white';

          return (
            <article
              key={sys.id}
              className="flex flex-col overflow-hidden rounded-xl border border-[#E5E3DC] dark:border-[#323B36] bg-white dark:bg-[#1D2320]"
            >
              <header className={`px-4 py-3.5 ${accentHeader}`}>
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] opacity-80">
                  {sys.id === 'biblico'
                    ? 'Sistema Primário das Escrituras'
                    : sys.id === 'rabinico'
                      ? 'Sistematização Pós-Templo'
                      : 'Referência Civil Contemporânea'}
                </p>
                <h3 className="mt-1 font-serif text-lg font-semibold leading-snug">
                  {sys.title}
                </h3>
              </header>

              <div className="flex-1 space-y-3.5 p-4 text-sm text-[#3F433B] dark:text-[#C8CEC8]">
                <div>
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#787B72] dark:text-[#9AA39C]">
                    Base Astronômica
                  </h4>
                  <p className="mt-1 font-medium text-[#1E241C] dark:text-[#F0EDE4]">{sys.basisLabel}</p>
                </div>

                <div className="border-t border-[#EFECE4] dark:border-[#323B36] pt-3">
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#787B72] dark:text-[#9AA39C]">
                    Início do Ano
                  </h4>
                  <p className="mt-1 leading-relaxed">{sys.yearStart}</p>
                </div>

                <div className="border-t border-[#EFECE4] dark:border-[#323B36] pt-3">
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#787B72] dark:text-[#9AA39C]">
                    Estrutura dos Meses
                  </h4>
                  <p className="mt-1 leading-relaxed">{sys.monthStructure}</p>
                </div>

                <div className="border-t border-[#EFECE4] dark:border-[#323B36] pt-3">
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#787B72] dark:text-[#9AA39C]">
                    Ajuste / Intercalação
                  </h4>
                  <p className="mt-1 leading-relaxed">{sys.leapAdjustment}</p>
                </div>

                <div className="border-t border-[#EFECE4] dark:border-[#323B36] pt-3">
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#787B72] dark:text-[#9AA39C]">
                    Distinções Históricas
                  </h4>
                  <ul className="mt-1.5 space-y-1.5 text-[13px] leading-relaxed text-[#4E524A] dark:text-[#B5BDB6]">
                    {sys.keyDistinctions.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-sm bg-[#A6843E] dark:bg-[#DFB85C]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="rounded-xl border border-[#DFD8C5] dark:border-[#594722] bg-[#FAF8F2] dark:bg-[#282215] p-4 text-xs leading-relaxed text-[#524E42] dark:text-[#EFE4CA]">
        <strong className="font-semibold text-[#2C3B24] dark:text-[#DFB85C]">Nota de Rigor Histórico:</strong>{' '}
        As datas históricas exatas (ex.: o ano e dia gregoriano preciso da crucificação ou do
        Êxodo) dependem da reconstrução da visibilidade lunar antiga, de tabelas astronômicas e de
        modelos cronológicos distintos. Esta ferramenta apresenta as faixas sazonais e as
        estruturas textuais sem impor datas discutidas como fatos absolutos.
      </div>
    </section>
  );
}
