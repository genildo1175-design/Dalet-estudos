import { useState } from 'react';
import { getFeastsByIds } from './calendarProvider';
import type {
  BiblicalFeastEntry,
  BiblicalMonthEntry,
  CalendarHostBridge,
} from './contracts';

interface CalendarVisualGridProps {
  months: BiblicalMonthEntry[];
  allFeasts: BiblicalFeastEntry[];
  selectedFeastId: string;
  onSelectFeast: (feast: BiblicalFeastEntry) => void;
  hostBridge: CalendarHostBridge;
  /** Mês em foco controlado pela revista (busca universal). */
  focusedMonthOrder?: number;
  onFocusMonth?: (sacredOrder: number) => void;
}

function getSeasonTone(seasonLabel: BiblicalMonthEntry['seasonLabel']): {
  badgeClass: string;
  dotClass: string;
  shortLabel: string;
} {
  if (seasonLabel.startsWith('Primavera')) {
    return {
      badgeClass: 'border-[#B9CEB2] dark:border-[#314A43] bg-[#EFF5EC] dark:bg-[#192824] text-[#2C3B24] dark:text-[#82D0C2]',
      dotClass: 'bg-[#466B36] dark:bg-[#6BC2B2]',
      shortLabel: 'Primavera',
    };
  }
  if (seasonLabel.startsWith('Verão')) {
    return {
      badgeClass: 'border-[#E2CFA0] dark:border-[#594722] bg-[#FBF6E8] dark:bg-[#282215] text-[#7A5B1A] dark:text-[#DFB85C]',
      dotClass: 'bg-[#A6843E] dark:bg-[#DFB85C]',
      shortLabel: 'Verão',
    };
  }
  if (seasonLabel.startsWith('Outono')) {
    return {
      badgeClass: 'border-[#B7D1CF] dark:border-[#314A43] bg-[#EEF6F5] dark:bg-[#192824] text-[#1A524F] dark:text-[#6BC2B2]',
      dotClass: 'bg-[#1A524F] dark:bg-[#6BC2B2]',
      shortLabel: 'Outono',
    };
  }
  return {
    badgeClass: 'border-[#C8D0DC] dark:border-[#3E4C5E] bg-[#F1F4F8] dark:bg-[#1E2630] text-[#35455C] dark:text-[#9BB5D6]',
    dotClass: 'bg-[#4B6180] dark:bg-[#7A98BF]',
    shortLabel: 'Inverno',
  };
}

