import { GENEALOGY_COMPARISONS, GENEALOGY_PEOPLE } from './genealogyData';
import type {
  GenealogyDataProvider,
  GenealogyDatasetSlice,
  GenealogyPersonNode,
  GenealogyQueryFilter,
} from './contracts';

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const PERSON_MAP = new Map<string, GenealogyPersonNode>(
  GENEALOGY_PEOPLE.map((person) => [person.id, person]),
);

export function getPersonById(id?: string): GenealogyPersonNode | undefined {
  if (!id) return undefined;
  return PERSON_MAP.get(id);
}

/**
 * Percorre a cadeia ascendente (antepassados) com proteção contra ciclos.
 * Retorna do mais antigo para o pai direto.
 */
export function getAncestorsChain(personId: string): GenealogyPersonNode[] {
  const chain: GenealogyPersonNode[] = [];
  const visited = new Set<string>([personId]);
  let current = PERSON_MAP.get(personId);

  while (current?.fatherId) {
    if (visited.has(current.fatherId)) break;
    const parent = PERSON_MAP.get(current.fatherId);
    if (!parent) break;
    visited.add(parent.id);
    chain.unshift(parent);
    current = parent;
  }

  return chain;
}

/**
 * Retorna os filhos diretos e netos documentados (2 níveis para visualização clara sem inventar elos).
 */
export function getDirectChildren(personId: string): GenealogyPersonNode[] {
  const person = PERSON_MAP.get(personId);
  if (!person) return [];
  return person.childrenIds
    .map((childId) => PERSON_MAP.get(childId))
    .filter((child): child is GenealogyPersonNode => Boolean(child));
}

export function getSiblings(personId: string): GenealogyPersonNode[] {
  const person = PERSON_MAP.get(personId);
  if (!person?.fatherId) return [];
  const father = PERSON_MAP.get(person.fatherId);
  if (!father) return [];
  return father.childrenIds
    .filter((id) => id !== personId)
    .map((id) => PERSON_MAP.get(id))
    .filter((sib): sib is GenealogyPersonNode => Boolean(sib));
}

export function createGenealogyProvider(): GenealogyDataProvider {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

  const isSupabaseConfigured = () => Boolean(supabaseUrl && supabaseAnonKey);

  const loadGenealogySlice = async (
    filter: GenealogyQueryFilter,
  ): Promise<GenealogyDatasetSlice> => {
    if (supabaseUrl && supabaseAnonKey) {
      try {
        const response = await fetch(`${supabaseUrl}/rest/v1/rpc/dalet_genealogy_slice`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: supabaseAnonKey,
            Authorization: `Bearer ${supabaseAnonKey}`,
          },
          body: JSON.stringify({
            p_search_query: filter.searchQuery,
            p_section: filter.section,
          }),
        });

        if (response.ok) {
          const remote = (await response.json()) as Partial<GenealogyDatasetSlice> | null;
          if (remote && Array.isArray(remote.people)) {
            return {
              people: remote.people,
              comparisons: remote.comparisons ?? GENEALOGY_COMPARISONS,
              supabaseConnected: true,
              notice: 'Linhagens genealógicas sincronizadas via Supabase.',
            };
          }
        }
      } catch {
        // Fallback silencioso para o catálogo bíblico local
      }
    }

    const query = normalizeText(filter.searchQuery);

    const people = GENEALOGY_PEOPLE.filter((person) => {
      if (
        filter.section !== 'todas' &&
        !person.lineageSections.includes(filter.section)
      ) {
        return false;
      }
      if (!query) return true;

      const haystack = normalizeText(
        [
          person.name,
          ...(person.alternateNames ?? []),
          person.generationLabel,
          person.summary,
          person.textualOmissionsOrDivergences ?? '',
          ...(person.spouseNames ?? []),
          person.references.map((r) => `${r.bookName} ${r.chapter}`).join(' '),
        ].join(' '),
      );

      return haystack.includes(query);
    });

    return {
      people,
      comparisons: GENEALOGY_COMPARISONS,
      supabaseConnected: false,
      notice:
        'Catálogo genealógico carregado sob demanda com registro explícito de variantes e lacunas textuais.',
    };
  };

  return {
    isSupabaseConfigured,
    loadGenealogySlice,
  };
}
