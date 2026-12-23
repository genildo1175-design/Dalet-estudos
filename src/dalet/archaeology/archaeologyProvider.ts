import { dataPortal } from '../core/dataPortal';
import { ARCHAEOLOGY_CATALOG } from './archaeologyData';
import { ARCHAEOLOGY_GEOGRAPHY } from './geographyData';
import { ARCHAEOLOGY_MATERIAL } from './materialData';
import { ARCHAEOLOGY_CONTEXT } from './contextData';
import type {
  ArchaeologyArtifactRecord,
  ArchaeologyDataProvider,
  ArchaeologyGeographyEntity,
  ArchaeologyGeographyKindFilter,
  ArchaeologyMaterialEntity,
  ArchaeologyMaterialKindFilter,
  ArchaeologyContextEntity,
  ArchaeologyContextKindFilter,
  ArchaeologyPagedResult,
  ArchaeologyQueryParams,
} from './contracts';

const MAX_CACHE_ENTRIES = 60;

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function buildCacheKey(params: ArchaeologyQueryParams): string {
  return JSON.stringify({
    q: normalizeText(params.searchQuery),
    t: params.testament,
    r: params.region,
    c: params.category,
    rel: params.relation ?? 'todas',
    ord: params.sort ?? 'datacao',
    p: params.page,
    s: params.pageSize,
  });
}

function filterArtifactsLocally(params: ArchaeologyQueryParams): ArchaeologyArtifactRecord[] {
  const query = normalizeText(params.searchQuery);

  return ARCHAEOLOGY_CATALOG.filter((item) => {
    if (params.testament !== 'todos' && item.testament !== params.testament) {
      return false;
    }
    if (params.region !== 'todas' && !item.regions.includes(params.region)) {
      return false;
    }
    if (params.category !== 'todos' && item.category !== params.category) {
      return false;
    }
    if (params.relation && params.relation !== 'todas' && item.relationDegree !== params.relation) {
      return false;
    }
    if (!query) return true;

    const haystack = normalizeText(
      [
        item.title,
        item.originalOrTechnicalName ?? '',
        item.discoveryLocation,
        item.museumOrInstitution,
        item.periodLabel,
        item.description,
        item.regions.join(' '),
        item.biblicalReferences.map((ref) => `${ref.bookName} ${ref.chapter}:${ref.verse}`).join(' '),
        item.categoryLabel,
        item.evidenceMarker,
      ].join(' '),
    );

    return haystack.includes(query);
  }).sort((a, b) =>
    params.sort === 'nome'
      ? a.title.localeCompare(b.title, 'pt-BR')
      : a.datingYearSort - b.datingYearSort,
  );
}

export function createArchaeologyProvider(): ArchaeologyDataProvider {
  const cache = new Map<string, ArchaeologyPagedResult>();

  const isSupabaseConfigured = () => dataPortal.isConfigured();

  const setCache = (key: string, value: ArchaeologyPagedResult) => {
    if (cache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = cache.keys().next().value;
      if (oldestKey) {
        cache.delete(oldestKey);
      }
    }
    cache.set(key, value);
  };

  const queryArtifacts = async (
    params: ArchaeologyQueryParams,
  ): Promise<ArchaeologyPagedResult> => {
    const cacheKey = buildCacheKey(params);
    const cached = cache.get(cacheKey);
    if (cached) {
      return {
        ...cached,
        fromCache: true,
      };
    }

    const filtered = filterArtifactsLocally(params);
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / params.pageSize));
    const safePage = Math.max(1, Math.min(params.page, totalPages));
    const startIdx = (safePage - 1) * params.pageSize;
    const items = filtered.slice(startIdx, startIdx + params.pageSize);

    const result: ArchaeologyPagedResult = {
      items,
      timelineItems: filtered,
      total,
      page: safePage,
      pageSize: params.pageSize,
      totalPages,
      fromCache: false,
      supabaseConnected: false,
      notice:
        'Acervo documentado do mundo bíblico, com fontes e crédito de imagem.',
    };

    setCache(cacheKey, result);
    return result;
  };

  const clearCache = () => {
    cache.clear();
  };

  return {
    isSupabaseConfigured,
    queryArtifacts,
    clearCache,
  };
}

