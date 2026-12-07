import {
  ATLAS_HYDROGRAPHY,
  ATLAS_PLACES,
  ATLAS_ROUTES,
  ATLAS_TERRITORIES,
} from './atlasData';
import type {
  AtlasDataProvider,
  AtlasDatasetSlice,
  AtlasJourneyRoute,
  AtlasSearchFilter,
} from './contracts';

const EARTH_RADIUS_KM = 6371;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Calcula a distância geodésica em linha reta (Haversine) entre duas coordenadas WGS84.
 */
export function computeHaversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c);
}

export interface AtlasRouteSegmentMetric {
  fromLabel: string;
  toLabel: string;
  biblicalRef: string;
  distanceKm: number;
}

export interface AtlasRouteMetrics {
  segments: AtlasRouteSegmentMetric[];
  totalGeodesicKm: number;
}

export function computeRouteMetrics(route: AtlasJourneyRoute): AtlasRouteMetrics {
  const segments: AtlasRouteSegmentMetric[] = [];
  let totalGeodesicKm = 0;

  for (let i = 0; i < route.waypoints.length - 1; i += 1) {
    const current = route.waypoints[i];
    const next = route.waypoints[i + 1];
    const distanceKm = computeHaversineKm(current.lat, current.lon, next.lat, next.lon);
    totalGeodesicKm += distanceKm;
    segments.push({
      fromLabel: current.label,
      toLabel: next.label,
      biblicalRef: next.biblicalRef,
      distanceKm,
    });
  }

  return {
    segments,
    totalGeodesicKm,
  };
}

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function filterAtlasLocally(filter: AtlasSearchFilter): Omit<AtlasDatasetSlice, 'supabaseConnected' | 'notice'> {
  const query = normalizeText(filter.searchQuery);

  const places = ATLAS_PLACES.filter((place) => {
    const matchesPeriod =
      filter.period === 'todos' || place.periods.includes(filter.period);
    const matchesCategory =
      filter.categoryFilter === 'todos' || place.category === filter.categoryFilter;

    if (!matchesPeriod || !matchesCategory) return false;
    if (!query) return true;

    const haystack = normalizeText(
      [
        place.name,
        place.ancientOrAlternateName ?? '',
        place.regionName,
        place.historicalSummary,
        place.eventOrBattleDetail ?? '',
      ].join(' '),
    );
    return haystack.includes(query);
  });

  const territories = ATLAS_TERRITORIES.filter((territory) => {
    const matchesPeriod =
      filter.period === 'todos' || territory.period === filter.period;
    if (!matchesPeriod) return false;
    if (!query) return true;
    const haystack = normalizeText(`${territory.name} ${territory.description}`);
    return haystack.includes(query);
  });

  const hydrography = ATLAS_HYDROGRAPHY.filter((item) => {
    if (!query) return true;
    const haystack = normalizeText(`${item.name} ${item.description}`);
    return haystack.includes(query);
  });

  const routes = ATLAS_ROUTES.filter((route) => {
    const matchesPeriod =
      filter.period === 'todos' || route.period === filter.period;
    if (!matchesPeriod) return false;
    if (!query) return true;
    const haystack = normalizeText(
      `${route.title} ${route.characterOrEvent} ${route.waypoints.map((w) => w.label).join(' ')}`,
    );
    return haystack.includes(query);
  });

  return {
    places,
    territories,
    hydrography,
    routes,
  };
}

export function createAtlasProvider(): AtlasDataProvider {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

  const isSupabaseConfigured = () => Boolean(supabaseUrl && supabaseAnonKey);

  const loadAtlasSlice = async (filter: AtlasSearchFilter): Promise<AtlasDatasetSlice> => {
    if (supabaseUrl && supabaseAnonKey) {
      try {
        const response = await fetch(`${supabaseUrl}/rest/v1/rpc/dalet_atlas_slice`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: supabaseAnonKey,
            Authorization: `Bearer ${supabaseAnonKey}`,
          },
          body: JSON.stringify({
            p_search_query: filter.searchQuery,
            p_period: filter.period,
            p_category: filter.categoryFilter,
          }),
        });

        if (response.ok) {
          const remote = (await response.json()) as Partial<AtlasDatasetSlice> | null;
          if (remote && Array.isArray(remote.places)) {
            return {
              places: remote.places,
              territories: remote.territories ?? ATLAS_TERRITORIES,
              hydrography: remote.hydrography ?? ATLAS_HYDROGRAPHY,
              routes: remote.routes ?? ATLAS_ROUTES,
              supabaseConnected: true,
              notice: 'Gazetteer geográfico sincronizado via Supabase (coordenadas WGS84 verificadas).',
            };
          }
        }
      } catch {
        // Fallback silencioso para o catálogo geográfico verificado local
      }
    }

    const filtered = filterAtlasLocally(filter);

    return {
      ...filtered,
      supabaseConnected: false,
      notice:
        'Catálogo geográfico carregado sob demanda com coordenadas WGS84 (OpenBible.info & Pleiades).',
    };
  };

  return {
    isSupabaseConfigured,
    loadAtlasSlice,
  };
}
