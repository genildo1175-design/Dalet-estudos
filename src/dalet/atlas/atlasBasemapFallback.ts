/**
 * Decisões puras do ciclo de vida dos fundos do Atlas, separadas do
 * componente para poderem ser testadas sem navegador.
 *
 * Contexto (13 dez 2026): no celular de Genildo o mapa ficou girando
 * para sempre. A causa principal era o worker do MapLibre, que o build
 * não emitia (ver SatelliteAtlasView), mas o ciclo de vida também tinha
 * dois furos que transformavam qualquer falha em giro infinito:
 *  - o vigia de carregamento só mostrava um aviso e nunca encerrava o
 *    estado "carregando";
 *  - a contagem de erros de ladrilho zerava a cada evento "idle", então
 *    falhas espaçadas nunca atingiam o limite para trocar de fundo.
 * Estas funções fecham os dois furos: prazo máximo para o estilo
 * carregar (depois entra o contorno de reserva) e contagem de erros em
 * janela móvel, sem reset. A troca de fundo é limitada: cada fundo que
 * falha entra no conjunto de falhados e nunca é tentado de novo na
 * mesma tentativa; sem fundo restante, entra a reserva.
 */

/** Prazo máximo, do início da tentativa, para o estilo do mapa carregar. */
export const MAP_STYLE_DEADLINE_MS = 40_000;

/** Janela móvel em que erros de ladrilho contam para derrubar um fundo. */
export const TILE_ERROR_WINDOW_MS = 15_000;

/** Erros dentro da janela que marcam o fundo ativo como falhado. */
export const TILE_ERROR_THRESHOLD = 10;

/**
 * O carregamento deve encerrar com o contorno de reserva? Sim quando o
 * prazo estourou e o estilo ainda não carregou — nunca giro infinito.
 */
export function shouldShowFallback(
  startedAt: number,
  now: number,
  styleLoaded: boolean,
  deadlineMs: number = MAP_STYLE_DEADLINE_MS,
): boolean {
  return !styleLoaded && now - startedAt >= deadlineMs;
}

/**
 * Registra um erro de ladrilho na janela móvel. Não há reset por
 * "idle": falhas espaçadas dentro da janela somam até o limite.
 */
export function recordTileError(
  timestamps: number[],
  now: number,
  windowMs: number = TILE_ERROR_WINDOW_MS,
  threshold: number = TILE_ERROR_THRESHOLD,
): { timestamps: number[]; shouldFail: boolean } {
  const recent = timestamps.filter((t) => now - t < windowMs);
  recent.push(now);
  return { timestamps: recent, shouldFail: recent.length >= threshold };
}

/**
 * Próximo fundo a tentar depois de uma falha, na ordem dada, pulando os
 * que já falharam nesta tentativa. Null = nenhum fundo restante, entra
 * o contorno de reserva. Como o conjunto de falhados só cresce, o
 * número de trocas é limitado pelo número de fundos — sem loop.
 */
export function nextBasemapAfterFailure<T extends string>(
  order: readonly T[],
  failed: ReadonlySet<T>,
): T | null {
  return order.find((mode) => !failed.has(mode)) ?? null;
}