/** Fase 2: busca/filtros da Fase 1 cobrindo as entidades geográficas. */

export function filtrarGeografia(params: {
  searchQuery: string;
  testament: ArchaeologyQueryParams['testament'];
  region: ArchaeologyQueryParams['region'];
  kind: ArchaeologyGeographyKindFilter;
}): ArchaeologyGeographyEntity[] {
  const query = normalizeText(params.searchQuery);
  return ARCHAEOLOGY_GEOGRAPHY.filter((item) => {
    if (params.kind !== 'todos' && item.kind !== params.kind) return false;
    if (params.testament !== 'todos' && !item.testament.includes(params.testament)) return false;
    if (params.region !== 'todas' && !item.filterRegions.includes(params.region)) return false;
    if (!query) return true;
    const haystack = normalizeText([
      item.nome, item.nomeHistorico, item.nomeAtual, item.paisAtual,
      item.regiaoHistorica, item.periodoLabel, item.resumo, item.historia,
      item.arqueologia, item.kindLabel,
      item.biblicalReferences.map((r) => `${r.bookName} ${r.chapter}:${r.verse}`).join(' '),
    ].join(' '));
    return haystack.includes(query);
  });
}

/** Fase 3: busca/filtros da Fase 1 cobrindo a cultura material. */
export function filtrarMaterial(params: {
  searchQuery: string;
  testament: ArchaeologyQueryParams['testament'];
  region: ArchaeologyQueryParams['region'];
  kind: ArchaeologyMaterialKindFilter;
}): ArchaeologyMaterialEntity[] {
  const query = normalizeText(params.searchQuery);
  return ARCHAEOLOGY_MATERIAL.filter((item) => {
    if (params.kind !== 'todos' && item.kind !== params.kind) return false;
    if (params.testament !== 'todos' && !item.testament.includes(params.testament)) return false;
    if (params.region !== 'todas' && !item.filterRegions.includes(params.region)) return false;
    if (!query) return true;
    const haystack = normalizeText([
      item.nome, item.nomeTecnico, item.periodoLabel, item.datacaoLabel,
      item.localDescoberta, item.conservacao, item.material, item.resumo,
      item.evidencia, item.historia, item.kindLabel,
      item.biblicalReferences.map((r) => `${r.bookName} ${r.chapter}:${r.verse}`).join(' '),
    ].join(' '));
    return haystack.includes(query);
  });
}

/** Fase 4: busca/filtros da Fase 1 cobrindo o contexto histórico. */
export function filtrarContexto(params: {
  searchQuery: string;
  testament: ArchaeologyQueryParams['testament'];
  region: ArchaeologyQueryParams['region'];
  kind: ArchaeologyContextKindFilter;
}): ArchaeologyContextEntity[] {
  const query = normalizeText(params.searchQuery);
  return ARCHAEOLOGY_CONTEXT.filter((item) => {
    if (params.kind !== 'todos' && item.kind !== params.kind) return false;
    if (params.testament !== 'todos' && !item.testament.includes(params.testament)) return false;
    if (params.region !== 'todas' && !item.filterRegions.includes(params.region)) return false;
    if (!query) return true;
    const haystack = normalizeText([
      item.nome, item.nomeHistorico, item.periodoLabel, item.datacaoLabel,
      item.territorio, item.resumo, item.evidencia, item.historia, item.kindLabel,
      item.biblicalReferences.map((r) => `${r.bookName} ${r.chapter}:${r.verse}`).join(' '),
    ].join(' '));
    return haystack.includes(query);
  }).sort((a, b) => a.anoOrdenacao - b.anoOrdenacao);
}
