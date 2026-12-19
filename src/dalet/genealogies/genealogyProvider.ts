import { dataPortal } from '../core/dataPortal';
import { GENEALOGY_COMPARISONS, GENEALOGY_PEOPLE } from './genealogyData';
import { FICHAS_BIOGRAFICAS } from './fichasData';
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

/** Todos os descendentes fichados, geração por geração, sem inventar elo. */
export function getDescendants(personId: string): GenealogyPersonNode[] {
  const resultado: GenealogyPersonNode[] = [];
  const vistos = new Set<string>([personId]);
  let fronteira = getDirectChildren(personId);
  while (fronteira.length > 0) {
    const proxima: GenealogyPersonNode[] = [];
    for (const pessoa of fronteira) {
      if (vistos.has(pessoa.id)) continue;
      vistos.add(pessoa.id);
      resultado.push(pessoa);
      proxima.push(...getDirectChildren(pessoa.id));
    }
    fronteira = proxima;
  }
  return resultado;
}

/** Pessoas ligadas pela mesma passagem: referência cruzada dentro da revista. */
export function getCrossReferenced(personId: string): GenealogyPersonNode[] {
  const pessoa = PERSON_MAP.get(personId);
  if (!pessoa) return [];
  const chaves = new Set(pessoa.references.map((r) => `${r.bookId}-${r.chapter}`));
  return GENEALOGY_PEOPLE.filter(
    (outra) =>
      outra.id !== personId &&
      outra.references.some((r) => chaves.has(`${r.bookId}-${r.chapter}`)),
  ).slice(0, 8);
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

  const isSupabaseConfigured = () => dataPortal.isConfigured();

  const loadGenealogySlice = async (
    filter: GenealogyQueryFilter,
  ): Promise<GenealogyDatasetSlice> => {
    const query = normalizeText(filter.searchQuery);

    const people = GENEALOGY_PEOPLE.filter((person) => {
      if (
        filter.section !== 'todas' &&
        !person.lineageSections.includes(filter.section)
      ) {
        return false;
      }
      const ficha = FICHAS_BIOGRAFICAS[person.id];
      if (filter.periodo && ficha?.periodo !== filter.periodo) return false;
      if (filter.grupo && ficha?.grupo !== filter.grupo) return false;
      if (!query) return true;

      const haystack = normalizeText(
        [
          person.name,
          ...(person.alternateNames ?? []),
          person.generationLabel,
          person.summary,
          person.textualOmissionsOrDivergences ?? '',
          ...(person.spouseNames ?? []),
          person.references
            .map((r) => `${r.bookName} ${r.chapter}:${r.verse} ${r.note}`)
            .join(' '),
          ficha
            ? `${ficha.original} ${ficha.transliteracao} ${ficha.significado} ${ficha.periodo} ${ficha.grupo} ${ficha.strong ?? ''}`
            : '',
          getPersonById(person.fatherId)?.name ?? '',
          getPersonById(person.motherId)?.name ?? '',
        ].join(' '),
      );

      return haystack.includes(query);
    });

    return {
      people,
      comparisons: GENEALOGY_COMPARISONS,
      supabaseConnected: false,
      notice:
        'Genealogias com variantes e lacunas indicadas.',
    };
  };

  return {
    isSupabaseConfigured,
    loadGenealogySlice,
  };
}
