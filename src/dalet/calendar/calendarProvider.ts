import {
  BIBLICAL_FEASTS,
  BIBLICAL_MONTHS,
  CALENDAR_SYSTEM_COMPARISONS,
} from './calendarData';
import type {
  BiblicalFeastEntry,
  CalendarDataProvider,
  CalendarDatasetSlice,
  CalendarQueryFilter,
} from './contracts';

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function getFeastsByIds(ids: string[]): BiblicalFeastEntry[] {
  if (!ids.length) return [];
  const lookup = new Set(ids);
  return BIBLICAL_FEASTS.filter((feast) => lookup.has(feast.id));
}

export function createCalendarProvider(): CalendarDataProvider {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  const cache = new Map<string, CalendarDatasetSlice>();

  const isSupabaseConfigured = () => Boolean(supabaseUrl && supabaseAnonKey);

  const loadCalendarData = async (
    filter: CalendarQueryFilter,
  ): Promise<CalendarDatasetSlice> => {
    const cacheKey = `${filter.category}::${normalizeText(filter.searchQuery)}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    const query = normalizeText(filter.searchQuery);

    const feasts = BIBLICAL_FEASTS.filter((feast) => {
      if (filter.category !== 'todas' && feast.category !== filter.category) {
        return false;
      }
      if (!query) return true;

      const haystack = normalizeText(
        [
          feast.name,
          feast.hebrewName,
          feast.transliteration,
          feast.meaning,
          feast.biblicalTiming,
          feast.seasonAndAgriculture,
          feast.historicalContext,
          feast.scripturalPractices.join(' '),
          feast.relatedPassagesSummary,
          feast.jewishInterpretations,
          feast.christianInterpretations,
          feast.references.map((r) => `${r.bookName} ${r.chapter}`).join(' '),
        ].join(' '),
      );

      return haystack.includes(query);
    });

    const filteredFeastIds = new Set(feasts.map((f) => f.id));

    const months = BIBLICAL_MONTHS.filter((month) => {
      if (filter.category !== 'todas') {
        const matchesCategoryFeast = month.feastIds.some((id) =>
          filteredFeastIds.has(id),
        );
        if (!matchesCategoryFeast && query) return false;
      }

      if (!query) return true;

      const monthHaystack = normalizeText(
        [
          month.postExilicName,
          month.preExilicName ?? '',
          month.gregorianApprox,
          month.seasonLabel,
          month.agriculturalCycle,
          month.naturalCycleNote,
          month.references.map((r) => `${r.bookName} ${r.chapter}`).join(' '),
        ].join(' '),
      );

      const matchesMonthFeast = month.feastIds.some((id) =>
        filteredFeastIds.has(id),
      );
      return monthHaystack.includes(query) || matchesMonthFeast;
    });

    const slice: CalendarDatasetSlice = {
      months,
      feasts,
      systemComparisons: CALENDAR_SYSTEM_COMPARISONS,
      supabaseConnected: false,
      notice:
        'Consulta carregada sob demanda com distinção explícita entre o calendário bíblico observacional, o calendário rabínico calculado e o calendário gregoriano.',
    };

    cache.set(cacheKey, slice);
    return slice;
  };

  return {
    isSupabaseConfigured,
    loadCalendarData,
  };
}