export function CalendarVisualGrid({
  months,
  allFeasts,
  selectedFeastId,
  onSelectFeast,
  hostBridge,
  focusedMonthOrder: focusedMonthOrderProp,
  onFocusMonth,
}: CalendarVisualGridProps) {
  const [focusedMonthOrderLocal, setFocusedMonthOrderLocal] =
    useState<number>(1);
  const focusedMonthOrder = focusedMonthOrderProp ?? focusedMonthOrderLocal;
  const setFocusedMonthOrder = (sacredOrder: number) => {
    setFocusedMonthOrderLocal(sacredOrder);
    onFocusMonth?.(sacredOrder);
  };

  const focusedMonth =
    months.find((m) => m.sacredOrder === focusedMonthOrder) ?? months[0] ?? null;

  const recurringCycles = allFeasts.filter(
    (f) => f.category === 'ciclo_semanal_anual',
  );

  return (
    <div className="space-y-4">
      {/* Ciclos contínuos / plurianuais (Sábado, Shemitá, Jubileu) */}
      {recurringCycles.length > 0 && (
        <section
          aria-label="Ciclos sagrados semanais e plurianuais"
          className="rounded-xl border border-[#E5E3DC] dark:border-[#323B36] bg-white dark:bg-[#1D2320] p-4"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
                Ciclos Contínuos &amp; Plurianuais
              </p>
              <h2 className="font-serif text-lg font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
                Sábado Semanal, Anos Sabáticos e Jubileu
              </h2>
            </div>
            <span className="text-xs text-[#6B6F66] dark:text-[#A4ADA6]">
              Clique em um ciclo para abrir sua ficha completa
            </span>
          </div>

          <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
            {recurringCycles.map((cycle) => {
              const isSelected = cycle.id === selectedFeastId;
              return (
                <button
                  key={cycle.id}
                  type="button"
                  onClick={() => onSelectFeast(cycle)}
                  className={`flex flex-col items-start rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                    isSelected
                      ? 'border-[#1A524F] dark:border-[#6BC2B2] bg-[#EEF6F5] dark:bg-[#192824]'
                      : 'border-[#E5E3DC] dark:border-[#323B36] bg-[#FAF9F5] dark:bg-[#242B27] hover:border-[#A6843E] dark:hover:border-[#DFB85C] hover:bg-white dark:hover:bg-[#1D2320]'
                  }`}
                >
                  <div className="flex w-full items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
                      {cycle.name}
                    </span>
                    <span
                      dir="rtl"
                      className="font-serif text-sm text-[#1A524F] dark:text-[#6BC2B2]"
                    >
                      {cycle.hebrewName}
                    </span>
                  </div>
                  <span className="mt-1 text-[11px] text-[#5D6158] dark:text-[#B5BDB6]">
                    {cycle.biblicalTiming}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Ficha detalhada do mês selecionado (ciclo natural, agrícola e referências) */}
      {focusedMonth && (
        <section
          aria-label="Detalhes do mês bíblico selecionado"
          className="rounded-xl border border-[#D8D3C4] dark:border-[#323B36] bg-[#FAF8F2] dark:bg-[#242B27] p-4"
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-md border border-[#D6D2C7] dark:border-[#3B453F] bg-white dark:bg-[#1D2320] px-2 py-0.5 font-mono font-semibold tabular-nums text-[#2C3B24] dark:text-[#82D0C2]">
                  {focusedMonth.sacredOrder}º Mês Sagrado · {focusedMonth.civilOrder}º Civil
                </span>
                <span className="rounded-md border border-[#E2CFA0] dark:border-[#594722] bg-white dark:bg-[#1D2320] px-2 py-0.5 text-[#7A5B1A] dark:text-[#DFB85C]">
                  {focusedMonth.gregorianApprox} (aprox.)
                </span>
                <span
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                    getSeasonTone(focusedMonth.seasonLabel).badgeClass
                  }`}
                >
                  {focusedMonth.seasonLabel}
                </span>
              </div>

              <div className="flex flex-wrap items-baseline gap-3 pt-1">
                <h3 className="font-serif text-2xl font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
                  {focusedMonth.postExilicName}
                </h3>
                {focusedMonth.preExilicName && (
                  <span className="text-sm font-medium text-[#52564E] dark:text-[#B5BDB6]">
                    Pré-exílico: {focusedMonth.preExilicName}
                  </span>
                )}
                <span dir="rtl" className="font-serif text-xl text-[#1A524F] dark:text-[#6BC2B2]">
                  {focusedMonth.hebrewScript}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <div className="rounded-lg border border-[#E5E3DC] dark:border-[#323B36] bg-white dark:bg-[#1D2320] p-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#787B72] dark:text-[#9AA39C]">
                Calendário Agrícola
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#2F332B] dark:text-[#D5DAD2]">
                {focusedMonth.agriculturalCycle}
              </p>
            </div>
            <div className="rounded-lg border border-[#E5E3DC] dark:border-[#323B36] bg-white dark:bg-[#1D2320] p-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#787B72] dark:text-[#9AA39C]">
                Estação e Ciclo Natural
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#2F332B] dark:text-[#D5DAD2]">
                {focusedMonth.naturalCycleNote}
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#787B72] dark:text-[#9AA39C]">
              Referências do mês:
            </span>
            {focusedMonth.references.map((ref) => (
              <button
                key={`${focusedMonth.sacredOrder}-${ref.bookId}-${ref.chapter}-${ref.verse}`}
                type="button"
                onClick={() =>
                  hostBridge.openVerseInReader({
                    bookId: ref.bookId,
                    bookName: ref.bookName,
                    chapter: ref.chapter,
                    verse: ref.verse,
                    feastName: `Mês de ${focusedMonth.postExilicName}`,
                  })
                }
                title={ref.note}
                className="rounded-md border border-[#D4D0C5] dark:border-[#3B453F] bg-white dark:bg-[#1D2320] px-2.5 py-1 text-xs font-medium text-[#1A524F] dark:text-[#6BC2B2] transition-colors hover:border-[#1A524F] dark:hover:border-[#6BC2B2] hover:bg-[#EEF6F5] dark:hover:bg-[#192824]"
              >
                {ref.bookName} {ref.chapter}:{ref.verse} — {ref.note}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Grade visual dos 12 meses bíblicos */}
      {months.length === 0 ? (
        <div className="rounded-xl border border-[#E5E3DC] dark:border-[#323B36] bg-white dark:bg-[#1D2320] p-8 text-center">
          <p className="font-serif text-lg text-[#2C3B24] dark:text-[#82D0C2]">
            Nenhum mês ou solenidade corresponde aos filtros atuais.
          </p>
          <p className="mt-1 text-sm text-[#6B6F66] dark:text-[#A4ADA6]">
            Limpe a pesquisa ou selecione &ldquo;Todas as Solenidades&rdquo; para exibir os 12 meses completos.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {months.map((month) => {
            const season = getSeasonTone(month.seasonLabel);
            const monthFeasts = getFeastsByIds(month.feastIds);
            const isFocused = focusedMonth?.sacredOrder === month.sacredOrder;

            return (
              <article
                key={month.sacredOrder}
                id={`tempos-mes-${month.sacredOrder}`}
                onClick={() => setFocusedMonthOrder(month.sacredOrder)}
                className={`flex scroll-mt-20 cursor-pointer flex-col justify-between rounded-xl border bg-white dark:bg-[#1D2320] p-4 transition-colors ${
                  isFocused
                    ? 'border-[#2C3B24] dark:border-[#6BC2B2] ring-1 ring-[#2C3B24]/20 dark:ring-[#6BC2B2]/30'
                    : 'border-[#E5E3DC] dark:border-[#323B36] hover:border-[#B8B2A2] dark:hover:border-[#4D5852]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex h-6 min-w-[2rem] items-center justify-center rounded-md bg-[#2C3B24] dark:bg-[#6BC2B2] px-1.5 font-mono text-xs font-semibold tabular-nums text-white dark:text-[#131715]">
                        {month.sacredOrder}º
                      </span>
                      <span className="text-[11px] font-medium tabular-nums text-[#787B72] dark:text-[#9AA39C]">
                        ({month.civilOrder}º civil)
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium ${season.badgeClass}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-sm ${season.dotClass}`} />
                      {season.shortLabel}
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-baseline justify-between gap-2">
                    <h3 className="font-serif text-xl font-semibold text-[#1E241C] dark:text-[#F0EDE4]">
                      {month.postExilicName}
                    </h3>
                    <span
                      dir="rtl"
                      className="font-serif text-base text-[#1A524F] dark:text-[#6BC2B2]"
                    >
                      {month.hebrewScript}
                    </span>
                  </div>

                  {month.preExilicName && (
                    <p className="mt-0.5 text-xs font-medium text-[#8C6E2E] dark:text-[#DFB85C]">
                      Antigo nome: {month.preExilicName}
                    </p>
                  )}

                  <p className="mt-1 text-xs font-medium text-[#6B6F66] dark:text-[#A4ADA6]">
                    Corresp. aproximada: {month.gregorianApprox}
                  </p>

                  <p className="mt-2.5 text-xs leading-relaxed text-[#4A4E46] dark:text-[#C2C7C0]">
                    {month.agriculturalCycle}
                  </p>
                </div>

                <div className="mt-3 border-t border-[#EFECE4] dark:border-[#323B36] pt-2.5">
                  {monthFeasts.length > 0 ? (
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#787B72] dark:text-[#9AA39C]">
                        Solenidades de Levítico 23 / 25
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {monthFeasts.map((feast) => {
                          const isSelected = feast.id === selectedFeastId;
                          return (
                            <button
                              key={feast.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setFocusedMonthOrder(month.sacredOrder);
                                onSelectFeast(feast);
                              }}
                              className={`rounded-md border px-2 py-1 text-left text-xs font-medium transition-colors ${
                                isSelected
                                  ? 'border-[#1A524F] dark:border-[#6BC2B2] bg-[#1A524F] dark:bg-[#6BC2B2] text-white dark:text-[#131715]'
                                  : 'border-[#D9D5C9] dark:border-[#3B453F] bg-[#F8F6EF] dark:bg-[#242B27] text-[#1E241C] dark:text-[#F0EDE4] hover:border-[#A6843E] dark:hover:border-[#DFB85C] hover:bg-white dark:hover:bg-[#1D2320]'
                              }`}
                            >
                              {feast.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <p className="text-[11px] italic text-[#8A8D84] dark:text-[#8A948D]">
                      Sem festas prescritas em Levítico 23 (observância dos sábados e luas novas).
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
