import { getFeastsByIds } from './calendarProvider';
import type { BiblicalFeastEntry, BiblicalMonthEntry } from './contracts';

interface CalendarAnnualTimelineProps {
  months: BiblicalMonthEntry[];
  allFeasts: BiblicalFeastEntry[];
  selectedFeastId: string;
  onSelectFeast: (feast: BiblicalFeastEntry) => void;
}

export function CalendarAnnualTimeline({
  months,
  allFeasts,
  selectedFeastId,
  onSelectFeast,
}: CalendarAnnualTimelineProps) {
  const recurringCycles = allFeasts.filter(
    (f) => f.category === 'ciclo_semanal_anual',
  );

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-[#E5E3DC] bg-white p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A6843E]">
          Linha do Tempo Anual
        </p>
        <h2 className="mt-1 font-serif text-2xl font-semibold text-[#1E241C]">
          Ciclo Litúrgico, Agrícola e Climático ao Longo do Ano Bíblico
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#52564E]">
          Sequência dos doze meses lunissolares a partir de Abibe/Nisã (primavera, Êx 12:2),
          articulando as chuvas temporãs e serôdias, as colheitas da Terra de Israel e as
          convocações sagradas de Levítico 23.
        </p>

        {/* Faixa horizontal condensada dos 12 meses */}
        <div className="mt-4 overflow-x-auto pb-2">
          <div className="flex min-w-[780px] gap-1.5">
            {months.map((month) => {
              const monthFeasts = getFeastsByIds(month.feastIds);
              const hasSelectedFeast = monthFeasts.some(
                (f) => f.id === selectedFeastId,
              );

              return (
                <div
                  key={`strip-${month.sacredOrder}`}
                  className={`flex-1 rounded-lg border p-2 text-center ${
                    hasSelectedFeast
                      ? 'border-[#1A524F] bg-[#EEF6F5]'
                      : monthFeasts.length > 0
                        ? 'border-[#D5CEBC] bg-[#FAF8F2]'
                        : 'border-[#ECE9E0] bg-white'
                  }`}
                >
                  <div className="font-mono text-[11px] font-semibold tabular-nums text-[#2C3B24]">
                    {month.sacredOrder}º
                  </div>
                  <div className="mt-0.5 truncate text-xs font-semibold text-[#1E241C]">
                    {month.postExilicName.split(' ')[0]}
                  </div>
                  <div className="mt-1 text-[10px] text-[#6B6F66]">
                    {monthFeasts.length > 0
                      ? `${monthFeasts.length} sol.`
                      : 'Regular'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Linha do tempo vertical detalhada */}
        <ol className="relative mt-5 space-y-3 border-l border-[#D8D3C4] pl-5">
          {months.map((month) => {
            const monthFeasts = getFeastsByIds(month.feastIds);

            return (
              <li key={`tl-${month.sacredOrder}`} className="relative">
                <span
                  aria-hidden="true"
                  className={`absolute -left-[26px] top-3 h-3 w-3 rounded-sm border border-white ${
                    monthFeasts.length > 0 ? 'bg-[#1A524F]' : 'bg-[#A6843E]'
                  }`}
                />
                <div className="rounded-xl border border-[#E5E3DC] bg-[#FCFAF6] p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <span className="rounded-md bg-[#2C3B24] px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-white">
                        {month.sacredOrder}º Mês · {month.civilOrder}º Civil
                      </span>
                      <h3 className="font-serif text-lg font-semibold text-[#1E241C]">
                        {month.postExilicName}
                      </h3>
                      {month.preExilicName && (
                        <span className="text-xs text-[#6B6F66]">
                          ({month.preExilicName})
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-medium text-[#7A5B1A]">
                      {month.gregorianApprox} · {month.seasonLabel}
                    </span>
                  </div>

                  <div className="mt-2 grid gap-2 text-xs text-[#4A4E46] md:grid-cols-2">
                    <p>
                      <strong className="font-semibold text-[#2C3B24]">
                        Agricultura:
                      </strong>{' '}
                      {month.agriculturalCycle}
                    </p>
                    <p>
                      <strong className="font-semibold text-[#2C3B24]">
                        Ciclo Natural:
                      </strong>{' '}
                      {month.naturalCycleNote}
                    </p>
                  </div>

                  {monthFeasts.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2 border-t border-[#ECE8DD] pt-2.5">
                      {monthFeasts.map((feast) => {
                        const isSelected = feast.id === selectedFeastId;
                        return (
                          <button
                            key={`tl-feast-${feast.id}`}
                            type="button"
                            onClick={() => onSelectFeast(feast)}
                            className={`rounded-md border px-3 py-1.5 text-left transition-colors ${
                              isSelected
                                ? 'border-[#1A524F] bg-[#1A524F] text-white'
                                : 'border-[#D5CEBC] bg-white text-[#1E241C] hover:border-[#A6843E]'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold">
                                {feast.name}
                              </span>
                              <span
                                dir="rtl"
                                className={`font-serif text-xs ${
                                  isSelected ? 'text-[#E7F2F0]' : 'text-[#1A524F]'
                                }`}
                              >
                                {feast.hebrewName}
                              </span>
                            </div>
                            <div
                              className={`mt-0.5 text-[11px] ${
                                isSelected ? 'text-[#D6EAE7]' : 'text-[#6B6F66]'
                              }`}
                            >
                              {feast.biblicalTiming}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Ciclos semanais, septenais e quinquagenários */}
      {recurringCycles.length > 0 && (
        <section className="rounded-xl border border-[#E5E3DC] bg-white p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A6843E]">
            Macro-Ciclos Bíblicos
          </p>
          <h3 className="mt-1 font-serif text-xl font-semibold text-[#1E241C]">
            Ritmo de 7 Dias, 7 Anos e 50 Anos (Êxodo 23 · Levítico 23 &amp; 25)
          </h3>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {recurringCycles.map((cycle) => {
              const isSelected = cycle.id === selectedFeastId;
              return (
                <button
                  key={`macro-${cycle.id}`}
                  type="button"
                  onClick={() => onSelectFeast(cycle)}
                  className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                    isSelected
                      ? 'border-[#1A524F] bg-[#EEF6F5]'
                      : 'border-[#E5E3DC] bg-[#FAF8F2] hover:border-[#A6843E] hover:bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#A6843E]">
                        {cycle.categoryLabel}
                      </span>
                      <span dir="rtl" className="font-serif text-base text-[#1A524F]">
                        {cycle.hebrewName}
                      </span>
                    </div>
                    <h4 className="mt-1 font-serif text-lg font-semibold text-[#1E241C]">
                      {cycle.name}
                    </h4>
                    <p className="mt-1 text-xs font-medium text-[#52564E]">
                      {cycle.biblicalTiming}
                    </p>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#4A4E46]">
                    {cycle.seasonAndAgriculture}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
