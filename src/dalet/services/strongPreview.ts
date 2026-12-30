/**
 * Prévia curta do número Strong acima da palavra (20 dez 2026):
 * ao passar o mouse sobre o número, um cartão pequeno ao lado e um
 * pouco mais para cima mostra o essencial do verbete real; clicar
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
  /** Lado em que o cartão ficou em relação ao número. */
  side: 'direita' | 'esquerda';
}

export const STRONG_PREVIEW_WIDTH = 272;
const PREVIEW_MARGIN = 8;
const PREVIEW_GAP = 10;
/** O cartão nasce um pouco acima do número, como pedido. */
const PREVIEW_RISE = 30;
/** Altura máxima reservada para o cartão não sair da tela. */
const PREVIEW_MAX_HEIGHT = 230;

/**
 * Posição do cartão: ao lado do número (preferência à direita,
 * virando para a esquerda perto da borda) e um pouco mais para
 * cima, sempre dentro da tela.
 */
export function strongPreviewPosition(
  anchor: { left: number; right: number; top: number },
  viewport: { width: number; height: number },
  cardWidth: number = STRONG_PREVIEW_WIDTH,
): StrongPreviewPosition {
  const width = Math.min(cardWidth, viewport.width - PREVIEW_MARGIN * 2);
  let side: StrongPreviewPosition['side'] = 'direita';
  let left = anchor.right + PREVIEW_GAP;
  if (left + width > viewport.width - PREVIEW_MARGIN) {
    side = 'esquerda';
    left = anchor.left - PREVIEW_GAP - width;
  }
  left = Math.min(
    Math.max(PREVIEW_MARGIN, left),
    Math.max(PREVIEW_MARGIN, viewport.width - PREVIEW_MARGIN - width),
  );
  const top = Math.min(
    Math.max(PREVIEW_MARGIN, anchor.top - PREVIEW_RISE),
    Math.max(PREVIEW_MARGIN, viewport.height - PREVIEW_MARGIN - PREVIEW_MAX_HEIGHT),
  );
  return { left, top, side };
}
