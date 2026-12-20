/**
 * Decisão da rodinha do mouse nos carrosséis da tela inicial
 * (Para hoje, No original e Descobrir — pedido de Genildo em
 * 20 dez 2026): com o cursor sobre o carrossel, a rodinha move o
 * carrossel na horizontal; ao chegar ao fim (rolando para frente)
 * ou ao início (rolando para trás), a rolagem é liberada para a
 * página, sem prender o usuário. Fora dos carrosséis nada muda.
 * Ctrl+rodinha (zoom do navegador) nunca é interceptado.
 */
export interface RolagemCarrosselEntrada {
  deltaX: number;
  deltaY: number;
  /** 0 = pixels, 1 = linhas, 2 = páginas (WheelEvent.deltaMode). */
  deltaMode: number;
  ctrlKey: boolean;
  scrollLeft: number;
  scrollWidth: number;
  clientWidth: number;
}

/**
 * Devolve quantos pixels o carrossel deve andar na horizontal, ou
 * `null` quando a rodinha deve seguir para a rolagem da página.
 */
export function decidirRolagemCarrossel(
  entrada: RolagemCarrosselEntrada,
): number | null {
  if (entrada.ctrlKey) return null;
  const bruto =
    Math.abs(entrada.deltaX) > Math.abs(entrada.deltaY)
      ? entrada.deltaX
      : entrada.deltaY;
  if (!Number.isFinite(bruto) || bruto === 0) return null;
  const maximo = entrada.scrollWidth - entrada.clientWidth;
  if (maximo <= 1) return null;
  const fator =
    entrada.deltaMode === 1 ? 16 : entrada.deltaMode === 2 ? entrada.clientWidth : 1;
  const delta = bruto * fator;
  const noInicio = entrada.scrollLeft <= 1;
  const noFim = entrada.scrollLeft >= maximo - 1;
  if ((delta > 0 && noFim) || (delta < 0 && noInicio)) return null;
  return delta;
}
