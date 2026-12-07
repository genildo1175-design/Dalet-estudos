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
      <div className="rounded-xl border border-[#E5E3DC] bg-white p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A6843E]">
              Metodologia Cronológica
            </p>
            <h2
              id="sistemas-calendario-heading"
              className="mt-1 font-serif text-2xl font-semibold text-[#1E241C]"
            >
              Calendário Bíblico vs. Judaico Rabínico vs. Gregoriano
            </h2>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#52564E]">
              A comparação abaixo evita anacronismos históricos ao distinguir a contagem lunissolar
              observacional descrita nas Escrituras, o sistema matemático rabínico consolidado no
              século IV d.C. e o calendário solar civil contemporâneo.
            </p>
          </div>
          <div className="shrink-0 rounded-lg border border-[#E5E3DC] bg-[#F8F6EF] px-3 py-2 text-xs text-[#4A4E46]">
            <span className="font-semibold text-[#2C3B24]">Princípio Crítico:</span>{' '}
            Equivalências gregorianas variam de ano para ano (~11 dias de diferença lunar/solar).
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {systems.map((sys) => {
          const accentHeader =
            sys.id === 'biblico'
              ? 'bg-[#2C3B24] text-white'
              : sys.id === 'rabinico'
                ? 'bg-[#1A524F] text-white'
                : 'bg-[#3C4148] text-white';

          return (
            <article
              key={sys.id}
              className="flex flex-col overflow-hidden rounded-xl border border-[#E5E3DC] bg-white"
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

              <div className="flex-1 space-y-3.5 p-4 text-sm text-[#3F433B]">
                <div>
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#787B72]">
                    Base Astronômica
                  </h4>
                  <p className="mt-1 font-medium text-[#1E241C]">{sys.basisLabel}</p>
                </div>

                <div className="border-t border-[#EFECE4] pt-3">
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#787B72]">
                    Início do Ano
                  </h4>
                  <p className="mt-1 leading-relaxed">{sys.yearStart}</p>
                </div>

                <div className="border-t border-[#EFECE4] pt-3">
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#787B72]">
                    Estrutura dos Meses
                  </h4>
                  <p className="mt-1 leading-relaxed">{sys.monthStructure}</p>
                </div>

                <div className="border-t border-[#EFECE4] pt-3">
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#787B72]">
                    Ajuste / Intercalação
                  </h4>
                  <p className="mt-1 leading-relaxed">{sys.leapAdjustment}</p>
                </div>

                <div className="border-t border-[#EFECE4] pt-3">
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#787B72]">
                    Distinções Históricas
                  </h4>
                  <ul className="mt-1.5 space-y-1.5 text-[13px] leading-relaxed text-[#4E524A]">
                    {sys.keyDistinctions.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-sm bg-[#A6843E]" />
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

      <div className="rounded-xl border border-[#DFD8C5] bg-[#FAF8F2] p-4 text-xs leading-relaxed text-[#524E42]">
        <strong className="font-semibold text-[#2C3B24]">Nota de Rigor Histórico:</strong>{' '}
        As datas históricas exatas (ex.: o ano e dia gregoriano preciso da crucificação ou do
        Êxodo) dependem da reconstrução da visibilidade lunar antiga, de tabelas astronômicas e de
        modelos cronológicos distintos. Esta ferramenta apresenta as faixas sazonais e as
        estruturas textuais sem impor datas discutidas como fatos absolutos.
      </div>
    </section>
  );
}
