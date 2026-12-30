/**
 * Prévia curta do número Strong acima da palavra (20 dez 2026):
 * ao passar o mouse sobre o número, um balão pequeno um pouco
 * acima da palavra mostra o essencial do verbete real; clicar
 * abre o popup completo que já existe (verbete no Estudo,
 * significado no Simples) — este arquivo não cria popup novo, só
 * decide posição e texto da prévia, de forma pura e provável.
 *
 * Honestidade: o texto vem do verbete real da base (mesma busca da
 * ficha completa, com cache do dono único). Definição longa é
 * cortada com reticências, nunca resumida/inventada; o selo do
 * idioma da definição acompanha; ausência e falha de consulta são
 * estados diferentes e nenhum vira conteúdo inventado.
 */
import type { StrongEntryResult } from '../core/strongService';

export interface StrongPreviewContent {
  code: string;
  /** Palavra no original (hebraico/grego); vazio sem verbete. */
  original: string;
  transliteration: string;
  pronunciation: string;
  /** Definição curta real ou estado honesto curto. */
  text: string;
  /** Selo curto do idioma da definição; vazio sem verbete. */
  note: string;
  /** Total real de ocorrências, quando a base informa. */
  occurrencesCount: number | null;
}

const PREVIEW_DEFINITION_MAX = 170;

function shortenDefinition(definition: string): string {
  const clean = definition.trim().replace(/\s+/g, ' ');
  if (clean.length <= PREVIEW_DEFINITION_MAX) return clean;
  const cut = clean.slice(0, PREVIEW_DEFINITION_MAX);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

export function buildStrongPreview(
  code: string,
  result: StrongEntryResult,
): StrongPreviewContent {
  if (result.status === 'ok') {
    const entry = result.entry;
    return {
      code: entry.code,
      original: entry.originalWord || entry.scriptText,
      transliteration: entry.transliteration.trim(),
      pronunciation: entry.pronunciation.trim(),
      text: shortenDefinition(entry.definition),
      note:
        entry.definitionPtStatus === 'ia'
          ? 'Português traduzido por IA, ainda não revisado.'
          : entry.definitionPtStatus === 'revisada'
            ? 'Português revisado, a partir de Strong.'
            : 'Definição no inglês original de Strong.',
      occurrencesCount:
        typeof entry.occurrencesCount === 'number' &&
        entry.occurrencesCount > 0
          ? entry.occurrencesCount
          : null,
    };
  }
  if (result.status === 'absent' || result.status === 'invalid') {
    return {
      code,
      original: '',
      transliteration: '',
      pronunciation: '',
      text: 'Sem verbete nesta base para este número.',
      note: '',
      occurrencesCount: null,
    };
  }
  // Falha de consulta não é ausência (defeito H7225): estado honesto.
  return {
    code,
    original: '',
    transliteration: '',
    pronunciation: '',
    text: 'Prévia indisponível agora. Clique no número para tentar abrir o verbete.',
    note: '',
    occurrencesCount: null,
  };
}

export interface StrongPreviewPosition {
  left: number;
  top: number;
  /** Balão um pouco acima da palavra; abaixo só sem espaço no topo. */
  side: 'acima' | 'abaixo';
}

export const STRONG_PREVIEW_WIDTH = 272;
const PREVIEW_MARGIN = 8;
const PREVIEW_GAP = 10;
/** O cartão nasce um pouco acima do número, como pedido. */
/** Altura máxima reservada para o cartão não sair da tela. */
const PREVIEW_MAX_HEIGHT = 230;

/**
 * Posição do balão: centrado um pouco acima da palavra (pedido de
 * Genildo, 30 dez 2026), preso às bordas da tela; sem espaço no
 * topo, nasce logo abaixo para não sair da tela. Com side 'acima',
 * o componente aplica -translate-y-full sobre `top`.
 */
export function strongPreviewPosition(
  anchor: { left: number; right: number; top: number; bottom?: number },
  viewport: { width: number; height: number },
  cardWidth: number = STRONG_PREVIEW_WIDTH,
): StrongPreviewPosition {
  const width = Math.min(cardWidth, viewport.width - PREVIEW_MARGIN * 2);
  const center = (anchor.left + anchor.right) / 2;
  const left = Math.min(
    Math.max(PREVIEW_MARGIN, center - width / 2),
    Math.max(PREVIEW_MARGIN, viewport.width - PREVIEW_MARGIN - width),
  );
  if (anchor.top >= PREVIEW_MAX_HEIGHT + PREVIEW_GAP) {
    return { left, top: anchor.top - PREVIEW_GAP, side: 'acima' };
  }
  const bottom = anchor.bottom ?? anchor.top + 24;
  return {
    left,
    top: Math.min(bottom + PREVIEW_GAP, Math.max(PREVIEW_MARGIN, viewport.height - PREVIEW_MARGIN - PREVIEW_MAX_HEIGHT)),
    side: 'abaixo',
  };
}
