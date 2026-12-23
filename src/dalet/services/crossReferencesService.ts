/**
 * Referências cruzadas reais (base dalet_cross_references no Supabase).
 *
 * Fonte dos dados: OpenBible.info — Bible Cross References
 * (https://www.openbible.info/labs/cross-references/), licença
 * CC BY 4.0; dados principalmente do Treasury of Scripture Knowledge
 * (domínio público), com votos de relevância da comunidade OpenBible.
 * A atribuição abaixo é exibida nas telas que usam a base (exigência
 * da licença CC BY).
 */
import { dataPortal } from '../core/dataPortal';

export const CROSS_REFERENCES_ATTRIBUTION =
  'Referências cruzadas: OpenBible.info (CC BY 4.0) — base clássica do Treasury of Scripture Knowledge, ordenadas pelos votos da comunidade.';

export interface CrossReferenceItem {
  bookId: string;
  bookName: string;
  bookAbbr: string;
  testament: 'AT' | 'NT';
  chapter: number;
  verseStart: number;
  verseEnd: number;
  chapterEnd: number;
  bookEndId: string;
  /** Rótulo curto, ex.: "Jo 1:1–3". */
  reference: string;
  votes: number;
  /** Texto ARC do primeiro versículo de destino (pode vir vazio). */
  text: string;
}

export interface CrossReferencesResult {
  items: CrossReferenceItem[];
  totalCount: number;
}

export function isCrossReferencesConfigured(): boolean {
  return dataPortal.isConfigured();
}

/**
 * Referências cruzadas DE um versículo, mais relevantes (votos)
 * primeiro. Lança erro em falha de rede/HTTP para a tela mostrar o
 * estado honesto com "Tentar de novo" — nunca inventa referência.
 */
export async function fetchCrossReferencesForVerse(
  bookId: string,
  chapter: number,
  verse: number,
  limit = 20,
  offset = 0,
): Promise<CrossReferencesResult> {
  const { data } = await dataPortal.rpcOrThrow<{
    items?: CrossReferenceItem[];
    total_count?: number;
  } | null>(
    'dalet_cross_references_for_verse',
    {
      p_book_id: bookId,
      p_chapter: chapter,
      p_verse: verse,
      p_limit: limit,
      p_offset: offset,
      p_min_votes: 0,
    },
    { notConfiguredMessage: 'Não consegui carregar agora. Tente de novo.' },
  );
  const items = Array.isArray(data?.items) ? data.items : [];
  return {
    items,
    totalCount:
      typeof data?.total_count === 'number' ? data.total_count : items.length,
  };
}
