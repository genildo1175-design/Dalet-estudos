/**
 * Lógica pura da rodinha do mouse nas fileiras (carrosséis) da
 * Biblioteca: a roda vertical vira rolagem horizontal só enquanto
 * houver para onde rolar naquela direção. Nas pontas — e quando a
 * fileira nem transborda — o evento NÃO é consumido e a página
 * volta a rolar normalmente, sem prender quem está só passando
 * por cima do carrossel (defeito relatado por Genildo em 22 dez
 * 2026: carrossel travado para a rodinha).
 *
 * Sem DOM aqui de propósito: a decisão é testável em
 * `scripts/check-fileira-carrossel.ts` sem navegador.
 */

export interface MedidasFileira {
  scrollLeft: number;
  scrollWidth: number;
  clientWidth: number;
}

export interface RodaFileira {
  deltaX: number;
  deltaY: number;
  /** 0 = pixels, 1 = linhas, 2 = páginas (WheelEvent.deltaMode). */
  deltaMode: number;
  shiftKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
}

export type MotivoRodaFileira =
  | 'rolar'
  | 'ponta'
  | 'sem-excedente'
  | 'horizontal-nativo'
  | 'zoom'
  | 'sem-movimento';

export interface DecisaoRodaFileira {
  /** true: preventDefault e somar `deslocamento` ao scrollLeft. */
  consumir: boolean;
  /** Pixels a somar ao scrollLeft, já limitado ao que falta. */
  deslocamento: number;
  motivo: MotivoRodaFileira;
}

/** Folga para subpixel: a menos de 1px da ponta já é ponta. */
const FOLGA_PONTA = 1;
/** Altura de linha assumida quando o navegador manda deltaMode=1. */
const PIXELS_POR_LINHA = 16;

function normalizarDelta(delta: number, roda: RodaFileira, medidas: MedidasFileira): number {
  if (roda.deltaMode === 1) return delta * PIXELS_POR_LINHA;
  if (roda.deltaMode === 2) return delta * medidas.clientWidth;
  return delta;
}

const naoConsumir = (motivo: MotivoRodaFileira): DecisaoRodaFileira => ({
  consumir: false,
  deslocamento: 0,
  motivo,
});

export function decisaoRodaFileira(
  medidas: MedidasFileira,
  roda: RodaFileira,
): DecisaoRodaFileira {
  // Ctrl/Meta + roda é zoom do navegador (pinça do trackpad chega
  // assim também): nunca sequestrar.
  if (roda.ctrlKey || roda.metaKey) return naoConsumir('zoom');

  // Trackpad deslizando de lado: o eixo horizontal domina e a
  // rolagem nativa do overflow-x já faz o certo, com inércia.
  // Consumir aqui dobraria o movimento.
  const horizontalNativo =
    Math.abs(roda.deltaX) > Math.abs(roda.deltaY) && !roda.shiftKey;
  if (horizontalNativo) return naoConsumir('horizontal-nativo');

  // Shift + roda: alguns navegadores já entregam deltaX (cai no
  // nativo acima ou na soma abaixo); quando só vem deltaY, a
  // intenção continua sendo rolar de lado.
  const bruto =
    roda.shiftKey && roda.deltaX === 0 ? roda.deltaY : roda.deltaY || roda.deltaX;
  const deslocamento = normalizarDelta(bruto, roda, medidas);
  if (deslocamento === 0) return naoConsumir('sem-movimento');

  const maximo = medidas.scrollWidth - medidas.clientWidth;
  if (maximo <= FOLGA_PONTA) return naoConsumir('sem-excedente');

  if (deslocamento > 0) {
    const falta = maximo - medidas.scrollLeft;
    if (falta <= FOLGA_PONTA) return naoConsumir('ponta');
    // Perto da ponta, anda só o que falta neste giro; o próximo
    // giro já encontra a ponta e devolve a rolagem à página.
    return { consumir: true, deslocamento: Math.min(deslocamento, falta), motivo: 'rolar' };
  }

  if (medidas.scrollLeft <= FOLGA_PONTA) return naoConsumir('ponta');
  return {
    consumir: true,
    deslocamento: Math.max(deslocamento, -medidas.scrollLeft),
    motivo: 'rolar',
  };
}
